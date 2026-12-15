"""Direct messages: read the account's DM threads and reply to them.

- Reading is quiet: listing threads and opening one never marks anything as read and never
  shows "Seen" to the other person. Only the explicit "Mark as read" does (Zernio then sends
  Instagram's seen receipt), so the user decides when the other side sees it.
- A reply is a private message to a real person, so it is sent only when the user presses
  Send on text they can see (from chat: only after their yes for that exact text, --confirm).
- Instagram and Facebook allow a reply for 24 hours after the person's last message, and up to
  7 days when a person (not an automation) writes it. A reply typed in the dashboard is a
  person's reply, so between 24 hours and 7 days it goes out with Meta's HUMAN_AGENT tag;
  a send from chat never uses the tag. After 7 days no app can reply: the thread says so.
- Nothing is kept on this computer except PIX's reply drafts (.bps/inbox.json → dmDrafts) and,
  per thread, who wrote last and how many messages wait for you (no message text).
  Messages are read live from Zernio each time.
- The unread number is yours, not Zernio's: Zernio counts every message a person sent since
  the thread was last marked read, also the ones you already answered in the Instagram app
  (27 "unread" on a thread where you wrote last). Here a thread waits for you only when the
  other person wrote last, and the number is their messages since your last one.
"""
from __future__ import annotations

import hashlib
import threading
import time
from datetime import datetime, timezone

import hitl
import zcache
from store import append_log, config, read_json, state_dir, write_json
from zernio import Zernio

NETS = ("instagram", "facebook")
WINDOW_H = 24               # anyone may reply this long after their last message
HUMAN_H = 7 * 24            # a person may reply this long (Meta's human-agent window)
MAX_TEXT = 1000             # Instagram's limit for one DM text
_MEMO: dict = {}            # the thread list, kept a few seconds: the page asks again while it is open
_MEMO_LOCK = threading.Lock()
LIST_KEEP = 20
TAIL = 20                   # newest messages looked at to see who wrote last
TAIL_CHECKS = 12            # threads checked per look at the list, behind your clicks; the rest on the next look
_TAIL_BUSY: set = set()


def _path():
    return state_dir() / "inbox.json"


def drafts() -> dict:
    return (read_json(_path(), {}) or {}).get("dmDrafts", {})


OPENED_MAX = 600            # threads remembered as opened here (the newest are kept)


def opened() -> dict:
    """{thread id: time of the newest message the user saw when they opened it in the dashboard}. Local only:
    it clears the thread's number here; Zernio and the other person are told nothing."""
    return (read_json(_path(), {}) or {}).get("dmOpened", {})


def _mark_opened(thread_id: str, msgs: list[dict]) -> None:
    newest = max((_ts(m.get("at")) for m in msgs), default=0.0)
    if not newest:
        return
    s = read_json(_path(), {}) or {}
    o = s.get("dmOpened") or {}
    if o.get(thread_id, 0) >= newest:
        return
    o[thread_id] = newest
    if len(o) > OPENED_MAX:
        o = dict(sorted(o.items(), key=lambda kv: kv[1])[-OPENED_MAX:])
    s["dmOpened"] = o
    write_json(_path(), s)
    with _MEMO_LOCK:
        _MEMO.clear()


def _ts(iso) -> float:
    try:
        return datetime.fromisoformat(str(iso).replace("Z", "+00:00")).timestamp()
    except (TypeError, ValueError):
        return 0.0


def _name(c: dict) -> tuple[str, str]:
    """(display name, @username). Instagram often gives the username only in participantName."""
    user = str(c.get("participantUsername") or "")
    if user.isdigit() or user == str(c.get("participantId") or ""):      # an id, not a handle: nothing to show after the @
        user = ""
    name = c.get("participantName") or user or "Instagram User"
    return name, ("" if user == name else user)


_UNREAD = {"ts": 0.0, "v": {}}
UNREAD_KEEP = 60            # the unread number is asked for once a minute, not with every look at the list


def _unread(z, fresh: bool = False) -> dict:
    with _MEMO_LOCK:
        if not fresh and time.time() - _UNREAD["ts"] < UNREAD_KEEP:
            return _UNREAD["v"]
    try:
        u = (z.get("/inbox/unread-count") or {}).get("data") or {}
    except Exception:
        return _UNREAD["v"]
    with _MEMO_LOCK:
        _UNREAD.update(ts=time.time(), v=u)
    return u


