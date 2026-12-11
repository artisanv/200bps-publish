"""Offers: what each DM gift brought, step by step (💰 Offers, `bps.py offers`).

One row per gift: the post's views → people who asked → got the gift → follow you → opened the link → customers.
- Views are the post's own number. Asked, got and opened come from Zernio's log of the gift (the Leads list).
- Follows is counted only where Instagram or Zernio said so; the rest is unknown, never guessed.
- Customers and money are YOUR marks (People → a person → 💰 Customer). No app can see a sale that happens
  outside Instagram, so nothing here is inferred from clicks.
"Which post brought them": every person is counted under the first post they ever touched (first touch).
All of it stays on this computer.
"""
from __future__ import annotations

import time

from store import read_json, state_dir

GOT = ("sent", "manual")


def _pct(a, b) -> float | None:
    return round(100.0 * a / b, 1) if a is not None and b else None


def build(fresh: bool = False, data: dict | None = None, cache: dict | None = None, now: float | None = None) -> dict:
    import people
    live = cache is None
    cache = cache if cache is not None else None
    data = data or people.build(fresh=fresh, cache=cache, now=now, full=True)
    cache = cache if cache is not None else (read_json(state_dir() / "cache.json", {}) or {})
    plist = {x["id"]: x for x in data.get("posts") or []}
    ppl = data.get("people") or []
    offers = []
    for a in cache.get("automations") or []:
        gid, st = a.get("id"), a.get("stats") or {}
        po = plist.get(a.get("postId")) or {}
        asked, got, follows, clicked, cust, value = set(), set(), set(), set(), set(), 0.0
        for p in ppl:
            evs = [e for e in p["events"] if e.get("g") == gid]
            if not evs:
                continue
            asked.add(p["key"])
            if any(e.get("gift") in GOT for e in evs):
                got.add(p["key"])
            if any(e.get("clicked") for e in evs):
                clicked.add(p["key"])
            if p.get("follows") is True:
                follows.add(p["key"])
            if p.get("customer"):
                cust.add(p["key"])
                value += float((p["customer"] or {}).get("value") or 0)
        z_clicks = st.get("uniqueClicks")
        n_click = max(len(clicked), int(z_clicks or 0))
        row = {"id": gid, "name": a.get("name") or "", "active": bool(a.get("active")), "followGate": bool(a.get("followGate")),
               "post": a.get("postId"), "line": po.get("line") or "", "thumb": po.get("thumb"), "url": po.get("url"),
               "at": po.get("at"), "views": po.get("views"),
               "asked": len(asked), "got": len(got), "follows": len(follows), "clicked": n_click,
               "customers": len(cust), "value": round(value, 2),
               "tracked": bool(st.get("trackedSends")) or n_click > 0,      # was the link a tracked button at all?
               "rates": {"asked": _pct(len(asked), po.get("views")), "got": _pct(len(got), len(asked)),
                         "follows": _pct(len(follows), len(got)), "clicked": _pct(n_click, len(got)),
                         "customers": _pct(len(cust), len(asked))}}
        offers.append(row)
    offers.sort(key=lambda r: (r["customers"], r["clicked"], r["asked"]), reverse=True)

    src: dict = {}
    for p in ppl:
        pid = p.get("source")
        if not pid:
            continue
        s = src.setdefault(pid, {"post": pid, "people": 0, "leads": 0, "clicked": 0, "follows": 0, "customers": 0, "value": 0.0})
        s["people"] += 1
        s["leads"] += 1 if p.get("gifts") else 0
        s["clicked"] += 1 if p.get("clicked") else 0
        s["follows"] += 1 if p.get("follows") is True else 0
        if p.get("customer"):
            s["customers"] += 1
            s["value"] += float((p["customer"] or {}).get("value") or 0)
    sources = []
    for s in src.values():
        po = plist.get(s["post"]) or {}
        sources.append({**s, "value": round(s["value"], 2), "line": po.get("line") or "", "thumb": po.get("thumb"), "url": po.get("url"),
                        "views": po.get("views"), "at": po.get("at")})
    sources.sort(key=lambda s: (s["customers"], s["leads"], s["people"]), reverse=True)
    custs = [p for p in ppl if p.get("customer")]
    totals = {"offers": len(offers), "asked": sum(r["asked"] for r in offers), "got": sum(r["got"] for r in offers),
              "clicked": sum(r["clicked"] for r in offers), "customers": len(custs),
              "value": round(sum(float((p["customer"] or {}).get("value") or 0) for p in custs), 2),
              "unplaced": sum(1 for p in custs if not p.get("source"))}
    return {"offers": offers, "sources": sources[:30], "totals": totals, "partial": bool(data.get("partial")),
            "at": int(now or time.time())}
