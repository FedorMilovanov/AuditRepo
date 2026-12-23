// Probe 2: hit-area expansion (offset hit-test), CDP touch gestures, panels, playback, landscape sheet, genealogy, text-scaling, keyboard-shrink.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
const DIST = '/tmp/gb-product/dist';
const OUT = '/tmp/gb-mobile/out';
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(DIST, p);
  if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('nf'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const log = (o) => { const line = JSON.stringify(o); console.log(line.slice(0, 500)); fs.appendFileSync(path.join(OUT, 'probe2.jsonl'), line + '\n'); };
const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args.filter(a => a !== '--single-process'), '--no-sandbox'] });
async function newPage(viewport, opts = {}) {
  const ctx = await browser.newContext({ viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: 'block', ...opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname === '127.0.0.1' || u.hostname === 'localhost') r.continue(); else r.abort(); });
  page._errors = errors;
  return { ctx, page };
}
async function goto(page, route, wait = 1100) {
  await page.goto(base + route, { waitUntil: 'load', timeout: 20000 }).catch(async () => { await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 20000 }); });
  await page.waitForTimeout(wait);
  return page.evaluate(() => ({ iw: innerWidth, ih: innerHeight, vv: visualViewport ? { w: visualViewport.width, h: visualViewport.height, scale: visualViewport.scale, offsetTop: visualViewport.offsetTop } : null, scrollY, overflowX: document.documentElement.scrollWidth > innerWidth }));
}
const SPEECH_FIXTURE = () => {
  const mk = () => ({ getVoices: () => [{ name: 'fixture', lang: 'ru-RU' }], voices: [], defaultVoice: null, pending: false, paused: false, speaking: true,
    speak(u) { this._u = u; }, pause() {}, resume() {}, cancel() {}, onvoiceschanged: null });
  window.speechSynthesis = mk();
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.lang = 'ru-RU'; this.rate = 1; this.onend = null; this.onerror = null; } };
};

// ---- hit-expansion: sample elementFromPoint on a grid around element centre ----
async function hitGrid(page, selector, label, route) {
  const data = await page.evaluate(({ sel, label }) => {
    const el = document.querySelector(sel);
    if (!el) return { found: false, selector: sel };
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
    const sample = (dx, dy) => { const t = document.elementFromPoint(cx + dx, cy + dy); return t ? (t === el || el.contains(t) ? 'SELF' : (t.id || String(t.className || '').split(' ')[0] || t.tagName)) : 'null'; };
    const grid = {};
    for (const dx of [-12, -8, -6, -4, -2, 0, 2, 4, 6, 8, 12]) { grid['dx' + dx] = sample(dx, 0); }
    for (const dy of [-12, -8, -6, -4, -2, 0, 2, 4, 6, 8, 12]) { grid['dy' + dy] = sample(0, dy); }
    const desc = (n) => n ? (n.id || String(n.className || '').slice(0, 50) || n.tagName) : null;
    return { found: true, selector: sel, label, rect: { w: +r.width.toFixed(2), h: +r.height.toFixed(2), x: +r.x.toFixed(1), y: +r.y.toFixed(1) },
      padding: cs.padding, lineHeight: cs.lineHeight, fontSize: cs.fontSize, position: cs.position, zIndex: cs.zIndex, pointerEvents: cs.pointerEvents,
      centerHit: sample(0, 0), grid, parent: desc(el.parentElement), iw: innerWidth, ih: innerHeight };
  }, { sel: selector, label });
  log({ kind: 'hit-grid', route, ...data, pageErrors: page._errors.slice(0, 3) });
  return data;
}
async function tapAt(page, x, y) { await page.touchscreen.tap(x, y); await page.waitForTimeout(450); }

