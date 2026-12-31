// Read-only geometry probe over a local static build. Usage: node measure.mjs <distDir> <outJson>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const dist = path.resolve(process.argv[2]);
const out = process.argv[3];
const require = createRequire(path.join(path.dirname(dist), 'x.js'));
const { chromium } = require('playwright-core');

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  let f = path.join(dist, p);
  if (p.endsWith('/') || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, p, 'index.html');
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(4791, '127.0.0.1', r));

const ROUTE = 'http://127.0.0.1:4791/articles/dzhon-gill-chast-1-chelovek/';
let browser;
for (let i = 0; i < 4 && !browser; i++) {
  try { browser = await chromium.launch({ executablePath: '/tmp/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] }); }
  catch (e) { await new Promise((r) => setTimeout(r, 800)); }
}
if (!browser) throw new Error('launch failed');

const results = [];
for (const width of [320, 390, 430]) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e.message)));
  await page.goto(ROUTE, { waitUntil: 'load', timeout: 60000 });
  const box = (sel) => page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { w: +r.width.toFixed(2), h: +r.height.toFixed(2), display: getComputedStyle(el).display };
  }, sel);
  await page.locator('#mobSettingsBtn').tap({ timeout: 8000 }).catch((e) => errs.push('tap:' + e.message.split('\n')[0]));
  await page.waitForSelector('#gillSettingsOverlay.is-open', { timeout: 8000 }).catch(() => errs.push('settings-not-open'));
  await page.waitForTimeout(400);
  const settings = {
    sm: await box('#gillSettingsOverlay .font-step--sm'),
    lg: await box('#gillSettingsOverlay .font-step--lg'),
    handle: await box('#gillSettingsOverlay .toc-sheet__handle'),
  };
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  // Series / part TOC grabbers: geometry only, sheet forced open the same way as earlier evidence.
  const toc = async (id) => {
    await page.evaluate((i) => { const o = document.getElementById(i); if (o) o.classList.add('is-open'); }, id);
    await page.waitForTimeout(250);
    const h = await box(`#${id} .toc-sheet__handle`);
    await page.evaluate((i) => { const o = document.getElementById(i); if (o) o.classList.remove('is-open'); }, id);
    return h;
  };
  const seriesHandle = await toc('seriesTocOverlay');
  const partHandle = await toc('partTocOverlay');
  results.push({ width, settings, seriesHandle, partHandle, pageErrors: errs });
  await page.close();
}
await browser.close();
server.close();
fs.writeFileSync(out, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results.map((r) => ({ w: r.width, sm: r.settings.sm, lg: r.settings.lg, sheetHandle: r.settings.handle, seriesHandle: r.seriesHandle, partHandle: r.partHandle, errs: r.pageErrors })), null, 1));
