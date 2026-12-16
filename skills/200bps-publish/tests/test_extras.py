"""Twelve additions of 2026-12-12 (still 1.25.1), asked for after People: fan alerts, a person's page, went quiet,
the fan score, thank-you drafts, why it worked, the weekly report, the hook library, the series planner, offers
(which post brought each lead, the gift funnel) and three more networks (Threads, X, YouTube).
Every number comes from what the dashboard holds; marks are the user's own; nothing here sends or schedules."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import tempfile
import time
import unittest
from pathlib import Path

import helpers
from helpers import HERE, IG
from test_people import PIX, cm, keep_threads, seed
from test_server import DashboardBase
from test_v123 import Here, fresh, iso
from test_v125 import reset

DAY = 86400


def posts_for_why(n_top: int = 4, n_bottom: int = 4, mid: int = 4) -> list[dict]:
    """Published posts with views: the best ask a question in the first line, the weakest don't."""
    out = []
    def add(i, line, views):
        out.append({"platform": "instagram", "url": f"https://www.instagram.com/p/W{i}/", "caption": line + "\nbody #ai", "thumb": PIX,
                    "publishedAt": iso(72 + i * 24), "metrics": {"views": float(views), "likes": 3.0, "comments": 1.0}})
    for i in range(n_top):
        add(i, f"Why does your agent break {i}?", 9000 - i * 100)
    for i in range(mid):
        add(10 + i, f"Middle post {i}", 900 - i * 10)
    for i in range(n_bottom):
        add(20 + i, f"Weak post without a hook {i}", 90 - i)
    return out


class Fans(Here):
    def setUp(self):
        super().setUp()
        reset(self)
        for m in ("store", "zernio", "zcache", "jobs", "summary", "leads", "activity", "inbox"):
            fresh(m)
        self.people = fresh("people")
        self.cache = seed(self)
        import zcache
        keep_threads(zcache)
        (self.ws / ".bps" / "people.json").unlink(missing_ok=True)

    def live(self):
        """The same data as the workspace's own cache (alerts need the Inbox's waiting list)."""
        (self.ws / ".bps" / "cache.json").write_text(json.dumps(self.cache, ensure_ascii=False), encoding="utf-8")
        self.people.build(fresh=True, cache=self.cache)          # gift lists are read once and kept
        return self.people.build()

    def test_score_is_a_plain_sum_with_its_reasons(self):
        d = self.people.build(fresh=True, cache=self.cache)
        by = {p["username"]: p for p in d["people"]}
        sara, omar = by["sara.codes"], by["omar_dev"]
        self.assertEqual(sara["why"], {"comments": 8, "replies": 3, "posts": 8, "gift": 10, "clicked": 14, "follows": 10, "dm": 8})
        self.assertEqual((sara["score"], sara["away"]), (61, 1.0), "the sum of the reasons; seen this week")
        self.assertEqual((omar["why"], omar["away"], omar["score"]), ({"comments": 4}, 0.85, 3), "last seen 16 days ago: ×0.85")
        self.assertTrue(sara["fan"] and not omar["fan"], "a low score is never a top fan by itself")
        self.assertEqual(sara["source"], "postB", "the post that brought her: the first one she touched")
        self.assertEqual(self.people.pick(d, "fans")[0]["username"], "sara.codes")
        self.assertEqual(self.people.pick(d, sort="score")[0]["username"], "sara.codes")

    def test_marks_are_local_and_checked(self):
        mark = self.people.mark
        m = mark("900222", star=True, note="  met at the meetup  ", tags=["Client", "client", "#vip", ""], customer=True, value="49.5")
        self.assertEqual((m["star"], m["note"], m["tags"], m["customer"]["value"]), (True, "met at the meetup", ["Client", "vip"], 49.5))
        with self.assertRaises(ValueError):
            mark("900222", customer=True, value="a lot")
        with self.assertRaises(ValueError):
            mark("", star=True)
        self.fz.calls.clear()
        d = self.people.build(cache=self.cache)
        omar = next(p for p in d["people"] if p["username"] == "omar_dev")
        self.assertTrue(omar["star"] and omar["fan"], "a starred person is a top fan whatever the score")
        self.assertEqual((omar["note"], omar["tags"], omar["customer"]["value"]), ("met at the meetup", ["Client", "vip"], 49.5))
        self.assertEqual([p["username"] for p in self.people.pick(d, "customers")], ["omar_dev"])
        self.assertEqual([p["username"] for p in self.people.pick(d, q="meetup")], ["omar_dev"], "search finds your note")
        self.assertEqual([c for c in self.fz.calls if c["method"] != "GET"], [], "a mark never goes to Zernio")
        text = self.people.csv_text(d["people"], d["posts"])
        self.assertIn("fan_score,top_fan,starred,went_quiet,customer,paid,tags,note", text)
        self.assertIn("49.5", text)
        self.assertEqual(mark("900222", star=False, note="", tags=[], customer=False), {}, "everything cleared: no mark is kept")

    def test_a_username_mark_follows_the_person_to_their_id(self):
        c = seed(self)
        c["automations"] = []
        self.fz.automations, self.fz.auto_logs = {}, {}
        c["comments"] = [cm("c7", "late_id", "", "postA", "first", 5)]
        self.people.build(cache=c)
        self.people.mark("@late_id", star=True, note="early fan")
        c["comments"].append(cm("c8", "late_id", "900777", "postB", "second", 4))
        row = next(p for p in self.people.build(cache=c)["people"] if p["username"] == "late_id")
        self.assertEqual((row["key"], row["star"], row["note"]), ("900777", True, "early fan"))

    def test_went_quiet_and_seen_dates_are_remembered(self):
        now = time.time()
        d = self.people.build(fresh=True, cache=self.cache, now=now)
        self.assertEqual(self.people.pick(d, "quiet"), [], "nobody has been away 30 days")
        later = now + 40 * DAY
        d = self.people.build(cache=self.cache, now=later)
        self.assertEqual([p["username"] for p in self.people.pick(d, "quiet")], ["sara.codes"],
                         "someone who mattered (2+ actions or follows) and was last seen 30+ days ago; one old comment is not a fan lost")
        self.people.mark("900222", star=True)
        self.assertIn("omar_dev", [p["username"] for p in self.people.pick(self.people.build(cache=self.cache, now=later), "quiet")], "a starred person counts")
        # the comments leave the dashboard's window: first and last seen stay
        gone = {**self.cache, "comments": [], "automations": []}
        self.fz.automations, self.fz.auto_logs = {}, {}
        import zcache
        zcache.put("dm_threads", IG, {"floor": iso(900), "fullTs": time.time(), "newest": iso(1), "convs": [
            {"id": "t1", "updatedTime": iso(24 * 50), "participantId": "900111", "participantUsername": "sara.codes", "participantName": "Sara"}]})
        sara = next(p for p in self.people.build(cache=gone, now=later)["people"] if p["username"] == "sara.codes")
        self.assertGreater(self.people._ts(sara["last"]), now - 2 * DAY, "last seen is remembered, not replaced by the old thread date")

    def test_alerts_and_thanks(self):
        d = self.live()
        al = self.people.alerts(d)
        self.assertEqual([(a["username"], a["n"]) for a in al], [("sara.codes", 3)], "the top fan's comments that wait; nobody else")
        self.assertIn(al[0]["comment"], ("c1", "c2", "c3"))
        self.assertEqual(d["totals"]["alerts"], 1)
        self.assertEqual([p["username"] for p in self.people.pick(d, "waiting")], ["sara.codes"])
        # answered here: no alert any more
        import inbox
        for cid in ("c1", "c2", "c3"):
            inbox.handle(cid) if hasattr(inbox, "handle") else None
        self.people.mark("900222", star=True); self.people.mark("900444", star=True)
        th = {f["username"]: f for f in self.people.thanks(self.people.build())}
        self.assertEqual((th["sara.codes"]["via"], th["sara.codes"]["thread"], th["sara.codes"]["window"]), ("dm", "t1", "open"),
                         "her thread moved an hour ago: a draft in that chat")
        self.assertEqual((th["omar_dev"]["via"], th["omar_dev"]["comment"]), ("comment", "c4"), "no thread: a public reply under the last comment")
        self.assertEqual((th["lina.k"]["via"], th["lina.k"]["thread"]), ("none", None), "her thread is 8 days old and she never commented: nobody can reach her")
        self.assertNotIn("message", json.dumps(th))


