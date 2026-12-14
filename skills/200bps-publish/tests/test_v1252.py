"""v1.25.2: notes finish by themselves, and a failed post can be marked as handled.

2026-12-14: three notes sat in Background jobs as "working" / "Waiting" long after PIX had finished them. Each had been
answered with a question (`say --to <note> --option …`), the user had answered, and PIX had closed the answer, but the
first note stayed open until someone closed it by hand (the fourth time this happened). The same day: a post that failed
on Instagram on 29 Oct and went live there later still showed as "needs attention", with no way to say "I dealt with it"."""
from __future__ import annotations

import json
import os
import time

from helpers import CAPTION, LI_CAPTION, Workspace
from test_server import DashboardBase
from test_v123 import Here, fresh, iso


class NotesFinishByThemselves(Here):
    def setUp(self):
        super().setUp()
        for f in ("jobs.json", "notes.jsonl", "messages.jsonl", "watch.json", "active.json", "handed.json"):
            (self.ws / ".bps" / f).unlink(missing_ok=True)
        fresh("store")
        self.hitl = fresh("hitl")
        self.jobs = fresh("jobs")

    def note(self, nid):
        return next(n for n in self.hitl.notes(unread_only=False) if n["id"] == nid)

    def job_ids(self):
        return [j["id"] for j in self.jobs.summary()["items"] if j.get("kind") == "claude"]

    def test_a_question_is_the_users_turn_and_the_answer_closes_the_first_note(self):
        h = self.hitl
        a = h.add_note("add today's posts to Stories")
        h.hand([a])
        h.note_status(a["id"], "working", "Looking at today's posts")
        h.notes(mark_read=True)
        self.assertEqual(self.job_ids(), ["n-" + a["id"]])
        q = h.say("Schedule exactly this?", to=a["id"], options=["Yes", "Not now"])
        self.assertEqual(self.note(a["id"])["status"], "asked", "a note answered with a question is the user's turn")
        self.assertEqual(self.job_ids(), [], "waiting for the user's answer is not a running job")
        r = h.reply(q["id"], "Yes")
        self.assertEqual(self.job_ids(), ["n-" + r["id"]], "only the answer is being worked on")
        h.note_status(r["id"], "done", "Done: 6 Stories scheduled")
        first = self.note(a["id"])
        self.assertEqual((first["status"], first["result"], first["closedBy"]), ("done", "Done: 6 Stories scheduled", r["id"]))
        self.assertEqual(self.job_ids(), [], "nothing stays in Background jobs after the work is done")
        row = next(m for m in h.thread() if m["id"] == a["id"])
        self.assertEqual(row["closedBy"], r["id"], "the page needs it to show one notice, not two")

    def test_a_chain_of_questions_closes_all_the_way_up(self):
        h = self.hitl
        a = h.add_note("start a post from this folder")
        q1 = h.say("When should it go out?", to=a["id"], options=["Today 1 PM", "Wed 6 PM"])
        r1 = h.reply(q1["id"], "Today 1 PM")
        q2 = h.say("Add a gift?", to=r1["id"], options=["No gift", "Yes"])
        self.assertEqual((self.note(a["id"])["status"], self.note(r1["id"])["status"]), ("asked", "asked"))
        r2 = h.reply(q2["id"], "No gift")
        h.note_status(r2["id"], "failed", "Couldn't: Zernio refused the video")
        self.assertEqual([self.note(x["id"])["status"] for x in (a, r1, r2)], ["failed", "failed", "failed"],
                         "a follow-up that could not be done means the request was not done")
        self.assertEqual(self.note(a["id"])["result"], "Couldn't: Zernio refused the video")
        self.assertEqual([n["id"] for n in h.notes(unread_only=True)], [r2["id"]], "a note finished with its follow-up is never handed out again")

    def test_a_plain_answer_finishes_the_note(self):
        h = self.hitl
        a = h.add_note("what is the post that needs attention?")
        h.note_status(a["id"], "working", "Finding it")
        h.say("It's the 29 Oct post: LinkedIn published it, Instagram failed.", to=a["id"])
        n = self.note(a["id"])
        self.assertEqual((n["status"], n["result"][:9]), ("done", "It's the "))
        b = h.add_note("another")
        h.note_status(b["id"], "done", "Done: the real result")
        h.say("One more thing about it.", to=b["id"])
        self.assertEqual(self.note(b["id"])["result"], "Done: the real result", "a later remark never rewrites a finished note")
        self.assertEqual(h.say("to a note that is gone", to="nope1234")["to"], "nope1234", "an unknown note is not an error")

    def test_notes_left_open_by_an_older_version_are_put_right(self):
        """What the user's dashboard held on 14 Dec: working notes whose question was answered and closed long ago."""
        h = self.hitl
        now = int(time.time())
        row = lambda i, **k: {"id": i, "ts": now - 900, "text": i, "read": True, **k}
        notes = [row("stuck001", status="working", statusTs=now - 800, step="Looking for the way"),
                 row("answer01", status="done", statusTs=now - 600, result="OK, left as it is",
                     action={"type": "reply", "to": "q0000001", "claudeSaid": "Build it?"}),
                 row("asked002", status="working", statusTs=now - 800, step="Checking"),          # question not answered yet
                 row("busy0003", status="working", statusTs=now - 100, step="Back on it"),        # PIX went back to work after asking
                 row("stop0004", status="working", statusTs=now - 800),
                 row("answer04", status="stopped", statusTs=now - 500, result="Stopped by you.", action={"type": "reply", "to": "q0000004"})]
        msgs = [{"id": "q0000001", "ts": now - 700, "text": "Build it?", "to": "stuck001", "options": ["Yes", "No"], "expect": True, "answered": True},
                {"id": "q0000002", "ts": now - 700, "text": "Which time?", "to": "asked002", "options": [], "expect": True, "answered": False},
                {"id": "q0000003", "ts": now - 700, "text": "Which cover?", "to": "busy0003", "options": [], "expect": True, "answered": False},
                {"id": "q0000004", "ts": now - 700, "text": "Sure?", "to": "stop0004", "options": [], "expect": True, "answered": True},
                {"id": "m0000005", "ts": now - 700, "text": "Just so you know", "to": "busy0003", "options": [], "expect": False}]
        (self.ws / ".bps" / "notes.jsonl").write_text("".join(json.dumps(r) + "\n" for r in notes), encoding="utf-8")
        (self.ws / ".bps" / "messages.jsonl").write_text("".join(json.dumps(r) + "\n" for r in msgs), encoding="utf-8")
        (self.ws / ".bps" / "active.json").write_text(json.dumps({"ts": time.time()}))               # Claude Code is open and busy
        fresh("store"); h = self.hitl = fresh("hitl"); self.jobs = fresh("jobs")
        self.assertEqual(self.job_ids(), ["n-busy0003"], "the meter itself puts them right: only real work is listed")
        st = {n["id"]: n["status"] for n in h.notes(unread_only=False)}
        self.assertEqual((st["stuck001"], st["asked002"], st["busy0003"], st["stop0004"]), ("done", "asked", "working", "stopped"))
        self.assertEqual(self.note("stuck001")["result"], "OK, left as it is")
        self.assertEqual(h.heal(), 0, "nothing left to put right the second time")

    def test_stop_still_works_on_an_asked_note(self):
        h = self.hitl
        a = h.add_note("recycle my best post")
        h.say("Which rhythm?", to=a["id"], expect=True)
        self.assertEqual(h.cancel_note(a["id"])["status"], "stopped")
        self.assertEqual(h.heal(), 0, "a stopped note stays stopped")
        self.assertEqual(self.note(a["id"])["status"], "stopped")


