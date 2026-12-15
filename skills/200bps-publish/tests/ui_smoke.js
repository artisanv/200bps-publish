// Browser check of the dashboard (run by tests/test_ui.py): every tab opens without a JavaScript
// error, at desktop and phone size, light and dark; the PIX chat opens on its newest message;
// nothing spills past the screen edge. Usage: node ui_smoke.js <url> <out-dir> <puppeteer-core path> <chrome>
// With a 5th argument "replies": only the Inbox, in English and Arabic, at desktop and phone size, and
// what its cards show for replies written inside a thread (test_ui.py puts those comments in the cache first),
// that a long list is drawn 40 at a time with "Show 40 more", and what "Ask PIX to draft replies" sends.
const [url, out, pptr, chrome, mode] = process.argv.slice(2);
const puppeteer = require(pptr);
// A browser that stops answering must not hold the run until the caller's time limit (seen on GitHub's Mac machines:
// a different check each time, the same code green on the next run). Every pause notes where the check is; after
// HANG ms without one the run says where it stopped ({hang, fatal}) and ends, and tests/helpers.py tries once more.
const HANG = +process.env.BPS_SMOKE_HANG || 90000;
const browsers = [];
let last = { at: Date.now(), where: 'start' };
const beat = (where) => { last = { at: Date.now(), where: where || ((new Error().stack || '').split('\n')[3] || '').trim().replace(/^at /, '').replace(/^.*[\\/]/, '').replace(/\)$/, '') }; };
const kill = () => { for (const b of browsers) { try { b.process().kill('SIGKILL'); } catch (e) {} } };
const say = (obj, code) => { setTimeout(() => process.exit(code), 4000); process.stdout.write(JSON.stringify(obj) + '\n', () => process.exit(code)); };
const wait = (ms) => { beat(); return new Promise((r) => setTimeout(r, ms)); };
const fail = (e) => { kill(); say({ fatal: String(e && e.stack || e) }, 1); };
const launch = async () => { beat('starting the browser'); const b = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox'] }); browsers.push(b); beat('browser started'); return b; };
// The report is printed even when the browser will not close: closing gets 8 seconds, then the browser is ended.
const done = async (b, report) => { beat('closing the browser'); await Promise.race([b.close().catch(() => {}), new Promise((r) => setTimeout(r, 8000))]); kill(); say(report, 0); };
setInterval(() => { const idle = Date.now() - last.at; if (idle > HANG) { kill(); say({ hang: true, fatal: `the browser stopped answering: ${Math.round(idle / 1000)} s with no step after ${last.where}` }, 3); } }, 1000).unref();

async function replies() {
  const b = await launch();
  const report = { errors: [], views: [] };
  for (const [w, h, theme, lang] of [[1400, 900, 'dark', 'en'], [390, 820, 'light', 'ar'], [390, 820, 'dark', 'en'], [1400, 900, 'light', 'ar']]) {
    const p = await b.newPage(); await p.setViewport({ width: w, height: h });
    const tag = `${w}px ${theme} ${lang}`;
    p.on('pageerror', (e) => report.errors.push(`${tag}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) report.errors.push(`${tag} console: ${m.text()}`); });
    await p.evaluateOnNewDocument((l) => { try { localStorage.setItem('bps.lang', l); sessionStorage.setItem('bps.view', 'inbox'); } catch (e) {} }, lang);
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await wait(2500);
    await p.evaluate((th) => { document.documentElement.dataset.theme = th; }, theme);
    await p.evaluate(() => document.querySelector('.tab[data-view=inbox]').click()); await wait(700);
    const waiting = await p.evaluate(() => document.querySelector('#cmtCount').textContent.trim());
    // a long list: 40 cards, "Showing 40 of N" and a button for the rest; a new filter starts again at 40
    const page = () => p.evaluate(() => { const m = document.querySelector('#comments .ibx-showmore');
      return { cards: document.querySelectorAll('#comments .ibx-card').length, line: m ? m.querySelector('.label').textContent : null, btn: m ? m.querySelector('.btn').textContent : null }; });
    const more = async () => { await p.evaluate(() => document.querySelector('#comments .ibx-showmore .btn').click()); await wait(400); };
    const pick = async (k) => { await p.evaluate((i) => document.querySelectorAll('#comments .ibx-bar .seg button')[i].click(), k); await wait(400); };
    const paging = { waiting: await page() };
    await more(); paging.waitingMore = await page();
    await pick(2); paging.all = await page();                      // All
    await pick(0); paging.waitingAgain = await page(); await pick(2);
    await more(); paging.allMore = await page();
    const v = await p.evaluate(() => {
      const vw = document.documentElement.clientWidth, host = document.querySelector('#comments');
      const cards = [...host.querySelectorAll('.ibx-card')].map((c) => {
        const l = c.querySelector('.inbox-replyto'), q = l && l.querySelector('.irt-q'), r = l && l.getBoundingClientRect();
        return { who: c.querySelector('.ibx-who b').textContent, text: c.querySelector('.ibx-text').textContent, done: c.classList.contains('done'),
          labels: [...c.querySelectorAll('.ibx-lab .chip.ok')].map((x) => x.textContent),
          line: l ? l.textContent : null, title: l ? l.getAttribute('title') : null,
          oneLine: l ? r.height < 32 : null, inside: l ? r.left >= 0 && r.right <= vw + 1 : null, cut: q ? q.scrollWidth > q.clientWidth : null,
          beforeText: l ? !!(l.compareDocumentPosition(c.querySelector('.ibx-text')) & Node.DOCUMENT_POSITION_FOLLOWING) : null };
      });
      const spill = [];
      for (const el of host.querySelectorAll('*')) {
        const r = el.getBoundingClientRect(); if (!r.width || !el.offsetParent) continue;
        if (r.right > vw + 2 || r.left < -2) spill.push((el.className || el.tagName).toString().slice(0, 40));
      }
      return { cards, more: [...host.querySelectorAll('.ibx-more')].map((x) => x.textContent), spill: [...new Set(spill)].slice(0, 5),
        html: !!host.querySelector('.inbox-replyto img, .inbox-replyto i, .ibx-text img') || !!window.__bpsInjected,
        junk: /null|undefined/.test(host.textContent) };
    });
    await (await p.$('#ibxComments .card')).screenshot({ path: `${out}/inbox_replies_${lang}_${w}.png` });   // the whole comments card
    // a click opens the line (the whole comment), and the reply box opens on a reply item like on any comment
    v.opens = await p.evaluate(() => {
      const l = [...document.querySelectorAll('#comments .inbox-replyto')].find((x) => x.querySelector('.irt-q')); if (!l) return null;
      l.click(); return l.classList.contains('open') && getComputedStyle(l.querySelector('.irt-q')).whiteSpace !== 'nowrap';
    });
    v.replyBox = await p.evaluate(async () => {
      const card = [...document.querySelectorAll('#comments .ibx-card')].find((c) => c.querySelector('.inbox-replyto') && !c.classList.contains('done'));
      const btn = card && card.querySelector('.ibx-acts .btn'); if (!btn) return null;
      btn.click(); await new Promise((r) => setTimeout(r, 300));
      const ta = document.querySelector('#comments .ibx-comp textarea');
      return !!(ta && ta.closest('.ibx-card').querySelector('.inbox-replyto'));
    });
    v.paging = paging;
    if (!report.views.length) {                                    // once: what "Ask PIX to draft replies" sends
      const sent = [];
      p.on('request', (r) => { if (r.method() === 'POST' && /\/api\/inbox$/.test(r.url())) { try { sent.push(JSON.parse(r.postData())); } catch (e) {} } });
      await p.evaluate(() => document.querySelector('#comments .ibx-draftall').click()); await wait(900);
      v.drafts = (sent.find((x) => x.op === 'ask_drafts') || {}).items || null;
    }
    // Inbox → Messages: the thread list, one thread in chat order, the reply box and what Send posts.
    // Reading must mark nothing as read (test_ui.py checks what reached the fake Zernio).
    const dmSent = [];
    p.on('request', (r) => { if (r.method() === 'POST' && /\/api\/dms$/.test(r.url())) { try { dmSent.push(JSON.parse(r.postData())); } catch (e) {} } });
    await p.evaluate(() => document.querySelector('#ibxMode .dm-tab').click()); await wait(1500);
    // a thread's number shows once the dashboard has looked at who wrote last (a dot until then)
    for (let i = 0; i < 50 && await p.evaluate(() => !document.querySelector('#dmList .dm-th') || !!document.querySelector('#dmList .dm-dot')); i++) await wait(300);
    const dm = await p.evaluate(() => ({ threads: [...document.querySelectorAll('#dmList .dm-th')].map((x) => x.querySelector('b').textContent),
      badge: (document.querySelector('#ibxMode .dm-badge') || {}).textContent || null, commentsHidden: document.querySelector('#ibxComments').hidden }));
    await p.evaluate(() => document.querySelector('#dmList .dm-th').click()); await wait(1500);
    Object.assign(dm, await p.evaluate(() => ({ msgs: [...document.querySelectorAll('#dmChat .dm-msg')].map((m) => [m.classList.contains('mine'), m.querySelector('.dm-bubble').textContent]),
      win: document.querySelector('#dmChat .dm-win').className, box: !!document.querySelector('#dmChat .dm-box textarea'),
      seen: !!document.querySelector('#dmChat .dm-seen'), html: !!document.querySelector('#dmChat .dm-bubble img, #dmList .dm-th-last img') || !!window.__bpsInjected,
      junk: /null|undefined/.test(document.querySelector('#dmView').textContent),
      spill: document.documentElement.scrollWidth - document.documentElement.clientWidth })));
    await p.screenshot({ path: `${out}/inbox_messages_${lang}_${w}.png` });
    if (!report.views.length) {                                    // once: Send posts exactly the text in the box, and the chat shows it
      await p.evaluate(() => { const ta = document.querySelector('#dmChat .dm-box textarea'); ta.value = 'On its way 👇'; ta.dispatchEvent(new Event('input', { bubbles: true })); });
      await p.evaluate(() => document.querySelector('#dmChat .dm-send').click()); await wait(1500);
      dm.sent = dmSent.find((x) => x.op === 'send') || null;
      dm.after = await p.evaluate(() => [...document.querySelectorAll('#dmChat .dm-msg')].pop().querySelector('.dm-bubble').textContent);
    }
    dm.ops = dmSent.map((x) => x.op);
    v.dm = dm;
    await p.evaluate(() => document.querySelector('#ibxMode .btn').click()); await wait(300);    // back to Comments
    v.dm.back = await p.evaluate(() => !document.querySelector('#ibxComments').hidden && document.querySelector('#dmView').hidden);
    report.views.push({ tag, lang, waiting, ...v });
    await p.close();
  }
  await done(b, report);
}

// mode "sort": the Posts tab in English and Arabic: the order of the posts for 📅 Post date and 🆕 Date created,
// newest and oldest first, the date each card shows, and that the choice is remembered after a reload.
async function sortCheck() {
  const b = await launch();
  const report = { errors: [], views: [] };
  for (const [w, h, lang] of [[1400, 900, 'en'], [390, 820, 'ar']]) {
    const p = await b.newPage(); await p.setViewport({ width: w, height: h });
    const tag = `${w}px ${lang}`;
    p.on('pageerror', (e) => report.errors.push(`${tag}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) report.errors.push(`${tag} console: ${m.text()}`); });
    await p.evaluateOnNewDocument((l) => { try { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', 1);
      localStorage.setItem('bps.lang', l); localStorage.removeItem('bps.zsort'); localStorage.removeItem('bps.zdir'); localStorage.setItem('bps.zview', 'list'); } } catch (e) {} }, lang);
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await wait(2500);
    const open = async () => { await p.evaluate(() => document.querySelector('.tab[data-view=posts]').click()); await wait(600); };
    await open();
    const order = () => p.evaluate(() => [...document.querySelectorAll('#zList [data-rid]')].map((x) => x.dataset.rid));
    const dates = () => p.evaluate(() => [...document.querySelectorAll('#zList [data-rid] .zwhen')].map((x) => x.textContent));
    const click = async (sel) => { await p.evaluate((s) => document.querySelector(s).click(), sel); await wait(400); };
    const v = { tag, lang, label: await p.evaluate(() => (document.querySelector('.zsort .label') || {}).textContent || null) };
    v.postDesc = await order();
    await click('.zsort .zdir'); v.postAsc = await order();
    await click('.zsort .zsort-created'); v.createdAsc = await order(); v.createdDates = await dates();
    await click('.zsort .zdir'); v.createdDesc = await order();
    v.dirText = await p.evaluate(() => document.querySelector('.zsort .zdir').textContent);
    await p.reload({ waitUntil: 'domcontentloaded' }); await wait(2500); await open();
    v.afterReload = await order();
    v.createdOn = await p.evaluate(() => document.querySelector('.zsort .zsort-created').classList.contains('on'));
    v.spill = await p.evaluate(() => { const vw = document.documentElement.clientWidth;
      return [...document.querySelectorAll('.zsort, .zsort *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > vw + 2 || r.left < -2); }).length; });
    // 1.25.2: a failed post marked as handled stops counting as "needs attention" (a local mark), and can be put back
    const until = async (fn, ms, arg) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn, arg)) return true; await wait(250); } return false; };
    const zf = () => p.evaluate(() => { const r = document.querySelector('#zList [data-rid=zF]'); const a = document.querySelector('#zCounts .zcount.attention b');
      return { attn: a ? a.textContent : null, badge: r ? (r.querySelector('.zrow-head .zbadge') || {}).textContent : null,
        btn: r ? (r.querySelector('.handled-btn') || {}).textContent : null, pressed: r && r.querySelector('.handled-btn') ? r.querySelector('.handled-btn').getAttribute('aria-pressed') : null }; });
    v.failed = await zf();
    await click('#zList [data-rid=zF] .handled-btn');
    v.handledOk = await until(() => (document.querySelector('#zCounts .zcount.attention b') || {}).textContent === '0', 8000);
    v.handled = await zf();
    await click('#zList [data-rid=zF] .handled-btn');
    v.backOk = await until(() => (document.querySelector('#zCounts .zcount.attention b') || {}).textContent === '1', 8000);
    report.views.push(v);
    await p.close();
  }
  await done(b, report);
}

