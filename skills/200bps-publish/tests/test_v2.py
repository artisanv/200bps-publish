"""2.0 "Deck, made calm": the new look.

The user's ask (2026-12-15): "we need a completely new UI"; they picked the mix of the command deck and the calm paper,
then: "make it dark but very nice and easy in the eye" and "include them all as themes in a theme chooser. Arabic and English."
"""
from __future__ import annotations

import json
import os
import re
import shutil
import tempfile
import unittest
from pathlib import Path

import helpers
from helpers import IG
from test_people import _chrome, _pptr
from test_server import DashboardBase
from test_v123 import iso
from test_v125 import ahead, reset

UI = Path(__file__).resolve().parent.parent / "ui"
PALS = {"graphite": "dark", "ink": "dark", "olive": "dark", "paper": "light", "mist": "light", "sand": "light"}


class TheFiles(unittest.TestCase):
    def setUp(self):
        self.css = (UI / "calm.css").read_text(encoding="utf-8")
        self.js = (UI / "app.js").read_text(encoding="utf-8")
        self.html = (UI / "index.html").read_text(encoding="utf-8")

    def test_the_new_look_is_loaded_last(self):
        order = [self.html.index(f'href="{f}"') for f in ("app.css", "v2.css", "calm.css")]
        self.assertEqual(order, sorted(order), "calm.css comes after app.css and v2.css, so it wins")

    def test_the_colour_set_is_there_before_the_first_paint(self):
        head = self.html[:self.html.index("</head>")]
        self.assertIn('setAttribute("data-pal"', head, "no flash of another colour set when the page opens")
        for name in PALS:
            self.assertIn(f'"{name}"', head)

    def test_six_colour_sets_and_none_is_harsh(self):
        """No pure black ground and no pure white type: that was the complaint about the old dark mode."""
        for name, mode in PALS.items():
            self.assertRegex(self.js, rf'\["{name}", "{mode}"', f"{name} is offered in the chooser")
        grounds = re.findall(r"--bps-void:\s*(#[0-9A-Fa-f]{6})", self.css)
        texts = re.findall(r"--bps-text:\s*(#[0-9A-Fa-f]{6})", self.css)
        self.assertEqual((len(grounds), len(texts)), (6, 6), "one ground and one text colour per set")
        self.assertEqual(len(set(grounds)), 6, "six different grounds")
        for c in grounds + texts:
            self.assertNotIn(c.upper(), ("#000000", "#FFFFFF", "#08090A"), f"{c}: too harsh")
        for g in grounds:                          # what the chooser paints is what the set really is
            self.assertIn(f'"{g}"', self.js, f"the swatch of {g}")

    def test_every_set_has_a_name_and_a_tip_in_both_languages(self):
        for name in PALS:
            self.assertEqual(len(re.findall(rf"\bpal_{name}: \"", self.js)), 2, f"pal_{name}: English and Arabic")
            self.assertEqual(len(re.findall(rf"\bpal_{name}_tip: \"", self.js)), 2, f"pal_{name}_tip: English and Arabic")
        for key in ("themeSet", "sideTools", "tdyNextLbl", "tdyInH", "tdyInD", "tdyInM"):
            self.assertEqual(len(re.findall(rf"\b{key}: \"", self.js)), 2, f"{key}: English and Arabic")
        self.assertEqual(len(re.findall(r"\bthemeSet: \[", self.js)), 2, "the hover tip of Colours: English and Arabic")


