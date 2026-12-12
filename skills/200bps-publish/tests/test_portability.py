"""Windows, Mac and Linux: nothing in the plugin may need a Linux/Mac-only module or command.

These run on every computer. The checks that only mean something on Windows (msvcrt locks, the
process check through kernel32) run there too: `bps.py selftest` on Windows covers them.
"""
from __future__ import annotations

import os
import re
import subprocess
import sys
import tempfile
import textwrap
import unittest
from pathlib import Path
from unittest import mock

from helpers import SKILL

CODE = sorted((SKILL / "lib").glob("*.py")) + [SKILL / "bin" / "bps.py"]


def src(p: Path) -> str:
    return p.read_text(encoding="utf-8")


class NoUnixOnlyCode(unittest.TestCase):
    def test_locks_go_through_oslock(self):
        """fcntl doesn't exist on Windows: publishing crashed there (v1.22.0)."""
        bad = [p.name for p in CODE if p.name != "oslock.py" and re.search(r"^\s*(import fcntl|import msvcrt|from fcntl)", src(p), re.M)]
        self.assertEqual(bad, [], "use lib/oslock.py for file locks")

    def test_no_signal_or_exec_without_a_windows_path(self):
        for p in CODE:
            s = src(p)
            for call in ("os.kill(", "os.execv("):
                if call in s:
                    self.assertIn('os.name == "nt"', s, f"{p.name}: {call} needs a Windows branch")
            self.assertNotRegex(s, r"os\.(fork|setsid|getuid|getpgid)\(|import (pwd|grp|resource|termios)\b", p.name)

    def test_text_is_always_utf8(self):
        """Windows reads and writes files in the local code page by default: Arabic captions broke."""
        for p in CODE:
            s = src(p)
            self.assertNotIn(".read_text()", s, f"{p.name}: read_text needs encoding='utf-8'")
            for m in re.finditer(r"text=True[^)\n]*", s):
                self.assertIn("encoding=", m.group(0), f"{p.name}: subprocess text=True needs encoding='utf-8'")
            for m in re.finditer(r"\.write_text\(([^()\n]|\([^()\n]*\))*\)", s):
                self.assertIn("encoding=", m.group(0), f"{p.name}: {m.group(0)[:60]} needs encoding='utf-8'")

    def test_paths_shown_with_forward_slashes(self):
        """Windows: str(Path) of my-projects/x was my-projects\\x; the dashboard and the checks use /."""
        bad = [p.name for p in CODE if re.search(r"str\([^()]*\.relative_to\([^()]*\)\)", src(p))]
        self.assertEqual(bad, [], "use .relative_to(...).as_posix()")

    def test_runs_on_python_39(self):
        """`X | None` in a signature fails on Python 3.9 unless annotations are postponed."""
        files = CODE + sorted((SKILL / "tests").glob("*.py")) + sorted((SKILL / "tools").glob("*.py"))
        bad = [p.name for p in files if re.search(r"(def |^\s+\w+: ).*\w \| (None|\w)", src(p), re.M)
               and "from __future__ import annotations" not in src(p)]
        self.assertEqual(bad, [], "add 'from __future__ import annotations'")

    def test_zoneinfo_only_through_store_zone(self):
        """Windows' Python has no time-zone database (no tzdata): ZoneInfo("Asia/Kuwait") raised."""
        bad = [p.name for p in CODE if p.name != "store.py" and re.search(r"from zoneinfo import ZoneInfo\b(?! *#)", src(p))
               and "from store import zone as ZoneInfo" not in src(p)]
        self.assertEqual(bad, [])


class OsLock(unittest.TestCase):
    def test_second_holder_is_refused_then_allowed(self):
        sys.path.insert(0, str(SKILL / "lib"))
        import oslock
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "x.lock"
            with subprocess.Popen([sys.executable, "-c", textwrap.dedent(f"""
                import sys, time; sys.path.insert(0, {str(SKILL / 'lib')!r}); import oslock
                f = open({str(path)!r}, "a+"); oslock.lock(f); print("held", flush=True); sys.stdin.readline()
                oslock.unlock(f)""")], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding="utf-8") as holder:
                try:
                    self.assertEqual(holder.stdout.readline().strip(), "held")
                    with open(path, "a+") as f:
                        self.assertFalse(oslock.lock(f, block=False), "a second publish must be refused while the first runs")
                    holder.stdin.write("\n"); holder.stdin.flush(); holder.wait(10)
                    with open(path, "a+") as f:
                        self.assertTrue(oslock.lock(f, block=False))
                        oslock.unlock(f)
                finally:
                    if holder.poll() is None:
                        holder.kill()


