"""Zernio's answers, remembered between refreshes (.bps/zcache/).

A refresh used to ask Zernio for everything again, every time: about 57 requests and half a
minute, also right after you moved one post. Most of those answers cannot have changed. So:

- Each kind of answer has a shelf life (TTL below). Inside it, a refresh uses the kept answer.
- Where Zernio gives proof that nothing changed (a post's comment count, an automation's
  counters), the kept answer is used for as long as the proof holds, up to its shelf life.
- What you are working on is never kept: your posts, your accounts, which posts have comments.
- "Refresh from Zernio" (and `bps.py sync`) asks for everything again, except what has proof
  (FORCED below).
- A read that fails falls back to the last good answer (up to a day old) instead of a hole.

Nothing here is secret or sent anywhere: it is what Zernio already returned, on this computer.
`bps.py cache` shows it; `bps.py cache --clear` empties it.
"""
from __future__ import annotations

import hashlib
import threading
import time

from store import read_json, state_dir, write_json

MIN, HOUR = 60, 3600
# seconds a kept answer stays good for an automatic refresh
TTL = {
    "analytics": 10 * MIN,          # post numbers (views, likes): they move slowly
    "insights": 15 * MIN,           # this week's account numbers
    "insights_prev": 24 * HOUR,     # last week's: over, it cannot change (the dates are in the key)
    "follower_history": HOUR,       # one point a day
    "follower_stats": 15 * MIN,
    "best_time": 6 * HOUR,          # built from weeks of history
    "demographics": 6 * HOUR,
    "ice_breakers": HOUR,           # dropped when you set new ones
    "comments": 30 * MIN,           # with proof: the post's comment count (replies included)
    "auto_log": 30 * MIN,           # with proof: the automation's counters
    "dm_threads": 6 * HOUR,         # a full re-read this often; in between, only threads that changed
    "dm_tail": 7 * 24 * HOUR,       # with proof: the thread's last-change time (who wrote last, how many wait for you)
    "profile": 5 * MIN,             # one page of your posts on a network, as the Profile view shows them
    "profile_head": 15 * MIN,       # your name, picture and bio
    "stories": 5 * MIN,             # your Stories that are live now
    "stories_all": 15 * MIN,        # every Story with its numbers, the ended ones too (Inbox → People)
    "mentions": 5 * MIN,            # who mentioned you (Interactions)
    "lead_log": 24 * HOUR,          # with proof: the automation's counters (every page of its log, for Leads)
}
# what a refresh the user asked for may still reuse (seconds); everything else is read again
FORCED = {"insights_prev": 24 * HOUR, "comments": 10 * MIN, "dm_threads": 6 * HOUR, "dm_tail": 7 * 24 * HOUR, "lead_log": 24 * HOUR}
STALE_OK = 24 * HOUR                # a failed read may fall back to an answer this old
KEEP_DAYS = 14
STATS = {"hit": 0, "miss": 0, "stale": 0}
_LOCK = threading.Lock()


def _dir():
    return state_dir() / "zcache"


def _file(kind: str, key: str = ""):
    return _dir() / f"{kind}-{hashlib.sha1(str(key).encode('utf-8')).hexdigest()[:16]}.json"


def look(kind: str, key: str = "") -> dict | None:
    """The kept answer as stored: {ts, tag, v}, or None."""
    hit = read_json(_file(kind, key))
    return hit if isinstance(hit, dict) and "v" in hit and "ts" in hit else None


def put(kind: str, key: str, value, tag=None) -> None:
    write_json(_file(kind, key), {"ts": time.time(), "kind": kind, "tag": tag, "v": value})


def good(kind: str, hit: dict | None, tag=None, forced: bool = False) -> bool:
    """Is this kept answer still good to use?"""
    ttl = (FORCED if forced else TTL).get(kind, 0)
    return bool(hit and ttl and time.time() - hit["ts"] < ttl and (tag is None or hit.get("tag") == tag))


def keep(kind: str, key: str, fetch, tag=None, forced: bool = False):
    """The kept answer when it is still good, else fetch() (and keep that). fetch returns None when
    the read failed: then the last good answer is used, if there is one from the last day."""
    hit = look(kind, key)
    if good(kind, hit, tag, forced):
        with _LOCK:
            STATS["hit"] += 1
        return hit["v"]
    v = fetch()
    if v is None:
        if hit and time.time() - hit["ts"] < STALE_OK:
            with _LOCK:
                STATS["stale"] += 1
            return hit["v"]
        return None
    with _LOCK:
        STATS["miss"] += 1
    put(kind, key, v, tag)
    return v


def each(kind: str):
    """Every kept answer of one kind, whatever its key (reading only: nothing is asked, nothing is counted)."""
    d = _dir()
    if not d.is_dir():
        return
    for f in sorted(d.glob(f"{kind}-*.json")):
        hit = read_json(f)
        if isinstance(hit, dict) and "v" in hit:
            yield hit["v"]


def drop(kind: str | None = None, key: str | None = None) -> int:
    """Forget kept answers: one (kind + key), a whole kind, or everything. Returns how many."""
    d, n = _dir(), 0
    if not d.is_dir():
        return 0
    files = [_file(kind, key)] if kind and key is not None else d.glob(f"{kind}-*.json" if kind else "*.json")
    for f in files:
        try:
            f.unlink()
            n += 1
        except OSError:
            pass
    return n


def prune() -> None:
    """Answers nobody used for two weeks go (old date ranges, posts that left the Inbox)."""
    d = _dir()
    if not d.is_dir():
        return
    for f in d.glob("*.json"):
        try:
            if time.time() - f.stat().st_mtime > KEEP_DAYS * 86400:
                f.unlink()
        except OSError:
            pass


def summary() -> dict:
    """What is kept: per kind, how many answers, their size, and the age of the newest and oldest."""
    d, kinds, now = _dir(), {}, time.time()
    for f in (d.glob("*.json") if d.is_dir() else []):
        try:
            st = f.stat()
        except OSError:
            continue
        k = kinds.setdefault(f.name.rsplit("-", 1)[0], {"answers": 0, "bytes": 0, "newestMin": None, "oldestMin": None, "goodFor": None})
        age = round((now - st.st_mtime) / 60, 1)
        k["answers"] += 1
        k["bytes"] += st.st_size
        k["newestMin"] = age if k["newestMin"] is None else min(k["newestMin"], age)
        k["oldestMin"] = age if k["oldestMin"] is None else max(k["oldestMin"], age)
    for name, k in kinds.items():
        k["goodFor"] = f"{TTL[name] // 60} min" if name in TTL else None
    return {"kinds": kinds, "answers": sum(k["answers"] for k in kinds.values()), "bytes": sum(k["bytes"] for k in kinds.values()),
            "thisRun": dict(STATS)}
