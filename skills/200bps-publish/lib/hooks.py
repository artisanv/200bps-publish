"""Hook library: your own first lines, best first (Growth → 🪝 Hook library, `bps.py hooks`).

Every published post's first line with the views it got and how that compares with the middle post of the same
network ("+80% vs your usual"), so a hook that worked can be used again. The comparison is shown only when the
network has 5+ posts with views; one post is one result, not a rule.
Kept hooks (⭐ Keep, your own lines, PIX's new ones) live in `.bps/hooks.json` on this computer.
"""
from __future__ import annotations

import statistics
import time
import uuid

from store import read_json, state_dir, write_json

MIN_BASE = 5
MAX_KEPT = 200
SRC = ("post", "me", "pix")


def _line(caption: str) -> str:
    return ((caption or "").strip().split("\n") or [""])[0].strip()[:200]


def _value(p: dict) -> float:
    m = p.get("metrics") or {}
    return float(m.get("views") or m.get("impressions") or m.get("reach") or 0)


def kept() -> list[dict]:
    d = read_json(state_dir() / "hooks.json", [])
    return d if isinstance(d, list) else []


def keep(text: str, src: str = "me", origin: str | None = None, note: str = "") -> dict:
    text = " ".join(str(text or "").split())[:200]
    if not text:
        raise ValueError("Write the hook first.")
    rows = kept()
    for r in rows:
        if (r.get("text") or "").lower() == text.lower():
            return r                                # already kept: once is enough
    if len(rows) >= MAX_KEPT:
        raise ValueError(f"The library keeps up to {MAX_KEPT} hooks. Remove one first.")
    r = {"id": uuid.uuid4().hex[:8], "text": text, "src": src if src in SRC else "me", "from": origin or None,
         "note": str(note or "")[:200], "at": int(time.time())}
    rows.insert(0, r)
    write_json(state_dir() / "hooks.json", rows)
    return r


def drop(hook_id: str) -> bool:
    rows = kept()
    left = [r for r in rows if r.get("id") != hook_id]
    if len(left) == len(rows):
        return False
    write_json(state_dir() / "hooks.json", left)
    return True


def _in_bank() -> set:
    import ideas
    return {str(i.get(k) or "").strip().lower() for i in ideas.load() for k in ("hook", "title")} - {""}


def to_idea(text: str, platform: str | None = None, cache: dict | None = None) -> dict:
    """Put a first line into the idea bank as a new idea: {idea, added}. A line from one of your posts carries that
    post's own result (basis "results"); one you kept or wrote is yours (basis "mine"). The same line is never added twice."""
    import ideas
    text = " ".join(str(text or "").split())[:300]
    if not text:
        raise ValueError("Pick a line first.")
    for i in ideas.load():
        if text.lower() in (str(i.get("hook") or "").strip().lower(), str(i.get("title") or "").strip().lower()):
            return {"idea": i, "added": False}
    rows = library(cache=cache, limit=200)["hooks"]
    row = next((h for h in rows if h["text"].lower() == text.lower() and (not platform or h["platform"] == platform)), None) \
        or next((h for h in rows if h["text"].lower() == text.lower()), None)
    fields = {"title": text, "hook": text}
    if row:
        lift = row.get("lift")
        fields.update(basis="results", basedOn=" · ".join(x for x in (
            f"{row['views']:,} views", (f"{'+' if lift > 0 else ''}{lift}% vs your usual" if lift is not None else ""),
            str(row.get("platform") or ""), str(row.get("at") or "")[:10]) if x))
    return {"idea": ideas.add(fields), "added": True}


def library(cache: dict | None = None, platform: str | None = None, limit: int = 40) -> dict:
    """{hooks: your published first lines (best first), kept, base: the middle post's views per network}."""
    cache = cache if cache is not None else (read_json(state_dir() / "cache.json", {}) or {})
    posts = [p for p in cache.get("posts") or [] if _line(p.get("caption")) and _value(p) > 0]
    base = {}
    for net in {p.get("platform") for p in posts}:
        vals = [_value(p) for p in posts if p.get("platform") == net]
        if len(vals) >= MIN_BASE:
            base[net] = statistics.median(vals)
    seen: dict = {}
    for p in posts:
        if platform and p.get("platform") != platform:
            continue
        text, net, v = _line(p.get("caption")), p.get("platform"), _value(p)
        b = base.get(net)
        row = {"text": text, "platform": net, "views": int(v), "lift": round(100 * (v - b) / b) if b else None,
               "at": p.get("publishedAt"), "url": p.get("url"), "uses": 1}
        k = (text.lower(), net)
        if k in seen:                               # the same line posted twice: its best result, and how often
            row["uses"] = seen[k]["uses"] + 1
            if seen[k]["views"] >= row["views"]:
                seen[k]["uses"] = row["uses"]
                continue
        seen[k] = row
    hooks = sorted(seen.values(), key=lambda r: (r["lift"] if r["lift"] is not None else -1e9, r["views"]), reverse=True)
    kp = kept()
    kset = {(r.get("text") or "").lower() for r in kp}
    iset = _in_bank()
    for r in hooks:
        r["kept"] = r["text"].lower() in kset
        r["idea"] = r["text"].lower() in iset
    kp = [{**r, "idea": (r.get("text") or "").lower() in iset} for r in kp]
    return {"hooks": hooks[:max(1, min(int(limit or 40), 200))], "kept": kp, "base": {k: int(v) for k, v in base.items()},
            "n": len(hooks), "platforms": sorted({p.get("platform") for p in posts if p.get("platform")})}
