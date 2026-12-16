"""v1.23.0: nothing in the background loops or hogs the app, the Trial Reel tracker, Stories, and direct messages."""
from __future__ import annotations

import json
import os
import subprocess
import threading
import time
import unittest
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

from helpers import CAPTION, IG, JPEG, Workspace
from test_server import DashboardBase


def fresh(mod):
    import importlib
    return importlib.reload(__import__(mod))


def iso(hours_ago: float) -> str:
    return (datetime.now(timezone.utc) - timedelta(hours=hours_ago)).strftime("%Y-%m-%dT%H:%M:%S.000Z")


class Here(Workspace):
    """Tests that call the plugin's modules directly, in the throwaway workspace."""
    def setUp(self):
        self._old = {k: os.environ.get(k) for k in ("BPS_WORKSPACE", "ZERNIO_BASE_URL", "ZERNIO_API_KEY")}
        os.environ.update({"BPS_WORKSPACE": str(self.ws), "ZERNIO_BASE_URL": self.fz.base, "ZERNIO_API_KEY": f"sk_test_{'0' * 40}"})

    def tearDown(self):
        for k, v in self._old.items():
            os.environ.pop(k, None) if v is None else os.environ.__setitem__(k, v)


class NothingLoops(Here):
    """2026-12-08: "some background processes keep looping without finishing, I have to stop them manually".
    Notes about things already done in the dashboard (published, scheduled, cancelled) spun as jobs until Claude
    acknowledged them; nothing had a time limit; a Stop only hid the job while its work went on."""
    def setUp(self):
        super().setUp()
        for f in ("jobs.json", "notes.jsonl", "watch.json", "active.json", "cache.json"):
            (self.ws / ".bps" / f).unlink(missing_ok=True)
        self.fz.slow = 0.0

    def test_56_what_you_already_did_is_never_a_running_job(self):
        hitl = fresh("hitl"); jobs = fresh("jobs")
        hitl.heartbeat()
        done = hitl.add_note("Published from the dashboard: Zernio post X (scheduled).", {"type": "published", "postId": "X"})
        sched = hitl.add_note("I scheduled this post from the dashboard.", {"type": "plan_scheduled"})
        ask = hitl.add_note("shorten my caption")
        ids = [j["id"] for j in jobs.summary()["items"]]
        self.assertEqual(ids, ["n-" + ask["id"]], "an already-done note showed as a job")
        self.assertIn(done["id"], [n["id"] for n in hitl.notes()], "Claude must still be told")      # watch still hands it over
        self.assertIn(sched["id"], [n["id"] for n in hitl.notes()])
        for t in ("published", "plan_scheduled", "post_cancelled", "post_moved", "post_copied", "batch_scheduled", "trial_changed", "story_posted"):
            self.assertIn(t, hitl.INFO_TYPES)

    def test_57_a_note_waits_instead_of_spinning_while_pix_is_busy(self):
        hitl = fresh("hitl"); jobs = fresh("jobs")
        n = hitl.add_note("make me a cover")
        hitl.heartbeat()                                                   # Claude Code is open
        self.assertEqual(jobs.summary()["items"][0]["state"], "running")
        p = self.ws / ".bps" / "notes.jsonl"
        rows, raw = hitl._read_rows(p)
        rows[0]["ts"] = int(time.time()) - jobs.NOTE_QUIET - 30            # no news for over 5 minutes
        hitl._write_rows(p, rows, raw)
        s = jobs.summary()
        self.assertEqual((s["items"][0]["state"], s["items"][0]["why"], s["running"], s["waiting"]), ("waiting", "busy", 0, 1))
        self.assertTrue(s["items"][0]["stoppable"])
        self.assertIn(n["id"], [x["id"] for x in hitl.notes()], "a waiting note must still reach Claude")
        hitl.note_status(n["id"], "working", "Designing")
        rows, raw = hitl._read_rows(p)
        rows[0]["statusTs"] = rows[0]["ts"] = int(time.time()) - jobs.NOTE_STALL - 30    # "working" and silent for 30 minutes, Claude Code open
        hitl._write_rows(p, rows, raw)
        self.assertEqual(jobs.summary()["items"], [])
        self.assertEqual(hitl.notes(unread_only=False)[0]["status"], "failed")

    def test_58_every_job_has_a_time_limit_and_its_work_really_stops(self):
        jobs = fresh("jobs")
        # "quiet" is not a job: a dozen small reads behind the clicks (jobs.behind); "avatars" = the once-a-day profile pictures
        self.assertEqual(jobs.BACKGROUND, {"sync", "quiet", "avatars"})
        self.assertTrue(jobs.LIMITS["avatars"] and "avatars" in jobs.STOPPABLE, "the picture read has a time limit and a Stop")
        for kind in ("publish", "batch"):
            self.assertIsNone(jobs.limit_of({"kind": kind}), f"{kind} must never be cut halfway")
        jid = jobs.start("sync", "Refreshing from Zernio")
        rows = jobs._load(); rows[jid]["started"] = time.time() - jobs.LIMITS["sync"] - 5; jobs._save(rows)
        v = next(j for j in jobs.active() if j["id"] == jid)
        self.assertEqual((v["state"], v.get("reason")), ("lost", "timeout"))
        self.assertTrue(jobs.stopped(jid), "a late job's result must be thrown away")
        with self.assertRaises(jobs.Aborted):                              # past its limit: the next step ends it
            with jobs.job("sync", "Refreshing", limit=0.05):
                time.sleep(0.1)
                jobs.check()
        self.assertEqual([j for j in jobs.active() if j["state"] == "running"], [])
        with self.assertRaises(jobs.Aborted):                              # stopped by the user: same
            with jobs.job("sync", "Refreshing") as j2:
                jobs.stop(j2)
                jobs.check()
        self.assertEqual(jobs._load()[j2]["state"], "stopped")
        self.assertFalse(issubclass(jobs.Aborted, Exception), "a plain `except Exception` would swallow the stop")

    def test_59_a_stopped_refresh_ends_and_keeps_the_last_good_numbers(self):
        from store import state_dir, write_json
        jobs = fresh("jobs"); fresh("zernio"); summary = fresh("summary")
        write_json(state_dir() / "cache.json", {"ok": True, "_ts": 1, "_v": "old", "followers": {"current": 77}, "networks": []})
        self.fz.slow = 0.4
        got = {}
        t = threading.Thread(target=lambda: got.update(summary.build(force=True)))
        t0 = time.time(); t.start()
        for _ in range(60):
            run = [j for j in jobs.active() if j["kind"] == "sync" and j["state"] == "running"]
            if run:
                break
            time.sleep(0.05)
        self.assertTrue(run, "the refresh never showed as a job")
        self.assertEqual(run[0]["prio"], "low")
        jobs.stop(run[0]["id"])
        t.join(20)
        self.fz.slow = 0.0
        self.assertFalse(t.is_alive(), "the refresh kept running after Stop")
        self.assertLess(time.time() - t0, 8, "Stop didn't end the work")
        self.assertEqual(got.get("followers"), {"current": 77}, "a stopped refresh must keep the last good numbers")
        self.assertIn("_aborted", got)
        self.assertEqual(json.loads((state_dir() / "cache.json").read_text())["followers"], {"current": 77})

    def test_60_your_click_goes_before_background_reads(self):
        z = fresh("zernio")
        order, gate = [], threading.Event()
        z._enter(False)                                                    # a click is talking to Zernio
        def bg():
            z._enter(True); order.append("bg"); z._leave(True); gate.set()
        t = threading.Thread(target=bg); t.start()
        time.sleep(0.4)
        self.assertEqual(order, [], "a background read went out while the user's request was in flight")
        order.append("user"); z._leave(False)
        self.assertTrue(gate.wait(5)); t.join(5)
        self.assertEqual(order, ["user", "bg"])
        z._road["sent"] = [time.time()] * z.BG_PER_MIN                      # the background share of the minute is used up
        t0 = time.time(); z._enter(False); z._leave(False)
        self.assertLess(time.time() - t0, 0.2, "a click must never wait for the background budget")
        self.assertEqual(z.traffic()["bgPerMinute"], z.BG_PER_MIN)

    def test_61_helper_programs_end_with_their_whole_family(self):
        import sys
        proc = fresh("proc")
        r = proc.run([sys.executable, "-c", "print('hi')"], timeout=20)
        self.assertEqual((r.returncode, r.stdout.strip()), (0, "hi"))
        if os.name == "nt":
            return
        mark = f"bps-selftest-{os.getpid()}"
        t0 = time.time()
        child = f"import time; time.sleep(30)  # {mark}"
        parent = f"import subprocess, sys, time; subprocess.Popen([sys.executable, '-c', {child!r}]); time.sleep(30)"
        with self.assertRaises(subprocess.TimeoutExpired):                 # a parent that leaves a child behind (as a headless browser does)
            proc.run([sys.executable, "-c", parent], timeout=2)
        self.assertLess(time.time() - t0, 10)
        time.sleep(0.3)
        left = subprocess.run(["pgrep", "-f", mark], capture_output=True, text=True, encoding="utf-8").stdout.split()
        self.assertEqual(left, [], "a helper's child was left running")
        for f in ("cover.py", "media.py", "archive.py"):
            src = (Path(proc.__file__).parent / f).read_text(encoding="utf-8")
            self.assertNotIn("subprocess.run(", src, f"{f} runs a helper without a limit and cleanup")