// mode "v124": Posts → Profile (the grid, one post's conversation, a reply, a comment of your own, a like),
// Inbox → Interactions (messages, mentions and comments in one list, Check now, answering a mention) and the
// Messages list (a number only where the other person wrote last; long names never run under the time).
async function v124() {
  const b = await launch();
  const report = { errors: [], views: [] };
  const until = async (p, fn, ms, arg) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn, arg)) return true; await wait(300); } return false; };
  for (const [w, h, lang] of [[1400, 900, 'en'], [390, 820, 'ar']]) {
    const tag = `${w}px ${lang}`, first = !report.views.length, v = { tag };
    const open = async (store) => { const p = await b.newPage(); await p.setViewport({ width: w, height: h });
      p.on('pageerror', (e) => report.errors.push(`${tag}: ${e.message}`));
      p.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) report.errors.push(`${tag} console: ${m.text()}`); });
      await p.evaluateOnNewDocument((l, st) => { try { localStorage.setItem('bps.lang', l); Object.entries(st).forEach(([k, x]) => (k === 'bps.view' ? sessionStorage : localStorage).setItem(k, x)); } catch (e) {} }, lang, store);
      await p.goto(url, { waitUntil: 'domcontentloaded' }); await wait(2500);
      return p; };
    const junk = (p, sel) => p.evaluate((s) => /\b(null|undefined|NaN)\b/.test((document.querySelector(s) || {}).innerText || ''), sel);
    const spill = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    // Profile
    let p = await open({ 'bps.view': 'posts', 'bps.zview': 'profile' });
    v.pfLoaded = await until(p, () => document.querySelectorAll('.pf-tile').length > 0, 15000);
    v.pf = await p.evaluate(() => ({ tiles: document.querySelectorAll('.pf-tile').length, stories: document.querySelectorAll('.pf-story').length,
      filters: document.querySelectorAll('#zFilter > .btn').length, name: (document.querySelector('.pf-who h2') || {}).textContent,
      over: (document.querySelector('.pf-tile .pf-over') || {}).textContent, more: !!document.querySelector('.pf-more') }));
    v.pf.junk = await junk(p, '.pf'); v.pf.spill = await spill(p);
    await p.evaluate(() => document.querySelector('.pf').scrollIntoView()); await wait(200);
    await p.screenshot({ path: `${out}/profile_${lang}_${w}.png` });
    await p.evaluate(() => document.querySelector('.pf-more').click());
    await until(p, () => !document.querySelector('.pf-more'), 8000);
    v.pf.all = await p.evaluate(() => document.querySelectorAll('.pf-tile').length);
    await p.evaluate(() => document.querySelector('.pf-tile[data-pid="vp00"]').click());
    v.ppLoaded = await until(p, () => document.querySelectorAll('.pp-thread .pp-c').length > 0, 10000);
    v.pp = await p.evaluate(() => ({ top: document.querySelectorAll('.pp-thread > .pp-c').length, replies: document.querySelectorAll('.pp-replies .pp-c').length,
      mine: document.querySelectorAll('.pp-replies .pp-c.mine').length, title: document.querySelector('.pp-title').textContent,
      html: !!document.querySelector('.pp-thread img') || !!window.__bpsInjected2, like: !!document.querySelector('.pp-like-post') }));
    v.pp.junk = await junk(p, '#modalBody'); v.pp.spill = await spill(p);
    await p.screenshot({ path: `${out}/profile_post_${lang}_${w}.png` });
    if (first) {                                                   // once: a reply to a comment, a comment of your own, a like
      await p.evaluate(() => document.querySelector('.pp-c[data-cid="vc3"] .pp-reply').click()); await wait(300);
      v.pp.replyTo = await p.evaluate(() => (document.querySelector('.pp-replyto') || {}).textContent || '');
      await p.type('.pp-box textarea', 'The link is in my bio'); await p.evaluate(() => document.querySelector('.pp-send').click());
      await until(p, () => document.querySelector('.pp-box textarea').value === '' && !document.querySelector('.pp-replyto'), 8000); await wait(1500);
      await p.type('.pp-box textarea', 'Thank you all'); await p.evaluate(() => document.querySelector('.pp-send').click());
      await until(p, () => /Thank you all/.test(document.querySelector('.pp-thread').textContent), 8000);
      v.pp.own = await p.evaluate(() => { const c = document.querySelector('.pp-thread > .pp-c'); return [c.classList.contains('mine'), c.querySelector('.pp-text').textContent]; });
      await p.evaluate(() => document.querySelector('.pp-like-post').click()); await wait(1200);
      v.pp.liked = await p.evaluate(() => document.querySelector('.pp-like-post').classList.contains('on'));
    }
    await p.close();
    // Interactions
    p = await open({ 'bps.view': 'inbox', 'bps.ibxMode': 'activity' });
    // the list is there at once from the comments already on the page; messages and mentions arrive with the first read
    v.ixLoaded = await until(p, () => !!document.querySelector('.ix-row[data-kind=message]') && !!document.querySelector('.ix-row[data-kind=mention]') && !document.querySelector('.ix-check').disabled, 20000);
    v.ix = await p.evaluate(() => ({ kinds: [...document.querySelectorAll('.ix-row')].map((r) => r.dataset.kind), tabs: [...document.querySelectorAll('.ix-f')].map((r) => r.textContent),
      commentsHidden: document.querySelector('#ibxComments').hidden && document.querySelector('#dmView').hidden }));
    await p.evaluate(() => document.querySelector('.ix-check').click()); await wait(500);
    v.ix.checked = await until(p, () => !document.querySelector('.ix-check').disabled, 40000);
    await wait(500);
    v.ix.kinds2 = await p.evaluate(() => [...document.querySelectorAll('.ix-row')].map((r) => r.dataset.kind));
    v.ix.html = await p.evaluate(() => !!document.querySelector('.ix-list img:not(.ix-thumb)') || !!window.__bpsInjected2);
    v.ix.junk = await junk(p, '#ixView'); v.ix.spill = await spill(p);
    await p.screenshot({ path: `${out}/interactions_${lang}_${w}.png` });
    await p.evaluate(() => document.querySelector('.ix-row[data-kind=mention]').click()); await wait(1200);
    v.ix.mentionBox = await p.evaluate(() => !!document.querySelector('#modalBody textarea'));
    if (first) {
      await p.type('#modalBody textarea', 'Thanks for the mention'); await p.evaluate(() => document.querySelector('#modalBody .ix-send').click()); await wait(1800);
    }
    await p.close();
    // Messages: the numbers
    p = await open({ 'bps.view': 'inbox', 'bps.ibxMode': 'messages' });
    await until(p, () => document.querySelectorAll('#dmList .dm-th').length > 0, 12000);
    v.dmSettled = await until(p, () => document.querySelectorAll('#dmList .dm-th').length > 0 && !document.querySelector('#dmList .dm-dot'), 30000);
    v.dm = await p.evaluate(() => ({ badges: [...document.querySelectorAll('#dmList .dm-th')].map((r) => (r.querySelector('.dm-badge') || {}).textContent || ''),
      tab: (document.querySelector('#ibxMode .dm-badge') || {}).textContent || '',
      overlap: [...document.querySelectorAll('#dmList .dm-th')].filter((r) => { const a = r.querySelector('.dm-th-top small'), bd = r.querySelector('.dm-badge'), nm = r.querySelector('.dm-th-top b');
        const hit = (x, y) => x && y && !(x.right <= y.left + 0.5 || y.right <= x.left + 0.5 || x.bottom <= y.top || y.bottom <= x.top);
        const A = a && a.getBoundingClientRect(), B = bd && bd.getBoundingClientRect(), N = nm && nm.getBoundingClientRect();
        return hit(A, B) || hit(N, A) || hit(N, B); }).length }));
    v.dm.spill = await spill(p);
    await p.screenshot({ path: `${out}/messages_numbers_${lang}_${w}.png` });
    if (!first) {                                                  // last: open the thread with 9: its number goes, here only
      await p.evaluate(() => [...document.querySelectorAll('#dmList .dm-th')].find((r) => r.querySelector('.dm-badge')).click());
      await until(p, () => document.querySelectorAll('#dmChat .dm-msg').length > 0, 10000); await wait(600);
      v.dm.opened = await p.evaluate(() => ({ badges: [...document.querySelectorAll('#dmList .dm-th')].map((r) => (r.querySelector('.dm-badge') || {}).textContent || ''),
        tab: (document.querySelector('#ibxMode .dm-badge') || {}).textContent || '', seen: !!document.querySelector('#dmChat .dm-seen') }));
      await p.reload({ waitUntil: 'domcontentloaded' }); await wait(2500);
      await until(p, () => document.querySelectorAll('#dmList .dm-th').length > 0 && !document.querySelector('#dmList .dm-dot'), 20000);
      v.dm.again = await p.evaluate(() => [...document.querySelectorAll('#dmList .dm-th')].map((r) => (r.querySelector('.dm-badge') || {}).textContent || ''));
    }
    await p.close();
    report.views.push(v);
  }
  await done(b, report);
}

