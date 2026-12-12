"""Profile pictures in People and Leads (2026-12-12: "for all users who are viewing, can you also show their profile
pictures? Just like what you did in the DMs"). Instagram gives a picture only for a person who messaged the account, and
its link dies after a few days: so the pictures are read from the DM thread list once a day, saved on this computer
(.bps/avatars), and shown from there; everyone else keeps the first letter. Only the networks' own picture servers are
ever asked, and only a real JPEG / PNG / WebP is kept."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import tempfile
import time
import unittest
from pathlib import Path

from helpers import HERE, IG, JPEG
from test_people import _chrome, _pptr, keep_threads, seed
from test_server import DashboardBase
from test_v123 import Here, fresh, iso
from test_v125 import reset

LIVE = "oe=%X" % int(time.time() + 3 * 86400)            # Instagram's links carry their own end time
DEAD = "oe=%X" % int(time.time() - 3600)
SARA = f"https://scontent-fra3-1.cdninstagram.com/v/t51/sara.jpg?stp=dst-jpg_s206x206&{LIVE}"


def conv(tid, uid, user, picture=None, hours=1.0):
    c = {"id": tid, "accountId": IG, "platform": "instagram", "participantId": uid, "participantUsername": user, "participantName": user,
         "updatedTime": iso(hours), "unreadCount": 0}
    if picture:
        c["participantPicture"] = picture
    return c


def put_picture(ws: Path, uid: str, data: bytes = JPEG) -> str:
    """A picture already saved on this computer, as a read leaves it."""
    import hashlib
    d = ws / ".bps" / "avatars"
    d.mkdir(parents=True, exist_ok=True)
    name = hashlib.sha1(uid.encode()).hexdigest()[:16] + ".jpg"
    (d / name).write_bytes(data)
    idx = json.loads((d / "index.json").read_text(encoding="utf-8")) if (d / "index.json").exists() else {"pics": {}}
    idx["pics"][uid] = {"f": name, "ts": int(time.time())}
    idx["read"] = idx["tried"] = int(time.time())          # read today: nothing asks again
    (d / "index.json").write_text(json.dumps(idx), encoding="utf-8")
    return name


class Avatars(Here):
    def setUp(self):
        super().setUp()
        reset(self)
        shutil.rmtree(self.ws / ".bps" / "avatars", ignore_errors=True)
        for m in ("store", "zernio", "zcache", "jobs", "summary", "leads", "activity"):
            fresh(m)
        self.av = fresh("avatars")
        self.people = fresh("people")
        self.cache = seed(self)
        import zcache
        keep_threads(zcache)
        (self.ws / ".bps" / "cache.json").write_text(json.dumps(self.cache), encoding="utf-8")
        self.asked = []
        self.av._get = lambda url: (self.asked.append(url), JPEG)[1]

    def tearDown(self):
        cfg = self.ws / ".bps" / "config.json"
        c = json.loads(cfg.read_text(encoding="utf-8"))
        if c.pop("people", None) is not None:
            cfg.write_text(json.dumps(c), encoding="utf-8")
        shutil.rmtree(self.ws / ".bps" / "avatars", ignore_errors=True)
        self.fz.convs = []
        super().tearDown()

    def test_only_the_networks_own_picture_servers_are_asked(self):
        ok = self.av.allowed
        self.assertTrue(ok(SARA) and ok("https://media.licdn.com/dms/image/x.jpg") and ok("https://scontent.xx.fbcdn.net/v/a.jpg"))
        for bad in ("http://scontent.cdninstagram.com/a.jpg", "https://evil.example/a.jpg", "https://cdninstagram.com.evil.example/a.jpg",
                    "https://user:pw" + "@" + "scontent.cdninstagram.com/a.jpg", "https://scontent.cdninstagram.com:8443/a.jpg", "https://127.0.0.1/a.jpg",
                    "file:///etc/passwd", "https://scontent.cdninstagram.com:x/a.jpg", "", None):
            self.assertFalse(ok(bad), bad)
        self.assertTrue(self.av.expired(f"https://scontent.cdninstagram.com/a.jpg?{DEAD}") and not self.av.expired(SARA))
        self.assertFalse(self.av.expired("https://media.licdn.com/x.jpg"), "a link without an end time is tried")
        self.assertIsNone(self.av.save("900111", "https://evil.example/a.jpg"))
        self.assertIsNone(self.av.save("900111", f"https://scontent.cdninstagram.com/a.jpg?{DEAD}"))
        self.assertEqual(self.asked, [], "a foreign or dead link is never asked for")

    def test_only_a_real_picture_is_kept(self):
        for junk in (b"<html><script>alert(1)</script></html>", b"", b"GIF89a....", JPEG + b"\0" * self.av.MAX_BYTES):
            self.av._get = lambda url, junk=junk: junk
            self.assertIsNone(self.av.save("900111", SARA), junk[:12])
        self.assertFalse(self.av._files(), "nothing was written")
        self.av._get = lambda url: (_ for _ in ()).throw(OSError("down"))
        self.assertIsNone(self.av.save("900111", SARA), "a failed download is no picture, not an error")
        self.assertEqual(self.av._kind(b"\x89PNG\r\n\x1a\n...."), ".png")
        self.assertEqual(self.av._kind(b"RIFF\x00\x00\x00\x00WEBPVP8 "), ".webp")

    def test_dm_pictures_are_saved_once_a_day_and_people_show_them(self):
        self.fz.convs = [conv("t1", "900111", "sara.codes", SARA), conv("t2", "900444", "lina.k"),
                         conv("t3", "900222", "omar_dev", f"https://scontent.cdninstagram.com/omar.jpg?{DEAD}"),
                         conv("t4", "900333", "noura_kw", "https://evil.example/noura.jpg")]
        r = self.av.read(force=True)
        self.assertEqual((r["saved"], r["have"], r["seen"]), (1, 1, 3), r)
        self.assertEqual(self.asked, [SARA], "the dead link and the foreign one were never asked for")
        reads = [c for c in self.fz.calls if c["path"] == "/inbox/conversations"]
        self.assertEqual(len(reads), 1, "one request per 50 threads")
        d = self.people.build(cache=self.cache)
        by = {p["username"]: p for p in d["people"]}
        self.assertRegex(by["sara.codes"]["picture"], r"^/avatar\?k=900111&v=\d+$")
        self.assertEqual([by[u]["picture"] for u in ("omar_dev", "noura_kw", "lina.k")], [None, None, None], "no picture: the letter")
        self.assertEqual((d["pictures"]["on"], d["pictures"]["have"], d["pictures"]["shown"]), (True, 1, 1))
        self.assertNotIn("cdninstagram", json.dumps(d), "the page gets the saved copy, never the network's link")
        f = self.av.file("900111")
        self.assertTrue(f and f.read_bytes() == JPEG)
        self.assertEqual(f.parent.resolve(), (self.ws / ".bps" / "avatars").resolve(), "saved inside the workspace")   # a temp folder has two names on Windows and Mac
        self.assertIsNone(self.av.file("../../config"), "only a person's own saved picture")
        self.assertIsNone(self.av.file("900222"))
        # the same day: nothing is asked again; Leads carry the picture too
        self.fz.calls.clear(); self.asked.clear()
        self.av.read()
        self.assertFalse(self.av.refresh(), "read today")
        self.assertEqual(([c for c in self.fz.calls if c["path"] == "/inbox/conversations"], self.asked), ([], []))
        ld = fresh("leads").build(cache=self.cache)
        self.assertTrue(all("picture" in p for p in ld["people"]))
        self.assertRegex(next(p for p in ld["people"] if p["id"] == "900111")["picture"], r"^/avatar\?k=900111")
        # a picture kept already is not downloaded again
        idx = json.loads((self.ws / ".bps" / "avatars" / "index.json").read_text(encoding="utf-8"))
        self.assertEqual(set(idx["pics"]), {"900111"})
        self.av.read(force=True)
        self.assertEqual(self.asked, [], "kept for 14 days")

    def test_a_commenters_picture_is_used_where_the_network_gives_one(self):
        import zcache
        zcache.put("comments", "liPost|acc", {"more": False, "post": {}, "rows": [
            {"id": "k1", "from": {"id": "li-77", "name": "Dana", "picture": "https://media.licdn.com/dms/image/dana.jpg"},
             "replies": [{"id": "k2", "from": {"id": "me-1", "isOwner": True, "picture": "https://media.licdn.com/dms/image/me.jpg"}}]},
            {"id": "k3", "from": {"id": "ig-5", "username": "no.picture"}}]}, "2")
        self.assertEqual(self.av._from_comments(), {"li-77": "https://media.licdn.com/dms/image/dana.jpg"}, "your own replies are left out")
        self.fz.calls.clear()
        r = self.av.read(force=True)
        self.assertEqual((r["saved"], self.asked), (1, ["https://media.licdn.com/dms/image/dana.jpg"]))

    def test_off_means_letters_and_nothing_is_read(self):
        put_picture(self.ws, "900111")
        self.assertIn("900111", self.av.have())
        st = self.av.set_enabled(False)
        self.assertEqual((st["on"], self.av.have()), (False, {}))
        self.fz.convs = [conv("t1", "900111", "sara.codes", SARA)]
        self.fz.calls.clear()
        self.av.read(force=True)
        self.assertFalse(self.av.refresh(force=True))
        self.assertEqual(([c for c in self.fz.calls if c["path"] == "/inbox/conversations"], self.asked), ([], []), "off: nothing is read")
        d = self.people.build(cache=self.cache)
        self.assertEqual({p["picture"] for p in d["people"]}, {None})
        self.assertFalse(d["pictures"]["on"])
        self.av.set_enabled(True)
        self.assertIn("900111", self.av.have(), "back on: the saved pictures are still there")
        self.assertEqual(self.av.clear()["deleted"], 1)
        self.assertEqual((self.av.have(), self.av._files()), ({}, set()))


class Api(DashboardBase):
    def test_the_dashboard_serves_only_saved_pictures(self):
        reset(self)
        self.assertEqual(self.get("/api/zernio")[0], 200)
        cp = self.ws / ".bps" / "cache.json"
        cp.write_text(json.dumps({**json.loads(cp.read_text(encoding="utf-8")), **seed(self)}, ensure_ascii=False), encoding="utf-8")
        put_picture(self.ws, "900111")
        code, body = self.post("/api/people", {"op": "list"})
        self.assertEqual(code, 200, body)
        sara = next(p for p in body["people"] if p["id"] == "900111")
        self.assertRegex(sara["picture"], r"^/avatar\?k=900111&v=\d+$")
        self.assertEqual((body["pictures"]["on"], body["pictures"]["shown"]), (True, 1))
        code, data = self.get(sara["picture"])
        self.assertEqual((code, data), (200, JPEG))
        for k in ("900222", "", "..%2F..%2Fconfig.json", "index.json"):
            self.assertEqual(self.get(f"/avatar?k={k}")[0], 404, k)
        r = self.post("/api/people", {"op": "pics"})[1]
        self.assertEqual((set(r["pics"]), r["pictures"]["have"]), ({"900111"}, 1))
        self.assertEqual(self.post("/api/people", {"op": "pics"}, token=False)[0], 403)
        ld = self.post("/api/leads", {"op": "list"})[1]
        self.assertTrue(next(p for p in ld["people"] if p["id"] == "900111")["picture"])
        # Settings → Preferences → off: letters only; the chat says the same
        self.assertFalse(self.post("/api/people", {"op": "pictures", "on": False})[1]["pictures"]["on"])
        self.assertFalse(json.loads(self.get("/api/state")[1])["config"]["peoplePictures"])
        self.assertEqual({p["picture"] for p in self.post("/api/people", {"op": "list"})[1]["people"]}, {None})
        self.assertTrue(self.bps("people", "--pictures", "on")["pictures"]["on"])
        self.assertTrue(json.loads(self.get("/api/state")[1])["config"]["peoplePictures"])
        got = self.bps("people", "--limit", "1")
        self.assertRegex(got["people"][0]["picture"], r"^/avatar\?k=900111")
        self.assertEqual(self.bps("people", "--pictures", "clear")["pictures"]["deleted"], 1)
        self.assertEqual(self.get(sara["picture"])[0], 404)


@unittest.skipIf(os.environ.get("BPS_SKIP_UI"), "browser check skipped (--quick)")
class Browser(DashboardBase):
    @classmethod
    def setUpClass(cls):
        if not (shutil.which("node") and _pptr() and _chrome()):
            raise unittest.SkipTest("needs Node, puppeteer-core and Chrome")
        super().setUpClass()

    def test_pictures_in_a_real_browser(self):
        """People, a person's page and Leads show the saved picture as a round image; a person without one, and a
        picture that fails to load, show the first letter; Settings → Preferences switches the pictures off."""
        reset(self)
        self.assertEqual(self.get("/api/zernio")[0], 200)
        cp = self.ws / ".bps" / "cache.json"
        cp.write_text(json.dumps({**json.loads(cp.read_text(encoding="utf-8")), **seed(self, extra=3)}, ensure_ascii=False), encoding="utf-8")
        put_picture(self.ws, "900111")
        put_picture(self.ws, "900222", b"\xff\xd8\xff broken")          # omar: a file the browser cannot draw
        out = Path(os.environ.get("BPS_UI_SHOTS") or tempfile.mkdtemp(prefix="bps-ui-"))
        r = subprocess.run(["node", str(HERE / "ui_smoke.js"), self.url, str(out), _pptr(), _chrome(), "avatars"],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=300)
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1] or "{}")
        self.assertNotIn("fatal", rep, rep.get("fatal"))
        self.assertEqual(rep["errors"], [], "\n".join(rep["errors"]))
        self.assertEqual(len(rep["views"]), 2, rep)
        for v in rep["views"]:
            tag = v["tag"]
            self.assertEqual(v["sara"], {"img": True, "drawn": True, "round": True, "size": 34}, f"{tag}: the saved picture, round, the letter's size")
            self.assertEqual(v["omar"], "O", f"{tag}: a picture that cannot be drawn falls back to the letter")
            self.assertEqual(v["noura"], "N", f"{tag}: no picture: the letter")
            self.assertEqual(v["pics"], 1, f"{tag}: one picture in the list")
            self.assertTrue(v["person"]["img"] and v["person"]["size"] == 52, f"{tag}: the person's page shows it bigger: {v['person']}")
            self.assertTrue(v["leads"], f"{tag}: Leads shows it too")
            self.assertEqual(v["spill"], 0, f"{tag}: something spills past the screen")
            self.assertTrue(v["tip"], f"{tag}: the picture has a hover tip")
        v = rep["views"][0]
        self.assertEqual((v["prefOn"], v["prefOff"], v["offPics"], v["offLetter"]), ("on", "off", 0, "S"), "Preferences switches pictures off")
        self.assertTrue(v["backOn"], "and on again")
