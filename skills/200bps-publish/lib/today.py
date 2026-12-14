"""Today: everything that needs the user now, in one list (`bps.py today`; the dashboard's Today tab
shows the same things from the data it already has).

Built from this computer only (the last refresh, plans, questions, the Inbox's own marks):
nothing here asks Zernio, except `messages=True`, which reads the top of the DM list.

needs (most urgent first):
  question   PIX asked something and waits for the answer
  failed     a post failed or only partly went out (last 14 days, or still to come)
  draft      a post with a time that is only on this computer: it goes nowhere until Publish
  comments   comments waiting for a reply
  messages   DM conversations where the other person wrote last
  trials     Trial Reels 3+ days live, not answered yet (share to followers or keep)
  incoming   posts that arrived from another app and aren't scheduled yet
upcoming: the next 7 days, each day with its posts (or none: a gap you may want to fill).
"""
from __future__ import annotations

import time
from datetime import datetime, timedelta

import hitl
import plan as plans
from store import config, read_json, state_dir, zone

FAILED = ("failed", "partial")
DAYS = 7


def _ts(iso) -> float:
    try:
        return datetime.fromisoformat(str(iso).replace("Z", "+00:00")).timestamp()
    except (TypeError, ValueError):
        return 0.0


def _line(text) -> str:
    return ((text or "").strip().split("\n") or [""])[0][:120]


def build(messages: bool = False, now: float | None = None, cache: dict | None = None) -> dict:
    now = now or time.time()
    live = cache is None
    cache = cache if cache is not None else (read_json(state_dir() / "cache.json", {}) or {})
    needs: list[dict] = []

    q = hitl.pending()
    if q:
        needs.append({"kind": "question", "count": 1, "text": (q.get("question") or "")[:200], "id": q.get("id")})

    zp = cache.get("zposts") or []
    import handled                                  # failures the user marked as handled are no longer a to-do
    done = handled.marks()
    failed = [p for p in zp if p.get("status") in FAILED and p.get("id") not in done
              and (_ts(p.get("scheduledFor")) or _ts(p.get("createdAt"))) > now - 14 * 86400]
    if failed:
        needs.append({"kind": "failed", "count": len(failed), "posts": [
            {"id": p["id"], "line": _line(p.get("caption")), "at": p.get("scheduledFor"),
             "networks": [x.get("platform") for x in p.get("platforms") or [] if x.get("status") in ("failed", "error")]} for p in failed[:5]]})

    local = [p for p in plans.list_plans() if not p.get("postId") and p.get("at") and p.get("status") != "published"]
    if local:
        needs.append({"kind": "draft", "count": len(local), "posts": [
            {"id": p["id"], "line": _line(p.get("caption")), "at": p.get("at"), "missed": _ts(p.get("at")) < now} for p in local[:5]]})

    try:
        import inbox
        waiting = inbox.waiting()
    except Exception:
        waiting = []
    if waiting:
        needs.append({"kind": "comments", "count": len(waiting),
                      "gift": sum(1 for c in waiting if c.get("gift")), "drafts": sum(1 for c in waiting if c.get("draft"))})

    if messages:
        try:
            import dms
            n = int(dms.threads(limit=30, wait=True).get("waiting") or 0)
        except Exception:
            n = 0
        if n:
            needs.append({"kind": "messages", "count": n})

    try:                                           # a top fan's comment that still waits: reply to them first
        import people
        fa = people.alerts() if live else []
    except Exception:
        fa = []
    if fa:
        needs.append({"kind": "fans", "count": len(fa), "people": [{"username": a.get("username"), "score": a.get("score"),
                      "comment": a.get("comment"), "text": a.get("text"), "post": a.get("line")} for a in fa[:5]]})

    try:
        import trial
        due = trial.due(cache=cache)
    except Exception:
        due = []
    if due:
        needs.append({"kind": "trials", "count": len(due), "posts": [{"id": d.get("id"), "line": d.get("firstLine") or "", "days": d.get("days")} for d in due[:5]]})

    inc = [x for x in plans.incoming_list() if x.get("state") != "scheduled"]
    if inc:
        needs.append({"kind": "incoming", "count": len(inc), "from": sorted({x.get("from") or "" for x in inc})})

    # the next 7 days on the user's clock
    tz = zone(config().get("timezone"))
    start = datetime.fromtimestamp(now, tz).replace(hour=0, minute=0, second=0, microsecond=0)
    days = []
    for i in range(DAYS):
        d0 = start + timedelta(days=i)
        a, b = d0.timestamp(), (d0 + timedelta(days=1)).timestamp()
        posts = [{"id": p["id"], "at": p.get("scheduledFor"), "line": _line(p.get("caption")), "kind": p.get("kind"),
                  "status": p.get("status"), "networks": [x.get("platform") for x in p.get("platforms") or []]}
                 for p in zp if p.get("status") not in ("cancelled",) and a <= _ts(p.get("scheduledFor")) < b]
        posts += [{"id": "local:" + p["id"], "at": p.get("at"), "line": _line(p.get("caption")), "kind": p.get("kind"),
                   "status": "local", "networks": p.get("platforms") or []} for p in local if a <= _ts(p.get("at")) < b]
        posts.sort(key=lambda x: x.get("at") or "")
        days.append({"day": d0.strftime("%Y-%m-%d"), "posts": posts})
    return {"needs": needs, "count": len(needs), "upcoming": days,
            "gaps": [d["day"] for d in days if not d["posts"]], "at": int(now)}
