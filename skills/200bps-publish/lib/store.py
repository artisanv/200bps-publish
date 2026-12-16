"""Workspace state: where config, plans, logs and snapshots live.

Everything user-specific is stored in the *workspace* (the folder the user
runs the skill from), never inside the skill folder. That keeps the skill
shareable and keeps secrets out of it.

    <workspace>/.env                 ZERNIO_API_KEY=...   (user writes this)
    <workspace>/.bps/config.json     answers from the setup wizard
    <workspace>/.bps/plans/*.json    one plan per post folder analysed
    <workspace>/.bps/log.jsonl       every publish + report, append-only
    <workspace>/.bps/snapshot.json   last-visit numbers for "since last visit"
    <workspace>/.bps/ideas.json      idea bank written by the agent
"""
from __future__ import annotations

import json
import os
import threading
import time
from pathlib import Path

SKILL_DIR = Path(__file__).resolve().parent.parent
VERSION = (SKILL_DIR / "VERSION").read_text(encoding="utf-8").strip() if (SKILL_DIR / "VERSION").exists() else "0.0.0"


def zone(name: str | None = None):
    """A time zone by name ("Asia/Kuwait"). Windows' Python has no time-zone database unless the small
    `tzdata` package is installed; then UTC stays UTC and any other name falls back to this computer's
    own clock, so nothing crashes (doctor says so and how to add it)."""
    from datetime import datetime, timezone
    from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
    try:
        return ZoneInfo(name or "UTC")
    except (ZoneInfoNotFoundError, ValueError, OSError):
        if (name or "UTC").upper() in ("UTC", "ETC/UTC", "GMT", "Z"):
            return timezone.utc
        return datetime.now().astimezone().tzinfo


def python_cmds(windows: bool | None = None) -> list[str]:
    """How Python 3 is called on this computer: python3 on Linux and Mac; on Windows python3 is often
    missing (or opens the Microsoft Store), so python and the py launcher count too."""
    if windows is None:
        windows = os.name == "nt"
    return ["python3", "python", "py -3"] if windows else ["python3"]


def zones_ok(name: str | None = None) -> bool:
    from zoneinfo import ZoneInfo
    try:
        ZoneInfo(name or "Asia/Kuwait")
        return True
    except Exception:
        return False
_BUILD = [0.0, ""]


def build_id() -> str:
    """Build number: the time of the newest change to the skill's own files
    (YYYYMMDD.HHMM, local time), so every edit shows up as a new build."""
    import time as _t
    if _t.time() - _BUILD[0] < 30 and _BUILD[1]:
        return _BUILD[1]
    newest = 0.0
    for sub in ("lib", "ui", "bin", "templates"):
        for f in (SKILL_DIR / sub).rglob("*"):
            if f.is_file() and "__pycache__" not in f.parts:
                newest = max(newest, f.stat().st_mtime)
    for f in ("SKILL.md", "VERSION"):
        if (SKILL_DIR / f).exists():
            newest = max(newest, (SKILL_DIR / f).stat().st_mtime)
    _BUILD[:] = [_t.time(), _t.strftime("%Y%m%d.%H%M", _t.localtime(newest))]
    return _BUILD[1]


_WS: dict[str, Path] = {}


def workspace() -> Path:
    """The project folder. A command run from a folder inside it (a post folder, the plugin's own folder…)
    still means the project: the nearest folder above that is set up (.bps/config.json) wins. Without
    that, `watch` listened in the wrong place and dashboard notes waited for ever."""
    env = os.environ.get("BPS_WORKSPACE")
    if env:
        return Path(env).resolve()
    cwd = os.getcwd()
    hit = _WS.get(cwd)
    if hit is None:
        here = Path(cwd).resolve()
        hit = here
        if not (here / ".bps" / "config.json").is_file():
            home = Path.home().resolve()
            for up in here.parents:
                if up == home or up == Path(up.anchor):
                    break
                if (up / ".bps" / "config.json").is_file():
                    hit = up
                    break
        _WS[cwd] = hit
    return hit


def state_dir() -> Path:
    d = workspace() / ".bps"
    (d / "plans").mkdir(parents=True, exist_ok=True)
    return d


def load_env() -> dict:
    """Read KEY=VALUE lines from <workspace>/.env without printing them."""
    env = {}
    p = workspace() / ".env"
    if p.exists():
        for line in p.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    for k in ("ZERNIO_API_KEY", "ZERNIO_BASE_URL"):
        if os.environ.get(k):
            env[k] = os.environ[k]
    return env


def read_json(path: Path, default=None):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return default


def write_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(f"{path.suffix}.{os.getpid()}.{threading.get_ident()}.tmp")   # one per writer: no clashes
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    for i in range(40):                 # Windows: a reader holding the file blocks the swap for a moment
        try:
            tmp.replace(path)
            return
        except PermissionError:
            if os.name != "nt" or i == 39:
                raise
            time.sleep(0.025)


_CHANGE_LOCK = threading.RLock()


def change_json(path: Path, change) -> dict:
    """Read a state file whole, change it, write it back, one writer at a time in this program.
    Several modules keep their own keys in one file (.bps/inbox.json: comment marks, DM drafts, the conversations
    you opened, your last look at Interactions): a writer that saved only the keys it knows wiped the others."""
    with _CHANGE_LOCK:
        data = read_json(path, None)
        if not isinstance(data, dict):
            data = {}
        change(data)
        write_json(path, data)
        return data


def drop_cache() -> None:
    """Something changed in Zernio (a post made, moved, edited, cancelled…): forget the cached
    numbers. The stamp also tells a refresh that is already running that what it read may be
    older than the change, so summary.build reads again instead of saving the old list."""
    d = state_dir()
    try:
        (d / "cache.dirty").write_text(repr(time.time()), encoding="utf-8")
    except OSError:
        pass
    (d / "cache.json").unlink(missing_ok=True)


def config() -> dict:
    return read_json(state_dir() / "config.json", {}) or {}


def save_config(cfg: dict) -> None:
    write_json(state_dir() / "config.json", cfg)


def append_log(entry: dict) -> None:
    entry = {"ts": int(time.time()), **entry}
    with open(state_dir() / "log.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")


def read_log() -> list[dict]:
    p = state_dir() / "log.jsonl"
    if not p.exists():
        return []
    out = []
    for line in p.read_text(encoding="utf-8").splitlines():
        try:
            out.append(json.loads(line))
        except json.JSONDecodeError:
            pass
    return out
