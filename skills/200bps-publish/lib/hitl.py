"""Human-in-the-loop: questions the agent asks, answered in the dashboard
pop-up OR in the chat (first answer wins), plus free notes from the user.

    .bps/questions/<id>.json   {id, kind, question, options, input, confirm_word,
                                status: pending|answered|cancelled, answer, note, via}
    .bps/notes.jsonl           free notes typed in the dashboard ("Note to Claude")
    .bps/messages.jsonl        Claude's messages back to the user (`bps.py say`), shown in
                               the dashboard as a pop-up the user can answer, and in the chat

A question of kind "publish" can only be answered from the dashboard by typing
the confirm word exactly (default "go"); the server enforces it.
"""
from __future__ import annotations

import contextlib
import json
import os
import re
import time
import uuid

from store import read_json, state_dir, write_json

import oslock                           # fcntl on Linux/Mac, msvcrt on Windows

KINDS = ("choice", "text", "frames", "publish", "fix")


def qdir():
    d = state_dir() / "questions"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _slug(s: str) -> str:
    return re.sub(r"[^a-z0-9-]+", "-", s.lower()).strip("-")[:40]


def create(question: str, kind: str = "choice", options: list | None = None, allow_text: bool = True,
           placeholder: str = "", confirm_word: str = "go", qid: str | None = None, context: str = "",
           extra: dict | None = None) -> dict:
    if kind not in KINDS:
        raise ValueError(f"kind must be one of {KINDS}")
    q = {
        "id": _slug(qid) if qid else uuid.uuid4().hex[:8],
        "kind": kind,
        "question": question,
        "context": context,
        "options": options or [],
        "allow_text": allow_text or kind == "text",
        "placeholder": placeholder,
        "confirm_word": confirm_word if kind == "publish" else None,
        "status": "pending",
        "created": int(time.time()),
        **(extra or {}),
    }
    # only one pending question at a time: cancel older ones
    for p in qdir().glob("*.json"):
        old = read_json(p) or {}
        if old.get("status") == "pending":
            old["status"] = "cancelled"
            write_json(p, old)
    write_json(qdir() / f"{q['id']}.json", q)
    return q


def get(qid: str) -> dict | None:
    return read_json(qdir() / f"{_slug(qid)}.json")


def pending() -> dict | None:
    qs = [read_json(p) or {} for p in qdir().glob("*.json")]
    qs = [q for q in qs if q.get("status") == "pending"]
    return max(qs, key=lambda q: q.get("created", 0)) if qs else None


def answer(qid: str, value: str, note: str = "", via: str = "chat", edited: str = "") -> dict:
    q = get(qid)
    if not q:
        raise ValueError("Unknown question.")
    if q["status"] != "pending":
        return q                                   # first answer wins
    value = (value or "").strip()
    if q["kind"] == "publish" and via == "ui" and value.lower() != (q.get("confirm_word") or "go").lower():
        raise PermissionError(f"Type '{q.get('confirm_word') or 'go'}' to confirm.")
    if q["kind"] == "fix" and value.lower() not in ("approve", "reject", "edit"):
        # a free-text chat reply to a fix counts as an edited version only if it says so
        value, edited = ("edit", value) if value else (value, edited)
    if q["kind"] == "fix" and value.lower() == "edit" and not (edited or "").strip():
        raise ValueError("Edited text is empty.")
    if not value and not note:
        raise ValueError("Empty answer.")
    q.update(status="answered", answer=value, note=(note or "").strip(), via=via, answered=int(time.time()))
    if edited:
        q["edited"] = edited.strip()
    write_json(qdir() / f"{q['id']}.json", q)
    return q


def cancel(qid: str) -> dict | None:
    q = get(qid)
    if q and q["status"] == "pending":
        q["status"] = "cancelled"
        write_json(qdir() / f"{q['id']}.json", q)
    return q


def wait(qid: str, timeout: int = 900, poll: float = 1.0) -> dict:
    end = time.time() + timeout
    while time.time() < end:
        heartbeat()
        q = get(qid)
        if q and q["status"] != "pending":
            return q
        time.sleep(poll)
    return {**(get(qid) or {}), "status": "timeout"}


