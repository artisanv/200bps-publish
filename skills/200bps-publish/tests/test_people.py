"""Inbox → People (2026-12-11: "I want to know who is stalking my account, what posts they are viewing, and their
Instagram ID"). Instagram names no one who only looked, so the list is everyone who left a trace (comment, reply,
gift request, DM thread, mention): one row per person with the Instagram id and the posts they touched, and per
post its own views next to how many of those viewers are known by name."""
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
from test_server import DashboardBase
from test_v123 import Here, fresh, iso
from test_v125 import automation, lg, reset

PIX = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="


def cm(cid, user, uid, post, text, hours, parent=None):
    return {"id": cid, "postId": post, "accountId": IG, "platform": "instagram", "author": user, "authorId": uid, "text": text,
            "createdAt": iso(hours), "url": f"https://www.instagram.com/p/{post}/c/{cid}/", "hidden": False, "parentId": parent,
            "replyTo": {"author": "x", "text": "y"} if parent else None}


def seed(t, extra: int = 0) -> dict:
    """sara: 2 comments + a reply on two posts, asked for the gift with one of those comments, has a DM thread, follows.
    omar: one comment on post A long ago. noura: only asked for the gift (an older post). lina: only a DM thread.
    `extra` more one-comment people on post A."""
    t.fz.automations = {"autoA": automation("autoA", "Course → form", "postA", gate=True, triggered=2),
                        "autoZ": automation("autoZ", "Old gift", "postZ", triggered=1)}
    t.fz.auto_logs = {"autoA": [{**lg(1, "sara.codes", clicks=1, text="python", hours=2, uid="900111"), "commentId": "c1"}],
                      "autoZ": [lg(2, "noura_kw", status="gated", text="=cmd", hours=300, uid="900333")]}
    comments = [cm("c1", "sara.codes", "900111", "postA", "python", 2), cm("c2", "sara.codes", "900111", "postB", "وايد حلو", 30),
                cm("c3", "sara.codes", "900111", "postA", "thanks!", 1, parent="c9"), cm("c4", "omar_dev", "900222", "postA", "nice one", 400)]
    comments += [cm(f"x{i}", f"fan{i:03d}", f"8{i:05d}", "postA", "🔥", 50 + i) for i in range(extra)]
    cache = {"_ts": time.time(), "accounts": [{"id": IG, "platform": "instagram", "username": "test.account"}], "comments": comments,
             "commentPosts": {"postA": {"permalink": "https://www.instagram.com/reel/AAA/", "caption": "Post A first line\nmore", "thumb": PIX, "count": 3 + extra},
                              "postB": {"permalink": "https://www.instagram.com/p/BBB/", "caption": "بوست ب", "thumb": PIX, "count": 1}},
             "posts": [{"platform": "instagram", "url": "https://www.instagram.com/reel/AAA/", "caption": "Post A first line", "thumb": PIX,
                        "publishedAt": iso(48), "metrics": {"views": 20709.0, "reach": 15000.0}},
                       {"platform": "instagram", "url": "https://www.instagram.com/p/BBB/", "caption": "بوست ب", "thumb": PIX,
                        "publishedAt": iso(90), "metrics": {"views": 1543.0, "reach": 900.0}}],
             "zposts": [{"id": "zpostZ", "caption": "The old gift post", "thumbs": [PIX],
                         "platforms": [{"platform": "instagram", "url": "https://www.instagram.com/p/ZZZ/", "publishedAt": iso(500)}]}],
             "automations": [{"id": "autoA", "name": "Course → form", "postId": "postA", "zPostId": "zpostA", "followGate": True, "keywords": ["python"], "stats": {"triggered": 2}},
                             {"id": "autoZ", "name": "Old gift", "postId": "postZ", "zPostId": "zpostZ", "followGate": False, "keywords": ["x"], "stats": {"triggered": 1}}]}
    return cache


def keep_threads(zcache):
    zcache.put("dm_threads", IG, {"floor": iso(900), "fullTs": time.time(), "newest": iso(1), "convs": [
        {"id": "t1", "updatedTime": iso(0.5), "participantId": "900111", "participantUsername": "sara.codes", "participantName": "Sara"},
        {"id": "t2", "updatedTime": iso(200), "participantId": "900444", "participantUsername": "900444", "participantName": "lina.k"}]})