def waiting_in(msgs: list[dict]) -> dict:
    """From a thread's newest messages (any order): does it wait for you, and with how many messages?
    n = the other person's messages since your last one; mine = you wrote last."""
    rows = sorted(msgs, key=lambda m: _ts(m.get("createdAt") or m.get("at")), reverse=True)
    out = lambda m: m.get("direction") == "outgoing" or m.get("mine") is True
    ins = []
    for m in rows:
        if out(m):
            break
        ins.append(_ts(m.get("createdAt") or m.get("at")))
    n = len(ins)
    return {"n": n, "mine": bool(rows) and out(rows[0]), "all": bool(rows) and n == len(rows), "ins": ins}


def _stamp(c: dict) -> str:
    return str(c.get("updatedTime") or c.get("updatedAt") or "")


def _tail(c: dict) -> dict | None:
    """What is known about this thread's newest messages, good for as long as the thread hasn't changed."""
    hit = zcache.look("dm_tail", str(c.get("id")))
    return hit["v"] if zcache.good("dm_tail", hit, _stamp(c)) and "ins" in hit["v"] else None


def _yours(raw: int, tail: dict | None, seen: float) -> int:
    """The number a thread shows: the other person's messages since your last one that you haven't opened here.
    Never more than Zernio's own count; Zernio's count itself when the thread wasn't looked at yet."""
    if not raw:
        return 0
    if tail is None:
        return raw
    ins = tail.get("ins") or []
    new = [x for x in ins if x > seen] if seen else ins
    if tail["all"] and len(new) == len(ins):      # every message looked at is theirs and new: there may be more behind them
        return raw
    return min(raw, len(new))


def _check_tails(convs: list[dict], wait: bool = False) -> int:
    """Read the newest messages of threads Zernio calls unread, to see who really wrote last.
    A few per look, behind the user's clicks; each thread once until it changes. Returns how many are being checked."""
    with _MEMO_LOCK:
        todo = [c for c in convs if c.get("id") and int(c.get("unreadCount") or 0) > 0 and c["id"] not in _TAIL_BUSY and _tail(c) is None][:TAIL_CHECKS]
        _TAIL_BUSY.update(c["id"] for c in todo)
    if not todo:
        return 0

    def run():
        import jobs
        try:
            with jobs.behind():
                z = Zernio()
                for c in todo:
                    try:
                        q = {"limit": TAIL, "sortOrder": "desc", **({"accountId": c["accountId"]} if c.get("accountId") else {})}
                        r = z.get(f"/inbox/conversations/{c['id']}/messages", **q) or {}
                        zcache.put("dm_tail", str(c["id"]), waiting_in(r.get("messages") or r.get("data") or []), _stamp(c))
                    except Exception:
                        pass                              # asked again on the next look
        finally:
            with _MEMO_LOCK:
                _TAIL_BUSY.difference_update(c["id"] for c in todo)
                _MEMO.clear()

    th = threading.Thread(target=run, daemon=True)
    th.start()
    if wait:
        th.join(60)
    return len(todo)


def _row(c: dict, dr: dict, op: dict | None = None) -> dict:
    name, user = _name(c)
    prof = c.get("instagramProfile") or {}
    raw = int(c.get("unreadCount") or 0)
    tail = _tail(c) if raw else None
    # yours: their messages since your last one that you haven't opened here; unsure until the thread was looked at
    unread = _yours(raw, tail, float((op or {}).get(str(c.get("id")), 0) or 0))
    return {"id": c.get("id"), "platform": c.get("platform"), "accountId": c.get("accountId"), "account": c.get("accountUsername"),
            "name": name, "username": user, "userId": c.get("participantId") or None, "picture": c.get("participantPicture"), "last": (c.get("lastMessage") or "")[:200],
            "at": c.get("updatedTime") or c.get("updatedAt"), "unread": unread, "unsure": bool(raw and tail is None), "url": c.get("url"),
            "unseen": bool(raw and tail and tail["n"]),      # they wrote last and Instagram hasn't shown them "Seen": Mark as read is offered
            "follows": prof.get("isFollower"), "draft": bool(dr.get(c.get("id")))}