# ---------------------------------------------------------------- shared jsonl files
# The dashboard (server) and Claude (bps.py) both write notes.jsonl and messages.jsonl.
# Every append and every read-modify-write holds the same lock, so neither side can
# overwrite the other's change or read a half-written line.
@contextlib.contextmanager
def _locked(name: str):
    lock = state_dir() / f".{name}.lock"
    lock.parent.mkdir(parents=True, exist_ok=True)
    with open(lock, "a+") as f:
        oslock.lock(f, block=True, wait=10.0)
        try:
            yield
        finally:
            oslock.unlock(f)


_ROWS: dict = {}        # path -> (mtime_ns, size, file id, rows, raw): these files are read every second or two, parsed once per change


def _read_rows(p) -> tuple[list, list]:
    """(parsed rows, raw lines). A line that doesn't parse is kept as raw text so a
    rewrite never drops it; it is simply skipped by readers."""
    try:
        st = p.stat()
    except OSError:
        return [], []
    hit = _ROWS.get(str(p))
    # the file id too: a rewrite of the same size inside one clock tick (Windows ticks are coarse) is a new file, never the kept rows
    if hit and hit[0] == st.st_mtime_ns and hit[1] == st.st_size and hit[2] == getattr(st, "st_ino", 0):
        return [dict(r) if r is not None else None for r in hit[3]], list(hit[4])     # copies: callers change rows in place
    raw = [l for l in p.read_text(encoding="utf-8").splitlines() if l.strip()]
    rows = []
    for l in raw:
        try:
            rows.append(json.loads(l))
        except json.JSONDecodeError:
            rows.append(None)
    _ROWS[str(p)] = (st.st_mtime_ns, st.st_size, getattr(st, "st_ino", 0), [dict(r) if r is not None else None for r in rows], list(raw))
    return rows, raw


def _write_rows(p, rows: list, raw: list) -> None:
    lines = [json.dumps(r, ensure_ascii=False) if r is not None else l for r, l in zip(rows, raw)]
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text("".join(l + "\n" for l in lines), encoding="utf-8")
    os.replace(tmp, p)
    _ROWS.pop(str(p), None)          # what this program just wrote is read again, whatever the clock says


def _append(p, row: dict, lock: str) -> None:
    with _locked(lock), open(p, "a", encoding="utf-8") as f:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")


# ---------------------------------------------------------------- notes
# Things the user already did in the dashboard (it tells Claude so it knows): nothing is being worked on,
# so they never show as a running job. Claude still gets them through `watch` and acknowledges in one line.
INFO_TYPES = {"published", "plan_scheduled", "post_cancelled", "post_moved", "post_edited", "post_copied", "post_networks",
              "post_unpublished", "batch_scheduled", "trial_changed", "comment_deleted", "abtest_started", "account_connected",
              "archive_posts", "story_posted", "dm_sent"}


def add_note(text: str, action: dict | None = None) -> dict:
    """A note from the user. `action` makes it a structured request the agent
    must act on (e.g. {"type": "reschedule", "postId": ..., "at": ...})."""
    text = (text or "").strip()
    if not text and not action:
        raise ValueError("Empty note.")
    n = {"id": uuid.uuid4().hex[:8], "ts": int(time.time()), "text": text[:4000], "read": False}
    if action:
        n["action"] = action
    _append(state_dir() / "notes.jsonl", n, "notes")
    return n


def _handed_path():
    return state_dir() / "handed.json"


def hand(items: list[dict]) -> None:
    """Remember which notes Claude has been shown (by `watch` or `notes`), so
    `notes --mark-read` marks exactly those and never a note that arrived later.
    The dashboard shows them as "Claude got it" from this moment."""
    if not items:
        return
    with _locked("notes"):
        ids = set((read_json(_handed_path()) or {}).get("ids", [])) | {r["id"] for r in items}
        write_json(_handed_path(), {"ids": sorted(ids), "ts": time.time()})
        p = state_dir() / "notes.jsonl"
        rows, raw = _read_rows(p)
        got = {r["id"] for r in items}
        changed = False
        for r in rows:
            if r is not None and r["id"] in got and not r.get("status"):
                r["status"], r["statusTs"] = "received", int(time.time())
                changed = True
        if changed:
            _write_rows(p, rows, raw)


STATUSES = ("received", "working", "done", "failed")