class TimeZonesWithoutTzdata(unittest.TestCase):
    def test_zone_falls_back_instead_of_crashing(self):
        sys.path.insert(0, str(SKILL / "lib"))
        import store
        from datetime import datetime, timezone
        from zoneinfo import ZoneInfoNotFoundError
        with mock.patch("zoneinfo.ZoneInfo", side_effect=ZoneInfoNotFoundError("no tzdata")):
            self.assertIs(store.zone("UTC"), timezone.utc)
            kw = store.zone("Asia/Kuwait")
            self.assertIsNotNone(datetime.now(kw).utcoffset())        # this computer's own clock
            self.assertFalse(store.zones_ok("Asia/Kuwait"))
        self.assertTrue(store.zones_ok("Asia/Kuwait"))


class PythonOnEveryComputer(unittest.TestCase):
    def test_python_commands_per_os(self):
        sys.path.insert(0, str(SKILL / "lib"))
        import store
        self.assertEqual(store.python_cmds(windows=False), ["python3"])
        self.assertEqual(store.python_cmds(windows=True), ["python3", "python", "py -3"])

    def test_doctor_gives_this_computers_install_command(self):
        sys.path.insert(0, str(SKILL / "lib"))
        import doctor
        for plat, key, word in (("win32", "windows", "winget"), ("darwin", "mac", "brew"), ("linux", "linux", "apt")):
            with mock.patch.object(doctor.sys, "platform", plat):
                self.assertEqual(doctor._os_key(), key)
                for tool in ("python", "ffmpeg"):
                    self.assertIn(word, doctor.INSTALL[tool][key], f"{tool} on {key}")

    def test_skill_tells_claude_to_find_and_offer_python3(self):
        s = (SKILL / "SKILL.md").read_text(encoding="utf-8")
        for need in ("py -3 --version", "winget install -e --id Python.Python.3.12", "brew install python", "sudo apt install python3",
                     "only on their yes"):
            self.assertIn(need, s)


if __name__ == "__main__":
    unittest.main()


class StrictSelfTest(unittest.TestCase):
    def test_strict_fails_on_a_skipped_check(self):
        """On GitHub the self-test runs with --strict on Windows, Mac and Linux: a missing helper (Chrome, Node,
        ffmpeg) used to skip the browser and Reel checks without anyone noticing."""
        r = subprocess.run([sys.executable, str(SKILL / "bin" / "bps.py"), "selftest", "--help"],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60)
        self.assertIn("--strict", r.stdout)
        code = src(SKILL / "bin" / "bps.py")
        self.assertIn('getattr(args, "strict", False) and res.skipped', code, "a skipped check must fail a --strict run")
        from test_ui import _chrome
        body = src(SKILL / "tests" / "test_ui.py")
        for needle in ("chrome.exe", "msedge.exe", "/Applications/Google Chrome.app", "BPS_BROWSER"):
            self.assertIn(needle, body, f"the browser checks must find the browser on every system ({needle})")
        self.assertTrue(callable(_chrome))


class TimesEndingInZ(unittest.TestCase):
    """Python 3.9 and 3.10 refuse '2030-01-04T10:00:00Z' in datetime.fromisoformat (3.11+ take it), so
    `bps.py schedule …Z` failed there. Found by the GitHub run on Windows with Python 3.9."""

    def test_every_time_reader_takes_a_trailing_z(self):
        ok = ('replace("Z", "+00:00")', "[:16]")
        known = {"batch.py": ["datetime.fromisoformat(at) <"]}          # `at` comes out of to_iso(), never with a Z
        bad = []
        for p in CODE:
            for n, line in enumerate(src(p).splitlines(), 1):
                if "datetime.fromisoformat(" in line and not any(x in line for x in ok) \
                        and not any(k in line for k in known.get(p.name, [])):
                    bad.append(f"{p.name}:{n}: {line.strip()[:90]}")
        self.assertEqual(bad, [], "a time from the user or Zernio may end in Z:\n" + "\n".join(bad))

    def test_the_way_it_is_read_works_on_this_python(self):
        from datetime import datetime, timezone
        d = datetime.fromisoformat("2030-01-04T10:00:00Z".replace("Z", "+00:00"))
        self.assertEqual(d, datetime(2030, 1, 4, 10, tzinfo=timezone.utc))