// mode "v125": Today (the first tab: what needs you, the next 7 days), Simple / Pro, Inbox → Leads (filters, CSV)
// and point-and-fix (Point at something + click, and a drag from PIX), in English and Arabic, desktop and phone.
async function v125() {
  const b = await launch();
  const report = { errors: [], views: [] };
  const until = async (p, fn, ms, arg) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn, arg)) return true; await wait(250); } return false; };
  for (const [w, h, lang, theme] of [[1400, 900, 'en', 'dark'], [390, 820, 'ar', 'light']]) {
    const tag = `${w}px ${lang}`, first = !report.views.length, v = { tag };
    const p = await b.newPage(); await p.setViewport({ width: w, height: h });
    p.on('pageerror', (e) => report.errors.push(`${tag}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) report.errors.push(`${tag} console: ${m.text()}`); });
    const sent = [];
    p.on('request', (r) => { if (r.method() === 'POST' && /\/api\/(note|leads|uimode)$/.test(r.url())) { try { sent.push({ path: r.url().split('/api/')[1], body: JSON.parse(r.postData()) }); } catch (e) {} } });
    await p.evaluateOnNewDocument((l, th) => { try { localStorage.setItem('bps.lang', l); localStorage.setItem('bps.theme', th); localStorage.setItem('bps.view', 'posts'); localStorage.setItem('bps.ibxMode', 'comments');
      if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', 1); localStorage.removeItem('bps.heroDay'); localStorage.removeItem('bps.heroPin'); } } catch (e) {} }, lang, theme);   // each page: the first visit today
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await wait(2500);
    const spill = () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const junk = (sel) => p.evaluate((s) => /\b(null|undefined|NaN)\b/.test((document.querySelector(s) || {}).innerText || ''), sel);
    // Today opens first on a new visit (an old stored tab doesn't win)
    await until(p, () => document.querySelectorAll('.tdy-day').length === 7, 8000);
    v.today = await p.evaluate(() => ({ view: (document.querySelector('.tab[aria-selected=true]') || {}).dataset.view, firstTab: document.querySelector('.tabs .tab').dataset.view,
      needs: [...document.querySelectorAll('.tdy-need')].map((n) => n.dataset.k), days: document.querySelectorAll('.tdy-day').length,
      gaps: document.querySelectorAll('.tdy-day.gap').length, posts: document.querySelectorAll('.tdy-post').length,
      sum: (document.querySelector('.tdy-sum') || {}).textContent || '', quick: document.querySelectorAll('.tdy-q').length,
      nums: document.querySelectorAll('.tdy-num').length, free: !!document.querySelector('.tdy-free'), hint: !!document.querySelector('.tdy-prohint') }));
    v.today.junk = await junk('#today'); v.today.spill = await spill();
    await p.screenshot({ path: `${out}/today_${lang}_${w}.png`, fullPage: true });
    // the header: big on the first visit of the day; the first tab change folds it into a slim strip
    const hero = () => p.evaluate(() => ({ folded: document.documentElement.classList.contains('hero-folded'), h: Math.round(document.querySelector('#hero').getBoundingClientRect().height),
      btn: document.querySelector('#heroFold').getAttribute('aria-expanded'), mini: getComputedStyle(document.querySelector('.hero-mini')).display !== 'none',
      top: Math.round(document.querySelector('.topbar').getBoundingClientRect().height), listen: getComputedStyle(document.querySelector('#listenPill')).display !== 'none',
      dot: getComputedStyle(document.querySelector('#brandDot')).display !== 'none',
      note: getComputedStyle(document.querySelector('#heroNote')).display !== 'none' ? document.querySelector('#heroNote').textContent : '' }));
    v.hero = { first: await hero() };
    // the key 3 still goes to Posts (tabs are 1-6 now)
    await p.keyboard.press('3'); await wait(700);
    v.key3 = await p.evaluate(() => document.querySelector('.tab[aria-selected=true]').dataset.view);
    v.hero.afterTab = await hero();
    await p.screenshot({ path: `${out}/strip_${lang}_${w}.png` });
    await p.evaluate(() => document.querySelector('#heroNote').click()); await wait(500);       // the strip's line opens Today
    v.hero.noteGoes = await p.evaluate(() => document.querySelector('.tab[aria-selected=true]').dataset.view);
    await p.evaluate(() => document.querySelector('.tab[data-view=posts]').click()); await wait(400);
    await p.keyboard.press('1'); await wait(400);
    if (first) {                                     // Simple hides the advanced tools; Pro brings them back (saved in the workspace)
      const shown = () => p.evaluate(() => ({ trials: getComputedStyle(document.querySelector('#zTrials')).display !== 'none', mode: document.documentElement.dataset.mode,
        ixTab: !!document.querySelector('.ix-tab') && getComputedStyle(document.querySelector('.ix-tab')).display !== 'none',
        ldTab: !!document.querySelector('.ld-tab') && getComputedStyle(document.querySelector('.ld-tab')).display !== 'none' }));
      v.pro = await shown();
      await p.evaluate(() => document.querySelectorAll('.tdy-mode button')[0].click()); await until(p, () => document.documentElement.dataset.mode === 'simple', 5000); await wait(300);
      v.simple = await shown();
      await p.evaluate(() => document.querySelector('.tab[data-view=today]').click()); await wait(500);
      v.todaySimple = await p.evaluate(() => ({ quick: document.querySelectorAll('.tdy-q').length, nums: document.querySelectorAll('.tdy-num').length,
        days: document.querySelectorAll('.tdy-day').length, free: document.querySelectorAll('.tdy-free .tdy-plan').length, hint: !!document.querySelector('.tdy-prohint'),
        needs: [...document.querySelectorAll('.tdy-need')].map((n) => n.dataset.k) }));
      v.todaySimple.spill = await spill();
      await p.screenshot({ path: `${out}/today_simple_${lang}_${w}.png` });
      v.simpleMore = await p.evaluate(() => ({ net: getComputedStyle(document.querySelector('#netTabs')).display !== 'none',
        audience: getComputedStyle(document.querySelector('#demo').closest('.card')).display !== 'none', ver: getComputedStyle(document.querySelector('#topVersion')).display !== 'none' }));
      await p.reload({ waitUntil: 'domcontentloaded' }); await wait(2500);
      v.simpleAfterReload = await shown();
      v.hero.reload = await hero();                                  // later the same day: the strip from the start
      await p.evaluate(() => document.querySelector('#heroFold').click()); await wait(700);
      v.hero.opened = await hero();
      await p.reload({ waitUntil: 'domcontentloaded' }); await wait(2500);
      v.hero.keptOpen = await hero();                                // opened by hand: stays open
      await p.evaluate(() => document.querySelector('#heroFold').click()); await wait(700);
      v.hero.foldedAgain = await hero();
      await p.evaluate(() => document.querySelectorAll('.tdy-mode button')[1].click()); await until(p, () => document.documentElement.dataset.mode === 'pro', 5000); await wait(300);
      v.proAgain = await shown();
    }
    // Inbox → Leads
    await p.evaluate(() => document.querySelector('.tab[data-view=inbox]').click()); await wait(500);
    await p.evaluate(() => document.querySelector('#ibxMode .ld-tab').click());
    v.ldLoaded = await until(p, () => document.querySelectorAll('.ld-row').length > 0, 15000);
    v.ld = await p.evaluate(() => ({ rows: document.querySelectorAll('.ld-row').length, funnel: (document.querySelector('.ld-funnel') || {}).textContent || '',
      filters: [...document.querySelectorAll('.ld-f')].map((x) => x.textContent), first: (document.querySelector('.ld-row .ld-top b') || {}).textContent || '',
      more: !!document.querySelector('.ld-more'), html: !!document.querySelector('.ld-list img') || !!window.__bpsInjected3,
      hidden: document.querySelector('#ibxComments').hidden && document.querySelector('#dmView').hidden }));
    v.ld.junk = await junk('#ldView'); v.ld.spill = await spill();
    await p.screenshot({ path: `${out}/leads_${lang}_${w}.png` });
    await p.evaluate(() => document.querySelector('.ld-f[data-f=clicked]').click()); await wait(300);
    v.ld.clicked = await p.evaluate(() => document.querySelectorAll('.ld-row').length);
    await p.evaluate(() => document.querySelector('.ld-f[data-f=all]').click()); await wait(300);
    await p.type('.ld-q', 'noura'); await wait(300);
    v.ld.search = await p.evaluate(() => [...document.querySelectorAll('.ld-row .ld-top b')].map((x) => x.textContent));
    if (first) { await p.evaluate(() => document.querySelector('.ld-csv').click()); await wait(1200); }
    await p.evaluate(() => document.querySelector('#ibxMode .btn').click()); await wait(300);       // back to Comments for the next visit
    // point and fix: "Point at something", then click a tab
    await p.evaluate(() => document.querySelector('.tab[data-view=today]').click()); await wait(500);
    await p.evaluate(() => document.querySelector('.tdy-point').click()); await wait(400);
    const at = await p.evaluate(() => { const r = document.querySelector('.tab[data-view=plan]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await p.mouse.move(at[0], at[1], { steps: 6 }); await wait(200);
    v.pk = { chip: await p.evaluate(() => (document.querySelector('.pk-chip:not([hidden])') || {}).textContent || '') };
    await p.mouse.click(at[0], at[1]); await wait(400);
    v.pk.box = await p.evaluate(() => ({ open: !!document.querySelector('.pk-box'), label: (document.querySelector('.pk-box .pk-at b') || {}).textContent || '',
      stillToday: document.querySelector('.tab[aria-selected=true]').dataset.view }));
    v.pk.boxSpill = await p.evaluate(() => { const r = document.querySelector('.pk-box').getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight; });
    await p.screenshot({ path: `${out}/point_${lang}_${w}.png` });
    if (first) {
      await p.type('.pk-box textarea', 'Make the Plan tab clearer');
      await p.evaluate(() => document.querySelector('.pk-send').click()); await wait(900);
      v.pk.closed = await p.evaluate(() => !document.querySelector('.pk-box') && !document.querySelector('.pk-svg'));
      // drag a line from PIX onto the Growth tab: the box opens there; the chat does not
      const fab = await p.evaluate(() => { const r = document.querySelector('#noteFab').getBoundingClientRect(); return [r.left + r.width / 2, r.top + Math.min(r.height / 2, 30)]; });
      const to = await p.evaluate(() => { const r = document.querySelector('.tab[data-view=growth]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await p.mouse.move(fab[0], fab[1]); await p.mouse.down(); await p.mouse.move(to[0], to[1], { steps: 14 }); await wait(150);
      v.pk.line = await p.evaluate(() => !!document.querySelector('.pk-svg .pk-line') && (document.querySelector('.pk-line').getAttribute('d') || '').startsWith('M'));
      await p.mouse.up(); await wait(500);
      v.pk.drag = await p.evaluate(() => ({ open: !!document.querySelector('.pk-box'), label: (document.querySelector('.pk-box .pk-at b') || {}).textContent || '',
        chat: !document.querySelector('#modal').hidden }));
      await p.keyboard.press('Escape'); await wait(300);
      v.pk.esc = await p.evaluate(() => !document.querySelector('.pk-box') && !document.querySelector('.pk-svg'));
    } else { await p.keyboard.press('Escape'); await wait(200); }
    v.sent = sent;
    report.views.push(v);
    await p.close();
  }
  await done(b, report);
}

// mode "people": Inbox → People (who left a trace, their Instagram id, the posts they touched), English desktop
// and Arabic phone: the list, the posts strip, filters, search by id, a row's details, copy the id, the CSV.
// "extras": the windows added on 2026-12-12 (top fans, a person's page, thank-you drafts, offers, why it worked,
// hook library, series planner, weekly report, three more networks). English desktop dark + Arabic phone light.
async function extras() {
  const b = await launch();
  const report = { errors: [], views: [] };
  const until = async (p, fn, ms, arg) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn, arg)) return true; await wait(200); } return false; };
  for (const [w, h, lang, theme] of [[1400, 900, 'en', 'dark'], [390, 820, 'ar', 'light']]) {
    const tag = `${w}px ${lang}`, first = !report.views.length, v = { tag, spills: {}, junk: [] };
    const p = await b.newPage(); await p.setViewport({ width: w, height: h });
    p.on('pageerror', (e) => report.errors.push(`${tag}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) report.errors.push(`${tag} console: ${m.text()}`); });
    const sent = [];
    p.on('request', (r) => { const m = /\/api\/(people|offers|insight|hooks|series|weekly|connect)$/.exec(r.url()); if (r.method() === 'POST' && m) { try { sent.push({ path: m[1], body: JSON.parse(r.postData() || '{}') }); } catch (e) {} } });
    await p.evaluateOnNewDocument((l, th) => { try { localStorage.setItem('bps.lang', l); localStorage.setItem('bps.theme', th); localStorage.setItem('bps.ibxMode', 'comments'); } catch (e) {} }, lang, theme);
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await wait(2500);
    // every window: nothing past the screen edge, nothing wider than its own box, no null/undefined on screen
    const look = async (name) => {
      const r = await p.evaluate(() => { const m = document.querySelector('#modal .modal'), open = m && !document.querySelector('#modal').hidden;
        const page = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        const out = open ? [...m.querySelectorAll('*')].filter((n) => { const r = n.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1); }).length : 0;
        const host = open ? m : document.querySelector('main') || document.body;
        return { open, page, out, junk: /\b(null|undefined|NaN)\b/.test(host.innerText || '') }; });
      if (r.page > 0 || r.out > 0) v.spills[name] = r;
      if (r.junk) v.junk.push(name);
      await p.screenshot({ path: `${out}/x_${name}_${lang}_${w}.png` });
      return r.open;
    };
    const shut = async () => { await p.evaluate(() => { const c = document.querySelector('#modal .x-close') || document.querySelector('#modal .modal-x'); if (c) c.click(); });
      if (!(await until(p, () => document.querySelector('#modal').hidden, 2500))) { await p.keyboard.press('Escape'); await until(p, () => document.querySelector('#modal').hidden, 2500); } await wait(250); };
    const click = (sel) => p.evaluate((s) => { const n = document.querySelector(s); if (n) n.click(); return !!n; }, sel);
    const names = () => p.evaluate(() => [...document.querySelectorAll('.pp-row .ld-top b')].map((x) => x.textContent.replace(/^★\s*/, '')));
    // Today: the top fan who waits
    await click('.tab[data-view=today]'); await wait(600);
    v.today = await until(p, () => !!document.querySelector('.tdy-need[data-k=fans]'), 8000);
    await look('today');
    // People: Top fans, the score, the star
    await click('.tab[data-view=inbox]'); await wait(500);
    await click('#ibxMode .pp-tab');
    await until(p, () => document.querySelectorAll('.pp-row').length > 0, 15000); await wait(400);
    await click('.pp-f[data-f=fans]'); await wait(400);
    v.fans = await names();
    v.score = await p.evaluate(() => ((document.querySelector('.pp-row .pp-score') || {}).textContent || '').trim());
    await look('fans');
    if (first) { await click('.pp-row .pp-star'); v.starred = await until(p, () => { const s = document.querySelector('.pp-row .pp-star'); return !!s && s.getAttribute('aria-pressed') === 'true'; }, 6000); }
    // one person's page
    await click('.pp-row .pp-page');
    await until(p, () => !!document.querySelector('#modal .pn-head'), 8000); await wait(300);
    v.person = await p.evaluate(() => ({ id: ((document.querySelector('#modal .pp-id') || {}).textContent || '').trim(), why: document.querySelectorAll('#modal .pn-why .ld-chip').length,
      events: document.querySelectorAll('#modal .pn-hist .pp-ev').length, reply: document.querySelectorAll('#modal .pn-reply').length }));
    await look('person');
    await p.evaluate((txt) => { const n = document.querySelector('#modal .pn-note'); n.value = txt; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, 'Asked about the course ' + lang);
    await click('#modal .pn-save');
    v.person.saved = await until(p, () => !!document.querySelector('#modal .pn-save') && !document.querySelector('#modal .pn-save').disabled && !(document.querySelector('#modal .err') || {}).textContent, 6000)
      && sent.some((x) => x.path === 'people' && x.body.op === 'mark' && /Asked about the course/.test(x.body.note || ''));
    await shut();
    // thank-you drafts
    await click('.pp-thank');
    await until(p, () => !!document.querySelector('#modal .tk-row, #modal .empty'), 8000); await wait(300);
    v.thanks = { rows: await p.evaluate(() => document.querySelectorAll('#modal .tk-row').length) };
    await look('thanks');
    await click('#modal .tk-ask');
    v.thanks.asked = await until(p, () => document.querySelector('#modal').hidden, 6000) || sent.some((x) => x.body.op === 'thanks_ask');
    v.thanks.asked = v.thanks.asked && sent.some((x) => x.body.op === 'thanks_ask');
    await shut();
    // offers
    await click('.pp-offers');
    await until(p, () => !!document.querySelector('#modal .of-row, #modal .empty'), 8000); await wait(300);
    v.offers = await p.evaluate(() => ({ rows: document.querySelectorAll('#modal .of-row').length, steps: document.querySelectorAll('#modal .of-step').length }));
    await look('offers'); await shut();
    // Growth tools
    await click('.tab[data-view=growth]'); await wait(700);
    await look('growth');
    await click('#gtWhy');
    await until(p, () => !!document.querySelector('#modal .wh-facts, #modal .wh-none'), 8000); await wait(300);
    v.why = await p.evaluate(() => ({ facts: document.querySelectorAll('#modal .wh-list li').length, cols: document.querySelectorAll('#modal .wh-col').length }));
    await look('why'); await shut();
    await click('#gtHooks');
    await until(p, () => !!document.querySelector('#modal .hk-kept'), 8000); await wait(300);
    v.hooks = await p.evaluate(() => ({ rows: document.querySelectorAll('#modal .hk-row:not([data-kept])').length, kept: document.querySelectorAll('#modal .hk-row[data-kept]').length }));
    await look('hooks');
    if (first) { await p.evaluate(() => { const k = [...document.querySelectorAll('#modal .hk-keep')].find((x) => !x.disabled); if (k) k.click(); }); await until(p, () => document.querySelectorAll('#modal .hk-row[data-kept]').length > 1, 5000); }
    await shut();
    await click('#gtSeries');
    await until(p, () => !!document.querySelector('#modal .sr-form'), 8000); await wait(300);
    v.series = { parts: await p.evaluate(() => document.querySelectorAll('#modal .sr-part').length) };
    await look('series');
    await p.evaluate(() => { const n = document.querySelector('#modal .sr-idea'); n.value = 'Teach agents from zero'; n.dispatchEvent(new Event('input', { bubbles: true })); });
    await click('#modal .sr-ask');
    v.series.asked = await until(p, () => !document.querySelector('#modal .sr-idea') || document.querySelector('#modal .sr-idea').value === '', 6000) && sent.some((x) => x.path === 'series' && x.body.op === 'ask');
    await shut();
    await click('#gtWeekly');
    await until(p, () => !!document.querySelector('#modal .wk-make'), 8000);
    await click('#modal .wk-make');
    v.weekly = { link: await until(p, () => { const a = document.querySelector('#modal .wk-html'); return !!a && /\/report\?f=week-/.test(a.getAttribute('href') || ''); }, 30000),
      pdf: await p.evaluate(() => !!document.querySelector('#modal .wk-pdf')), err: await p.evaluate(() => (document.querySelector('#modal .err') || {}).textContent || '') };
    await look('weekly'); await shut();
    // three more networks; X says what it costs before connecting
    await p.keyboard.down('Control'); await p.keyboard.press('k'); await p.keyboard.up('Control'); await wait(500);
    await p.keyboard.type('connect'); await wait(400); await p.keyboard.press('Enter');
    await until(p, () => !!document.querySelector('#modal .acc-row'), 6000); await wait(300);
    v.nets = await p.evaluate(() => [...document.querySelectorAll('#modal .acc-row')].map((x) => x.dataset.net).filter((x) => ['threads', 'twitter', 'youtube'].includes(x)));
    await look('connect');
    if (first) { await click('#modal .acc-row[data-net=twitter] .btn'); v.xcost = await until(p, () => !!document.querySelector('#modal .x-cost-p'), 5000); await look('xcost');
      v.xcostSent = sent.some((x) => x.path === 'connect'); }
    await p.keyboard.press('Escape'); await wait(400);
    v.sent = sent;
    report.views.push(v);
    await p.close();
  }
  await done(b, report);
}

