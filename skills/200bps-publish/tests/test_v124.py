"""v1.24.0: the Profile view (your live posts as a grid, one post's conversation, your own comment, likes),
Interactions on demand (messages and mentions in one list), and unread numbers that mean "they wrote last"."""
from __future__ import annotations

import shutil

from helpers import IG, LI, ig_comment
from test_server import DashboardBase
from test_v123 import Here, fresh, iso


def msg(tid, direction, text, hours):
    return {"id": f"{tid}-{hours}", "conversationId": tid, "direction": direction, "message": text, "createdAt": iso(hours), "attachments": []}


def conv(tid, name, unread, hours, **kw):
    return {"id": tid, "platform": "instagram", "accountId": IG, "accountUsername": "test.account", "participantId": tid, "participantName": name,
            "lastMessage": "…", "updatedTime": iso(hours), "unreadCount": unread, **kw}


def reset(t):
    shutil.rmtree(t.ws / ".bps" / "zcache", ignore_errors=True)
    for f in ("cache.json", "cache.dirty", "sync.lock", "inbox.json", "jobs.json", "caps.json"):
        (t.ws / ".bps" / f).unlink(missing_ok=True)
    t.fz.slow, t.fz.rate, t.fz.no_likes = 0.0, None, False
    t.fz.convs, t.fz.dms, t.fz.mentions, t.fz.stories, t.fz.comment_posts, t.fz.comments = [], {}, [], [], [], {}
    t.fz.calls.clear()


class UnreadIsYours(Here):
    """2026-12-08 (the user's screenshot): 27, 15 and 29 "unread" on threads where the user wrote last. Zernio counts
    every message a person sent since the thread was last marked read, also ones already answered in the app."""
    def setUp(self):
        super().setUp()
        reset(self)
        self.fz.convs = [conv("u-ans", "answered", 27, 1), conv("u-3", "three.wait", 9, 2), conv("u-2", "two.wait", 2, 3), conv("u-0", "quiet", 0, 4)]
        self.fz.dms = {"u-ans": [msg("u-ans", "incoming", "a", 9), msg("u-ans", "incoming", "b", 8), msg("u-ans", "outgoing", "my answer", 1)],
                       "u-3": [msg("u-3", "outgoing", "hi", 30)] + [msg("u-3", "incoming", f"q{i}", 10 - i) for i in range(3)],
                       "u-2": [msg("u-2", "incoming", "x", 5), msg("u-2", "incoming", "y", 3)], "u-0": [msg("u-0", "incoming", "old", 4)]}
        fresh("store"); fresh("zernio"); fresh("zcache"); self.dms = fresh("dms")

    def reads(self):
        got = sorted(c["path"].split("/")[3] for c in self.fz.calls if c["method"] == "GET" and c["path"].endswith("/messages"))
        self.fz.calls.clear()
        return got

    def row(self, tid):
        return {x["id"]: x for x in self.dms.threads(fresh=True, wait=True)["threads"]}[tid]

    def test_76_a_thread_waits_only_when_they_wrote_last(self):
        t = self.dms.threads(fresh=True, wait=True)
        self.assertEqual(self.reads(), ["u-2", "u-3", "u-ans"], "only threads Zernio calls unread are looked at")
        by = {x["id"]: x for x in self.dms.threads(fresh=True, wait=True)["threads"]}
        self.assertEqual({k: (v["unread"], v["unsure"]) for k, v in by.items()},
                         {"u-ans": (0, False), "u-3": (3, False), "u-2": (2, False), "u-0": (0, False)})
        self.assertEqual(self.reads(), [], "a thread that didn't change was read again")
        t = self.dms.threads(fresh=True, wait=True)
        self.assertEqual((t["waiting"], t["checking"]), (2, 0))
        self.assertEqual([x["id"] for x in self.dms.threads(unread=True, fresh=True, wait=True)["threads"]], ["u-3", "u-2"])   # not the one you answered
        self.fz.calls.clear()
        self.fz.convs[1]["updatedTime"] = iso(0)                                # you answered u-3 in the Instagram app
        self.fz.dms["u-3"].append(msg("u-3", "outgoing", "done", 0))
        t = self.dms.threads(fresh=True, wait=True)
        self.assertEqual(self.reads(), ["u-3"])
        self.assertEqual({x["id"]: x["unread"] for x in self.dms.threads(fresh=True)["threads"]}["u-3"], 0)
        w = self.dms.read("u-2", IG)["waiting"]
        self.assertEqual((w["n"], w["mine"], w["all"]), (2, False, True))
        # 2026-12-08: "those yellow numbers should update whenever I open a DM, they should disappear". Opening a
        # thread in the dashboard clears its number here; nothing is marked read at Zernio (no "Seen"); PIX reading it doesn't
        self.assertEqual(self.row("u-2")["unread"], 2, "reading from chat must not clear the user's number")
        self.dms.read("u-2", IG, opened=True)
        r2 = self.row("u-2")
        self.assertEqual((r2["unread"], r2["unseen"]), (0, True), "opened here: no number, Mark as read still offered")
        t = self.dms.threads(fresh=True, wait=True)
        self.assertEqual((t["waiting"], [x["id"] for x in self.dms.threads(unread=True, fresh=True, wait=True)["threads"]]), (0, []))
        self.assertEqual(self.fz.sent("POST", "/inbox/conversations/u-2/read"), [], "opening sent a Seen receipt")
        self.fz.convs[2]["updatedTime"] = iso(0)                                # they write once more
        self.fz.convs[2]["unreadCount"] = 3
        self.fz.dms["u-2"].append(msg("u-2", "incoming", "one more", 0))
        self.assertEqual(self.row("u-2")["unread"], 1, "only the message that came after you opened it")
        # before a thread was looked at, its number is marked unsure (the page shows a dot, not Zernio's count)
        shutil.rmtree(self.ws / ".bps" / "zcache", ignore_errors=True)
        self.fz.slow = 0.3
        first = self.dms.threads(fresh=True)
        self.fz.slow = 0.0
        self.assertTrue(all(x["unsure"] for x in first["threads"] if x["id"] != "u-0"))
        self.assertGreater(first["checking"], 0)
        self.assertEqual(self.bps("dms", "list")["waiting"], 1)                 # the CLI waits for the look and answers once