def note_status(nid: str, status: str, text: str = "") -> dict:
    """Where Claude is with one note: working (text = the current step), done
    (text = the result) or failed (text = why). The dashboard shows it live."""
    if status not in STATUSES:
        raise ValueError("Status is received, working, done or failed.")
    p = state_dir() / "notes.jsonl"
    msgs = {m["id"]: m for m in _messages()} if status in CLOSED else {}      # read before the notes lock: never two locks at once
    with _locked("notes"):
        rows, raw = _read_rows(p)
        hit = next((r for r in rows if r is not None and r.get("id") == nid), None)
        if not hit:
            raise ValueError(f"Unknown note: {nid}")
        hit["status"], hit["statusTs"] = status, int(time.time())
        hit.pop("asked", None)
        if status == "working":
            hit["step"] = (text or "")[:300]
        elif status in CLOSED:
            hit["result"] = (text or "")[:2000]
            hit.pop("step", None)
            _close_above(rows, hit, msgs)
        _write_rows(p, rows, raw)
    return hit


CLOSED = ("done", "failed")
OVER = ("done", "failed", "stopped")


def _close_above(rows: list, note: dict, msgs: dict) -> int:
    """A finished note that was the user's answer to one of Claude's questions also finishes the note
    that question was about, and so on up the chain. So the original request never stays "working"
    after its follow-up was closed (it used to spin until someone closed it by hand)."""
    by = {r["id"]: r for r in rows if r is not None}
    n, cur, seen = 0, note, {note.get("id")}
    while cur.get("status") in OVER:
        a = cur.get("action") or {}
        if a.get("type") != "reply":
            break
        up = by.get((msgs.get(a.get("to")) or {}).get("to") or "")
        if not up or up["id"] in seen or up.get("status") in OVER:
            break
        seen.add(up["id"])
        up.update(status=cur["status"], statusTs=int(time.time()), result=(cur.get("result") or "")[:2000], read=True, closedBy=cur["id"])
        up.pop("step", None)
        up.pop("asked", None)
        cur, n = up, n + 1
    return n


def _note_asked(nid: str, mid: str) -> None:
    """Claude answered a note with a question: it is the user's turn, so the note is "asked", not "working"."""
    p = state_dir() / "notes.jsonl"
    with _locked("notes"):
        rows, raw = _read_rows(p)
        hit = next((r for r in rows if r is not None and r.get("id") == nid), None)
        if not hit or hit.get("status") in OVER:
            return
        hit.update(status="asked", statusTs=int(time.time()), asked=mid)
        hit.pop("step", None)
        _write_rows(p, rows, raw)


def heal() -> int:
    """Put right every note left open by mistake, whoever left it (an older version, or a reply sent
    without a status): a note whose last message from Claude was a question is "asked" while the user
    hasn't answered, and finished once the note carrying their answer is finished. Returns how many changed."""
    asked: dict = {}
    for m in _messages():
        if m.get("to") and m.get("expect"):
            asked[m["to"]] = m                        # the latest question about that note
    if not asked:
        return 0
    p = state_dir() / "notes.jsonl"
    changed = 0
    with _locked("notes"):
        rows, raw = _read_rows(p)
        by = {r["id"]: r for r in rows if r is not None}
        answer = {(r.get("action") or {}).get("to"): r for r in rows if r is not None and (r.get("action") or {}).get("type") == "reply"}
        for _ in range(6):                            # a chain settles in a few passes
            before = changed
            for nid, q in asked.items():
                n = by.get(nid)
                if not n or n.get("status") in OVER:
                    continue
                if n.get("status") == "working" and (n.get("statusTs") or 0) > q["ts"]:
                    continue                          # Claude went back to work on it after asking
                rp = answer.get(q["id"])
                if rp is not None and rp.get("status") in OVER:
                    n.update(status=rp["status"], statusTs=int(time.time()), read=True, closedBy=rp["id"],
                             result=(rp.get("result") or "")[:2000])
                    n.pop("step", None)
                    n.pop("asked", None)
                    changed += 1
                elif n.get("status") != "asked":
                    n.update(status="asked", statusTs=int(time.time()), asked=q["id"])
                    n.pop("step", None)
                    changed += 1
            if changed == before:
                break
        if changed:
            _write_rows(p, rows, raw)
    return changed


def note_over(req: dict) -> bool:
    """A fix request that is still "requested" (no suggestion came) although its note is finished,
    failed or stopped: pressing Fix again must send a new request, not wait for six hours."""
    if not req or req.get("status") != "requested" or not req.get("note"):
        return False
    n = next((r for r in notes(unread_only=False) if r.get("id") == req["note"]), None)
    return n is None or n.get("status") in ("done", "failed", "stopped")


