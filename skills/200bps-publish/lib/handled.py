"""Failed posts the user already dealt with ("Mark as handled").

A post that failed or only partly went out keeps that status in Zernio for
good, also when the user fixed it another way (posted it again, or decided to
leave it). Marked here, it stops counting as "needs attention": the dashboard
shows it calm, Today and `bps.py today` leave it out.

Only a local mark (.bps/handled.json). Nothing changes in Zernio, nothing is
published or removed, and it can be undone at any time.
"""
from __future__ import annotations

import time

from store import append_log, read_json, state_dir, write_json

FAILED = ("failed", "partial")


def _file():
    return state_dir() / "handled.json"


def marks() -> dict:
    d = read_json(_file(), {}) or {}
    return d if isinstance(d, dict) else {}


def is_handled(post_id: str) -> bool:
    return str(post_id or "") in marks()


def mark(post_id: str, on: bool = True, via: str = "dashboard") -> dict:
    """Mark a post as handled, or (on=False) as needing attention again."""
    pid = str(post_id or "").strip()
    if not pid or pid.startswith("local:"):
        raise ValueError("Pick a post that is in Zernio.")
    d = marks()
    if on:
        d[pid] = {"at": int(time.time())}
    else:
        d.pop(pid, None)
    write_json(_file(), d)
    append_log({"ts": int(time.time()), "event": "post_handled" if on else "post_unhandled", "postId": pid, "via": via})
    return {"postId": pid, "handled": bool(on), "count": len(d)}


def annotate(zposts: list[dict] | None) -> list[dict]:
    """The posts as the dashboard gets them: handled ones carry handled=True.
    Copies only what it changes; the kept answer from Zernio stays as it is."""
    d = marks()
    if not d:
        return zposts or []
    return [{**p, "handled": True} if p.get("id") in d else p for p in zposts or []]


def signature() -> str:
    return ",".join(sorted(marks()))


def listing(zposts: list[dict] | None) -> list[dict]:
    """Every marked post, with what the dashboard knows about it."""
    by = {p.get("id"): p for p in zposts or []}
    out = []
    for pid, m in sorted(marks().items(), key=lambda kv: -int((kv[1] or {}).get("at") or 0)):
        p = by.get(pid) or {}
        out.append({"postId": pid, "at": (m or {}).get("at"), "status": p.get("status"),
                    "line": ((p.get("caption") or "").strip().split("\n") or [""])[0][:120],
                    "scheduledFor": p.get("scheduledFor"),
                    "failed": [x.get("platform") for x in p.get("platforms") or [] if x.get("status") in ("failed", "error")]})
    return out