class Browser(DashboardBase):
    @classmethod
    def setUpClass(cls):
        if not (shutil.which("node") and _pptr() and _chrome()):
            raise unittest.SkipTest("needs Node, puppeteer-core and Chrome")
        super().setUpClass()

    def test_the_new_look_in_a_real_browser(self):
        """English and Arabic on a wide screen, Arabic on a phone, English on a tablet: the side menu, the greeting,
        the rail, the week as cards, and all six colour sets: chosen, remembered, readable."""
        reset(self)
        self.assertEqual(self.get("/api/zernio")[0], 200)
        cp = self.ws / ".bps" / "cache.json"
        cache = json.loads(cp.read_text(encoding="utf-8"))
        px = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
        mk = lambda pid, at, cap: {"id": pid, "status": "scheduled", "caption": cap, "thumbs": [px], "video": None, "kind": "post", "count": 1,
                                   "scheduledFor": at, "createdAt": at, "updatedAt": at, "media": 1, "items": [],
                                   "platforms": [{"platform": "instagram", "status": "pending", "url": None, "publishedAt": None, "error": None, "account": "test.account", "accountId": IG}]}
        long = "A first line that is far longer than one narrow day column could ever hold without being cut or wrapped"
        cache["zposts"] = [mk("zs1", ahead(5), long), mk("zs2", ahead(29), "Tomorrow's carousel"), mk("zs3", ahead(30), "الجزء الثاني من موضوع بناء الوكلاء")] + cache.get("zposts", [])
        # one comment waiting in the Inbox, for the PIX line
        cache["comments"] = [{"id": "cmLine", "postId": "pLine", "accountId": IG, "author": "sara_kw", "authorId": "17840000000000321", "text": "How do I start with agents?",
                              "platform": "instagram", "createdAt": iso(2), "likes": 0, "hidden": False}] + cache.get("comments", [])
        cache.setdefault("commentPosts", {})["pLine"] = {"permalink": "https://www.instagram.com/p/LINE/", "caption": "The post with the comment", "thumb": px, "count": 1}
        cp.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
        notes_file = self.ws / ".bps" / "notes.jsonl"
        before = len(notes_file.read_text(encoding="utf-8").splitlines()) if notes_file.exists() else 0
        out = Path(os.environ.get("BPS_UI_SHOTS") or tempfile.mkdtemp(prefix="bps-ui-"))
        r = helpers.smoke(self.url, out, _pptr(), _chrome(), "calm", timeout=300)
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1] or "{}")
        self.assertNotIn("fatal", rep, rep.get("fatal"))
        self.assertEqual(rep["errors"], [], "\n".join(rep["errors"]))
        self.assertEqual(len(rep["views"]), 4, rep)
        for v in rep["views"]:
            tag, w, ar = v["tag"], v["w"], v["lang"] == "ar"
            sh, td = v["shell"], v["today"]
            self.assertEqual(v["first"], "dark graphite", f"{tag}: dark starts as Graphite")
            self.assertEqual((sh["spill"], v["spillEnd"]), (0, 0), f"{tag}: nothing wider than the screen")
            if w >= 1100:                                     # the side menu
                self.assertEqual((sh["tabsPos"], sh["column"], sh["side"]["shown"]), ("fixed", True, True), f"{tag}: {sh}")
                self.assertEqual(sh["tabs"]["w"], 248, f"{tag}: {sh['tabs']}")
                if ar:
                    self.assertEqual((sh["tabs"]["r"], sh["side"]["r"]), (sh["vw"], sh["vw"]), f"{tag}: Arabic: the menu is on the right")
                    self.assertLessEqual(sh["main"]["r"], sh["vw"] - 248, f"{tag}: the page starts beside the menu")
                    self.assertGreaterEqual(sh["brand"]["l"], sh["vw"] - 248, f"{tag}: the brand sits on the menu: {sh['brand']}")
                else:
                    self.assertEqual((sh["tabs"]["l"], sh["side"]["l"]), (0, 0), f"{tag}: the menu is on the left")
                    self.assertGreaterEqual(sh["main"]["l"], 248, f"{tag}: the page starts beside the menu")
                    self.assertLessEqual(sh["brand"]["r"], 248, f"{tag}: the brand sits on the menu: {sh['brand']}")
                self.assertLessEqual(sh["lastTab"], sh["sec"]["t"], f"{tag}: the tabs end above Tools: {sh}")
                self.assertEqual(sh["tools"], ["new", "image", "batch", "trials", "settings"], f"{tag}")
                self.assertTrue(sh["pix"]["shown"] and sh["pixSay"] and sh["pixState"], f"{tag}: PIX says the day and its state: {sh}")
                self.assertIs(v["settings"], True, f"{tag}: Settings in the side menu opens Settings")
            else:                                             # phones and tablets keep their own menu
                self.assertFalse(sh["side"]["shown"], f"{tag}: no side menu here")
            if w < 700:
                self.assertEqual(sh["tabsPos"], "fixed"); self.assertGreater(sh["tabs"]["t"], 700, f"{tag}: the dock stays at the bottom")
            # Today
            self.assertTrue(td["hello"] and td["mark"] and td["sub"], f"{tag}: a greeting, the marked words and a line under it: {td}")
            self.assertIn(td["mark"], td["sum"])
            self.assertEqual(td["serif"], not ar, f"{tag}: the serif voice in English, Cairo in Arabic")
            self.assertTrue(td["next"], f"{tag}: the next-post card")
            self.assertEqual(td["railBeside"], w >= 1360, f"{tag}: the rail sits beside the list only on a wide screen: {td}")
            self.assertEqual(td["rail"], "grid" if w >= 1360 else "contents", f"{tag}")
            self.assertGreaterEqual(td["nums"], 4, f"{tag}: Pro keeps its numbers: {td}")
            self.assertEqual(td["quick"], 12, f"{tag}: Pro keeps every start: {td}")
            self.assertGreaterEqual(td["posts"], 3, f"{tag}: the posts of the week: {td}")
            self.assertTrue(td["nextIn"], f"{tag}: how long until the next post: {td}")
            self.assertEqual(td["wide"], 0, f"{tag}: no post card wider than its day")
            if td["gaps"]:
                self.assertLessEqual(td["bestOut"], 1, f"{tag}: a free day's best hour stays inside its own column: out by {td['bestOut']} px")
            self.assertEqual(td["now"], 1, f"{tag}: today is marked")
            if w >= 900:
                self.assertEqual((td["days"], td["cols"]), (7, 7), f"{tag}: the week is seven columns: {td}")
                self.assertEqual(td["thumbs"], td["posts"], f"{tag}: every post card has its picture")
            else:
                self.assertEqual(td["thumbs"], 0, f"{tag}: rows, no pictures, on a phone")
            # the six colour sets
            self.assertEqual([x["name"] for x in v["pals"]], list(PALS), f"{tag}")
            for x in v["pals"]:
                self.assertEqual((x["pal"], x["theme"], x["pressed"], x["on"]), (x["name"], PALS[x["name"]], "true", 1), f"{tag}: {x}")
                self.assertGreaterEqual(x["text"], 10, f"{tag} {x['name']}: text on a card reads easily: {x}")
                self.assertGreaterEqual(x["mute"], 4.5, f"{tag} {x['name']}: small grey labels still pass: {x}")
                self.assertNotIn(x["bg"], ("rgb(0, 0, 0)", "rgb(8, 9, 10)", "rgb(255, 255, 255)"), f"{tag}: {x}")
                self.assertNotIn(x["tx"], ("rgb(255, 255, 255)", "rgb(0, 0, 0)"), f"{tag}: {x}")
                self.assertFalse(x["wide"], f"{tag}: the chooser fits: {x}")
                self.assertTrue(x["label"], f"{tag}")
            self.assertEqual(len({x["bg"] for x in v["pals"]}), 6, f"{tag}: six different grounds")
            self.assertEqual(v["pals"][-1]["saved"], "light olive sand", f"{tag}: remembered, one per mode")
            self.assertEqual((v["toDark"], v["toLight"]), ("dark ink", "light mist"), f"{tag}: light / dark comes back to the set used last")
            self.assertEqual(v["reload"], "light mist", f"{tag}: a reload opens in the chosen set")
            self.assertEqual(v["cmd"], "light sand", f"{tag}: Ctrl+K finds a set by its name: {v.get('cmdSaw')}")
            self.assertEqual(v["barKeeps"], {"typed": "zq", "window": True, "bar": True}, f"{tag}: a window that opens under the command bar leaves the keyboard with the bar")
            ct = v["calToday"]                                # the calendar's today cell is not squeezed by the Today tab's layout
            self.assertTrue(ct, f"{tag}: the calendar marks today")
            self.assertNotIn("320px", ct["cols"], f"{tag}: {ct}")
            self.assertTrue(ct["kids"] and all(k >= ct["cell"] * .6 for k in ct["kids"]), f"{tag}: everything in today's cell has the cell's width: {ct}")
            self.assertTrue(v["tip"], f"{tag}: each set says what it is")
        self.assertNotEqual(rep["views"][0]["pals"][0]["label"], rep["views"][1]["pals"][0]["label"], "the names are in Arabic too")
        # the PIX line: it acts on the thing it lands on, explains a part of the app, and never offers to change the app
        wide = [v for v in rep["views"] if v["w"] >= 1100]
        self.assertEqual(len(wide), 2)
        for v in wide:
            tag, ln, ar = v["tag"], v["line"], v["lang"] == "ar"
            po, tb, cm, cb = ln["post"], ln["tab"], ln["comment"], ln["commentBtn"]
            for name, x in ln.items():
                self.assertTrue(x.get("box"), f"{tag}: the line on {name} opens its box: {x}")
                self.assertFalse(x["box"]["spill"], f"{tag}: the box of {name} stays on screen")
                self.assertTrue(x["box"]["ask"] and x["box"]["rule"], f"{tag}: {name}: a line to ask PIX, and the rule under it")
            self.assertEqual((po["box"]["kind"], po["box"]["chipKind"]), ("post", "بوست" if ar else "Post"), f"{tag}: {po}")
            self.assertIn("far longer than one narrow day column", po["box"]["label"], f"{tag}: the post is named by its first line")
            self.assertGreaterEqual(len(po["box"]["acts"]), 3, f"{tag}: a post comes with its own actions: {po['box']['acts']}")
            self.assertTrue(any("💬" in a for a in po["box"]["acts"]) and any("⧉" in a for a in po["box"]["acts"]), f"{tag}: {po['box']['acts']}")
            self.assertIn("بوست" if ar else "Post", po["chip"], f"{tag}: the label on the line says what it is")
            self.assertTrue(po["sent"], f"{tag}: the question went to PIX")
            self.assertEqual(tb["box"]["kind"], "app", f"{tag}: {tb}")
            self.assertTrue(tb["box"]["tip"], f"{tag}: a part of the app is explained: {tb}")
            self.assertEqual(len(tb["box"]["acts"]), 1, f"{tag}: one thing to do with a tab: press it: {tb['box']['acts']}")
            self.assertEqual((tb["after"]["view"], tb["after"]["box"], tb["after"]["line"]), ("growth", False, False), f"{tag}: PIX pressed the tab: {tb['after']}")
            self.assertEqual(cm["box"]["kind"], "comment", f"{tag}: {cm}")
            self.assertIn("@sara_kw", cm["box"]["label"], f"{tag}: {cm}")
            self.assertTrue(any("↩" in a for a in cm["box"]["acts"]) and any("👤" in a for a in cm["box"]["acts"]), f"{tag}: reply and the person's page: {cm['box']['acts']}")
            self.assertEqual(cb["box"]["kind"], "comment", f"{tag}: one of its buttons still belongs to the comment: {cb}")
            self.assertTrue(cb["box"]["acts"][0].startswith("▶"), f"{tag}: the pointed button comes first: {cb['box']['acts']}")
        sent = [json.loads(x) for x in notes_file.read_text(encoding="utf-8").splitlines()[before:] if x.strip()]
        asked = [n for n in sent if (n.get("action") or {}).get("type") == "point"]
        self.assertEqual(len(asked), 2, [n.get("text") for n in sent])
        for n in asked:
            tg = n["action"]["target"]
            self.assertEqual((tg["kind"], tg["id"], tg["post"]), ("post", "zs1", "zs1"), tg)
            self.assertIn("scheduled", tg["about"]); self.assertIn("Why this hour?", n["text"])
            self.assertRegex(n["text"], r"^🎯 \[(Post|بوست): ")
        # the splash: the counter reaches 200 and becomes the name, then the greeting with the marker and PIX, then the dashboard
        sp = {(x["w"], x["lang"], x["how"]): x for x in rep["splash"]}
        self.assertEqual(len(sp), 5, rep["splash"])
        for (w, lang, how), x in sp.items():
            tag = x["tag"]
            self.assertTrue(x["there"], f"{tag}: the splash plays")
            self.assertTrue(x["usable"], f"{tag}: afterwards nothing covers the dashboard")
            if how == "click":
                self.assertTrue(0 <= x["gone"] <= 1500, f"{tag}: a click skips it: {x['gone']} ms")
                continue
            e = x["end"]
            self.assertTrue(e, f"{tag}: it was still there at its last scene")
            self.assertTrue(0 <= x["gone"] <= (3500 if how == "still" else 6000), f"{tag}: it leaves by itself: {x['gone']} ms")
            self.assertEqual((e["num"], e["ver"], e["spill"]), ("200", "v" + (UI.parent / "VERSION").read_text().strip(), 0), f"{tag}: {e}")
            self.assertEqual(e["dir"], "rtl" if lang == "ar" else "ltr", tag)
            self.assertRegex(e["hello"], r"(صباح|مساء) الخير\." if lang == "ar" else r"Good (morning|afternoon|evening)\.", tag)
            self.assertEqual(e["mark"], "يلا ننشر." if lang == "ar" else "Let's publish.", tag)
            self.assertTrue(e["markBg"].startswith("100%"), f"{tag}: the marker swept across: {e['markBg']}")
            self.assertGreater(e["name"]["w"], 20, f"{tag}: 200 became 200BPS.ai: {e['name']}")
            self.assertTrue(e["sub"] and e["subBox"]["op"] > .9, f"{tag}: the line under the greeting: {e['sub']!r}")
            for k in ("helloBox", "markBox", "subBox", "pix"):
                c = e[k]
                self.assertTrue(c["l"] >= 0 and c["r"] <= e["vw"] and c["t"] >= 0 and c["b"] <= e["vh"] + 1, f"{tag}: {k} is inside the screen: {c}")
            self.assertTrue(e["pixIn"] and e["pix"]["w"] > 80, f"{tag}: PIX is there: {e['pix']}")
            self.assertEqual(e["bg"], e["page"], f"{tag}: the splash wears the colour set of the page")
            if how == "still":
                self.assertIn("still", e["cls"], f"{tag}: reduce motion: the last frame, no animation")

    def test_z_pix_question_shows_only_what_it_has(self):
        """2026-12-15: PIX's question pop-up printed the word "null" under the text when the message had no
        "Open it" button (and again when it had no answer buttons): a missing part was appended as text."""
        self.bps("say", "--text", "Which day suits you for the Reel?", "--expect")
        out = Path(os.environ.get("BPS_UI_SHOTS") or tempfile.mkdtemp(prefix="bps-ui-"))
        r = helpers.smoke(self.url, out, _pptr(), _chrome(), "ask", timeout=120)
        rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1] or "{}")
        self.assertNotIn("fatal", rep, rep.get("fatal"))
        self.assertEqual(rep["errors"], [], "\n".join(rep["errors"]))
        self.assertEqual([a["say"] for a in rep["asks"]], ["Which day suits you for the Reel?"], rep["asks"])
        a = rep["asks"][0]
        self.assertNotRegex(a["text"], r"null|undefined", f"only real parts are shown: {a['text']!r}")
        self.assertEqual((a["opts"], a["open"], a["buttons"]), ([], False, 3), "no answer buttons, no Open it; Got it, Open chat, Send")


if __name__ == "__main__":
    unittest.main()