class ProfileView(Here):
    """2026-12-08: "if I want to look at my profile, just like regular browsing and scrolling, and see and interact with it"."""
    def setUp(self):
        super().setUp()
        reset(self)
        self.fz.comment_posts = [{"id": f"pp{i:02d}", "accountId": IG, "platform": "instagram", "commentCount": 3 if i == 0 else 0, "likeCount": 10 + i,
                                  "createdTime": iso(24 * (i + 1)), "content": f"Caption {i}", "picture": f"https://cdn.example/p{i}.jpg",
                                  "permalink": f"https://www.instagram.com/{'reel' if i % 2 else 'p'}/CODE{i:02d}/"} for i in range(35)]
        self.fz.comment_posts.append({"id": "urn:li:share:1", "accountId": LI, "platform": "linkedin", "commentCount": 1, "createdTime": iso(5),
                                      "content": "LinkedIn post", "permalink": "https://www.linkedin.com/feed/update/urn:li:share:1"})
        self.fz.comments = {"pp00": [ig_comment("pc2", "omar_dev", "second", 30, replies=[ig_comment("pr1", "me", "thanks Omar", 40, owner=True, parent="pc2")]),
                                     ig_comment("pc1", "sara.k", "first", 10)]}
        self.fz.stories = [{"id": "st1", "mediaType": "IMAGE", "mediaUrl": "https://cdn.example/s1.jpg", "permalink": "https://www.instagram.com/stories/x/1/", "timestamp": iso(2)}]
        fresh("store"); fresh("zernio"); fresh("zcache"); fresh("summary"); self.pv = fresh("profile_view")

    def gets(self, prefix="/inbox/comments"):
        got = [c["path"] for c in self.fz.calls if c["method"] == "GET" and c["path"].startswith(prefix)]
        self.fz.calls.clear()
        return got

    def test_77_your_posts_as_a_grid_page_by_page(self):
        g = self.pv.grid()
        self.assertEqual((g["account"]["platform"], g["account"]["username"], g["account"]["name"]), ("instagram", "test.account", "Test"))
        self.assertEqual([a["platform"] for a in g["accounts"]], ["instagram", "linkedin"])
        self.assertEqual((len(g["posts"]), bool(g["next"])), (30, True))
        p0, p1 = g["posts"][0], g["posts"][1]
        self.assertEqual((p0["id"], p0["likes"], p0["comments"], p0["kind"], p0["thumb"], p0["caption"]), ("pp00", 10, 3, "post", "https://cdn.example/p0.jpg", "Caption 0"))
        self.assertEqual(p1["kind"], "reel")
        self.assertEqual([s["id"] for s in g["stories"]], ["st1"])
        self.assertEqual(len(self.gets()), 1)
        self.pv.grid()
        self.assertEqual(self.gets(), [], "the same page within 5 minutes was asked for again")
        more = self.pv.grid(cursor=g["next"])
        self.assertEqual(([p["id"] for p in more["posts"]], more["next"]), ([f"pp{i:02d}" for i in range(30, 35)], None))
        self.assertNotIn("stories", more)
        self.fz.calls.clear()
        self.pv.grid(fresh=True)                                                # the ↻ button
        self.assertEqual(len(self.gets()), 1)
        li = self.pv.grid(account_id=LI)
        self.assertEqual(([p["id"] for p in li["posts"]], li["account"]["platform"]), (["urn:li:share:1"], "linkedin"))
        self.assertEqual(len(self.bps("profile")["posts"]), 30)

    def test_78_one_post_its_conversation_your_comment_and_likes(self):
        th = self.pv.thread("pp00", IG, count=3)
        self.assertEqual([(c["id"], c["author"], c["mine"], [(r["id"], r["mine"]) for r in c["replies"]]) for c in th["comments"]],
                         [("pc2", "omar_dev", False, [("pr1", True)]), ("pc1", "sara.k", False, [])])
        self.assertEqual((th["count"], th["more"]), (3, False))
        self.gets()
        self.pv.thread("pp00", IG, count=3)
        self.assertEqual(self.gets(), [], "the same comment count: the kept conversation is used")
        self.assertEqual(self.pv.thread("pp00", IG)["count"], 3)                                  # opened from Interactions: no count known
        self.assertEqual(self.gets(), [], "a conversation read a moment ago is used as it is")
        with self.assertRaises(ValueError):
            self.pv.comment("pp00", IG, "   ")
        out = self.pv.comment("pp00", IG, "شكراً للجميع 🙏")
        sent = self.fz.sent("POST", "/inbox/comments/pp00")[-1]
        self.assertEqual((sent["body"]["message"], sent["body"]["accountId"], "commentId" in sent["body"]), ("شكراً للجميع 🙏", IG, False))
        self.assertTrue(out["sent"]); self.assertTrue(sent["idem"])                              # a double click sends once
        th = self.pv.thread("pp00", IG, count=4)
        self.assertEqual((th["comments"][0]["text"], th["comments"][0]["mine"]), ("شكراً للجميع 🙏", True))
        # likes: allowed → sent; an Instagram Login connection → a plain reason, remembered, hearts hidden
        self.assertEqual(self.pv.like("pp00", IG)["liked"], True)
        self.assertEqual(self.pv.like("pp00", IG, "pc1", on=False)["liked"], False)
        self.assertEqual([(c["method"], c["path"]) for c in self.fz.calls if c["path"].endswith("/like")],
                         [("POST", "/inbox/posts/pp00/like"), ("DELETE", "/inbox/comments/pp00/pc1/like")])
        self.assertTrue(self.pv.grid()["can"]["like"])
        self.fz.no_likes = True
        with self.assertRaises(ValueError) as e:
            self.pv.like("pp00", IG)
        self.assertIn("Facebook Login", str(e.exception))
        self.assertFalse(self.pv.grid()["can"]["like"])
        self.assertFalse(self.pv.thread("pp00", IG, count=4)["can"]["like"])
        n = len(self.fz.sent("POST", "/inbox/comments/pp00"))
        self.assertNotEqual(self.bps("profile", "comment", "--post", "pp00", "--text", "hello", ok=False)["_code"], 0)      # public: needs --confirm
        self.assertEqual(len(self.fz.sent("POST", "/inbox/comments/pp00")), n)
        self.assertEqual(self.bps("profile", "post", "--post", "pp00")["count"], 4)


