"""Shared set-up for the self-tests: a throwaway workspace + the fake Zernio.

Every test runs the real plugin code (the CLI as a subprocess, or the dashboard
server) inside a temporary folder, pointed at tests/fake_zernio.py. Nothing
touches the user's workspace, keys or Zernio account.
"""
from __future__ import annotations

import base64
import json
import os
os.environ.setdefault("BPS_UPDATE_URL", "off")              # in-process tests never ask GitHub either
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILL = HERE.parent
BPS = SKILL / "bin" / "bps.py"
sys.path.insert(0, str(SKILL / "lib"))
sys.path.insert(0, str(HERE))

from fake_zernio import ACCOUNTS, IG, LI, PROFILE, FakeZernio  # noqa: E402

# a 1×1 px JPEG
JPEG = base64.b64decode(
    "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/"
    "wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==")


def have(cmd: str) -> bool:
    return shutil.which(cmd) is not None


def smoke(url: str, out, pptr: str, chrome: str, mode: str | None = None, timeout: int = 300, before_retry=None):
    """Run tests/ui_smoke.js (the browser checks) and return the finished process.

    Now and then a test machine gives a browser that stops answering (GitHub's Mac machines: a different check each
    time, the same code green on the next run). ui_smoke.js reports that as {"hang": true, "fatal": where}; such a
    run, or one that passes the time limit, is tried once more, after `before_retry()` has put back what the first
    try may have changed. A report with errors is never tried again: only a browser that went silent is.
    """
    cmd = ["node", str(HERE / "ui_smoke.js"), url, str(out), pptr, chrome] + ([mode] if mode else [])
    for attempt in (1, 2):
        why = ""
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
        except subprocess.TimeoutExpired:
            if attempt == 2:
                raise
            why = f"no answer in {timeout} s"
        else:
            try:
                rep = json.loads((r.stdout.strip().splitlines() or ["{}"])[-1])
            except ValueError:
                rep = {}
            if not (attempt == 1 and isinstance(rep, dict) and rep.get("hang")):
                return r
            why = str(rep.get("fatal"))
        print(f"\nui_smoke {mode or 'tabs'}: {why}; trying once more", file=sys.stderr, flush=True)
        if before_retry:
            before_retry()


class Workspace(unittest.TestCase):
    """A fresh workspace + fake Zernio per test class."""

    @classmethod
    def setUpClass(cls):
        cls.fz = FakeZernio()
        cls.ws = Path(tempfile.mkdtemp(prefix="bps-test-"))
        (cls.ws / ".env").write_text(f"ZERNIO_API_KEY=sk_test_{'0' * 40}\nZERNIO_BASE_URL={cls.fz.base}\n")
        (cls.ws / ".bps").mkdir()
        (cls.ws / ".bps" / "config.json").write_text(json.dumps({
            "language": "en", "timezone": "Asia/Kuwait", "platforms": ["instagram", "linkedin"], "profile_id": PROFILE,
            "accounts": {"instagram": {"id": IG, "username": "test.account"}, "linkedin": {"id": LI, "username": "Test Person"}},
            "keywords": ["Claude Code"], "instagram": {"trial_reels": False, "trial_graduation": "SS_PERFORMANCE"},
            "ui": {"mode": "pro"},          # an existing user: every tool shows (test_v125 checks how a new workspace starts)
        }))
        cls.env = {**os.environ, "BPS_WORKSPACE": str(cls.ws), "ZERNIO_BASE_URL": cls.fz.base,
                   "ZERNIO_API_KEY": f"sk_test_{'0' * 40}", "PYTHONDONTWRITEBYTECODE": "1",
                   "BPS_UPDATE_URL": "off"}                                  # the self-test never asks GitHub

    @classmethod
    def tearDownClass(cls):
        cls.fz.close()
        shutil.rmtree(cls.ws, ignore_errors=True)

    # ---- helpers
    def bps(self, *args, ok: bool | None = True, timeout: int = 120) -> dict:
        """Run the real CLI. ok=True: must succeed; ok=False: must fail; None: either."""
        r = subprocess.run([sys.executable, str(BPS), *args], cwd=self.ws, env=self.env,
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
        try:
            out = json.loads(r.stdout) if r.stdout.strip().startswith("{") else {"raw": r.stdout}
        except json.JSONDecodeError:
            out = {"raw": r.stdout}
        out["_code"], out["_err"] = r.returncode, r.stderr[-2000:]
        if ok is True:
            self.assertEqual(r.returncode, 0, f"bps {' '.join(args)} failed: {r.stdout[-1500:]} {r.stderr[-1500:]}")
        elif ok is False:
            self.assertNotEqual(r.returncode, 0, f"bps {' '.join(args)} should have been refused: {r.stdout[-800:]}")
        return out

    def post_folder(self, name: str, caption: str, li_caption: str | None = None, video: bool = False) -> Path:
        d = self.ws / "my-posts" / name
        d.mkdir(parents=True, exist_ok=True)
        (d / "caption.txt").write_text(caption, encoding="utf-8")
        if li_caption:
            (d / "caption.linkedin.txt").write_text(li_caption, encoding="utf-8")
        if video:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=black:s=1080x1920:d=3:r=30",
                            "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", "3", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                            "-c:a", "aac", "-shortest", str(d / "clip.mp4")], check=True)
            (d / "cover.jpg").write_bytes(JPEG)
        else:
            (d / "photo.jpg").write_bytes(JPEG)
        return d

    def plan(self) -> dict:
        import importlib
        os.environ["BPS_WORKSPACE"] = str(self.ws)
        import plan as plans
        importlib.reload(plans)
        return plans.load(plans.current_id())


CAPTION = ("Claude Code ينشر لك على خمس منصات 🚀\n\nسطر ثاني قصير.\nوسطر ثالث.\n\n"
           "تابعنا وعلّق «publish» ويوصلك الرابط بالخاص 🎁\nشنو أول بوست بتجهزه؟ 👇\n\n#ClaudeCode #AI #Kuwait")
LI_CAPTION = ("Claude Code publishes to five networks.\n\nShort lines, a takeaway.\n\n"
              "Get it here: https://github.com/example/repo\n\nWhat would you post first?\n\n#ClaudeCode #AI")


def ig_comment(cid: str, user: str | None, text: str, minute: int, replies: list | None = None, owner: bool = False,
               parent: str | None = None, stub: bool = False) -> dict:
    """One Instagram comment as Zernio sends it (invented people). `parent` makes it the copy inside a
    thread's replies; `stub` is that copy when the reply is also a row of its own: no author, isOwner false."""
    frm = {"isOwner": False} if stub else {"id": "9" + cid, "name": user, "username": user, "isOwner": owner} if user else {"isOwner": owner}
    c = {"id": cid, "message": text, "createdTime": f"2026-11-18T{6 + minute // 60:02d}:{minute % 60:02d}:00+0000", "from": frm,
         "likeCount": 0, "replyCount": len(replies or []), "platform": "instagram", "url": f"https://www.instagram.com/p/X/c/{cid}/",
         "replies": replies or [], "isHidden": False, "canReply": True, "canDelete": True, "canHide": True, "isLiked": False}
    if parent:
        c["parentId"] = parent
    return c
