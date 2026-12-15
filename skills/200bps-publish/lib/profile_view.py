"""Your profile as people see it, inside the dashboard.

- The grid: every post that is live on a network, newest first, with its picture, likes and
  comment count (Zernio's list of the account's posts), plus the numbers the dashboard already
  has for it (views, reach, saves). Posts made outside this plugin are there too.
- Stories that are live now (Instagram).
- One post: its comments as a conversation (comments, replies under them), read when you open
  the post. From there you reply, comment, hide or delete, with the same actions as the Inbox.
- Likes: Zernio can like a post or a comment only for some connections. Instagram allows it
  only for accounts connected through Facebook Login; then the dashboard says so once and
  hides the hearts (.bps/caps.json).

Nothing here runs in the background: a page is read when you look at it, and kept 5 minutes.
"""
from __future__ import annotations

import hashlib
import re
import time

import zcache
from store import append_log, config, drop_cache, read_json, state_dir, write_json
from zernio import Zernio, ZernioError

NETS = ("instagram", "facebook", "linkedin", "tiktok")      # networks whose posts and comments Zernio lists
PAGE = 30
RECENT = 600                  # seconds a conversation opened without its comment count is reused
NO_LIKES = {"instagram_likes_require_facebook_login": "Instagram lets an app like posts and comments only when the account is connected "
                                                      "through Facebook Login. Like it in Instagram, or reconnect the account in Zernio choosing Facebook.",
            "reconnect_required": "This account was connected before likes were allowed. Reconnect it in Zernio, then try again.",
            "linkedin_reconnect_required": "This LinkedIn account was connected before likes were allowed. Reconnect it in Zernio, then try again.",
            "PLATFORM_LIMITATION": "This network doesn't let an app like for you."}


def _caps_p():
    return state_dir() / "caps.json"


def caps(account_id: str) -> dict:
    return (read_json(_caps_p(), {}) or {}).get(account_id) or {}


def _code(url) -> str:
    """What identifies a post in its link (Instagram's short code), so the same post is found in every list."""
    url = str(url or "")
    m = re.search(r"/(?:p|reel|reels|tv)/([^/?#]+)", url)
    return m.group(1) if m else url.split("?")[0].rstrip("/")


def accounts() -> list[dict]:
    """The connected accounts whose posts can be browsed, the ones you post to first."""
    cache = read_json(state_dir() / "cache.json") or {}
    rows = [{"id": a.get("id"), "platform": a.get("platform"), "username": a.get("username"), "followers": a.get("followers")}
            for a in cache.get("accounts") or [] if a.get("id") and a.get("platform") in NETS and a.get("active", True) and not a.get("needsReconnection")]
    mine = {v.get("id") for v in (config().get("accounts") or {}).values() if isinstance(v, dict)}
    if not rows:
        rows = [{"id": v.get("id"), "platform": p, "username": v.get("username"), "followers": None}
                for p, v in (config().get("accounts") or {}).items() if isinstance(v, dict) and v.get("id") and p in NETS]
    rows.sort(key=lambda a: (a["id"] not in mine, NETS.index(a["platform"])))
    return rows


def _head(z, acc: dict, fresh: bool) -> dict:
    def fetch():
        try:
            row = next((a for a in z.accounts() if (a.get("_id") or a.get("id")) == acc["id"]), None)
        except ZernioError:
            return None
        if not row:
            return None
        pd = (row.get("metadata") or {}).get("profileData") or {}
        return {"name": row.get("displayName") or pd.get("displayName"), "picture": row.get("profilePicture") or pd.get("profilePicture"),
                "url": row.get("profileUrl") or pd.get("profileUrl"), "bio": (pd.get("bio") or "")[:400], "website": pd.get("website"),
                "followers": row.get("followersCount") if row.get("followersCount") is not None else pd.get("followersCount")}
    h = zcache.keep("profile_head", acc["id"], fetch, forced=fresh) or {}
    return {"id": acc["id"], "platform": acc["platform"], "username": acc.get("username"), **h,
            "followers": h.get("followers") if h.get("followers") is not None else acc.get("followers")}


