"""v1.25.0: Today (what needs you now and the next 7 days), Simple / Pro, Inbox → Leads (everyone who asked for a
gift, with a CSV) and point-and-fix (a note to PIX that carries the element the user pointed at)."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import tempfile
import time
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

import helpers
from helpers import CAPTION, HERE, IG
from test_server import DashboardBase
from test_v123 import Here, fresh, iso


def ahead(hours: float) -> str:
    return (datetime.now(timezone.utc) + timedelta(hours=hours)).strftime("%Y-%m-%dT%H:%M:%S.000Z")


def lg(i, user, status="sent", clicks=0, follower=None, text="Python", hours=1.0, uid=None):
    return {"id": f"lg{i}", "commentId": f"cm{i}", "commenterId": uid or f"u{i}", "commenterName": user, "commenterUsername": user,
            "commentText": text, "status": status, "clickCount": clicks, "commenterIsFollower": follower, "createdAt": iso(hours)}


def automation(aid, name, post, gate=False, triggered=0):
    return {"id": aid, "name": name, "keywords": ["python"], "isActive": True, "followGate": gate, "platformPostId": post,
            "postId": "z" + post, "stats": {"triggered": triggered}}


def seed_leads(fz):
    """Gift A: 450 people (3 pages of 200), u1 commented twice. Gift B (follow first): u1 again (passed the gate,
    opened the link), noura_kw asked to follow first, one failed whose comment starts like a formula."""
    fz.automations = {"autoA": automation("autoA", "Python course → form", "postA", triggered=451),
                      "autoB": automation("autoB", "Skill → GitHub", "postB", gate=True, triggered=3)}
    rows = [lg(i, f"user{i:03d}", hours=1 + i / 100) for i in range(450)]
    rows.insert(5, lg(9999, "user001", text="بايثون", hours=0.5, uid="u1"))
    fz.auto_logs = {"autoA": rows,
                    "autoB": [lg(1, "user001", clicks=2, text="skill", hours=0.2), lg(900, "noura_kw", status="gated", text="سكل"),
                              lg(901, "eve", status="failed", text="=HYPERLINK(\"x\")")]}


def reset(t):
    shutil.rmtree(t.ws / ".bps" / "zcache", ignore_errors=True)
    for f in ("cache.json", "cache.dirty", "inbox.json", "follow_cache.json", "jobs.json"):
        (t.ws / ".bps" / f).unlink(missing_ok=True)
    t.fz.calls.clear()


class Leads(Here):
    def setUp(self):
        super().setUp()
        reset(self)
        seed_leads(self.fz)
        for m in ("store", "zernio", "zcache", "jobs", "summary"):
            fresh(m)
        self.leads = fresh("leads")

    def log_reads(self):
        got = [(c["path"].split("/")[2], c.get("query", {}).get("skip", ["0"])[0] if isinstance(c.get("query"), dict) else "")
               for c in self.fz.calls if c["method"] == "GET" and c["path"].endswith("/logs")]
        self.fz.calls.clear()
        return got

    def test_every_page_one_row_per_person(self):
        d = self.leads.build(fresh=True)
        self.assertEqual(d["totals"], {"people": 452, "got": 450, "clicked": 1, "follows": 1, "waiting": 2})
        self.assertFalse(d["partial"])
        reads = [c for c in self.fz.calls if c["method"] == "GET" and c["path"].endswith("/logs")]
        self.assertEqual(len([c for c in reads if "autoA" in c["path"]]), 3, "450 log rows are 3 pages of 200")
        u1 = next(p for p in d["people"] if p["username"] == "user001")
        self.assertEqual((u1["count"], u1["follows"], u1["clicked"], u1["status"]), (3, True, True, "sent"), "one row per person, every gift")
        self.assertEqual({g["word"] for g in u1["gifts"]}, {"Python", "بايثون", "skill"})
        noura = next(p for p in d["people"] if p["username"] == "noura_kw")
        self.assertEqual((noura["status"], noura["got"], noura["follows"]), ("gated", False, None), "follow unknown is never a guess")
        self.assertEqual(d["people"][0]["username"], "user001", "newest first")
        # the lists didn't change: nothing is read again; a new comment on gift A: only gift A is read again
        self.fz.calls.clear()
        self.leads.build()
        self.assertEqual([c for c in self.fz.calls if c["path"].endswith("/logs")], [])
        self.fz.automations["autoA"]["stats"] = {"triggered": 452}
        self.leads.build(fresh=True)
        self.assertEqual({c["path"].split("/")[2] for c in self.fz.calls if c["path"].endswith("/logs")}, {"autoA"})

    def test_filters_and_csv(self):
        d = self.leads.build(fresh=True)
        pick = self.leads.pick
        self.assertEqual([p["username"] for p in pick(d, "clicked")], ["user001"])
        self.assertEqual([p["username"] for p in pick(d, "follows")], ["user001"])
        self.assertEqual(sorted(p["username"] for p in pick(d, "waiting")), ["eve", "noura_kw"])
        self.assertEqual([p["username"] for p in pick(d, q="سكل")], ["noura_kw"], "search finds the word they commented")
        self.assertEqual(len(pick(d, gift="autoB")), 3)
        text = self.leads.csv_text(pick(d, "waiting") + pick(d, "clicked"))
        self.assertTrue(text.startswith("﻿username,profile,"), "a BOM, so Excel reads Arabic")
        self.assertIn("'=HYPERLINK", text, "a comment that looks like a formula can't run in a spreadsheet")
        self.assertIn("https://www.instagram.com/user001/", text)
        self.assertIn("سكل", text)

    def test_gift_sent_from_the_inbox(self):
        (self.ws / ".bps" / "inbox.json").write_text(json.dumps({"handled": {"cmM": {"how": "gift", "ts": int(time.time())}}}))
        (self.ws / ".bps" / "cache.json").write_text(json.dumps({"comments": [{"id": "cmM", "postId": "p9", "author": "sara.codes", "authorId": "u777", "text": "link please"}],
                                                                  "automations": [], "zposts": []}))
        self.fz.automations = {}
        d = self.leads.build()
        self.assertEqual([(p["username"], p["status"], p["got"]) for p in d["people"]], [("sara.codes", "manual", True)])


class TodayList(Here):
    def setUp(self):
        super().setUp()
        reset(self)
        (self.ws / ".bps" / "plans").mkdir(exist_ok=True)
        for f in (self.ws / ".bps" / "plans").glob("*.json"):
            f.unlink()
        for m in ("store", "plan", "hitl", "inbox", "trial"):
            fresh(m)
        self.today = fresh("today")

    def test_needs_and_next_seven_days(self):
        post = lambda pid, st, at, cap: {"id": pid, "status": st, "scheduledFor": at, "createdAt": at, "caption": cap, "kind": "post",
                                         "platforms": [{"platform": "instagram", "status": "failed" if st == "failed" else "pending"}]}
        (self.ws / ".bps" / "cache.json").write_text(json.dumps({
            "zposts": [post("f1", "failed", iso(48), "Broke two days ago"), post("f0", "failed", iso(24 * 20), "Old failure"),
                       post("s1", "scheduled", ahead(26), "Tomorrow's post\nmore"), post("x1", "published", iso(24 * 3), "Done")],
            "comments": [{"id": "c1", "postId": "p", "author": "a", "text": "hi"}, {"id": "c2", "postId": "p", "author": "b", "text": "hey"}],
            "autoLog": {"c2": {"how": "auto-sent"}}, "giftLog": {}}), encoding="utf-8")
        (self.ws / ".bps" / "plans" / "local1.json").write_text(json.dumps({"id": "local1", "captions": {"instagram": "Only here"}, "status": "draft",
                                                                            "platforms": ["instagram"], "schedule": {"at": ahead(50)}, "media": []}))
        d = self.today.build()
        kinds = {n["kind"]: n for n in d["needs"]}
        self.assertEqual(list(kinds), ["failed", "draft", "comments"], "most urgent first")
        self.assertEqual([p["id"] for p in kinds["failed"]["posts"]], ["f1"], "a failure from 20 days ago is history, not a to-do")
        self.assertEqual((kinds["draft"]["count"], kinds["draft"]["posts"][0]["missed"]), (1, False))
        self.assertEqual(kinds["comments"]["count"], 1, "the one the automation answered isn't waiting")
        self.assertEqual(len(d["upcoming"]), 7)
        with_posts = [x["day"] for x in d["upcoming"] if x["posts"]]
        self.assertEqual(len(with_posts), 2, d["upcoming"])
        self.assertEqual(len(d["gaps"]), 5)
        self.assertEqual(d["count"], 3)


class Mode(Here):
    def setUp(self):
        super().setUp()
        fresh("store")
        self.um = fresh("uimode")
        self.cfg = self.ws / ".bps" / "config.json"
        self.saved = self.cfg.read_text()
        self.plans = self.ws / ".bps" / "plans"
        self.moved = Path(tempfile.mkdtemp(prefix="bps-plans-"))
        if self.plans.is_dir():
            shutil.move(str(self.plans), str(self.moved / "plans"))
        log = self.ws / ".bps" / "log.jsonl"
        self.log = log.read_text() if log.exists() else None
        log.unlink(missing_ok=True)

    def tearDown(self):
        self.cfg.write_text(self.saved)
        shutil.rmtree(self.plans, ignore_errors=True)
        if (self.moved / "plans").is_dir():
            shutil.move(str(self.moved / "plans"), str(self.plans))
        if self.log is not None:
            (self.ws / ".bps" / "log.jsonl").write_text(self.log)
        super().tearDown()

    def drop_mode(self):
        c = json.loads(self.cfg.read_text())
        c.pop("ui", None)
        self.cfg.write_text(json.dumps(c))

    def test_new_workspace_starts_simple_and_remembers(self):
        self.drop_mode()
        self.assertEqual(self.um.get(), "simple")
        self.assertEqual(json.loads(self.cfg.read_text())["ui"], {"mode": "simple"}, "kept, so a first post doesn't flip it")
        self.plans.mkdir(exist_ok=True)
        (self.plans / "p.json").write_text(json.dumps({"id": "p"}))
        self.assertEqual(self.um.get(), "simple")
        self.assertEqual(self.um.set_mode("pro"), "pro")
        self.assertEqual(self.um.get(), "pro")
        with self.assertRaises(ValueError):
            self.um.set_mode("expert")

    def test_someone_with_posts_keeps_every_tool(self):
        self.drop_mode()
        self.plans.mkdir(exist_ok=True)
        (self.plans / "p.json").write_text(json.dumps({"id": "p"}))
        self.assertEqual(self.um.get(), "pro")

    def test_no_config_yet_is_never_created(self):
        self.cfg.unlink()
        self.assertEqual(self.um.get(), "simple")
        self.assertFalse(self.cfg.exists(), "init writes the config with its defaults; the mode must not get there first")


class Api(DashboardBase):
    def test_mode_point_note_and_leads(self):
        code, body = self.post("/api/uimode", {"mode": "simple"})
        self.assertEqual(code, 200, body)
        self.assertEqual(json.loads(self.get("/api/state?visit=1")[1])["config"]["uiMode"], "simple")
        self.assertEqual(self.post("/api/uimode", {"mode": "max"})[0], 400)
        self.assertEqual(self.post("/api/uimode", {"mode": "pro"})[0], 200)
        self.assertEqual(self.post("/api/uimode", {"mode": "pro"}, token=False)[0], 403)
        # point and fix: only known keys, only short text
        code, body = self.post("/api/note", {"text": "🎯 [Posts] make it clearer", "target": {"label": "Posts", "selector": "#a > b", "view": "today",
                                                                                           "html": "<b>" + "x" * 5000, "evil": "drop me", "help": "tabPosts"}})
        self.assertEqual(code, 200, body)
        n = body["note"]
        self.assertEqual(n["action"]["type"], "point")
        tg = n["action"]["target"]
        self.assertNotIn("evil", tg)
        self.assertEqual((tg["label"], tg["selector"], tg["help"], len(tg["html"])), ("Posts", "#a > b", "tabPosts", 600))
        # 2.0: the line says what it landed on (kind, id, one line about it); still only known keys, only short text
        n3 = self.post("/api/note", {"text": "🎯 [Post: hello] why this hour?", "target": {"label": "hello", "kind": "post", "id": "zp9", "post": "zp9", "thing": "hello",
                                                                                         "about": "scheduled · " + "y" * 900, "comment": "", "run": "rm -rf"}})[1]["note"]
        t3 = n3["action"]["target"]
        self.assertEqual((t3["kind"], t3["id"], t3["post"], len(t3["about"])), ("post", "zp9", "zp9", 400))
        self.assertNotIn("run", t3); self.assertNotIn("comment", t3)
        n2 = self.post("/api/note", {"text": "plain", "target": {"view": "today"}})[1]["note"]
        self.assertNotIn("action", n2, "no label and no selector: a plain note")
        self.bps("notes", "--mark-read")
        # leads
        reset(self)
        seed_leads(self.fz)
        self.assertEqual(self.get("/api/zernio")[0], 200)
        code, body = self.post("/api/leads", {"op": "list"})
        self.assertEqual(code, 200, body)
        self.assertEqual(body["totals"]["people"], 452)
        r = self.post("/api/leads", {"op": "csv", "show": "waiting"})[1]
        self.assertEqual(r["rows"], 2)
        self.assertTrue(r["name"].startswith("leads-") and r["name"].endswith(".csv"))
        # the same from the chat
        out = Path(tempfile.mkdtemp(prefix="bps-csv-")) / "l.csv"
        self.assertEqual(self.bps("leads", "--show", "clicked", "--csv", str(out))["rows"], 1)
        self.assertIn("user001", out.read_text(encoding="utf-8"))
        self.assertEqual(self.bps("leads", "--limit", "2")["shown"], 452)
        self.assertEqual(self.bps("mode", "simple")["mode"], "simple")
        self.assertEqual(self.bps("mode")["mode"], "simple")
        self.assertEqual(self.bps("mode", "pro")["mode"], "pro")
        t = self.bps("today", "--quick")
        self.assertEqual(len(t["upcoming"]), 7)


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

    def test_today_mode_leads_point(self):
        """In a real browser, English (desktop, dark) and Arabic (phone, light): Today opens first even when an old
        tab was stored, lists what needs you (a failed post, a post with a time only on this computer) and 7 days;
        keys 1-6; Simple hides the advanced tools and stays after a reload, Pro brings them back; Inbox → Leads lists
        people with filters, search and a CSV; Point at something and a drag from PIX open the note box by the thing
        pointed at, and the note reaches PIX with that thing."""
        reset(self)
        seed_leads(self.fz)
        self.assertEqual(self.get("/api/zernio")[0], 200)
        cp = self.ws / ".bps" / "cache.json"
        cache = json.loads(cp.read_text(encoding="utf-8"))
        mk = lambda pid, st, at, cap: {"id": pid, "status": st, "caption": cap, "thumbs": [], "video": None, "kind": "post", "count": 1,
                                       "scheduledFor": at, "createdAt": at, "updatedAt": at, "media": 1, "items": [],
                                       "platforms": [{"platform": "instagram", "status": "failed" if st == "failed" else "pending", "url": None,
                                                      "publishedAt": None, "error": "Media failed" if st == "failed" else None, "account": "test.account", "accountId": IG}]}
        cache["zposts"] = [mk("zfail1", "failed", iso(30), "A post that failed"), mk("zsched1", "scheduled", ahead(28), "Tomorrow's carousel")] + cache.get("zposts", [])
        cp.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
        d = self.post_folder("today-local", CAPTION)
        self.bps("analyze", str(d), "--platforms", "instagram")
        self.bps("schedule", (datetime.now(timezone.utc) + timedelta(days=3)).strftime("%Y-%m-%dT10:00:00Z"))
        out = Path(os.environ.get("BPS_UI_SHOTS") or tempfile.mkdtemp(prefix="bps-ui-"))
        r = helpers.smoke(self.url, out, _pptr(), _chrome(), "v125", timeout=420)
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1] or "{}")
        self.assertNotIn("fatal", rep, rep.get("fatal"))
        self.assertEqual(rep["errors"], [], "\n".join(rep["errors"]))
        self.assertEqual(len(rep["views"]), 2, rep)
        num = lambda s: s.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))
        for v in rep["views"]:
            tag, td, ld, pk = v["tag"], v["today"], v["ld"], v["pk"]
            self.assertEqual((td["view"], td["firstTab"], td["days"], td["quick"]), ("today", "today", 7, 12), f"{tag}: Pro: 7 days, every tool (5 more since 2026-12-12: People, weekly report, why it worked, hooks, series): {td}")
            self.assertIn("failed", td["needs"], tag); self.assertIn("draft", td["needs"], tag)
            self.assertIn("gaps", td["needs"], f"{tag}: Pro says when the week has free days")
            self.assertGreaterEqual(td["nums"], 4, f"{tag}: Pro shows your numbers")
            self.assertFalse(td["free"] or td["hint"], tag)
            self.assertGreaterEqual(td["posts"], 2, tag)
            self.assertFalse(td["junk"] or ld["junk"], f"{tag}: null/undefined on screen")
            self.assertEqual((td["spill"], ld["spill"]), (0, 0), f"{tag}: something spills past the screen")
            self.assertEqual(v["key3"], "posts", f"{tag}: keys are 1-6 now")
            self.assertTrue(v["ldLoaded"] and ld["hidden"], f"{tag}: {ld}")
            self.assertEqual(ld["rows"], 80, f"{tag}: 80 at a time")
            self.assertTrue(ld["more"], tag)
            self.assertIn("452", num(ld["funnel"]), tag)
            self.assertEqual(ld["first"], "@user001", f"{tag}: newest first")
            self.assertEqual(ld["clicked"], 1, tag)
            self.assertEqual(ld["search"], ["@noura_kw"], tag)
            self.assertFalse(ld["html"], tag)
            self.assertTrue(pk["box"]["open"], f"{tag}: {pk}")
            self.assertEqual(pk["box"]["stillToday"], "today", f"{tag}: pointing at a tab didn't switch to it")
            self.assertTrue(any(w in pk["box"]["label"] for w in ("Plan", "الخطة")), f"{tag}: {pk}")
            self.assertTrue(pk["chip"], f"{tag}: the label follows the pointer")
            self.assertFalse(pk["boxSpill"], f"{tag}: the note box stays on screen")
        for v in rep["views"]:                                      # the header: big once a day, then a slim strip
            tag, hd = v["tag"], v["hero"]
            self.assertEqual((hd["first"]["folded"], hd["first"]["btn"]), (False, "true"), f"{tag}: big on the first visit today: {hd}")
            self.assertEqual({k: st["cut"] for k, st in hd.items() if isinstance(st, dict) and st.get("cut")}, {}, f"{tag}: a pill in the header is cut in half")
            self.assertTrue(hd["afterTab"]["folded"] and hd["afterTab"]["mini"], f"{tag}: a tab change folds it: {hd}")
            self.assertLessEqual(hd["afterTab"]["h"], 56, f"{tag}: the strip is slim: {hd}")
            self.assertGreater(hd["first"]["h"], 2 * hd["afterTab"]["h"], tag)
            self.assertEqual(hd["first"]["note"], "", f"{tag}: the strip's line shows only in the strip")
            self.assertTrue(any(w in hd["afterTab"]["note"] for w in ("need you", "تحتاجك", "يحتاجك")), f"{tag}: the strip says what needs you: {hd}")
            self.assertEqual(hd["noteGoes"], "today", f"{tag}: the strip's line opens Today")
        phone = rep["views"][1]["hero"]["first"]
        self.assertEqual((phone["listen"], phone["dot"]), (False, True), "phone: the listening light is the dot on the logo")
        self.assertLess(phone["top"], 70, "phone: the top bar is one row")
        hd = rep["views"][0]["hero"]
        self.assertTrue(hd["reload"]["folded"], "later the same day it starts as the strip")
        self.assertEqual((hd["opened"]["folded"], hd["keptOpen"]["folded"], hd["foldedAgain"]["folded"]), (False, False, True), hd)
        v = rep["views"][0]
        self.assertEqual(v["simpleMore"], {"net": False, "audience": False, "ver": False}, "Simple hides the network tabs, Audience and the build number")
        ts = v["todaySimple"]                                          # 2026-12-09: "I don't see any differences between Simple and Pro on Today"
        self.assertEqual((ts["quick"], ts["nums"], ts["hint"]), (3, 0, True), f"Simple Today: 3 big starts, no numbers, a hint about Pro: {ts}")
        self.assertEqual((ts["days"], ts["free"]), (2, 5), f"Simple Today: only the days with posts, the free days in one row: {ts}")
        self.assertNotIn("gaps", ts["needs"]); self.assertIn("failed", ts["needs"])
        self.assertEqual(ts["spill"], 0)
        self.assertTrue(v["pro"]["trials"] and v["pro"]["ixTab"], v["pro"])
        self.assertEqual((v["simple"]["mode"], v["simple"]["trials"], v["simple"]["ixTab"], v["simple"]["ldTab"]), ("simple", False, False, True), v["simple"])
        self.assertEqual((v["simpleAfterReload"]["mode"], v["simpleAfterReload"]["trials"]), ("simple", False), "Simple stays after a reload")
        self.assertTrue(v["proAgain"]["trials"] and v["proAgain"]["ixTab"], v["proAgain"])
        self.assertTrue(v["pk"]["closed"] and v["pk"]["line"] and v["pk"]["esc"], v["pk"])
        self.assertTrue(v["pk"]["from"] and max(v["pk"]["from"]) <= 3, f"the PIX line leaves PIX itself, not a corner of the window: off by {v['pk'].get('from')} px")
        self.assertTrue(v["pk"]["drag"]["open"] and "Growth" in v["pk"]["drag"]["label"] and not v["pk"]["drag"]["chat"], v["pk"]["drag"])
        notes = [x for x in v["sent"] if x["path"] == "note"]
        self.assertEqual(len(notes), 1, v["sent"])
        tg = notes[0]["body"]["target"]
        self.assertIn("Plan", tg["label"]); self.assertTrue(tg["selector"]); self.assertEqual(tg["view"], "today")
        self.assertIn("Make the Plan tab clearer", notes[0]["body"]["text"])
        self.assertTrue(any(x["path"] == "leads" and x["body"].get("op") == "csv" for x in v["sent"]), "Download CSV asks for the rows")
        self.assertTrue(list((out / "downloads").glob("leads-*.csv")),
                        "the CSV the test browser downloads lands in the run's own folder, never in the computer's Downloads")
        rows = [json.loads(x) for x in (self.ws / ".bps" / "notes.jsonl").read_text(encoding="utf-8").splitlines() if x.strip()]
        self.assertEqual(rows[-1]["action"]["type"], "point")
        self.assertEqual(json.loads(self.get("/api/state?visit=1")[1])["config"]["uiMode"], "pro")
