"""Why it worked: what your best posts have in common that your weakest don't (Growth → 🔍 Why it worked).

The top quarter and the bottom quarter of your own published posts on one network (by views; reach when a
network gives no views) are compared on things that can be measured from the post itself: type, the length of
the first line and of the caption, a question or a number in the first line, hashtags, the weekday and hour,
a DM gift. Only clear differences are listed, each with its numbers.
It is a pattern in a small set of posts, not proof: every fact says how many posts it rests on, and under
8 posts nothing is concluded. PIX can then explain the facts in plain words (✨ Ask PIX).
"""
from __future__ import annotations

import re
import statistics
import time
from collections import Counter
from datetime import datetime, timezone

from store import config, read_json, state_dir
from store import zone as ZoneInfo

MIN_POSTS = 8
MIN_AGE = 48 * 3600           # a post younger than this is still collecting views
EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF]")


def _ts(iso) -> float:
    try:
        d = datetime.fromisoformat(str(iso).replace("Z", "+00:00"))
        return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).timestamp()
    except (TypeError, ValueError):
        return 0.0


def value(post: dict) -> float:
    m = post.get("metrics") or {}
    return float(m.get("views") or m.get("impressions") or m.get("reach") or 0)


def features(post: dict, kind: str | None, gift: bool, tz) -> dict:
    cap = (post.get("caption") or "").strip()
    hook = (cap.split("\n") or [""])[0].strip()
    at = _ts(post.get("publishedAt"))
    loc = datetime.fromtimestamp(at, tz) if at else None
    return {"kind": kind, "hookLen": len(hook), "capLen": len(cap), "question": "?" in hook or "؟" in hook,
            "number": bool(re.search(r"[0-9٠-٩]", hook)), "emoji": bool(EMOJI.search(hook)),
            "hashtags": len(re.findall(r"(?<!\w)#\w+", cap)), "gift": bool(gift),
            "weekday": (loc.weekday() + 1) % 7 if loc else None, "hour": loc.hour if loc else None}


def _row(post: dict, f: dict) -> dict:
    cap = (post.get("caption") or "").strip()
    return {"id": post.get("id"), "line": (cap.split("\n") or [""])[0][:120], "url": post.get("url"), "thumb": post.get("thumb"),
            "at": post.get("publishedAt"), "views": int(value(post)), "kind": f.get("kind")}


def why(cache: dict | None = None, platform: str | None = None, now: float | None = None) -> dict:
    """{enough, platform, platforms, n, top, bottom, facts, median}. facts: [{key, type, top, bottom, n}] where
    type is "share" (percent of posts that have it), "median" (a number) or "mode" (the most common value)."""
    cache = cache if cache is not None else (read_json(state_dir() / "cache.json", {}) or {})
    now = now or time.time()
    tz = ZoneInfo(config().get("timezone", "UTC"))
    story = {t.get("url") for z in cache.get("zposts") or [] for t in z.get("platforms") or []
             if t.get("url") and (t.get("fmt") or z.get("kind")) == "story"}
    posts = [p for p in cache.get("posts") or [] if value(p) > 0 and 0 < _ts(p.get("publishedAt")) < now - MIN_AGE
             and (p.get("caption") or "").strip() and p.get("url") not in story]      # a Story has no caption to compare
    count = Counter(p.get("platform") for p in posts)
    platforms = [k for k, _ in count.most_common() if k]
    platform = platform if platform in count else (platforms[0] if platforms else None)
    posts = [p for p in posts if p.get("platform") == platform]
    out = {"enough": False, "platform": platform, "platforms": platforms, "n": len(posts), "min": MIN_POSTS,
           "top": [], "bottom": [], "facts": [], "median": None}
    if len(posts) < MIN_POSTS:
        return out
    zkind = {z.get("id"): z.get("kind") for z in cache.get("zposts") or []}
    zfmt = {}
    for z in cache.get("zposts") or []:
        for t in z.get("platforms") or []:
            if t.get("url"):
                zfmt[t["url"]] = t.get("fmt") or z.get("kind")
    gifts = {a.get("zPostId") for a in cache.get("automations") or []} | {a.get("postId") for a in cache.get("automations") or []}
    posts.sort(key=value, reverse=True)
    k = max(3, min(10, len(posts) // 4))
    feat = lambda p: features(p, zfmt.get(p.get("url")) or zkind.get(p.get("zid")), p.get("zid") in gifts or p.get("id") in gifts, tz)
    top = [(p, feat(p)) for p in posts[:k]]
    bot = [(p, feat(p)) for p in posts[-k:]]
    facts = []
    for key in ("question", "number", "emoji", "gift"):
        a = round(100 * sum(1 for _, f in top if f[key]) / k)
        b = round(100 * sum(1 for _, f in bot if f[key]) / k)
        if abs(a - b) >= 30:
            facts.append({"key": key, "type": "share", "top": a, "bottom": b, "n": k})
    for key in ("hookLen", "capLen", "hashtags"):
        a = statistics.median(f[key] for _, f in top)
        b = statistics.median(f[key] for _, f in bot)
        hi, lo = max(a, b), min(a, b)
        if hi - lo >= (2 if key == "hashtags" else 15) and (lo == 0 or hi / lo >= 1.3):
            facts.append({"key": key, "type": "median", "top": round(a), "bottom": round(b), "n": k})
    for key in ("kind", "weekday", "hour"):
        ta = [f[key] for _, f in top if f[key] is not None]
        tb = [f[key] for _, f in bot if f[key] is not None]
        if len(ta) < max(2, k // 2) or len(tb) < max(2, k // 2):
            continue                                # too many posts where this isn't known (made outside the plugin)
        (va, na), (vb, nb) = Counter(ta).most_common(1)[0], Counter(tb).most_common(1)[0]
        if va != vb and na / len(ta) >= 0.5:
            facts.append({"key": key, "type": "mode", "top": va, "bottom": vb, "topShare": round(100 * na / len(ta)),
                          "bottomShare": round(100 * nb / len(tb)), "n": k})
    out.update(enough=True, top=[_row(p, f) for p, f in top], bottom=[_row(p, f) for p, f in bot], facts=facts,
               median=int(statistics.median(value(p) for p in posts)), k=k)
    return out
