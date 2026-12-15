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

On top of the list (all local, `.bps/people.json`):
- Fan score (0-100): points for what a person did (comments, replies, more than one post, a gift asked for and
  received, the link opened, follows, a DM thread, mentions), lowered when they have been away. It describes
  engagement; it is not Instagram's number and not a prediction.
- Your marks: ⭐ star, a note, tags, 💰 customer (with an optional amount). Only you set them.
- Top fans = the people you starred plus the ten highest scores. A top fan's comment that still waits for your
  reply is an alert (Today, and Inbox → People → Waiting).
- Went quiet = someone who mattered (2+ actions, follows, starred or a customer) and was last seen 30+ days ago.
  First and last seen are remembered here, so this stays right after old comments leave the dashboard's window.
"""
from __future__ import annotations

import csv
import io
import time
from datetime import datetime, timezone

import jobs
import zcache
from store import read_json, state_dir, write_json

EVENTS = 12           # newest events kept per person in the list
WEEK = 7 * 86400
DAY = 86400
QUIET_DAYS = 30
TOP_FANS = 10
FAN_MIN = 30          # a score below this is never a "top fan" by itself
TAG_MAX, TAGS_MAX, NOTE_MAX = 24, 8, 2000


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
        out[pid] = {"id": pid, "nid": None if str(pid).startswith("z:") else pid, "zid": m.get("zid") or None,
                    "url": url, "line": _line(caption or m.get("caption") or ""), "thumb": thumb or m.get("thumb"),
                    "platform": m.get("platform") or platform, "at": at or m.get("publishedAt"),
                    "views": int(views) if views else None, "reach": int(mt["reach"]) if mt.get("reach") else None,
                    # counts only: no network tells an app WHO liked, saved or shared
                    **{k: (int(mt[k]) if isinstance(mt.get(k), (int, float)) else None) for k in ("likes", "comments", "saves", "shares")},
                    "people": 0, "actions": 0}

    for pid, po in (cache.get("commentPosts") or {}).items():
        add(pid, po.get("permalink"), po.get("caption"), po.get("thumb"))
    zposts = {z.get("id"): z for z in cache.get("zposts") or []}
    for a in cache.get("automations") or []:          # a gift's post may be older than the comments the dashboard holds
        z = zposts.get(a.get("zPostId")) or {}
        ig = next((t for t in z.get("platforms") or [] if t.get("platform") == "instagram"), {})
        add(a.get("postId"), ig.get("url"), z.get("caption"), (z.get("thumbs") or [None])[0], at=ig.get("publishedAt"))
    # every other published post, for its numbers (likes, views…). Nobody commented there, so the network's own id of
    # the post is not known here: the row is keyed "z:<id>" and shows Zernio's id only. Stories have their own list.
    have = {r["url"] for r in out.values() if r.get("url")}
    for m in cache.get("posts") or []:
        url = m.get("url")
        if url and url not in have and "/stories/" not in url and m.get("id"):
            have.add(url)
            add("z:" + str(m["id"]), url, m.get("caption"), m.get("thumb"), platform=m.get("platform") or "instagram", at=m.get("publishedAt"))
    return out


STORY_NUMS = ("views", "reach", "replies", "shares", "follows", "profileVisits", "linkClicks")


def stories(cache: dict, fresh: bool = False, live: bool = True) -> list:
    """Your Instagram Stories, newest first, the ended ones too, each with Instagram's own numbers:
    {id, url, thumb, video, at, expired, account, views, reach, replies, shares, follows, profileVisits, linkClicks}.
    Counts only: who viewed a Story is shown in the Instagram app alone (for 48 hours), never to an app. A reply to
    a Story arrives as a message (Inbox → Messages). One request per account, kept 15 minutes; `live` False (a cache
    handed in by a test or a demo) reads only what is kept."""
    out = []
    for a in cache.get("accounts") or []:
        aid = str(a.get("id") or "")
        if a.get("platform") != "instagram" or not aid:
            continue

        def fetch(aid=aid):
            from zernio import Zernio, ZernioError
            try:
                return (Zernio().get(f"/accounts/{aid}/instagram/stories", includeExpired="true") or {}).get("data") or []
            except ZernioError:
                return None
        rows = zcache.keep("stories_all", aid, fetch, forced=fresh) if live else ((zcache.look("stories_all", aid) or {}).get("v"))
        for s in rows or []:
            if not isinstance(s, dict) or not s.get("id"):
                continue
            mt, video = s.get("metrics") or {}, str(s.get("mediaType") or "").upper() == "VIDEO"
            out.append({"id": str(s["id"]), "url": s.get("permalink"), "video": video, "at": s.get("timestamp"), "expired": bool(s.get("expired")),
                        "thumb": s.get("thumbnailUrl") or (None if video else s.get("mediaUrl")), "account": a.get("username"),
                        **{k: (int(mt[k]) if isinstance(mt.get(k), (int, float)) else None) for k in STORY_NUMS}})
    out.sort(key=lambda x: _ts(x.get("at")), reverse=True)
    return out[:60]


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


def _store() -> dict:
    d = read_json(state_dir() / "people.json", {}) or {}
    for k in ("marks", "seen"):
        if not isinstance(d.get(k), dict):
            d[k] = {}
    return d


def _clean_tags(tags) -> list[str]:
    out: list[str] = []
    for t in tags or []:
        t = " ".join(str(t).replace(",", " ").split())[:TAG_MAX].lstrip("#")
        if t and t.lower() not in [x.lower() for x in out]:
            out.append(t)
    return out[:TAGS_MAX]


def mark(key: str, star=None, note=None, tags=None, customer=None, value=None) -> dict:
    """Your own marks on one person (local; nothing goes to Instagram). Only what is given changes:
    star True/False, note text ("" clears it), tags list, customer True/False, value = what they paid (optional)."""
    key = str(key or "").strip()
    if not key:
        raise ValueError("Which person? Give their key.")
    d = _store()
    m = dict(d["marks"].get(key) or {})
    if star is not None:
        m["star"] = bool(star)
    if note is not None:
        m["note"] = str(note).strip()[:NOTE_MAX]
    if tags is not None:
        m["tags"] = _clean_tags(tags)
    if customer is not None:
        if customer:
            c = dict(m.get("customer") or {})
            c.setdefault("at", _iso(time.time()))
            m["customer"] = c
        else:
            m.pop("customer", None)
    if value is not None and m.get("customer"):
        try:
            v = float(value) if str(value).strip() != "" else None
        except (TypeError, ValueError):
            raise ValueError("The amount must be a number.")
        if v is not None and (v < 0 or v > 1e9):
            raise ValueError("The amount must be between 0 and 1,000,000,000.")
        m["customer"]["value"] = v
    m = {k: v for k, v in m.items() if v not in (None, "", [], False)}
    if m:
        d["marks"][key] = m
    else:
        d["marks"].pop(key, None)
    write_json(state_dir() / "people.json", d)
    return m


def score(p: dict, now: float) -> tuple[int, dict, float]:
    """(0-100, the points per reason, the "been away" factor). Plain sums, so the row can show why."""
    parts = {"comments": min(p.get("comments") or 0, 5) * 4, "replies": min(p.get("replies") or 0, 4) * 3,
             "posts": min(max((p.get("nposts") or 0) - 1, 0), 3) * 8,
             "gift": (6 if p.get("gifts") else 0) + (4 if p.get("got") else 0), "clicked": 14 if p.get("clicked") else 0,
             "follows": 10 if p.get("follows") is True else 0, "dm": 8 if p.get("dm") else 0,
             "mentions": min(p.get("mentions") or 0, 2) * 6}
    parts = {k: v for k, v in parts.items() if v}
    age = now - _ts(p.get("last")) if p.get("last") else 1e12
    f = 1.0 if age <= 14 * DAY else 0.85 if age <= 30 * DAY else 0.6 if age <= 90 * DAY else 0.4
    return min(100, int(round(sum(parts.values()) * f))), parts, f


def build(fresh: bool = False, cache: dict | None = None, now: float | None = None, full: bool = False) -> dict:
    """{people, posts, totals, at, notes}. full: every event of every person (the list keeps the newest 12). fresh: the light refresh first (posts, comment counts, changed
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
    cache_is_live = cache is None                  # a cache handed in (a test, a demo) has no Inbox state of its own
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
                                             "post": c.get("postId"), "url": c.get("url"), "id": c.get("id")}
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
                ev["gift"], ev["g"], ev["clicked"] = g.get("status"), g.get("gift"), bool(g.get("clicked"))
                continue
            pid = gift_post.get(g.get("gift"))
            p["_ev"][ek] = {"kind": "gift", "at": g.get("at"), "text": (g.get("word") or "")[:200], "post": pid, "url": None,
                            "gift": g.get("status"), "g": g.get("gift"), "clicked": bool(g.get("clicked"))}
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

    st = _store()
    marks, seen, dirty = st["marks"], st["seen"], False
    try:
        import inbox
        waiting = {str(c.get("id")) for c in inbox.waiting()} if cache_is_live else set()
    except Exception:
        waiting = set()
    out = []
    for p in people.values():
        ev = sorted(p.pop("_ev").values(), key=lambda e: _ts(e.get("at")), reverse=True)
        ps = sorted(p.pop("_posts").values(), key=lambda x: _ts(x.get("last")), reverse=True)
        ats = [_ts(e.get("at")) for e in ev if e.get("at")] + ([_ts(p["dm"].get("at"))] if p["dm"] and p["dm"].get("at") else [])
        ats = [a for a in ats if a]
        p["actions"] = len(ev) + (1 if p["dm"] else 0)
        p["posts"], p["nposts"] = ps, len(ps)
        p["events"], p["more"] = (ev, 0) if full else (ev[:EVENTS], max(0, len(ev) - EVENTS))
        # first and last seen are remembered, so they stay right when old comments leave the dashboard's window
        ukey = "@" + p["username"].lower() if p.get("username") else ""
        for old in ([ukey] if ukey and ukey != p["key"] else []):
            if old in seen:                         # met by username before the id was known: carry it over
                ats += [a for a in seen.pop(old)[:2] if a]
                dirty = True
            if old in marks and p["key"] not in marks:
                marks[p["key"]] = marks.pop(old)
                dirty = True
        h = seen.get(p["key"]) or []
        ats += [a for a in h[:2] if isinstance(a, (int, float)) and a]
        if ats:
            rec = [int(min(ats)), int(max(ats))]
            if h[:2] != rec:
                seen[p["key"]] = rec
                dirty = True
        p["first"], p["last"] = (_iso(min(ats)), _iso(max(ats))) if ats else (None, None)
        p["new"] = bool(ats) and now - min(ats) < WEEK
        p["repeat"] = p["nposts"] >= 2
        p["source"] = next((e.get("post") for e in reversed(ev) if e.get("post")), None)      # the post that brought them: their first
        m = marks.get(p["key"]) or {}
        p["star"], p["note"], p["tags"] = bool(m.get("star")), m.get("note") or "", list(m.get("tags") or [])
        p["customer"] = m.get("customer") or None
        p["score"], p["why"], p["away"] = score(p, now)
        p["quiet"] = bool(ats) and now - max(ats) >= QUIET_DAYS * DAY and (
            p["actions"] >= 2 or p["follows"] is True or p["star"] or bool(p["customer"]))
        p["waiting"] = [e["id"] for e in ev if e.get("id") and str(e["id"]) in waiting]
        for x in ps:
            if x["id"] in posts:
                posts[x["id"]]["people"] += 1
                posts[x["id"]]["actions"] += x["n"]
        out.append(p)
    if dirty:
        try:
            write_json(state_dir() / "people.json", st)
        except OSError:
            pass
    try:                                           # the saved profile picture, where Instagram shares one (people who messaged you)
        import avatars
        pics, pictures = avatars.have(), avatars.status()
    except Exception:
        pics, pictures = {}, {"on": False, "reading": False, "have": 0}
    for p in out:
        p["picture"] = pics.get(str(p["id"])) if p.get("id") else None
    pictures["shown"] = sum(bool(p["picture"]) for p in out)
    ranked = sorted(out, key=lambda x: (x["score"], x["actions"], _ts(x.get("last"))), reverse=True)
    top = {x["key"] for x in ranked[:TOP_FANS] if x["score"] >= FAN_MIN}
    for p in out:
        p["fan"] = p["star"] or p["key"] in top
        p["alert"] = bool(p["fan"] and p["waiting"])
    out.sort(key=lambda x: (x["actions"], x["nposts"], _ts(x.get("last"))), reverse=True)
    plist = sorted(posts.values(), key=lambda x: (x.get("views") or 0, x.get("people") or 0), reverse=True)
    totals = {"people": len(out), "repeat": sum(p["repeat"] for p in out), "new": sum(p["new"] for p in out),
              "follows": sum(p["follows"] is True for p in out), "dm": sum(bool(p["dm"]) for p in out),
              "gift": sum(p["gifts"] > 0 for p in out), "withId": sum(bool(p["id"]) for p in out),
              "comments": sum(p["comments"] + p["replies"] for p in out),
              "fans": sum(p["fan"] for p in out), "quiet": sum(p["quiet"] for p in out), "starred": sum(p["star"] for p in out),
              "customers": sum(bool(p["customer"]) for p in out), "alerts": sum(p["alert"] for p in out)}
    jobs.here(done=4)
    try:
        st = stories(cache, fresh=fresh, live=cache_is_live)
    except Exception as e:                         # the people list never fails because of the Stories
        st = []
        notes.append(str(e)[:200])
    return {"people": out, "posts": plist, "stories": st, "totals": totals, "partial": bool(ld.get("partial")), "at": int(now), "notes": notes[:3],
            "pictures": pictures}


