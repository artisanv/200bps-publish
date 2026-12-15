"""Dashboard in a real browser (optional: needs Node, puppeteer-core and Chrome/Chromium).
Set BPS_PUPPETEER to the puppeteer-core folder if it isn't found automatically."""
from __future__ import annotations

import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

import helpers
from helpers import CAPTION, HERE, IG, LI
from test_server import DashboardBase


def _pptr() -> str | None:
    for p in (os.environ.get("BPS_PUPPETEER", ""), str(Path.home() / ".local/share/200bps-create/node_modules/puppeteer-core"),
              str(HERE.parent / "node_modules/puppeteer-core")):
        if p and Path(p, "package.json").exists():
            return p
    try:
        r = subprocess.run(["node", "-e", "console.log(require.resolve('puppeteer-core'))"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=10)
        if r.returncode == 0:
            return str(Path(r.stdout.strip()).parents[1])
    except Exception:
        pass
    return None


def _chrome() -> str | None:
    for c in (os.environ.get("CHROME", ""), os.environ.get("BPS_BROWSER", ""),
              "google-chrome-stable", "google-chrome", "chromium", "chromium-browser", "chrome", "microsoft-edge", "msedge",
              "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
              "/Applications/Chromium.app/Contents/MacOS/Chromium",
              "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
              r"C:\Program Files\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"):
        if c and (shutil.which(c) or Path(c).exists()):
            return shutil.which(c) or c
    return None


@unittest.skipIf(os.environ.get("BPS_SKIP_UI"), "browser check skipped (--quick)")
@unittest.skipUnless(shutil.which("node") and _pptr() and _chrome(), "browser check needs Node + puppeteer-core + Chrome")
class Browser(DashboardBase):
    def test_every_tab_no_errors(self):
        d = self.post_folder("ui", CAPTION)
        self.bps("analyze", str(d), "--platforms", "instagram,linkedin")
        self.bps("say", "--text", "رسالة تجربة من PIX")
        for i in range(25):
            self.bps("say", "--text", f"message {i} " + "طويلة " * 20)
        out = Path(os.environ.get("BPS_UI_SHOTS") or tempfile.mkdtemp(prefix="bps-ui-"))
        r = helpers.smoke(self.url, out, _pptr(), _chrome(), timeout=300)
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1])
        self.assertNotIn("fatal", rep, rep.get("fatal"))
        self.assertGreaterEqual(len(rep["tabs"]), 4, rep)
        self.assertEqual(rep["errors"], [], "\n".join(rep["errors"]))
        self.assertEqual(rep["overflow"], [], "\n".join(rep["overflow"]))
        self.assertIsNotNone(rep["chat"])
        self.assertLess(rep["chat"], 4, "PIX chat didn't open on the newest message")

    def seed_replies(self) -> str:
        """Put comments in the dashboard's cache as a refresh would: a top-level comment, replies inside
        its thread (one without a name, one in Arabic, one handled), one from an older cache without
        parentId / replyTo, and 45 more so the list is longer than the 40 cards drawn at a time (51 in
        all, 50 waiting). Returns the long comment one reply answers (HTML in it must show as text)."""
        self.assertEqual(self.get("/api/zernio")[0], 200)          # a real refresh (fake Zernio); then add comments to its cache
        cp = self.ws / ".bps" / "cache.json"
        cache = json.loads(cp.read_text(encoding="utf-8"))
        post, other = "post_0000000000000000001", "post_0000000000000000002"
        long_parent = ('<img src=x onerror="window.__bpsInjected=1"> <i>hi</i> ' + "a long first comment that goes on and on " * 3)[:140]

        def c(cid, author, text, parent=None, reply_to=None, pid=post, new_keys=True):
            x = {"id": cid, "postId": pid, "accountId": IG, "platform": "instagram", "author": author, "authorId": None, "text": text,
                 "createdAt": "2026-01-05T10:00:00.000Z", "url": None, "hidden": False, "likes": 0, "liked": False,
                 "can": {"reply": True, "delete": True, "hide": True}}
            return {**x, "parentId": parent, "replyTo": reply_to} if new_keys else x

        cache["comments"] = [
            c("c_top", "sara.codes", "Love this! publish"),
            c("c_reply", "sara.codes", "Got it, thank you!", "c_top", {"author": "test.account", "text": "Thanks Sara! The link is in your DMs."}),
            c("c_noname", None, "Same question here", "c_top", {"author": None, "text": long_parent}),
            *[c(f"c_fill{i:02d}", f"user{i:02d}", f"One more comment {i:02d}", pid=other) for i in range(45)],
            c("c_ar", "noura_kw", "مشكور، وصلني الرابط", "c_top", {"author": "test.account", "text": "حياج الله! الرابط وصلج بالخاص، شيّكي على الرسائل"}),
            c("c_done", "omar.dev", "Thanks again", "c_old", {"author": "sara.codes", "text": "Does it work with video too?"}, pid=other),
            c("c_old", "old.cache", "A comment from an older cache", pid=other, new_keys=False),
        ]
        cache["commentPosts"] = {post: {"permalink": None, "caption": "A busy post", "thumb": None, "count": 2000, "more": True},
                                 other: {"permalink": None, "caption": "A quiet post", "thumb": None}}
        cache["_ts"] = time.time() + 3600                          # stays fresh: the page must not refresh it away
        cp.write_text(json.dumps(cache), encoding="utf-8")
        self.assertEqual(self.post("/api/inbox", {"op": "ignore", "ids": ["c_done"]})[0], 200)                      # mark handled
        self.assertEqual(self.post("/api/inbox", {"op": "label", "commentId": "c_reply", "name": "Question", "on": True})[0], 200)
        return long_parent

    def test_inbox_reply_items(self):
        """A reply written inside a thread is an Inbox item of its own: its card says "Reply to @name"
        with the comment it answers (English and Arabic, desktop and phone), a reply without a name
        reads "Someone", a post with more comments than are read says so once, quoted text never runs
        as HTML, and labels / mark handled / the reply box work on it. A comment from an older cache
        (no parentId / replyTo) still shows as before. A list longer than 40 says "Showing 40 of N" and
        "Show … more" reaches every item (a new filter starts again at 40). "Ask PIX to draft replies"
        sends what a reply answers."""
        long_parent = self.seed_replies()
        # Inbox → Messages (v1.23.0): two DM threads in the fake Zernio; one message tries to run as HTML
        from datetime import datetime, timedelta, timezone
        ago = lambda h: (datetime.now(timezone.utc) - timedelta(hours=h)).strftime("%Y-%m-%dT%H:%M:%S.000Z")
        msg = lambda tid, d, text, h: {"id": f"{tid}-{h}", "conversationId": tid, "direction": d, "message": text, "createdAt": ago(h), "attachments": []}
        self.fz.convs = [
            {"id": "dm-1", "platform": "instagram", "accountId": IG, "participantId": "p1", "participantName": "Sara Codes", "participantUsername": "sara.codes",
             "lastMessage": "<img src=x onerror=window.__bpsInjected=1> وين الرابط؟", "updatedTime": ago(1), "unreadCount": 2},
            {"id": "dm-2", "platform": "instagram", "accountId": IG, "participantId": "p2", "participantName": "omar_dev", "lastMessage": "thanks", "updatedTime": ago(30), "unreadCount": 0}]
        self.fz.dms = {"dm-1": [msg("dm-1", "outgoing", "هلا!", 3), msg("dm-1", "incoming", "<img src=x onerror=window.__bpsInjected=1> وين الرابط؟", 1)],
                       "dm-2": [msg("dm-2", "incoming", "thanks", 30)]}
        out = Path(os.environ.get("BPS_UI_SHOTS") or tempfile.mkdtemp(prefix="bps-ui-"))
        r = helpers.smoke(self.url, out, _pptr(), _chrome(), "replies", timeout=300)
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1])
        self.assertNotIn("fatal", rep, rep.get("fatal"))
        self.assertEqual(rep["errors"], [], "\n".join(rep["errors"]))
        self.assertEqual(len(rep["views"]), 4, rep)
        for v in rep["views"]:                                          # Inbox → Messages
            dm, tag = v["dm"], v["tag"]
            self.assertEqual(dm["threads"][:2], ["Sara Codes", "omar_dev"], f"{tag}: the DM threads, newest first")
            self.assertTrue(dm["commentsHidden"] and dm["back"], f"{tag}: the Comments | Messages switch")
            self.assertEqual([m[0] for m in dm["msgs"]][:2], [True, False], f"{tag}: a thread reads oldest first, mine on one side")
            self.assertIn("وين الرابط؟", dm["msgs"][1][1], tag)
            self.assertTrue(dm["box"] and "open" in dm["win"], f"{tag}: inside 24 hours there is a reply box")
            self.assertFalse(dm["html"], f"{tag}: a message ran as HTML")
            self.assertFalse(dm["junk"], f"{tag}: Messages shows null/undefined")
            self.assertEqual(dm["spill"], 0, f"{tag}: Messages spills past the screen")
            self.assertNotIn("read", dm["ops"], f"{tag}: opening a thread marked it as read")
        first = rep["views"][0]["dm"]
        self.assertEqual(first["badge"], "1", "the unread count on the Messages switch")
        self.assertTrue(first["seen"], "an unread thread offers Mark as read")
        self.assertEqual((first["sent"] or {}).get("text"), "On its way 👇")
        self.assertEqual(first["after"], "On its way 👇", "the sent reply shows in the chat")
        self.assertEqual([c["body"]["message"] for c in self.fz.sent("POST", "/inbox/conversations/dm-1/messages")], ["On its way 👇"])
        self.assertEqual(self.fz.sent("POST", "/inbox/conversations/dm-1/read"), [], "reading in the dashboard sent a Seen receipt")
        for v in rep["views"]:
            tag, ar = v["tag"], v["lang"] == "ar"
            cards = {x["text"]: x for x in v["cards"]}
            self.assertEqual(len(cards), 51, f"{tag}: every comment, reply or not, is a card once the whole list is shown")
            self.assertEqual(v["waiting"], "50", f"{tag}: the Waiting count includes replies, minus the handled one")
            showing, show = ("معروض {} من {}", "اعرض {} بعد") if ar else ("Showing {} of {}", "Show {} more")
            pg = v["paging"]
            self.assertEqual(pg["waiting"], {"cards": 40, "line": showing.format(40, 50), "btn": show.format(10)}, f"{tag}: 40 cards first")
            self.assertEqual(pg["waitingMore"], {"cards": 50, "line": None, "btn": None}, f"{tag}: the button shows the rest")
            self.assertEqual(pg["all"], {"cards": 40, "line": showing.format(40, 51), "btn": show.format(11)}, f"{tag}: another filter starts at 40")
            self.assertEqual(pg["waitingAgain"]["cards"], 40, f"{tag}: back on a filter starts at 40 again")
            self.assertEqual(pg["allMore"], {"cards": 51, "line": None, "btn": None}, f"{tag}: every item is reachable")
            self.assertEqual(v["spill"], [], f"{tag}: spills past the screen")
            self.assertFalse(v["html"], f"{tag}: quoted text ran as HTML")
            self.assertFalse(v["junk"], f"{tag}: the Inbox shows null/undefined")
            self.assertEqual(len(v["more"]), 1, f"{tag}: the newest-2,000 line shows once, on the post that has more")
            self.assertIn("2,000", v["more"][0])
            says = "ردّ على" if ar else "Reply to"
            reply = cards["Got it, thank you!"]
            self.assertEqual(reply["line"], f"↳{says} @test.account:Thanks Sara! The link is in your DMs.", tag)
            self.assertEqual(reply["title"], "Thanks Sara! The link is in your DMs.", tag)
            self.assertEqual(reply["who"], "@sara.codes", tag)
            self.assertEqual(reply["labels"], ["# Question"], f"{tag}: a label on a reply item")
            self.assertIsNone(cards["Love this! publish"]["line"], f"{tag}: a top-level comment has no reply line")
            self.assertIsNone(cards["A comment from an older cache"]["line"], f"{tag}: an older cache without the new fields")
            noname = cards["Same question here"]
            self.assertEqual(noname["who"], "شخص" if ar else "Someone", tag)
            self.assertIn("ردّ على تعليق" if ar else "Reply to a comment", noname["line"], tag)
            self.assertIn("<img src=x", noname["line"], f"{tag}: the quoted text shows as text")
            self.assertEqual(noname["title"], long_parent, f"{tag}: the whole comment on hover")
            self.assertTrue(noname["cut"], f"{tag}: a long comment is cut with an ellipsis")
            self.assertIn("حياج الله", cards["مشكور، وصلني الرابط"]["line"], tag)
            self.assertTrue(cards["Thanks again"]["done"], f"{tag}: a handled reply item")
            for x in v["cards"]:
                if x["line"] is not None:
                    self.assertTrue(x["oneLine"] and x["inside"] and x["beforeText"], f"{tag}: the reply line of “{x['text']}”: {x}")
            self.assertTrue(v["opens"], f"{tag}: a click opens the whole comment")
            self.assertTrue(v["replyBox"], f"{tag}: the reply box opens on a reply item")
        sent = {x["id"]: x for x in rep["views"][0]["drafts"]}     # Ask PIX to draft replies
        self.assertEqual(len(sent), 40, "drafts are asked 40 at a time (what the server keeps)")
        self.assertEqual(sent["c_reply"]["parentId"], "c_top")
        self.assertEqual(sent["c_reply"]["replyTo"], {"author": "test.account", "text": "Thanks Sara! The link is in your DMs."})
        self.assertEqual(sent["c_noname"]["replyTo"]["text"], long_parent)
        self.assertNotIn("replyTo", sent["c_top"], "a top-level comment sends no thread context")

    def test_posts_sort(self):
        """Posts tab: 📅 Post date or 🆕 Date created, newest or oldest first (English and Arabic, desktop and
        phone). A local draft with no time yet counts as the newest post date; its created date is its plan's.
        Each card shows the date it is sorted by, and the choice is remembered after a reload."""
        d = self.post_folder("sortme", CAPTION)
        self.bps("analyze", str(d), "--platforms", "instagram")
        self.assertEqual(self.get("/api/zernio")[0], 200)
        cp = self.ws / ".bps" / "cache.json"
        cache = json.loads(cp.read_text(encoding="utf-8"))

        def z(pid, created, when, status="scheduled"):
            return {"id": pid, "status": status, "caption": f"Post {pid}", "thumbs": [], "items": [], "kind": "post", "count": 1,
                    "scheduledFor": when, "createdAt": created, "updatedAt": created, "fromSkill": False,
                    "platforms": [{"platform": "instagram", "status": status, "publishedAt": when if status == "published" else None}]}
        cache["zposts"] = [z("zA", "2026-01-01T09:00:00.000Z", "2026-03-01T09:00:00.000Z"),
                           z("zB", "2026-02-01T09:00:00.000Z", "2026-01-15T09:00:00.000Z", "published"),
                           z("zC", "2026-01-15T09:00:00.000Z", "2026-02-01T09:00:00.000Z"),
                           z("zF", "2025-12-01T09:00:00.000Z", "2025-12-15T09:00:00.000Z", "failed")]      # the oldest in both orders
        cache["_ts"] = time.time() + 3600
        cp.write_text(json.dumps(cache), encoding="utf-8")
        st = json.loads(self.get("/api/state")[1])
        local = [p for p in st["plans"] if not p.get("postId")]
        self.assertTrue(local and all(isinstance(p.get("created"), int) for p in local), "plans carry the date they were made")
        lids = ["local:" + p["id"] for p in sorted(local, key=lambda p: p["created"])]
        out = Path(os.environ.get("BPS_UI_SHOTS") or tempfile.mkdtemp(prefix="bps-ui-"))
        r = helpers.smoke(self.url, out, _pptr(), _chrome(), "sort", timeout=300,       # a second try starts from "failed" again
                          before_retry=lambda: self.post("/api/zpost", {"op": "handled", "postId": "zF", "on": False}))
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1])
        self.assertNotIn("fatal", rep, rep.get("fatal"))
        self.assertEqual(rep["errors"], [], "\n".join(rep["errors"]))
        self.assertEqual(len(rep["views"]), 2, rep)
        for v in rep["views"]:
            tag, ar = v["tag"], v["lang"] == "ar"
            self.assertEqual(v["label"], "رتّب حسب" if ar else "Sort by", tag)
            self.assertEqual(v["postDesc"], lids[::-1] + ["zA", "zC", "zB", "zF"], f"{tag}: post date, newest first (a draft with no time on top)")
            self.assertEqual(v["postAsc"], ["zF", "zB", "zC", "zA"] + lids, f"{tag}: post date, oldest first")
            self.assertEqual(v["createdAsc"], ["zF", "zA", "zC", "zB"] + lids, f"{tag}: date created, oldest first")
            self.assertEqual(v["createdDesc"], lids[::-1] + ["zB", "zC", "zA", "zF"], f"{tag}: date created, newest first")
            self.assertTrue(v["createdDates"] and all(x.startswith("انسوى" if ar else "Created") for x in v["createdDates"]), f"{tag}: {v['createdDates']}")
            self.assertIn("الأحدث أول" if ar else "Newest first", v["dirText"], tag)
            self.assertEqual(v["afterReload"], v["createdDesc"], f"{tag}: the choice is remembered")
            self.assertTrue(v["createdOn"], tag)
            self.assertEqual(v["spill"], 0, f"{tag}: the sort buttons fit the screen")
            # 1.25.2 (2026-12-14: "I don't wanna see that there is a post that needs my attention, it's already been handled")
            f, hd = v["failed"], v["handled"]
            self.assertEqual((f["attn"], f["badge"], f["pressed"]), ("1", "فشل" if ar else "Failed", "false"), f"{tag}: {f}")
            self.assertIn("خلّصته" if ar else "Mark as handled", f["btn"], tag)
            self.assertTrue(v["handledOk"], f"{tag}: a handled failure still counts as needing attention: {hd}")
            self.assertEqual((hd["attn"], hd["badge"], hd["pressed"]), ("0", "خلّصته" if ar else "Handled", "true"), f"{tag}: {hd}")
            self.assertIn("رجّعه" if ar else "Needs attention again", hd["btn"], tag)
            self.assertTrue(v["backOk"], f"{tag}: undo didn't put it back in Needs attention")


    def test_profile_and_interactions(self):
        """v1.24.0, in English and Arabic, desktop and phone. Posts → Profile: the grid of live posts with likes and
        comments, Stories, "Load more", one post's comments as a conversation (replies under their comment, yours
        marked), a reply, a comment of your own and a like reach Zernio as typed. Inbox → Interactions: messages that
        wait, mentions and (after Check now) comments in one list; a mention can be answered. Messages: a number
        only where the other person wrote last, and a long name never runs under the time or the number."""
        import shutil as sh
        from datetime import datetime, timedelta, timezone
        from helpers import ig_comment
        ago = lambda h: (datetime.now(timezone.utc) - timedelta(hours=h)).strftime("%Y-%m-%dT%H:%M:%S.000Z")
        msg = lambda tid, d, text, h: {"id": f"{tid}-{h}", "conversationId": tid, "direction": d, "message": text, "createdAt": ago(h), "attachments": []}
        conv = lambda tid, name, unread, h, last: {"id": tid, "platform": "instagram", "accountId": IG, "participantId": tid, "participantName": name,
                                                   "lastMessage": last, "updatedTime": ago(h), "unreadCount": unread}
        sh.rmtree(self.ws / ".bps" / "zcache", ignore_errors=True)
        (self.ws / ".bps" / "cache.json").unlink(missing_ok=True)
        self.fz.rate = {"left": 50}                                    # like the real API: plenty of requests left this minute
        img = self.url + "assets/200bps-mark.webp"
        self.fz.comment_posts = [{"id": f"vp{i:02d}", "accountId": IG, "platform": "instagram", "commentCount": 5 if i == 0 else 0, "likeCount": 40 + i,
                                  "createdTime": ago(20 * (i + 1)), "content": "هذا بوست تجربة" if i % 2 else "A test post\nsecond line", "picture": f"{img}?i={i}",
                                  "permalink": f"https://www.instagram.com/{'reel' if i % 3 == 0 else 'p'}/VCODE{i:02d}/"} for i in range(34)]
        rows = [ig_comment("vc3", "noor_x", "<img src=x onerror=window.__bpsInjected2=1> وين الرابط؟", 50),
                ig_comment("vc2", "omar_dev", "Does it work with long documents too?", 30,
                           replies=[ig_comment("vr1", "me", "Yes, a whole book.", 40, owner=True, parent="vc2"), ig_comment("vr2", "omar_dev", "Amazing", 45, parent="vc2")]),
                ig_comment("vc1", "sara.k", "first!", 10)]
        for c in rows:
            c["createdTime"] = ago(3)
        self.fz.comments = {"vp00": rows}
        self.fz.stories = [{"id": "vs1", "mediaType": "IMAGE", "mediaUrl": img, "permalink": "https://www.instagram.com/stories/x/1/", "timestamp": ago(2)}]
        self.fz.convs = [conv("v-ans", "Haydar AlMaateeq | حيدر المعاتيق صاحب الاسم الطويل جداً", 29, 0.5, "[Attachment]"),
                         conv("v-9", "Sara Bashier | AI Automation with a very long name", 9, 1, "هذا رابط المحتوى اللي طلبته 👇 وشكراً جزيلاً"),
                         conv("v-0", "mo3ad_jawad", 0, 2, "thanks"), conv("v-1", "Muhammad Ali", 1, 3, "Here are the prompts")]
        self.fz.dms = {"v-ans": [msg("v-ans", "incoming", "hi", 30), msg("v-ans", "outgoing", "a share", 0.5)],
                       "v-9": [msg("v-9", "outgoing", "hello", 40)] + [msg("v-9", "incoming", f"msg {i}", 10 - i) for i in range(9)],
                       "v-0": [msg("v-0", "outgoing", "gift", 2)], "v-1": [msg("v-1", "incoming", "Here are the prompts", 3)]}
        self.fz.mentions = [{"id": "vm1", "platform": "instagram", "type": "comment", "mediaId": "vmed1", "commentId": "vcm1", "accountId": IG,
                             "content": "@test.account you have to see this", "publishedAt": ago(4)},
                            {"id": "vm2", "platform": "linkedin", "type": None, "accountId": LI, "content": "Great session", "authorName": "Lina M",
                             "permalink": "https://www.linkedin.com/feed/update/x", "publishedAt": ago(26)}]
        out = Path(os.environ.get("BPS_UI_SHOTS") or tempfile.mkdtemp(prefix="bps-ui-"))
        try:
            r = helpers.smoke(self.url, out, _pptr(), _chrome(), "v124", timeout=420)
        finally:
            self.fz.rate = None
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1])
        self.assertNotIn("fatal", rep, rep.get("fatal"))
        self.assertEqual(rep["errors"], [], "\n".join(rep["errors"]))
        self.assertEqual(len(rep["views"]), 2, rep)
        for v in rep["views"]:
            tag, pf, pp, ix, dm = v["tag"], v["pf"], v["pp"], v["ix"], v["dm"]
            self.assertTrue(v["pfLoaded"] and v["ppLoaded"] and v["ixLoaded"] and v["dmSettled"], f"{tag}: {v}")
            self.assertEqual((pf["tiles"], pf["all"], pf["stories"], pf["filters"]), (30, 34, 1, 0), f"{tag}: the grid, Load more, Stories, no status filters")
            self.assertEqual(pf["name"], "Test", tag)
            self.assertIn("40", pf["over"].translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")), f"{tag}: a tile shows its likes")
            self.assertFalse(pf["junk"] or pp["junk"] or ix["junk"], f"{tag}: null/undefined on screen")
            self.assertEqual((pf["spill"], pp["spill"], ix["spill"], dm["spill"]), (0, 0, 0, 0), f"{tag}: something spills past the screen")
            self.assertEqual((pp["replies"], pp["mine"]), (2, 1), f"{tag}: replies sit under their comment, yours marked")
            self.assertFalse(pp["html"] or ix["html"], f"{tag}: a comment ran as HTML")
            self.assertTrue(pp["like"], tag)
            self.assertIn("message", ix["kinds"], tag); self.assertIn("mention", ix["kinds"], tag)
            self.assertTrue(ix["checked"] and ix["commentsHidden"] and ix["mentionBox"], f"{tag}: {ix}")
            self.assertIn("comment", ix["kinds2"], f"{tag}: Check now brings the comments")
            self.assertEqual(len(ix["tabs"]), 4, tag)
            self.assertEqual(dm["badges"], ["", "9", "", "1"], f"{tag}: a number only where they wrote last")      # not 29 on the answered thread
            self.assertEqual((dm["tab"].translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")), dm["overlap"]), ("2", 0), f"{tag}: the switch counts waiting threads; nothing overlaps")
        num = lambda s: s.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))
        op = rep["views"][-1]["dm"]["opened"]                              # opening a conversation clears its number, here only
        self.assertEqual(([num(b) for b in op["badges"]], num(op["tab"]), op["seen"]), (["", "", "", "1"], "1", True))
        self.assertEqual([num(b) for b in rep["views"][-1]["dm"]["again"]], ["", "", "", "1"], "the number came back after a reload")
        first = rep["views"][0]["pp"]
        self.assertEqual(first["top"], 3)
        self.assertIn("noor_x", first["replyTo"])
        self.assertEqual(first["own"], [True, "Thank you all"])
        self.assertTrue(first["liked"])
        sent = [c["body"] for c in self.fz.sent("POST", "/inbox/comments/vp00")]
        self.assertEqual([(b["message"], b.get("commentId")) for b in sent], [("The link is in my bio", "vc3"), ("Thank you all", None)])
        self.assertEqual(len(self.fz.sent("POST", "/inbox/posts/vp00/like")), 1)
        self.assertEqual([c["body"] for c in self.fz.sent("POST", "/inbox/mentions/reply")],
                         [{"accountId": IG, "mediaId": "vmed1", "commentId": "vcm1", "message": "Thanks for the mention"}])
        self.assertEqual(self.fz.sent("POST", "/inbox/conversations/v-9/read"), [], "looking at the list sent a Seen receipt")


class ASilentBrowserIsTriedOnceMore(unittest.TestCase):
    """GitHub's Mac machines sometimes give a browser that stops answering: the run then sat until its time limit
    and failed a check that was fine. helpers.smoke tries such a run once more, and only such a run."""

    def _runs(self, answers):
        calls, real = [], helpers.subprocess.run

        def fake(cmd, **kw):
            calls.append(cmd)
            a = answers[len(calls) - 1]
            if a == "timeout":
                raise subprocess.TimeoutExpired(cmd, kw.get("timeout"))
            return subprocess.CompletedProcess(cmd, 0, stdout=json.dumps(a) + "\n", stderr="")
        helpers.subprocess.run = fake
        self.addCleanup(setattr, helpers.subprocess, "run", real)
        quiet, err = io.StringIO(), sys.stderr          # the "trying once more" line belongs to real runs only
        sys.stderr = quiet
        self.addCleanup(setattr, sys, "stderr", err)
        return calls

    def test_a_hang_is_tried_again_and_the_second_answer_counts(self):
        calls, reset = self._runs([{"hang": True, "fatal": "the browser stopped answering"}, {"errors": [], "views": [1]}]), []
        r = helpers.smoke("http://x/", "out", "pptr", "chrome", "sort", before_retry=lambda: reset.append(1))
        self.assertEqual(len(calls), 2)
        self.assertEqual(reset, [1], "what the first try changed is put back before the second")
        self.assertEqual(json.loads(r.stdout)["views"], [1])
        self.assertEqual(calls[0][-1], "sort")

    def test_passing_the_time_limit_is_tried_again_once(self):
        calls = self._runs(["timeout", {"errors": []}])
        self.assertEqual(json.loads(helpers.smoke("http://x/", "out", "pptr", "chrome").stdout), {"errors": []})
        self.assertEqual(len(calls), 2)
        calls = self._runs(["timeout", "timeout", {"errors": []}])
        with self.assertRaises(subprocess.TimeoutExpired):
            helpers.smoke("http://x/", "out", "pptr", "chrome")
        self.assertEqual(len(calls), 2, "two tries, never a third")

    def test_a_real_problem_is_never_tried_again(self):
        for answer in ({"errors": ["1400px en: x is not defined"]}, {"fatal": "TypeError: null"}):
            calls = self._runs([answer, {"errors": []}])
            self.assertEqual(json.loads(helpers.smoke("http://x/", "out", "pptr", "chrome", "people").stdout), answer)
            self.assertEqual(len(calls), 1, answer)
        calls = self._runs([{"hang": True, "fatal": "a"}, {"hang": True, "fatal": "b"}, {"errors": []}])
        self.assertEqual(json.loads(helpers.smoke("http://x/", "out", "pptr", "chrome").stdout)["fatal"], "b", "a second hang is the answer")
        self.assertEqual(len(calls), 2)


@unittest.skipIf(os.environ.get("BPS_SKIP_UI"), "browser check skipped (--quick)")
@unittest.skipUnless(shutil.which("node") and _pptr() and _chrome(), "browser check needs Node + puppeteer-core + Chrome")
class ASilentPage(unittest.TestCase):
    def test_the_check_says_where_it_stopped_instead_of_waiting_for_the_limit(self):
        import socket
        import threading
        srv = socket.socket()
        srv.bind(("127.0.0.1", 0))
        srv.listen(8)
        held, stop = [], threading.Event()

        def hold():                                 # takes every connection and never answers
            srv.settimeout(0.3)
            while not stop.is_set():
                try:
                    held.append(srv.accept()[0])
                except OSError:
                    pass
        t = threading.Thread(target=hold, daemon=True)
        t.start()
        try:
            t0 = time.time()
            r = subprocess.run(["node", str(HERE / "ui_smoke.js"), f"http://127.0.0.1:{srv.getsockname()[1]}/", tempfile.mkdtemp(prefix="bps-ui-"),
                                _pptr(), _chrome(), "sort"], env={**os.environ, "BPS_SMOKE_HANG": "4000"},
                               capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120)
            took = time.time() - t0
        finally:
            stop.set()
            t.join(2)
            for c in held:
                c.close()
            srv.close()
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1])
        self.assertTrue(rep.get("hang"), rep)
        self.assertIn("stopped answering", rep["fatal"])
        self.assertIn("after browser started", rep["fatal"], "it names the step it stopped after")
        self.assertEqual(r.returncode, 3)
        self.assertLess(took, 60, "it ended by itself, long before the caller's limit")


if __name__ == "__main__":
    unittest.main()