class Money(Here):
    def setUp(self):
        super().setUp()
        reset(self)
        for m in ("store", "zernio", "zcache", "jobs", "summary", "leads", "activity"):
            fresh(m)
        self.people, self.offers = fresh("people"), fresh("offers")
        self.cache = seed(self)
        (self.ws / ".bps" / "people.json").unlink(missing_ok=True)

    def test_each_gift_step_by_step_and_first_touch(self):
        d = self.people.build(fresh=True, cache=self.cache, full=True)
        o = self.offers.build(data=d, cache=self.cache)
        a = next(r for r in o["offers"] if r["id"] == "autoA")
        z = next(r for r in o["offers"] if r["id"] == "autoZ")
        self.assertEqual((a["views"], a["asked"], a["got"], a["follows"], a["clicked"], a["customers"]), (20709, 1, 1, 1, 1, 0))
        self.assertEqual((z["views"], z["asked"], z["got"], z["follows"]), (None, 1, 0, 0), "no views kept for the old post; a follow is never guessed")
        self.assertEqual(a["rates"]["got"], 100.0)
        self.assertEqual(o["totals"]["customers"], 0, "nobody is a customer until the user says so")
        self.people.mark("900111", customer=True, value=120)
        o = self.offers.build(cache=self.cache, data=self.people.build(cache=self.cache, full=True))
        a = next(r for r in o["offers"] if r["id"] == "autoA")
        self.assertEqual((a["customers"], a["value"], o["totals"]["value"]), (1, 120.0, 120.0))
        src = {s["post"]: s for s in o["sources"]}
        self.assertEqual((src["postB"]["people"], src["postB"]["leads"], src["postB"]["customers"], src["postB"]["value"]), (1, 1, 1, 120.0),
                         "sara is counted under the first post she touched")
        self.assertEqual(src["postA"]["people"], 1, "omar")


