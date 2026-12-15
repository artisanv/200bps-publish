"""Every person and every interaction is shown with the person's ID and the post's ID.

The user's ask: "I want every user that interacts ... shown with their ID, also the post ID." Likes are not here:
Instagram gives an app only how many, never who.
"""
from __future__ import annotations

import json
import os
import shutil
import tempfile
import time
import unittest
from pathlib import Path

import helpers
from helpers import IG
from test_people import _chrome, _pptr, keep_threads, seed
from test_server import DashboardBase
from test_v123 import Here, fresh
from test_v125 import reset


class IdsInTheData(Here):
    def setUp(self):
        super().setUp()
        reset(self)
        for m in ("store", "zernio", "zcache", "jobs", "summary", "activity"):
            fresh(m)
        self.leads, self.people, self.dms = fresh("leads"), fresh("people"), fresh("dms")
        self.cache = seed(self)
        import zcache
        keep_threads(zcache)

    def test_the_people_file_lists_each_persons_post_ids(self):
        d = self.people.build(fresh=True, cache=self.cache)
        rows = [r.split(",") for r in self.people.csv_text(d["people"], d["posts"]).lstrip("﻿").splitlines()]
        self.assertEqual(rows[0][-1], "post_ids", "the new column is the last one: the older columns keep their place")
        sara = next(r for r in rows if r[0] == "sara.codes")
        self.assertEqual(sara[3], "id:900111")
        self.assertEqual(set(sara[-1].split(" | ")), {"id:postA", "id:postB"}, "written as id:… so a spreadsheet can't round a long number")

    def test_the_leads_file_has_each_persons_id(self):
        d = self.leads.build(fresh=True)
        rows = [r.split(",") for r in self.leads.csv_text(d["people"]).lstrip("﻿").splitlines()]
        self.assertEqual(rows[0][-1], "instagram_id")
        self.assertEqual(next(r for r in rows if r[0] == "sara.codes")[-1], "id:900111")

    def test_a_message_thread_carries_the_persons_id(self):
        row = self.dms._row({"id": "t1", "participantId": "900111", "participantUsername": "sara.codes", "participantName": "Sara", "platform": "instagram"}, {})
        self.assertEqual(row["userId"], "900111")
        self.assertIsNone(self.dms._row({"id": "t9", "participantName": "x"}, {})["userId"], "no id from Zernio: none shown, never a guess")

    def test_every_post_shows_its_counts_and_both_ids(self):
        """2026-12-15: "I want to see the like counts / viewers". Counts only: no network names who liked or viewed."""
        cache = {**self.cache, "posts": [{**self.cache["posts"][0], "id": "an1", "zid": "zpostA", "metrics": {"views": 20709.0, "reach": 15000.0, "likes": 31.0, "comments": 3.0, "saves": 7.0, "shares": 2.0}},
                                         self.cache["posts"][1],
                                         {"id": "an3", "zid": "zpostQ", "platform": "linkedin", "url": "https://www.linkedin.com/posts/q", "caption": "Nobody commented here", "publishedAt": self.cache["posts"][0]["publishedAt"], "metrics": {"impressions": 400.0, "likes": 9.0}},
                                         {"id": "an4", "platform": "instagram", "url": "https://www.instagram.com/stories/x/9", "caption": "", "metrics": {"views": 50.0}}]}
        d = self.people.build(fresh=True, cache=cache)
        by = {p["id"]: p for p in d["posts"]}
        a = by["postA"]
        self.assertEqual((a["nid"], a["zid"], a["views"], a["likes"], a["comments"], a["saves"], a["shares"]), ("postA", "zpostA", 20709, 31, 3, 7, 2))
        self.assertIsNone(by["postB"]["likes"], "a number the dashboard does not have stays empty, never 0")
        q = by["z:an3"]
        self.assertEqual((q["nid"], q["zid"], q["likes"], q["views"], q["people"], q["platform"]), (None, "zpostQ", 9, 400, 0, "linkedin"),
                         "a post nobody commented on is listed for its numbers, with Zernio's id only")
        self.assertNotIn("z:an4", by, "a Story is not a post: it has its own list")
        self.assertEqual(len([p for p in d["posts"] if p["url"] == a["url"]]), 1, "the same post is never listed twice")

    def test_stories_come_with_instagrams_own_numbers(self):
        self.fz.stories = [
            {"id": "st1", "mediaType": "VIDEO", "thumbnailUrl": "https://cdn.example/t1.jpg", "mediaUrl": "https://cdn.example/v1.mp4", "permalink": "https://www.instagram.com/stories/x/1",
             "timestamp": helpers.iso(2) if hasattr(helpers, "iso") else "2026-12-15T10:00:00+0000", "expired": False,
             "metrics": {"views": 12, "reach": 8, "replies": 1, "shares": 0, "follows": 2, "profileVisits": 3, "linkClicks": 0, "lastUpdated": "x"}},
            {"id": "st0", "mediaType": "IMAGE", "mediaUrl": "https://cdn.example/s0.jpg", "permalink": "https://www.instagram.com/stories/x/0",
             "timestamp": "2026-11-01T10:00:00+0000", "expired": True, "metrics": {"views": 40}}]
        st = self.people.stories(self.cache, fresh=True)
        call = next(c for c in self.fz.calls if c["path"].endswith("/instagram/stories"))
        self.assertEqual(call["query"].get("includeExpired"), ["true"], "the ended Stories are asked for too")
        self.assertEqual([s["id"] for s in st], ["st1", "st0"], "newest first")
        self.assertEqual({k: st[0][k] for k in ("views", "reach", "replies", "shares", "follows", "profileVisits", "linkClicks", "expired", "video", "thumb")},
                         {"views": 12, "reach": 8, "replies": 1, "shares": 0, "follows": 2, "profileVisits": 3, "linkClicks": 0, "expired": False, "video": True, "thumb": "https://cdn.example/t1.jpg"})
        self.assertEqual((st[1]["views"], st[1]["replies"], st[1]["thumb"]), (40, None, "https://cdn.example/s0.jpg"), "a number Instagram did not send stays empty")
        self.assertFalse(any("viewers" in s or "names" in s for s in st), "Instagram gives an app no list of who viewed")
        n = len(self.fz.calls)
        self.assertEqual(len(self.people.stories(self.cache)), 2)
        self.assertEqual(len(self.fz.calls), n, "kept for 15 minutes: opening the list again asks nothing")
        d = self.people.build(cache=self.cache)
        self.assertEqual([s["id"] for s in d["stories"]], ["st1", "st0"], "the People list carries them")

    def test_a_comment_in_a_posts_conversation_carries_its_writers_id(self):
        pv = fresh("profile_view")
        node = pv._node({"id": "c1", "message": "hi", "from": {"id": "900111", "username": "sara.codes"}}, {})
        self.assertEqual(node["authorId"], "900111")