def cancel_note(nid: str) -> dict:
    """The user stopped a note: Claude won't get it (or should drop it)."""
    p = state_dir() / "notes.jsonl"
    with _locked("notes"):
        rows, raw = _read_rows(p)
        hit = next((r for r in rows if r is not None and r.get("id") == nid), None)
        if not hit:
            raise ValueError(f"Unknown note: {nid}")
        if hit.get("status") in ("done", "failed"):
            return hit
        hit.pop("asked", None)
        hit.update(read=True, status="stopped", statusTs=int(time.time()), result="Stopped by you.")
        hit.pop("step", None)
        _write_rows(p, rows, raw)
    a = hit.get("action") or {}
    if a.get("job"):                                  # e.g. a Claude design: its job stops too
        try:
            import jobs
            jobs._update(a["job"], state="stopped", finished=time.time(), error="Stopped by you.")
        except Exception:
            pass
    if a.get("type") == "claude_image":
        try:
            import images
            images.claude_stop(a.get("job") or "")
        except Exception:
            pass
    return hit


def notes(unread_only: bool = True, mark_read: bool = False, ids: list | None = None) -> list[dict]:
    """List notes. With mark_read, mark as read only the notes Claude was shown
    (handed out by `watch`/`notes`), or exactly `ids` when given. Anything newer
    stays unread, so the next `watch` returns it."""
    p = state_dir() / "notes.jsonl"
    with _locked("notes"):
        rows, raw = _read_rows(p)
        good = [r for r in rows if r is not None]
        if not mark_read:
            return [r for r in good if not (unread_only and r.get("read"))]
        want = set(ids) if ids else set((read_json(_handed_path()) or {}).get("ids", []))
        marked = []
        for r in good:
            if r["id"] in want and not r.get("read"):
                r["read"] = True
                marked.append(r)
        if marked:
            _write_rows(p, rows, raw)
        if not ids:
            write_json(_handed_path(), {"ids": [], "ts": time.time()})
        return marked


# ---------------------------------------------------------------- Claude's messages
def _mpath():
    return state_dir() / "messages.jsonl"


def _messages() -> list[dict]:
    with _locked("messages"):
        rows, _ = _read_rows(_mpath())
    return [r for r in rows if r is not None]


def say(text: str, to: str = "", options: list | None = None, expect: bool = False, status: str = "", open_: dict | None = None) -> dict:
    """A message from Claude to the user (a reply to a note, a status, or a question that
    needs an answer). The dashboard pops it up; the user's reply comes back as a note.
    With status (and `to`), it also moves that note along: working shows the step
    under the note without a pop-up; done / failed close it with this text.
    Without a status, a note never stays open by mistake: a question (options / expect)
    marks it "asked" (the user's turn), and a plain answer finishes it. Finishing the note
    that carries the user's answer finishes the note the question was about too."""
    text = (text or "").strip()
    if not text:
        raise ValueError("Empty message.")
    if status:
        if not to:
            raise ValueError("--status needs --to <note id>.")
        n = note_status(to, status, text)
        if status in ("working", "received"):
            return {"id": "", "to": to, "status": status, "text": text, "note": n["id"]}
    m = {"id": uuid.uuid4().hex[:8], "ts": int(time.time()), "text": text[:4000], "to": to or "",
         "options": [str(o)[:80] for o in (options or []) if str(o).strip()][:6],
         "expect": bool(expect or options), "seen": False, "answered": False}
    if open_:                     # a window the dashboard opens, ready, on "Open it" (e.g. a filled-in Paste window)
        m["open"] = {k: open_[k] for k in ("kind", "post", "day", "time", "nets", "noTrial", "gift", "filter", "label") if k in open_}
    if status:
        m["status"] = status
    _append(_mpath(), m, "messages")
    if to and not status:
        try:
            if m["expect"]:                            # a question: the user's turn, never a spinner
                _note_asked(to, m["id"])
            else:                                      # a plain answer to a note is its result: the note is finished
                cur = next((r for r in notes(unread_only=False) if r.get("id") == to), None)
                if cur and cur.get("status") not in OVER:
                    note_status(to, "done", text)
        except (OSError, ValueError):
            pass
    return m