def grid(account_id: str = "", cursor: str = "", fresh: bool = False) -> dict:
    """One page of an account's live posts, newest first, as a profile grid."""
    accs = accounts()
    if not accs:
        raise ValueError("No connected account to show yet. Connect one in Settings → Accounts.")
    acc = next((a for a in accs if a["id"] == account_id), None) or accs[0]
    z = Zernio()
    err: list = []

    def fetch():
        try:
            r = z.get("/inbox/comments", accountId=acc["id"], limit=PAGE, **({"cursor": cursor} if cursor else {})) or {}
        except ZernioError as e:
            err.append(e)
            return None
        pg = r.get("pagination") or {}
        return {"data": r.get("data") or [], "next": (pg.get("nextCursor") or pg.get("cursor")) if pg.get("hasMore") else None}
    page = zcache.keep("profile", f"{acc['id']}|{cursor}", fetch, forced=fresh)
    if page is None:
        raise ValueError(str(err[0]) if err else "Zernio didn't answer. Try again.")
    cache = read_json(state_dir() / "cache.json") or {}
    stats = {_code(p.get("url")): p for p in cache.get("posts") or [] if p.get("accountId") == acc["id"] and p.get("url")}
    zids = {_code(pp.get("url")): zp.get("id") for zp in cache.get("zposts") or [] for pp in zp.get("platforms") or []
            if pp.get("url") and pp.get("accountId") == acc["id"]}
    posts = []
    for d in page["data"]:
        if d.get("accountId") not in (None, acc["id"]):
            continue
        url = d.get("permalink")
        st = stats.get(_code(url)) or {}
        m = st.get("metrics") or {}
        posts.append({"id": d.get("id"), "accountId": acc["id"], "platform": d.get("platform") or acc["platform"], "url": url,
                      "thumb": d.get("picture") or st.get("thumb"), "caption": (d.get("content") or "")[:2200], "at": d.get("createdTime"),
                      "likes": d.get("likeCount") if d.get("likeCount") is not None else m.get("likes"), "comments": int(d.get("commentCount") or 0),
                      "kind": "reel" if re.search(r"/reels?/", str(url or "")) else "post",
                      "views": m.get("views"), "reach": m.get("reach"), "saves": m.get("saves"), "shares": m.get("shares"),
                      "zid": zids.get(_code(url)) or st.get("zid")})
    out = {"account": _head(z, acc, fresh) if not cursor else {"id": acc["id"], "platform": acc["platform"], "username": acc.get("username")},
           "accounts": accs, "posts": posts, "next": page["next"], "can": {"like": caps(acc["id"]).get("like", True)}}
    if not cursor and acc["platform"] == "instagram":
        out["stories"] = _stories(z, acc["id"], fresh)
    return out


def _stories(z, account_id: str, fresh: bool) -> list:
    def fetch():
        try:
            return (z.get(f"/accounts/{account_id}/instagram/stories") or {}).get("data") or []
        except ZernioError:
            return None
    rows = zcache.keep("stories", account_id, fetch, forced=fresh) or []
    return [{"id": s.get("id"), "video": str(s.get("mediaType") or "").upper() == "VIDEO", "url": s.get("permalink"),
             "thumb": s.get("thumbnailUrl") or (s.get("mediaUrl") if str(s.get("mediaType") or "").upper() != "VIDEO" else None),
             "media": s.get("mediaUrl"), "at": s.get("timestamp")} for s in rows if isinstance(s, dict)][:30]


def _node(c: dict, by_id: dict) -> dict:
    row = by_id.get(c.get("id")) or {}
    f = {**(c.get("from") or {}), **{k: v for k, v in (row.get("from") or {}).items() if v not in (None, "")}}
    pick = lambda k: row.get(k) if row.get(k) is not None else c.get(k)
    return {"id": c.get("id"), "author": f.get("username") or f.get("name"), "authorId": f.get("id"), "picture": f.get("picture") or f.get("profilePicture"),
            "mine": bool(f.get("isOwner") or (c.get("from") or {}).get("isOwner")), "text": pick("message") or "", "at": pick("createdTime"),
            "likes": pick("likeCount") or 0, "liked": bool(pick("isLiked")), "hidden": bool(pick("isHidden")),
            "can": {k: bool(pick("can" + k.capitalize()) if pick("can" + k.capitalize()) is not None else True) for k in ("reply", "delete", "hide")}}


