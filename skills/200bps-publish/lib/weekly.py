"""Weekly report: the last 7 days on one page (Growth → 📄 Weekly report, `bps.py weekly`).

Followers, posts, views and engagement against the 7 days before; the best post; the people side (new people,
top fans waiting, gift requests); what goes out next week; and what the best posts have in common.
Every number comes from what the dashboard already holds (nothing new is asked of Zernio, nothing is estimated);
a number the dashboard does not have is left out, not guessed.
The page is made as HTML in `.bps/reports/` and, when Chrome / Chromium / Edge is on the computer, as a PDF.
"""
from __future__ import annotations

import html
import time
from datetime import datetime, timezone
from pathlib import Path

from store import config, read_json, state_dir
from store import zone as ZoneInfo

WEEK = 7 * 86400

T = {
    "en": {"title": "Your week", "sub": "{a} to {b}", "followers": "Followers", "posts": "Posts published", "views": "Views",
           "eng": "Likes, comments, shares, saves", "vs": "vs the 7 days before", "same": "same as the 7 days before",
           "best": "Best post of the week", "viewsN": "{n} views", "people": "People", "newPeople": "new people interacted",
           "fansWaiting": "top fans wait for your reply", "comments": "comments and replies", "gifts": "gift requests",
           "next": "Next 7 days", "nextNone": "Nothing is scheduled. Free days cost reach: plan a post.",
           "nextN": "{n} posts scheduled", "why": "What your best posts share", "whyNone": "Not enough posts yet to compare (needs {n}).",
           "whyNote": "A pattern in your top {k} and bottom {k} posts on {net}, not proof.",
           "noPosts": "No post went out this week.", "made": "Made by 200BPS Publish on this computer · {d}",
           "f_question": "A question in the first line: {a}% of the best, {b}% of the weakest",
           "f_number": "A number in the first line: {a}% of the best, {b}% of the weakest",
           "f_emoji": "An emoji in the first line: {a}% of the best, {b}% of the weakest",
           "f_gift": "A DM gift on the post: {a}% of the best, {b}% of the weakest",
           "f_hookLen": "First line length: {a} characters in the best, {b} in the weakest",
           "f_capLen": "Caption length: {a} characters in the best, {b} in the weakest",
           "f_hashtags": "Hashtags: {a} in the best, {b} in the weakest",
           "f_kind": "Type: the best are mostly {a}, the weakest mostly {b}",
           "f_weekday": "Day: the best went out mostly on {a}, the weakest on {b}",
           "f_hour": "Hour: the best went out mostly at {a}, the weakest at {b}",
           "kinds": {"reel": "Reels", "trial": "Trial Reels", "carousel": "carousels", "single": "single photos", "post": "posts",
                     "video": "videos", "document": "PDFs", "text": "text posts", "poll": "polls", "short": "Shorts"},
           "days": ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]},
    "ar": {"title": "أسبوعك", "sub": "من {a} إلى {b}", "followers": "المتابعين", "posts": "بوستات انتشرت", "views": "المشاهدات",
           "eng": "لايكات، تعليقات، مشاركات، حفظ", "vs": "عن الـ7 أيام اللي قبلها", "same": "نفس الـ7 أيام اللي قبلها",
           "best": "أحسن بوست بالأسبوع", "viewsN": "{n} مشاهدة", "people": "الناس", "newPeople": "أشخاص جدد تفاعلوا",
           "fansWaiting": "من أهم متابعينك ينطرون ردّك", "comments": "تعليق ورد", "gifts": "طلب هدية",
           "next": "الـ7 أيام الجاية", "nextNone": "ما في شي مجدول. الأيام الفاضية تنقص الوصول: خطط بوست.",
           "nextN": "{n} بوست مجدول", "why": "شنو يجمع أحسن بوستاتك", "whyNone": "البوستات للحين قليلة للمقارنة (يبيلها {n}).",
           "whyNote": "نمط بأحسن {k} وأضعف {k} بوستات على {net}، مو إثبات.",
           "noPosts": "ما انتشر بوست هالأسبوع.", "made": "من 200BPS Publish على جهازك · {d}",
           "f_question": "سؤال بأول سطر: {a}% من الأحسن، {b}% من الأضعف",
           "f_number": "رقم بأول سطر: {a}% من الأحسن، {b}% من الأضعف",
           "f_emoji": "إيموجي بأول سطر: {a}% من الأحسن، {b}% من الأضعف",
           "f_gift": "هدية بالخاص على البوست: {a}% من الأحسن، {b}% من الأضعف",
           "f_hookLen": "طول أول سطر: {a} حرف بالأحسن، {b} بالأضعف",
           "f_capLen": "طول الكابشن: {a} حرف بالأحسن، {b} بالأضعف",
           "f_hashtags": "الهاشتاقات: {a} بالأحسن، {b} بالأضعف",
           "f_kind": "النوع: الأحسن أغلبها {a}، والأضعف أغلبها {b}",
           "f_weekday": "اليوم: الأحسن أغلبها انتشرت {a}، والأضعف {b}",
           "f_hour": "الساعة: الأحسن أغلبها الساعة {a}، والأضعف {b}",
           "kinds": {"reel": "ريلز", "trial": "Trial Reels", "carousel": "كاروسيل", "single": "صور", "post": "بوستات",
                     "video": "فيديو", "document": "PDF", "text": "بوستات نص", "poll": "استطلاعات", "short": "Shorts"},
           "days": ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"]},
}


