// Probe 4: archive link anatomy; Play with onstart fixture; genealogy scrolled pinch; Nagornaya ember visibility.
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
const log = (o) => { const line = JSON.stringify(o); console.log(line.slice(0, 500)); fs.appendFileSync(path.join(OUT, 'probe4.jsonl'), line + '\n'); };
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
// archive link anatomy
{
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await goto(page, '/articles/dzhon-gill-chast-1-chelovek/');
  const info = await page.evaluate(() => {
    const el = [...document.querySelectorAll('a')].find(a => (a.getAttribute('href') || '').includes('briefmemoiroflif00ripp_djvu'));
    if (!el) return { found: false };
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    const anc = []; let n = el.parentElement;
    while (n && anc.length < 5) { const cs = getComputedStyle(n); anc.push({ cls: String(n.className || '').slice(0, 50), display: cs.display, visibility: cs.visibility, clip: cs.clip, width: +n.getBoundingClientRect().width.toFixed(0), height: +n.getBoundingClientRect().height.toFixed(0), overflow: cs.overflow }); n = n.parentElement; }
    const cs = getComputedStyle(el);
    return { found: true, rect: { w: +r.width.toFixed(1), h: +r.height.toFixed(1), x: +r.x.toFixed(1), y: +r.y.toFixed(1) }, text: el.innerText.slice(0, 60), display: cs.display, visibility: cs.visibility, clip: cs.clip, writingMode: cs.writingMode, transform: cs.transform, ancestors: anc };
  });
  log({ kind: 'archive-link-anatomy', ...info });
  await ctx.close();
}
// Play with onstart fixture
const SPEECH3 = () => {
  const voices = [{ name: 'fixture', lang: 'ru-RU' }];
  window.speechSynthesis = { getVoices: () => voices, voices, defaultVoice: voices[0], pending: false, paused: false, speaking: false,
    speak(u) { this.speaking = true; setTimeout(() => { try { u.onstart && u.onstart(); } catch (e) {} }, 30); },
    pause() { this.paused = true; }, resume() { this.paused = false; }, cancel() { this.speaking = false; } };
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.lang = 'ru-RU'; this.rate = 1; this.onend = null; this.onerror = null; this.onstart = null; } };
  window.dispatchEvent(new Event('voiceschanged'));
};
async function playProbe(route, label) {
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await ctx.addInitScript(SPEECH3);
  await goto(page, route, 1300);
  const found = await page.evaluate(() => {
    for (const s of ['.reader-mobile-play', '.hm-ember', '.nag-sidebar-ember']) { const el = document.querySelector(s); if (el && el.getBoundingClientRect().width > 0) { const r = el.getBoundingClientRect(); return { sel: s, w: +r.width.toFixed(1), h: +r.height.toFixed(1), x: +r.x.toFixed(1), y: +r.y.toFixed(1), aria: el.getAttribute('aria-label'), state: el.dataset.state || null }; } }
    return null;
  });
  log({ kind: 'play3-found', label, route, found });
  if (found) {
    await page.touchscreen.tap(found.x + found.w / 2, found.y + found.h / 2);
    await page.waitForTimeout(900);
    log({ kind: 'play3-after-tap1', label, route, state: await page.evaluate((s) => { const e = document.querySelector(s); return e ? { state: e.dataset.state || null, aria: e.getAttribute('aria-label'), pressed: e.getAttribute('aria-pressed') } : null; }, found.sel) });
    await page.touchscreen.tap(found.x + found.w / 2, found.y + found.h / 2);
    await page.waitForTimeout(700);
    log({ kind: 'play3-after-tap2', label, route, state: await page.evaluate((s) => { const e = document.querySelector(s); return e ? { state: e.dataset.state || null, aria: e.getAttribute('aria-label'), pressed: e.getAttribute('aria-pressed') } : null; }, found.sel) });
  }
  await ctx.close();
}
await playProbe('/articles/dzhon-gill-chast-1-chelovek/', 'gill');
await playProbe('/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/', 'hermenevtika');
// Nagornaya ember: scrollY 0 vs after scroll
{
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await goto(page, '/nagornaya/chast-1/', 1300);
  const measure = () => page.evaluate(() => {
    const el = document.querySelector('.nag-sidebar-ember');
    if (!el) return { found: false };
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return { found: true, w: +r.width.toFixed(1), h: +r.height.toFixed(1), x: +r.x.toFixed(0), y: +r.y.toFixed(0), inVp: r.y >= 0 && r.bottom <= innerHeight, display: cs.display, visibility: cs.visibility, opacity: cs.opacity, state: el.dataset.state || null, aria: el.getAttribute('aria-label'), scrollY };
  });
  log({ kind: 'nag-ember-top', at: await measure() });
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(600);
  log({ kind: 'nag-ember-scrolled', at: await measure() });
  await ctx.close();
}
// Genealogy: scroll pane into view, pinch, double-tap
{
  const { ctx, page } = await newPage({ width: 390, height: 844 });
  await goto(page, '/rodosloviye/', 2000);
  await page.evaluate(() => { const p = document.querySelector('.react-flow__pane'); if (p) p.scrollIntoView({ block: 'center', behavior: 'instant' }); });
  await page.waitForTimeout(500);
  const pane = await page.locator('.react-flow__pane').first().boundingBox();
  log({ kind: 'genealogy-pane-invp', pane, scaleBefore: await page.evaluate(() => document.querySelector('.react-flow__viewport')?.getAttribute('style')) });
  const cdp = await ctx.newCDPSession(page);
  if (pane) {
    const cx = pane.x + pane.width / 2, cy = Math.min(Math.max(pane.y + pane.height / 2, 60), 780);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx - 60, y: cy, id: 1 }, { x: cx + 60, y: cy, id: 2 }] });
    for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx - 60 - 22 * i, y: cy, id: 1 }, { x: cx + 60 + 22 * i, y: cy, id: 2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(700);
  }
  log({ kind: 'genealogy-after-pinch-invp', scale: await page.evaluate(() => document.querySelector('.react-flow__viewport')?.getAttribute('style')), firstNode: await page.evaluate(() => { const e = document.querySelector('.react-flow__node'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: +r.width.toFixed(1), h: +r.height.toFixed(1), inVp: r.x >= 0 && r.y >= 0 && r.x + r.width <= innerWidth && r.y + r.height <= innerHeight }; }) });
  // double tap centre of pane
  if (pane) { const cx = pane.x + pane.width / 2, cy = Math.min(Math.max(pane.y + pane.height / 2, 60), 780); await page.touchscreen.tap(cx, cy); await page.waitForTimeout(300); await page.touchscreen.tap(cx, cy); await page.waitForTimeout(700); }
  log({ kind: 'genealogy-after-doubletap-invp', scale: await page.evaluate(() => document.querySelector('.react-flow__viewport')?.getAttribute('style')) });
  await ctx.close();
}
await browser.close();
server.close();
console.log('DONE4');
