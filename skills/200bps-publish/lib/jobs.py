"""Background jobs: what is working right now, and how far along it is.

Long tasks (making images, publishing, batch scheduling, uploads, key tests,
refreshing from Zernio) register a job here and report progress. Jobs are kept
in .bps/jobs.json so work started from the chat (`bps.py image gen`, `batch
run`, `publish`) shows in the dashboard too.

    jid = jobs.start("image", "Making 2 images", total=2)
    jobs.progress(jid, done=1, step="Image 1 of 2 ready")
    jobs.finish(jid)                       # or finish(jid, ok=False, error="...")

`estimate=` gives a job without real steps a moving bar: it fills against the
expected seconds and stops at 95% until the work ends.

Finished jobs stay visible for a minute. A running job whose process is gone,
or that hasn't reported for 10 minutes, is shown as stopped.

Nothing runs for ever: every kind of job has a time limit (LIMITS). A job past
its limit is closed as "took too long", and the work itself stops at its next
step (`jobs.check()`, called before every Zernio request), so does a job the
user stopped. Background kinds (BACKGROUND: the Zernio refresh) give way to
whatever the user just clicked: see `zernio.py` (traffic).
"""
from __future__ import annotations

import os
import threading
import time
import uuid
from contextlib import contextmanager

from store import read_json, state_dir, write_json

KEEP_DONE = 60          # seconds a finished job stays in the list
STALE = 600             # no update for this long → stopped
NOTE_STALL = 30 * 60    # a note Claude took and never finished, with Claude Code gone this long → closed as not finished
# Seconds a job of each kind may run. Past it the job is closed and its work stops at the next step.
# Publishing, batch scheduling and sends have no limit here: cutting one halfway would be worse than waiting,
# and each of their network calls already gives up by itself.
LIMITS = {"sync": 300, "keytest": 60, "unpack": 600, "upload": 1800, "newpost": 600, "image": 1800, "leads": 300, "people": 300, "avatars": 600}
BACKGROUND = {"sync", "quiet", "avatars"}   # nobody is waiting on these: they run behind the user's clicks, at low priority
NOTE_QUIET = 5 * 60     # a note with no news from Claude for this long stops spinning: it shows as waiting
BOOT = uuid.uuid4().hex[:10]     # one per run of this process: a dashboard that restarts itself keeps its pid
_LOCK = threading.RLock()
_LOCAL = threading.local()


def _path():
    return state_dir() / "jobs.json"


def _load() -> dict:
    return read_json(_path(), {}) or {}


def _save(rows: dict) -> None:
    write_json(_path(), rows)


def _alive(pid: int) -> bool:
    if os.name == "nt":                 # os.kill(pid, 0) on Windows sends Ctrl+C or ends the process: ask Windows instead
        return _alive_windows(pid)
    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False
    except (PermissionError, OSError):
        return True


def _alive_windows(pid: int) -> bool:
    import ctypes
    k32 = ctypes.WinDLL("kernel32", use_last_error=True)
    h = k32.OpenProcess(0x1000, False, int(pid))          # PROCESS_QUERY_LIMITED_INFORMATION
    if not h:
        return ctypes.get_last_error() == 5                # access denied: it exists, it isn't ours
    try:
        code = ctypes.c_ulong()
        return bool(k32.GetExitCodeProcess(h, ctypes.byref(code))) and code.value == 259   # STILL_ACTIVE
    finally:
        k32.CloseHandle(h)


def _pstart(pid: int) -> str | None:
    """When that process started (Linux): tells a reused pid from the process that made the job."""
    try:
        with open(f"/proc/{pid}/stat", encoding="utf-8", errors="replace") as f:
            return f.read().rsplit(")", 1)[1].split()[19]
    except (OSError, IndexError):
        return None


class Aborted(BaseException):
    """The job on this thread was stopped by the user, or ran past its time limit.
    A BaseException, like KeyboardInterrupt: a plain `except Exception` deeper down must not swallow it."""


def limit_of(j: dict) -> float | None:
    """Seconds this job may run, or None when its kind has no limit."""
    v = j.get("limit") or LIMITS.get(j.get("kind"))
    return float(v) if v else None


