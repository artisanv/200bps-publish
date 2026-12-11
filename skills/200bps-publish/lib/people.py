"""People: everyone who left a trace on your account (Inbox → 👥 People, `bps.py people`).

Instagram never tells any app who only LOOKED at a profile or a post: no names, no ids, only
counts (views, reach). So this is the honest version of "who is watching me": one row per person
who did something you can see, with the posts they did it on.

- Who: their @username, name and Instagram id (the id Instagram gives your account for that
  person; it stays the same when they change their username).
- What: every comment and reply (from the dashboard's own data), every DM gift they asked for
  (the Leads list), a DM thread with them, a mention. Per person: the posts they touched, how
  many times, first and last seen.
- What people watch: each post's own view count next to how many of its viewers are known by
  name. The rest of the viewers stay anonymous; nothing is guessed.
- Reading is cheap: opening the list asks Zernio nothing new (comments, gift lists and DM threads
  are already kept); "Read again" does the light refresh first.
- It stays on this computer. The CSV download is a file you save yourself.
"""
from __future__ import annotations

import csv
import io
import time
from datetime import datetime, timezone

import jobs
import zcache
from store import read_json, state_dir

EVENTS = 12           # newest events kept per person in the list
WEEK = 7 * 86400


def _ts(iso) -> float:
    try:
        d = datetime.fromisoformat(str(iso).replace("Z", "+00:00").replace("+0000", "+00:00"))
        return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).timestamp()
    except (TypeError, ValueError):
        return 0.0


def _iso(ts: float) -> str | None:
    return time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime(ts)) if ts else None


def _line(caption: str) -> str:
    return ((caption or "").strip().split("\n") or [""])[0][:120]


def _posts(cache: dict) -> dict:
    """Every post a person could have touched, by its id on the network: first line, picture, link and its
    own numbers (views, reach) when the dashboard has them."""
    by_url = {p.get("url"): p for p in cache.get("posts") or [] if p.get("url")}
    out: dict = {}

    def add(pid, url, caption, thumb, platform="instagram", at=None):
        if not pid or pid in out:
            return
        m = by_url.get(url) or {}
        mt = m.get("metrics") or {}
        views = mt.get("views") or mt.get("impressions") or mt.get("reach")
        out[pid] = {"id": pid, "url": url, "line": _line(caption or m.get("caption") or ""), "thumb": thumb or m.get("thumb"),
                    "platform": m.get("platform") or platform, "at": at or m.get("publishedAt"),
                    "views": int(views) if views else None, "reach": int(mt["reach"]) if mt.get("reach") else None,
                    "people": 0, "actions": 0}

    for pid, po in (cache.get("commentPosts") or {}).items():
        add(pid, po.get("permalink"), po.get("caption"), po.get("thumb"))
    zposts = {z.get("id"): z for z in cache.get("zposts") or []}
    for a in cache.get("automations") or []:          # a gift's post may be older than the comments the dashboard holds
        z = zposts.get(a.get("zPostId")) or {}
        ig = next((t for t in z.get("platforms") or [] if t.get("platform") == "instagram"), {})
        add(a.get("postId"), ig.get("url"), z.get("caption"), (z.get("thumbs") or [None])[0], at=ig.get("publishedAt"))
    return out


def _person(people: dict, alias: dict, uid: str, username: str, name: str = "", platform: str = "instagram") -> dict | None:
    """The row for this person: by id first; a username seen with an id before joins that id's row."""
    uid, user = str(uid or ""), str(username or "").lstrip("@")
    ukey = "@" + user.lower() if user else ""
    key = uid or alias.get(ukey) or ukey
    if not key:
        return None
    if uid and ukey:
        old = people.pop(ukey, None) if alias.get(ukey) in (None, ukey) else None
        alias[ukey] = uid
        if old:                                    # met by username first: carry that row over to the id
            old["key"] = uid
            people[uid] = old
    elif ukey and ukey not in alias:
        alias[ukey] = key
    p = people.get(key)
    if not p:
        p = people[key] = {"key": key, "id": None, "username": "", "name": "", "platform": platform, "follows": None,
                           "comments": 0, "replies": 0, "gifts": 0, "got": False, "clicked": False, "mentions": 0, "dm": None,
                           "_ev": {}, "_posts": {}}
    p["id"] = p["id"] or (uid or None)
    if user and not p["username"]:
        p["username"] = user
    if name and name != user and not p["name"]:
        p["name"] = name
    return p


def _touch(p: dict, pid: str | None, at: str | None) -> None:
    if not pid:
        return
    x = p["_posts"].setdefault(pid, {"id": pid, "n": 0, "last": None})
    x["n"] += 1
    if at and (not x["last"] or _ts(at) > _ts(x["last"])):
        x["last"] = at


def _follow(p: dict, v) -> None:
    if v is True:
        p["follows"] = True
    elif v is False and p["follows"] is None:
        p["follows"] = False