SHOWS = ("all", "fans", "waiting", "quiet", "repeat", "new", "follows", "dm", "gift", "starred", "customers")
SORTS = ("active", "new", "score")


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
    elif show == "fans":
        rows = [p for p in rows if p.get("fan")]
    elif show == "waiting":
        rows = [p for p in rows if p.get("alert")]
    elif show == "quiet":
        rows = [p for p in rows if p.get("quiet")]
    elif show == "starred":
        rows = [p for p in rows if p.get("star")]
    elif show == "customers":
        rows = [p for p in rows if p.get("customer")]
    if q:
        rows = [p for p in rows if q in (p.get("username") or "").lower() or q in (p.get("name") or "").lower() or q in str(p.get("id") or "")
                or q in (p.get("note") or "").lower() or any(q in t.lower() for t in p.get("tags") or [])
                or any(q in (e.get("text") or "").lower() for e in p["events"])]
    if sort == "new":
        rows = sorted(rows, key=lambda p: _ts(p.get("last")), reverse=True)
    elif sort == "score" or (sort == "active" and show in ("fans", "waiting")):
        rows = sorted(rows, key=lambda p: (p.get("score") or 0, p.get("actions") or 0, _ts(p.get("last"))), reverse=True)
    elif show == "quiet":
        rows = sorted(rows, key=lambda p: (p.get("score") or 0, _ts(p.get("last"))), reverse=True)
    return rows


