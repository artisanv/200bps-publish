"""Interactions, on demand: what people did since you last looked, in one list.

Comments and replies come from what the dashboard already holds; message threads and mentions
are read when you open the list or press "Check now". Nothing here polls in the background.

- "Check now" first does the light refresh (your posts and comment counts; only posts whose
  count changed are read again), then reads the top of the message list and the mentions.
- Mentions: Zernio lists who mentioned you in the last 7 days (LinkedIn company pages,
  Facebook Pages, and Instagram accounts connected through Facebook Login). An Instagram
  mention can be answered from here; the reply is public, so it goes out only when the user
  presses Send on text they typed.
- What is new: the time of your last look is kept (.bps/inbox.json → activitySeen).
"""
from __future__ import annotations

import hashlib
import time

import zcache
from store import append_log, drop_cache, read_json, state_dir, write_json
from zernio import Zernio, ZernioError


def _path():
    return state_dir() / "inbox.json"


def _mentions(z, fresh: bool) -> tuple[list, str | None]:
    err: list = []

    def fetch():
        try:
            return (z.get("/inbox/mentions", limit=50) or {}).get("data") or []
        except ZernioError as e:
            err.append(str(e))
            return None
    rows = zcache.keep("mentions", "", fetch, forced=fresh)
    out = [{"id": m.get("id"), "platform": m.get("platform"), "type": m.get("type"), "accountId": m.get("accountId"),
            "who": m.get("authorUsername") or m.get("authorName"), "picture": m.get("authorPicture"), "text": (m.get("content") or "")[:600],
            "at": m.get("publishedAt") or m.get("createdAt"), "url": m.get("permalink"), "mediaId": m.get("mediaId"), "commentId": m.get("commentId"),
            "canReply": m.get("platform") == "instagram" and bool(m.get("mediaId"))} for m in rows or [] if isinstance(m, dict)]
    return out, (err[0] if err and rows is None else None)


def check(fresh: bool = False) -> dict:
    """Message threads and mentions for the Interactions list. fresh = the user pressed "Check now"."""
    import dms
    notes = []
    if fresh:
        import summary
        drop_cache()
        try:
            summary.build()                       # light: posts, accounts and comment counts; changed posts' comments
        except Exception as e:                    # the list still shows what is there
            notes.append(str(e)[:200])
    z = Zernio()
    try:
        d = dms.threads(30, fresh=fresh)
        threads = d.get("threads") or []
    except Exception as e:
        d, threads = {}, []
        notes.append(str(e)[:200])
    mentions, merr = _mentions(z, fresh)
    if merr:
        notes.append(merr[:200])
    s = read_json(_path(), {}) or {}
    return {"messages": threads, "checking": d.get("checking") or 0, "mentions": mentions, "seen": s.get("activitySeen") or 0,
            "at": int(time.time()), "notes": notes[:3]}


def seen() -> dict:
    """The user looked at the list: what comes after this moment is new next time."""
    s = read_json(_path(), {}) or {}
    s["activitySeen"] = int(time.time())
    write_json(_path(), s)
    return {"seen": s["activitySeen"]}


def reply_mention(account_id: str, media_id: str, comment_id: str, text: str) -> dict:
    """Answer an Instagram mention: under the comment that mentioned you, or as a comment on their post
    (a caption mention). Public, so only on the user's own Send."""
    text = (text or "").strip()
    if not account_id or not media_id:
        raise ValueError("This mention can't be answered from here. Open it on the network.")
    if not text:
        raise ValueError("Write a reply first.")
    if len(text) > 2200:
        raise ValueError(f"A reply is up to 2,200 characters ({len(text)} now).")
    body = {"accountId": account_id, "mediaId": media_id, "message": text, **({"commentId": comment_id} if comment_id else {})}
    key = "bps-mn-" + hashlib.sha1(f"{media_id}|{comment_id}|{text}|{int(time.time() // 60)}".encode()).hexdigest()[:16]
    Zernio()._req("POST", "/inbox/mentions/reply", body=body, headers={"Idempotency-Key": key}, retries=0)
    append_log({"ts": int(time.time()), "event": "mention_reply", "mediaId": media_id, "via": "dashboard"})
    return {"sent": True}
