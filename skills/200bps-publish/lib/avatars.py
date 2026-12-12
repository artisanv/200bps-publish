"""Profile pictures for People and Leads, kept on this computer (.bps/avatars).

Instagram gives a person's picture only when that person has messaged the account (Meta's rule: no picture
for someone who only commented or only looked), and the link it gives stops working after a few days. So the
pictures are read from the DM thread list once a day, in the background, and each one is saved here; the
dashboard shows the saved copy, and the first letter for everyone else. LinkedIn and Facebook do give a
commenter's picture, so those come from the comments the dashboard already keeps.

The only requests are Zernio's thread list and the network's own picture link. Nothing about these people is
sent to any other service. `bps.py people --pictures now|on|off|clear`, or Settings → Preferences."""
from __future__ import annotations

import hashlib
import os
import re
import threading
import time
import urllib.request
from pathlib import Path
from urllib.parse import parse_qs, quote, urlparse

import jobs
import zcache
from store import config, read_json, save_config, state_dir, write_json

DAY = 86400
READ_EVERY = DAY            # the thread list is read for pictures this often
RETRY = 600                 # after a read (or a failed one), the next try waits this long, also for "Read again"
KEEP = 14 * DAY             # a saved picture is fetched again after this long: people change them
MAX_BYTES = 1024 * 1024     # a profile picture is a few KB; anything bigger is not one
MAX_PAGES = 40              # 50 threads a page
MAX_NEW = 600               # pictures saved in one run
HOSTS = (".cdninstagram.com", ".fbcdn.net", ".fbsbx.com", ".licdn.com")     # the networks' own picture servers, nothing else
_NAME = re.compile(r"^[0-9a-f]{16}\.(jpg|png|webp)$")
_RUN = {"on": False}
_LOCK = threading.Lock()


def _dir() -> Path:
    return state_dir() / "avatars"


def _index() -> dict:
    x = read_json(_dir() / "index.json", {}) or {}
    if not isinstance(x.get("pics"), dict):
        x["pics"] = {}
    return x


def _save_index(idx: dict) -> None:
    _dir().mkdir(parents=True, exist_ok=True)
    write_json(_dir() / "index.json", idx)


def enabled() -> bool:
    return (config().get("people") or {}).get("pictures", True) is not False


def set_enabled(on: bool) -> dict:
    cfg = config()
    cfg.setdefault("people", {})["pictures"] = bool(on)
    save_config(cfg)
    return status()


def allowed(url) -> bool:
    """Only an https link on one of the networks' own picture servers is ever fetched."""
    try:
        u = urlparse(str(url or ""))
        host, port = (u.hostname or "").lower(), u.port
    except ValueError:
        return False
    return u.scheme == "https" and not u.username and not port and any(host.endswith(h) for h in HOSTS)


def expired(url, now: float | None = None) -> bool:
    """Instagram's picture links carry their own end time (oe=, hex seconds): a dead one is never asked for."""
    oe = (parse_qs(urlparse(str(url or "")).query).get("oe") or [""])[0]
    try:
        return int(oe, 16) < (now or time.time())
    except ValueError:
        return False


def _kind(data: bytes) -> str | None:
    """The file type by its first bytes: only real JPEG, PNG or WebP pictures are kept."""
    if data[:3] == b"\xff\xd8\xff":
        return ".jpg"
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return ".png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    return None


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):            # a picture link that sends us elsewhere is not followed
        return None


