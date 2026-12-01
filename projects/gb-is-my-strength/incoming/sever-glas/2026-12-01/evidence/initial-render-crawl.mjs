import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const PRODUCT = process.env.PRODUCT_ROOT || '/tmp/gb-is-my-strength';
const DIST = path.join(PRODUCT, 'dist');
const EVIDENCE_JSON = process.env.EVIDENCE_JSON;
const routeFilter = new Set((process.env.ROUTE_FILTER || '').split(',').map((route) => route.trim()).filter(Boolean));
const settleMs = Number(process.env.SETTLE_MS || 100);
if (!EVIDENCE_JSON) throw new Error('EVIDENCE_JSON is required');
if (!Number.isFinite(settleMs) || settleMs < 0 || settleMs > 30000) throw new Error('SETTLE_MS must be between 0 and 30000');

const mime = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'], ['.mjs', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'], ['.xml', 'application/xml; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8'], ['.svg', 'image/svg+xml'], ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.webp', 'image/webp'], ['.gif', 'image/gif'],
  ['.ico', 'image/x-icon'], ['.woff2', 'font/woff2'], ['.woff', 'font/woff'], ['.ttf', 'font/ttf'],
  ['.wasm', 'application/wasm'], ['.webmanifest', 'application/manifest+json'],
]);

