// Mobile touch audit harness — Chromium 153 via @sparticuz/chromium + playwright-core.
// Serves production-like dist hermetically; all input via touchscreen/CDP touch, never mouse.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const DIST = process.argv[2] || '/tmp/gb-product/dist';
const OUT = process.argv[3] || '/tmp/gb-mobile/out';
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
fs.mkdirSync(OUT, { recursive: true });
const log = (o) => { const line = JSON.stringify(o); console.log(line.slice(0, 600)); fs.appendFileSync(path.join(OUT, 'probe1.jsonl'), line + '\n'); };

const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args.filter(a => a !== '--single-process'), '--no-sandbox'] });
const ver = await browser.version();
log({ kind: 'summary', browser: `Chromium ${ver}`, dist: DIST, base, head: process.env.HEAD || 'c0200e45' });

async function newMobilePage(viewport, extra = {}) {
  const ctx = await browser.newContext({ viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: 'block', ...extra });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console:' + m.text().slice(0, 200)); });
  page._errors = errors;
  await page.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname === '127.0.0.1' || u.hostname === 'localhost') r.continue(); else r.abort(); });
  return { ctx, page };
}
async function goto(page, route, wait = 1200) {
  await page.goto(base + route, { waitUntil: 'load', timeout: 20000 }).catch(async () => { await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 20000 }); });
  await page.waitForTimeout(wait);
  return page.evaluate(() => ({ iw: innerWidth, ih: innerHeight, sw: screen.width, dpr: devicePixelRatio, vv: visualViewport ? { w: visualViewport.width, h: visualViewport.height, scale: visualViewport.scale } : null, scrollY, docH: document.documentElement.scrollHeight, overflowX: document.documentElement.scrollWidth > innerWidth }));
}

// ---------- A. Touch-target census ----------
const CENSUS_FN = () => {
  const out = [];
  const els = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])')];
  for (const el of els) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
    const r0 = el.getBoundingClientRect();
    if (r0.width < 0.5 || r0.height < 0.5) continue;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const r2 = el.getBoundingClientRect();
    const cx = r2.x + r2.width / 2, cy = r2.y + r2.height / 2;
    let hit = null, hitSelf = false;
    if (cx >= 0 && cx <= innerWidth && cy >= 0 && cy <= innerHeight) {
      const top = document.elementFromPoint(cx, cy);
      hit = top ? (top.id || String(top.className || '').slice(0, 60) || top.tagName) : null;
      hitSelf = top === el || (top && el.contains(top));
    }
    const name = (el.getAttribute('aria-label') || (el.innerText || el.value || el.getAttribute('placeholder') || el.getAttribute('title') || '')).trim().replace(/\s+/g, ' ').slice(0, 60);
    const key = el.id ? '#' + el.id : '.' + [...el.classList].slice(0, 3).join('.') + (el.dataset && el.dataset.tip ? '[data-tip=' + el.dataset.tip + ']' : '') + (el.getAttribute('href') ? '[href=' + el.getAttribute('href') + ']' : '');
    out.push({ tag: el.tagName.toLowerCase(), key, name, w: +r2.width.toFixed(1), h: +r2.height.toFixed(1), x: +r2.x.toFixed(1), y: +r2.y.toFixed(1), inVp: cx >= 0 && cx <= innerWidth && cy >= 0 && cy <= innerHeight, hit, hitSelf, type: el.getAttribute('type') || '', role: el.getAttribute('role') || '', tabindex: el.getAttribute('tabindex') || '', ariaLabel: el.getAttribute('aria-label') || null, disabled: !!el.disabled, pointerEvents: cs.pointerEvents });
  }
  return out;
};
async function census(route, viewport, tag) {
  const { ctx, page } = await newMobilePage(viewport);
  const env = await goto(page, route, 1000);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  let rows;
  try { rows = await page.evaluate(CENSUS_FN); } catch (e) { rows = [{ error: String(e).slice(0, 300) }]; }
  if (!Array.isArray(rows)) { log({ kind: 'census-error', tag, route, rowsType: typeof rows, rows: String(rows).slice(0, 200) }); await ctx.close(); return []; }
  const seen = new Map();
  for (const r of rows) {
    const k = r.key + '|' + r.name;
    if (!seen.has(k) || r.w < seen.get(k).w || r.h < seen.get(k).h) seen.set(k, r);
  }
  const uniq = [...seen.values()];
  const under24 = uniq.filter(r => r.w < 24 || r.h < 24);
  const thin44 = uniq.filter(r => (r.w < 44 || r.h < 44) && !(r.w < 24 || r.h < 24));
  log({ kind: 'census', vp: tag, viewport, env, total: uniq.length, under24: under24.length, thin44: thin44.length, pageErrors: page._errors.slice(0, 5) });
  for (const r of under24) log({ kind: 'census-under24', vp: tag, ...r });
  for (const r of thin44) log({ kind: 'census-thin44', vp: tag, ...r });
  await ctx.close();
  return uniq;
}