async function people() {
  const b = await launch();
  const report = { errors: [], views: [] };
  const until = async (p, fn, ms, arg) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn, arg)) return true; await wait(250); } return false; };
  for (const [w, h, lang, theme] of [[1400, 900, 'en', 'dark'], [390, 820, 'ar', 'light']]) {
    const tag = `${w}px ${lang}`, first = !report.views.length, v = { tag };
    const p = await b.newPage(); await p.setViewport({ width: w, height: h });
    p.on('pageerror', (e) => report.errors.push(`${tag}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) report.errors.push(`${tag} console: ${m.text()}`); });
    const sent = [];
    p.on('request', (r) => { if (r.method() === 'POST' && /\/api\/people$/.test(r.url())) { try { sent.push({ path: 'people', body: JSON.parse(r.postData()) }); } catch (e) {} } });
    await p.evaluateOnNewDocument((l, th) => { try { localStorage.setItem('bps.lang', l); localStorage.setItem('bps.theme', th); localStorage.setItem('bps.ibxMode', 'comments');
      window.__copied = ''; const c = navigator.clipboard || {}; try { Object.defineProperty(navigator, 'clipboard', { value: { ...c, writeText: (x) => { window.__copied = String(x); return Promise.resolve(); } }, configurable: true }); } catch (e) {} } catch (e) {} }, lang, theme);
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await wait(2500);
    const spill = () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const names = () => p.evaluate(() => [...document.querySelectorAll('.pp-row .ld-top b')].map((x) => x.textContent));
    await p.evaluate(() => document.querySelector('.tab[data-view=inbox]').click()); await wait(500);
    await p.evaluate(() => document.querySelector('#ibxMode .pp-tab').click());
    v.loaded = await until(p, () => document.querySelectorAll('.pp-row').length > 0, 15000);
    await wait(400);
    v.pp = await p.evaluate(() => ({ rows: document.querySelectorAll('.pp-row').length, funnel: (document.querySelector('.pp-funnel') || {}).textContent || '',
      filters: [...document.querySelectorAll('.pp-f')].map((x) => x.textContent), filterKeys: [...document.querySelectorAll('.pp-f')].map((x) => x.dataset.f), first: (document.querySelector('.pp-row .ld-top b') || {}).textContent || '',
      firstId: (document.querySelector('.pp-row .pp-id') || {}).textContent || '', strip: document.querySelectorAll('.pp-post').length,
      thumbs: document.querySelectorAll('.pp-row:first-child .pp-th').length, more: !!document.querySelector('.pp-more'),
      junk: /\b(null|undefined|NaN)\b/.test(document.querySelector('#ppView').innerText || ''),
      hidden: document.querySelector('#ibxComments').hidden && document.querySelector('#dmView').hidden && document.querySelector('#ldView').hidden }));
    v.pp.spill = await spill();
    await p.screenshot({ path: `${out}/people_${lang}_${w}.png` });
    // a post in the strip: who touched it, with the post's own views
    await p.evaluate(() => document.querySelector('.pp-post[data-post=postB]').click()); await wait(300);
    v.pp.onPostB = await names();
    v.pp.postNote = await p.evaluate(() => (document.querySelector('.pp-postnote') || {}).textContent || '');
    await p.evaluate(() => document.querySelector('.pp-post[data-post=postB]').click()); await wait(300);
    v.pp.cleared = await p.evaluate(() => document.querySelectorAll('.pp-row').length);
    await p.evaluate(() => document.querySelector('.pp-f[data-f=repeat]').click()); await wait(300);
    v.pp.repeat = await names();
    if (first) { await p.evaluate(() => document.querySelector('.pp-csv').click()); await wait(1200); }
    await p.evaluate(() => document.querySelector('.pp-f[data-f=all]').click()); await wait(300);
    await p.type('.pp-q', '900222'); await wait(300);
    v.pp.byId = await names();
    await p.evaluate(() => { const q = document.querySelector('.pp-q'); q.value = ''; q.dispatchEvent(new Event('input')); }); await wait(300);
    // a row opens what they did
    await p.evaluate(() => document.querySelector('.pp-row .pp-open').click()); await wait(300);
    v.pp.events = await p.evaluate(() => document.querySelectorAll('.pp-row.open .pp-ev').length);
    v.pp.detailInView = await p.evaluate(() => { const r = document.querySelector('.pp-detail').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; });
    v.pp.spill = Math.max(v.pp.spill, await spill());
    await p.screenshot({ path: `${out}/people_open_${lang}_${w}.png` });
    if (first) { await p.evaluate(() => document.querySelector('.pp-row .pp-copy').click()); await wait(300); v.copied = await p.evaluate(() => window.__copied); }
    v.pp.tip = await p.evaluate(() => { const n = document.querySelector('.pp-idline'); return !!n; });
    if (first) {
      // Simple keeps People; Ctrl+K → people opens it
      await p.evaluate(() => document.querySelector('.tab[data-view=today]').click()); await wait(400);
      const hasMode = await p.evaluate(() => document.querySelectorAll('.tdy-mode button').length >= 2);
      if (hasMode) { await p.evaluate(() => document.querySelectorAll('.tdy-mode button')[0].click()); await until(p, () => document.documentElement.dataset.mode === 'simple', 5000); }
      await p.evaluate(() => document.querySelector('.tab[data-view=inbox]').click()); await wait(400);
      v.simpleTab = await p.evaluate(() => document.documentElement.dataset.mode === 'simple' && !!document.querySelector('.pp-tab') && getComputedStyle(document.querySelector('.pp-tab')).display !== 'none');
      await p.evaluate(() => document.querySelector('.tab[data-view=today]').click()); await wait(300);
      if (hasMode) { await p.evaluate(() => document.querySelectorAll('.tdy-mode button')[1].click()); await until(p, () => document.documentElement.dataset.mode === 'pro', 5000); }
      await p.evaluate(() => document.querySelector('#ibxMode') && localStorage.setItem('bps.ibxMode', 'comments'));
      // wait for each step instead of a fixed pause: a slow machine (GitHub's Linux runner) needed longer than 0.8 s
      await p.keyboard.down('Control'); await p.keyboard.press('k'); await p.keyboard.up('Control');
      const palOpen = await until(p, () => !document.querySelector('#palette').hidden && document.activeElement === document.querySelector('#paletteInput'), 5000);
      await p.keyboard.type('people');
      const palList = await until(p, () => document.querySelector('#paletteInput').value === 'people' && document.querySelectorAll('#paletteList li').length > 0, 5000);
      await wait(200); await p.keyboard.press('Enter');
      const palDone = await until(p, () => (document.querySelector('.tab[aria-selected=true]') || {}).dataset.view === 'inbox' && !document.querySelector('#ppView').hidden, 10000);
      v.palette = palDone ? 'people' : 'no';
      if (!palDone) v.paletteWhy = await p.evaluate((o, l) => `opened=${o} list=${l} view=${(document.querySelector('.tab[aria-selected=true]') || {}).dataset.view} ppHidden=${document.querySelector('#ppView').hidden} palHidden=${document.querySelector('#palette').hidden} items=${[...document.querySelectorAll('#paletteList li')].slice(0, 3).map((x) => x.textContent).join(' | ')}`, palOpen, palList);
    }
    v.sent = sent;
    report.views.push(v);
    await p.close();
  }
  await done(b, report);
}

// mode "avatars": profile pictures in People, a person's page and Leads (saved pictures; the letter when there is none)
async function avatars() {
  const b = await launch();
  const report = { errors: [], views: [] };
  const until = async (p, fn, ms, arg) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn, arg)) return true; await wait(250); } return false; };
  for (const [w, h, lang, theme] of [[1400, 900, 'en', 'dark'], [390, 820, 'ar', 'light']]) {
    const tag = `${w}px ${lang}`, first = !report.views.length, v = { tag };
    const p = await b.newPage(); await p.setViewport({ width: w, height: h });
    p.on('pageerror', (e) => report.errors.push(`${tag}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) report.errors.push(`${tag} console: ${m.text()}`); });
    await p.evaluateOnNewDocument((l, th) => { try { localStorage.setItem('bps.lang', l); localStorage.setItem('bps.theme', th); localStorage.setItem('bps.ibxMode', 'comments'); } catch (e) {} }, lang, theme);
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await wait(2500);
    const row = (name) => p.evaluate((n) => { const r = [...document.querySelectorAll('.pp-row')].find((x) => (x.querySelector('.ld-top b') || {}).textContent === '@' + n); if (!r) return null;
      const a = r.querySelector('.ld-av'); if (a.tagName !== 'IMG') return a.textContent;
      return { img: true, drawn: a.complete && a.naturalWidth > 0, round: getComputedStyle(a).borderRadius === '50%', size: Math.round(a.getBoundingClientRect().width) }; }, name);
    const openPeople = async () => { await p.evaluate(() => document.querySelector('.tab[data-view=inbox]').click()); await wait(400);
      await p.evaluate(() => document.querySelector('#ibxMode .pp-tab').click()); await until(p, () => document.querySelectorAll('.pp-row').length > 0, 15000); };
    await openPeople();
    // pictures load as their row comes into view: bring each row in, then wait until it drew or fell back to the letter
    for (const n of ['omar_dev', 'sara.codes']) {
      await p.evaluate((n) => { const r = [...document.querySelectorAll('.pp-row')].find((x) => (x.querySelector('.ld-top b') || {}).textContent === '@' + n); if (r) r.scrollIntoView({ block: 'center' }); }, n);
      await until(p, (n) => { const r = [...document.querySelectorAll('.pp-row')].find((x) => (x.querySelector('.ld-top b') || {}).textContent === '@' + n); const a = r && r.querySelector('.ld-av'); return a && (a.tagName !== 'IMG' || (a.complete && a.naturalWidth > 0)); }, 8000, n);
    }
    await wait(400);
    v.sara = await row('sara.codes'); v.omar = await row('omar_dev'); v.noura = await row('noura_kw');
    v.pics = await p.evaluate(() => document.querySelectorAll('.pp-row img.ld-pic').length);
    v.tip = await p.evaluate(() => { const i = document.querySelector('.pp-row img.ld-pic'); return !!i && i.matches('.ld-pic'); });
    v.spill = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await p.screenshot({ path: `${out}/avatars_${lang}_${w}.png` });
    // the person's page: the same picture, bigger
    await p.evaluate(() => { const r = [...document.querySelectorAll('.pp-row')].find((x) => x.querySelector('img.ld-pic')); r.querySelector('.pp-page').click(); });
    await until(p, () => !!document.querySelector('.pn-head .pn-av'), 8000); await wait(400);
    v.person = await p.evaluate(() => { const a = document.querySelector('.pn-head .pn-av'); return a ? { img: a.tagName === 'IMG', size: Math.round(a.getBoundingClientRect().width) } : {}; });
    await p.screenshot({ path: `${out}/avatars_person_${lang}_${w}.png` });
    await p.keyboard.press('Escape'); await wait(400);
    // Leads: the gift list shows it too
    await p.evaluate(() => document.querySelector('#ibxMode .ld-tab').click());
    await until(p, () => document.querySelectorAll('.ld-row').length > 0, 15000); await wait(500);
    v.leads = await p.evaluate(() => { const i = document.querySelector('#ldView .ld-row img.ld-pic'); return !!i && i.complete && i.naturalWidth > 0; });
    v.spill = Math.max(v.spill, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
    if (first) {
      // Settings → Preferences: off = letters only
      const pref = () => p.evaluate(() => document.querySelector('#ppPicBtn').textContent.toLowerCase());
      v.prefOn = await pref();
      await p.evaluate(() => document.querySelector('#ppPicBtn').click());
      await until(p, () => document.querySelector('#ppPicBtn').textContent.toLowerCase() === 'off', 8000);
      v.prefOff = await pref();
      await openPeople(); await wait(500);
      v.offPics = await p.evaluate(() => document.querySelectorAll('.pp-row img.ld-pic').length);
      v.offLetter = await row('sara.codes');
      await p.evaluate(() => document.querySelector('#ppPicBtn').click());
      v.backOn = await until(p, () => document.querySelector('#ppPicBtn').textContent.toLowerCase() === 'on', 8000);
      await openPeople(); await until(p, () => !!document.querySelector('.pp-row img.ld-pic'), 8000);
    }
    report.views.push(v);
    await p.close();
  }
  await done(b, report);
}