function resolveDistPath(requestUrl) {
  const pathname = decodeURIComponent(new URL(requestUrl, 'http://127.0.0.1').pathname);
  let target = path.resolve(DIST, `.${pathname}`);
  if (target !== DIST && !target.startsWith(`${DIST}${path.sep}`)) return null;
  try {
    if (fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  } catch {
    if (!path.extname(target)) target = path.join(target, 'index.html');
  }
  return target;
}

const server = http.createServer((req, res) => {
  const target = resolveDistPath(req.url || '/');
  if (!target) {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' }).end('bad path');
    return;
  }
  let stat;
  try { stat = fs.statSync(target); } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('not found');
    return;
  }
  if (!stat.isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('not found');
    return;
  }
  res.writeHead(200, {
    'content-type': mime.get(path.extname(target).toLowerCase()) || 'application/octet-stream',
    'content-length': stat.size,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  fs.createReadStream(target).pipe(res);
});

let browser;
let context;
try {
  const browserRoot = process.env.ARENA_BROWSER_ROOT || '/tmp/arena-browser';
  const browserRequire = createRequire(path.join(browserRoot, 'package.json'));
  const playwrightPackage = JSON.parse(fs.readFileSync(path.join(browserRoot, 'node_modules/playwright/package.json'), 'utf8'));
  const { chromium } = browserRequire('playwright');
  const chromiumPackage = JSON.parse(fs.readFileSync(path.join(browserRoot, 'node_modules/@sparticuz/chromium/package.json'), 'utf8'));
  const chromiumModuleUrl = pathToFileURL(path.join(browserRoot, 'node_modules/@sparticuz/chromium/build/index.js')).href;
  const chromiumModule = await import(chromiumModuleUrl);
  const Chromium = chromiumModule.default;
  const executablePath = await Chromium.executablePath();
  let bundledLibraryPath = null;
  if (process.platform === 'linux') {
    const bundledRuntime = await chromiumModule.inflate(path.join(browserRoot, 'node_modules/@sparticuz/chromium/bin/al2023.tar.br'));
    bundledLibraryPath = path.join(bundledRuntime, 'lib');
    chromiumModule.setupLambdaEnvironment(bundledLibraryPath);
  }
  const browserArgs = Chromium.args.filter((arg) => ![
    '--allow-running-insecure-content',
    '--disable-site-isolation-trials',
    '--disable-web-security',
  ].includes(arg));
  browser = await chromium.launch({
    executablePath,
    headless: true,
    args: [...browserArgs, '--disable-dev-shm-usage'],
  });
  const browserVersion = browser.version();
  const expectedBrowserMajor = chromiumPackage.version.split('.')[0];
  if (!browserVersion.startsWith(`${expectedBrowserMajor}.`)) {
    throw new Error(`Browser major version mismatch: expected ${expectedBrowserMajor}.x from @sparticuz/chromium ${chromiumPackage.version}, got ${browserVersion}`);
  }

  context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    serviceWorkers: 'block',
  });
  // Required real smoke test before any Product route is inspected.
  const smokePage = await context.newPage();
  await smokePage.setContent("<!doctype html><title>Arena smoke</title><main id='ok'>Arena browser ready</main>");
  const smoke = {
    title: await smokePage.title(),
    text: await smokePage.locator('#ok').textContent(),
    browserVersion,
    screenshot: '/tmp/arena-browser/smoke.png',
  };
  await smokePage.screenshot({ path: smoke.screenshot });
  if (smoke.title !== 'Arena smoke' || smoke.text !== 'Arena browser ready') {
    throw new Error(`Browser smoke assertion failed: ${JSON.stringify(smoke)}`);
  }

  const ownership = JSON.parse(fs.readFileSync(path.join(PRODUCT, 'migration/page-ownership.json'), 'utf8'));
  const profiles = new Map();
  for (const filename of fs.readdirSync(path.join(PRODUCT, 'data/route-profiles'))) {
    if (!filename.endsWith('.json')) continue;
    const profile = JSON.parse(fs.readFileSync(path.join(PRODUCT, 'data/route-profiles', filename), 'utf8'));
    profiles.set(profile.route, profile);
  }
  const routes = Object.entries(ownership.routes)
    .filter(([route, record]) => ['production-dist', 'copy-as-built-asset'].includes(record.status) && (!routeFilter.size || routeFilter.has(route)))
    .map(([route, record]) => ({ route, owner: record.owner, ownerSource: record.source, status: record.status }))
    .sort((a, b) => a.route.localeCompare(b.route, 'ru'));

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  const origin = `http://127.0.0.1:${address.port}`;
  const externalAttempts = new Map();
  await context.route('**/*', async (route) => {
    const requestUrl = route.request().url();
    let requestOrigin;
    try { requestOrigin = new URL(requestUrl).origin; } catch {
      await route.abort();
      return;
    }
    if (requestOrigin !== origin) {
      const hostname = new URL(requestUrl).hostname;
      externalAttempts.set(hostname, (externalAttempts.get(hostname) || 0) + 1);
      await route.abort();
      return;
    }
    await route.continue();
  });

  const page = smokePage;
  const pageErrors = [];
  const consoleErrors = [];
  const localFailures = [];
  const localHttpErrors = [];
  page.on('pageerror', (error) => pageErrors.push({ route: page.url(), message: String(error.message || error).slice(0, 500) }));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push({ route: page.url(), message: String(message.text()).slice(0, 500) });
    }
  });
  page.on('response', (response) => {
    const responseUrl = response.url();
    if (responseUrl.startsWith(origin) && response.status() >= 400) {
      localHttpErrors.push({
        route: page.url(),
        url: responseUrl,
        status: response.status(),
        resourceType: response.request().resourceType(),
      });
    }
  });
  page.on('requestfailed', (request) => {
    const requestUrl = request.url();
    if (requestUrl.startsWith(origin)) {
      localFailures.push({ route: page.url(), url: requestUrl, failure: request.failure()?.errorText || 'unknown' });
    }
  });

  const results = [];
  for (const item of routes) {
    const start = Date.now();
    const profile = profiles.get(item.route) || {};
    const distFile = resolveDistPath(item.route);
    const distBytes = fs.statSync(distFile).size;
    let response = null;
    let navigationError = null;
    const errorStart = pageErrors.length;
    const consoleErrorStart = consoleErrors.length;
    const failureStart = localFailures.length;
    const httpErrorStart = localHttpErrors.length;
    try {
      response = await page.goto(`${origin}${item.route}?reader-pilot=0`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      // Allow page-local deferred modules to initialize; this is not a full interaction test.
      await page.waitForTimeout(settleMs);
    } catch (error) {
      navigationError = String(error.message || error).slice(0, 500);
    }
    let dom = null;
    if (response) {
      try {
        dom = await page.evaluate(() => {
          const text = (node) => (node?.innerText || node?.textContent || '').replace(/\s+/g, ' ').trim();
          const canonical = document.querySelector('link[rel="canonical"]')?.href || null;
          const robots = document.querySelector('meta[name="robots"]')?.content || null;
          const main = [...document.querySelectorAll('main')];
          const mainText = main.map(text).join(' ').replace(/\s+/g, ' ').trim();
          const h1 = [...document.querySelectorAll('h1')].map((node) => ({ text: text(node), rects: node.getClientRects().length }));
          const h2 = [...document.querySelectorAll('h2')].map(text);
          return {
            readyState: document.readyState,
            title: document.title,
            canonical,
            robots,
            h1,
            h2Count: h2.length,
            h2,
            mainCount: main.length,
            mainTextChars: mainText.length,
            mainTextExcerpt: mainText.slice(0, 900),
            bodyTextChars: text(document.body).length,
            imageCount: document.images.length,
            imagesWithoutAltCount: [...document.images].filter((image) => !image.hasAttribute('alt')).length,
            iframeCount: document.querySelectorAll('iframe').length,
            canvasCount: document.querySelectorAll('canvas').length,
            tableCount: document.querySelectorAll('table').length,
            buttonCount: document.querySelectorAll('button').length,
            linkCount: document.querySelectorAll('a[href]').length,
            pagefindBodyCount: document.querySelectorAll('[data-pagefind-body]').length,
            moduleScriptCount: document.querySelectorAll('script[type="module"],script[client]').length,
          };
        });
      } catch (error) {
        navigationError ||= `DOM read failed: ${String(error.message || error).slice(0, 300)}`;
      }
    }
    results.push({
      ...item,
      outputFile: path.relative(DIST, distFile),
      outputBytes: distBytes,
      profile: {
        currentStatus: profile.currentStatus || null,
        migrationLane: profile.migrationLane || null,
        routeType: profile.routeType || null,
        surface: profile.surface || null,
        seriesShape: profile.seriesShape || null,
        section: profile.section || null,
        slug: profile.slug || null,
        risk: profile.risk ?? null,
        source: profile.source || null,
        renderSource: profile.renderSource || null,
        contentSourceMode: profile.contentSourceMode || null,
        metadataSourceMode: profile.metadataSourceMode || null,
        hasMDX: profile.hasMDX ?? null,
        mdxStatus: profile.mdxStatus || null,
        mdxPath: profile.mdxPath || null,
        legacyStatus: profile.legacyStatus || null,
        legacyPath: profile.legacyPath || null,
      },
      responseStatus: response?.status() ?? null,
      finalUrl: page.url(),
      navigationError,
      elapsedMs: Date.now() - start,
      dom,
      pageErrorCount: pageErrors.length - errorStart,
      consoleErrorCount: consoleErrors.length - consoleErrorStart,
      localFailureCount: localFailures.length - failureStart,
      localHttpErrorCount: localHttpErrors.length - httpErrorStart,
    });
  }

  const sourceFields = ['source', 'renderSource', 'contentSourceMode', 'metadataSourceMode', 'mdxStatus', 'mdxPath'];
  const ownerCounts = {};
  for (const route of routes) ownerCounts[route.owner] = (ownerCounts[route.owner] || 0) + 1;
  const routeMapping = {
    ownershipRouteCount: Object.keys(ownership.routes).length,
    crawledOwnershipRouteCount: routes.length,
    profileFileCount: profiles.size,
    matchedProfileCount: routes.filter((route) => profiles.has(route.route)).length,
    profileOnlyRoutes: [...profiles.keys()].filter((route) => !Object.hasOwn(ownership.routes, route)).sort(),
    ownerCounts,
    profileFieldCoverage: Object.fromEntries(sourceFields.map((field) => [field, {
      present: routes.filter((route) => Object.hasOwn(profiles.get(route.route) || {}, field)).length,
      nonNull: routes.filter((route) => profiles.get(route.route)?.[field] !== null && profiles.get(route.route)?.[field] !== undefined).length,
    }])),
    ownershipProfileStatusMismatches: routes.filter((route) => profiles.get(route.route)?.currentStatus !== route.status).map((route) => route.route),
  };
  const summary = {
    auditedAt: new Date().toISOString(),
    productHead: process.env.PRODUCT_SHA || null,
    buildMode: 'strangler:build:production-like',
    buildAnchor: process.env.PRODUCT_SHA || null,
    execution: 'local Chromium initial-load crawl of exact production-like dist; local-only origin',
    navigationMode: '?reader-pilot=0 (explicit Classic/native presentation opt-out)',
    routeFilter: [...routeFilter],
    settleMs,
    routeMapping,
    browser: { playwright: playwrightPackage.version, chromiumPackage: chromiumPackage.version, chromium: browserVersion, executableResolved: Boolean(executablePath), bundledLibraryPath, smoke },
    constraints: [
      'Service workers blocked; this is not PWA/offline evidence.',
      'All non-local origins were explicitly aborted; external integrations are not tested.',
      'The reader-pilot=0 override intentionally bypasses default desktop Reader delivery; this crawl is not evidence of the default desktop Reader shell.',
      'Initial load only; no keyboard, pointer, responsive, visual-regression or full app journey claim.',
      `A ${settleMs} ms post-DOMContentLoaded settle is a census witness, not a hydration/readiness guarantee for every application.`,
      'This is a production-like build artifact, not live production.',
    ],
    routeCount: routes.length,
    response200: results.filter((x) => x.responseStatus === 200).length,
    non200: results.filter((x) => x.responseStatus !== 200).map((x) => ({ route: x.route, status: x.responseStatus, error: x.navigationError })),
    noTitle: results.filter((x) => !x.dom?.title).map((x) => x.route),
    noH1: results.filter((x) => !x.dom?.h1?.some((h1) => h1.text)).map((x) => x.route),
    noVisibleH1: results.filter((x) => !x.dom?.h1?.some((h1) => h1.text && h1.rects > 0)).map((x) => x.route),
    noMain: results.filter((x) => !x.dom?.mainCount).map((x) => x.route),
    emptyMain: results.filter((x) => !x.dom?.mainTextChars).map((x) => x.route),
    pageErrors: pageErrors.length,
    consoleErrors: consoleErrors.length,
    localRequestFailures: localFailures.length,
    localHttpErrors: localHttpErrors.length,
    blockedExternalAttempts: Object.fromEntries([...externalAttempts.entries()].sort()),
    results,
    rawPageErrors: pageErrors,
    rawConsoleErrors: consoleErrors,
    rawLocalFailures: localFailures,
    rawLocalHttpErrors: localHttpErrors,
  };
  fs.writeFileSync(EVIDENCE_JSON, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({
    auditedAt: summary.auditedAt,
    productHead: summary.productHead,
    browser: summary.browser,
    routeCount: summary.routeCount,
    response200: summary.response200,
    non200: summary.non200,
    noTitle: summary.noTitle,
    noH1: summary.noH1,
    noVisibleH1: summary.noVisibleH1,
    noMain: summary.noMain,
    emptyMain: summary.emptyMain,
    pageErrors: summary.pageErrors,
    consoleErrors: summary.consoleErrors,
    localRequestFailures: summary.localRequestFailures,
    localHttpErrors: summary.localHttpErrors,
    blockedExternalAttempts: summary.blockedExternalAttempts,
    evidence: EVIDENCE_JSON,
  }, null, 2));
} finally {
  if (context) await context.close().catch(() => {});
  if (browser) await browser.close().catch(() => {});
  if (server.listening) await new Promise((resolve) => server.close(resolve));
}