def _ts(iso) -> float:
    try:
        d = datetime.fromisoformat(str(iso).replace("Z", "+00:00"))
        return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).timestamp()
    except (TypeError, ValueError):
        return 0.0


def _views(p: dict) -> float:
    m = p.get("metrics") or {}
    return float(m.get("views") or m.get("impressions") or m.get("reach") or 0)


def _eng(p: dict) -> float:
    m = p.get("metrics") or {}
    return sum(float(m.get(k) or 0) for k in ("likes", "comments", "shares", "saves"))


def _followers_at(series: list, day: str):
    """The follower count on that day, or the last one before it (None when the history doesn't go back that far)."""
    best = None
    for x in series or []:
        if str(x.get("date")) <= day and x.get("value") is not None:
            best = x.get("value")
    return best


def fact_line(f: dict, lang: str) -> str:
    t = T[lang]
    a, b = f.get("top"), f.get("bottom")
    if f["key"] == "weekday":
        a, b = t["days"][int(a) % 7], t["days"][int(b) % 7]
    elif f["key"] == "hour":
        a, b = f"{int(a):02d}:00", f"{int(b):02d}:00"
    elif f["key"] == "kind":
        a, b = t["kinds"].get(str(a), str(a)), t["kinds"].get(str(b), str(b))
    return t.get("f_" + f["key"], f["key"] + ": {a} / {b}").format(a=a, b=b)


