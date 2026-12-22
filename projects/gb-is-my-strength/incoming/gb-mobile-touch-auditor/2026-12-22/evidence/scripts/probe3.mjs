// Probe 3 (redo): footnote/endnote hit-test with proper scroll+wait; landscape sheet anatomy; Play with voiceschanged fixture; genealogy pinch/zoom controls.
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
const log = (o) => { const line = JSON.stringify(o); console.log(line.slice(0, 500)); fs.appendFileSync(path.join(OUT, 'probe3.jsonl'), line + '\n'); };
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
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
}
async function scrollAndMeasure(page, selector) {
  const ok = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return { found: false };
    el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    return { found: true };
  }, selector);
  await page.waitForTimeout(350);
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return { found: false };
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const desc = (n) => n ? (n.id || String(n.className || '').split(' ')[0] || n.tagName) : null;
    const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    const anc = []; let n = el.parentElement;
    while (n && anc.length < 5) { anc.push({ id: n.id || null, cls: String(n.className || '').slice(0, 40), overflow: getComputedStyle(n).overflow, pos: getComputedStyle(n).position, z: getComputedStyle(n).zIndex }); n = n.parentElement; }
    return { found: true, rect: { w: +r.width.toFixed(2), h: +r.height.toFixed(2), x: +r.x.toFixed(1), y: +r.y.toFixed(1), bottom: +r.bottom.toFixed(1) }, iw: innerWidth, ih: innerHeight, inVp: r.bottom <= innerHeight && r.y >= 0,
      padding: cs.padding, pointerEvents: cs.pointerEvents, display: cs.display, visibility: cs.visibility, opacity: cs.opacity, zIndex: cs.zIndex, position: cs.position,
      centerHit: top ? desc(top) : null, centerHitIsSelf: top === el || (top && el.contains(top)), ancestors: anc, scrollY };
  }, selector);
}
async function gridAround(page, selector, label, route) {
  const m = await scrollAndMeasure(page, selector);
  let grid = null;
  if (m.found && m.inVp) {
    grid = await page.evaluate((sel) => {
      const el = document.querySelector(sel); const r = el.getBoundingClientRect();
      const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
      const s = (dx, dy) => { const t = document.elementFromPoint(cx + dx, cy + dy); return t ? (t === el || el.contains(t) ? 'SELF' : (t.id || String(t.className || '').split(' ')[0] || t.tagName)) : 'null'; };
      const g = {}; for (const dx of [-10, -6, -4, -2, 0, 2, 4, 6, 10]) g['dx' + dx] = s(dx, 0);
      for (const dy of [-10, -6, -4, -2, 0, 2, 4, 6, 10]) g['dy' + dy] = s(0, dy);
      return g;
    }, selector);
  }
  log({ kind: 'redo-hit', label, route, ...m, grid });
  return m;
}
// ---- footnote + endnote on Hermenevtika and Gill ----
for (const [route, tag] of [['/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/', 'hermenevtika'], ['/articles/dzhon-gill-chast-1-chelovek/', 'gill']]) {
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await goto(page, route);
  const visibleMarker = await page.evaluate(() => {
    const els = [...document.querySelectorAll('[id^="note-ref-"]')].filter(e => { const r = e.getBoundingClientRect(); return r.height >= 10 && r.width > 0; });
    return els.length;
  });
  log({ kind: 'visible-markers', tag, route, count: visibleMarker });
  await gridAround(page, '[id^="note-ref-"]', 'footnote-marker-first-visible', route);
  await gridAround(page, '.gb-note-endnotes__back', 'endnote-back-first', route);
  // tap the (properly scrolled) endnote back link and see what happens
  const back = await scrollAndMeasure(page, '.gb-note-endnotes__back');
  log({ kind: 'endnote-back-measure', tag, route, back });
  if (back.found && back.inVp) {
    const urlBefore = page.url();
    await page.touchscreen.tap(back.rect.x + back.rect.w / 2, back.rect.y + back.rect.h / 2);
    await page.waitForTimeout(600);
    log({ kind: 'endnote-back-tap', tag, route, urlBefore, urlAfter: page.url(), scrollY: await page.evaluate(() => scrollY), errors: page._errors.slice(0, 3) });
  }
  // tap footnote marker centre properly
  const mk = await scrollAndMeasure(page, '[id^="note-ref-"]');
  if (mk.found && mk.inVp) {
    const before = await page.evaluate(() => [...document.querySelectorAll('.tooltip, .gtip, [role="tooltip"]')].filter(e => { const cs = getComputedStyle(e); return cs.display !== 'none' && cs.opacity !== '0' && cs.pointerEvents !== 'none' && e.getBoundingClientRect().width > 0; }).length);
    await page.touchscreen.tap(mk.rect.x + mk.rect.w / 2, mk.rect.y + mk.rect.h / 2);
    await page.waitForTimeout(600);
    const after = await page.evaluate(() => ({ open: [...document.querySelectorAll('.tooltip, .gtip, [role="tooltip"]')].filter(e => { const cs = getComputedStyle(e); return cs.display !== 'none' && cs.opacity !== '0' && cs.pointerEvents !== 'none' && e.getBoundingClientRect().width > 0; }).map(e => ({ cls: String(e.className).slice(0, 40), w: +e.getBoundingClientRect().width.toFixed(0), h: +e.getBoundingClientRect().height.toFixed(0) })).slice(0, 3), active: document.activeElement ? (document.activeElement.id || String(document.activeElement.className).slice(0, 30)) : null }));
    log({ kind: 'footnote-tap-redo', tag, route, marker: mk.rect, openBefore: before, openAfter: after });
  }
  await ctx.close();
}
// ---- landscape sheet anatomy ----
{
  const { ctx, page } = await newPage({ width: 844, height: 390 });
  await goto(page, '/articles/dzhon-gill-chast-1-chelovek/', 1200);
  const btn = await page.locator('#mobSettingsBtn').first().boundingBox();
  await page.touchscreen.tap(btn.x + btn.width / 2, btn.y + btn.height / 2);
  await page.waitForTimeout(600);
  const anatomy = await page.evaluate(() => {
    const ov = document.querySelector('#gillSettingsOverlay');
    const font = ov?.querySelector('.font-step--sm');
    const fr = font?.getBoundingClientRect();
    const anc = []; let n = font?.parentElement;
    while (n && anc.length < 6) { const r = n.getBoundingClientRect(); anc.push({ tag: n.tagName, id: n.id || null, cls: String(n.className || '').slice(0, 50), rect: { y: +r.y.toFixed(0), h: +r.height.toFixed(0), bottom: +r.bottom.toFixed(0) }, overflow: getComputedStyle(n).overflow, pos: getComputedStyle(n).position, scrollH: n.scrollHeight, clientH: n.clientHeight }); n = n.parentElement; }
    return { overlay: ov ? { rect: (() => { const r = ov.getBoundingClientRect(); return { y: +r.y.toFixed(0), h: +r.height.toFixed(0), bottom: +r.bottom.toFixed(0) }; })(), overflow: getComputedStyle(ov).overflow } : null,
      font: fr ? { y: +fr.y.toFixed(1), bottom: +fr.bottom.toFixed(1), ih: innerHeight, inVp: fr.bottom <= innerHeight } : null, ancestors: anc, scrollY };
  });
  log({ kind: 'landscape-anatomy', anatomy });
  const cdp = await ctx.newCDPSession(page);
  const drag = async (x1, y1, x2, y2) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1, id: 1 }] });
    for (let i = 1; i <= 10; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * i / 10, y: y1 + (y2 - y1) * i / 10, id: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(500);
  };
  await drag(422, 200, 422, 90);
  const afterDrag = await page.evaluate(() => { const f = document.querySelector('#gillSettingsOverlay .font-step--sm'); const r = f?.getBoundingClientRect(); const top = r ? document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) : null; return { font: r ? { y: +r.y.toFixed(1), bottom: +r.bottom.toFixed(1), inVp: r.bottom <= innerHeight && r.y >= 0 } : null, hitAtCenter: top ? (top.id || String(top.className || '').slice(0, 40) || top.tagName) : null, hitSelf: top === f || (top && f?.contains(top)), scrollY }; });
  log({ kind: 'landscape-after-drag', afterDrag });
  if (afterDrag.font?.inVp) {
    const lg = await page.locator('#gillSettingsOverlay .font-step--lg').boundingBox();
    await page.touchscreen.tap(lg.x + lg.width / 2, lg.y + lg.height / 2);
    await page.waitForTimeout(300);
    log({ kind: 'landscape-font-tap', lgBox: lg, fontVal: await page.evaluate(() => document.querySelector('#gillFontScaleValue')?.textContent) });
  }
  await ctx.close();
}
// ---- Play with voiceschanged fixture ----
const SPEECH2 = () => {
  const voices = [{ name: 'fixture', lang: 'ru-RU' }];
  window.speechSynthesis = { getVoices: () => voices, voices, defaultVoice: voices[0], pending: false, paused: false, speaking: false,
    speak(u) { this.speaking = true; this._u = u; }, pause() { this.paused = true; }, resume() { this.paused = false; }, cancel() { this.speaking = false; } };
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.lang = 'ru-RU'; this.rate = 1; this.onend = null; this.onerror = null; } };
  window.dispatchEvent(new Event('voiceschanged'));
};
async function playProbe(route, label) {
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await ctx.addInitScript(SPEECH2);
  await goto(page, route, 1300);
  const found = await page.evaluate(() => {
    for (const s of ['.reader-mobile-play', '.hm-ember', '.nag-sidebar-ember']) { const el = document.querySelector(s); if (el && el.getBoundingClientRect().width > 0) { const r = el.getBoundingClientRect(); return { sel: s, w: +r.width.toFixed(1), h: +r.height.toFixed(1), x: +r.x.toFixed(1), y: +r.y.toFixed(1), aria: el.getAttribute('aria-label'), state: el.dataset.state || null }; } }
    return null;
  });
  log({ kind: 'play2-found', label, route, found });
  if (found) {
    await page.touchscreen.tap(found.x + found.w / 2, found.y + found.h / 2);
    await page.waitForTimeout(800);
    log({ kind: 'play2-after-tap1', label, route, state: await page.evaluate((s) => { const e = document.querySelector(s); return e ? { state: e.dataset.state || null, aria: e.getAttribute('aria-label'), pressed: e.getAttribute('aria-pressed'), expanded: e.getAttribute('aria-expanded') } : null; }, found.sel) });
    await page.touchscreen.tap(found.x + found.w / 2, found.y + found.h / 2);
    await page.waitForTimeout(600);
    log({ kind: 'play2-after-tap2', label, route, state: await page.evaluate((s) => { const e = document.querySelector(s); return e ? { state: e.dataset.state || null, aria: e.getAttribute('aria-label'), pressed: e.getAttribute('aria-pressed') } : null; }, found.sel) });
  }
  await ctx.close();
}
await playProbe('/articles/dzhon-gill-chast-1-chelovek/', 'gill');
await playProbe('/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/', 'hermenevtika');
await playProbe('/nagornaya/chast-1/', 'nagornaya');
// ---- genealogy: zoom controls + pinch on canvas ----
{
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await goto(page, '/rodosloviye/', 2000);
  const controls = await page.evaluate(() => [...document.querySelectorAll('.react-flow__controls button, .react-flow__zoom button, [class*="zoom"] button')].map(b => { const r = b.getBoundingClientRect(); return { cls: String(b.className).slice(0, 40), aria: b.getAttribute('aria-label'), w: +r.width.toFixed(0), h: +r.height.toFixed(0), x: +r.x.toFixed(0), y: +r.y.toFixed(0), inVp: r.x >= 0 && r.y >= 0 && r.x + r.width <= innerWidth && r.y + r.height <= innerHeight }; }));
  log({ kind: 'genealogy-zoom-controls', controls, pane: await page.evaluate(() => { const p = document.querySelector('.react-flow__pane'); return p ? { w: +p.getBoundingClientRect().width.toFixed(0), h: +p.getBoundingClientRect().height.toFixed(0) } : null; }) });
  const cdp = await ctx.newCDPSession(page);
  const pane = await page.locator('.react-flow__pane').first().boundingBox().catch(() => null);
  if (pane) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pane.x + 120, y: pane.y + 200, id: 1 }, { x: pane.x + 270, y: pane.y + 200, id: 2 }] });
    for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: pane.x + 120 - 25 * i, y: pane.y + 200, id: 1 }, { x: pane.x + 270 + 25 * i, y: pane.y + 200, id: 2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(600);
  }
  const after = await page.evaluate(() => ({ viewportStyle: document.querySelector('.react-flow__viewport')?.getAttribute('style'), firstNode: (() => { const e = document.querySelector('.react-flow__node'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: +r.width.toFixed(1), h: +r.height.toFixed(1), inVp: r.x >= 0 && r.y >= 0 && r.x + r.width <= innerWidth && r.y + r.height <= innerHeight }; })() }));
  log({ kind: 'genealogy-after-pinch', pane, after });
  await ctx.close();
}
await browser.close();
server.close();
console.log('DONE3');