class People(Here):
    def setUp(self):
        super().setUp()
        reset(self)
        for m in ("store", "zernio", "zcache", "jobs", "summary", "leads", "activity"):
            fresh(m)
        self.people = fresh("people")
        self.cache = seed(self)
        import zcache
        keep_threads(zcache)

    def test_one_row_per_person_with_id_and_posts(self):
        d = self.people.build(fresh=True, cache=self.cache)
        by = {p["username"]: p for p in d["people"]}
        self.assertEqual(set(by), {"sara.codes", "omar_dev", "noura_kw", "lina.k"}, "comments, a gift only, a DM thread only")
        self.assertEqual(d["totals"]["people"], 4)
        self.assertEqual(d["totals"]["withId"], 4, "everyone here carries the Instagram id")
        sara = by["sara.codes"]
        self.assertEqual((sara["id"], sara["name"], sara["comments"], sara["replies"], sara["gifts"]), ("900111", "Sara", 2, 1, 1))
        self.assertEqual(sara["actions"], 4, "3 comments + the DM thread: the gift comment is not counted twice")
        self.assertEqual([(x["id"], x["n"]) for x in sara["posts"]], [("postA", 2), ("postB", 1)], "her posts, the latest first")
        self.assertTrue(sara["repeat"] and sara["follows"] is True and sara["clicked"] and sara["got"], sara)
        self.assertEqual(sara["dm"]["thread"], "t1")
        self.assertEqual(next(e for e in sara["events"] if e["text"] == "python")["gift"], "sent")
        self.assertEqual(d["people"][0]["username"], "sara.codes", "the most active first")
        noura = by["noura_kw"]
        self.assertEqual((noura["id"], noura["follows"], noura["got"], noura["nposts"]), ("900333", None, False, 1), "a follow is never guessed")
        self.assertEqual(noura["posts"][0]["id"], "postZ", "a gift's post older than the comments the dashboard holds")
        lina = by["lina.k"]
        self.assertEqual((lina["id"], lina["actions"], lina["nposts"], bool(lina["dm"])), ("900444", 1, 0, True), "the username Instagram put in the name")
        self.assertTrue(by["sara.codes"]["new"] and not by["omar_dev"]["new"], "new = first seen in the last 7 days")
        # what people watch: the post's own views next to the people known by name
        pa = next(x for x in d["posts"] if x["id"] == "postA")
        self.assertEqual((pa["views"], pa["people"], pa["actions"], pa["line"]), (20709, 2, 3, "Post A first line"))
        self.assertEqual([x["id"] for x in d["posts"]][:2], ["postA", "postB"], "the most seen first")
        self.assertIsNone(next(x for x in d["posts"] if x["id"] == "postZ")["views"], "no number is invented for a post without one")
        self.assertNotIn("message", json.dumps(d), "a DM thread is who and when, never what was written")

    def test_username_first_then_id_is_one_person(self):
        c = seed(self)
        c["comments"] = [cm("c7", "late_id", "", "postA", "first", 5), cm("c8", "late_id", "900777", "postB", "second", 4)]
        c["automations"] = []
        self.fz.automations, self.fz.auto_logs = {}, {}
        d = self.people.build(cache=c)
        rows = [p for p in d["people"] if p["username"] == "late_id"]
        self.assertEqual(len(rows), 1, "met by username first, then with an id: still one row")
        self.assertEqual((rows[0]["id"], rows[0]["comments"], rows[0]["nposts"]), ("900777", 2, 2))

    def test_filters_and_csv(self):
        d = self.people.build(fresh=True, cache=self.cache)
        pick, names = self.people.pick, lambda rows: sorted(p["username"] for p in rows)
        self.assertEqual(names(pick(d, "repeat")), ["sara.codes"])
        self.assertEqual(names(pick(d, "follows")), ["sara.codes"])
        self.assertEqual(names(pick(d, "dm")), ["lina.k", "sara.codes"])
        self.assertEqual(names(pick(d, "gift")), ["noura_kw", "sara.codes"])
        self.assertEqual(names(pick(d, post="postA")), ["omar_dev", "sara.codes"], "who touched one post")
        self.assertEqual(names(pick(d, q="900222")), ["omar_dev"], "search by Instagram id")
        self.assertEqual(names(pick(d, q="وايد")), ["sara.codes"], "search by a word they wrote")
        self.assertEqual(pick(d, sort="new")[0]["username"], "sara.codes")
        text = self.people.csv_text(d["people"], d["posts"])
        self.assertTrue(text.startswith("﻿username,profile,name,instagram_id,"), "a BOM, so Excel reads Arabic")
        self.assertIn("id:900111", text, "a 16-digit id as plain digits would lose its last digits in a spreadsheet")
        self.assertIn("https://www.instagram.com/sara.codes/", text)
        self.assertIn("https://www.instagram.com/reel/AAA/", text)
        self.assertNotIn("\n=", text); self.assertNotIn(",=", text)

    def test_opening_it_reads_nothing_new(self):
        self.people.build(fresh=True, cache=self.cache)          # gift lists are read once
        self.people.stories(self.cache, fresh=True)               # and the Stories' numbers: one request, kept 15 minutes
        self.fz.calls.clear()
        (self.ws / ".bps" / "cache.json").write_text(json.dumps(self.cache), encoding="utf-8")
        self.people.build()
        reads = [c["path"] for c in self.fz.calls if c["method"] == "GET" and c["path"] != "/inbox/mentions"]
        self.assertEqual(reads, [], "opening the list again asks Zernio nothing (mentions are kept 5 minutes)")