if (mode === 'replies') replies().catch(fail);
else if (mode === 'v124') v124().catch(fail);
else if (mode === 'v125') v125().catch(fail);
else if (mode === 'sort') sortCheck().catch(fail);
else if (mode === 'people') people().catch(fail);
else if (mode === 'avatars') avatars().catch(fail);
else if (mode === 'extras') extras().catch(fail);
else (async () => {
  const b = await launch();
  const report = { errors: [], tabs: [], overflow: [], chat: null };
  for (const [w, h, theme] of [[1400, 900, 'dark'], [390, 820, 'light']]) {
    const p = await b.newPage(); await p.setViewport({ width: w, height: h });
    p.on('pageerror', (e) => report.errors.push(`${w}px ${theme}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) report.errors.push(`${w}px ${theme} console: ${m.text()}`); });
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await wait(2500);
    await p.evaluate((th) => { document.documentElement.dataset.theme = th; }, theme);
    const tabs = await p.evaluate(() => [...document.querySelectorAll('.tabs button, .tabs [role=tab]')].map((t, i) => [i, t.textContent.trim()]));
    for (const [i, name] of tabs) {
      await p.evaluate((k) => document.querySelectorAll('.tabs button, .tabs [role=tab]')[k].click(), i); await wait(900);
      const spill = await p.evaluate(() => {          // elements wider than the screen (cut / sideways scroll)
        const vw = document.documentElement.clientWidth, bad = [];
        for (const el of document.querySelectorAll('main *, section *, .card *')) {
          const r = el.getBoundingClientRect(); if (!r.width || !el.offsetParent) continue;
          if (r.right > vw + 2 && getComputedStyle(el).position !== 'fixed' && !el.closest('[style*="overflow"], .cands, .heat, .tg, .cal, .table-wrap, .media-strip, .frames, .kpis, pre, .scroll-x, .tabs')) bad.push((el.className || el.tagName).toString().slice(0, 40));
        }
        return [...new Set(bad)].slice(0, 5);
      });
      if (spill.length) report.overflow.push(`${w}px ${name}: ${spill.join(', ')}`);
      report.tabs.push(`${w}px ${theme} ${name}`);
      await p.screenshot({ path: `${out}/ui_${w}_${i}.png` });
    }
    // PIX chat: opens on the newest message
    await p.evaluate(() => document.querySelector('#noteFab') && document.querySelector('#noteFab').click()); await wait(1500);
    const chat = await p.evaluate(() => { const l = document.querySelector('.chat-list'); return l ? l.scrollHeight - l.scrollTop - l.clientHeight : null; });
    if (w === 1400) report.chat = chat;
    await p.close();
  }
  await done(b, report);
})().catch(fail);
