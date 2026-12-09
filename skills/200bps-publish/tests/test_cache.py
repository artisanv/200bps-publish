"""Zernio's answers are kept between refreshes, refreshes take turns, and the traffic limit follows
Zernio's own counter (2026-12-08: a refresh was 57 requests and over a minute, also right after moving one post)."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path

from helpers import IG, SKILL, ig_comment
from test_v123 import Here, fresh, iso


class KeptAnswers(Here):
    def setUp(self):
        super().setUp()
        shutil.rmtree(self.ws / ".bps" / "zcache", ignore_errors=True)
        for f in ("cache.json", "cache.dirty", "sync.lock", "inbox.json", "jobs.json"):
            (self.ws / ".bps" / f).unlink(missing_ok=True)
        self.fz.slow, self.fz.rate, self.fz.convs, self.fz.dms = 0.0, None, [], {}
        self.fz.comments = {"kp1": [ig_comment("ka1", "sara.k", "hello", 1)],
                            "kp2": [ig_comment("kb1", "omar_dev", "nice", 2), ig_comment("kb2", "lina.m", "publish", 3)]}
        self.fz.comment_posts = [{"id": pid, "accountId": IG, "platform": "instagram", "commentCount": len(rows), "createdTime": iso(24 * (i + 1)),
                                  "content": "Caption of " + pid} for i, (pid, rows) in enumerate(self.fz.comments.items())]
        self.fz.calls.clear()
        fresh("store"); fresh("zernio"); self.zcache = fresh("zcache"); self.summary = fresh("summary")

    def gets(self) -> list[str]:
        got = [c["path"] for c in self.fz.calls if c["method"] == "GET"]
        self.fz.calls.clear()
        return got

    def test_71_a_refresh_asks_only_for_what_can_have_changed(self):
        from store import drop_cache
        a = self.summary.build(force=True)
        first = self.gets()
        self.assertEqual(a["warnings"], [])
        for p in ("/inbox/comments/kp1", "/inbox/comments/kp2", "/analytics", "/analytics/best-time"):
            self.assertIn(p, first)
        drop_cache()                                              # you scheduled, moved or cancelled a post
        b = self.summary.build()
        second = self.gets()
        self.assertEqual(sorted(set(second)), ["/accounts", "/comment-automations", "/inbox/comments", "/inbox/conversations", "/posts"],
                         "after a post change only your posts, accounts and the comment counts are asked for")
        self.assertLess(len(second), len(first) / 2)
        self.assertEqual([c["id"] for c in b["comments"]], [c["id"] for c in a["comments"]])
        self.assertEqual((b["kpis"], b["besttime"], b["commentPosts"]), (a["kpis"], a["besttime"], a["commentPosts"]))
        # a new comment: the post's count changes, and that post alone is read again
        self.fz.comments["kp2"].insert(0, ig_comment("kb3", "noor_x", "me too", 9))
        self.fz.comment_posts[1]["commentCount"] = 3
        drop_cache()
        c = self.summary.build()
        third = self.gets()
        self.assertEqual([p for p in third if p.startswith("/inbox/comments/")], ["/inbox/comments/kp2"])
        self.assertIn("kb3", [x["id"] for x in c["comments"]])
        # "Refresh from Zernio": the numbers are read again; comments with proof they didn't change are not
        self.summary.build(force=True)
        forced = self.gets()
        self.assertIn("/analytics", forced); self.assertIn("/analytics/best-time", forced)
        self.assertEqual([p for p in forced if p.startswith("/inbox/comments/")], [])
        # past its shelf life an answer is read again even with the same count
        hit = self.zcache.look("comments", f"kp1|{IG}")
        hit["ts"] -= self.zcache.TTL["comments"] + 5
        from store import write_json
        write_json(self.zcache._file("comments", f"kp1|{IG}"), hit)
        drop_cache(); self.summary.build()
        self.assertEqual([p for p in self.gets() if p.startswith("/inbox/comments/")], ["/inbox/comments/kp1"])
        for kind in ("comments", "auto_log", "dm_threads"):       # only these may outlive a refresh the user asked for, each with proof
            self.assertIn(kind, self.zcache.TTL)
        # each has proof (lead_log: a gift's whole log, kept while that automation's counters are the same)
        self.assertEqual(sorted(self.zcache.FORCED), ["comments", "dm_tail", "dm_threads", "insights_prev", "lead_log"])
        for never in ("posts", "accounts", "comment_posts", "automations"):
            self.assertNotIn(never, self.zcache.TTL, f"{never} must always be read fresh")

    def test_72_what_you_change_is_read_again_and_a_failed_read_keeps_the_last_answer(self):
        from store import drop_cache
        inbox = fresh("inbox")
        self.summary.build(force=True); self.gets()
        inbox.reply("kp1", IG, "ka1", "thanks!")                  # your own action on a comment of kp1
        self.summary.build()
        self.assertEqual([p for p in self.gets() if p.startswith("/inbox/comments/")], ["/inbox/comments/kp1"])
        zc = self.zcache
        self.assertEqual(zc.keep("analytics", "t", lambda: {"n": 1}), {"n": 1})
        self.assertEqual(zc.keep("analytics", "t", lambda: {"n": 2}), {"n": 1})                    # inside its shelf life
        self.assertEqual(zc.keep("analytics", "t", lambda: {"n": 2}, forced=True), {"n": 2})       # the user asked: read again
        self.assertEqual(zc.keep("analytics", "t", lambda: None, forced=True), {"n": 2})           # the read failed: the last good answer
        self.assertIsNone(zc.keep("analytics", "never-read", lambda: None))
        self.assertEqual(zc.keep("comments", "p", lambda: "new", tag="4"), "new")
        self.assertEqual(zc.keep("comments", "p", lambda: "newer", tag="4"), "new")                # same proof
        self.assertEqual(zc.keep("comments", "p", lambda: "newer", tag="5"), "newer")              # the proof changed
        out = self.bps("cache")
        self.assertIn("comments", out["kinds"]); self.assertGreater(out["answers"], 3)
        self.assertEqual(out["traffic"]["keptFree"], 12)
        self.assertGreater(self.bps("cache", "--clear")["cleared"], 3)
        self.assertEqual(self.bps("cache")["answers"], 0)
        self.assertFalse((self.ws / ".bps" / "cache.json").exists())                               # the next refresh reads everything

    def test_73_dm_threads_only_the_top_of_the_list_is_read_again(self):
        pages = []
        convs = [{"id": f"t{i}", "participantId": str(i), "participantName": "Instagram User", "updatedTime": iso(i + 1), "lastMessage": "x"} for i in range(120)]

        class Z:
            def get(self, path, **q):
                at = int(q.get("cursor") or 0)
                pages.append(at)
                rows = sorted(convs, key=lambda c: c["updatedTime"], reverse=True)[at:at + 50]
                more = at + 50 < len(convs)
                return {"data": rows, "pagination": {"hasMore": more, "nextCursor": str(at + 50) if more else None}}

        sec = lambda name, fn: fn()
        got = self.summary._dm_threads(Z(), sec, "acc", iso(500))
        self.assertEqual((len(got), pages), (120, [0, 50, 100]))                                   # the first time: all of it
        self.assertNotIn("lastMessage", got[0])                                                    # no message text is kept
        pages.clear()
        self.assertEqual(len(self.summary._dm_threads(Z(), sec, "acc", iso(400))), 120)
        self.assertEqual(pages, [0], "nothing new: one request")
        convs[77]["updatedTime"] = iso(0)                                                          # a thread far down got a new message
        convs.append({"id": "brand-new", "participantId": "999", "participantName": "new.person", "updatedTime": iso(0.01)})
        pages.clear()
        got = self.summary._dm_threads(Z(), sec, "acc", iso(400))
        self.assertEqual(pages, [0])
        self.assertEqual((len(got), got[0]["id"], got[1]["id"]), (121, "t77", "brand-new"))        # merged, newest first
        self.assertEqual(len({c["id"] for c in got}), 121)
        pages.clear()
        self.summary._dm_threads(Z(), sec, "acc", iso(900))                                        # an older day is needed: a full read
        self.assertEqual(pages, [0, 50, 100])

    def test_74_two_programs_take_turns_and_share_one_refresh(self):
        self.fz.slow = 0.15
        code = ("import sys; sys.path.insert(0, sys.argv[1]); import summary; "
                "o = summary.build(force=True); print(len(o.get('zposts') or []), o.get('ok'))")
        env = {**self.env}
        ps = [subprocess.Popen([sys.executable, "-c", code, str(SKILL / "lib")], cwd=self.ws, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                               text=True, encoding="utf-8", errors="replace") for _ in range(2)]
        outs = [p.communicate(timeout=120) for p in ps]
        self.fz.slow = 0.0
        for p, (o, e) in zip(ps, outs):
            self.assertEqual(p.returncode, 0, e[-800:])
        self.assertEqual(outs[0][0], outs[1][0], "both programs must end with the same picture")
        self.assertEqual(len([c for c in self.fz.calls if c["method"] == "GET" and c["path"] == "/accounts"]), 1,
                         "two programs refreshed at the same time")
        jobs = fresh("jobs")
        self.assertLessEqual(len([j for j in jobs._load().values() if j["kind"] == "sync"]), 1, "the waiting one showed as a second job")

    def test_75_the_limit_follows_zernios_own_counter(self):
        z = fresh("zernio")
        self.fz.rate = {"left": 41, "reset": time.time() + 30}
        z.Zernio().get("/accounts")
        self.assertEqual(z.traffic()["leftThisMinute"], 41)                                        # read from the answer's headers
        z._note({"X-Ratelimit-Remaining": str(z.RESERVE), "X-Ratelimit-Reset": str(time.time() + 1.6)})
        t0 = time.time(); z._enter(False); z._leave(False)
        self.assertLess(time.time() - t0, 0.2, "a click never waits for the allowance")
        t0 = time.time(); z._enter(True); z._leave(True)                                           # background: waits for Zernio's minute to turn
        self.assertTrue(0.8 < time.time() - t0 < 6, time.time() - t0)
        z._note({"X-Ratelimit-Remaining": "50", "X-Ratelimit-Reset": str(time.time() + 30)})
        t0 = time.time(); z._enter(True); z._leave(True)
        self.assertLess(time.time() - t0, 0.2, "plenty left: no waiting")
        z._note({"X-Ratelimit-Remaining": "x"}); z._note({}); z._note(None)                        # answers without the counter change nothing
        self.assertEqual(z.traffic()["leftThisMinute"], 49)
        self.fz.rate = None


if __name__ == "__main__":
    import unittest
    unittest.main()
