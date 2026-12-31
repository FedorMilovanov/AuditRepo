import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const PRODUCT = process.env.PRODUCT_ROOT || '/tmp/gb-is-my-strength';
const PRODUCT_SHA = process.env.PRODUCT_SHA || 'b3b054c3126a1f15f3a4107764127584c44932c0';
const BROWSER_ROOT = process.env.ARENA_BROWSER_ROOT || '/tmp/arena-browser';
const EVIDENCE_DIR = process.env.EVIDENCE_DIR || process.cwd();
const SHOT_DIR = path.join(EVIDENCE_DIR, 'screenshots/table-scroll-review');
const OUTPUT = path.join(EVIDENCE_DIR, 'table-scroll-visual-review.json');
const SOURCE_CHECK = JSON.parse(fs.readFileSync(path.join(EVIDENCE_DIR, 'table-source-output-check.json'), 'utf8'));
if (SOURCE_CHECK.productHead !== PRODUCT_SHA) throw new Error(`Source report SHA ${SOURCE_CHECK.productHead} != ${PRODUCT_SHA}`);
const CASES = [
  { id: 'gill-part2-table0-390-light', route: '/articles/dzhon-gill-chast-2-uchenyi/', tableIndex: 0, width: 390, height: 844, theme: 'light', mobile: true },
  { id: 'gill-part2-table0-1440-light', route: '/articles/dzhon-gill-chast-2-uchenyi/', tableIndex: 0, width: 1440, height: 900, theme: 'light', mobile: false },
  { id: 'gill-part3-table0-390-light', route: '/articles/dzhon-gill-chast-3-nasledie/', tableIndex: 0, width: 390, height: 844, theme: 'light', mobile: true },
  { id: 'gill-guide-table4-390-light', route: '/articles/dzhon-gill-spravochnik/', tableIndex: 4, width: 390, height: 844, theme: 'light', mobile: true },
  { id: 'gill-guide-table4-390-dark', route: '/articles/dzhon-gill-spravochnik/', tableIndex: 4, width: 390, height: 844, theme: 'dark', mobile: true },
  { id: 'heart-table0-390-light', route: '/articles/myslennaya-zhizn-serdca/', tableIndex: 0, width: 390, height: 844, theme: 'light', mobile: true },
  { id: 'nagornaya-ch1-wrapper0-390-light', route: '/nagornaya/chast-1/', tableIndex: 0, width: 390, height: 844, theme: 'light', mobile: true, capture: 'scroll-ancestor' },
  { id: 'nagornaya-ch4-wrapper0-390-light', route: '/nagornaya/chast-4/', tableIndex: 0, width: 390, height: 844, theme: 'light', mobile: true, capture: 'scroll-ancestor' },
];
const MIME = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'], ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'], ['.svg', 'image/svg+xml'], ['.png', 'image/png'], ['.jpg', 'image/jpeg'],
  ['.webp', 'image/webp'], ['.woff2', 'font/woff2'], ['.woff', 'font/woff'], ['.ttf', 'font/ttf'],
  ['.json', 'application/json'], ['.wasm', 'application/wasm'],
]);
const DIST = path.join(PRODUCT, 'dist');
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url || '/', 'http://127.0.0.1').pathname);
  let target = path.resolve(DIST, `.${pathname}`);
  if (target !== DIST && !target.startsWith(`${DIST}${path.sep}`)) return response.writeHead(400).end('bad path');
  try { if (fs.statSync(target).isDirectory()) target = path.join(target, 'index.html'); }
  catch { if (!path.extname(target)) target = path.join(target, 'index.html'); }
  let stat;
  try { stat = fs.statSync(target); } catch { return response.writeHead(404).end('not found'); }
  if (!stat.isFile()) return response.writeHead(404).end('not found');
  response.writeHead(200, { 'content-type': MIME.get(path.extname(target).toLowerCase()) || 'application/octet-stream', 'content-length': stat.size, 'cache-control': 'no-store' });
  fs.createReadStream(target).pipe(response);
});