class StateIsCheap(DashboardBase):
    """2026-12-08: the open page asked for ~300 KB every 2 seconds and compared it all, about 5% of a CPU core for
    as long as the dashboard was open. Now an unchanged answer is a bare 304, and a background tab asks rarely."""
    def _get(self, path, tag=None):
        req = urllib.request.Request(self.url + path.lstrip("/"), headers={"If-None-Match": tag} if tag else {})
        try:
            with urllib.request.urlopen(req, timeout=15) as r:
                return r.status, r.headers.get("ETag"), r.read()
        except urllib.error.HTTPError as e:
            return e.code, e.headers.get("ETag"), e.read()

    def test_62_unchanged_state_costs_a_few_bytes(self):
        code, tag, body = self._get("/api/state")
        self.assertEqual(code, 200); self.assertTrue(tag); self.assertGreater(len(body), 500)
        code2, tag2, body2 = self._get("/api/state", tag)
        if code2 != 304:                                                   # the 30-second tick turned over between the two calls
            code2, tag2, body2 = self._get("/api/state", tag2)
        self.assertEqual((code2, body2), (304, b""))
        self.post("/api/note", {"text": "hello PIX"})                      # something changed: a full answer, at once
        code3, tag3, body3 = self._get("/api/state", tag2)
        self.assertEqual(code3, 200); self.assertNotEqual(tag3, tag2)
        self.assertIn("hello PIX", body3.decode())
        self.assertEqual(self._get("/api/state?visit=1", tag3)[0], 200)    # the first load of a page is always full
        js = (Path(__file__).resolve().parent.parent / "ui" / "app.js").read_text(encoding="utf-8")
        for k in ('"If-None-Match": stateTag', "r.status === 304", "document.hidden && now - lastPoll < 15000", 'addEventListener("visibilitychange"'):
            self.assertIn(k, js)


