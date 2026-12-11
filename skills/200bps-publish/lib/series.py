"""Series planner: one idea as a run of posts with dates (Growth → 🧩 Series planner, `bps.py series`).

You give the idea, how many posts and the rhythm; the days and hours come from the same rule as Batch schedule
(your best hour of that weekday when your results show one, else the hour you pick; days that already have a
post are skipped). PIX writes each part (title, first line, outline, call to action) and you see the plan here.
A series is a plan on this computer (`.bps/series.json`): nothing is scheduled or published by it. Each part
becomes a real post only when you make it and type go.
"""
from __future__ import annotations

import time
import uuid

from store import read_json, state_dir, write_json

MAX_PARTS, MAX_SERIES = 10, 30
STATUS = ("todo", "drafted", "posted", "skipped")


def _all() -> list[dict]:
    d = read_json(state_dir() / "series.json", [])
    return d if isinstance(d, list) else []


def list_series() -> list[dict]:
    return _all()


def slots(count: int, start: str = "", every: int = 2, hour: int = 20) -> list[dict]:
    """`count` days and times for the parts (see lib/batch.suggest: best hour per weekday, busy days skipped)."""
    import batch
    count = max(2, min(int(count or 5), MAX_PARTS))
    return batch.suggest(count, start=start, every=every, mode="best", hour=hour)


def _txt(v, n: int) -> str:
    return " ".join(str(v or "").split())[:n]


def save(obj: dict, idea: str = "") -> dict:
    """Store a series PIX (or you) wrote: {title, idea, parts: [{title, hook, outline: [...], cta, format, at}]}."""
    if not isinstance(obj, dict):
        raise ValueError("A series is an object with a title and parts.")
    parts = obj.get("parts")
    if not isinstance(parts, list) or not 2 <= len(parts) <= MAX_PARTS:
        raise ValueError(f"A series has 2 to {MAX_PARTS} parts.")
    out = []
    for i, p in enumerate(parts, 1):
        if not isinstance(p, dict) or not _txt(p.get("title") or p.get("hook"), 160):
            raise ValueError(f"Part {i} needs a title or a first line.")
        ol = p.get("outline") or []
        ol = [ol] if isinstance(ol, str) else ol
        out.append({"n": i, "title": _txt(p.get("title"), 160), "hook": _txt(p.get("hook"), 200),
                    "outline": [_txt(x, 200) for x in ol if _txt(x, 200)][:8], "cta": _txt(p.get("cta"), 200),
                    "format": _txt(p.get("format"), 30), "at": _txt(p.get("at"), 40) or None,
                    "basis": "data" if p.get("basis") == "data" else "",        # "data" = that hour is one of the user's own best
                    "status": "todo"})
    rows = _all()
    s = {"id": uuid.uuid4().hex[:8], "title": _txt(obj.get("title"), 160) or _txt(idea or obj.get("idea"), 160) or "Series",
         "idea": _txt(obj.get("idea") or idea, 600), "created": int(time.time()), "parts": out}
    rows.insert(0, s)
    write_json(state_dir() / "series.json", rows[:MAX_SERIES])
    return s


def set_part(series_id: str, n: int, status: str) -> dict:
    if status not in STATUS:
        raise ValueError("Status must be one of: " + ", ".join(STATUS) + ".")
    rows = _all()
    for s in rows:
        if s.get("id") == series_id:
            for p in s.get("parts") or []:
                if p.get("n") == int(n):
                    p["status"] = status
                    write_json(state_dir() / "series.json", rows)
                    return s
            raise ValueError("That part is not in this series.")
    raise ValueError("That series is not here any more.")


def drop(series_id: str) -> bool:
    rows = _all()
    left = [s for s in rows if s.get("id") != series_id]
    if len(left) == len(rows):
        return False
    write_json(state_dir() / "series.json", left)
    return True