// ---- 1. Footnote marker, gterm, endnote-back, inline link (Hermenevtika + Gill) ----
{
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  const env = await goto(page, '/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/');
  log({ kind: 'probe2-env', route: 'hermenevtika', env });
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  await hitGrid(page, '[id^="note-ref-"]', 'footnote marker', '/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/');
  await hitGrid(page, '.gterm', 'gterm', '/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/');
  await hitGrid(page, '.gb-note-endnotes__back', 'endnote back link', '/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/');
  // tap footnote marker centre -> tooltip/popover?
  const m = await page.locator('[id^="note-ref-"]').first().boundingBox().catch(() => null);
  if (m) { await tapAt(page, m.x + m.width / 2, m.y + m.height / 2); }
  const afterTap = await page.evaluate(() => ({ active: document.activeElement ? (document.activeElement.id || document.activeElement.className || '') : null, popups: [...document.querySelectorAll('.gtip, .fn-pop, [role="tooltip"], .tooltip')].filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0).map(e => ({ cls: String(e.className).slice(0, 40), w: +e.getBoundingClientRect().width.toFixed(0), h: +e.getBoundingClientRect().height.toFixed(0), text: e.innerText.slice(0, 40) })).slice(0, 3) }));
  log({ kind: 'footnote-tap', route: 'hermenevtika', markerBox: m, afterTap });
  await ctx.close();
}
{
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await goto(page, '/articles/dzhon-gill-chast-1-chelovek/');
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  await hitGrid(page, '[id^="note-ref-"]', 'footnote marker', '/articles/dzhon-gill-chast-1-chelovek/');
  await hitGrid(page, '.gterm', 'gterm', '/articles/dzhon-gill-chast-1-chelovek/');
  await hitGrid(page, '.gb-note-endnotes__back', 'endnote back link', '/articles/dzhon-gill-chast-1-chelovek/');
  await ctx.close();
}
// ---- 2. /articles/ 'Все' chip (21.3x44) ----
{
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await goto(page, '/articles/');
  const info = await page.evaluate(() => {
    const all = [...document.querySelectorAll('a,button,[role=button]')].filter(e => (e.innerText || '').trim() === 'Все');
    return all.map(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { tag: e.tagName, id: e.id, cls: String(e.classList).slice(0, 80), w: +r.width.toFixed(1), h: +r.height.toFixed(1), padding: cs.padding, fontSize: cs.fontSize, hitSelf: (() => { const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t === e || (t && e.contains(t)); })(), hit: (() => { const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t ? (t.id || String(t.className || '').slice(0, 50) || t.tagName) : null; })() }; });
  });
  log({ kind: 'articles-vse-chip', info });
  await ctx.close();
}
// ---- 3. rodosloviye React Flow nodes ----
{
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  const env = await goto(page, '/rodosloviye/', 2000);
  log({ kind: 'genealogy-env', env });
  const nodes = await page.evaluate(() => {
    const els = [...document.querySelectorAll('.react-flow__node')].slice(0, 12);
    return { count: document.querySelectorAll('.react-flow__node').length, zoom: document.querySelector('.react-flow__viewport')?.getAttribute('style') || null,
      sample: els.map(e => { const r = e.getBoundingClientRect(); return { label: (e.getAttribute('aria-label') || e.innerText || '').slice(0, 40), w: +r.width.toFixed(1), h: +r.height.toFixed(1), x: +r.x.toFixed(0), y: +r.y.toFixed(0), inVp: r.x >= 0 && r.y >= 0 && r.x + r.width <= innerWidth && r.y + r.height <= innerHeight }; }) };
  });
  log({ kind: 'genealogy-nodes', ...nodes });
  // try zoom-in via double-tap on canvas (touch) then re-measure first node
  const vp = await page.locator('.react-flow__viewport').first().boundingBox().catch(() => null);
  if (vp) { await page.touchscreen.tap(vp.x + vp.width / 2, vp.y + vp.height / 2); await page.waitForTimeout(300); await page.touchscreen.tap(vp.x + vp.width / 2, vp.y + vp.height / 2); await page.waitForTimeout(600); }
  const after = await page.evaluate(() => { const e = document.querySelector('.react-flow__node'); if (!e) return null; const r = e.getBoundingClientRect(); return { label: (e.getAttribute('aria-label') || '').slice(0, 40), w: +r.width.toFixed(1), h: +r.height.toFixed(1), viewportStyle: document.querySelector('.react-flow__viewport')?.getAttribute('style') }; });
  log({ kind: 'genealogy-after-doubletap', doubleTapBox: vp, after });
  await ctx.close();
}
// ---- 4. Gill landscape sheet: is font row reachable by scrolling sheet? ----
{
  const { ctx, page } = await newPage({ width: 844, height: 390 });
  await goto(page, '/articles/dzhon-gill-chast-1-chelovek/', 1200);
  const btn = await page.locator('#mobSettingsBtn').first().boundingBox();
  await page.touchscreen.tap(btn.x + btn.width / 2, btn.y + btn.height / 2);
  await page.waitForTimeout(600);
  const sheet = await page.evaluate(() => {
    const ov = document.querySelector('#gillSettingsOverlay');
    const sheet = ov?.querySelector('.toc-sheet');
    const font = ov?.querySelector('.font-step--sm');
    const r = font?.getBoundingClientRect();
    const walk = [];
    let n = sheet; while (n && n !== ov) { walk.push({ cls: String(n.className).slice(0, 50), scrollH: n.scrollHeight, clientH: n.clientHeight, overflowY: getComputedStyle(n).overflowY }); n = n.parentElement; }
    return { overlay: ov ? { h: +ov.getBoundingClientRect().height.toFixed(0) } : null, font: r ? { y: +r.y.toFixed(1), bottom: +r.bottom.toFixed(1), ih: innerHeight } : null, walk };
  });
  log({ kind: 'landscape-sheet', sheet });
  // try scrolling the sheet container (wheel not touch; use CDP touch drag inside sheet)
  const cdp = await ctx.newCDPSession(page);
  const drag = async (x1, y1, x2, y2, steps = 8) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1, id: 1 }] });
    for (let i = 1; i <= steps; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * i / steps, y: y1 + (y2 - y1) * i / steps, id: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(500);
  };
  const before = await page.evaluate(() => { const f = document.querySelector('#gillSettingsOverlay .font-step--sm'); const r = f?.getBoundingClientRect(); return r ? { y: +r.y.toFixed(1), bottom: +r.bottom.toFixed(1), inVp: r.bottom <= innerHeight && r.y >= 0 } : null; });
  await drag(422, 200, 422, 90); // drag up inside sheet
  const afterDrag = await page.evaluate(() => { const f = document.querySelector('#gillSettingsOverlay .font-step--sm'); const r = f?.getBoundingClientRect(); return r ? { y: +r.y.toFixed(1), bottom: +r.bottom.toFixed(1), inVp: r.bottom <= innerHeight && r.y >= 0 } : null; });
  log({ kind: 'landscape-sheet-touch-drag', before, afterDrag });
  if (afterDrag?.inVp) { const b2 = await page.locator('#gillSettingsOverlay .font-step--lg').boundingBox(); if (b2) { await page.touchscreen.tap(b2.x + b2.width / 2, b2.y + b2.height / 2); await page.waitForTimeout(300); } }
  const val = await page.evaluate(() => document.querySelector('#gillFontScaleValue')?.textContent);
  log({ kind: 'landscape-sheet-font-after-drag', fontVal: val });
  await ctx.close();
}
// ---- 5. CDP touch gestures on Gill article: vertical scroll, horizontal swipe, text-drag selection, long-press, pinch ----
async function gestureProbe(route, label) {
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  const env = await goto(page, route, 1300);
  const cdp = await ctx.newCDPSession(page);
  const drag = async (x1, y1, x2, y2, steps = 10, holdMs = 0) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1, id: 1 }] });
    if (holdMs) await page.waitForTimeout(holdMs);
    for (let i = 1; i <= steps; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * i / steps, y: y1 + (y2 - y1) * i / steps, id: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(500);
  };
  // vertical drag up -> scroll
  const s0 = await page.evaluate(() => scrollY);
  await drag(195, 650, 195, 250);
  const s1 = await page.evaluate(() => scrollY);
  log({ kind: 'gesture-vertical-scroll', label, route, before: s0, after: s1, scrolled: s1 > s0 });
  // horizontal swipe left across article -> navigation?
  const url0 = page.url();
  await drag(320, 400, 60, 400);
  const url1 = page.url();
  const selAfterH = await page.evaluate(() => ({ sel: window.getSelection()?.toString().slice(0, 60) || '', scrollX: scrollX }));
  log({ kind: 'gesture-h-swipe', label, route, urlBefore: url0, urlAfter: url1, navigated: url0 !== url1, ...selAfterH });
  // drag across text: pick a paragraph, drag from its start to +200px
  const para = await page.evaluate(() => { const p = [...document.querySelectorAll('article p, main p')].find(e => e.innerText.trim().length > 120 && e.getBoundingClientRect().height > 30); if (!p) return null; p.scrollIntoView({ block: 'center' }); const r = p.getBoundingClientRect(); return { x: r.x + 8, y: r.y + 14, text: p.innerText.slice(0, 50) }; });
  await page.waitForTimeout(300);
  if (para) {
    await drag(para.x, para.y, para.x + 180, para.y + 8);
    const sel = await page.evaluate(() => ({ sel: window.getSelection()?.toString().slice(0, 80) || '', selLen: window.getSelection()?.toString().length || 0, rangeCount: window.getSelection()?.rangeCount || 0 }));
    log({ kind: 'gesture-text-drag-selection', label, route, para, ...sel });
    // long-press on same text
    await page.evaluate(() => window.getSelection()?.removeAllRanges());
    await drag(para.x, para.y, para.x, para.y, 1, 900);
    const lp = await page.evaluate(() => ({ sel: window.getSelection()?.toString().slice(0, 80) || '', selLen: window.getSelection()?.toString().length || 0 }));
    log({ kind: 'gesture-long-press', label, route, ...lp });
  }
  // pinch: two touches apart
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 150, y: 400, id: 1 }, { x: 240, y: 400, id: 2 }] });
  for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 150 - 30 * i, y: 400, id: 1 }, { x: 240 + 30 * i, y: 400, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(500);
  const vv = await page.evaluate(() => ({ scale: visualViewport.scale, iw: innerWidth }));
  log({ kind: 'gesture-pinch', label, route, vv });
  log({ kind: 'probe2-env', label, route, env, pageErrors: page._errors.slice(0, 3) });
  await ctx.close();
}
await gestureProbe('/articles/dzhon-gill-chast-1-chelovek/', 'gill');
// ---- 6. Play/Pause with speech fixture (touch) ----
async function playProbe(route, label) {
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await ctx.addInitScript(SPEECH_FIXTURE);
  await goto(page, route, 1300);
  const found = await page.evaluate(() => {
    const cands = ['.reader-mobile-play', '.hm-ember', '.nag-sidebar-ember', '[data-play]', 'button[aria-label*="озвуч" i]', 'button[aria-label*="Play" i]', 'button[aria-label*="Слушать" i]'];
    for (const s of cands) { const el = document.querySelector(s); if (el && el.getBoundingClientRect().width > 0) { const r = el.getBoundingClientRect(); return { sel: s, id: el.id, cls: String(el.classList).slice(0, 60), w: +r.width.toFixed(1), h: +r.height.toFixed(1), x: +r.x.toFixed(1), y: +r.y.toFixed(1), aria: el.getAttribute('aria-label'), state: el.dataset.state || el.getAttribute('aria-pressed') || null }; } }
    return null;
  });
  log({ kind: 'play-found', label, route, found });
  if (found) {
    await page.touchscreen.tap(found.x + found.w / 2, found.y + found.h / 2);
    await page.waitForTimeout(700);
    const after = await page.evaluate((s) => { const el = document.querySelector(s); return el ? { state: el.dataset.state || null, ariaExpanded: el.getAttribute('aria-expanded'), ariaPressed: el.getAttribute('aria-pressed'), ariaLabel: el.getAttribute('aria-label') } : null; }, found.sel);
    log({ kind: 'play-tap', label, route, after });
    // tap again -> pause?
    await page.touchscreen.tap(found.x + found.w / 2, found.y + found.h / 2);
    await page.waitForTimeout(500);
    const after2 = await page.evaluate((s) => { const el = document.querySelector(s); return el ? { state: el.dataset.state || null, ariaExpanded: el.getAttribute('aria-expanded') } : null; }, found.sel);
    log({ kind: 'play-tap-again', label, route, after2 });
  }
  await ctx.close();
}
await playProbe('/articles/dzhon-gill-chast-1-chelovek/', 'gill');
await playProbe('/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/', 'hermenevtika');
await playProbe('/nagornaya/chast-1/', 'nagornaya');
// ---- 7. Nagornaya TOC panel (bottom bar) ----
{
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await goto(page, '/nagornaya/chast-1/', 1300);
  const btn = await page.locator('#barSectionBtn').first().boundingBox().catch(() => null);
  log({ kind: 'nag-toc-btn', box: btn });
  if (btn) {
    await page.touchscreen.tap(btn.x + btn.width / 2, btn.y + btn.height / 2);
    await page.waitForTimeout(600);
    const panel = await page.evaluate(() => {
      const el = document.querySelector('#barSectionPanel, .nag-toc-panel, [id*="SectionPanel"]') || [...document.querySelectorAll('[role="dialog"]')].find(e => e.getBoundingClientRect().height > 0);
      if (!el) return { found: false };
      const r = el.getBoundingClientRect();
      return { found: true, id: el.id, cls: String(el.className).slice(0, 60), w: +r.width.toFixed(0), h: +r.height.toFixed(0), x: +r.x.toFixed(0), y: +r.y.toFixed(0), right: +r.right.toFixed(0), bottom: +r.bottom.toFixed(0), iw: innerWidth, ih: innerHeight, z: getComputedStyle(el).zIndex, bodyOverflow: getComputedStyle(document.body).overflow, activeElement: document.activeElement?.id || document.activeElement?.className || null };
    });
    log({ kind: 'nag-toc-open', panel });
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    const afterEsc = await page.evaluate(() => { const el = document.querySelector('#barSectionPanel, [id*="SectionPanel"]'); return el ? { display: getComputedStyle(el).display, h: +el.getBoundingClientRect().height.toFixed(0) } : { missing: true }; });
    log({ kind: 'nag-toc-escape', afterEsc });
  }
  await ctx.close();
}
// ---- 8. Keyboard (visualViewport shrink) + text scaling on Gill ----
{
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await goto(page, '/articles/dzhon-gill-chast-1-chelovek/', 1300);
  const cdp = await ctx.newCDPSession(page);
  const before = await page.evaluate(() => ({ ih: innerHeight, vvH: visualViewport.height, vvScale: visualViewport.scale, play: (() => { const e = document.querySelector('.reader-mobile-play'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: +r.width.toFixed(0), h: +r.height.toFixed(0), bottom: +r.bottom.toFixed(0) }; })() }));
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 480, deviceScaleFactor: 2, mobile: true });
  await page.waitForTimeout(600);
  const during = await page.evaluate(() => ({ ih: innerHeight, vvH: visualViewport.height, vvScale: visualViewport.scale, play: (() => { const e = document.querySelector('.reader-mobile-play'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: +r.width.toFixed(0), h: +r.height.toFixed(0), bottom: +r.bottom.toFixed(0), inVp: r.bottom <= innerHeight }; })(), overflowX: document.documentElement.scrollWidth > innerWidth }));
  log({ kind: 'keyboard-shrink', before, during });
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await page.waitForTimeout(400);
  // text scaling: bump root font-size (emulates browser text-only zoom approx)
  await page.evaluate(() => { const s = document.createElement('style'); s.id = 'textscale'; s.textContent = 'html{font-size:32px !important}'; document.head.appendChild(s); });
  await page.waitForTimeout(500);
  const scaled = await page.evaluate(() => ({ overflowX: document.documentElement.scrollWidth > innerWidth, scrollW: document.documentElement.scrollWidth, iw: innerWidth, play: (() => { const e = document.querySelector('.reader-mobile-play'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; })(), settingsBtn: (() => { const e = document.querySelector('#mobSettingsBtn'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; })() }));
  log({ kind: 'text-scaling-200pct', scaled });
  await ctx.close();
}
// ---- 9. First Tab stops at scrollY 0 (MobileChrome hidden-focus recheck, fresh anchor) ----
for (const route of ['/articles/', '/hard-texts/']) {
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await goto(page, route, 1200);
  const stops = [];
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Tab'); await page.waitForTimeout(120); stops.push(await page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return { tag: a?.tagName || null }; const r = a.getBoundingClientRect(); return { tag: a.tagName, id: a.id || null, cls: String(a.className || '').slice(0, 40), name: (a.getAttribute('aria-label') || a.innerText || '').trim().slice(0, 30), y: +r.y.toFixed(0), h: +r.h?.toFixed(0) || +r.height.toFixed(0), offscreen: r.bottom <= 0 || r.top < 0 }; })); }
  const chrome = await page.evaluate(() => { const c = document.querySelector('.mobile-chrome'); return c ? { shown: c.classList.contains('is-shown'), y: +c.getBoundingClientRect().y.toFixed(0) } : { found: false }; });
  log({ kind: 'first-tab-stops', route, chrome, stops });
  await ctx.close();
}
await browser.close();
server.close();
console.log('DONE2');