class TrialTracker(Here):
    """2026-12-08: "track trial reels… it shows that this has been a trial reel for 3 days; I could turn it into a
    regular reel on my own". No app can graduate a live trial, so: a tracker (days, views) with the two real ways."""
    def _cache(self):
        from store import state_dir, write_json
        def z(pid, hours, trial=True, status="published"):
            return {"id": pid, "status": status, "kind": "reel", "caption": f"Reel {pid}\nmore", "thumbs": [], "video": None,
                    "platforms": [{"platform": "instagram", "status": status, "trial": trial, "graduation": "MANUAL" if pid == "t5" else None,
                                   "publishedAt": iso(hours), "url": f"https://www.instagram.com/reel/{pid}/"}]}
        cache = {"zposts": [z("t1", 5), z("t5", 5 * 24), z("n1", 30, trial=False), z("old", 45 * 24), z("w1", 0, status="scheduled")],
                 "posts": [{"platform": "instagram", "zid": "t5", "metrics": {"views": 1542, "reach": 900}}]}
        write_json(state_dir() / "cache.json", cache)
        (state_dir() / "trial_reminders.json").unlink(missing_ok=True)
        return cache

    def test_63_every_live_trial_is_tracked_with_days_and_views(self):
        trial = fresh("trial")
        self._cache()
        live = {x["id"]: x for x in trial.live()}
        self.assertEqual(sorted(live), ["t1", "t5"])                       # not the normal Reel, the waiting one or the 45-day-old one
        self.assertEqual((live["t5"]["days"], live["t5"]["views"], live["t5"]["graduation"], live["t5"]["due"]), (5, 1542, "MANUAL", True))
        self.assertEqual((live["t1"]["hours"], live["t1"]["days"], live["t1"]["views"], live["t1"]["due"]), (5, 0, None, False))
        self.assertEqual([x["id"] for x in trial.due()], ["t5"])           # the card only from 3 days on
        self.assertEqual(self.bps("trial", "live")["items"][0]["id"], "t1")
        r = trial.remind_done("t5", "again", "new123")
        self.assertEqual((r["due"], [x["answer"] for x in r["live"] if x["id"] == "t5"]), ([], ["again"]))
        self.assertEqual(next(x for x in trial.live() if x["id"] == "t5")["again"], "new123")
        trial.remind_done("t5", "undo")
        self.assertEqual([x["id"] for x in trial.due()], ["t5"])           # asked again
        with self.assertRaises(ValueError):
            trial.remind_done("t5", "graduated")

    def test_64_posting_again_makes_a_normal_reel_and_is_remembered(self):
        fresh("zernio"); copypost = fresh("copypost"); trial = fresh("trial")
        self._cache()
        src = self.fz.route("POST", "/posts", {}, {"content": "Reel t5", "mediaItems": [{"type": "video", "url": "https://media.example/v.mp4"}],
            "publishNow": True, "platforms": [{"platform": "instagram", "accountId": IG,
                                               "platformSpecificData": {"trialParams": {"graduationStrategy": "MANUAL"}, "firstComment": "؟"}}]}, {})[1]["post"]
        when = (datetime.now() + timedelta(days=2)).strftime("%Y-%m-%dT19:30")
        with self.assertRaises(PermissionError):
            copypost.copy({"postId": src["_id"], "at": when, "platforms": ["instagram"], "noTrial": True, "confirm": ""})
        out = copypost.copy({"postId": src["_id"], "at": when, "platforms": ["instagram"], "noTrial": True, "confirm": "go"})
        psd = self.fz.posts[out["postId"]]["platforms"][0]["platformSpecificData"]
        self.assertNotIn("trialParams", psd, "the copy is still a Trial Reel")
        self.assertEqual(psd["firstComment"], "؟")                         # everything else is kept
        self.assertIn("trialParams", self.fz.posts[src["_id"]]["platforms"][0]["platformSpecificData"])   # the original isn't touched
        from store import read_json, state_dir
        self.assertEqual(read_json(state_dir() / "trial_reminders.json")[src["_id"]]["how"], "again")
        plain = copypost.copy({"postId": src["_id"], "at": when, "platforms": ["instagram"], "confirm": "go", "text": "another day"})
        self.assertIn("trialParams", self.fz.posts[plain["postId"]]["platforms"][0]["platformSpecificData"])   # a normal copy keeps the trial
        js = (Path(trial.__file__).parent.parent / "ui" / "app.js").read_text(encoding="utf-8")
        for k in ("function openGraduate", "tgWay1", "tgWay2", "noTrial: true", "adv.live"):
            self.assertIn(k, js)