class Growth(Here):
    def setUp(self):
        super().setUp()
        reset(self)
        for m in ("store", "zernio", "zcache", "jobs", "summary", "leads", "activity", "people", "batch"):
            fresh(m)
        for f in ("hooks.json", "series.json", "people.json"):
            (self.ws / ".bps" / f).unlink(missing_ok=True)

    def test_why_it_worked_lists_only_clear_differences(self):
        insight = fresh("insight")
        w = insight.why(cache={"posts": posts_for_why()})
        self.assertTrue(w["enough"])
        self.assertEqual((w["platform"], w["n"], w["k"]), ("instagram", 12, 3))
        q = next(f for f in w["facts"] if f["key"] == "question")
        self.assertEqual((q["top"], q["bottom"], q["n"]), (100, 0, 3))
        self.assertNotIn("hashtags", [f["key"] for f in w["facts"]], "the same on both sides is not a fact")
        self.assertEqual(w["top"][0]["views"], 9000)
        few = insight.why(cache={"posts": posts_for_why(2, 2, 2)})
        self.assertFalse(few["enough"]); self.assertEqual((few["n"], few["facts"]), (6, []), "under 8 posts nothing is concluded")
        young = [{**p, "publishedAt": iso(5)} for p in posts_for_why()]
        self.assertEqual(insight.why(cache={"posts": young})["n"], 0, "a post younger than 48 hours is still collecting views")
        story = posts_for_why() + [{"platform": "instagram", "url": "https://x/s1", "caption": "", "publishedAt": iso(90), "metrics": {"views": 5.0}}]
        self.assertEqual(insight.why(cache={"posts": story})["n"], 12, "a Story has no caption to compare")

    def test_hook_library(self):
        hooks = fresh("hooks")
        cache = {"posts": posts_for_why() + [{"platform": "linkedin", "url": "https://li/1", "caption": "Only one here", "publishedAt": iso(90), "metrics": {"impressions": 50.0}}]}
        lib = hooks.library(cache=cache, platform="instagram")
        self.assertEqual(lib["hooks"][0]["text"], "Why does your agent break 0?")
        self.assertEqual(lib["base"], {"instagram": 885}, "the middle post per network; LinkedIn has too few posts for one")
        self.assertEqual(lib["hooks"][0]["lift"], round(100 * (9000 - 885) / 885))
        self.assertIsNone(hooks.library(cache=cache, platform="linkedin")["hooks"][0]["lift"], "no comparison is shown without 5 posts")
        k = hooks.keep("  Why does your   agent break 0? ", "post")
        self.assertEqual(k["text"], "Why does your agent break 0?")
        self.assertEqual(hooks.keep("why does your agent break 0?")["id"], k["id"], "kept once")
        mine = hooks.keep("A line of my own")
        lib = hooks.library(cache=cache, platform="instagram")
        self.assertTrue(lib["hooks"][0]["kept"]); self.assertEqual([r["src"] for r in lib["kept"]], ["me", "post"])
        self.assertTrue(hooks.drop(mine["id"])); self.assertFalse(hooks.drop("nope"))
        with self.assertRaises(ValueError):
            hooks.keep("   ")

    def test_series_is_a_plan_never_a_schedule(self):
        series = fresh("series")
        sl = series.slots(3, every=2, hour=20)
        self.assertEqual(len(sl), 3)
        self.assertTrue(all(s["at"] > iso(0)[:10] for s in sl), "every slot is in the future")
        with self.assertRaises(ValueError):
            series.save({"title": "x", "parts": [{"title": "only one"}]})
        self.fz.calls.clear()
        s = series.save({"title": "Agents 101", "parts": [{"title": "What an agent is", "hook": "Your agent is a loop", "outline": ["a", "b"], "cta": "Follow", "at": sl[0]["at"], "basis": "data"},
                                                          {"hook": "Tools first", "outline": "one line", "basis": "research"}]}, idea="teach agents")
        self.assertEqual([p["basis"] for p in s["parts"]], ["data", ""], "only the user's own data may call an hour a best hour")
        self.assertEqual((s["title"], s["idea"], len(s["parts"]), s["parts"][1]["outline"], s["parts"][0]["status"]), ("Agents 101", "teach agents", 2, ["one line"], "todo"))
        self.assertEqual(series.set_part(s["id"], 2, "drafted")["parts"][1]["status"], "drafted")
        with self.assertRaises(ValueError):
            series.set_part(s["id"], 2, "published")
        self.assertEqual([c for c in self.fz.calls if c["method"] == "POST"], [], "saving a series creates nothing in Zernio")
        self.assertTrue(series.drop(s["id"])); self.assertEqual(series.list_series(), [])

    def test_weekly_report_numbers_and_page(self):
        weekly = fresh("weekly")
        now = time.time()
        posts = posts_for_why()
        posts.append({"platform": "instagram", "url": "https://www.instagram.com/p/NEW/", "caption": "This week's best line\nmore", "publishedAt": iso(30),
                      "metrics": {"views": 700.0, "likes": 10.0, "comments": 2.0, "shares": 1.0, "saves": 4.0}})
        day = lambda ago: time.strftime("%Y-%m-%d", time.localtime(now - ago * DAY))
        cache = {**seed(self), "posts": posts, "followers": {"current": 1571.0, "series": [{"date": day(15), "value": 1400.0}, {"date": day(8), "value": 1500.0}, {"date": day(0), "value": 1571.0}]},
                 "zposts": [{"id": "z9", "status": "scheduled", "caption": "Next week's post", "scheduledFor": iso(-48), "platforms": [{"platform": "instagram"}]}]}
        d = weekly.build(cache=cache, now=now)
        self.assertEqual((d["followers"]["now"], d["followers"]["change"], d["followers"]["prev"]), (1571, 71, 100))
        self.assertEqual((d["posts"]["n"], d["views"]["n"], d["engagement"]["n"]), (5, 700 + 9000 + 8900 + 8800 + 8700, 17 + 4 * 4), "this week: the new post and the four from 3-6 days ago")
        self.assertEqual((d["best"]["views"], d["best"]["line"]), (9000, "Why does your agent break 0?"))
        self.assertEqual(len(d["next"]), 1)
        self.assertTrue(d["why"]["enough"])
        for lang, word in (("en", "Your week"), ("ar", "أسبوعك")):
            page = weekly.render(d, lang, "@test.account")
            self.assertIn(word, page); self.assertIn("1,571", page)
            self.assertIn('dir="rtl"' if lang == "ar" else 'dir="ltr"', page)
            self.assertNotIn("None", page); self.assertNotIn("{", page.split("</style>")[1].replace("{{", ""), "an unfilled placeholder")
        empty = weekly.build(cache={"posts": [], "zposts": []}, now=now)
        self.assertEqual((empty["followers"]["now"], empty["best"], empty["next"]), (None, None, []), "a number the dashboard doesn't have is left out, not guessed")
        self.assertIn("—", weekly.render(empty, "en"))
        r = weekly.make("ar", pdf=False, cache=cache, now=now)
        self.assertTrue(Path(r["html"]).is_file() and Path(r["html"]).parent.resolve() == (Path(self.ws) / ".bps" / "reports").resolve(), "it stays in the workspace")   # resolve: Windows temp folders have a short and a long name


