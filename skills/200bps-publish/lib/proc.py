"""Helper programs (ffmpeg, ffprobe, the headless browser, the unpacker) run politely:

- at low CPU priority, so a render or an unpack never makes the dashboard or the computer sluggish;
- with a time limit, always;
- in their own process group, so when the limit hits (or the run fails) the whole family is ended:
  a headless browser starts helpers of its own, and killing only the parent left them running.
"""
from __future__ import annotations

import os
import shutil
import signal
import subprocess


def _end_family(p: subprocess.Popen) -> None:
    try:
        if os.name == "nt":
            subprocess.run(["taskkill", "/PID", str(p.pid), "/T", "/F"], capture_output=True, timeout=15)
        else:
            os.killpg(p.pid, signal.SIGKILL)
    except Exception:
        try:
            p.kill()
        except Exception:
            pass


def run(cmd: list[str], timeout: float, low: bool = True, check: bool = False) -> subprocess.CompletedProcess:
    """Like subprocess.run with captured UTF-8 text output, under the three rules above."""
    cmd = [str(c) for c in cmd]
    kw: dict = {"stdout": subprocess.PIPE, "stderr": subprocess.PIPE, "text": True, "encoding": "utf-8", "errors": "replace",
                "stdin": subprocess.DEVNULL}
    if os.name == "nt":
        kw["creationflags"] = 0x00000200 | (0x00004000 if low else 0)      # new process group | below-normal priority
    else:
        kw["start_new_session"] = True
        if low and shutil.which("nice"):
            cmd = ["nice", "-n", "10", *cmd]
    p = subprocess.Popen(cmd, **kw)
    try:
        out, err = p.communicate(timeout=timeout)
    except subprocess.TimeoutExpired:
        _end_family(p)
        try:
            p.communicate(timeout=10)
        except Exception:
            pass
        raise
    except BaseException:
        _end_family(p)
        raise
    if os.name != "nt":
        try:                                    # helpers the program left behind (a browser's children)
            os.killpg(p.pid, signal.SIGKILL)
        except (ProcessLookupError, PermissionError, OSError):
            pass
    r = subprocess.CompletedProcess(cmd, p.returncode, out, err)
    if check and p.returncode != 0:
        raise subprocess.CalledProcessError(p.returncode, cmd, out, err)
    return r
