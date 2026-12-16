"""Minimal Zernio REST client (stdlib only).

Reference: https://docs.zernio.com and https://zernio.com/openapi.yaml
The API key is read from <workspace>/.env or the ZERNIO_API_KEY environment
variable. It is never logged, printed, or sent anywhere except zernio.com.
"""
from __future__ import annotations

import io
import json
import mimetypes
import socket
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

from store import load_env

DEFAULT_BASE = "https://zernio.com/api/v1"


UPLOAD_TRIES = 3                      # a media upload is tried this many times when the file storage has a short outage
UPLOAD_RETRY = (500, 502, 503, 504)
UPLOAD_WAIT = 2.0                     # seconds before the 2nd try; twice that before the 3rd
UPLOAD_ANSWER = 60.0                  # seconds the file storage may stay silent (nothing sent or answered) before the upload is tried again


class ZernioError(Exception):
    def __init__(self, status: int, body: dict | str):
        self.status = status
        self.body = body
        if isinstance(body, dict):
            msg = f"{status} {body.get('code') or body.get('type') or ''}: {body.get('error') or body}"
        else:
            msg = f"{status}: {str(body)[:300]}"
        super().__init__(msg)

    @property
    def code(self) -> str | None:
        return self.body.get("code") if isinstance(self.body, dict) else None


# ---------------------------------------------------------------- traffic
# Clicks first. A request made for something the user just did (a reply, a publish, opening a
# chat) goes straight out. Background reads (the Zernio refresh) wait while such a request is
# in flight, go one at a time, and always leave part of Zernio's per-minute allowance free, so a
# refresh can never use it up and leave the user's own action waiting on a 429.
# Zernio says how many requests are left this minute in every answer (X-Ratelimit-Remaining /
# -Reset): that real number is used, so other programs using the same key are counted too, and a
# background read waits only when the allowance is really low. Without those headers, a count
# of this program's own background requests is used instead.
RESERVE = 12                # requests of the minute always left free for clicks
BG_PER_MIN = 48             # the fallback: background requests a minute when Zernio's counter is unknown (60 - RESERVE)
BG_WAIT_MAX = 20.0          # a background read never waits longer than this for the road to clear
_ROAD = threading.Condition()
_road = {"user": 0, "bg": 0, "sent": [], "left": None, "reset": 0.0}    # in flight; own background sends; Zernio's counter
STATS = {"user": 0, "bg": 0, "bgWaited": 0.0, "retries": 0}


def _note(headers) -> None:
    """Zernio's own counter from an answer: requests left in this minute, and when the minute ends."""
    try:
        left, reset = int(headers.get("X-Ratelimit-Remaining")), float(headers.get("X-Ratelimit-Reset"))
    except (TypeError, ValueError, AttributeError):
        return
    if not 0 <= reset - time.time() <= 120:          # not a time we understand: use our own count
        return
    with _ROAD:
        _road["left"], _road["reset"] = left, reset


def _enter(bg: bool) -> None:
    with _ROAD:
        if not bg:
            _road["user"] += 1
            STATS["user"] += 1
            if _road["left"] is not None:
                _road["left"] -= 1
            return
        t0 = time.time()
        while True:
            now = time.time()
            _road["sent"] = [t for t in _road["sent"] if now - t < 60]
            if _road["left"] is not None and now >= _road["reset"]:
                _road["left"] = None                                # a new minute began at Zernio
            known = _road["left"] is not None
            busy = _road["user"] > 0 or _road["bg"] > 0
            full = _road["left"] <= RESERVE if known else len(_road["sent"]) >= BG_PER_MIN
            if not busy and not full:
                break
            if busy and now - t0 > BG_WAIT_MAX and not full:       # never starve: the road has been busy too long
                break
            if full and not busy:                                  # wait for the minute to turn (Zernio's, or our own count's)
                until = (_road["reset"] - now) if known else (60 - (now - _road["sent"][0]))
                _ROAD.wait(min(1.0, max(0.05, until)))
            else:
                _ROAD.wait(0.25)
        _road["bg"] += 1
        _road["sent"].append(time.time())
        if _road["left"] is not None:
            _road["left"] -= 1
        STATS["bg"] += 1
        STATS["bgWaited"] += time.time() - t0


def _leave(bg: bool) -> None:
    with _ROAD:
        _road["bg" if bg else "user"] -= 1
        _ROAD.notify_all()


def traffic() -> dict:
    """What went to Zernio from this process (for `bps.py jobs` and the jobs panel)."""
    with _ROAD:
        return {**STATS, "bgWaited": round(STATS["bgWaited"], 1), "bgLastMinute": len([t for t in _road["sent"] if time.time() - t < 60]),
                "bgPerMinute": BG_PER_MIN, "keptFree": RESERVE,
                "leftThisMinute": _road["left"] if _road["left"] is not None and time.time() < _road["reset"] else None}


