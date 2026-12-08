"""Stories from a post that is already in Zernio (scheduled, draft or published).

Instagram's API has no "share this post to my Story" (the tappable re-share sticker exists
only in the Instagram app), and no stickers, links, music or GIFs. What it does take is a
photo or a video as a Story of its own. So a Story made here is the post's own photo or
video: one Story per picked slide, on Instagram and, when the post is on a Facebook Page
too, optionally as a Page Story.

Each Story is its own Zernio post (`platformSpecificData.contentType = "story"`), so it shows
in Posts and Plan, and can be moved or cancelled like any post. It goes public, so it needs
the typed word "go". What was made is remembered in .bps/stories.json (source post -> its
Stories), so the dashboard can say "Story scheduled" on the source post.
"""
from __future__ import annotations

import hashlib
import time
from datetime import datetime, timedelta

import hitl
from store import append_log, config, drop_cache, read_json, state_dir, write_json
from store import zone as ZoneInfo
from zernio import Zernio

NETS = ("instagram", "facebook")
AFTER_MIN = 5              # "with the post": this many minutes after the post goes out, so the post is up first
GAP_MIN = 1                # several slides: one Story a minute, in order
MAX_ITEMS = 10
VIDEO_MAX = 60             # seconds per Story video (Instagram's limit for Stories made through the API)
# What can't be done from any app, said once in every Story window (English / Arabic).
LIMITS = {
    "en": "Instagram lets apps post a photo or a video as a Story. Stickers, GIFs, links, music, polls and the "
          "re-share sticker can only be added in the Instagram app.",
    "ar": "انستقرام يخلي التطبيقات تنشر صورة أو فيديو كستوري. الستيكرات والـGIF والروابط والموسيقى والتصويت وستيكر "
          "إعادة النشر تنضاف بس من تطبيق انستقرام.",
}


def _path():
    return state_dir() / "stories.json"


def made() -> dict:
    """source post id -> [{postId, item, at, networks, ts}]"""
    return read_json(_path(), {}) or {}


def _acc(a) -> str:
    return a.get("_id") if isinstance(a, dict) else str(a or "")


def _media(src: dict) -> list[dict]:
    """The post's media as Instagram gets it (its own customMedia on a split post), photos and videos only."""
    ig = next((p for p in src.get("platforms") or [] if p.get("platform") == "instagram"), None)
    items = (ig or {}).get("customMedia") or src.get("mediaItems") or []
    return [{"type": m.get("type"), "url": m.get("url")} for m in items if m.get("url") and m.get("type") in ("image", "video")]


def options(post_id: str) -> dict:
    """What the Story window offers for one post: its slides, the networks it can go to, and its time."""
    z = Zernio()
    src = z.post(post_id)
    src = src.get("post", src)
    nets = []
    for p in src.get("platforms") or []:
        if p.get("platform") in NETS and _acc(p.get("accountId")):
            a = p.get("accountId")
            nets.append({"platform": p["platform"], "accountId": _acc(a), "account": (a.get("username") or a.get("displayName")) if isinstance(a, dict) else None})
    return {"postId": post_id, "status": src.get("status"), "at": src.get("scheduledFor"), "items": _media(src), "networks": nets,
            "made": made().get(post_id) or [], "afterMin": AFTER_MIN, "limits": LIMITS}


def _when(mode: str, at_local: str, src: dict) -> datetime | None:
    """with: a few minutes after the post's own time · at: the day and time picked · now: None (publish now)."""
    tz = ZoneInfo(config().get("timezone", "UTC"))
    now = datetime.now(tz)
    if mode == "now":
        return None
    if mode == "with":
        raw = src.get("scheduledFor")
        if src.get("status") != "scheduled" or not raw:
            raise ValueError("This post has no time waiting: pick a time for the Story, or post it now.")
        when = datetime.fromisoformat(str(raw).replace("Z", "+00:00")).astimezone(tz) + timedelta(minutes=AFTER_MIN)
    elif mode == "at":
        try:
            when = datetime.fromisoformat(str(at_local)[:16]).replace(tzinfo=tz)
        except ValueError:
            raise ValueError("Pick a day and a time.") from None
    else:
        raise ValueError("When: with the post, at a time, or now.")
    if when < now + timedelta(minutes=10):
        raise ValueError("Pick a time at least 10 minutes from now, or post it now.")
    return when