def build(cache: dict | None = None, now: float | None = None) -> dict:
    """The week's numbers (no text): this week, the week before, the best post, people, next week, facts."""
    import insight
    live = cache is None
    cache = cache if cache is not None else (read_json(state_dir() / "cache.json", {}) or {})
    now = now or time.time()
    tz = ZoneInfo(config().get("timezone", "UTC"))
    day = lambda ts: datetime.fromtimestamp(ts, tz).strftime("%Y-%m-%d")
    a, b, a0 = now - WEEK, now, now - 2 * WEEK
    posts = cache.get("posts") or []
    wk = [p for p in posts if a <= _ts(p.get("publishedAt")) < b]
    pv = [p for p in posts if a0 <= _ts(p.get("publishedAt")) < a]
    series = (cache.get("followers") or {}).get("series") or []
    f_now = (cache.get("followers") or {}).get("current") or _followers_at(series, day(b))
    f_a, f_a0 = _followers_at(series, day(a)), _followers_at(series, day(a0))
    top = max(wk, key=_views, default=None)
    out = {"from": day(a), "to": day(b), "at": int(now),
           "followers": {"now": int(f_now) if f_now is not None else None,
                         "change": int(f_now - f_a) if f_now is not None and f_a is not None else None,
                         "prev": int(f_a - f_a0) if f_a is not None and f_a0 is not None else None,
                         "spark": [x.get("value") for x in series[-14:] if x.get("value") is not None]},
           "posts": {"n": len(wk), "prev": len(pv)},
           "views": {"n": int(sum(_views(p) for p in wk)), "prev": int(sum(_views(p) for p in pv))},
           "engagement": {"n": int(sum(_eng(p) for p in wk)), "prev": int(sum(_eng(p) for p in pv))},
           "best": {"line": ((top.get("caption") or "").strip().split("\n") or [""])[0][:140], "views": int(_views(top)),
                    "platform": top.get("platform"), "url": top.get("url")} if top and _views(top) > 0 else None}
    try:
        import people
        d = people.build(cache=None if live else cache, now=now, full=True)
        evs = [e for p in d["people"] for e in p["events"] if a <= _ts(e.get("at")) < b]
        out["people"] = {"new": sum(1 for p in d["people"] if p.get("first") and a <= _ts(p["first"]) < b),
                         "comments": sum(1 for e in evs if e["kind"] in ("comment", "reply")),
                         "gifts": sum(1 for e in evs if e.get("g") or e["kind"] == "gift"),
                         "fansWaiting": d["totals"].get("alerts") or 0, "quiet": d["totals"].get("quiet") or 0}
    except Exception:
        out["people"] = None
    nxt = sorted((z for z in cache.get("zposts") or [] if z.get("status") == "scheduled" and b <= _ts(z.get("scheduledFor")) < b + WEEK),
                 key=lambda z: _ts(z.get("scheduledFor")))
    out["next"] = [{"at": z.get("scheduledFor"), "line": ((z.get("caption") or "").strip().split("\n") or [""])[0][:90],
                    "networks": [t.get("platform") for t in z.get("platforms") or []]} for z in nxt[:7]]
    w = insight.why(cache=cache, now=now)
    out["why"] = {"enough": w["enough"], "platform": w["platform"], "k": w.get("k"), "min": w["min"], "facts": w["facts"][:4]}
    return out


def _delta(n, prev, t: dict) -> str:
    if n is None or prev is None:
        return ""
    d = n - prev
    if d == 0:
        return f'<span class="d flat">{t["same"]}</span>'
    return f'<span class="d {"up" if d > 0 else "down"}"><bdi dir="ltr">{"+" if d > 0 else "−"}{abs(d):,}</bdi> {t["vs"]}</span>'


def _spark(vals: list) -> str:
    if len(vals) < 2:
        return ""
    lo, hi = min(vals), max(vals)
    span = (hi - lo) or 1
    pts = " ".join(f"{i * 300 / (len(vals) - 1):.1f},{52 - (v - lo) * 44 / span:.1f}" for i, v in enumerate(vals))
    return f'<svg class="spark" viewBox="0 0 300 56" preserveAspectRatio="none" aria-hidden="true"><polyline points="{pts}" fill="none" stroke="#5A7508" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>'