def threads(limit: int = 30, cursor: str = "", unread: bool = False, fresh: bool = False, wait: bool = False) -> dict:
    """One page of DM threads, newest first. `waiting` = threads on it where the other person wrote last;
    `checking` = threads whose number is still being looked at (the page asks again in a moment)."""
    key = (limit, cursor, unread)
    with _MEMO_LOCK:
        hit = _MEMO.get(key)
        if hit and not fresh and time.time() - hit[0] < LIST_KEEP:
            return hit[1]
    z = Zernio()
    q = {"limit": max(1, min(int(limit or 30), 100)), "sortOrder": "desc"}
    if cursor:
        q["cursor"] = cursor
    if unread:
        q["unread"] = "true"
    r = z.get("/inbox/conversations", **q) or {}
    dr = drafts()
    convs = [c for c in (r.get("data") or []) if c.get("platform") in NETS]
    checking = _check_tails(convs, wait)
    op = opened()
    rows = [_row(c, dr, op) for c in convs]
    if unread:                                    # Zernio's "unread" filter also lists threads you already answered
        rows = [x for x in rows if x["unread"]]
    u = _unread(z, fresh)
    out = {"threads": rows, "next": (r.get("pagination") or {}).get("nextCursor") if (r.get("pagination") or {}).get("hasMore") else None,
           "waiting": sum(1 for x in rows if x["unread"] and not x["unsure"]), "checking": sum(1 for x in rows if x["unsure"]),
           "unread": u.get("unreadConversations"), "failed": [f.get("error") for f in ((r.get("meta") or {}).get("failedAccounts") or [])][:3]}
    if not checking or wait:                      # while threads are being looked at, the next look must see their answers
        with _MEMO_LOCK:
            _MEMO[key] = (time.time(), out)
    return out


def _msg(m: dict) -> dict:
    atts = [{"type": a.get("type"), "url": a.get("url") or (a.get("payload") or {}).get("url")} for a in (m.get("attachments") or []) if isinstance(a, dict)]
    return {"id": m.get("id"), "mine": m.get("direction") == "outgoing", "text": m.get("message") or "", "at": m.get("createdAt"),
            "attachments": [a for a in atts if a["url"]][:6], "via": m.get("sentVia"), "status": m.get("deliveryStatus"),
            "story": bool(m.get("isStoryMention") or m.get("storyReply")), "deleted": bool(m.get("isDeleted")),
            "empty": bool(m.get("noRenderableContent"))}


def _window(msgs: list[dict], now: float | None = None) -> dict:
    """Can a reply go out now? From the other person's last message."""
    now = now or time.time()
    last_in = max((_ts(m["at"]) for m in msgs if not m["mine"]), default=0.0)
    if not last_in:
        return {"state": "closed", "lastIn": None, "hoursLeft": 0}
    hours = (now - last_in) / 3600
    iso = datetime.fromtimestamp(last_in, timezone.utc).isoformat()
    if hours <= WINDOW_H:
        return {"state": "open", "lastIn": iso, "hoursLeft": round(WINDOW_H - hours, 1)}
    if hours <= HUMAN_H:
        return {"state": "human", "lastIn": iso, "hoursLeft": round(HUMAN_H - hours, 1)}
    return {"state": "closed", "lastIn": iso, "hoursLeft": 0}


def read(thread_id: str, account_id: str = "", limit: int = 40, opened: bool = False) -> dict:
    """The newest messages of one thread, oldest first (chat order). Marks nothing as read at Zernio: the other
    person never sees "Seen" from this. opened = the user opened it in the dashboard: its number is cleared here."""
    if not thread_id:
        raise ValueError("No thread.")
    z = Zernio()
    q = {"limit": max(1, min(int(limit or 40), 100)), "sortOrder": "desc"}
    if account_id:
        q["accountId"] = account_id
    r = z.get(f"/inbox/conversations/{thread_id}/messages", **q) or {}
    msgs = [_msg(m) for m in (r.get("messages") or [])]
    msgs.sort(key=lambda m: _ts(m["at"]))
    d = drafts().get(thread_id)
    if opened:
        _mark_opened(thread_id, msgs)
    return {"thread": thread_id, "messages": msgs, "more": bool((r.get("pagination") or {}).get("hasMore")),
            "window": _window(msgs), "draft": d.get("text") if d else None, "waiting": waiting_in(msgs)}