def create(post_id: str, items: list, networks: list, mode: str, at_local: str = "", typed: str = "", via: str = "dashboard") -> dict:
    """One Story per picked slide, in order. Public: needs the typed word "go"."""
    if (typed or "").strip().lower() != "go":
        raise PermissionError("Type go to post the Story.")
    if not post_id:
        raise ValueError("No post.")
    z = Zernio()
    src = z.post(post_id)
    src = src.get("post", src)
    media = _media(src)
    if not media:
        raise ValueError("This post has no photo or video to make a Story from.")
    try:
        picks = sorted({int(i) for i in (items or [0])})
    except (TypeError, ValueError):
        raise ValueError("Pick the slides by number.") from None
    if not picks or any(i < 0 or i >= len(media) for i in picks):
        raise ValueError("Pick at least one slide of this post.")
    if len(picks) > MAX_ITEMS:
        raise ValueError(f"Up to {MAX_ITEMS} Stories at a time.")
    want = [n for n in (networks or ["instagram"]) if n in NETS]
    targets = [{"platform": p["platform"], "accountId": _acc(p.get("accountId")), "platformSpecificData": {"contentType": "story"}}
               for p in src.get("platforms") or [] if p.get("platform") in want and _acc(p.get("accountId"))]
    if not targets:
        raise ValueError("This post isn't on Instagram or a Facebook Page, so it has nowhere to post a Story.")
    when = _when(mode, at_local, src)
    cfg = config()
    results, book = [], made()
    for n, i in enumerate(picks):
        at = when + timedelta(minutes=GAP_MIN * n) if when else None
        body = {"content": "", "mediaItems": [media[i]], "platforms": targets}
        if at:
            body["scheduledFor"], body["timezone"] = at.isoformat(), cfg.get("timezone", "UTC")
        else:
            body["publishNow"] = True
        key = "bps-story-" + hashlib.sha1(f"{post_id}|{media[i]['url']}|{at.isoformat() if at else 'now'}|{','.join(t['platform'] + t['accountId'] for t in targets)}".encode()).hexdigest()[:16]
        try:
            res = z.create_post(body, idempotency_key=key)
            new = res.get("post", res)
            nid = new.get("_id") or new.get("id")
            results.append({"item": i, "ok": True, "postId": nid, "status": new.get("status"), "at": at.isoformat() if at else None})
            book.setdefault(post_id, []).append({"postId": nid, "item": i, "at": at.isoformat() if at else None,
                                                 "networks": [t["platform"] for t in targets], "ts": int(time.time())})
            append_log({"ts": int(time.time()), "event": "story", "from": post_id, "postId": nid, "item": i,
                        "at": at.isoformat() if at else "now", "networks": [t["platform"] for t in targets], "via": via})
        except Exception as e:                       # one slide refused doesn't stop the others
            results.append({"item": i, "ok": False, "error": str(e)[:300]})
    ok = [r for r in results if r["ok"]]
    if ok:
        write_json(_path(), book)
        drop_cache()
        if via == "dashboard":
            hitl.add_note(f"I posted {len(ok)} Stor{'y' if len(ok) == 1 else 'ies'} from post {post_id} from the dashboard (typed go), "
                          f"{'now' if not when else 'for ' + when.isoformat()}. It's already done.",
                          {"type": "story_posted", "from": post_id, "ids": [r["postId"] for r in ok], "at": when.isoformat() if when else "now"})
    return {"results": results, "done": len(ok), "failed": len(results) - len(ok), "at": when.isoformat() if when else None}