def _get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept": "image/*"})
    with urllib.request.build_opener(_NoRedirect).open(req, timeout=10) as r:
        return r.read(MAX_BYTES + 1)


def save(key, url) -> str | None:
    """Fetch one picture and keep it. Returns its file name, or None when there is nothing to keep."""
    key = str(key or "")
    if not key or not allowed(url) or expired(url):
        return None
    try:
        data = _get(str(url))
    except Exception:
        return None
    ext = _kind(data)
    if not ext or len(data) > MAX_BYTES:
        return None
    d = _dir()
    d.mkdir(parents=True, exist_ok=True)
    name = hashlib.sha1(key.encode("utf-8")).hexdigest()[:16] + ext
    tmp = d / (name + ".tmp")
    tmp.write_bytes(data)
    os.replace(tmp, d / name)
    return name


def _files() -> set:
    try:
        return {f for f in os.listdir(_dir()) if _NAME.match(f)}
    except OSError:
        return set()


def have() -> dict:
    """{person id: the dashboard's own address of the saved picture}. Empty when pictures are switched off."""
    if not enabled():
        return {}
    files = _files()
    return {k: f"/avatar?k={quote(str(k), safe='')}&v={int(v.get('ts') or 0)}"
            for k, v in _index()["pics"].items() if isinstance(v, dict) and v.get("f") in files}


def file(key) -> Path | None:
    """The saved picture of one person, or None. The name comes from the index and is checked: never a path from outside."""
    v = _index()["pics"].get(str(key or "")) or {}
    name = str(v.get("f") or "")
    f = _dir() / name
    return f if _NAME.match(name) and f.is_file() else None


def _from_threads(z, aid: str) -> dict:
    """{participant id: picture link} from every page of one account's DM thread list."""
    out, cursor = {}, None
    for _page in range(MAX_PAGES):
        jobs.check()
        r = z.get("/inbox/conversations", accountId=aid, limit=50, **({"cursor": cursor} if cursor else {})) or {}
        for cv in r.get("data") or []:
            if cv.get("participantId") and cv.get("participantPicture"):
                out[str(cv["participantId"])] = cv["participantPicture"]
        pg = r.get("pagination") or {}
        cursor = pg.get("nextCursor") or pg.get("cursor")
        if not pg.get("hasMore") or not cursor:
            break
    return out


def _from_comments() -> dict:
    """{author id: picture link} from the comments the dashboard already keeps (no request). Your own replies are left out."""
    out: dict = {}

    def walk(c):
        f = c.get("from") or {}
        if not f.get("isOwner") and f.get("id") and (f.get("picture") or f.get("profilePicture")):
            out[str(f["id"])] = f.get("picture") or f.get("profilePicture")
        for r in c.get("replies") or []:
            if isinstance(r, dict):
                walk(r)

    for v in zcache.each("comments"):
        for c in (v or {}).get("rows") or []:
            if isinstance(c, dict):
                walk(c)
    return out


def read(force: bool = False) -> dict:
    """Read the pictures now (on this thread) and save the new ones. Without force, at most once a day."""
    if not enabled():
        return status()
    idx = _index()
    now = time.time()
    if not force and now - float(idx.get("read") or 0) < READ_EVERY:
        return status()
    idx["tried"] = int(now)
    _save_index(idx)
    from zernio import Zernio
    z = Zernio()
    cache = read_json(state_dir() / "cache.json", {}) or {}
    accounts = sorted({str(a.get("id")) for a in cache.get("accounts") or [] if a.get("platform") in ("instagram", "facebook") and a.get("id")})
    urls = _from_comments()
    jobs.here(step="DM threads")
    for aid in accounts:
        urls.update(_from_threads(z, aid))
    files, pics, saved = _files(), idx["pics"], 0
    todo = [(k, u) for k, u in urls.items()
            if not (k in pics and pics[k].get("f") in files and now - float(pics[k].get("ts") or 0) < KEEP)][:MAX_NEW]
    jobs.here(total=len(todo), done=0, step="Saving pictures")
    try:
        for i, (k, u) in enumerate(todo):
            jobs.check()
            name = save(k, u)
            if name:
                pics[k] = {"f": name, "ts": int(now)}
                saved += 1
            if i % 20 == 19:
                jobs.here(done=i + 1)
        idx["read"], idx["seen"] = int(now), len(urls)
    finally:
        with _LOCK:
            _save_index(idx)
    return {**status(), "saved": saved}


def refresh(force: bool = False) -> bool:
    """Start a read in the background when one is due (once a day; with force, when the last try is 10 minutes old).
    Returns True when a read started. The People list never waits for it."""
    if not enabled() or _RUN["on"]:
        return False
    idx = _index()
    now = time.time()
    if now - float(idx.get("tried") or 0) < RETRY:
        return False
    if not force and now - float(idx.get("read") or 0) < READ_EVERY:
        return False
    _RUN["on"] = True

    def run():
        try:
            with jobs.job("avatars", "Reading profile pictures", estimate=30, step="DM threads"):
                read(force=True)
        except BaseException:                       # stopped, no key, Zernio down: the letters stay, the next day tries again
            pass
        finally:
            _RUN["on"] = False

    threading.Thread(target=run, daemon=True, name="avatars").start()
    return True


def status() -> dict:
    idx = _index()
    files = _files()
    return {"on": enabled(), "reading": bool(_RUN["on"]), "have": sum(1 for v in idx["pics"].values() if isinstance(v, dict) and v.get("f") in files),
            "read": idx.get("read") or None, "seen": idx.get("seen")}


def clear() -> dict:
    """Delete every saved picture (they are read again on the next day's look, unless pictures are switched off)."""
    n = 0
    for f in _files() | {"index.json"}:
        try:
            (_dir() / f).unlink()
            n += f != "index.json"
        except OSError:
            pass
    return {**status(), "deleted": n}