class Stories(Here):
    """2026-12-08: "post to stories, already scheduled posts to stories". Instagram's API posts a photo or a video
    as a Story (no re-share sticker, no stickers or GIFs), so a Story here is the post's own media."""
    def test_65_a_new_post_can_go_out_as_a_story(self):
        d = self.post_folder("story-one", CAPTION)
        self.bps("analyze", str(d), "--platforms", "instagram")
        out = self.bps("set", "instagram.format", "story")
        ids = {c["id"]: c["status"] for c in out.get("checks") or self.plan()["checks"]}
        self.assertEqual(ids.get("instagram.story"), "info")
        self.assertNotIn("engage.first_comment", ids)                      # caption advice means nothing on a Story
        self.assertNotIn("media.cover", ids)                               # 2026-12-16: a Story is never in the grid, so no "No cover.jpg" on it
        self.assertFalse(any(k.startswith(("hook.", "hashtags.", "caption.")) for k in ids), ids)
        self.assertEqual(self.plan()["blocking"], [])
        self.bps("set", "instagram.format", "reel", ok=False)
        self.bps("schedule", "2030-04-01T19:00:00+03:00"); self.bps("ready"); self.bps("publish", "--confirm")
        body = self.fz.sent("POST", "/posts")[-1]["body"]
        self.assertEqual(body["platforms"][0]["platformSpecificData"], {"contentType": "story"})
        d2 = self.post_folder("story-many", CAPTION); (d2 / "photo2.jpg").write_bytes(JPEG)
        self.bps("analyze", str(d2), "--platforms", "instagram"); self.bps("set", "instagram.format", "story")
        self.assertIn("instagram.story_one", [c["id"] for c in self.plan()["blocking"]])     # one photo or video per Story
        self.bps("set", "instagram.format", "post")
        self.assertEqual(self.plan()["blocking"], [])

    def _post(self, n=3, scheduled=True, li=True):
        from fake_zernio import LI
        body = {"content": "Carousel\nline two", "mediaItems": [{"type": "image", "url": f"https://media.example/s{i}.jpg"} for i in range(n)],
                "platforms": [{"platform": "instagram", "accountId": IG, "platformSpecificData": {"firstComment": "؟"}}]
                + ([{"platform": "linkedin", "accountId": LI}] if li else [])}
        body.update({"scheduledFor": "2030-05-01T19:00:00+03:00", "timezone": "Asia/Kuwait"} if scheduled else {"publishNow": True})
        return self.fz.route("POST", "/posts", {}, body, {})[1]["post"]

    def test_66_a_scheduled_post_gets_its_story_slide_by_slide(self):
        fresh("zernio"); story = fresh("story"); hitl = fresh("hitl")
        src = self._post()
        opt = story.options(src["_id"])
        self.assertEqual((len(opt["items"]), [n["platform"] for n in opt["networks"]]), (3, ["instagram"]))   # never LinkedIn
        with self.assertRaises(PermissionError):
            story.create(src["_id"], [0], ["instagram"], "with", typed="")
        n0 = len(self.fz.posts)
        out = story.create(src["_id"], [2, 0], ["instagram"], "with", typed="go")
        self.assertEqual((out["done"], out["failed"], len(self.fz.posts) - n0), (2, 0, 2))
        made = [self.fz.posts[r["postId"]] for r in out["results"]]
        self.assertEqual([p["mediaItems"][0]["url"] for p in made], ["https://media.example/s0.jpg", "https://media.example/s2.jpg"])   # in slide order
        for p in made:
            self.assertEqual([(t["platform"], t["platformSpecificData"]) for t in p["platforms"]], [("instagram", {"contentType": "story"})])
            self.assertEqual((p["content"], p["status"]), ("", "scheduled"))
        at = [datetime.fromisoformat(p["scheduledFor"]) for p in made]
        base = datetime.fromisoformat("2030-05-01T19:00:00+03:00")
        self.assertEqual([(a - base).total_seconds() / 60 for a in at], [5, 6])               # after the post, a minute apart
        self.assertEqual(len(story.made()[src["_id"]]), 2)
        note = [n for n in hitl.notes(unread_only=False) if (n.get("action") or {}).get("type") == "story_posted"]
        self.assertEqual(len(note), 1)
        self.assertEqual(self.fz.posts[src["_id"]]["platforms"][0]["platformSpecificData"], {"firstComment": "؟"})   # the post itself is untouched
        with self.assertRaises(ValueError):
            story.create(src["_id"], [7], ["instagram"], "with", typed="go")

    def test_67_a_live_post_gets_a_story_now_or_at_a_time(self):
        fresh("zernio"); story = fresh("story")
        src = self._post(n=1, scheduled=False, li=False)
        with self.assertRaises(ValueError):                                # nothing waiting to go "with"
            story.create(src["_id"], [0], ["instagram"], "with", typed="go")
        out = story.create(src["_id"], [0], ["instagram"], "now", typed="go")
        self.assertTrue(self.fz.sent("POST", "/posts")[-1]["body"]["publishNow"])
        self.assertEqual(out["done"], 1)
        with self.assertRaises(ValueError):
            story.create(src["_id"], [0], ["instagram"], "at", "2020-01-01T10:00", typed="go")
        r = self.bps("story", "post", "--post", src["_id"], ok=False)
        self.assertIn("go", (r.get("error") or r.get("raw") or "") + r["_err"])               # the chat needs the user's go too
        r = self.bps("story", "post", "--post", src["_id"], "--at", "2030-06-01T10:00", "--confirm")
        self.assertEqual(r["done"], 1)
        js = (Path(story.__file__).parent.parent / "ui" / "app.js").read_text(encoding="utf-8")
        for k in ("function openStory", "storyAble(r)", 'op: "create"', "ig-format-seg"):
            self.assertIn(k, js)


