"""Leads: everyone who asked for one of your DM gifts (Inbox → 🎯 Leads, `bps.py leads`).

One row per person, from what Zernio's DM automations logged for each comment
(GET /comment-automations/{id}/logs, every page, 200 at a time) plus the gifts sent by hand
from the Inbox: who they are, which gift, the word they commented, whether the gift reached
them, whether they follow you and whether they opened the link.

- Nothing is guessed. "Follows" is yes only when Zernio or Instagram said so (the follow-first
  gate passed, the log's commenterIsFollower, or a follow check); otherwise it is unknown.
  "Opened the link" is Zernio's tracked click, so only gifts whose link went through Zernio.
- Reading is cheap: each automation's log is kept (.bps/zcache, kind lead_log) while its
  counters stay the same, so opening the list again asks Zernio nothing new.
- It stays on this computer. The CSV download is a file you save yourself.
"""
from __future__ import annotations

import csv
import io
import json
import time

import jobs
import zcache
from store import read_json, state_dir
from zernio import Zernio, ZernioError

PAGE = 200            # Zernio's largest page for automation logs
MAX_PAGES = 50        # 10,000 log rows per automation, a safety cap
RANK = {"sent": 4, "manual": 4, "gated": 3, "failed": 2, "skipped": 1}


def _status(raw: str) -> str:
    raw = (raw or "").lower()
    return {"sent": "sent", "gated": "gated", "failed": "failed", "error": "failed"}.get(raw, "skipped")


def _all_logs(z: Zernio, aid: str) -> dict | None:
    """Every log row of one automation, newest first. None when Zernio couldn't be read."""
    out, skip, total, more = [], 0, 0, False
    try:
        for _ in range(MAX_PAGES):
            jobs.check()
            r = z.get(f"/comment-automations/{aid}/logs", limit=PAGE, skip=skip) or {}
            rows = r.get("logs") or []
            out += rows
            pg = r.get("pagination") or {}
            total = pg.get("total", len(out))
            if not pg.get("hasMore") or not rows:
                more = False
                break
            skip += len(rows)
            more = True
    except ZernioError:
        return None
    return {"logs": out, "total": total, "more": more}


def _automations(cache: dict, z: Zernio | None, fresh: bool) -> list[dict]:
    if fresh and z is not None:
        import summary
        try:
            r = z.automations((read_json(state_dir() / "config.json", {}) or {}).get("profile_id"))
            got = [summary.norm_automation(a) for a in summary._items(r)]
            if got or not cache.get("automations"):
                return got
        except ZernioError:
            pass
    return cache.get("automations") or []


def _person(people: dict, pid: str, username: str, name: str) -> dict:
    p = people.get(pid)
    if not p:
        p = people[pid] = {"key": pid, "id": None, "username": "", "name": "", "gifts": [], "follows": None,
                           "clicked": False, "first": None, "last": None}
    if username and not p["username"]:
        p["username"] = username
    if name and not p["name"]:
        p["name"] = name
    return p


