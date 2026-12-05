"""One file lock for every computer: fcntl on Linux and Mac, msvcrt on Windows.

    with open(path, "a+") as f:
        if not oslock.lock(f, block=False): ...busy...
        try: ... finally: oslock.unlock(f)
"""
from __future__ import annotations

import time

try:                                    # Linux, Mac
    import fcntl
    msvcrt = None
except ImportError:                     # Windows
    fcntl = None
    import msvcrt


def lock(f, block: bool = True, wait: float = 10.0) -> bool:
    """Lock an open file. block=False: give up at once if someone else holds it (returns False)."""
    if fcntl:
        try:
            fcntl.flock(f.fileno(), fcntl.LOCK_EX | (0 if block else fcntl.LOCK_NB))
            return True
        except BlockingIOError:
            return False
    end = time.time() + (wait if block else 0)
    while True:
        try:
            f.seek(0)
            msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
            return True
        except OSError:
            if time.time() >= end:
                return False
            time.sleep(0.02)


def unlock(f) -> None:
    try:
        if fcntl:
            fcntl.flock(f.fileno(), fcntl.LOCK_UN)
        else:
            f.seek(0)
            msvcrt.locking(f.fileno(), msvcrt.LK_UNLCK, 1)
    except OSError:
        pass