class DirectMessages(Here):
    """2026-12-08: "the direct messages: I want to access them, read them, and reply to them"."""
    def setUp(self):
        super().setUp()
        def m(tid, direction, text, hours):
            return {"id": f"{tid}-{hours}", "conversationId": tid, "direction": direction, "message": text, "createdAt": iso(hours), "attachments": []}
        self.fz.convs = [
            {"id": "th-new", "platform": "instagram", "accountId": IG, "accountUsername": "test.account", "participantId": "th-new", "participantName": "Sara",
             "participantUsername": "sara.k", "lastMessage": "وين الرابط؟", "updatedTime": iso(1), "unreadCount": 2, "url": "https://ig.me/x"},
            {"id": "th-2d", "platform": "instagram", "accountId": IG, "participantId": "th-2d", "participantName": "omar_dev", "lastMessage": "thanks",
             "updatedTime": iso(50), "unreadCount": 0},
            {"id": "th-old", "platform": "instagram", "accountId": IG, "participantId": "th-old", "participantName": "old.friend", "lastMessage": "hi",
             "updatedTime": iso(300), "unreadCount": 0},
            {"id": "th-x", "platform": "twitter", "accountId": "zz", "participantName": "not shown", "lastMessage": "x", "updatedTime": iso(2), "unreadCount": 1}]
        self.fz.dms = {"th-new": [m("th-new", "outgoing", "هلا!", 3), m("th-new", "incoming", "مرحبا", 2), m("th-new", "incoming", "وين الرابط؟", 1)],
                       "th-2d": [m("th-2d", "incoming", "thanks", 50)], "th-old": [m("th-old", "incoming", "hi", 300)], "th-out": [m("th-out", "outgoing", "hello", 1)]}
        (self.ws / ".bps" / "inbox.json").unlink(missing_ok=True)

    def test_68_threads_and_messages_are_read_quietly(self):
        fresh("zernio"); dms = fresh("dms")
        n = len(self.fz.calls)
        t = dms.threads(fresh=True)
        self.assertEqual([x["id"] for x in t["threads"]], ["th-new", "th-2d", "th-old"])      # Instagram / Facebook only
        self.assertEqual((t["threads"][0]["name"], t["threads"][0]["username"], t["threads"][0]["unread"]), ("Sara", "sara.k", 2))
        self.assertEqual(t["threads"][1]["name"], "omar_dev")                                 # the username is often only in the name
        r = dms.read("th-new", IG)
        self.assertEqual([(x["mine"], x["text"]) for x in r["messages"]], [(True, "هلا!"), (False, "مرحبا"), (False, "وين الرابط؟")])   # chat order
        self.assertEqual(r["window"]["state"], "open")
        self.assertEqual([c for c in self.fz.calls[n:] if c["path"].endswith("/read")], [], "reading a thread marked it as read")
        self.assertEqual(self.fz.convs[0]["unreadCount"], 2)
        self.assertEqual([x["id"] for x in dms.threads(unread=True, fresh=True)["threads"]], ["th-new"])
        dms.mark_read("th-new", IG)                                                           # only when asked
        self.assertEqual(self.fz.convs[0]["unreadCount"], 0)
        self.assertEqual(self.bps("dms", "list")["threads"][0]["id"], "th-new")
        self.assertEqual(len(self.bps("dms", "read", "--thread", "th-new")["messages"]), 3)

    def test_69_a_reply_goes_only_when_instagram_allows_it(self):
        fresh("zernio"); dms = fresh("dms")
        sent0 = len(self.fz.sent("POST", "/inbox/conversations/th-new/messages"))
        out = dms.send("th-new", IG, "تفضل الرابط 👇")
        body = self.fz.sent("POST", "/inbox/conversations/th-new/messages")[-1]
        self.assertEqual(body["body"], {"accountId": IG, "message": "تفضل الرابط 👇"})          # inside 24 hours: a plain reply
        self.assertTrue(body["idem"])
        self.assertEqual(out["messages"][-1]["text"], "تفضل الرابط 👇")
        self.assertEqual(dms.read("th-2d", IG)["window"]["state"], "human")
        dms.send("th-2d", IG, "you're welcome")                                               # typed in the dashboard: a person's reply
        self.assertEqual(self.fz.sent("POST", "/inbox/conversations/th-2d/messages")[-1]["body"]["messageTag"], "HUMAN_AGENT")
        with self.assertRaises(ValueError):                                                   # never tagged as a person when it comes from chat
            dms.send("th-2d", IG, "from chat", via="chat")
        for tid in ("th-old", "th-out"):                                                      # over 7 days, or they never wrote
            self.assertEqual(dms.read(tid, IG)["window"]["state"], "closed")
            with self.assertRaises(ValueError):
                dms.send(tid, IG, "hello?")
        self.assertEqual(self.fz.sent("POST", "/inbox/conversations/th-old/messages"), [])
        for bad in ("", "   ", "x" * 1001):
            with self.assertRaises(ValueError):
                dms.send("th-new", IG, bad)
        r = self.bps("dms", "send", "--thread", "th-new", "--text", "hi", ok=False)
        self.assertEqual(len(self.fz.sent("POST", "/inbox/conversations/th-new/messages")), sent0 + 1, "the chat sent a DM without the user's yes")
        self.bps("dms", "send", "--thread", "th-new", "--text", "hi from chat", "--confirm")
        self.assertEqual(self.fz.sent("POST", "/inbox/conversations/th-new/messages")[-1]["body"]["message"], "hi from chat")

    def test_70_pix_drafts_a_reply_and_you_send_it(self):
        fresh("zernio"); dms = fresh("dms"); hitl = fresh("hitl")
        sent0 = len(self.fz.sent("POST", "/inbox/conversations/th-new/messages"))
        q = dms.ask_draft("th-new", IG, "Sara")
        note = next(n for n in hitl.notes(unread_only=False) if n["id"] == q["queued"])
        a = note["action"]
        self.assertEqual((a["type"], a["thread"], [m["from"] for m in a["messages"]]), ("dm_draft", "th-new", ["me", "them", "them"]))
        self.assertNotIn("dm_draft", hitl.INFO_TYPES)                                          # real work for PIX: it shows as a job
        self.bps("dms", "draft", "--thread", "th-new", "--text", "هلا سارة، هذا الرابط")
        self.assertEqual(dms.read("th-new", IG)["draft"], "هلا سارة، هذا الرابط")
        self.assertTrue(dms.threads(fresh=True)["threads"][0]["draft"])
        self.assertEqual(len(self.fz.sent("POST", "/inbox/conversations/th-new/messages")), sent0, "a draft was sent")
        dms.send("th-new", IG, "هلا سارة، هذا الرابط")
        self.assertIsNone(dms.read("th-new", IG)["draft"])                                     # used: gone
        js = (Path(dms.__file__).parent.parent / "ui" / "app.js").read_text(encoding="utf-8")
        for k in ("function renderDmChat", 'op: "send"', 'op: "ask_draft"', "dmQuiet", "dmWinHuman"):
            self.assertIn(k, js)


if __name__ == "__main__":
    unittest.main()