def build(fresh: bool = False, cache: dict | None = None) -> dict:
    """{people, gifts, totals, partial, at}. fresh: read the automations list and every changed log now."""
    cache = cache if cache is not None else (read_json(state_dir() / "cache.json", {}) or {})
    z = None
    try:
        z = Zernio()
    except Exception:          # no key yet: show what was kept
        z = None
    autos = _automations(cache, z, fresh)
    posts = {p.get("id"): p for p in cache.get("zposts") or []}
    follow_cache = read_json(state_dir() / "follow_cache.json", {}) or {}
    people: dict = {}
    gifts, partial = [], False
    jobs.here(total=len(autos), done=0)
    for n, a in enumerate(autos, 1):
        aid = a.get("id")
        if not aid:
            continue
        tag = json.dumps(a.get("stats") or {}, sort_keys=True)
        r = (zcache.keep("lead_log", aid, lambda aid=aid: _all_logs(z, aid), tag=tag, forced=fresh) if z is not None
             else (zcache.look("lead_log", aid) or {}).get("v")) or {}
        if r.get("more") or (z is None and not r):
            partial = True
        post = posts.get(a.get("zPostId")) or {}
        line = ((post.get("caption") or "").strip().split("\n") or [""])[0][:120]
        g = {"id": aid, "name": a.get("name") or "", "post": line, "zPostId": a.get("zPostId"), "followGate": bool(a.get("followGate")),
             "keywords": a.get("keywords") or [], "people": 0, "sent": 0, "clicked": 0}
        seen = set()
        for lg in r.get("logs") or []:
            uid = str(lg.get("commenterId") or "")
            user = lg.get("commenterUsername") or ""
            key = uid or ("@" + user.lower() if user else "")
            if not key:
                continue
            p = _person(people, key, user, lg.get("commenterName") or "")
            p["id"] = p["id"] or (uid or None)
            st = _status(lg.get("status"))
            clicked = bool(lg.get("clickCount") or lg.get("clickedAt"))
            at = lg.get("createdAt")
            p["gifts"].append({"gift": aid, "name": g["name"], "post": line, "word": (lg.get("commentText") or "")[:200],
                               "status": st, "at": at, "clicked": clicked, "commentId": lg.get("commentId")})
            if clicked:
                p["clicked"] = True
            # follows: the follow-first gate let them through, or Zernio / Instagram said so
            fol = lg.get("commenterIsFollower")
            if g["followGate"] and st == "sent":
                fol = True
            if fol is True:
                p["follows"] = True
            elif fol is False and p["follows"] is None:
                p["follows"] = False
            if key not in seen:
                seen.add(key)
                g["people"] += 1
            g["sent"] += st == "sent"
            g["clicked"] += clicked
        gifts.append(g)
        jobs.here(done=n, step=g["name"][:60])

    # gifts you sent by hand from the Inbox (Send gift)
    ib = read_json(state_dir() / "inbox.json", {}) or {}
    comments = {c.get("id"): c for c in cache.get("comments") or []}
    for cid, h in (ib.get("handled") or {}).items():
        if (h or {}).get("how") != "gift":
            continue
        c = comments.get(cid)
        if not c or not (c.get("author") or c.get("authorId")):
            continue
        uid = str(c.get("authorId") or "")
        key = uid or "@" + str(c.get("author")).lower()
        if key not in people and "@" + str(c.get("author") or "").lower() in people:
            key = "@" + str(c.get("author")).lower()
        p = _person(people, key, c.get("author") or "", "")
        p["id"] = p["id"] or (uid or None)
        if any(x.get("commentId") == cid for x in p["gifts"]):
            continue
        cap = ((cache.get("commentPosts") or {}).get(c.get("postId")) or {}).get("caption") or ""
        at = h.get("ts")
        p["gifts"].append({"gift": "manual", "name": "", "post": (cap.strip().split("\n") or [""])[0][:120],
                           "word": (c.get("text") or "")[:200], "status": "manual",
                           "at": time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime(at)) if at else c.get("createdAt"),
                           "clicked": False, "commentId": cid})

    # follow checks the Inbox already made ({accountId}:{userId} → follows)
    for k, v in follow_cache.items():
        uid = k.split(":", 1)[-1]
        p = people.get(uid)
        if p and (v or {}).get("follows") is True:
            p["follows"] = True
        elif p and (v or {}).get("follows") is False and p["follows"] is None:
            p["follows"] = False

    out = []
    for p in people.values():
        p["gifts"].sort(key=lambda x: x.get("at") or "", reverse=True)
        ats = [x["at"] for x in p["gifts"] if x.get("at")]
        p["first"], p["last"] = (min(ats), max(ats)) if ats else (None, None)
        p["status"] = max((x["status"] for x in p["gifts"]), key=lambda s: RANK.get(s, 0), default="skipped")
        p["got"] = p["status"] in ("sent", "manual")
        p["count"] = len(p["gifts"])
        out.append(p)
    out.sort(key=lambda x: x.get("last") or "", reverse=True)
    totals = {"people": len(out), "got": sum(p["got"] for p in out), "clicked": sum(p["clicked"] for p in out),
              "follows": sum(p["follows"] is True for p in out), "waiting": sum(not p["got"] for p in out)}
    try:                                           # the saved profile picture, where Instagram shares one
        import avatars
        pics = avatars.have()
    except Exception:
        pics = {}
    for p in out:
        p["picture"] = pics.get(str(p.get("id"))) if p.get("id") else None
    return {"people": out, "gifts": gifts, "totals": totals, "partial": partial, "at": int(time.time())}


def pick(data: dict, show: str = "all", gift: str = "", q: str = "") -> list[dict]:
    """The rows for one filter: all, got (the gift reached them), clicked, follows, waiting (not yet)."""
    q = (q or "").strip().lower().lstrip("@")
    rows = data.get("people") or []
    if gift:
        rows = [p for p in rows if any(x["gift"] == gift for x in p["gifts"])]
    if show == "got":
        rows = [p for p in rows if p["got"]]
    elif show == "clicked":
        rows = [p for p in rows if p["clicked"]]
    elif show == "follows":
        rows = [p for p in rows if p["follows"] is True]
    elif show == "waiting":
        rows = [p for p in rows if not p["got"]]
    if q:
        rows = [p for p in rows if q in (p.get("username") or "").lower() or q in (p.get("name") or "").lower()
                or any(q in (x.get("word") or "").lower() for x in p["gifts"])]
    return rows


def _cell(v):
    """A comment can start with = + - @: a spreadsheet would run it as a formula. Such a cell gets a leading '."""
    s = "" if v is None else str(v)
    return "'" + s if s[:1] in ("=", "+", "-", "@", "\t", "\r") else s


def csv_text(rows: list[dict]) -> str:
    """A spreadsheet of the rows (UTF-8 with a BOM, so Excel shows Arabic names correctly)."""
    buf = io.StringIO()
    out = csv.writer(buf)

    class _W:      # every cell goes through _cell, the header too
        @staticmethod
        def writerow(r):
            out.writerow([_cell(x) for x in r])
    w = _W
    w.writerow(["username", "profile", "name", "status", "follows", "opened_link", "gifts", "words", "first_seen", "last_seen", "times", "instagram_id"])
    yn = {True: "yes", False: "no", None: "unknown"}
    for p in rows:
        user = p.get("username") or ""
        w.writerow([user, f"https://www.instagram.com/{user}/" if user else "", p.get("name") or "",
                    {"sent": "got the gift", "manual": "got the gift (sent by you)", "gated": "asked to follow first",
                     "failed": "failed", "skipped": "not sent"}.get(p.get("status"), p.get("status")),
                    yn.get(p.get("follows"), "unknown"), "yes" if p.get("clicked") else "no",
                    " | ".join(sorted({x.get("name") or "Inbox" for x in p["gifts"]})),
                    " | ".join(sorted({(x.get("word") or "").strip() for x in p["gifts"] if x.get("word")}))[:300],
                    (p.get("first") or "")[:10], (p.get("last") or "")[:10], p.get("count"),
                    "id:" + str(p["id"]) if p.get("id") else ""])       # "id:" keeps a spreadsheet from rounding a long number
    return "﻿" + buf.getvalue()