def person(key: str, data: dict | None = None) -> dict | None:
    """One person with every event the dashboard holds (the list keeps the newest 12)."""
    data = data or build(full=True)
    key = str(key or "")
    return next((p for p in data.get("people") or [] if p["key"] == key or str(p.get("id") or "") == key
                 or (key.startswith("@") and (p.get("username") or "").lower() == key[1:].lower())), None)


def alerts(data: dict | None = None) -> list[dict]:
    """Top fans whose comment still waits for your reply, best score first: who, the comment, its post."""
    data = data or build()
    plist = {x["id"]: x for x in data.get("posts") or []}
    out = []
    for p in pick(data, "waiting"):
        ev = next((e for e in p["events"] if e.get("id") in p["waiting"]), None) or {}
        po = plist.get(ev.get("post")) or {}
        out.append({"key": p["key"], "username": p.get("username"), "name": p.get("name"), "score": p["score"], "star": p["star"],
                    "comment": ev.get("id") or p["waiting"][0], "text": ev.get("text") or "", "at": ev.get("at"),
                    "post": ev.get("post"), "line": po.get("line") or "", "n": len(p["waiting"])})
    return out


def thanks(data: dict | None = None, n: int = TOP_FANS, now: float | None = None) -> list[dict]:
    """Your top fans and how each can be thanked today. Instagram lets an account message a person only inside
    the reply window (24 hours after their last message; up to 7 days for a reply a person types), so:
    via = "dm" (the thread moved in the last 7 days: a draft goes in that chat's box), else "comment" (a public
    reply under their latest comment), else "none" (nothing can reach them until they write or comment)."""
    data = data or build()
    now = now or time.time()
    out = []
    for p in pick(data, "fans")[:max(1, min(int(n or TOP_FANS), 25))]:
        dm = p.get("dm") or {}
        age = now - _ts(dm.get("at")) if dm.get("at") else 1e12
        last_c = next((e for e in p["events"] if e.get("id") and e["kind"] in ("comment", "reply")), None)
        via = "dm" if dm.get("thread") and age <= 7 * DAY else "comment" if last_c else "none"
        out.append({"key": p["key"], "username": p.get("username"), "name": p.get("name"), "score": p["score"], "star": p["star"],
                    "why": p["why"], "via": via, "thread": dm.get("thread") if via == "dm" else None,
                    "window": ("open" if age <= DAY else "typed") if via == "dm" else None,
                    "comment": last_c.get("id") if via == "comment" and last_c else None,
                    "lastWords": (last_c or {}).get("text") or "", "post": (last_c or {}).get("post"),
                    "note": p.get("note") or "", "tags": p.get("tags") or []})
    return out


