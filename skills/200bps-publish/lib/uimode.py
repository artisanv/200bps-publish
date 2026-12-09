"""Simple or Pro: how much of the dashboard shows.

Simple shows the everyday path (Today, a post, its time, the Inbox) and hides the advanced tools
(hook A/B tests, recycling, Stories from a post, Trial Reels, the Profile view, Interactions,
the change list). Pro shows everything. Nothing is switched off: Simple only hides buttons,
and Pro is one click away (Today, Settings → Preferences, or Ctrl+K).

A new workspace starts Simple. A workspace that already has posts (someone who has been using
the dashboard) starts Pro, so nobody loses a tool after an update. The choice is kept in
.bps/config.json → ui.mode.
"""
from __future__ import annotations

from store import config, read_log, save_config, state_dir

MODES = ("simple", "pro")


def _used_before() -> bool:
    try:
        if any((state_dir() / "plans").glob("*.json")):
            return True
    except OSError:
        pass
    try:
        return bool(read_log())
    except Exception:
        return False


def get() -> str:
    cfg = config()
    m = (cfg.get("ui") or {}).get("mode")
    if m in MODES:
        return m
    m = "pro" if _used_before() else "simple"
    if (state_dir() / "config.json").exists():      # never create the config before `init` does (it writes the defaults)
        cfg.setdefault("ui", {})["mode"] = m
        save_config(cfg)
    return m


def set_mode(mode: str) -> str:
    mode = str(mode or "").strip().lower()
    if mode not in MODES:
        raise ValueError("Mode is simple or pro.")
    cfg = config()
    cfg.setdefault("ui", {})["mode"] = mode
    save_config(cfg)
    return mode