class Zernio:
    def __init__(self, api_key: str | None = None, base: str | None = None):
        env = load_env()
        self.key = api_key or env.get("ZERNIO_API_KEY", "")
        self.base = (base or env.get("ZERNIO_BASE_URL") or DEFAULT_BASE).rstrip("/")

    @property
    def configured(self) -> bool:
        return self.key.startswith("sk_") and len(self.key) >= 20

    # ---------------- transport ----------------
    def _req(self, method: str, path: str, query: dict | None = None, body=None,
             headers: dict | None = None, retries: int = 3):
        if not self.configured:
            raise ZernioError(401, {"code": "missing_api_key", "error": "ZERNIO_API_KEY is not set in .env"})
        url = self.base + path
        if query:
            q = {k: v for k, v in query.items() if v is not None}
            if q:
                url += "?" + urllib.parse.urlencode(q, doseq=True)
        data = None
        h = {"Authorization": f"Bearer {self.key}", "Accept": "application/json",
             "User-Agent": "200bps-publish"}
        if body is not None:
            data = json.dumps(body).encode()
            h["Content-Type"] = "application/json"
        h.update(headers or {})
        import jobs
        bg = jobs.background()
        for attempt in range(retries + 1):
            jobs.check()                              # stopped by the user, or past its time limit: end here
            left = jobs.time_left()
            req = urllib.request.Request(url, data=data, method=method, headers=h)
            _enter(bg)
            try:
                try:
                    with urllib.request.urlopen(req, timeout=60 if left is None else max(2.0, min(60.0, left))) as r:
                        raw = r.read()
                        _note(r.headers)
                        return json.loads(raw) if raw else {}
                finally:
                    _leave(bg)                        # the road is free again before any wait below
            except urllib.error.HTTPError as e:
                raw = e.read()
                _note(e.headers)
                try:
                    payload = json.loads(raw)
                except json.JSONDecodeError:
                    payload = raw.decode(errors="replace")
                if e.code == 429 and attempt < retries:
                    STATS["retries"] += 1
                    time.sleep(min(float(e.headers.get("Retry-After") or 2 ** attempt), 30))
                    continue
                if e.code == 207 and isinstance(payload, dict):
                    return payload  # partial publish; caller inspects platforms[].errorMessage
                raise ZernioError(e.code, payload) from None
            except (urllib.error.URLError, TimeoutError) as e:
                if attempt < retries:
                    STATS["retries"] += 1
                    time.sleep(2 ** attempt)
                    continue
                raise ZernioError(0, {"code": "network", "error": str(getattr(e, "reason", e))}) from None

    def get(self, path, **q):
        return self._req("GET", path, query=q)

    # ---------------- accounts ----------------
    def accounts(self) -> list[dict]:
        return self.get("/accounts").get("accounts", [])

    def accounts_health(self):
        return self.get("/accounts/health")

    def profiles(self):
        return self.get("/profiles")

    def connect_url(self, platform: str, profile_id: str, redirect_url: str | None = None) -> dict:
        """OAuth link for connecting a social account. The user approves on the
        network's own site; Zernio stores the tokens, never this skill."""
        return self.get(f"/connect/{platform}", profileId=profile_id, redirect_url=redirect_url)

    def linkedin_orgs(self, account_id: str):
        return self.get(f"/accounts/{account_id}/linkedin-organizations")

    # ---------------- media ----------------
    def upload(self, path: Path) -> str:
        """Presign + PUT. Returns the public URL to use in mediaItems."""
        ctype = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        if path.suffix.lower() == ".mov":
            ctype = "video/quicktime"
        data = path.read_bytes()
        for attempt in range(UPLOAD_TRIES):
            last = attempt == UPLOAD_TRIES - 1
            # a new upload address for every try: the file storage answers 502/503/504 for a few seconds now and then
            pre = self._req("POST", "/media/presign", body={"filename": path.name, "contentType": ctype, "size": len(data)})
            # the file goes out in 8 KB blocks (a file object), so the wait below is per block and for the answer, never
            # for the whole file: a big video on a slow line is not cut, and a storage that goes silent is noticed in
            # UPLOAD_ANSWER s (seen 2026-12-16: a 6 MB slide sent in full, then no answer for 10 minutes; tried again, 5 s)
            req = urllib.request.Request(pre["uploadUrl"], data=io.BytesIO(data), method="PUT",
                                         headers={"Content-Type": ctype, "Content-Length": str(len(data))})
            try:
                urllib.request.urlopen(req, timeout=UPLOAD_ANSWER).read()
                return pre["publicUrl"]
            except urllib.error.HTTPError as e:
                why = e.read().decode(errors="replace")[:300]
                e.close()
                if e.code in UPLOAD_RETRY and not last:
                    STATS["retries"] += 1
                    time.sleep(UPLOAD_WAIT * (attempt + 1))
                    continue
                raise ZernioError(e.code, {"code": "upload_failed", "error": why}) from None
            except (urllib.error.URLError, socket.timeout, TimeoutError, ConnectionError) as e:
                # the connection dropped, or the storage stayed silent for UPLOAD_ANSWER s: a new address, a new try
                if not last:
                    STATS["retries"] += 1
                    time.sleep(UPLOAD_WAIT * (attempt + 1))
                    continue
                why = str(getattr(e, "reason", e))[:300] or "the file storage did not answer"
                raise ZernioError(0, {"code": "upload_failed", "error": why}) from None

    # ---------------- posts ----------------
    def validate_post(self, body: dict):
        return self._req("POST", "/tools/validate/post", body=body)

    def create_post(self, body: dict, idempotency_key: str | None = None):
        return self._req("POST", "/posts", body=body,
                         headers={"Idempotency-Key": idempotency_key or str(uuid.uuid4())}, retries=1)

    def post(self, post_id: str):
        return self.get(f"/posts/{post_id}")

    def update_post(self, post_id: str, body: dict):
        return self._req("PUT", f"/posts/{post_id}", body=body)

    def posts(self, **q):
        return self.get("/posts", **q)

    def delete_post(self, post_id: str):
        """Remove a not-yet-published post (scheduled, draft, failed, partial,
        publishing) from Zernio so it never goes out. Published posts: 400."""
        return self._req("DELETE", f"/posts/{post_id}", retries=1)

    def unpublish_post(self, post_id: str, platform: str, account_id: str | None = None):
        """Delete a published post from one platform (not Instagram/TikTok)."""
        body = {"platform": platform}
        if account_id:
            body["accountId"] = account_id
        return self._req("POST", f"/posts/{post_id}/unpublish", body=body, retries=1)

    # ---------------- analytics ----------------
    def analytics(self, **q):
        return self.get("/analytics", **q)

    def best_time(self, **q):
        return self.get("/analytics/best-time", **q)

    def post_timeline(self, post_id: str, **q):
        return self.get("/analytics/post-timeline", postId=post_id, **q)

    def ig_insights(self, account_id: str, **q):
        return self.get("/analytics/instagram/account-insights", accountId=account_id, **q)

    def ig_follower_history(self, account_id: str, **q):
        return self.get("/analytics/instagram/follower-history", accountId=account_id, **q)

    def ig_demographics(self, account_id: str, **q):
        return self.get("/analytics/instagram/demographics", accountId=account_id, **q)

    def follower_stats(self, account_ids: list[str], **q):
        return self.get("/accounts/follower-stats", accountIds=",".join(account_ids), **q)

    # ---------------- inbox ----------------
    def comment_posts(self, **q):
        return self.get("/inbox/comments", **q)

    def comments(self, post_id: str, account_id: str, **q):
        return self.get(f"/inbox/comments/{post_id}", accountId=account_id, **q)

    def reply_comment(self, post_id: str, account_id: str, comment_id: str, message: str):
        return self._req("POST", f"/inbox/comments/{post_id}", body={"accountId": account_id, "message": message, "commentId": comment_id})

    def private_reply(self, post_id: str, comment_id: str, account_id: str, message: str, buttons: list | None = None):
        body = {"accountId": account_id, "message": message}
        if buttons:
            body["buttons"] = buttons
        return self._req("POST", f"/inbox/comments/{post_id}/{comment_id}/private-reply", body=body)

    def delete_comment(self, post_id: str, account_id: str, comment_id: str):
        return self._req("DELETE", f"/inbox/comments/{post_id}", query={"accountId": account_id, "commentId": comment_id})

    def hide_comment(self, post_id: str, comment_id: str, account_id: str, hide: bool = True):
        if hide:
            return self._req("POST", f"/inbox/comments/{post_id}/{comment_id}/hide", body={"accountId": account_id})
        return self._req("DELETE", f"/inbox/comments/{post_id}/{comment_id}/hide", query={"accountId": account_id})

    # ---------------- automations ----------------
    def automations(self, profile_id: str | None = None):
        return self.get("/comment-automations", profileId=profile_id)

    def create_automation(self, body: dict):
        return self._req("POST", "/comment-automations", body=body)

    def update_automation(self, automation_id: str, body: dict):
        return self._req("PATCH", f"/comment-automations/{automation_id}", body=body)

    def delete_automation(self, automation_id: str):
        return self._req("DELETE", f"/comment-automations/{automation_id}")

    def ice_breakers(self, account_id: str):
        return self.get(f"/accounts/{account_id}/instagram-ice-breakers")

    def set_ice_breakers(self, account_id: str, items: list[dict]):
        return self._req("PUT", f"/accounts/{account_id}/instagram-ice-breakers", body={"ice_breakers": items})