def csv_text(rows: list[dict], posts: list[dict] | None = None) -> str:
    """A spreadsheet of the rows (UTF-8 with a BOM, so Excel shows Arabic names correctly). A cell that starts
    like a formula gets a leading ' (the same guard as the Leads CSV)."""
    from leads import _cell
    link = {x["id"]: x.get("url") or "" for x in posts or []}
    buf = io.StringIO()
    out = csv.writer(buf)
    row = lambda r: out.writerow([_cell(x) for x in r])
    row(["username", "profile", "name", "instagram_id", "follows", "actions", "comments", "replies", "gifts_asked", "got_gift",
         "opened_link", "mentions", "dm_thread", "posts", "first_seen", "last_seen", "post_links",
         "fan_score", "top_fan", "starred", "went_quiet", "customer", "paid", "tags", "note", "post_ids"])
    yn = {True: "yes", False: "no", None: "unknown"}
    for p in rows:
        user = p.get("username") or ""
        row([user, f"https://www.instagram.com/{user}/" if user and p.get("platform") == "instagram" else "", p.get("name") or "",
             "id:" + str(p["id"]) if p.get("id") else "", yn.get(p.get("follows"), "unknown"), p.get("actions"), p.get("comments"), p.get("replies"), p.get("gifts"),
             "yes" if p.get("got") else "no", "yes" if p.get("clicked") else "no", p.get("mentions"), "yes" if p.get("dm") else "no",
             p.get("nposts"), (p.get("first") or "")[:10], (p.get("last") or "")[:10],
             " | ".join(link.get(x["id"]) or x["id"] for x in p["posts"][:10]),
             p.get("score") or 0, "yes" if p.get("fan") else "no", "yes" if p.get("star") else "no", "yes" if p.get("quiet") else "no",
             "yes" if p.get("customer") else "no", (p.get("customer") or {}).get("value") if (p.get("customer") or {}).get("value") is not None else "",
             ", ".join(p.get("tags") or []), p.get("note") or "",
             " | ".join("id:" + str(x["id"]) for x in p["posts"][:10])])       # "id:" keeps a spreadsheet from rounding a long number
    return "﻿" + buf.getvalue()