def _late(j: dict, now: float) -> bool:
    lim = limit_of(j)
    return bool(lim) and now - j.get("started", now) > lim


def _lost(j: dict, now: float) -> bool:
    """A job marked running whose process is gone (or was replaced), that went silent, or that is past its time limit."""
    if now - j.get("updated", 0) > STALE or _late(j, now):
        return True
    pid = int(j.get("pid") or 0)
    if pid == os.getpid():
        return j.get("boot") not in (None, BOOT)          # made by this dashboard before it restarted itself
    if not _alive(pid):
        return True
    then, now_ = j.get("pstart"), _pstart(pid)
    return bool(then and now_ and then != now_)           # the pid belongs to another program now


def mine_running() -> bool:
    """Is a job of this very process still running? (The dashboard waits for it before restarting itself.)"""
    now = time.time()
    return any(j.get("state") == "running" and j.get("pid") == os.getpid() and not _lost(j, now) for j in _load().values())


def _update(jid: str, **fields) -> dict | None:
    with _LOCK:
        rows = _load()
        j = rows.get(jid)
        if not j:
            return None
        j.update(fields)
        j["updated"] = time.time()
        _save(rows)
        return j


def start(kind: str, label: str, total: int | None = None, estimate: float | None = None, step: str = "",
          limit: float | None = None) -> str:
    jid = uuid.uuid4().hex[:8]
    now = time.time()
    with _LOCK:
        rows = _load()
        rows = {k: v for k, v in rows.items() if not _gone(v, now)}
        rows[jid] = {"id": jid, "kind": kind, "label": label[:120], "state": "running", "step": step[:160],
                     "total": total, "done": 0, "pct": 0, "estimate": estimate, "started": now, "updated": now,
                     "pid": os.getpid(), "boot": BOOT, "pstart": _pstart(os.getpid()),
                     "limit": limit or LIMITS.get(kind), "prio": "low" if kind in BACKGROUND else "normal"}
        _save(rows)
    return jid


def progress(jid: str | None, done: int | None = None, pct: float | None = None, step: str | None = None,
             total: int | None = None) -> None:
    if not jid:
        return
    f: dict = {}
    if total is not None:
        f["total"] = total
    if done is not None:
        f["done"] = done
    if pct is not None:
        f["pct"] = max(0, min(100, round(pct)))
    if step is not None:
        f["step"] = step[:160]
    _update(jid, **f)


STOPPABLE = {"image", "sync", "keytest", "unpack", "claude", "upload", "newpost", "avatars"}   # never publishing or batch: half-done would be worse


def stop(jid: str) -> dict:
    """The user pressed Stop. A note to Claude is withdrawn; a job is marked
    stopped and whatever it returns later is thrown away."""
    if jid.startswith("n-"):
        import hitl
        return hitl.cancel_note(jid[2:])
    j = _load().get(jid)
    if not j:
        raise ValueError("That job already finished.")
    if j.get("kind") not in STOPPABLE:
        raise ValueError("This one can't be stopped halfway (it would leave things half done).")
    if j.get("state") != "running":
        return j
    try:                                       # a Claude design: withdraw the request too
        import images
        images.claude_stop(jid)
    except Exception:
        pass
    return _update(jid, state="stopped", finished=time.time(), error="Stopped by you.") or {}


def stopped(jid: str | None) -> bool:
    """Stopped by the user, or closed for taking too long: either way its result is thrown away."""
    if not jid:
        return False
    j = _load().get(jid) or {}
    return j.get("state") == "stopped" or (j.get("state") == "lost" and j.get("reason") == "timeout") \
        or (j.get("state") == "running" and _late(j, time.time()))


def finish(jid: str | None, ok: bool = True, error: str = "", step: str | None = None) -> None:
    if not jid or stopped(jid):                # stopped by the user: keep it that way
        return
    f = {"state": "done" if ok else "failed", "finished": time.time(), "error": (error or "")[:300]}
    if ok:
        f["pct"] = 100
    if step is not None:
        f["step"] = step[:160]
    _update(jid, **f)


def _too_long(j: dict) -> str:
    return f"Took too long (over {max(1, round((limit_of(j) or 60) / 60))} min), so it was stopped. Try again."