def render(data: dict, lang: str = "en", account: str = "") -> str:
    """The page as one self-contained HTML document (A4 portrait; prints as it shows)."""
    lang = lang if lang in T else "en"
    t, e = T[lang], html.escape
    num = lambda n: "—" if n is None else f"{int(n):,}"
    tz = ZoneInfo(config().get("timezone", "UTC"))
    f, pe, wy = data["followers"], data.get("people"), data["why"]

    def kpi(label, n, extra=""):
        return f'<div class="kpi"><div class="l">{e(label)}</div><div class="n"><bdi dir="ltr">{num(n)}</bdi></div>{extra}</div>'

    fol_d = ""
    if f.get("change") is not None:
        c = f["change"]
        fol_d = f'<span class="d {"up" if c > 0 else "down" if c < 0 else "flat"}"><bdi dir="ltr">{"+" if c > 0 else "−" if c < 0 else ""}{abs(c):,}</bdi></span>'
    kpis = (kpi(t["followers"], f.get("now"), fol_d + _spark(f.get("spark") or []))
            + kpi(t["posts"], data["posts"]["n"], _delta(data["posts"]["n"], data["posts"]["prev"], t))
            + kpi(t["views"], data["views"]["n"], _delta(data["views"]["n"], data["views"]["prev"], t))
            + kpi(t["eng"], data["engagement"]["n"], _delta(data["engagement"]["n"], data["engagement"]["prev"], t)))
    best = data.get("best")
    best_html = (f'<p class="q" dir="auto">{e(best["line"])}</p><p class="m">{e(t["viewsN"].format(n=num(best["views"])))} · {e(str(best.get("platform") or "").title())}</p>'
                 if best else f'<p class="m">{e(t["noPosts"])}</p>')
    ppl = ""
    if pe:
        ppl = "".join(f'<li><b><bdi dir="ltr">{num(pe[k])}</bdi></b> {e(t[lab])}</li>' for k, lab in
                      (("new", "newPeople"), ("comments", "comments"), ("gifts", "gifts"), ("fansWaiting", "fansWaiting")))
    if data["next"]:
        rows = ""
        for z in data["next"]:
            ts = _ts(z["at"])
            when = datetime.fromtimestamp(ts, tz) if ts else None
            lab = f'{t["days"][(when.weekday() + 1) % 7]} <bdi dir="ltr">{when.strftime("%H:%M")}</bdi>' if when else ""
            rows += f'<li><span class="w">{lab}</span> <span dir="auto">{e(z["line"])}</span></li>'
        nxt = f'<p class="m">{e(t["nextN"].format(n=len(data["next"])))}</p><ul class="nx">{rows}</ul>'
    else:
        nxt = f'<p class="m warn">{e(t["nextNone"])}</p>'
    if wy["enough"] and wy["facts"]:
        why = "<ul>" + "".join(f"<li>{e(fact_line(x, lang))}</li>" for x in wy["facts"]) + "</ul>" + \
              f'<p class="m">{e(t["whyNote"].format(k=wy.get("k"), net=str(wy.get("platform") or "").title()))}</p>'
    else:
        why = f'<p class="m">{e(t["whyNone"].format(n=wy["min"]))}</p>'
    rtl = lang == "ar"
    return f"""<!doctype html>
<html lang="{lang}" dir="{'rtl' if rtl else 'ltr'}"><head><meta charset="utf-8"><title>{e(t['title'])} · {e(data['to'])}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
<style>
@page {{ size: A4; margin: 0; }}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; background: #F4F5F2; color: #08090A; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ font: 400 13.5px/1.55 'IBM Plex Sans Arabic', 'Noto Sans Arabic', 'Segoe UI', system-ui, sans-serif; }}
.page {{ width: 210mm; min-height: 297mm; padding: 16mm 15mm 12mm; display: flex; flex-direction: column; gap: 7mm; }}
header {{ display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #08090A; padding-bottom: 5mm; }}
h1 {{ font: 700 34px/1.1 {"'Cairo'" if rtl else "'Space Grotesk'"}, sans-serif; margin: 0; }}
h2 {{ font: 700 15px/1.3 {"'Cairo'" if rtl else "'Space Grotesk'"}, sans-serif; margin: 0 0 2.5mm; }}
.brand {{ font: 700 13px 'Space Grotesk', sans-serif; letter-spacing: .04em; direction: ltr; unicode-bidi: isolate; white-space: nowrap; }}
.brand i {{ font-style: normal; background: #CCFF33; padding: 1px 6px; border-radius: 4px; }}
.sub {{ color: #4a4d47; margin-top: 1.5mm; }}
.kpis {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm; }}
.kpi {{ background: #fff; border: 1px solid #dcdfd6; border-radius: 10px; padding: 4mm; display: flex; flex-direction: column; gap: 1mm; min-height: 31mm; }}
.kpi .l {{ font-size: 11.5px; color: #4a4d47; }}
.kpi .n {{ font: 700 27px/1.1 'Space Grotesk', sans-serif; }}
.d {{ font-size: 11.5px; color: #4a4d47; }} .d.up {{ color: #3d5200; font-weight: 600; }} .d.down {{ color: #a3261b; font-weight: 600; }}
.spark {{ width: 100%; height: 9mm; margin-top: auto; }}
.grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }}
.box {{ background: #fff; border: 1px solid #dcdfd6; border-radius: 10px; padding: 5mm; break-inside: avoid; }}
.box.lime {{ background: #CCFF33; border-color: #08090A; }}
.q {{ font-size: 15.5px; font-weight: 600; margin: 0 0 1.5mm; }}
.m {{ color: #4a4d47; margin: 1.5mm 0 0; font-size: 12px; }} .box.lime .m {{ color: #1c2305; }} .m.warn {{ color: #7a4b00; font-weight: 600; }}
ul {{ margin: 0; padding-inline-start: 5mm; }} li {{ margin-bottom: 1.2mm; }}
.nx {{ list-style: none; padding: 0; margin-top: 2mm; }} .nx li {{ display: grid; grid-template-columns: 31mm 1fr; gap: 2mm; }} .nx .w {{ font-weight: 600; }}
.nx li span:last-child {{ overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }}
footer {{ margin-top: auto; font-size: 10.5px; color: #6b6e67; border-top: 1px solid #dcdfd6; padding-top: 3mm; }}
</style></head><body><div class="page">
<header><div><h1>{e(t['title'])}</h1><div class="sub">{e(account)}{' · ' if account else ''}{e(t['sub'].format(a=data['from'], b=data['to']))}</div></div><div class="brand">200BPS<i>.ai</i></div></header>
<section class="kpis">{kpis}</section>
<section class="grid">
<div class="box lime"><h2>{e(t['best'])}</h2>{best_html}</div>
<div class="box"><h2>{e(t['people'])}</h2><ul>{ppl}</ul></div>
<div class="box"><h2>{e(t['next'])}</h2>{nxt}</div>
<div class="box"><h2>{e(t['why'])}</h2>{why}</div>
</section>
<footer>{e(t['made'].format(d=datetime.fromtimestamp(data['at'], tz).strftime('%Y-%m-%d %H:%M')))}</footer>
</div></body></html>"""