class Networks(Here):
    """Threads, X ("twitter" at Zernio) and YouTube: rules, checks and what is sent."""
    def setUp(self):
        super().setUp()
        for m in ("store", "zernio", "checks", "media"):
            fresh(m)
        self.plans = fresh("plan")
        self.acct = fresh("accounts")
        cp = self.ws / ".bps" / "config.json"
        self._cfg = cp.read_text(encoding="utf-8")
        cfg = json.loads(self._cfg)
        cfg["accounts"].update({"threads": {"id": "acc_th", "username": "t"}, "twitter": {"id": "acc_x", "username": "x"}, "youtube": {"id": "acc_yt", "username": "y"}})
        cp.write_text(json.dumps(cfg), encoding="utf-8")

    def tearDown(self):
        (self.ws / ".bps" / "config.json").write_text(self._cfg, encoding="utf-8")
        super().tearDown()

    def folder(self, name, caption, photo=True):
        d = self.ws / "my-posts" / name
        d.mkdir(parents=True, exist_ok=True)
        (d / "caption.txt").write_text(caption, encoding="utf-8")
        if photo:
            from helpers import JPEG
            (d / "photo.jpg").write_bytes(JPEG)
        return str(d)

    def test_every_network_has_rules_and_a_fit(self):
        import checks
        for p in self.plans.PLATFORMS:
            self.assertIn(p, checks.RULES, f"{p}: a network without rules crashes the checks")
            self.assertIn(p, self.acct.CONNECTABLE)
            checks.check_caption("‏مرحبا 👋🏽 #الكويت\n\n؟", p, {})
        self.assertEqual(self.plans.FITS["youtube"], ("reel",), "YouTube takes one video and nothing else")
        self.assertNotIn("twitter", self.acct.COMING_SOON)
        many = "Tip\n\n" + " ".join(f"#t{i}" for i in range(4))
        st = {c["id"]: c["status"] for c in checks.check_caption(many, "twitter", {})}
        self.assertEqual(st["hashtags.count"], "warn", "X's two hashtags are its advice, not a limit: a warning, never a block")

    def test_x_counts_links_and_emoji_and_says_what_it_costs(self):
        self.assertEqual(self.plans.x_length("go https://example.com/a/very/long/path/that/goes/on 🚀"), 3 + 23 + 1 + 2)
        p = self.plans.analyze(self.folder("x-text", "One sharp idea for X.\n\nWhat do you think?", photo=False), platforms=["twitter", "threads", "youtube", "linkedin"], make_current=False)
        self.assertEqual(sorted(p["platforms"]), ["linkedin", "threads", "twitter"], "a text post goes to LinkedIn, Threads and X")
        self.assertIn("youtube", p["skipped_reasons"], "YouTube can't show a text post: skipped with the reason")
        by = {c["id"]: c for c in p["checks"] if c.get("platform") == "twitter"}
        self.assertEqual(by["twitter.cost"]["status"], "info"); self.assertIn("$0.015", by["twitter.cost"]["msg"])
        self.assertIs(by["twitter.cost"]["link"], False)          # the page words this line in the user's language from the flag
        self.assertNotIn("twitter.length", by)
        p["captions"]["twitter"] = "Read this https://example.com " + "x" * 300
        self.plans.recheck(p)
        by = {c["id"]: c for c in p["checks"] if c.get("platform") == "twitter"}
        self.assertEqual(by["twitter.cost"]["status"], "warn"); self.assertIn("$0.20", by["twitter.cost"]["msg"])
        self.assertIs(by["twitter.cost"]["link"], True)
        js = (HERE.parent / "ui" / "app.js").read_text(encoding="utf-8")   # regression: these lines showed in English on the Arabic page
        for key in ("nsXCostPost:", "nsXCostLink:", "nsYtShort:", "nsYtLong:", "ofSrcPeople1:", "ofSrcCust1:", "ofSrcLeads1:"):
            self.assertEqual(js.count(key), 2, key)                # once in English, once in Arabic
        self.assertNotIn("cost.msg", js); self.assertNotIn("short.msg", js)
        self.assertEqual(by["twitter.length"]["status"], "warn", "over 280: X Premium only, so a warning")
        self.plans.set_setting(p, "twitter.replySettings", "following", make_current=False)
        with self.assertRaises(ValueError):
            self.plans.set_setting(p, "twitter.replySettings", "nobody", make_current=False)
        self.plans.set_setting(p, "threads.topic_tag", "#AI", make_current=False)
        with self.assertRaises(ValueError):
            self.plans.set_setting(p, "threads.topic_tag", "a.b", make_current=False)
        from zernio import Zernio
        body = self.plans.build_body(p, Zernio(), dry=True, make_current=False)
        ent = {e["platform"]: e for e in body["platforms"]}
        self.assertEqual((ent["twitter"]["accountId"], ent["twitter"]["platformSpecificData"]), ("acc_x", {"replySettings": "following"}))
        self.assertEqual(ent["threads"]["platformSpecificData"]["topic_tag"], "AI")
        self.assertNotIn("tags", body)

    def test_youtube_title_short_and_tags(self):
        p = self.plans.analyze(self.folder("yt", "How to ship an agent in a week\n\nThe full walk-through. #ai"), platforms=["linkedin"], make_current=False)
        p["media"] = [{"file": "clip.mp4", "kind": "video", "verified": True, "width": 1080, "height": 1920, "aspect": 0.5625, "duration": 42.0, "bytes": 10,
                       "path": str(Path(p["folder"]) / "clip.mp4")}]
        p["platforms"], p["captions"]["youtube"] = ["youtube"], p["captions"]["linkedin"]
        p["settings"]["youtube"] = {"title": "", "visibility": "public", "madeForKids": False, "tags": []}
        self.assertTrue(self.plans.is_short(p))
        self.plans.recheck(p)
        by = {c["id"]: c for c in p["checks"] if c.get("platform") == "youtube"}
        self.assertIn("Short", by["youtube.short"]["msg"]); self.assertNotIn("youtube.title", by)
        self.assertIs(by["youtube.short"]["short"], True)
        self.plans.set_setting(p, "youtube.visibility", "unlisted", make_current=False)
        self.plans.set_setting(p, "youtube.tags", json.dumps(["ai", "#agents"]), make_current=False)
        self.plans.set_setting(p, "youtube.madeForKids", "true", make_current=False)
        with self.assertRaises(ValueError):
            self.plans.set_setting(p, "youtube.visibility", "friends", make_current=False)
        with self.assertRaises(ValueError):
            self.plans.set_setting(p, "youtube.title", "t" * 101, make_current=False)
        by = {c["id"]: c["status"] for c in p["checks"] if c.get("platform") == "youtube"}
        self.assertEqual((by["youtube.kids"], by["youtube.visibility"]), ("warn", "info"))
        from zernio import Zernio
        body = self.plans.build_body(p, Zernio(), dry=True, make_current=False)
        psd = body["platforms"][0]["platformSpecificData"]
        self.assertEqual((body["platforms"][0]["platform"], psd["title"], psd["visibility"], psd["madeForKids"]), ("youtube", "How to ship an agent in a week", "unlisted", True))
        self.assertEqual(body["tags"], ["ai", "agents"], "YouTube keywords are a top-level list")
        p["media"][0].update(width=1920, height=1080, aspect=1.7778)
        self.assertFalse(self.plans.is_short(p), "a wide video is a regular video")
        p["media"][0].update(width=1080, height=1920, aspect=0.5625, duration=200.0)
        self.assertFalse(self.plans.is_short(p), "over 3 minutes is a regular video")

    def test_x_billing_is_not_the_account_limit(self):
        from zernio import ZernioError
        def err(body):
            e = ZernioError.__new__(ZernioError); Exception.__init__(e, str(body)); e.status, e.body = 402, body
            return e
        x = err({"error": "Payment required", "reason": "twitter_passthrough"})
        self.assertTrue(self.acct.x_billing(x)); self.assertIsNone(self.acct.limit_hit(x), "nothing is remembered as an account limit")
        self.assertIsNone(self.acct.known_limit())
        lim = err({"error": "Add a payment method to connect more than 2 accounts."})
        self.assertFalse(self.acct.x_billing(lim)); self.assertEqual(self.acct.limit_hit(lim)["max"], 2)
        self.acct.clear_limit()