class HandledPosts(Here):
    def setUp(self):
        super().setUp()
        (self.ws / ".bps" / "handled.json").unlink(missing_ok=True)
        (self.ws / ".bps" / "plans").mkdir(exist_ok=True)
        for m in ("store", "plan", "hitl", "inbox", "trial"):
            fresh(m)
        self.handled = fresh("handled")
        self.today = fresh("today")

    def test_a_handled_failure_is_no_longer_a_to_do(self):
        post = lambda pid, st: {"id": pid, "status": st, "scheduledFor": iso(48), "createdAt": iso(48), "caption": "Broke\nmore", "kind": "reel",
                                "platforms": [{"platform": "instagram", "status": "failed"}, {"platform": "linkedin", "status": "published"}]}
        zp = [post("p1", "partial"), post("p2", "failed"), post("ok", "published")]
        cache = {"zposts": zp, "comments": [], "autoLog": {}, "giftLog": {}}
        failed = lambda: [p["id"] for n in self.today.build(cache=cache)["needs"] if n["kind"] == "failed" for p in n["posts"]]
        self.assertEqual(failed(), ["p1", "p2"])
        self.assertEqual(self.handled.mark("p1")["handled"], True)
        self.assertEqual(failed(), ["p2"], "Today leaves out a failure the user marked as handled")
        out = self.handled.annotate(zp)
        self.assertEqual([p.get("handled") for p in out], [True, None, None])
        self.assertNotIn("handled", zp[0], "the kept answer from Zernio is never changed")
        self.assertEqual(zp[0]["status"], "partial", "only a mark: the post's real status stays")
        self.assertEqual(self.handled.listing(zp)[0]["failed"], ["instagram"])
        self.assertEqual(self.handled.mark("p1", False)["count"], 0)
        self.assertEqual(failed(), ["p1", "p2"], "undo puts it back")
        with self.assertRaises(ValueError):
            self.handled.mark("local:draft-1")