def reports_dir() -> Path:
    d = state_dir() / "reports"
    d.mkdir(parents=True, exist_ok=True)
    return d


def listing() -> list[dict]:
    """The reports made so far, newest week first: [{name, to, lang, pdf, at}] (name = week-YYYY-MM-DD-<lang>)."""
    out = []
    for f in reports_dir().glob("week-*.html"):
        parts = f.stem.split("-")
        if len(parts) != 5 or parts[4] not in T:
            continue
        out.append({"name": f.stem, "to": "-".join(parts[1:4]), "lang": parts[4], "pdf": f.with_suffix(".pdf").is_file(), "at": int(f.stat().st_mtime)})
    out.sort(key=lambda r: (r["to"], r["at"]), reverse=True)
    return out[:60]


def make(lang: str = "en", pdf: bool = True, cache: dict | None = None, now: float | None = None) -> dict:
    """Write this week's report: {html, pdf (or None), data, note}. The PDF needs Chrome / Chromium / Edge."""
    lang = lang if lang in T else "en"
    data = build(cache=cache, now=now)
    acct = next((a.get("username") for a in (read_json(state_dir() / "cache.json", {}) or {}).get("accounts") or [] if a.get("username")), "") if cache is None else ""
    name = f"week-{data['to']}-{lang}"
    hp = reports_dir() / (name + ".html")
    hp.write_text(render(data, lang, ("@" + acct) if acct else ""), encoding="utf-8")
    out = {"html": str(hp), "pdf": None, "name": name, "data": data, "note": None}
    if pdf:
        try:
            import cover
            import proc
            exe = cover.browser()
            if not exe:
                raise RuntimeError("No Chrome, Chromium or Edge on this computer: the report is an HTML page (open it and print to PDF).")
            pp = reports_dir() / (name + ".pdf")
            pp.unlink(missing_ok=True)
            profile = state_dir() / "browser"
            profile.mkdir(parents=True, exist_ok=True)
            proc.run([exe, "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", f"--user-data-dir={profile}",
                      "--virtual-time-budget=6000", "--no-pdf-header-footer", f"--print-to-pdf={pp}", hp.resolve().as_uri()], timeout=120)
            if not pp.exists():
                raise RuntimeError("The browser made no PDF: the report is an HTML page (open it and print to PDF).")
            out["pdf"] = str(pp)
        except Exception as ex:
            out["note"] = str(ex)[:300]
    return out