class Api(DashboardBase):
    def notes(self):
        return json.loads(self.bps("notes", "--all")["raw"])

    def test_the_dashboard_and_the_chat_answer(self):
        reset(self)
        self.assertEqual(self.get("/api/zernio")[0], 200)
        cp = self.ws / ".bps" / "cache.json"
        cache = {**json.loads(cp.read_text(encoding="utf-8")), **seed(self), "posts": seed(self)["posts"] + posts_for_why()}
        cp.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
        post = lambda path, body: self.post(path, body)
        code, r = post("/api/people", {"op": "list"})
        self.assertEqual(code, 200, r)
        sara = next(p for p in r["people"] if p["username"] == "sara.codes")
        self.assertTrue(sara["fan"] and sara["alert"] and sara["score"] >= 30, sara)
        # the person page, and the user's marks
        code, r = post("/api/people", {"op": "person", "key": "900111"})
        self.assertEqual((code, r["person"]["username"], len(r["person"]["events"])), (200, "sara.codes", 3))
        self.assertEqual({x["id"] for x in r["posts"]}, {"postA", "postB"})
        code, r = post("/api/people", {"op": "mark", "key": "900111", "star": True, "note": "buys courses", "tags": ["client"], "customer": True, "value": "75"})
        self.assertEqual((code, r["mark"]["customer"]["value"]), (200, 75.0))
        self.assertEqual(post("/api/people", {"op": "mark", "key": "900111", "customer": True, "value": "x"})[0], 400)
        self.assertEqual(post("/api/people", {"op": "person", "key": "nobody"})[0], 400)
        self.assertEqual(post("/api/people", {"op": "mark", "key": "900111", "star": True}, )[0], 200)
        self.assertEqual(self.post("/api/people", {"op": "mark", "key": "900111", "star": False}, token=False)[0], 403)
        # Today hears about the top fan who waits
        state = json.loads(self.get("/api/state")[1])
        self.assertEqual([a["username"] for a in state["fanAlerts"]], ["sara.codes"])
        today = self.bps("today", "--quick")
        self.assertIn("fans", [n["kind"] for n in today["needs"]])
        # thank-you drafts: a request to PIX, nothing sent
        self.fz.calls.clear()
        code, r = post("/api/people", {"op": "thanks"})
        self.assertEqual((code, r["fans"][0]["username"], r["fans"][0]["via"]), (200, "sara.codes", "comment"))
        code, r = post("/api/people", {"op": "thanks_ask", "keys": ["900111"], "tone": "mention the course"})
        self.assertEqual((code, r["count"]), (200, 1))
        note = next(n for n in self.notes() if (n.get("action") or {}).get("type") == "fan_thanks")
        self.assertEqual((note["action"]["fans"][0]["comment"] in ("c1", "c2", "c3"), note["action"]["tone"]), (True, "mention the course"))
        self.assertEqual([c for c in self.fz.calls if c["method"] == "POST"], [], "asking for drafts sends nothing")
        # offers
        code, r = post("/api/offers", {})
        self.assertEqual((code, r["totals"]["customers"], r["totals"]["value"]), (200, 1, 75.0))
        # why it worked
        code, r = post("/api/insight", {"op": "why"})
        self.assertEqual((code, r["enough"], [f["key"] for f in r["facts"]][:1]), (200, True, ["question"]))
        self.assertEqual(post("/api/insight", {"op": "ask"})[0], 200)
        self.assertTrue(any((n.get("action") or {}).get("type") == "why_worked" for n in self.notes()))
        # hooks
        code, r = post("/api/hooks", {"op": "keep", "text": "My own hook", "src": "me"})
        self.assertEqual((code, [k["text"] for k in r["kept"]]), (200, ["My own hook"]))
        self.assertEqual(post("/api/hooks", {"op": "drop", "id": r["kept"][0]["id"]})[1]["kept"], [])
        self.assertEqual(post("/api/hooks", {"op": "ask", "text": "Why does your agent break 0?"})[0], 200)
        f = self.ws / "h.json"; f.write_text(json.dumps(["Hook one from PIX", {"text": "Hook two"}]), encoding="utf-8")
        self.assertEqual(len(self.bps("hooks", "add", "--file", str(f), "--note", "like your best")["added"]), 2)
        self.assertEqual([k["src"] for k in post("/api/hooks", {"op": "list"})[1]["kept"]], ["pix", "pix"])
        # a first line into the idea bank (2026-12-15: "what about adding them to the idea bank"); write new ones about a topic
        (self.ws / ".bps" / "ideas.json").unlink(missing_ok=True)
        code, r = post("/api/hooks", {"op": "idea", "text": "Why does your agent break 0?", "platform": "instagram"})
        self.assertEqual((code, r["added"], r["idea"]["hook"], r["idea"]["basis"]), (200, True, "Why does your agent break 0?", "results"))
        self.assertIn("views", r["idea"]["basedOn"], "an idea from a post carries that post's own result")
        self.assertTrue(next(h for h in r["hooks"] if h["text"] == "Why does your agent break 0?")["idea"], "the line is marked as in the bank")
        self.assertFalse(post("/api/hooks", {"op": "idea", "text": "why does your agent  break 0?"})[1]["added"], "the same line is never added twice")
        code, r = post("/api/hooks", {"op": "idea", "text": "Hook one from PIX"})
        self.assertEqual((r["added"], r["idea"]["basis"], r["idea"].get("basedOn")), (True, "mine", None), "a kept line has no result to quote")
        self.assertEqual(post("/api/hooks", {"op": "idea", "text": "  "})[0], 400)
        self.assertEqual(len(json.loads((self.ws / ".bps" / "ideas.json").read_text(encoding="utf-8"))), 2)
        self.assertFalse(self.bps("hooks", "idea", "--text", "Hook one from PIX")["added"])
        self.assertEqual(post("/api/hooks", {"op": "ask", "text": "", "topic": "agents  from zero", "platform": "instagram"})[0], 200)
        act = [n["action"] for n in self.notes() if (n.get("action") or {}).get("type") == "hook_ideas"][-1]
        self.assertEqual((act["like"], act["topic"], act["platform"]), ("", "agents from zero", "instagram"))
        # series
        self.assertEqual(post("/api/series", {"op": "ask", "idea": "x"})[0], 400)
        code, r = post("/api/series", {"op": "ask", "idea": "Teach agents from zero", "count": 3, "every": 2})
        self.assertEqual((code, len(r["slots"])), (200, 3))
        note = next(n for n in self.notes() if (n.get("action") or {}).get("type") == "series_plan")
        plan = {"title": "Agents from zero", "parts": [{"title": f"Part {i}", "hook": f"Hook {i}", "outline": ["a"], "at": s["at"]} for i, s in enumerate(note["action"]["slots"], 1)]}
        f.write_text(json.dumps(plan), encoding="utf-8")
        sid = self.bps("series", "save", "--file", str(f))["series"]["id"]
        code, r = post("/api/series", {"op": "part", "id": sid, "n": 2, "status": "posted"})
        self.assertEqual((code, r["series"][0]["parts"][1]["status"]), (200, "posted"))
        self.assertEqual(post("/api/series", {"op": "drop", "id": sid})[1]["series"], [])
        self.assertEqual([c for c in self.fz.calls if c["method"] == "POST"], [], "none of these windows posts anything to Zernio")
        # weekly report
        # the PDF is printed by Chrome, which gets up to 120 s (lib/weekly.py): wait longer than that, so a slow first start of
        # Chrome (seen on a Windows test machine) ends in the report without a PDF, not in a request that gave up at 60 s
        code, r = self.post("/api/weekly", {"lang": "ar"}, timeout=180)
        self.assertEqual(code, 200, r)
        self.assertEqual(self.get(r["html"])[0], 200)
        # the reports made so far, for the viewer inside the dashboard
        self.assertEqual([x["name"] for x in r["reports"]], [r["name"]])
        code, ls = post("/api/weekly", {"op": "list"})
        self.assertEqual((code, [(x["name"], x["lang"], x["html"]) for x in ls["reports"]]), (200, [(r["name"], "ar", r["html"])]))
        self.assertEqual(self.bps("weekly", "--list")["reports"][0]["name"], r["name"])
        self.assertEqual(self.get("/report?f=../config.json")[0], 404)
        self.assertEqual(self.get("/report?f=week-nope.html")[0], 404)
        # the same from the chat
        self.assertEqual(self.bps("person", "--key", "@sara.codes", "--tags", "client,vip")["person"]["tags"], ["client", "vip"])
        self.assertEqual(self.bps("fans", "alerts")["alerts"][0]["username"], "sara.codes")
        self.assertEqual(self.bps("offers")["totals"]["customers"], 1)
        self.assertTrue(self.bps("why")["enough"])
        self.assertTrue(Path(self.bps("weekly", "--no-pdf", "--lang", "en")["html"]).is_file())
        self.assertEqual(self.bps("people", "--show", "customers", "--sort", "score")["shown"], 1)
        # three more networks can be connected; X says what it costs
        cfg = state["config"]
        for p in ("threads", "twitter", "youtube"):
            self.assertIn(p, cfg["connectable"])
        self.assertIn("$0.20", cfg["connectNotes"]["twitter"])
        self.fz.fail_next["GET /connect/twitter"] = (402, {"error": "Payment required", "reason": "twitter_passthrough"})
        code, r = post("/api/connect", {"platform": "twitter"})
        self.assertEqual((r.get("code"), "paid per post" in r.get("error", "")), ("x_billing", True), r)
        self.assertIsNone(json.loads(self.get("/api/state")[1])["config"].get("accountLimit"), "X's bill is not the account limit")
        self.assertIn("authUrl", post("/api/connect", {"platform": "youtube"})[1])