def build(fresh: bool = False, cache: dict | None = None, now: float | None = None) -> dict:
    """{people, posts, totals, at, notes}. fresh: the light refresh first (posts, comment counts, changed
    comments, gift lists), then the list."""
    notes: list[str] = []
    if fresh and cache is None:
        import summary
        from store import drop_cache
        drop_cache()
        try:
            summary.build()
        except Exception as e:                     # the list still shows what is kept
            notes.append(str(e)[:200])
    cache = cache if cache is not None else (read_json(state_dir() / "cache.json", {}) or {})
    now = now or time.time()
    posts = _posts(cache)
    people: dict = {}
    alias: dict = {}
    jobs.here(total=4, done=0, step="Comments")

    # 1. comments and replies (the dashboard's own data; your own replies are never in it)
    for c in cache.get("comments") or []:
        p = _person(people, alias, c.get("authorId"), c.get("author"), platform=c.get("platform") or "instagram")
        if not p:
            continue
        reply = bool(c.get("parentId"))
        p["replies" if reply else "comments"] += 1
        p["_ev"]["c:" + str(c.get("id"))] = {"kind": "reply" if reply else "comment", "at": c.get("createdAt"), "text": (c.get("text") or "")[:200],
                                             "post": c.get("postId"), "url": c.get("url")}
        _touch(p, c.get("postId"), c.get("createdAt"))

    # 2. gifts asked for (the Leads list: every page of every automation's log, kept)
    jobs.here(done=1, step="Gift lists")
    try:
        import leads
        ld = leads.build(fresh=fresh, cache=cache)
    except Exception as e:
        ld = {"people": [], "gifts": []}
        notes.append(str(e)[:200])
    gift_post = {a.get("id"): a.get("postId") for a in cache.get("automations") or []}
    for lp in ld.get("people") or []:
        p = _person(people, alias, lp.get("id"), lp.get("username"), lp.get("name") or "")
        if not p:
            continue
        _follow(p, lp.get("follows"))
        p["clicked"] = p["clicked"] or bool(lp.get("clicked"))
        p["got"] = p["got"] or bool(lp.get("got"))
        for g in lp.get("gifts") or []:
            p["gifts"] += 1
            ek = "c:" + str(g.get("commentId")) if g.get("commentId") else f"g:{g.get('gift')}:{g.get('at')}"
            ev = p["_ev"].get(ek)
            if ev:                                 # the same comment, already counted: it only gains the gift mark
                ev["gift"] = g.get("status")
                continue
            pid = gift_post.get(g.get("gift"))
            p["_ev"][ek] = {"kind": "gift", "at": g.get("at"), "text": (g.get("word") or "")[:200], "post": pid, "url": None,
                            "gift": g.get("status")}
            _touch(p, pid, g.get("at"))

    # 3. DM threads (kept by the refresh: who, and when the thread last moved; never what was written)
    jobs.here(done=2, step="DM threads")
    accounts = {str(a.get("id")) for a in cache.get("accounts") or [] if a.get("platform") in ("instagram", "facebook") and a.get("id")}
    accounts |= {str(c.get("accountId")) for c in cache.get("comments") or [] if c.get("accountId")}
    for aid in sorted(accounts):
        for cv in ((zcache.look("dm_threads", aid) or {}).get("v") or {}).get("convs") or []:
            user = str(cv.get("participantUsername") or "")
            if user.isdigit() or user == str(cv.get("participantId") or ""):
                user = ""
            name = cv.get("participantName") or ""
            if not user and name and " " not in name and name != "Instagram User":
                user = name                        # Instagram often gives the username only in participantName
            p = _person(people, alias, cv.get("participantId"), user, "" if name in (user, "Instagram User") else name)
            if not p:
                continue
            at = cv.get("updatedTime")
            if not p["dm"] or _ts(at) > _ts(p["dm"].get("at")):
                p["dm"] = {"thread": cv.get("id"), "at": at, "account": aid}

    # 4. mentions (Zernio lists the last 7 days, where the network allows it)
    jobs.here(done=3, step="Mentions")
    try:
        import activity
        from zernio import Zernio
        ms, _err = activity._mentions(Zernio(), fresh)
    except Exception:
        ms = []
    for m in ms or []:
        p = _person(people, alias, "", m.get("who"), platform=m.get("platform") or "instagram")
        if not p:
            continue
        p["mentions"] += 1
        p["_ev"]["m:" + str(m.get("id"))] = {"kind": "mention", "at": m.get("at"), "text": (m.get("text") or "")[:200], "post": None, "url": m.get("url")}

    # follow checks the Inbox already made ({accountId}:{userId} → follows)
    for k, v in (read_json(state_dir() / "follow_cache.json", {}) or {}).items():
        p = people.get(k.split(":", 1)[-1])
        if p:
            _follow(p, (v or {}).get("follows"))

    out = []
    for p in people.values():
        ev = sorted(p.pop("_ev").values(), key=lambda e: _ts(e.get("at")), reverse=True)
        ps = sorted(p.pop("_posts").values(), key=lambda x: _ts(x.get("last")), reverse=True)
        ats = [_ts(e.get("at")) for e in ev if e.get("at")] + ([_ts(p["dm"].get("at"))] if p["dm"] and p["dm"].get("at") else [])
        ats = [a for a in ats if a]
        p["actions"] = len(ev) + (1 if p["dm"] else 0)
        p["posts"], p["nposts"] = ps, len(ps)
        p["events"], p["more"] = ev[:EVENTS], max(0, len(ev) - EVENTS)
        p["first"], p["last"] = (_iso(min(ats)), _iso(max(ats))) if ats else (None, None)
        p["new"] = bool(ats) and now - min(ats) < WEEK
        p["repeat"] = p["nposts"] >= 2
        for x in ps:
            if x["id"] in posts:
                posts[x["id"]]["people"] += 1
                posts[x["id"]]["actions"] += x["n"]
        out.append(p)
    out.sort(key=lambda x: (x["actions"], x["nposts"], _ts(x.get("last"))), reverse=True)
    plist = sorted(posts.values(), key=lambda x: (x.get("views") or 0, x.get("people") or 0), reverse=True)
    totals = {"people": len(out), "repeat": sum(p["repeat"] for p in out), "new": sum(p["new"] for p in out),
              "follows": sum(p["follows"] is True for p in out), "dm": sum(bool(p["dm"]) for p in out),
              "gift": sum(p["gifts"] > 0 for p in out), "withId": sum(bool(p["id"]) for p in out),
              "comments": sum(p["comments"] + p["replies"] for p in out)}
    jobs.here(done=4)
    return {"people": out, "posts": plist, "totals": totals, "partial": bool(ld.get("partial")), "at": int(now), "notes": notes[:3]}