def send(thread_id: str, account_id: str, text: str, via: str = "dashboard") -> dict:
    """Send one text reply. Dashboard = the user typed or approved it there. Chat = only after their yes."""
    text = (text or "").strip()
    if not thread_id or not account_id:
        raise ValueError("No thread.")
    if not text:
        raise ValueError("Write a message first.")
    if len(text) > MAX_TEXT:
        raise ValueError(f"A message is up to {MAX_TEXT} characters ({len(text)} now).")
    z = Zernio()
    cur = read(thread_id, account_id, limit=30)
    w = cur["window"]
    if w["state"] == "closed":
        raise ValueError("Instagram allows a reply only within 7 days of their last message. They need to write to you first."
                         if w["lastIn"] else "They haven't written to you in this thread, so no app can message them first.")
    body = {"accountId": account_id, "message": text}
    if w["state"] == "human":
        if via != "dashboard":
            raise ValueError("Their last message is over 24 hours old. Only a reply you type yourself in the dashboard can still go out (up to 7 days).")
        body["messageTag"] = "HUMAN_AGENT"          # a person wrote this: Meta's 7-day window for human replies
    key = "bps-dm-" + hashlib.sha1(f"{thread_id}|{text}|{int(time.time() // 60)}".encode()).hexdigest()[:16]    # a double click sends once
    res = z._req("POST", f"/inbox/conversations/{thread_id}/messages", body=body, headers={"Idempotency-Key": key}, retries=0)
    s = read_json(_path(), {}) or {}
    if (s.get("dmDrafts") or {}).pop(thread_id, None) is not None:
        write_json(_path(), s)
    with _MEMO_LOCK:
        _MEMO.clear()
    append_log({"ts": int(time.time()), "event": "dm_reply", "thread": thread_id, "via": via, "tag": body.get("messageTag")})
    m = res.get("message") if isinstance(res.get("message"), dict) else res.get("data") if isinstance(res.get("data"), dict) else {}
    return {"sent": True, "id": (m or {}).get("id") or res.get("messageId"), **read(thread_id, account_id)}


def mark_read(thread_id: str, account_id: str = "") -> dict:
    """Mark a thread as read. The other person then sees "Seen" (Zernio sends Instagram's read receipt)."""
    if not thread_id:
        raise ValueError("No thread.")
    Zernio()._req("POST", f"/inbox/conversations/{thread_id}/read", body={"accountId": account_id} if account_id else {})
    with _MEMO_LOCK:
        _MEMO.clear()
        _UNREAD["ts"] = 0.0
    return {"read": thread_id}


def save_draft(thread_id: str, text: str) -> dict:
    """PIX's reply draft for a thread: the user sees it in the box, edits it, and sends it themselves."""
    text = (text or "").strip()
    if not thread_id or not text:
        raise ValueError("Pass the thread id and the draft text.")
    s = read_json(_path(), {}) or {}
    s.setdefault("dmDrafts", {})[thread_id] = {"text": text[:MAX_TEXT], "ts": int(time.time())}
    write_json(_path(), s)
    with _MEMO_LOCK:
        _MEMO.clear()
    return {"saved": thread_id}


def drop_draft(thread_id: str) -> dict:
    s = read_json(_path(), {}) or {}
    (s.get("dmDrafts") or {}).pop(thread_id, None)
    write_json(_path(), s)
    return {"dropped": thread_id}


def ask_draft(thread_id: str, account_id: str, name: str = "") -> dict:
    """The user pressed "Ask PIX to draft a reply": hand Claude the last messages of that thread.
    Claude saves a draft (save_draft); nothing is sent until the user presses Send."""
    cur = read(thread_id, account_id, limit=20)
    if not cur["messages"]:
        raise ValueError("This thread has no messages to answer.")
    rows = [{"from": "me" if m["mine"] else "them", "text": (m["text"] or ("[attachment]" if m["attachments"] else ""))[:500], "at": m["at"]}
            for m in cur["messages"][-12:]]
    n = hitl.add_note(f"Draft a reply to this DM thread with {name or 'this person'}. Save it with "
                      f"`bps.py dms draft --thread {thread_id} --text \"...\"`; I send it myself.",
                      {"type": "dm_draft", "thread": thread_id, "name": name[:100], "window": cur["window"], "messages": rows})
    return {"queued": n["id"]}
