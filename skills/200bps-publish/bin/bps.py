#!/usr/bin/env python3
"""200BPS Publish command line. The agent drives this; the user rarely types it.

    bps.py doctor [--offline]            readiness checks (JSON)
    bps.py init                          create .env / .bps/config.json from the examples
    bps.py accounts                      list connected Zernio accounts (for setup)
    bps.py sync                          refresh the Zernio mirror (analytics, best time...)
    bps.py jobs                          what is running in the background, with % done
    bps.py analyze <folder> [--platforms instagram,linkedin] [--from "Content OS"]   (--from: another app sent it → 📥 Incoming)
    bps.py update [--on|--off]           is a newer 200bps Publish on GitHub? (the dashboard checks once a day)
    bps.py incoming [--clear PLAN_ID|done]   posts other apps sent (the dashboard's 📥 Incoming tray), oldest first
    bps.py recheck                       re-run checks + score on the current plan
    bps.py schedule best|now|<ISO time>  set when the current plan goes out
    bps.py ready                         mark the plan "awaiting_approval" (shows in dashboard)
    bps.py preview                       print the exact request body (no upload, no publish)
    bps.py publish --confirm             publish/schedule. Only after the user says yes in chat
    bps.py dm --confirm                  create the DM gift automation. Only after a yes
    bps.py icebreakers get | set <file.json> --confirm
    bps.py report [--plan ID]            post results (48h+ after publishing) into the log
    bps.py cover frames [--video FILE] [-n 6]      candidate frames from the Reel (or another video)
    bps.py cover use frame:N | design:N | FILE [--at SEC]   make it the 1080x1920 cover
    bps.py cover design --headline TEXT [--kicker TEXT] [--bg frame:N|FILE] [--html FILE]
    bps.py cover clear
    bps.py ask --question TEXT [--kind choice|text|frames|publish] [--option X ...] [--timeout S]
                                         dashboard pop-up; blocks until answered (run in background)
    bps.py suggest --platform instagram[,linkedin] --file NEW.txt --reason "..." [--reason ...]
                                         before/after caption fix; applies only on approve/edit (run in background)
    bps.py reschedule --post ID --at ISO [--confirm]   move a scheduled Zernio post (dashboard request)
    bps.py revert --id CHANGE_ID          put one recorded change back (before publishing)
    bps.py undo-step cover|time|gift|check  undo the latest change behind a journey step
    bps.py history                       list recorded changes on the current post
    bps.py undo --platform P             restore the caption before the last applied fix
    bps.py answer ID TEXT [--note TEXT]  record the user's chat answer (first answer wins)
    bps.py watch [--timeout S]           wait for dashboard notes/requests (run in background; restart after handling)
    bps.py notes [--mark-read [--ids A,B]]  notes the user typed in the dashboard; --mark-read marks only the ones you were shown
    bps.py say --to ID --status working|done|failed --text "…"   live status of one note in the dashboard
    bps.py allow-publish [--yes]         let Claude Code run publish/dm itself (adds 2 exact allow rules; ask the user first)
    bps.py connect PLATFORM              print the sign-in link to connect instagram or linkedin in Zernio
    bps.py clear                         start fresh: set the current post aside (nothing is deleted)
    bps.py set PLATFORM.SETTING VALUE    e.g. set instagram.firstComment "..." (history + undo + re-check)
    --plan ID (on schedule, set, ready, recheck, suggest, rewrite, revert, undo, history, publish, dm, cover, abtest, ask):
                                         change that post; the post open in the dashboard is never switched
    bps.py batch scan                    list post folders in the workspace (for batch scheduling)
    bps.py batch prepare FOLDER ...      analyse several folders (the current post is not changed)
    bps.py batch suggest --count N [--start YYYY-MM-DD] [--every D | --days 0,3,5] [--mode best|fixed] [--hour H]
    bps.py batch run --file ITEMS.json --confirm   schedule [{"plan","at"}] in Zernio. Only after the user says go
    bps.py cancel --post ID --confirm     cancel a scheduled post in Zernio (or unpublish where allowed). Only after the user says yes
    bps.py recycle list                  your best published posts Zernio can recycle (from your own results)
    bps.py recycle hooks --post ID --file F.json [--note ".."]   save new caption versions (a JSON list) for the user to review
    bps.py recycle state --post ID       read the post's recycling from Zernio
    bps.py recycle on --post ID --every 2 --unit week [--times 4] [--file F.json] --confirm   start (only after the user's go)
    bps.py recycle off --post ID         stop recycling
    bps.py rewrite --file V.json [--note ".."]   one caption per network ({"linkedin": "...", ...}) for the user to review
    bps.py abtest hook --file B.txt [--note ".."]   save hook B (full caption) for the open Reel's A/B test
    bps.py abtest start --confirm        create both Instagram Trial Reels (only after the user's go)
    bps.py abtest list | results --test ID   tests and their results (skip rate, watch time, reach)
    bps.py cache [--clear]                               what is kept of Zernio's answers between refreshes; --clear empties it
    bps.py profile [--account ID] [--cursor C]           your live posts on a network, newest first (picture, likes, comments)
    bps.py profile post --post ID [--account ID]         one post's comments as a conversation
    bps.py profile comment --post ID --text "..." --confirm   your own comment on a post. Only after the user's yes for that exact text
    bps.py activity [--fresh]                            interactions now: message threads that wait for you, and mentions
    bps.py dms list [--unread] | read --thread ID        direct messages: threads, and one thread's last messages (marks nothing read)
    bps.py dms draft --thread ID --text "..."            a reply draft the user sees and sends in the dashboard
    bps.py dms send --thread ID --text "..." --confirm   send a DM reply. Only after the user's yes for that exact text
    bps.py dms seen --thread ID                          mark a thread read (the person sees "Seen"). Only when the user asks
    bps.py story options --post ID        a post's slides and the networks a Story of it can go to
    bps.py story post --post ID [--slides 1,3] [--networks instagram,facebook] [--at with|now|2026-12-10T19:30] --confirm
                                          the post's own photo/video as a Story (one per slide). Only after the user's go
    bps.py story list                     Stories made from posts
    bps.py trial list | advice           Instagram Reels not published yet, their Trial state and advice
    bps.py trial set --post ID [--off] [--graduation SS_PERFORMANCE|MANUAL] --confirm
    bps.py trial due | live | done --post ID --as shared|keep|again|undo   live Trial Reels: tracker + 3-day reminder
                                         Trial on/off for a waiting Reel (only after the user's yes for that post)
    bps.py cancel --draft PLAN_ID        set a never-uploaded draft aside (.bps/trash; the folder is untouched)
    bps.py dashboard [--no-open] [--port N]
    bps.py version
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(SKILL / "lib"))
os.environ.setdefault("PYTHONUTF8", "1")            # child processes read and write UTF-8 on Windows too
for _s in (sys.stdout, sys.stderr):                 # Arabic in the output never crashes a Windows console
    try:
        _s.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass

import accounts as acct  # noqa: E402
import cover as covers  # noqa: E402
import doctor  # noqa: E402
import hitl  # noqa: E402
import plan as plans  # noqa: E402
import store  # noqa: E402
import suggest  # noqa: E402
import summary  # noqa: E402
from zernio import Zernio, ZernioError  # noqa: E402


def emit(data) -> None:
    print(json.dumps(data, ensure_ascii=False, indent=2, default=str))


def need_plan() -> dict:
    p = plans.load()
    if not p:
        sys.exit("No current plan. Run: bps.py analyze <folder>")
    return p


def main() -> None:
    ap = argparse.ArgumentParser(prog="bps.py", description="200BPS Publish")
    sub = ap.add_subparsers(dest="cmd", required=True)
    d = sub.add_parser("doctor"); d.add_argument("--offline", action="store_true")
    sub.add_parser("init")
    sub.add_parser("accounts")
    sub.add_parser("sync")
    a = sub.add_parser("analyze"); a.add_argument("folder"); a.add_argument("--platforms")
    a.add_argument("--from", dest="source", default="", help="the app that sent this post (shows in the 📥 Incoming tray)")
    upd = sub.add_parser("update"); upd.add_argument("--off", action="store_true"); upd.add_argument("--on", action="store_true")
    inc = sub.add_parser("incoming"); inc.add_argument("--clear", default="", help="PLAN_ID, or 'done' for every scheduled one")
    sub.add_parser("recheck")
    s = sub.add_parser("schedule"); s.add_argument("when")
    sub.add_parser("ready")
    sub.add_parser("preview")
    p = sub.add_parser("publish"); p.add_argument("--confirm", action="store_true")
    m = sub.add_parser("dm"); m.add_argument("--confirm", action="store_true")
    i = sub.add_parser("icebreakers"); i.add_argument("action", choices=["get", "set"]); i.add_argument("file", nargs="?"); i.add_argument("--confirm", action="store_true")
    r = sub.add_parser("report"); r.add_argument("--plan")
    cv = sub.add_parser("cover"); cv.add_argument("action", choices=["frames", "use", "design", "clear"]); cv.add_argument("target", nargs="?")
    cv.add_argument("--video"); cv.add_argument("-n", type=int, default=6); cv.add_argument("--at", type=float)
    cv.add_argument("--headline"); cv.add_argument("--kicker", default=""); cv.add_argument("--bg"); cv.add_argument("--html"); cv.add_argument("--handle")
    q = sub.add_parser("ask"); q.add_argument("--question", required=True); q.add_argument("--kind", default="choice", choices=list(hitl.KINDS))
    q.add_argument("--option", action="append", default=[]); q.add_argument("--no-text", action="store_true"); q.add_argument("--placeholder", default="")
    q.add_argument("--context", default=""); q.add_argument("--id"); q.add_argument("--timeout", type=int, default=900); q.add_argument("--no-wait", action="store_true")
    sg = sub.add_parser("suggest"); sg.add_argument("--platform", required=True); sg.add_argument("--file", required=True)
    sg.add_argument("--reason", action="append", default=[]); sg.add_argument("--timeout", type=int, default=900)
    sg.add_argument("--check", action="append", default=[], help="check id(s) this fixes (links dashboard fix requests)")
    rs = sub.add_parser("reschedule"); rs.add_argument("--post", required=True); rs.add_argument("--at", required=True); rs.add_argument("--confirm", action="store_true")
    rv = sub.add_parser("revert"); rv.add_argument("--id", required=True)
    us = sub.add_parser("undo-step"); us.add_argument("step", choices=["cover", "time", "gift", "check"])
    sub.add_parser("history")
    ud = sub.add_parser("undo"); ud.add_argument("--platform", required=True)
    an = sub.add_parser("answer"); an.add_argument("id"); an.add_argument("text"); an.add_argument("--note", default=""); an.add_argument("--edited", default="")
    sy = sub.add_parser("say", help="message the user in the dashboard (pop-up they can answer)")
    sy.add_argument("--text", required=True); sy.add_argument("--to", default="", help="the note id this answers")
    sy.add_argument("--option", action="append", default=[]); sy.add_argument("--expect", action="store_true", help="needs an answer")
    sy.add_argument("--open", default="", help='JSON: a dashboard window to open ready, e.g. {"kind":"paste","post":ID,"day":"2026-11-27","time":"11:00","nets":["instagram"]}; add "noTrial":true (a Trial Reel copied as a normal Reel) or "gift":true (the gift box ticked)')
    sy.add_argument("--status", default="", choices=["", "working", "done", "failed"],
                    help="with --to: working = show this step under the note (no pop-up); done/failed = close it with this text")
    sub.add_parser("thread")
    wt = sub.add_parser("watch"); wt.add_argument("--timeout", type=int, default=3600)
    nt = sub.add_parser("notes"); nt.add_argument("--mark-read", action="store_true"); nt.add_argument("--all", action="store_true"); nt.add_argument("--ids", default="", help="comma-separated note ids to mark read (default: the ones watch/notes showed you)")
    ap_ = sub.add_parser("allow-publish"); ap_.add_argument("--yes", action="store_true")
    cn = sub.add_parser("connect"); cn.add_argument("platform")
    sub.add_parser("clear")
    st_ = sub.add_parser("set"); st_.add_argument("path"); st_.add_argument("value")
    db = sub.add_parser("dashboard"); db.add_argument("--no-open", action="store_true"); db.add_argument("--port", type=int, default=4217)
    sub.add_parser("version")
    stt = sub.add_parser("selftest", help="run the offline self-tests (fake Zernio, throwaway workspace; never touches your account)")
    stt.add_argument("--quick", action="store_true", help="skip the browser check"); stt.add_argument("-v", action="store_true")
    stt.add_argument("--strict", action="store_true", help="fail when any check was skipped (a helper such as Chrome, Node or ffmpeg is missing)")
    sub.add_parser("jobs")
    rw = sub.add_parser("rewrite"); rw.add_argument("--file", required=True); rw.add_argument("--note", default=""); rw.add_argument("--check", action="append", default=[])
    ab = sub.add_parser("abtest"); ab.add_argument("action", choices=["hook", "start", "list", "results"])
    ab.add_argument("--file", default=""); ab.add_argument("--note", default=""); ab.add_argument("--test", default=""); ab.add_argument("--confirm", action="store_true")
    chp = sub.add_parser("cache"); chp.add_argument("--clear", action="store_true")
    dmp = sub.add_parser("dms"); dmp.add_argument("action", choices=["list", "read", "send", "draft", "seen"]); dmp.add_argument("--thread", default="")
    dmp.add_argument("--account", default=""); dmp.add_argument("--text", default=""); dmp.add_argument("--limit", type=int, default=30)
    dmp.add_argument("--unread", action="store_true"); dmp.add_argument("--confirm", action="store_true")
    pfp = sub.add_parser("profile"); pfp.add_argument("action", nargs="?", default="grid", choices=["grid", "post", "comment"])
    pfp.add_argument("--account", default=""); pfp.add_argument("--cursor", default=""); pfp.add_argument("--post", default="")
    pfp.add_argument("--text", default=""); pfp.add_argument("--confirm", action="store_true")
    acp = sub.add_parser("activity"); acp.add_argument("--fresh", action="store_true")
    tdp = sub.add_parser("today", help="everything that needs the user now + the next 7 days")
    tdp.add_argument("--quick", action="store_true", help="don't read the DM list from Zernio")
    ldp = sub.add_parser("leads", help="everyone who asked for a DM gift: got it, follows, opened the link")
    ldp.add_argument("--fresh", action="store_true"); ldp.add_argument("--show", default="all", choices=["all", "got", "clicked", "follows", "waiting"])
    ldp.add_argument("--gift", default=""); ldp.add_argument("--q", default=""); ldp.add_argument("--csv", default="", help="save the rows as a CSV file")
    ldp.add_argument("--limit", type=int, default=50)
    ppp = sub.add_parser("people", help="everyone who left a trace (comment, reply, gift, DM, mention): who, their Instagram id, which posts")
    ppp.add_argument("--fresh", action="store_true"); ppp.add_argument("--show", default="all", choices=["all", "fans", "waiting", "quiet", "repeat", "new", "follows", "dm", "gift", "starred", "customers"])
    ppp.add_argument("--post", default="", help="only who touched this post (its id on the network)"); ppp.add_argument("--q", default="")
    ppp.add_argument("--sort", default="active", choices=["active", "new", "score"]); ppp.add_argument("--csv", default="", help="save the rows as a CSV file")
    ppp.add_argument("--limit", type=int, default=50)
    ppp.add_argument("--pictures", default="", choices=["", "now", "on", "off", "clear"],
                     help="profile pictures kept on this computer: read them now, switch them on or off, or delete them")
    pn = sub.add_parser("person", help="one person: everything they did, and your marks (star, note, tags, customer)")
    pn.add_argument("--key", required=True, help="their Instagram id, or @username"); pn.add_argument("--star", action="store_true"); pn.add_argument("--unstar", action="store_true")
    pn.add_argument("--note", default=None); pn.add_argument("--tags", default=None, help="comma-separated; an empty string clears them")
    pn.add_argument("--customer", action="store_true"); pn.add_argument("--not-customer", dest="not_customer", action="store_true")
    pn.add_argument("--value", default=None, help="what they paid (a number), with --customer")
    fnp = sub.add_parser("fans", help="top fans: alerts (a top fan waits for a reply) or thanks (who can be thanked today, and how)")
    fnp.add_argument("action", nargs="?", default="alerts", choices=["alerts", "thanks"])
    sub.add_parser("offers", help="what each DM gift brought: views, asked, got, follows, opened the link, customers")
    whp = sub.add_parser("why", help="what your best posts share that your weakest don't (your own results)"); whp.add_argument("--platform", default="")
    hkp = sub.add_parser("hooks", help="hook library: your first lines, best first; keep, add (PIX), drop")
    hkp.add_argument("action", nargs="?", default="list", choices=["list", "add", "keep", "drop", "idea"]); hkp.add_argument("--text", default="")
    hkp.add_argument("--file", default="", help="add: a JSON list of hooks"); hkp.add_argument("--id", default=""); hkp.add_argument("--note", default="")
    hkp.add_argument("--platform", default=""); hkp.add_argument("--limit", type=int, default=20)
    srp = sub.add_parser("series", help="series planner: list, slots (days and hours), save (PIX's plan), part (mark one), drop")
    srp.add_argument("action", nargs="?", default="list", choices=["list", "slots", "save", "part", "drop"]); srp.add_argument("--file", default="")
    srp.add_argument("--id", default=""); srp.add_argument("--n", type=int, default=0); srp.add_argument("--status", default="drafted")
    srp.add_argument("--count", type=int, default=5); srp.add_argument("--start", default=""); srp.add_argument("--every", type=int, default=2)
    srp.add_argument("--hour", type=int, default=20); srp.add_argument("--idea", default="")
    wkp = sub.add_parser("weekly", help="the last 7 days on one page (HTML + PDF in .bps/reports)")
    wkp.add_argument("--lang", default="", choices=["", "en", "ar"]); wkp.add_argument("--no-pdf", dest="no_pdf", action="store_true")
    wkp.add_argument("--list", dest="list_", action="store_true", help="the reports made so far, newest first")
    mdp = sub.add_parser("mode", help="dashboard mode: simple (everyday tools) or pro (everything)")
    mdp.add_argument("mode", nargs="?", default="", choices=["", "simple", "pro"])
    stp = sub.add_parser("story"); stp.add_argument("action", choices=["options", "post", "list"]); stp.add_argument("--post", default="")
    stp.add_argument("--slides", default="1"); stp.add_argument("--networks", default="instagram"); stp.add_argument("--at", default="with")
    stp.add_argument("--confirm", action="store_true")
    tr = sub.add_parser("trial"); tr.add_argument("action", choices=["list", "advice", "set", "due", "live", "done"]); tr.add_argument("--as", dest="answer", default=""); tr.add_argument("--post", default="")
    tr.add_argument("--off", action="store_true"); tr.add_argument("--graduation", default="SS_PERFORMANCE"); tr.add_argument("--confirm", action="store_true")
    rc = sub.add_parser("recycle"); rc.add_argument("action", choices=["list", "hooks", "state", "on", "off"]); rc.add_argument("--post", default="")
    rc.add_argument("--file", default=""); rc.add_argument("--note", default=""); rc.add_argument("--every", type=int, default=0)
    rc.add_argument("--unit", default="week", choices=["week", "month"]); rc.add_argument("--times", type=int, default=0); rc.add_argument("--confirm", action="store_true")
    rc.add_argument("--start", default="", help="first repost date (ISO); default today")
    cx = sub.add_parser("cancel"); cx.add_argument("--post"); cx.add_argument("--draft"); cx.add_argument("--confirm", action="store_true")
    hd = sub.add_parser("handled", help="a failed post you already dealt with: stop showing it as needing attention (local mark)")
    hd.add_argument("--post", default=""); hd.add_argument("--undo", action="store_true")
    im = sub.add_parser("image"); im.add_argument("action", choices=["gen", "models", "list", "set", "copy", "prompt", "claude", "project", "projects"])
    im.add_argument("--html", action="append", default=[], help="claude: one HTML design file per image (rendered at the shape's size)")
    im.add_argument("--refresh", action="store_true", help="models: ask OpenAI for the model list now")
    im.add_argument("--prompt", default=""); im.add_argument("--ref", action="append", default=[])
    im.add_argument("--model", default=""); im.add_argument("--shape", default="", choices=["", "square", "tall", "wide", "auto", "story"])
    im.add_argument("--quality", default="", choices=["", "draft", "standard", "best"]); im.add_argument("--n", type=int, default=0)
    im.add_argument("--id", default=""); im.add_argument("--to", default=""); im.add_argument("--note", default="")
    im.add_argument("--edit", default="", help="gen: change this picture (workspace path) as --prompt says")
    im.add_argument("--name", default="", help="project: the project (folder) name")
    im.add_argument("--project", default="", help="project: add to this existing project folder (my-projects/…)")
    im.add_argument("--carousel", action="store_true", help="gen: --n slides that go together (one set, in order), not --n tries of one image")
    ix = sub.add_parser("inbox", help="Inbox: list waiting comments, save Claude's reply drafts")
    ix.add_argument("action", choices=["waiting", "draft", "drop", "hide-gifted", "show-gifted", "hide-replied", "show-replied"]); ix.add_argument("--comment", default=""); ix.add_argument("--text", default="")
    bt_ = sub.add_parser("batch"); bt_.add_argument("action", choices=["scan", "prepare", "suggest", "run"]); bt_.add_argument("folders", nargs="*")
    bt_.add_argument("--count", type=int, default=0); bt_.add_argument("--start", default=""); bt_.add_argument("--every", type=int, default=1)
    bt_.add_argument("--days", default=""); bt_.add_argument("--mode", default="best", choices=["best", "fixed"]); bt_.add_argument("--hour", type=int, default=20)
    bt_.add_argument("--file"); bt_.add_argument("--confirm", action="store_true")
    for name in ("recheck", "schedule", "ready", "preview", "publish", "dm", "cover", "suggest", "revert", "undo-step",
                 "history", "undo", "set", "rewrite", "abtest", "ask"):         # --plan ID: change that post, not the open one
        sub.choices[name].add_argument("--plan", default="", help="the post to work on (default: the one open in the dashboard)")
    args = ap.parse_args()

    try:
        if getattr(args, "plan", None) and args.cmd != "report":
            plans.pin(args.plan)
        run(args)
    except (ZernioError, PermissionError, ValueError, RuntimeError) as e:
        emit({"ok": False, "error": str(e)})
        sys.exit(1)


def run(args) -> None:
    c = args.cmd
    if c == "selftest":                 # runs before anything touches this workspace
        return run_selftest(args)
    if c not in ("dashboard", "watch"):
        try:
            hitl.active()          # the dashboard shows "Claude is working" while commands run
        except Exception:
            pass
    if c == "version":
        print(store.VERSION)
    elif c == "doctor":
        emit(doctor.run(online=not args.offline))
    elif c == "init":
        ws, made = store.workspace(), []
        if not (ws / ".env").exists():
            shutil.copy(store.SKILL_DIR / ".env.example", ws / ".env"); made.append(".env")
        os.chmod(ws / ".env", 0o600)                     # owner-only, always
        cfg_p = store.state_dir() / "config.json"
        if not cfg_p.exists():
            shutil.copy(store.SKILL_DIR / "config.example.json", cfg_p); made.append(".bps/config.json")
        gi = ws / ".gitignore"
        lines = gi.read_text(encoding="utf-8").splitlines() if gi.exists() else []
        add = [x for x in (".env", ".bps/") if x not in lines]
        if add:
            gi.write_text("\n".join(lines + add) + "\n", encoding="utf-8"); made.append(".gitignore (+" + ", ".join(add) + ")")
        emit({"ok": True, "created": made, "next": "Open the dashboard and paste the Zernio API key in the 'Connect Zernio' card (Settings → Keys). Never paste it into the chat. Then ask the user whether Claude may run the publish command itself (bps.py allow-publish)."})
    elif c == "accounts":
        emit([{"id": x.get("_id"), "platform": x.get("platform"), "username": x.get("username"),
               "profileId": (x.get("profileId") or {}).get("_id") if isinstance(x.get("profileId"), dict) else x.get("profileId"),
               "followers": x.get("followersCount"), "active": x.get("isActive"),
               "needsReconnection": x.get("needsReconnection")} for x in Zernio().accounts()])
    elif c == "sync":
        s = summary.build(force=True)
        emit({"ok": s.get("ok"), "error": s.get("error"), "warnings": s.get("warnings"),
              "followers": (s.get("followers") or {}).get("current"), "posts": len(s.get("posts") or []),
              "besttime": {k: (s.get("besttime") or {}).get(k) for k in ("basis", "sample", "slots", "note", "next_at")}})
    elif c == "analyze":
        import archive
        if archive.is_archive(args.folder) or archive.archives_in(Path(args.folder)):
            posts = archive.resolve(args.folder)
            if len(posts) > 1:
                emit({"ok": True, "archive": args.folder, "posts": [str(d) for d in posts],
                      "next": "Several posts: run 'batch prepare' with these folders, or analyze one."})
                return
            args.folder = str(posts[0])
        import batch
        source = plans.source_of(args.folder, args.source)          # another app (Content OS…) sent it: 📥 Incoming tray
        args.folder = str(batch.import_folder(Path(args.folder)))     # a folder outside the project is copied into my-posts/
        rec = acct.reconcile(acct.live(Zernio()) if Zernio().configured else None)
        pl = plans.analyze(args.folder, args.platforms.split(",") if args.platforms else None, connected=rec["connected"])
        if source:
            plans.mark_incoming(pl, source)
        out = _brief(pl)
        if source:
            out["incoming"] = {"from": source, "waiting": [x["id"] for x in plans.incoming_list() if x["state"] != "scheduled"]}
        out["accounts"] = {"auto_selected": rec["auto"], "skipped_not_connected": pl.get("skipped_platforms", []), "notes": rec["notes"]}
        emit(out)
    elif c == "recheck":
        pl = need_plan(); plans.recheck(pl); plans.save(pl); emit(_brief(pl))
    elif c == "schedule":
        pl = need_plan()
        if args.when == "now":
            pl["schedule"] = {"mode": "now"}
        elif args.when == "best":
            bt = pl.get("bestTime") or {}
            if bt.get("basis") != "data" or not bt.get("next_at"):
                raise ValueError("No data-backed best time yet. Ask the user for a time, or use 'now'.")
            pl["schedule"] = {"mode": "best", "at": bt["next_at"]}
        else:
            from datetime import datetime
            datetime.fromisoformat(args.when.replace("Z", "+00:00"))     # Python 3.9/3.10 refuse a trailing Z
            pl["schedule"] = {"mode": "at", "at": args.when}
        plans.recheck(pl); plans.save(pl); emit({"ok": True, "schedule": pl["schedule"]})
    elif c == "ready":
        pl = need_plan(); plans.recheck(pl)
        missing = [p for p in pl["platforms"] if not (store.config().get("accounts", {}).get(p) or {}).get("id")]
        if missing:
            rec = acct.reconcile(acct.live(Zernio()))
            missing = [p for p in pl["platforms"] if p not in rec["connected"]]
            if missing:
                raise ValueError("No connected account selected for: " + ", ".join(missing) + ". Run setup (accounts) or remove that platform.")
        if pl["blocking"]:
            raise ValueError("Fix blocking checks first: " + "; ".join(x["msg"] for x in pl["blocking"]))
        pl["status"] = "awaiting_approval"; plans.save(pl); emit({"ok": True, "status": pl["status"]})
    elif c == "preview":
        pl = need_plan(); emit(plans.build_body(pl, Zernio(), dry=True))
    elif c == "rewrite":
        import rewrite
        vs = json.loads(Path(args.file).read_text(encoding="utf-8"))
        if not isinstance(vs, dict):
            raise ValueError('Give a JSON object: {"instagram": "...", "linkedin": "..."}.')
        r = rewrite.save(need_plan(), vs, args.note, via="claude", checks_fixed=args.check)
        hitl.say(f"✨ {len(r['rows'])} versions, one per network, are ready. Review them in the Post tab (Versions per network).")
        emit({"ok": True, "rows": [{k: x[k] for k in ("platform", "scoreBefore", "scoreAfter", "chars", "max", "newIssues")} for x in r["rows"]],
              "next": "The user uses all, some or none in the dashboard."})
    elif c == "abtest":
        import abtest
        a = args.action
        if a == "hook":
            if not args.file:
                raise ValueError("Give --file with hook B's full caption.")
            ab_ = abtest.setup(need_plan(), Path(args.file).read_text(encoding="utf-8"), via="claude")
            hitl.say("🅰🅱 Hook B is ready in the Hook test window." + (f" {args.note}" if args.note else ""))
            emit({"ok": True, "abtest": ab_})
        elif a == "start":
            if not args.confirm:
                raise PermissionError("A hook test posts two Trial Reels: only after the user's go for this exact test (--confirm).")
            emit(abtest.start(need_plan(), "go", via="chat"))
        elif a == "list":
            emit(abtest.tests())
        elif a == "results":
            emit(abtest.results(args.test))
    elif c == "cache":                         # what is kept of Zernio's answers between refreshes (lib/zcache.py)
        import zcache
        from zernio import traffic
        if args.clear:                         # the next refresh reads everything again
            n = zcache.drop()
            store.drop_cache()
            emit({"ok": True, "cleared": n})
        else:
            emit({"ok": True, **zcache.summary(), "goodFor": {k: f"{v // 60} min" for k, v in zcache.TTL.items()}, "traffic": traffic()})
    elif c == "dms":
        import dms
        if args.action == "list":              # threads, newest first (--unread: only unread ones)
            emit({"ok": True, **dms.threads(args.limit, unread=args.unread, fresh=True, wait=True)})
        elif args.action == "read":            # the last messages of one thread; marks nothing as read
            emit({"ok": True, **dms.read(args.thread, args.account, args.limit)})
        elif args.action == "draft":           # a reply draft the user sees in the dashboard and sends themselves
            emit({"ok": True, **dms.save_draft(args.thread, args.text)})
        elif args.action == "seen":            # the other person sees "Seen": only when the user asks
            emit({"ok": True, **dms.mark_read(args.thread, args.account)})
        else:                                  # send: a private message to a real person, only after the user's yes for this exact text
            if not args.confirm:
                raise PermissionError("A DM reply goes to a real person: only after the user's yes for this exact text (--confirm).")
            acc = args.account or ((store.config().get("accounts") or {}).get("instagram") or {}).get("id") or ""
            emit({"ok": True, **dms.send(args.thread, acc, args.text, via="chat")})
    elif c == "profile":                       # your live posts on a network, as the dashboard's Profile view shows them
        import profile_view
        acc = args.account
        if args.action == "grid":
            emit({"ok": True, **profile_view.grid(acc, args.cursor, fresh=True)})
        else:
            acc = acc or next((a["id"] for a in profile_view.accounts()), "")
            if args.action == "post":          # one post's comments as a conversation
                emit({"ok": True, **profile_view.thread(args.post, acc, fresh=True)})
            else:                              # comment: public, only after the user's yes for this exact text
                if not args.confirm:
                    raise PermissionError("A comment is public: only after the user's yes for this exact text (--confirm).")
                emit({"ok": True, **profile_view.comment(args.post, acc, args.text)})
    elif c == "today":                         # what needs the user now (the Today tab), most urgent first
        import today
        emit({"ok": True, **today.build(messages=not args.quick)})
    elif c == "leads":                         # Inbox → Leads: who asked for a gift, got it, follows, opened the link
        import leads
        data = leads.build(fresh=args.fresh)
        rows = leads.pick(data, args.show, args.gift, args.q)
        if args.csv:
            out = Path(args.csv).expanduser()
            out.write_text(leads.csv_text(rows), encoding="utf-8")
            emit({"ok": True, "saved": str(out), "rows": len(rows), "totals": data["totals"]})
        else:
            emit({"ok": True, "totals": data["totals"], "partial": data["partial"], "gifts": data["gifts"], "shown": len(rows),
                  "people": [{k: v for k, v in p.items() if k != "gifts"} | {"words": sorted({g["word"] for g in p["gifts"] if g["word"]})[:5]}
                             for p in rows[:max(0, args.limit)]]})
    elif c == "people" and args.pictures:      # profile pictures (only people who messaged the account have one)
        import avatars
        import jobs
        how = args.pictures
        if how == "now":
            with jobs.job("avatars", "Reading profile pictures", estimate=30, step="DM threads"):
                res = avatars.read(force=True)
        else:
            res = avatars.clear() if how == "clear" else avatars.set_enabled(how == "on")
        emit({"ok": True, "pictures": res,
              "note": "Instagram shares a picture only for people who messaged the account. Saved in .bps/avatars on this computer."})
    elif c == "people":                        # Inbox → People: who left a trace on the account, and on which posts
        import people
        data = people.build(fresh=args.fresh)
        rows = people.pick(data, args.show, args.post, args.q, args.sort)
        if args.csv:
            out = Path(args.csv).expanduser()
            out.write_text(people.csv_text(rows, data["posts"]), encoding="utf-8")
            emit({"ok": True, "saved": str(out), "rows": len(rows), "totals": data["totals"]})
        else:
            emit({"ok": True, "totals": data["totals"], "partial": data["partial"], "shown": len(rows),
                  "note": "Instagram names no one who only looked; these are the people who did something you can see.",
                  "posts": [{k: x.get(k) for k in ("id", "nid", "zid", "platform", "line", "url", "views", "reach", "likes", "comments", "saves", "shares", "people", "actions")}
                            for x in data["posts"][:20]],          # counts only: no network names who liked, saved or viewed
                  "stories": [{k: v for k, v in s.items() if k != "thumb"} for s in data.get("stories", [])[:20]],
                  "people": [{k: v for k, v in p.items() if k not in ("events", "key")} | {"lastWords": [e["text"] for e in p["events"][:3] if e.get("text")]}
                             for p in rows[:max(0, args.limit)]]})
    elif c == "person":                        # one person's page; marks are the user's own and stay local
        import people
        kw = {}
        if args.star or args.unstar:
            kw["star"] = bool(args.star)
        if args.note is not None:
            kw["note"] = args.note
        if args.tags is not None:
            kw["tags"] = [t for t in args.tags.split(",") if t.strip()]
        if args.customer or args.not_customer:
            kw["customer"] = bool(args.customer)
        if args.value is not None:
            kw["value"] = args.value
        one = people.person(args.key)
        if not one:
            raise ValueError("No such person in the list. Try `people --q NAME` first.")
        if kw:
            people.mark(one["key"], **kw)
            one = people.person(one["key"])
        emit({"ok": True, "person": one})
    elif c == "fans":                          # top fans: who waits for a reply, or how each can be thanked today
        import people
        if args.action == "thanks":
            emit({"ok": True, "fans": people.thanks(),
                  "note": "Draft only: `dms draft` for via=dm, `inbox draft` for via=comment. The user sends each one."})
        else:
            emit({"ok": True, "alerts": people.alerts()})
    elif c == "offers":
        import offers
        emit({"ok": True, **offers.build(),
              "note": "Customers and money are the user's own marks (person --customer --value); nothing is inferred from clicks."})
    elif c == "why":
        import insight
        emit({"ok": True, **insight.why(platform=args.platform or None),
              "note": "A pattern in the top and bottom posts, not proof. Quote n with every fact."})
    elif c == "hooks":
        import hooks
        if args.action == "add":               # PIX's new hooks land in the library, marked as PIX's
            items = json.loads(Path(args.file).read_text(encoding="utf-8")) if args.file else ([args.text] if args.text else [])
            if not isinstance(items, list) or not items:
                raise ValueError("Give --file with a JSON list of hooks, or --text.")
            made = [hooks.keep(str(x.get("text") if isinstance(x, dict) else x), "pix", note=args.note) for x in items[:20]]
            hitl.say(f"🪝 {len(made)} new hooks are in your Hook library.")
            emit({"ok": True, "added": made})
        elif args.action == "keep":
            emit({"ok": True, "kept": hooks.keep(args.text, "me", note=args.note)})
        elif args.action == "drop":
            emit({"ok": hooks.drop(args.id)})
        elif args.action == "idea":            # a first line into the idea bank (local; nothing is posted)
            emit({"ok": True, **hooks.to_idea(args.text, args.platform or None)})
        else:
            emit({"ok": True, **hooks.library(platform=args.platform or None, limit=args.limit)})
    elif c == "series":
        import series
        if args.action == "slots":
            emit({"ok": True, "slots": series.slots(args.count, args.start, args.every, args.hour)})
        elif args.action == "save":            # the plan PIX wrote; nothing is scheduled by it
            if not args.file:
                raise ValueError("Give --file with the series as JSON: {title, idea, parts: [{title, hook, outline, cta, format, at}]}.")
            sr = series.save(json.loads(Path(args.file).read_text(encoding="utf-8")), args.idea)
            hitl.say(f"🧩 Your series “{sr['title']}” is ready: {len(sr['parts'])} posts with dates, in the Series planner.")
            emit({"ok": True, "series": sr, "next": "The user sees it in Growth → Series planner. Nothing is scheduled."})
        elif args.action == "part":
            emit({"ok": True, "series": series.set_part(args.id, args.n, args.status)})
        elif args.action == "drop":
            emit({"ok": series.drop(args.id)})
        else:
            emit({"ok": True, "series": series.list_series()})
    elif c == "weekly":
        import weekly
        if args.list_:
            emit({"ok": True, "reports": [{**x, "html": str(weekly.reports_dir() / (x["name"] + ".html")),
                                           "pdf": str(weekly.reports_dir() / (x["name"] + ".pdf")) if x["pdf"] else None} for x in weekly.listing()]})
        else:
            r = weekly.make(args.lang or ("ar" if store.config().get("language") == "ar" else "en"), pdf=not args.no_pdf)
            emit({"ok": True, "html": r["html"], "pdf": r["pdf"], "note": r["note"], "data": r["data"]})
    elif c == "mode":                          # Simple or Pro dashboard
        import uimode
        emit({"ok": True, "mode": uimode.set_mode(args.mode) if args.mode else uimode.get()})
    elif c == "activity":                      # Interactions: message threads and mentions now; comments are in `bps.py inbox`
        import activity
        emit({"ok": True, **activity.check(fresh=args.fresh)})
    elif c == "story":
        import story
        if args.action == "options":           # the post's slides, its networks, Stories already made from it
            emit({"ok": True, **story.options(args.post)})
        elif args.action == "list":
            emit({"ok": True, "stories": story.made()})
        else:                                  # post: public, only after the user's go for these exact slides and time
            if not args.confirm:
                raise PermissionError("A Story goes public: only after the user's go for this exact post, slides and time (--confirm).")
            items = [int(x) - 1 for x in str(args.slides or "1").split(",") if x.strip()]     # 1 = the first slide
            mode = "now" if args.at == "now" else "with" if args.at in ("", "with") else "at"
            emit({"ok": True, **story.create(args.post, items, [n for n in args.networks.split(",") if n], mode, args.at, "go", via="chat")})
    elif c == "trial":
        import trial
        if args.action == "list":
            emit({"ok": True, "items": trial.candidates()})
        elif args.action == "advice":
            emit({"ok": True, **trial.advice()})
        elif args.action == "due":            # live Trial Reels 3+ days old, not answered yet
            emit({"ok": True, "items": trial.due()})
        elif args.action == "live":           # the tracker: every live Trial Reel, days as a trial, views, your answer
            emit({"ok": True, "items": trial.live()})
        elif args.action == "done":           # --post ID --as shared|keep|again|undo
            emit(trial.remind_done(args.post, args.answer))
        else:
            if not args.confirm:
                raise PermissionError("Trial Reel changes a post that goes public: only after the user's yes for this exact post (--confirm).")
            it = next((i for i in trial.candidates() if i["id"] == args.post), None)
            if not it:                              # the post list may have been cleared (e.g. right after a caption edit): refresh once
                summary.build(force=True)
                it = next((i for i in trial.candidates() if i["id"] == args.post), None)
            if not it:
                raise ValueError("No Instagram Reel waiting to go out with that id (bps.py trial list).")
            emit(trial.apply([{"id": it["id"], "where": it["where"], "trial": not args.off, "graduation": args.graduation}], "edit", via="chat"))
    elif c == "recycle":
        import recycle
        a = args.action
        vs = json.loads(Path(args.file).read_text(encoding="utf-8")) if args.file else []
        if a == "list":
            emit(recycle.best())
        elif a == "hooks":
            if not args.post or not vs:
                raise ValueError("Give --post ID and --file with a JSON list of new caption versions.")
            d = recycle.save_variations(args.post, vs, args.note, via="claude")
            hitl.say(f"♻ {len(d['variations'])} new versions are ready in the Recycle window. Review them, then type go to start.")
            emit({"ok": True, "draft": d, "next": "The user sees them in the dashboard's Recycle window and starts it with a typed go."})
        elif a == "state":
            emit(recycle.state(args.post))
        elif a == "on":
            if not args.confirm:
                raise PermissionError("Recycling re-posts publicly: only after the user's go for this exact post and rhythm (--confirm).")
            emit(recycle.enable(args.post, args.every, args.unit, args.times or None, vs, "go", via="chat", start=args.start))
        elif a == "off":
            emit(recycle.disable(args.post, via="chat"))
    elif c == "handled":                       # a local mark: nothing changes in Zernio
        import handled
        from store import read_json, state_dir
        if args.post:
            emit({"ok": True, **handled.mark(args.post, not args.undo, via="chat")})
        else:
            emit({"ok": True, "handled": handled.listing((read_json(state_dir() / "cache.json", {}) or {}).get("zposts"))})
    elif c == "cancel":
        import cancel
        if args.draft:
            emit(cancel.delete_draft(args.draft, via="chat"))
        else:
            if not args.confirm:
                raise PermissionError("Cancelling a post needs the user's yes for that exact post (--confirm).")
            emit({"ok": True, **cancel.cancel_post(args.post or "", "cancel", via="chat")})
    elif c == "image":
        import images
        if args.action == "gen":
            emit({"ok": True, **images.generate(args.prompt, args.ref, args.model, args.shape or ("auto" if args.edit else ""), args.quality, args.n, via="chat", edit_of=args.edit, kind="carousel" if args.carousel else "single")})
        elif args.action == "models":
            if args.refresh:
                images.refresh_models(force=True)
            emit(images.models())
        elif args.action == "claude":           # answer a "Claude designs it" request
            emit({"ok": True, **images.claude_render(args.html, args.prompt, args.shape, args.note)})
        elif args.action == "list":
            emit(list(reversed(images.gallery()))[:20])
        elif args.action == "set":
            emit(images.save_settings(model=args.model, shape=args.shape, quality=args.quality, n=args.n or None))
        elif args.action == "copy":
            emit(images.copy_to(args.id, args.to))
        elif args.action == "projects":
            emit(images.projects())
        elif args.action == "project":          # --id A,B,C (in order) --name "…" [--project my-projects/x]
            emit(images.save_project([x.strip() for x in args.id.split(",") if x.strip()], args.name,
                                     "existing" if args.project else "new", args.project))
        else:                                   # answer an "Ask Claude for a prompt" request
            emit(images.suggest_prompt(args.prompt, args.note))
    elif c == "inbox":
        import inbox
        if args.action == "waiting":
            emit(inbox.waiting())
        elif args.action == "draft":
            emit({"ok": True, **inbox.save_draft(args.comment, args.text)})
        elif args.action in ("hide-gifted", "show-gifted"):      # local Inbox view only
            emit({"ok": True, "hideGifted": inbox.set_hide_gifted(args.action == "hide-gifted")["prefs"]["hideGifted"]})
        elif args.action in ("hide-replied", "show-replied"):
            emit({"ok": True, "hideReplied": inbox.set_hide_replied(args.action == "hide-replied")["prefs"]["hideReplied"]})
        else:
            inbox.drop_draft(args.comment); emit({"ok": True})
    elif c == "batch":
        import batch
        if args.action == "scan":
            emit(batch.scan())
        elif args.action == "prepare":
            emit(batch.prepare(args.folders))
        elif args.action == "suggest":
            emit(batch.suggest(args.count, args.start, args.every, [int(x) for x in args.days.split(",") if x.strip()], args.mode, args.hour))
        else:
            if not args.confirm:
                raise PermissionError("Batch scheduling needs the user's go for this exact list (--confirm).")
            if not args.file:
                raise ValueError("Pass --file with [{\"plan\": ID, \"at\": TIME}, ...].")
            emit(batch.run(json.loads(Path(args.file).read_text(encoding="utf-8")), "go", via="chat", wait=True))
    elif c == "publish":
        import jobs
        pl = need_plan()
        if args.confirm and pl.get("status") == "awaiting_approval":
            with jobs.job("publish", "Publishing your post", estimate=40, step="Checking with Zernio"):
                pl = plans.publish(pl, confirm=True)
        else:
            pl = plans.publish(pl, confirm=args.confirm)
        emit({"ok": True, "status": pl["status"], "result": pl["result"]})
    elif c == "jobs":
        import jobs
        emit(jobs.summary())
    elif c == "dm":
        pl = need_plan(); emit({"ok": True, "automation": plans.create_dm(pl, confirm=args.confirm)})
    elif c == "icebreakers":
        cfg = store.config(); ig = (cfg.get("accounts", {}).get("instagram") or {}).get("id")
        if not ig:
            raise ValueError("No Instagram account selected in setup.")
        if args.action == "get":
            emit(Zernio().ice_breakers(ig))
        else:
            if not args.confirm:
                raise PermissionError("Changing ice breakers needs the user's yes in chat (--confirm).")
            items = json.loads(Path(args.file).read_text(encoding="utf-8"))
            if not 1 <= len(items) <= 4 or any(len(x.get("question", "")) > 80 or not x.get("payload") for x in items):
                raise ValueError("Ice breakers: 1-4 items, each {question <= 80 chars, payload}.")
            res = Zernio().set_ice_breakers(ig, items)
            import zcache
            zcache.drop("ice_breakers")
            emit(res)
    elif c == "report":
        pl = plans.load(args.plan) if args.plan else need_plan()
        pid = (pl.get("result") or {}).get("postId")
        if not pid:
            raise ValueError("This plan was not published yet.")
        z = Zernio()
        res = {"post": z.post(pid), "analytics": z.analytics(postId=pid)}
        pl["report"] = res; plans.save(pl, make_current=not args.plan)     # a report on an old post doesn't open it
        store.append_log({"event": "report", "plan": pl["id"], "postId": pid, "analytics": res["analytics"]})
        emit(res)
    elif c == "cover":
        run_cover(args)
    elif c == "ask":
        opts = args.option
        if args.kind == "frames" and not opts:
            pl = need_plan()
            opts = [f"frame:{x['n']}" for x in pl.get("coverCandidates", []) if x.get("kind") == "frame"] + \
                   [f"design:{x['n']}" for x in pl.get("coverCandidates", []) if x.get("kind") == "design"]
        qq = hitl.create(args.question, args.kind, opts, not args.no_text, args.placeholder, qid=args.id, context=args.context)
        if args.no_wait:
            emit(qq); return
        print(json.dumps({"asked": qq["id"]}), flush=True)
        emit(hitl.wait(qq["id"], timeout=args.timeout))
    elif c == "say":
        emit({"ok": True, "message": hitl.say(args.text, args.to, args.option, args.expect, args.status, json.loads(args.open) if args.open else None),
              "next": "The user sees it in the dashboard; an answer arrives through watch as a 'reply' request."})
    elif c == "thread":
        emit(hitl.thread())
    elif c == "answer":
        emit(hitl.answer(args.id, args.text, args.note, via="chat", edited=args.edited))
    elif c == "suggest":
        text = Path(args.file).read_text(encoding="utf-8").strip()
        res = suggest.propose([p.strip() for p in args.platform.split(",") if p.strip()], text, args.reason, args.check)
        print(json.dumps({"asked": res["question"], "rows": [{k: r[k] for k in ("platform", "scoreBefore", "scoreAfter", "fixed", "newIssues")} for r in res["suggestion"]["rows"]]}, ensure_ascii=False), flush=True)
        q = hitl.wait(res["question"], timeout=args.timeout)
        emit(suggest.resolve(res["suggestion"]["id"], q, res["suggestion"]["plan"]))
    elif c == "reschedule":
        from datetime import datetime
        datetime.fromisoformat(args.at.replace("Z", "+00:00"))
        if not args.confirm:
            raise PermissionError("Rescheduling a live post needs --confirm (the user asked for it in the dashboard or chat).")
        res = Zernio().update_post(args.post, {"scheduledFor": args.at, "timezone": store.config().get("timezone", "UTC")})
        store.append_log({"event": "reschedule", "postId": args.post, "at": args.at})
        summary.build(force=True)
        emit({"ok": True, "post": (res.get("post") or res).get("scheduledFor")})
    elif c == "revert":
        pl = plans.revert(need_plan(), args.id, via="chat"); emit({"ok": True, "status": pl["status"]})
    elif c == "undo-step":
        pl = plans.undo_step(need_plan(), args.step, via="chat"); emit({"ok": True, "status": pl["status"]})
    elif c == "history":
        emit([{k: h[k] for k in ("id", "ts", "title", "from", "to", "via")} for h in reversed(need_plan().get("history", []))])
    elif c == "undo":
        emit(suggest.undo(args.platform))
    elif c == "watch":
        items = hitl.watch(timeout=args.timeout)
        emit({"requests": items, "next": "Handle each, run 'notes --mark-read', then start 'watch' again."} if items else {"requests": [], "timeout": True})
    elif c == "notes":
        ids = [i.strip() for i in args.ids.split(",") if i.strip()]
        out = hitl.notes(unread_only=not args.all, mark_read=args.mark_read, ids=ids or None)
        if not args.mark_read and not args.all:
            hitl.hand(out)          # these are the notes you have now seen
        emit(out)
    elif c == "connect":
        plat = args.platform.lower()
        if plat not in acct.CONNECTABLE:
            raise ValueError(f"Connectable now: {', '.join(acct.CONNECTABLE)} (coming soon: {', '.join(acct.COMING_SOON)}).")
        z = Zernio(); pid = acct.profile_id(z)
        if not pid:
            raise ValueError("No Zernio profile found.")
        try:
            r = z.connect_url(plat, pid)
        except ZernioError as e:
            if acct.x_billing(e):
                raise ValueError(acct.CONNECT_NOTES["twitter"]) from None
            lim = acct.limit_hit(e)
            if lim is None:
                raise
            raise ValueError(acct.limit_text(lim)) from None
        emit({"ok": True, "platform": plat, "authUrl": r.get("authUrl"), "note": acct.CONNECT_NOTES.get(plat),
              "next": "Give the user this link; they approve on the network's site. Then run doctor (the account is saved automatically)."})
    elif c == "update":
        import update
        if args.off or args.on:
            update.set_check(bool(args.on))
        else:
            update.refresh(force=True)
        emit({"ok": True, **update.status()})
    elif c == "incoming":
        if args.clear:
            n = plans.incoming_clear(done_only=True) if args.clear == "done" else plans.incoming_clear(args.clear)
            emit({"ok": True, "cleared": n, "incoming": plans.incoming_list()})
        else:
            emit({"ok": True, "incoming": plans.incoming_list()})
    elif c == "clear":
        kept = plans.clear_current()
        emit({"ok": True, "kept": kept, "note": "Nothing deleted; the post is under Posts → Not uploaded and can be continued."})
    elif c == "allow-publish":
        emit(allow_publish(args.yes))
    elif c == "set":
        if args.path == "tiktok.consent":
            raise PermissionError("TikTok's consent is the user's own: they tick it in the dashboard (New post → Review, or Network settings).")
        pl = plans.set_setting(need_plan(), args.path, args.value, via="chat")
        emit({"ok": True, "settings": pl["settings"], "score": {k: v["value"] for k, v in pl["score"].items()}})
    elif c == "dashboard":
        import server
        server.serve(port=args.port, open_browser=not args.no_open)


def allow_publish(yes: bool) -> dict:
    """Add exact allow rules so Claude Code can run the two approval-gated
    commands itself. The commands still refuse to act unless the plan is
    awaiting approval (publish) or a gift was approved (dm)."""
    ws = store.workspace()
    try:
        rel = store.SKILL_DIR.relative_to(ws).as_posix()
    except ValueError:
        rel = None
    cmds = []
    pys = store.python_cmds()                       # Windows: python3, python and py -3
    for base in filter(None, [rel, store.SKILL_DIR.as_posix()]):
        for py in pys:
            for sub_ in ("publish --confirm", "dm --confirm"):
                cmds.append(f"Bash({py} {base}/bin/bps.py {sub_})")
    path = ws / ".claude" / "settings.json"
    if not yes:
        return {"ok": False, "needs_user_ok": True, "file": str(path), "would_add": cmds,
                "ask": "May Claude run the publish and DM-gift commands itself after you approve a post (type go)? This adds these exact allow rules."}
    data = store.read_json(path, {}) or {}
    allow = data.setdefault("permissions", {}).setdefault("allow", [])
    added = [c for c in cmds if c not in allow]
    allow.extend(added)
    store.write_json(path, data)
    return {"ok": True, "file": str(path), "added": added, "note": "Restart Claude Code (or /permissions) if a publish is still blocked."}


def _source(pl: dict, ref: str) -> tuple:
    """Resolve 'frame:N', 'design:N' or a file path to (path, at)."""
    if ref and ":" in ref and ref.split(":")[0] in ("frame", "design"):
        k, n = ref.split(":", 1)
        hit = next((x for x in pl.get("coverCandidates", []) if x.get("kind") == k and str(x.get("n")) == n), None)
        if not hit:
            raise ValueError(f"No {k} {n}. Run 'cover frames' or 'cover design' first.")
        return Path(hit["path"]), None
    p = Path(ref).expanduser()
    if not p.is_absolute():
        p = (store.workspace() / p) if (store.workspace() / p).exists() else Path(pl["folder"]) / p
    if not p.exists():
        raise ValueError(f"File not found: {ref}")
    return p, None


def run_selftest(args) -> None:
    """Offline self-tests: the real CLI, dashboard server and dashboard page, against a fake Zernio in a
    throwaway folder. Never reads or writes this workspace, its keys or the Zernio account."""
    import unittest
    tests = SKILL / "tests"
    if not tests.is_dir():
        raise RuntimeError("No tests folder in this copy of the plugin.")
    sys.path.insert(0, str(tests))
    if args.quick:
        os.environ["BPS_SKIP_UI"] = "1"
    suite = unittest.defaultTestLoader.discover(str(tests), pattern="test_*.py", top_level_dir=str(tests))
    import io
    buf = io.StringIO()
    res = unittest.TextTestRunner(stream=buf if not args.v else sys.stderr, verbosity=2 if args.v else 1).run(suite)
    fails = [f"{t.id()}: {str(e).strip().splitlines()[-1][:300]}" for t, e in res.failures + res.errors]
    strict_miss = bool(getattr(args, "strict", False) and res.skipped)
    emit({"ok": res.wasSuccessful() and not strict_miss, "ran": res.testsRun, "failed": len(res.failures) + len(res.errors),
          "skipped": [f"{t.id().split('.')[-2]}: {why}" for t, why in res.skipped], "problems": fails})
    if not res.wasSuccessful() or (getattr(args, "strict", False) and res.skipped):
        sys.exit(1)


def run_cover(args) -> None:
    pl = need_plan()
    cands = [x for x in pl.get("coverCandidates", [])]
    if args.action == "frames":
        vid = Path(args.video).expanduser() if args.video else next((Path(m["path"]) for m in pl["media"] if m["kind"] == "video"), None)
        if not vid or not vid.exists():
            raise ValueError("No video in this post. Pass --video FILE to take frames from another video.")
        got = covers.frames(vid, pl["id"], args.n)
        cands = [x for x in cands if x.get("kind") != "frame"] + [{**g, "kind": "frame"} for g in got]
        pl["coverCandidates"] = cands; plans.save(pl)
        emit({"ok": True, "frames": got, "next": "Ask the user to pick one (bps.py ask --kind frames ...), then: cover use frame:N"})
    elif args.action == "design":
        if not args.headline and not args.html:
            raise ValueError("Give --headline (or --html for a custom design).")
        bg = _source(pl, args.bg)[0] if args.bg else None
        got = covers.design(pl["id"], args.headline or "", args.kicker, bg, args.handle, Path(args.html) if args.html else None)
        cands.append({**got, "kind": "design", "headline": args.headline})
        pl["coverCandidates"] = cands; plans.save(pl)
        emit({"ok": True, "design": got})
    elif args.action == "use":
        if not args.target:
            raise ValueError("Say which: frame:N, design:N or a file path.")
        src, _ = _source(pl, args.target)
        out = covers.cover_dir(pl["id"]) / f"cover_{covers.stamp()}.jpg"
        covers.fit(src, out, at=args.at)
        import media as _m
        pl["cover"] = {**_m.inspect(out), "source": args.target}
        pl.get("uploads", {}).pop(pl["cover"]["path"], None)
        plans.recheck(pl); plans.save(pl)
        emit({"ok": True, "cover": pl["cover"]})
    elif args.action == "clear":
        pl["cover"] = None; plans.recheck(pl); plans.save(pl); emit({"ok": True})


def _brief(pl: dict) -> dict:
    return {
        "id": pl["id"], "type": pl["type"], "platforms": pl["platforms"], "status": pl["status"],
        "media": [{k: m.get(k) for k in ("file", "kind", "width", "height", "duration", "verified")} for m in pl["media"]],
        "cover": pl["cover"] and pl["cover"]["file"], "ignored": pl["ignored"],
        "score": {k: {"value": v["value"], "tips": v["tips"]} for k, v in pl["score"].items()},
        "checks": [c for c in pl["checks"] if c["status"] != "pass"],
        "bestTime": pl.get("bestTime"),
        "plan_file": str(plans.plan_path(pl["id"])),
    }


if __name__ == "__main__":
    main()