const browserRequire = createRequire(path.join(BROWSER_ROOT, 'package.json'));
const { chromium } = browserRequire('playwright');
const chromiumPackage = JSON.parse(fs.readFileSync(path.join(BROWSER_ROOT, 'node_modules/@sparticuz/chromium/package.json'), 'utf8'));
const playwrightPackage = JSON.parse(fs.readFileSync(path.join(BROWSER_ROOT, 'node_modules/playwright/package.json'), 'utf8'));
const chromiumModule = await import(pathToFileURL(path.join(BROWSER_ROOT, 'node_modules/@sparticuz/chromium/build/index.js')).href);
const externalAttempts = new Map();
const pageErrors = [];
const localHttpErrors = [];
const localRequestFailures = [];
let browser;

try {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const executablePath = await chromiumModule.default.executablePath();
  if (process.platform === 'linux') {
    const runtimePath = await chromiumModule.inflate(path.join(BROWSER_ROOT, 'node_modules/@sparticuz/chromium/bin/al2023.tar.br'));
    chromiumModule.setupLambdaEnvironment(path.join(runtimePath, 'lib'));
  }
  browser = await chromium.launch({ executablePath, headless: true });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const results = [];
  for (const item of CASES) {
    const context = await browser.newContext({
      viewport: { width: item.width, height: item.height },
      isMobile: item.mobile,
      hasTouch: item.mobile,
      deviceScaleFactor: item.mobile ? 2 : 1,
      colorScheme: item.theme,
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    await context.addInitScript((themePreference) => {
      try { localStorage.setItem('gb:reader-preferences:v1', JSON.stringify({ version: 1, theme: themePreference, fontScale: 1, fontFamily: 'lora', lineHeight: 'normal', measure: 'normal', textMode: 'rich', motion: 'reduced' })); } catch {}
    }, item.theme);
    await context.route('**/*', async (route) => {
      let requestUrl;
      try { requestUrl = new URL(route.request().url()); } catch { await route.abort(); return; }
      if (requestUrl.origin !== origin) {
        externalAttempts.set(requestUrl.hostname, (externalAttempts.get(requestUrl.hostname) || 0) + 1);
        await route.abort();
        return;
      }
      await route.continue();
    });
    const page = await context.newPage();
    page.on('pageerror', (error) => pageErrors.push({ case: item.id, route: item.route, message: String(error.message || error).slice(0, 400) }));
    page.on('response', (response) => { if (response.url().startsWith(origin) && response.status() >= 400) localHttpErrors.push({ case: item.id, url: response.url(), status: response.status() }); });
    page.on('requestfailed', (request) => { if (request.url().startsWith(origin)) localRequestFailures.push({ case: item.id, url: request.url(), failure: request.failure()?.errorText || 'unknown' }); });
    const response = await page.goto(`${origin}${item.route}?reader-pilot=0`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction((index) => (document.querySelector('#main-content') || document.querySelector('main') || document.body).querySelectorAll('table').length > index, item.tableIndex, { timeout: 20000 });
    await page.waitForTimeout(220);
    const table = page.locator('#main-content table, main table').nth(item.tableIndex);
    await table.scrollIntoViewIfNeeded();
    const screenshotTarget = item.capture === 'scroll-ancestor'
      ? (await table.evaluateHandle((node) => {
        let current = node.parentElement;
        while (current && current !== document.body) {
          const style = getComputedStyle(current);
          if (['auto', 'scroll'].includes(style.overflowX) && current.scrollWidth > current.clientWidth + 1) return current;
          current = current.parentElement;
        }
        return node;
      })).asElement()
      : table;
    if (!screenshotTarget) throw new Error(`Could not resolve screenshot element for ${item.id}`);
    const screenshotPath = path.join(SHOT_DIR, `${item.id}.png`);
    await screenshotTarget.screenshot({ path: screenshotPath, animations: 'disabled', timeout: 30000 });
    const facts = await table.evaluate((node, capture) => {
      const rect = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10, right: Math.round(r.right * 10) / 10 }; };
      const style = getComputedStyle(node);
      let ancestor = node.parentElement;
      while (ancestor && ancestor !== document.body) {
        const s = getComputedStyle(ancestor);
        if (['auto', 'scroll'].includes(s.overflowX) && ancestor.scrollWidth > ancestor.clientWidth + 1) break;
        ancestor = ancestor.parentElement;
      }
      const captured = capture === 'scroll-ancestor' ? ancestor : node;
      return {
        title: document.title,
        theme: document.documentElement.getAttribute('data-reader-theme'),
        viewport: { width: innerWidth, height: innerHeight },
        tableIndex: [...(document.querySelector('#main-content') || document.querySelector('main') || document.body).querySelectorAll('table')].indexOf(node),
        headers: [...node.querySelectorAll('thead th')].map((cell) => (cell.innerText || '').replace(/\s+/g, ' ').trim()),
        caption: node.caption?.innerText.trim() || null,
        ariaLabel: node.getAttribute('aria-label'),
        table: { rect: rect(node), overflowX: style.overflowX, clientWidth: node.clientWidth, scrollWidth: node.scrollWidth, tabIndex: node.getAttribute('tabindex') },
        scrollingAncestor: ancestor && ancestor !== document.body ? { tag: ancestor.tagName.toLowerCase(), classes: [...ancestor.classList], role: ancestor.getAttribute('role'), tabIndex: ancestor.getAttribute('tabindex'), ariaLabel: ancestor.getAttribute('aria-label'), overflowX: getComputedStyle(ancestor).overflowX, clientWidth: ancestor.clientWidth, scrollWidth: ancestor.scrollWidth, rect: rect(ancestor) } : null,
        screenshotTarget: capture === 'scroll-ancestor' ? 'nearest horizontally-overflowing ancestor' : 'table element',
        screenshotRect: captured ? rect(captured) : null,
      };
    }, item.capture);
    results.push({ ...item, responseStatus: response?.status() ?? null, screenshot: path.relative(EVIDENCE_DIR, screenshotPath), ...facts });
    await context.close();
  }
  const report = {
    auditedAt: new Date().toISOString(),
    productHead: PRODUCT_SHA,
    productDist: DIST,
    sourceTableReport: path.basename(path.join(EVIDENCE_DIR, 'table-source-output-check.json')),
    browser: { playwright: playwrightPackage.version, chromiumPackage: chromiumPackage.version, chromium: browser.version() },
    method: 'Eight targeted table/scrollport screenshots on local dist. Screen captures at the rendered viewport/element, not full-page or live-site screenshots. External requests blocked.',
    results,
    summary: { cases: results.length, status200: results.filter((item) => item.responseStatus === 200).length, rootFailures: pageErrors.length + localHttpErrors.length + localRequestFailures.length },
    externalAttempts: Object.fromEntries([...externalAttempts.entries()].sort()),
    pageErrors,
    localHttpErrors,
    localRequestFailures,
    limits: ['Sampled visual inspection only; not a 39-table screenshot pass.', 'No live deployment, Safari, physical device, screen reader, or contrast-ratio review.'],
  };
  fs.writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify({ auditedAt: report.auditedAt, summary: report.summary, results: results.map((item) => ({ id: item.id, route: item.route, viewport: item.viewport, theme: item.theme, headers: item.headers, tableOverflow: item.table.scrollWidth - item.table.clientWidth, ancestorOverflow: item.scrollingAncestor ? item.scrollingAncestor.scrollWidth - item.scrollingAncestor.clientWidth : 0, screenshot: item.screenshot })), output: OUTPUT }, null, 2));
} finally {
  if (browser) await browser.close().catch(() => {});
  if (server.listening) await new Promise((resolve) => server.close(resolve));
}