def _calm() -> None:
    """Background work runs at low CPU priority (Linux: this thread only; elsewhere it is skipped)."""
    try:
        import sys
        if sys.platform.startswith("linux") and hasattr(os, "setpriority"):
            os.setpriority(os.PRIO_PROCESS, threading.get_native_id(), 10)
    except Exception:
        pass


@contextmanager
def job(kind: str, label: str, total: int | None = None, estimate: float | None = None, step: str = "",
        limit: float | None = None):
    """`with jobs.job(...) as jid:` — finishes (or fails) the job automatically.
    Code deeper down can report with jobs.here(...), and stops when jobs.check() says so."""
    jid = start(kind, label, total, estimate, step, limit)
    prev = (getattr(_LOCAL, "jid", None), getattr(_LOCAL, "until", None), getattr(_LOCAL, "kind", None))
    lim = limit or LIMITS.get(kind)
    _LOCAL.jid, _LOCAL.until, _LOCAL.kind = jid, (time.time() + float(lim) if lim else None), kind
    if kind in BACKGROUND:
        _calm()
    try:
        yield jid
    except Aborted as e:
        j = _load().get(jid) or {}
        if j.get("state") == "running":           # past its limit (a stopped job keeps "stopped")
            _update(jid, state="lost", reason="timeout", finished=time.time(), error=str(e) or _too_long(j))
        raise
    except BaseException as e:
        finish(jid, ok=False, error=str(e) or type(e).__name__)
        raise
    else:
        j = _load().get(jid) or {}
        if j.get("state") == "running":
            finish(jid)
        # a stopped job keeps its "stopped" state
    finally:
        _LOCAL.jid, _LOCAL.until, _LOCAL.kind = prev


def time_left() -> float | None:
    """Seconds the job on this thread may still run (None: no job here)."""
    until = getattr(_LOCAL, "until", None)
    return None if until is None else until - time.time()


@contextmanager
def behind():
    """Small work nobody is waiting on and that isn't shown as a job (checking which message threads
    really wait for you): its Zernio requests go behind the user's clicks, like a refresh's."""
    prev = getattr(_LOCAL, "kind", None)
    _LOCAL.kind = "quiet"
    try:
        yield
    finally:
        _LOCAL.kind = prev


def background() -> bool:
    """Is this thread doing background work (nobody is waiting on it)?"""
    return getattr(_LOCAL, "kind", None) in BACKGROUND


def check() -> None:
    """Called between the steps of a job (before every Zernio request): raises Aborted when the
    user stopped the job on this thread or it ran past its time limit, so the work really ends."""
    jid = getattr(_LOCAL, "jid", None)
    if not jid:
        return
    left = time_left()
    if left is not None and left <= 0:
        raise Aborted(_too_long(_load().get(jid) or {"kind": getattr(_LOCAL, "kind", None)}))
    if stopped(jid):
        raise Aborted("Stopped by you.")


def here(**kw) -> None:
    """Report progress for the job running on this thread, if any."""
    progress(getattr(_LOCAL, "jid", None), **kw)


def current() -> str | None:
    return getattr(_LOCAL, "jid", None)


# ---------------- reading ----------------
def _gone(j: dict, now: float) -> bool:
    return j.get("state") != "running" and now - (j.get("finished") or j.get("updated") or 0) > KEEP_DONE


def _view(j: dict, now: float) -> dict:
    j = dict(j)
    if j["state"] == "running" and _lost(j, now):
        j["state"], j["error"] = "lost", (_too_long(j) if _late(j, now) else "Stopped before it finished.")
        if _late(j, now):
            j["reason"] = "timeout"
    pct = j.get("pct") or 0
    if j["state"] == "running":
        if j.get("total"):
            pct = max(pct, 100 * (j.get("done") or 0) / j["total"])
        if j.get("estimate"):
            pct = max(pct, min(95, 100 * (now - j["started"]) / max(1, j["estimate"])))
        pct = min(pct, 99)
    j["pct"] = round(pct)
    j["secs"] = round((j.get("finished") or now) - j["started"], 1)
    j["stoppable"] = j["state"] == "running" and j.get("kind") in STOPPABLE
    if j["state"] == "running" and limit_of(j):
        j["left"] = max(0, round(j["started"] + limit_of(j) - now))     # seconds until it would be stopped by itself
    for k in ("pid", "boot", "pstart"):
        j.pop(k, None)
    return j