@unittest.skipIf(os.environ.get("BPS_SKIP_UI"), "browser check skipped (--quick)")
class Browser(DashboardBase):
    @classmethod
    def setUpClass(cls):
        if not (shutil.which("node") and _pptr() and _chrome()):
            raise unittest.SkipTest("needs Node, puppeteer-core and Chrome")
        super().setUpClass()

    def test_ids_in_a_real_browser(self):
        """English (desktop), Arabic (phone) and English (phone): Comments, Interactions, Leads and People show the
        person's ID and the post's ID; ⧉ copies the ID and never opens the row it sits in; nothing spills past a phone."""
        reset(self)
        self.assertEqual(self.get("/api/zernio")[0], 200)
        cp = self.ws / ".bps" / "cache.json"
        cache = {**json.loads(cp.read_text(encoding="utf-8")), **seed(self, extra=3)}
        cache["posts"][0] = {**cache["posts"][0], "id": "an1", "zid": "zpostA", "metrics": {"views": 20709.0, "reach": 15000.0, "likes": 31.0, "comments": 3.0, "saves": 7.0, "shares": 2.0}}
        cp.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
        self.fz.stories = [{"id": "st1", "mediaType": "IMAGE", "mediaUrl": "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==", "permalink": "https://www.instagram.com/stories/x/1",
                            "timestamp": cache["posts"][0]["publishedAt"], "expired": False,
                            "metrics": {"views": 12, "reach": 8, "replies": 1, "shares": 0, "follows": 2, "profileVisits": 3, "linkClicks": 0}}]
        out = Path(os.environ.get("BPS_UI_SHOTS") or tempfile.mkdtemp(prefix="bps-ui-"))
        r = helpers.smoke(self.url, out, _pptr(), _chrome(), "ids", timeout=300)
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1] or "{}")
        self.assertNotIn("fatal", rep, rep.get("fatal"))
        self.assertEqual(rep["errors"], [], "\n".join(rep["errors"]))
        self.assertEqual(len(rep["views"]), 3, rep)
        for v in rep["views"]:
            tag, ar = v["tag"], v["lang"] == "ar"
            label = "ID البوست" if ar else "Post ID"
            omar = next((c for c in v["comments"] if c["text"] == "nice one"), None)
            self.assertIsNotNone(omar, f"{tag}: {v['comments']}")
            self.assertEqual((omar["person"], omar["post"], omar["label"]), ("900222", "postA", label), f"{tag}: a comment card")
            self.assertTrue(all(c["person"] and c["post"] for c in v["comments"]), f"{tag}: every card has both: {v['comments']}")
            row = next((x for x in v["ix"] if x["text"] == "nice one"), None)
            self.assertIsNotNone(row, f"{tag}: {v['ix']}")
            self.assertEqual((row["person"], row["post"]), ("900222", "postA"), f"{tag}: an Interactions row")
            self.assertIn(v["ixCopy"]["copied"], {x["post"] for x in v["ix"]}, f"{tag}: ⧉ copies the post's ID")
            self.assertFalse(v["ixCopy"]["opened"], f"{tag}: ⧉ inside a row must not open the row")
            lead = next((x for x in v["leads"] if x["who"] == "@sara.codes"), None)
            self.assertEqual((lead or {}).get("id"), "900111", f"{tag}: Leads: {v['leads']}")
            self.assertEqual(v["people"]["id"], "900111", f"{tag}: People")
            self.assertEqual(set(v["people"]["posts"]), {"postA", "postB"}, f"{tag}: what she did, each with its post's ID")
            self.assertIn(v["peopleCopy"]["copied"], {"postA", "postB"}, tag)
            self.assertTrue(v["peopleCopy"]["stillOpen"], f"{tag}: ⧉ must not close the opened row")
            for k in ("commentsWide", "ixWide", "leadsWide", "peopleWide"):
                self.assertEqual(v[k], {"page": 0, "lines": 0}, f"{tag}: {k}: an ID line runs past the screen")
            self.assertLessEqual(v["card"], 0, f"{tag}: the People card is wider than the screen")
            # the numbers: likes on the tile, every count and both ids on the picked post; a Story with Instagram's own numbers
            self.assertTrue(v["tileLikes"].strip().endswith("31") or "٣١" in v["tileLikes"], f"{tag}: likes on the post's tile: {v['tileLikes']!r}")
            self.assertEqual(v["postNums"], ["views", "reach", "likes", "comments", "saves", "shares"], f"{tag}: the picked post's numbers")
            self.assertEqual(v["postIds"], {"post": "postA", "zernio": "zpostA"}, f"{tag}: both ids of the picked post")
            self.assertEqual(v["stories"], 1, tag)
            self.assertEqual(v["storyNums"], ["views", "reach", "replies", "shares", "follows", "profileVisits", "linkClicks"], f"{tag}: the Story's numbers")
            self.assertEqual((v["storyId"], v["storyMsgs"]), ("st1", True), f"{tag}: the Story's id, and Messages offered for its reply")
            self.assertEqual(v["numsWide"], {"page": 0, "lines": 0}, f"{tag}: the numbers run past the screen")


if __name__ == "__main__":
    unittest.main()
