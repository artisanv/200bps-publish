// Browser check of the dashboard (run by tests/test_ui.py): every tab opens without a JavaScript
// error, at desktop and phone size, light and dark; the PIX chat opens on its newest message;
// nothing spills past the screen edge. Usage: node ui_smoke.js <url> <out-dir> <puppeteer-core path> <chrome>
// With a 5th argument "replies": only the Inbox, in English and Arabic, at desktop and phone size, and
// what its cards show for replies written inside a thread (test_ui.py puts those comments in the cache first),
// that a long list is drawn 40 at a time with "Show 40 more", and what "Ask PIX to draft replies" sends.
const [url, out, pptr, chrome, mode] = process.argv.slice(2);
const puppeteer = require(pptr);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (e) => { console.log(JSON.stringify({ fatal: String(e && e.stack || e) })); process.exit(1); };

async function replies() {
  const b = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox'] });
  const report = { errors: [], views: [] };
  for (const [w, h, theme, lang] of [[1400, 900, 'dark', 'en'], [390, 820, 'light', 'ar'], [390, 820, 'dark', 'en'], [1400, 900, 'light', 'ar']]) {
    const p = await b.newPage(); await p.setViewport({ width: w, height: h });
    const tag = `${w}px ${theme} ${lang}`;
    p.on('pageerror', (e) => report.errors.push(`${tag}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) report.errors.push(`${tag} console: ${m.text()}`); });
    await p.evaluateOnNewDocument((l) => { try { localStorage.setItem('bps.lang', l); localStorage.setItem('bps.view', 'inbox'); } catch (e) {} }, lang);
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
  await b.close();
  console.log(JSON.stringify(report));
}

// mode "sort": the Posts tab in English and Arabic: the order of the posts for 📅 Post date and 🆕 Date created,
// newest and oldest first, the date each card shows, and that the choice is remembered after a reload.
async function sortCheck() {
  const b = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox'] });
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
    report.views.push(v);
    await p.close();
  }
  await b.close();
  console.log(JSON.stringify(report));
}

if (mode === 'replies') replies().catch(fail);
else if (mode === 'sort') sortCheck().catch(fail);
else (async () => {
  const b = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox'] });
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
  await b.close();
  console.log(JSON.stringify(report));
})().catch(fail);