def thread(post_id: str, account_id: str, count=None, fresh: bool = False) -> dict:
    """One post's comments as a conversation: comments newest first, each with its replies oldest first.
    `count` is the post's comment count from the grid: while it is the same, the kept comments are used."""
    if not post_id or not account_id:
        raise ValueError("No post.")
    import summary
    z = Zernio()
    errs: list = []

    def section(_name, fn):
        try:
            return fn()
        except ZernioError as e:
            errs.append(str(e))
            return None
    key = f"{post_id}|{account_id}"
    if fresh:
        zcache.drop("comments", key)
    elif count is None:                           # opened without the grid's count (from Interactions): a copy read in the
        hit = zcache.look("comments", key)        # last 10 minutes is used as it is; a busy post is a dozen requests
        if hit and time.time() - hit["ts"] < RECENT:
            count = hit.get("tag")
        else:
            zcache.drop("comments", key)
    rows, po, more = summary._post_comments(z, section, {"commentCount": count}, post_id, account_id)
    if not rows and errs:
        raise ValueError(errs[0])
    summary._name_replies(z, post_id, account_id, rows)
    by_id = {r.get("id"): r for r in rows if r.get("id") is not None}
    nested = {rp.get("id") for r in rows for rp in r.get("replies") or []}
    out, n = [], 0
    for r in rows:
        if r.get("id") in nested:                 # a reply Zernio also lists as a row: shown under its comment only
            continue
        node = _node(r, by_id)
        node["replies"] = sorted((_node(rp, by_id) for rp in r.get("replies") or [] if rp.get("id") is not None and not rp.get("_unknown")),
                                 key=lambda x: str(x.get("at") or ""))
        n += 1 + len(node["replies"])
        out.append(node)
    return {"post": {"id": post_id, "accountId": account_id, "url": po.get("permalink"), "caption": (po.get("text") or "")[:2200]},
            "comments": out, "count": n, "more": bool(more), "can": {"like": caps(account_id).get("like", True)}}


def _changed(post_id: str, account_id: str) -> None:
    """You wrote on a post: its kept comments and the grid's counts are out of date."""
    zcache.drop("comments", f"{post_id}|{account_id}")
    zcache.drop("profile")
    drop_cache()


def comment(post_id: str, account_id: str, text: str) -> dict:
    """A comment of your own on a post (not a reply to someone). Sent when the user presses Comment on text they typed."""
    text = (text or "").strip()
    if not post_id or not account_id:
        raise ValueError("No post.")
    if not text:
        raise ValueError("Write a comment first.")
    if len(text) > 2200:
        raise ValueError(f"A comment is up to 2,200 characters ({len(text)} now).")
    key = "bps-cm-" + hashlib.sha1(f"{post_id}|{text}|{int(time.time() // 60)}".encode()).hexdigest()[:16]      # a double click sends once
    res = Zernio()._req("POST", f"/inbox/comments/{post_id}", body={"accountId": account_id, "message": text}, headers={"Idempotency-Key": key}, retries=0)
    append_log({"ts": int(time.time()), "event": "comment_own", "postId": post_id, "via": "dashboard"})
    _changed(post_id, account_id)
    return {"sent": True, "id": res.get("commentId") or (res.get("data") or {}).get("commentId") or (res.get("comment") or {}).get("id")}


def like(post_id: str, account_id: str, comment_id: str = "", on: bool = True) -> dict:
    """Like (or unlike) a post or a comment as your account. When the network doesn't allow it for this
    connection, say why in plain words and remember it, so the hearts are hidden from then on."""
    if not post_id or not account_id:
        raise ValueError("No post.")
    path = f"/inbox/comments/{post_id}/{comment_id}/like" if comment_id else f"/inbox/posts/{post_id}/like"
    try:
        if on:
            Zernio()._req("POST", path, body={"accountId": account_id}, retries=0)
        else:
            Zernio()._req("DELETE", path, query={"accountId": account_id}, retries=0)
    except ZernioError as e:
        why = NO_LIKES.get(str(e.code or ""))
        if why:
            s = read_json(_caps_p(), {}) or {}
            s.setdefault(account_id, {})["like"] = False
            write_json(_caps_p(), s)
            raise ValueError(why) from None
        raise
    append_log({"ts": int(time.time()), "event": "like" if on else "unlike", "postId": post_id, "commentId": comment_id or None, "via": "dashboard"})
    zcache.drop("comments", f"{post_id}|{account_id}")
    return {"liked": bool(on)}