def _pptr():
    from test_ui import _pptr as f
    return f()


def _chrome():
    from test_ui import _chrome as f
    return f()


@unittest.skipIf(os.environ.get("BPS_SKIP_UI"), "browser check skipped (--quick)")
class Browser(DashboardBase):
    @classmethod
    def setUpClass(cls):
        if not (shutil.which("node") and _pptr() and _chrome()):
            raise unittest.SkipTest("needs Node, puppeteer-core and Chrome")
        super().setUpClass()

    def test_the_new_windows_in_a_real_browser(self):
        """English (desktop, dark) and Arabic (phone, light): People shows the score, the star and Top fans; a person's
        page opens with the history and saves a note; the thank-you, offers, why, hooks, series and weekly windows open,
        fit the screen and send only what they should; Today shows the top fan who waits."""
        reset(self)
        self.assertEqual(self.get("/api/zernio")[0], 200)
        cp = self.ws / ".bps" / "cache.json"
        cache = {**json.loads(cp.read_text(encoding="utf-8")), **seed(self, extra=4)}
        cache["posts"] = cache["posts"] + posts_for_why()
        cp.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
        self.post("/api/hooks", {"op": "keep", "text": "A kept hook", "src": "pix"})
        self.bps("people")                                         # gift lists read once
        f = self.ws / "s.json"
        f.write_text(json.dumps({"title": "Agents from zero", "parts": [{"title": "What an agent is", "hook": "Your agent is a loop", "outline": ["one", "two"], "cta": "Follow", "at": iso(-48)},
                                                                         {"title": "Tools first", "hook": "Tools before prompts"}]}), encoding="utf-8")
        self.bps("series", "save", "--file", str(f))
        out = Path(os.environ.get("BPS_UI_SHOTS") or tempfile.mkdtemp(prefix="bps-ui-"))
        r = helpers.smoke(self.url, out, _pptr(), _chrome(), "extras", timeout=420)
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1] or "{}")
        self.assertNotIn("fatal", rep, rep.get("fatal"))
        self.assertEqual(rep["errors"], [], "\n".join(rep["errors"]))
        self.assertEqual(len(rep["views"]), 2, rep)
        for v in rep["views"]:
            tag = v["tag"]
            self.assertEqual(v["spills"], {}, f"{tag}: something spills past the screen")
            self.assertEqual(v["junk"], [], f"{tag}: null/undefined on screen")
            self.assertTrue(v["today"], f"{tag}: Today shows the top fan who waits")
            self.assertEqual(v["fans"], ["@sara.codes"], f"{tag}: Top fans")
            self.assertTrue(v["score"].isdigit() and int(v["score"]) >= 30, f"{tag}: the score shows on the row: {v['score']}")
            self.assertGreaterEqual(v["person"]["events"], 3, f"{tag}: the person's page lists what they did: {v['person']}")
            self.assertTrue(v["person"]["id"] == "900111" and v["person"]["why"] >= 3 and v["person"]["reply"] >= 1, f"{tag}: {v['person']}")
            self.assertTrue(v["person"]["saved"], f"{tag}: a note is saved")
            self.assertGreaterEqual(v["thanks"]["rows"], 1, tag); self.assertTrue(v["thanks"]["asked"], tag)
            self.assertEqual((v["offers"]["rows"], v["offers"]["steps"]), (2, 12), f"{tag}: two gifts, six steps each")
            self.assertGreaterEqual(v["why"]["facts"], 1, tag); self.assertEqual(v["why"]["cols"], 2, tag)
            self.assertGreaterEqual(v["hooks"]["rows"], 5, tag); self.assertGreaterEqual(v["hooks"]["kept"], 1, f"{tag}: the kept hook shows (the first view keeps one more)")
            self.assertTrue(v["hooks"]["gen"] and v["hooks"]["asked"], f"{tag}: Write 5 new hooks asks PIX with the topic: {v['hooks']}")
            self.assertTrue(v["hooks"]["idea"], f"{tag}: a line goes to the idea bank and its button says so: {v['hooks']}")
            self.assertEqual((v["series"]["parts"], v["series"]["asked"]), (2, True), tag)
            self.assertTrue(v["weekly"]["link"], f"{tag}: the report opens from a link: {v['weekly']}")
            self.assertTrue(v["weekly"]["shown"] and v["weekly"]["fits"] and v["weekly"]["tall"], f"{tag}: the report shows inside the window, fitted to it: {v['weekly']}")
            self.assertEqual((v["weekly"]["sandbox"], v["weekly"]["scripts"]), ("allow-same-origin", 0), f"{tag}: nothing runs inside the report")
            self.assertTrue(v["weekly"]["zoom"] and v["weekly"]["again"], f"{tag}: real size works, and the report is there when the window opens again: {v['weekly']}")
            self.assertEqual(v["nets"], ["threads", "twitter", "youtube"], f"{tag}: the three networks can be connected")
        v = rep["views"][0]
        self.assertTrue(v["xcost"], "X says what it costs before connecting")
        self.assertEqual(v["starred"], True, "☆ stars a person")
        kinds = {(x["path"], x["body"].get("op")) for x in v["sent"]}
        for k in (("people", "mark"), ("people", "thanks_ask"), ("hooks", "keep"), ("series", "ask"), ("weekly", None), ("insight", "why")):
            self.assertIn(k, kinds, f"sent: {sorted(kinds, key=str)}")


if __name__ == "__main__":
    unittest.main()