class Api(DashboardBase):
    def test_people_list_csv_and_chat(self):
        reset(self)
        self.assertEqual(self.get("/api/zernio")[0], 200)
        cp = self.ws / ".bps" / "cache.json"
        cache = {**json.loads(cp.read_text(encoding="utf-8")), **seed(self)}
        cp.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
        code, body = self.post("/api/people", {"op": "list"})
        self.assertEqual(code, 200, body)
        self.assertEqual(body["totals"]["people"], 3, "sara, omar, noura (no DM threads kept in this workspace)")
        self.assertEqual(self.post("/api/people", {"op": "list"}, token=False)[0], 403)
        r = self.post("/api/people", {"op": "csv", "show": "gift", "post": "postA"})[1]
        self.assertEqual(r["rows"], 1)
        self.assertTrue(r["name"].startswith("people-") and r["name"].endswith(".csv"))
        self.assertEqual(self.post("/api/people", {"op": "nope"})[0], 400)
        # the same from the chat
        out = Path(tempfile.mkdtemp(prefix="bps-csv-")) / "p.csv"
        self.assertEqual(self.bps("people", "--show", "repeat", "--csv", str(out))["rows"], 1)
        self.assertIn("id:900111", out.read_text(encoding="utf-8"))
        got = self.bps("people", "--post", "postA", "--limit", "1")
        self.assertEqual((got["shown"], len(got["people"]), got["people"][0]["id"]), (2, 1, "900111"))
        self.assertIn("only looked", got["note"])
        self.assertEqual(got["posts"][0]["views"], 20709)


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

    def test_people_in_a_real_browser(self):
        """English (desktop, dark) and Arabic (phone, light): Inbox → People lists one row per person with the
        Instagram id, the posts strip filters by post, the filters and the search work, a row opens what they did,
        ⧉ copies the id, and Download CSV asks for the rows on screen. Simple mode keeps the list."""
        reset(self)
        self.assertEqual(self.get("/api/zernio")[0], 200)
        cp = self.ws / ".bps" / "cache.json"
        cache = {**json.loads(cp.read_text(encoding="utf-8")), **seed(self, extra=70)}
        cp.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
        out = Path(os.environ.get("BPS_UI_SHOTS") or tempfile.mkdtemp(prefix="bps-ui-"))
        r = helpers.smoke(self.url, out, _pptr(), _chrome(), "people", timeout=300)
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1] or "{}")
        self.assertNotIn("fatal", rep, rep.get("fatal"))
        self.assertEqual(rep["errors"], [], "\n".join(rep["errors"]))
        self.assertEqual(len(rep["views"]), 2, rep)
        num = lambda s: s.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))
        for v in rep["views"]:
            tag, pp = v["tag"], v["pp"]
            self.assertTrue(v["loaded"] and pp["hidden"], f"{tag}: {pp}")
            self.assertEqual(pp["rows"], 60, f"{tag}: 60 at a time")
            self.assertTrue(pp["more"], tag)
            self.assertIn("73", num(pp["funnel"]), f"{tag}: sara, omar, noura and 70 fans")
            self.assertEqual((pp["first"], pp["firstId"]), ("@sara.codes", "900111"), f"{tag}: the most active first, with the Instagram id")
            self.assertEqual([f for f in ("all", "fans", "quiet", "repeat", "new", "follows", "dm", "gift") if f not in pp["filterKeys"]], [], f"{tag}: {pp['filterKeys']}")
            self.assertEqual(pp["strip"], 3, f"{tag}: the posts with views or known people (A, B and the old gift post): {pp}")
            self.assertGreaterEqual(pp["thumbs"], 2, f"{tag}: the posts a person touched show as pictures")
            self.assertFalse(pp["junk"], f"{tag}: null/undefined on screen")
            self.assertEqual(pp["spill"], 0, f"{tag}: something spills past the screen")
            self.assertEqual(pp["onPostB"], ["@sara.codes"], f"{tag}: a post in the strip lists who touched it")
            self.assertTrue(pp["postNote"] and "1,543" in num(pp["postNote"]).replace("٬", ","), f"{tag}: the post's own views are said: {pp['postNote']}")
            self.assertEqual(pp["cleared"], 60, f"{tag}: the same post again shows everyone")
            self.assertEqual(pp["repeat"], ["@sara.codes"], tag)
            self.assertEqual(pp["byId"], ["@omar_dev"], f"{tag}: search by Instagram id")
            self.assertGreaterEqual(pp["events"], 3, f"{tag}: a row opens what they did: {pp}")
            self.assertTrue(pp["detailInView"], f"{tag}: the opened details fit the screen width")
            self.assertTrue(pp["tip"], f"{tag}: the id has a hover tip")
        v = rep["views"][0]
        self.assertEqual(v["copied"], "900111", "⧉ copies the id")
        self.assertTrue(any(x["body"].get("op") == "csv" and x["body"].get("show") == "repeat" for x in v["sent"]), f"Download CSV asks for the rows on screen: {v['sent']}")
        got = sorted(f.name for f in (out / "downloads").glob("people-*.csv"))
        self.assertTrue(got, "the CSV the test browser downloads lands in the run's own folder, never in the computer's Downloads")
        self.assertTrue(v["simpleTab"], "Simple keeps People")
        self.assertEqual(v["palette"], "people", f"Ctrl+K → people opens it ({v.get('paletteWhy', '')})")