class HandledInTheDashboard(DashboardBase):
    def test_mark_from_the_page_and_from_chat(self):
        d = self.post_folder("h1", CAPTION, LI_CAPTION)
        self.bps("analyze", str(d), "--platforms", "instagram,linkedin")
        self.bps("schedule", "2030-02-01T19:00:00+03:00")
        self.bps("ready")
        self.bps("publish", "--confirm")
        pid = self.plan()["result"]["postId"]
        post = self.fz.posts[pid]
        post["status"] = "partial"
        for t in post["platforms"]:
            t["status"] = "published" if t["platform"] == "linkedin" else "failed"
        before = json.dumps(self.fz.posts[pid], sort_keys=True, default=str)
        self.bps("sync")                                                 # the dashboard now holds the post as Zernio has it
        def row():
            return next(p for p in json.loads(self.get("/api/zernio")[1])["zposts"] if p["id"] == pid)
        r = row()
        self.assertEqual((r["status"], r.get("handled")), ("partial", None))
        code, out = self.post("/api/zpost", {"op": "handled", "postId": pid})
        self.assertEqual((code, out.get("handled")), (200, True), out)
        r = row()
        self.assertEqual((r["status"], r.get("handled")), ("partial", True), "the page gets the mark with the post's real status")
        self.assertEqual(self.bps("handled")["handled"][0]["postId"], pid)
        self.assertEqual(self.post("/api/zpost", {"op": "handled", "postId": pid}, token=False)[0], 403, "like every change: only from the page itself")
        self.bps("handled", "--post", pid, "--undo")
        self.assertIsNone(row().get("handled"))
        self.assertEqual(json.dumps(self.fz.posts[pid], sort_keys=True, default=str), before, "nothing changes in Zernio")
        self.assertEqual(self.fz.sent("PUT", f"/posts/{pid}") + self.fz.sent("DELETE", f"/posts/{pid}"), [], "no edit or delete is sent for a handled mark")