def _claude() -> list[dict]:
    """Dashboard requests Claude hasn't finished yet: shown as 'Claude is working'."""
    import hitl
    labels = {"new_post": "Writing a caption", "image_prompt": "Writing an image prompt", "fix_request": "Writing a fix",
              "ideas_request": "Thinking of ideas", "report": "Preparing a report", "idea": "Drafting a post",
              "assign": "Preparing a post", "reschedule": "Moving a post"}
    out, now = [], time.time()
    presence = hitl.presence()            # listening / working (busy between two watches) / closed
    try:
        hitl.heal()                       # a note answered with a question is the user's turn; one whose answer is finished is finished
    except Exception:
        pass
    for n in hitl.notes(unread_only=False):
        if n.get("status") in ("done", "failed", "stopped", "asked") or (n.get("read") and n.get("status") != "working"):
            continue
        a = n.get("action") or {}
        typ = a.get("type") or "note"
        if typ in hitl.INFO_TYPES:        # something the user already did in the dashboard: nothing is being worked on
            continue
        label = labels.get(typ, "Reading your note")
        last = max(n.get("statusTs") or 0, n["ts"])
        state, step = "running", n.get("step") or ("Working on it…" if presence == "listening" else "PIX is busy with another step; yours is next")
        if presence == "closed":
            if n.get("read"):             # Claude said "working", then went away: say so instead of spinning for ever
                if now - last > NOTE_STALL:
                    try:
                        hitl.note_status(n["id"], "failed", "PIX stopped before finishing this one. Send it again when Claude Code is open.")
                    except Exception:
                        pass
                    continue
            else:                         # saved, and delivered as soon as Claude Code listens again
                state, step = "waiting", "Claude Code isn't listening. Open it and type /200bps-publish; your note is saved."
        elif now - last > NOTE_STALL and n.get("status") == "working":
            try:                          # marked working half an hour ago and no news since: closed, never a spinner for ever
                hitl.note_status(n["id"], "failed", "PIX didn't finish this one (no news for 30 minutes). Send it again.")
            except Exception:
                pass
            continue
        elif now - last > NOTE_QUIET:     # Claude Code is open but busy with something long: waiting, not spinning
            state, step = "waiting", "PIX is busy with a long task; your note is saved and comes next."
        out.append({"id": "n-" + n["id"], "kind": "claude", "stoppable": True, "label": "PIX: " + label, "step": step,
                    "state": state, "pct": None, "indeterminate": True, "started": n["ts"], "why": "busy" if state == "waiting" and presence != "closed" else "",
                    "secs": round(now - n["ts"]), "text": (n.get("text") or "")[:160]})
    return out


def active() -> list[dict]:
    """Running jobs first (newest first), then ones finished in the last minute."""
    now = time.time()
    with _LOCK:
        rows = _load()
        dead = [v for v in rows.values() if v.get("state") == "running" and _lost(v, now)]
        for v in dead:                    # say it once, then let it leave the list like any finished job
            late = _late(v, now)
            v.update(state="lost", error=_too_long(v) if late else "Stopped before it finished.", finished=now)
            if late:
                v["reason"] = "timeout"
        keep = {k: v for k, v in rows.items() if not _gone(v, now)}
        if dead or len(keep) != len(rows):
            _save(keep)
    views = [_view(j, now) for j in keep.values()]
    try:
        views += _claude()
    except Exception:
        pass
    views.sort(key=lambda j: (j["state"] != "running", -(j.get("started") or 0)))
    return views


def summary() -> dict:
    items = active()
    run = [j for j in items if j["state"] == "running"]
    known = [j["pct"] for j in run if j.get("pct") is not None]
    return {"running": len(run), "waiting": sum(1 for j in items if j["state"] == "waiting"),
            "pct": round(sum(known) / len(known)) if known else None, "items": items}