class InteractionsOnDemand(DashboardBase):
    """2026-12-08: "the interactions, just like an inbox, but on demand"."""
    def test_79_messages_and_mentions_are_read_when_asked(self):
        reset(self)
        self.fz.convs = [conv("i-1", "Sara", 1, 1, participantUsername="sara.k"), conv("i-2", "omar_dev", 0, 30)]
        self.fz.dms = {"i-1": [msg("i-1", "incoming", "hello?", 1)], "i-2": [msg("i-2", "outgoing", "bye", 30)]}
        self.fz.mentions = [{"id": "m1", "platform": "instagram", "type": "comment", "mediaId": "med1", "commentId": "cm1", "accountId": IG,
                             "content": "@test.account look at this", "authorUsername": None, "publishedAt": iso(2)},
                            {"id": "m2", "platform": "linkedin", "type": None, "accountId": LI, "content": "Great talk by Test Person", "authorName": "Lina M",
                             "permalink": "https://www.linkedin.com/feed/update/x", "publishedAt": iso(5)}]
        code, r = self.post("/api/activity", {"op": "check"})
        self.assertEqual(code, 200, r)
        self.assertEqual([m["id"] for m in r["messages"]], ["i-1", "i-2"])
        self.assertEqual([(m["id"], m["canReply"], m["who"]) for m in r["mentions"]], [("m1", True, None), ("m2", False, "Lina M")])
        self.assertEqual(r["seen"], 0)
        posts0 = len([c for c in self.fz.calls if c["method"] == "GET" and c["path"] == "/posts"])
        self.fz.calls.clear()
        code, r2 = self.post("/api/activity", {"op": "check"})
        self.assertEqual([c["path"] for c in self.fz.calls if c["path"] == "/inbox/mentions"], [], "mentions were read twice within 5 minutes")
        code, s = self.post("/api/activity", {"op": "seen"})
        self.assertGreater(s["seen"], 0)
        code, r3 = self.post("/api/activity", {"op": "check", "fresh": True})   # "Check now": the light refresh, then messages and mentions
        self.assertEqual(code, 200, r3)
        self.assertEqual(r3["seen"], s["seen"])
        paths = [c["path"] for c in self.fz.calls if c["method"] == "GET"]
        self.assertIn("/posts", paths); self.assertIn("/inbox/mentions", paths); self.assertIn("/inbox/conversations", paths)
        code, bad = self.post("/api/activity", {"op": "reply_mention", "accountId": IG, "mediaId": "med1", "commentId": "cm1", "text": " "})
        self.assertEqual(code, 400)
        code, ok = self.post("/api/activity", {"op": "reply_mention", "accountId": IG, "mediaId": "med1", "commentId": "cm1", "text": "Thank you!"})
        self.assertEqual((code, ok.get("sent")), (200, True))
        body = self.fz.sent("POST", "/inbox/mentions/reply")[-1]["body"]
        self.assertEqual(body, {"accountId": IG, "mediaId": "med1", "commentId": "cm1", "message": "Thank you!"})
        code, bad = self.post("/api/activity", {"op": "reply_mention", "accountId": LI, "mediaId": "", "text": "x"})
        self.assertEqual(code, 400)
        # the Profile routes answer through the dashboard too
        self.fz.comment_posts = [{"id": "ap1", "accountId": IG, "platform": "instagram", "commentCount": 1, "createdTime": iso(3), "content": "c",
                                  "permalink": "https://www.instagram.com/p/AP1/", "picture": "https://cdn.example/a.jpg"}]
        self.fz.comments = {"ap1": [ig_comment("apc1", "sara.k", "hi", 5)]}
        code, g = self.post("/api/profile", {"op": "grid", "fresh": True})
        self.assertEqual((code, [p["id"] for p in g["posts"]]), (200, ["ap1"]))
        code, th = self.post("/api/profile", {"op": "post", "postId": "ap1", "accountId": IG, "count": 1})
        self.assertEqual((code, [c["id"] for c in th["comments"]]), (200, ["apc1"]))
        self.assertEqual(self.post("/api/profile", {"op": "nope"})[0], 400)
        self.assertEqual(len(self.bps("activity")["mentions"]), 2)


if __name__ == "__main__":
    import unittest
    unittest.main()
