"""A fake Zernio API on 127.0.0.1 for the self-tests.

Nothing here talks to the internet: the plugin is pointed at this server with
ZERNIO_BASE_URL, and every request it makes is recorded in `calls`, so a test can
check exactly what would have been sent to Zernio (and that nothing was sent
without a confirm).
"""
from __future__ import annotations

import json
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

IG, LI = "acc_ig_0000000000000001", "acc_li_0000000000000002"
PROFILE = "prof_00000000000000000001"
ACCOUNTS = [
    {"_id": IG, "platform": "instagram", "username": "test.account", "displayName": "Test", "isActive": True,
     "profileId": PROFILE},
    {"_id": LI, "platform": "linkedin", "username": "Test Person", "displayName": "Test Person", "isActive": True,
     "profileId": PROFILE},
]


def _oid() -> str:
    return uuid.uuid4().hex[:24]


class FakeZernio:
    def __init__(self):
        self.calls: list[dict] = []
        self.posts: dict[str, dict] = {}
        self.automations: dict[str, dict] = {}
        self.auto_logs: dict[str, list[dict]] = {}           # automation id -> its log rows, newest first (GET …/logs pages them)
        self.comment_posts: list[dict] = []                  # GET /inbox/comments: posts with their comment counts
        self.comments: dict[str, list[dict]] = {}            # post id -> its comment rows, newest first (replies inside)
        self.authors: dict[str, dict] = {}                   # reply id -> the author the API gives when asked for that reply alone
        self.convs: list[dict] = []                          # GET /inbox/conversations: DM threads, newest first
        self.dms: dict[str, list[dict]] = {}                 # thread id -> its messages (direction incoming / outgoing)
        self.slow: float = 0.0                               # seconds every answer waits (a slow Zernio)
        self.rate: dict | None = None                        # {"left": n, "reset": epoch}: sent as X-Ratelimit-* like the real API
        self.stories: list[dict] = []                        # GET /accounts/{id}/instagram/stories
        self.mentions: list[dict] = []                       # GET /inbox/mentions
        self.no_likes: bool = False                          # True: an Instagram Login connection (likes answer 400)
        self.uploads: dict[str, int] = {}
        self.upload_fails: list[int] = []                    # the next uploads (PUT) answer these codes, one each (a storage outage)
        self.upload_hang: list[float] = []                   # the next uploads take the whole file, then stay silent this many seconds each
        self.lock = threading.Lock()
        self.fail_next: dict[str, tuple[int, dict]] = {}     # "POST /posts" -> (status, body)
        fz = self

        class H(BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def _body(self):
                n = int(self.headers.get("Content-Length") or 0)
                raw = self.rfile.read(n) if n else b""
                try:
                    return json.loads(raw) if raw else None
                except ValueError:                 # binary upload (UnicodeDecodeError / JSONDecodeError)
                    return {"_bytes": len(raw)}

            def _send(self, code, obj):
                raw = json.dumps(obj).encode()
                self.send_response(code)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(raw)))
                if fz.rate:
                    self.send_header("X-Ratelimit-Limit", "60")
                    self.send_header("X-Ratelimit-Remaining", str(fz.rate["left"]))
                    self.send_header("X-Ratelimit-Reset", str(int(fz.rate.get("reset") or time.time() + 30)))     # no "reset": always a live minute
                self.end_headers()
                self.wfile.write(raw)

            def _handle(self, method):
                u = urlparse(self.path)
                path = u.path.removeprefix("/api/v1")
                body = self._body() if method in ("POST", "PUT", "PATCH") else None
                if fz.slow:
                    time.sleep(fz.slow)
                if method == "PUT" and path.startswith("/_upload/") and fz.upload_hang:
                    with fz.lock:
                        wait = fz.upload_hang.pop(0) if fz.upload_hang else 0.0
                        fz.calls.append({"method": method, "path": path, "query": {}, "body": body, "auth": "", "idem": None, "t": time.time()})
                    time.sleep(wait)                       # the file arrived in full; the answer does not come (seen live 2026-12-16)
                    try:
                        return self._send(200, {})
                    except OSError:                        # the plugin stopped waiting and closed the line
                        return None
                with fz.lock:
                    fz.calls.append({"method": method, "path": path, "query": parse_qs(u.query), "body": body,
                                     "auth": self.headers.get("Authorization", ""), "idem": self.headers.get("Idempotency-Key"),
                                     "t": time.time()})
                    key = f"{method} {path}"
                    if key in fz.fail_next:
                        code, err = fz.fail_next.pop(key)
                        return self._send(code, err)
                    try:
                        code, out = fz.route(method, path, parse_qs(u.query), body, self.headers)
                    except KeyError:
                        code, out = 404, {"error": "Not found", "code": "not_found"}
                return self._send(code, out)

            def do_GET(self):
                self._handle("GET")

            def do_POST(self):
                self._handle("POST")

            def do_PUT(self):
                self._handle("PUT")

            def do_PATCH(self):
                self._handle("PATCH")

            def do_DELETE(self):
                self._handle("DELETE")

        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), H)
        self.httpd.daemon_threads = True
        self.base = f"http://127.0.0.1:{self.httpd.server_port}/api/v1"
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()

    def close(self):
        self.httpd.shutdown()
        self.httpd.server_close()

    # what the plugin sent
    def sent(self, method: str, prefix: str) -> list[dict]:
        return [c for c in self.calls if c["method"] == method and c["path"].startswith(prefix)]

    # ---------------------------------------------------------------- routes
    def route(self, m, path, q, body, headers):
        parts = [p for p in path.split("/") if p]
        if path == "/accounts" and m == "GET":
            return 200, {"accounts": ACCOUNTS}
        if parts[:1] == ["connect"] and m == "GET":              # OAuth link for a network (the real one asks the network)
            return 200, {"authUrl": f"https://auth.example/{parts[1]}?profileId={(q.get('profileId') or [''])[0]}"}
        if path == "/accounts/health":
            return 200, {"accounts": [{"accountId": a["_id"], "platform": a["platform"], "status": "healthy"} for a in ACCOUNTS]}
        if path == "/profiles":
            return 200, {"profiles": [{"_id": PROFILE, "name": "Test", "isDefault": True}]}
        if path == "/media/presign" and m == "POST":
            mid = _oid()
            return 200, {"uploadUrl": f"{self.base}/_upload/{mid}", "publicUrl": f"https://media.example/{mid}/{body.get('filename')}"}
        if parts[:1] == ["_upload"] and m == "PUT":
            if self.upload_fails:
                return self.upload_fails.pop(0), {"error": "error code: 502"}
            self.uploads[parts[1]] = (body or {}).get("_bytes", 0)
            return 200, {}
        if path == "/tools/validate/post":
            return 200, {"valid": True}
        if path == "/posts" and m == "POST":
            pid = _oid()
            plats = []
            for t in body.get("platforms") or []:
                acc = next((a for a in ACCOUNTS if a["_id"] == t.get("accountId")), {"_id": t.get("accountId")})
                plats.append({**t, "_id": _oid(), "accountId": acc, "status": "pending"})
            post = {"_id": pid, "content": body.get("content", ""), "platforms": plats, "mediaItems": body.get("mediaItems") or [],
                    "scheduledFor": body.get("scheduledFor"), "timezone": body.get("timezone"),
                    "status": "scheduled" if body.get("scheduledFor") and not body.get("publishNow") else "published",
                    "createdAt": time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime())}
            self.posts[pid] = post
            return 201, {"post": post, "message": "ok"}
        if parts[:1] == ["posts"] and len(parts) == 3 and parts[2] == "unpublish" and m == "POST":
            for t in self.posts[parts[1]]["platforms"]:
                if t["platform"] == (body or {}).get("platform"):
                    t["status"] = "unpublished"
            return 200, {"message": "unpublished"}
        if parts[:1] == ["posts"] and len(parts) == 2:
            pid = parts[1]
            if m == "GET":
                return 200, {"post": self.posts[pid]}
            if m == "PUT":
                p = self.posts[pid]
                for k, v in (body or {}).items():
                    if k == "platforms":
                        for upd in v:
                            for t in p["platforms"]:
                                if t["platform"] == upd.get("platform"):
                                    t.update({kk: vv for kk, vv in upd.items() if kk != "accountId"})
                    else:
                        p[k] = v
                return 200, {"post": p}
            if m == "DELETE":
                self.posts.pop(pid)
                return 200, {"message": "deleted"}
        if path == "/posts" and m == "GET":
            return 200, {"posts": list(self.posts.values()), "pagination": {"page": 1, "pages": 1, "total": len(self.posts)}}
        if path == "/comment-automations":
            if m == "GET":
                return 200, {"automations": list(self.automations.values())}
            if m == "POST":
                aid = _oid()
                a = {"id": aid, **body, "isActive": True}
                self.automations[aid] = a
                return 201, {"automation": a}
        if parts[:1] == ["comment-automations"] and len(parts) == 3 and parts[2] == "logs" and m == "GET":
            limit, skip = int((q.get("limit") or ["50"])[0]), int((q.get("skip") or ["0"])[0])
            if limit > 200:                                  # the real API's own limit
                return 400, {"error": "limit: Too big: expected number to be <=200"}
            rows = self.auto_logs.get(parts[1], [])
            return 200, {"success": True, "logs": rows[skip:skip + limit],
                         "pagination": {"total": len(rows), "limit": limit, "skip": skip, "hasMore": skip + limit < len(rows)}}
        if parts[:1] == ["comment-automations"] and len(parts) == 2:
            aid = parts[1]
            if m == "DELETE":
                self.automations.pop(aid)
                return 200, {"message": "deleted"}
            if m == "PATCH":
                self.automations[aid].update(body or {})
                return 200, {"automation": self.automations[aid]}
        # Inbox comments, as the real API serves them: `since` is the post's publish date; a page holds
        # about half of `limit` rows (Zernio counts replies too, 100 at most); the cursor comes only with hasMore.
        if path == "/inbox/comments" and m == "GET" and self.comment_posts:
            since = (q.get("since") or [""])[0]
            acc = (q.get("accountId") or [""])[0]
            data = sorted((cp for cp in self.comment_posts if (cp.get("createdTime") or "") >= since and (not acc or cp.get("accountId") == acc)),
                          key=lambda cp: cp.get("createdTime") or "", reverse=True)
            size, at = int((q.get("limit") or ["50"])[0]), int((q.get("cursor") or ["0"])[0])
            more = at + size < len(data)
            return 200, {"status": "success", "data": data[at:at + size], "pagination": {"hasMore": more, "nextCursor": str(at + size) if more else None}}
        if parts[:2] == ["inbox", "comments"] and len(parts) == 3 and m == "POST" and parts[2] in self.comments and not (body or {}).get("commentId"):
            # your own comment on a post (no commentId): it joins the post's comments, and the post's count goes up
            row = {"id": "own" + _oid()[:10], "message": (body or {}).get("message"), "createdTime": time.strftime("%Y-%m-%dT%H:%M:%S+0000", time.gmtime()),
                   "from": {"username": "me", "isOwner": True}, "replies": []}
            self.comments[parts[2]].insert(0, row)
            for cp in self.comment_posts:
                if cp.get("id") == parts[2]:
                    cp["commentCount"] = int(cp.get("commentCount") or 0) + 1
            return 200, {"status": "success", "commentId": row["id"]}
        if parts[-1:] == ["like"] and parts[:1] == ["inbox"] and m in ("POST", "DELETE"):
            if self.no_likes:
                return 400, {"code": "instagram_likes_require_facebook_login", "error": "Instagram likes require an account connected via Facebook Login."}
            return 200, {"status": "success", "liked": m == "POST"}
        if path == "/inbox/mentions" and m == "GET":
            return 200, {"data": self.mentions, "pagination": {"hasMore": False, "cursor": None}, "meta": {"total": len(self.mentions)}}
        if path == "/inbox/mentions/reply" and m == "POST":
            return 200, {"status": "success", "commentId": "mr" + _oid()[:8]}
        if parts[:1] == ["accounts"] and parts[2:] == ["instagram", "stories"] and m == "GET":
            return 200, {"data": self.stories}
        if parts[:2] == ["inbox", "comments"] and len(parts) == 3 and m == "GET" and parts[2] in self.comments and q.get("commentId"):
            # one comment by its id, as the real API answers: it has its author even when the copy inside a thread
            # doesn't (self.authors: reply id -> from; a reply not listed there stays without one)
            cid = q["commentId"][0]
            for row in self.comments[parts[2]]:
                for c in [row] + (row.get("replies") or []):
                    if c.get("id") == cid:
                        one = {**c, "replies": [], **({"from": self.authors[cid]} if cid in self.authors else {})}
                        return 200, {"status": "success", "comment": one, "comments": [], "pagination": {"hasMore": False},
                                     "meta": {"platform": "instagram", "postId": parts[2]}}
            return 404, {"error": "comment not found"}
        if parts[:2] == ["inbox", "comments"] and len(parts) == 3 and m == "GET" and parts[2] in self.comments:
            rows = self.comments[parts[2]]
            size = max(1, min(int((q.get("limit") or ["25"])[0]), 100) // 2)
            at = int((q.get("cursor") or ["0"])[0])
            more = at + size < len(rows)
            return 200, {"status": "success", "comments": rows[at:at + size],
                         "pagination": {"hasMore": more, **({"cursor": str(at + size)} if more else {})},
                         "post": {"id": parts[2], "permalink": f"https://www.instagram.com/p/{parts[2]}/", "text": "Fake post caption"},
                         "meta": {"platform": "instagram", "postId": parts[2]}}
        # Direct messages, as the real API serves them (verified 2026-12-08): threads newest first, messages
        # oldest first unless sortOrder=desc, a send appends an outgoing message, /read clears the unread count.
        if path == "/inbox/conversations" and m == "GET":
            rows = [c for c in self.convs if not q.get("unread") or c.get("unreadCount")]
            return 200, {"data": rows[:int((q.get("limit") or ["50"])[0])], "pagination": {"hasMore": False, "nextCursor": None}, "meta": {}}
        if path == "/inbox/unread-count":
            return 200, {"data": {"unreadConversations": sum(1 for c in self.convs if c.get("unreadCount")), "capped": False}}
        if parts[:2] == ["inbox", "conversations"] and len(parts) == 4 and parts[3] == "messages":
            rows = self.dms.setdefault(parts[2], [])
            if m == "GET":
                desc = (q.get("sortOrder") or ["asc"])[0] == "desc"
                out = sorted(rows, key=lambda x: x["createdAt"], reverse=desc)[:int((q.get("limit") or ["100"])[0])]
                return 200, {"status": "success", "messages": out, "pagination": {"hasMore": False, "nextCursor": None}, "sortOrderApplied": "desc" if desc else "asc"}
            if m == "POST":
                msg = {"id": _oid(), "conversationId": parts[2], "accountId": body.get("accountId"), "platform": "instagram", "message": body.get("message"),
                       "direction": "outgoing", "createdAt": time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime()), "attachments": [], "deliveryStatus": "sent"}
                rows.append(msg)
                return 201, {"status": "success", "message": msg}
        if parts[:2] == ["inbox", "conversations"] and len(parts) == 4 and parts[3] == "read" and m == "POST":
            for c in self.convs:
                if c["id"] == parts[2]:
                    c["unreadCount"] = 0
            return 200, {"status": "success"}
        # read-only analytics & inbox: empty but well-formed
        if path.startswith("/analytics") or path.startswith("/inbox") or path.startswith("/accounts/"):
            return 200, {}
        raise KeyError(path)