// ---------- B. Gill settings sheet ----------
async function sheetProbe(route, viewport, tag, dark = false) {
  const { ctx, page } = await newMobilePage(viewport);
  const env = await goto(page, route, 1200);
  if (dark) await page.evaluate(() => document.documentElement.classList.add('dark'));
  const openBtn = await page.locator('#mobSettingsBtn').first().boundingBox().catch(() => null);
  log({ kind: 'sheet-pre', tag, route, viewport, dark, env, openBtn, pageErrors: page._errors.slice(0, 3) });
  if (!openBtn) { await ctx.close(); return; }
  await page.touchscreen.tap(openBtn.x + openBtn.width / 2, openBtn.y + openBtn.height / 2);
  await page.waitForTimeout(600);
  const state = await page.evaluate(() => {
    const ov = document.querySelector('#gillSettingsOverlay');
    if (!ov) return { overlay: null };
    const r = ov.getBoundingClientRect();
    const cs = getComputedStyle(ov);
    const q = (s) => { const e = ov.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { w: +b.width.toFixed(2), h: +b.height.toFixed(2), x: +b.x.toFixed(1), y: +b.y.toFixed(1), hitSelf: (() => { const t = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return t === e || (t && e.contains(t)); })(), ariaLabel: e.getAttribute('aria-label'), visible: b.width > 0 && b.height > 0 }; };
    return { overlay: { w: +r.width.toFixed(1), h: +r.height.toFixed(1), x: +r.x.toFixed(1), y: +r.y.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1), display: cs.display, visibility: cs.visibility, zIndex: cs.zIndex, iw: innerWidth, ih: innerHeight },
      role: ov.getAttribute('role'), ariaModal: ov.getAttribute('aria-modal'),
      fontSm: q('.font-step--sm'), fontLg: q('.font-step--lg'), handle: q('.toc-sheet__handle'), close: q('.gb-icon'),
      fontVal: document.querySelector('#gillFontScaleValue')?.textContent,
      bodyOverflow: getComputedStyle(document.body).overflow, docOverflow: getComputedStyle(document.documentElement).overflow,
      activeElement: document.activeElement ? (document.activeElement.id || document.activeElement.className || document.activeElement.tagName) : null };
  });
  log({ kind: 'sheet-open', tag, route, viewport, dark, ...state, pageErrors: page._errors.slice(0, 3) });
  // scroll-lock test: try to scroll while open
  const before = await page.evaluate(() => scrollY);
  await page.evaluate(() => window.scrollTo(0, 300));
  const after = await page.evaluate(() => scrollY);
  log({ kind: 'sheet-scrolllock', tag, route, viewport, scrollBefore: before, scrollAfterAttempt: after, locked: after === before });
  // tap A+ then A- (touch)
  const lg = state.fontLg; const sm = state.fontSm;
  if (lg) { await page.touchscreen.tap(lg.x + lg.w / 2, lg.y + lg.h / 2); await page.waitForTimeout(250); }
  const afterUp = await page.evaluate(() => document.querySelector('#gillFontScaleValue')?.textContent);
  if (sm) { await page.touchscreen.tap(sm.x + sm.w / 2, sm.y + sm.h / 2); await page.waitForTimeout(250); }
  const afterDown = await page.evaluate(() => document.querySelector('#gillFontScaleValue')?.textContent);
  log({ kind: 'sheet-font-taps', tag, route, viewport, afterUp, afterDown });
  // Escape closes?
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  const afterEsc = await page.evaluate(() => { const ov = document.querySelector('#gillSettingsOverlay'); return ov ? { display: getComputedStyle(ov).display, ariaHidden: ov.getAttribute('aria-hidden'), visible: ov.getBoundingClientRect().height > 0, activeElement: document.activeElement?.id || null } : null; });
  log({ kind: 'sheet-escape', tag, route, viewport, afterEsc });
  await ctx.close();
}

const ROUTES = ['/', '/articles/', '/articles/dzhon-gill-chast-1-chelovek/', '/articles/dzhon-gill-chast-2-uchenyi/', '/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/', '/nagornaya/chast-1/', '/hard-texts/', '/karty/', '/rodosloviye/', '/articles/krajne-li-isporcheno-serdce/'];
await census('/', { width: 390, height: 844 }, '390');
await census('/articles/dzhon-gill-chast-1-chelovek/', { width: 390, height: 844 }, '390');
await census('/articles/dzhon-gill-chast-1-chelovek/', { width: 320, height: 844 }, '320');
await census('/articles/dzhon-gill-chast-1-chelovek/', { width: 430, height: 844 }, '430');
await census('/articles/dzhon-gill-chast-1-chelovek/', { width: 844, height: 390 }, 'landscape-844x390');
await census('/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/', { width: 390, height: 844 }, '390');
await census('/nagornaya/chast-1/', { width: 390, height: 844 }, '390');
await census('/nagornaya/chast-1/', { width: 320, height: 844 }, '320');
await census('/hard-texts/', { width: 390, height: 844 }, '390');
await census('/karty/', { width: 390, height: 844 }, '390');
await census('/articles/', { width: 390, height: 844 }, '390');
await census('/rodosloviye/', { width: 390, height: 844 }, '390');
await sheetProbe('/articles/dzhon-gill-chast-1-chelovek/', { width: 390, height: 844 }, '390');
await sheetProbe('/articles/dzhon-gill-chast-1-chelovek/', { width: 320, height: 844 }, '320');
await sheetProbe('/articles/dzhon-gill-chast-1-chelovek/', { width: 430, height: 844 }, '430');
await sheetProbe('/articles/dzhon-gill-chast-1-chelovek/', { width: 390, height: 844 }, '390-dark', true);
await sheetProbe('/articles/dzhon-gill-chast-1-chelovek/', { width: 844, height: 390 }, 'landscape');
await browser.close();
server.close();
console.log('DONE');