SHOWS = ("all", "repeat", "new", "follows", "dm", "gift")


def pick(data: dict, show: str = "all", post: str = "", q: str = "", sort: str = "active") -> list[dict]:
    """The rows for one filter: all, repeat (on 2+ posts), new (first seen this week), follows, dm (a DM thread),
    gift (asked for one). post = only who touched that post. sort: active (most actions) or new (latest first)."""
    q = (q or "").strip().lower().lstrip("@")
    rows = data.get("people") or []
    if post:
        rows = [p for p in rows if any(x["id"] == post for x in p["posts"])]
    if show == "repeat":
        rows = [p for p in rows if p["repeat"]]
    elif show == "new":
        rows = [p for p in rows if p["new"]]
    elif show == "follows":
        rows = [p for p in rows if p["follows"] is True]
    elif show == "dm":
        rows = [p for p in rows if p["dm"]]
    elif show == "gift":
        rows = [p for p in rows if p["gifts"]]
    if q:
        rows = [p for p in rows if q in (p.get("username") or "").lower() or q in (p.get("name") or "").lower() or q in str(p.get("id") or "")
                or any(q in (e.get("text") or "").lower() for e in p["events"])]
    if sort == "new":
        rows = sorted(rows, key=lambda p: _ts(p.get("last")), reverse=True)
    return rows


def csv_text(rows: list[dict], posts: list[dict] | None = None) -> str:
    """A spreadsheet of the rows (UTF-8 with a BOM, so Excel shows Arabic names correctly). A cell that starts
    like a formula gets a leading ' (the same guard as the Leads CSV)."""
    from leads import _cell
    link = {x["id"]: x.get("url") or "" for x in posts or []}
    buf = io.StringIO()
    out = csv.writer(buf)
    row = lambda r: out.writerow([_cell(x) for x in r])
    row(["username", "profile", "name", "instagram_id", "follows", "actions", "comments", "replies", "gifts_asked", "got_gift",
         "opened_link", "mentions", "dm_thread", "posts", "first_seen", "last_seen", "post_links"])
    yn = {True: "yes", False: "no", None: "unknown"}
    for p in rows:
        user = p.get("username") or ""
        row([user, f"https://www.instagram.com/{user}/" if user and p.get("platform") == "instagram" else "", p.get("name") or "",
             "id:" + str(p["id"]) if p.get("id") else "", yn.get(p.get("follows"), "unknown"), p.get("actions"), p.get("comments"), p.get("replies"), p.get("gifts"),
             "yes" if p.get("got") else "no", "yes" if p.get("clicked") else "no", p.get("mentions"), "yes" if p.get("dm") else "no",
             p.get("nposts"), (p.get("first") or "")[:10], (p.get("last") or "")[:10],
             " | ".join(link.get(x["id"]) or x["id"] for x in p["posts"][:10])])
    return "﻿" + buf.getvalue()