def _update_message(mid: str, **fields) -> dict:
    with _locked("messages"):
        rows, raw = _read_rows(_mpath())
        hit = None
        for r in rows:
            if r is not None and r.get("id") == mid:
                r.update(fields)
                hit = r
        if not hit:
            raise ValueError("Unknown message.")
        _write_rows(_mpath(), rows, raw)
    return hit


def seen(mid: str) -> dict:
    return _update_message(mid, seen=True)


def reply(mid: str, text: str) -> dict:
    """The user answers one of Claude's messages: it becomes a note Claude acts on."""
    text = (text or "").strip()
    if not text:
        raise ValueError("Write an answer first.")
    m = next((r for r in _messages() if r["id"] == mid), None)
    if not m:
        raise ValueError("Unknown message.")
    _update_message(mid, seen=True, answered=True)
    return add_note(text, {"type": "reply", "to": mid, "claudeSaid": m["text"][:1000]})


def thread(limit: int = 40) -> list[dict]:
    """The conversation, oldest first: your notes and Claude's messages."""
    mine = [{"id": n["id"], "ts": n["ts"], "from": "you", "text": n.get("text") or _describe(n.get("action") or {}),
             "read": n.get("read", False), "status": {"waiting": ""}.get(_shown_status(n), _shown_status(n)),
             "statusTs": n.get("statusTs"), "step": n.get("step"), "result": n.get("result"), "closedBy": n.get("closedBy")}
            for n in notes(unread_only=False)]
    theirs = [{**m, "from": "claude"} for m in _messages()]
    return sorted(mine + theirs, key=lambda r: r["ts"])[-limit:]


def _shown_status(n: dict) -> str:
    """What the dashboard shows. Claude marks a note read only after handling it,
    so a read note with no done/failed (older notes, or a reply without
    --status) counts as handled, not as still in progress."""
    st = n.get("status") or ""
    if n.get("read") and st in ("", "received"):
        return "handled"
    return st or "waiting"


def activity(limit: int = 60) -> list[dict]:
    """Your notes and requests, newest first, with where Claude is on each and
    its result: the dashboard's Activity bell."""
    out = []
    for n in notes(unread_only=False)[-limit:]:
        a = n.get("action") or {}
        out.append({"id": n["id"], "ts": n["ts"], "text": n.get("text") or _describe(a), "type": a.get("type") or "note",
                    "status": _shown_status(n), "statusTs": n.get("statusTs"), "step": n.get("step"), "result": n.get("result")})
    return out[::-1]


def _describe(action: dict) -> str:
    return "(" + str(action.get("type") or "request").replace("_", " ") + ")"


def unseen() -> dict | None:
    """The newest message from Claude the user hasn't seen yet."""
    rows = [m for m in _messages() if not m.get("seen")]
    return rows[-1] if rows else None


# ---------------------------------------------------------------- listening
def heartbeat() -> None:
    write_json(state_dir() / "watch.json", {"ts": time.time()})


def active() -> None:
    """Any bps.py command run by Claude: Claude Code is open and working."""
    write_json(state_dir() / "active.json", {"ts": time.time()})


def listening(grace: float = 15.0) -> bool:
    hb = read_json(state_dir() / "watch.json") or {}
    return time.time() - hb.get("ts", 0) < grace


def presence() -> str:
    """listening: the watch loop is waiting for your clicks.
    working:   Claude Code is open and busy (handling a request between two watches).
    closed:    no sign of Claude Code for 10 minutes; requests wait until it's opened."""
    if listening():
        return "listening"
    now = time.time()
    last = max((read_json(state_dir() / f) or {}).get("ts", 0) for f in ("watch.json", "active.json"))
    return "working" if now - last < 600 else "closed"


def watch(timeout: int = 3600, poll: float = 1.0) -> list[dict]:
    """Block until the user sends something from the dashboard (a note or a
    structured request), then return the unread items. The agent runs this in
    the background so dashboard clicks wake it up."""
    end = time.time() + timeout
    parent = os.getppid()
    while time.time() < end:
        if os.getppid() != parent:        # Claude Code is gone: don't pretend to listen, and take no note
            return []
        heartbeat()
        try:
            items = notes(unread_only=True)
        except (OSError, ValueError):     # never stop listening over one bad read
            items = []
        items = [n for n in items if n.get("status") not in OVER]      # stopped, or finished with its follow-up
        if items:
            hand(items)
            return items
        time.sleep(poll)
    return []
