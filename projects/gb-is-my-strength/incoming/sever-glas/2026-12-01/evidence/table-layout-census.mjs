import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const PRODUCT = process.env.PRODUCT_ROOT || '/tmp/gb-is-my-strength';
const DIST = path.join(PRODUCT, 'dist');
const CRAWL_JSON = process.env.CRAWL_JSON;
const EVIDENCE_JSON = process.env.EVIDENCE_JSON;
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || '';
const PRODUCT_SHA = process.env.PRODUCT_SHA || null;
const routeFilter = new Set((process.env.ROUTE_FILTER || '').split(',').map((route) => route.trim()).filter(Boolean));
const viewportFilter = new Set((process.env.VIEWPORT_FILTER || '').split(',').map((id) => id.trim()).filter(Boolean));
const theme = process.env.THEME || 'light';
if (!['light', 'dark'].includes(theme)) throw new Error('THEME must be light or dark');
if (!CRAWL_JSON || !EVIDENCE_JSON) throw new Error('CRAWL_JSON and EVIDENCE_JSON are required');

const viewports = [
  { id: '320x568', width: 320, height: 568, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { id: '360x640', width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { id: '390x844', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { id: '430x844', width: 430, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { id: '768x900', width: 768, height: 900, isMobile: false, hasTouch: true, deviceScaleFactor: 2 },
  { id: '820x900', width: 820, height: 900, isMobile: false, hasTouch: true, deviceScaleFactor: 2 },
  { id: '1024x900', width: 1024, height: 900, isMobile: false, hasTouch: true, deviceScaleFactor: 2 },
  { id: '1440x900', width: 1440, height: 900, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
];
const activeViewports = viewports.filter((viewport) => !viewportFilter.size || viewportFilter.has(viewport.id));
if (viewportFilter.size && activeViewports.length !== viewportFilter.size) throw new Error(`Unknown viewport in VIEWPORT_FILTER: ${[...viewportFilter].join(', ')}`);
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

function safeName(value) {
  return value.replace(/[^a-z0-9-]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 80);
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
try {
  const crawl = JSON.parse(fs.readFileSync(CRAWL_JSON, 'utf8'));
  if (PRODUCT_SHA && crawl.productHead !== PRODUCT_SHA) {
    throw new Error(`Crawl SHA mismatch: expected ${PRODUCT_SHA}, got ${crawl.productHead}`);
  }
  const routes = crawl.results
    .filter((item) => item.dom?.tableCount > 0 && (!routeFilter.size || routeFilter.has(item.route)))
    .map((item) => ({
      route: item.route,
      owner: item.owner,
      ownerSource: item.ownerSource,
      status: item.status,
      profile: item.profile,
      expectedTableCount: item.dom.tableCount,
    }))
    .sort((a, b) => a.route.localeCompare(b.route, 'ru'));
  const expectedTableCount = routes.reduce((sum, route) => sum + route.expectedTableCount, 0);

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
  // Match Playwright's normal Chromium launch used by the product's own matrix.
  // The serverless single-process flag makes Chromium exit when a context closes.
  browser = await chromium.launch({ executablePath, headless: true });
  const browserVersion = browser.version();
  if (!browserVersion.startsWith(`${chromiumPackage.version.split('.')[0]}.`)) {
    throw new Error(`Chromium ${browserVersion} does not match package ${chromiumPackage.version}`);
  }
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  const origin = `http://127.0.0.1:${address.port}`;
  const results = [];
  const externalAttempts = new Map();
  const rawPageErrors = [];
  const rawLocalHttpErrors = [];
  const rawLocalFailures = [];
  const screenshotCases = theme === 'light' ? new Map([
    ['/articles/dzhon-gill-istoricheskiy-kontekst/|320x568', { filename: 'gill-context-320x568-table-2.png', tableIndex: 1 }],
    ['/articles/dzhon-gill-istoricheskiy-kontekst/|390x844', { filename: 'gill-context-390x844-table-2.png', tableIndex: 1 }],
    ['/articles/dzhon-gill-istoricheskiy-kontekst/|1440x900', { filename: 'gill-context-1440x900-table-2.png', tableIndex: 1 }],
    ['/nagornaya/chast-1/|390x844', { filename: 'nagornaya-chast-1-390x844-table-1.png', tableIndex: 0 }],
    ['/journal/dossiers/g3/|390x844', { filename: 'journal-g3-390x844-table-1.png', tableIndex: 0 }],
    ['/articles/lot-i-sodom/|320x568', { filename: 'lot-i-sodom-320x568-table-1.png', tableIndex: 0 }],
  ]) : new Map([
    ['/articles/dzhon-gill-istoricheskiy-kontekst/|390x844', { filename: 'gill-context-dark-390x844-table-2.png', tableIndex: 1 }],
    ['/nagornaya/chast-1/|390x844', { filename: 'nagornaya-chast-1-dark-390x844-table-1.png', tableIndex: 0 }],
  ]);
  if (SCREENSHOT_DIR) fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

  for (const viewport of activeViewports) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: viewport.isMobile,
      hasTouch: viewport.hasTouch,
      deviceScaleFactor: viewport.deviceScaleFactor,
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
      colorScheme: theme,
    });
    await context.addInitScript((themePreference) => {
      try {
        if (location.origin !== 'null') {
          localStorage.setItem('gb:reader-preferences:v1', JSON.stringify({
            version: 1, theme: themePreference, fontScale: 1, fontFamily: 'lora',
            lineHeight: 'normal', measure: 'normal', textMode: 'rich', motion: 'reduced',
          }));
        }
      } catch {}
    }, theme);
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
    const page = await context.newPage();
    page.on('pageerror', (error) => rawPageErrors.push({ viewport: viewport.id, route: page.url(), message: String(error.message || error).slice(0, 500) }));
    page.on('response', (response) => {
      if (response.url().startsWith(origin) && response.status() >= 400) {
        rawLocalHttpErrors.push({ viewport: viewport.id, route: page.url(), url: response.url(), status: response.status(), resourceType: response.request().resourceType() });
      }
    });
    page.on('requestfailed', (request) => {
      if (request.url().startsWith(origin)) rawLocalFailures.push({ viewport: viewport.id, route: page.url(), url: request.url(), failure: request.failure()?.errorText || 'unknown' });
    });

    for (const item of routes) {
      const start = Date.now();
      let response = null;
      let navigationError = null;
      const pageErrorStart = rawPageErrors.length;
      const httpErrorStart = rawLocalHttpErrors.length;
      const failureStart = rawLocalFailures.length;
      try {
        response = await page.goto(`${origin}${item.route}?reader-pilot=0`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(150);
      } catch (error) {
        navigationError = String(error.message || error).slice(0, 500);
      }
      let tables = null;
      let documentFacts = null;
      if (response) {
        try {
          ({ tables, documentFacts } = await page.evaluate(() => {
            const text = (node) => (node?.innerText || node?.textContent || '').replace(/\s+/g, ' ').trim();
            const describe = (node) => node ? {
              tag: node.tagName.toLowerCase(),
              id: node.id || null,
              classes: [...node.classList].slice(0, 8),
              role: node.getAttribute('role'),
              tabIndex: node.getAttribute('tabindex'),
              tabIndexValue: node.tabIndex,
              ariaLabel: node.getAttribute('aria-label'),
            } : null;
            const rect = (node) => {
              const r = node.getBoundingClientRect();
              return { x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10, right: Math.round(r.right * 10) / 10 };
            };
            const ancestors = (node) => {
              const out = [];
              let current = node.parentElement;
              while (current && current !== document.body && out.length < 8) {
                const style = getComputedStyle(current);
                out.push({
                  ...describe(current),
                  rect: rect(current),
                  clientWidth: current.clientWidth,
                  scrollWidth: current.scrollWidth,
                  horizontalOverflow: current.scrollWidth > current.clientWidth + 1,
                  overflowX: style.overflowX,
                });
                current = current.parentElement;
              }
              return out;
            };
            const tables = [...document.querySelectorAll('table')].map((table, index) => {
              const style = getComputedStyle(table);
              const rows = [...table.querySelectorAll('tr')];
              const headerNodes = [...table.querySelectorAll('thead th')];
              const headers = headerNodes.map((th) => text(th));
              const headerSourceTexts = headerNodes.map((th) => (th.textContent || '').replace(/\s+/g, ' ').trim());
              const allHeaders = [...table.querySelectorAll('th')];
              const parentChain = ancestors(table);
              const scrollAncestor = parentChain.find((item) => ['auto', 'scroll'].includes(item.overflowX) && item.scrollWidth > item.clientWidth + 1) || null;
              const wrapper = table.closest('.table-scroll, .ng-observation-matrix__scroll, [role="region"]');
              const tbody = table.tBodies[0] || null;
              const bodyRows = tbody ? [...tbody.rows] : rows.filter((row) => !row.closest('thead'));
              const firstBodyRow = bodyRows[0] || rows[0] || null;
              const firstCell = firstBodyRow?.querySelector('td,th') || null;
              const labelCells = [...table.querySelectorAll('tbody td')].slice(0, 10).map((cell) => ({
                text: text(cell).slice(0, 140),
                dataLabel: cell.getAttribute('data-label'),
                beforeContent: getComputedStyle(cell, '::before').content,
                display: getComputedStyle(cell).display,
              }));
              const semanticRows = [...table.rows].map((row) => ({
                group: row.parentElement?.tagName.toLowerCase() || null,
                cells: [...row.cells].map((cell) => ({
                  tag: cell.tagName.toLowerCase(),
                  text: (cell.textContent || '').replace(/\s+/g, ' ').trim(),
                  visibleText: text(cell),
                  id: cell.id || null,
                  scope: cell.getAttribute('scope'),
                  headers: cell.getAttribute('headers'),
                  dataLabel: cell.getAttribute('data-label'),
                  role: cell.getAttribute('role'),
                  colSpan: cell.colSpan,
                  rowSpan: cell.rowSpan,
                  links: [...cell.querySelectorAll('a[href]')].map((link) => ({
                    text: text(link),
                    href: link.getAttribute('href'),
                    id: link.id || null,
                  })),
                })),
              }));
              const dataLabelMismatches = bodyRows.flatMap((row) => [...row.cells].map((cell, columnIndex) => {
                const dataLabel = cell.getAttribute('data-label');
                const expected = headerSourceTexts[columnIndex] || null;
                const normalizeLabel = (value) => value.normalize('NFC').replace(/\s+/g, ' ').trim().toLocaleLowerCase('ru');
                return dataLabel && expected && normalizeLabel(dataLabel) !== normalizeLabel(expected) ? { columnIndex, dataLabel, header: expected } : null;
              }).filter(Boolean));
              let previousSectionHeading = null;
              const section = table.closest('section') || table.closest('article') || document.querySelector('main');
              const headings = section ? [...section.querySelectorAll('h2,h3,h4')] : [];
              for (const heading of headings) {
                if (heading.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING) previousSectionHeading = text(heading);
              }
              return {
                index,
                visible: table.getClientRects().length > 0,
                caption: text(table.caption),
                ariaLabel: table.getAttribute('aria-label'),
                ariaLabelledBy: table.getAttribute('aria-labelledby'),
                ariaDescribedBy: table.getAttribute('aria-describedby'),
                role: table.getAttribute('role'),
                tabIndex: table.getAttribute('tabindex'),
                tabIndexValue: table.tabIndex,
                classList: [...table.classList],
                responsiveLayout: table.getAttribute('data-responsive-layout'),
                keyType: table.getAttribute('data-key-type'),
                sectionHeading: previousSectionHeading,
                headerTexts: headers,
                rowCount: table.tBodies.length ? [...table.tBodies].reduce((sum, body) => sum + body.rows.length, 0) : rows.length,
                columnCounts: bodyRows.slice(0, 6).map((row) => row.cells.length),
                semanticRows,
                dataLabelMismatches,
                scopedColumnHeaders: allHeaders.filter((th) => th.getAttribute('scope') === 'col').length,
                scopedRowHeaders: allHeaders.filter((th) => th.getAttribute('scope') === 'row').length,
                headerCellsMissingScope: allHeaders.filter((th) => !th.hasAttribute('scope')).length,
                tableStyle: {
                  display: style.display,
                  width: style.width,
                  minWidth: style.minWidth,
                  maxWidth: style.maxWidth,
                  whiteSpace: style.whiteSpace,
                  overflowX: style.overflowX,
                  rect: rect(table),
                  clientWidth: table.clientWidth,
                  scrollWidth: table.scrollWidth,
                  horizontalOverflow: table.scrollWidth > table.clientWidth + 1,
                },
                headerDisplay: getComputedStyle(table.tHead || table).display,
                bodyDisplay: getComputedStyle(tbody || table).display,
                rowDisplay: getComputedStyle(firstBodyRow || table).display,
                firstCellDisplay: getComputedStyle(firstCell || table).display,
                labelCells,
                wrapper: wrapper ? {
                  ...describe(wrapper),
                  rect: rect(wrapper),
                  clientWidth: wrapper.clientWidth,
                  scrollWidth: wrapper.scrollWidth,
                  overflowX: getComputedStyle(wrapper).overflowX,
                  horizontalOverflow: wrapper.scrollWidth > wrapper.clientWidth + 1,
                } : null,
                scrollAncestor,
                parentChain,
              };
            });
            const root = document.scrollingElement || document.documentElement;
            return {
              tables,
              documentFacts: {
                title: document.title,
                canonical: document.querySelector('link[rel="canonical"]')?.href || null,
                robots: document.querySelector('meta[name="robots"]')?.content || null,
                readyState: document.readyState,
                viewport: { width: innerWidth, height: innerHeight, devicePixelRatio },
                documentScrollWidth: root.scrollWidth,
                documentClientWidth: root.clientWidth,
                rootHorizontalOverflow: root.scrollWidth > root.clientWidth + 1,
                bodyScrollWidth: document.body.scrollWidth,
                bodyClientWidth: document.body.clientWidth,
                dark: document.documentElement.classList.contains('dark'),
                readerTheme: document.documentElement.getAttribute('data-reader-theme'),
              },
            };
          }));
        } catch (error) {
          navigationError ||= `DOM read failed: ${String(error.message || error).slice(0, 300)}`;
        }
      }
      const result = {
        route: item.route,
        owner: item.owner,
        ownerSource: item.ownerSource,
        status: item.status,
        profile: item.profile,
        viewport: viewport.id,
        expectedTableCount: item.expectedTableCount,
        responseStatus: response?.status() ?? null,
        finalUrl: page.url(),
        navigationError,
        elapsedMs: Date.now() - start,
        documentFacts,
        tables,
        pageErrorCount: rawPageErrors.length - pageErrorStart,
        localHttpErrorCount: rawLocalHttpErrors.length - httpErrorStart,
        localFailureCount: rawLocalFailures.length - failureStart,
      };

      const screenshotCase = screenshotCases.get(`${item.route}|${viewport.id}`);
      if (SCREENSHOT_DIR && screenshotCase && response?.status() === 200) {
        try {
          const table = page.locator('table').nth(screenshotCase.tableIndex);
          await table.scrollIntoViewIfNeeded({ timeout: 5000 });
          const screenshotPath = path.join(SCREENSHOT_DIR, screenshotCase.filename);
          await table.screenshot({ path: screenshotPath, animations: 'disabled', timeout: 15000 });
          result.tableScreenshot = screenshotPath;
          result.tableScreenshotIndex = screenshotCase.tableIndex;
        } catch (error) {
          result.screenshotError = String(error.message || error).slice(0, 300);
        }
      }
      results.push(result);
    }
    await context.close();
  }

  const byRoute = Object.fromEntries(routes.map((route) => [route.route, {
    expectedTableCount: route.expectedTableCount,
    source: route.profile?.source || route.ownerSource,
    renderSource: route.profile?.renderSource || null,
    contentSourceMode: route.profile?.contentSourceMode || null,
    tablesByViewport: Object.fromEntries(activeViewports.map((viewport) => {
      const result = results.find((item) => item.route === route.route && item.viewport === viewport.id);
      return [viewport.id, result?.tables?.length ?? null];
    })),
  }]));
  const tableInstancesByViewport = Object.fromEntries(activeViewports.map((viewport) => {
    const viewportResults = results.filter((item) => item.viewport === viewport.id);
    return [viewport.id, viewportResults.reduce((sum, item) => sum + (item.tables?.length || 0), 0)];
  }));
  const mismatchRoutes = results.filter((item) => item.responseStatus !== 200 || item.navigationError || item.tables?.length !== item.expectedTableCount)
    .map((item) => ({ route: item.route, viewport: item.viewport, status: item.responseStatus, actual: item.tables?.length ?? null, expected: item.expectedTableCount, error: item.navigationError }));
  const layoutSummary = {};
  for (const viewport of activeViewports) {
    const allTables = results.filter((item) => item.viewport === viewport.id).flatMap((item) => item.tables || []);
    layoutSummary[viewport.id] = {
      instances: allTables.length,
      stackedProse: allTables.filter((table) => table.responsiveLayout === 'stacked-prose').length,
      visuallyStacked: allTables.filter((table) => table.responsiveLayout === 'stacked-prose' && table.bodyDisplay === 'grid' && table.rowDisplay === 'grid').length,
      tableElementScrollOverflow: allTables.filter((table) => table.tableStyle.horizontalOverflow).length,
      tableElementScrollWithoutTabStop: allTables.filter((table) => table.tableStyle.horizontalOverflow && table.tabIndexValue < 0).length,
      ancestorScrollOverflow: allTables.filter((table) => table.wrapper?.horizontalOverflow || table.scrollAncestor?.horizontalOverflow).length,
      ancestorScrollWithoutTabStop: allTables.filter((table) => (table.wrapper?.horizontalOverflow || table.scrollAncestor?.horizontalOverflow) && (table.wrapper?.horizontalOverflow ? table.wrapper : table.scrollAncestor)?.tabIndexValue < 0).length,
      explicitTableNameMissing: allTables.filter((table) => !table.caption && !table.ariaLabel && !table.ariaLabelledBy).length,
      tableCountWithHeaders: allTables.filter((table) => table.headerTexts.length > 0).length,
      tablesWithUnscopedHeaderCells: allTables.filter((table) => table.headerCellsMissingScope > 0).length,
      unscopedHeaderCellCount: allTables.reduce((sum, table) => sum + table.headerCellsMissingScope, 0),
      tablesWithDataLabelMismatches: allTables.filter((table) => table.dataLabelMismatches?.length > 0).length,
      documentRootOverflowRoutes: results.filter((item) => item.viewport === viewport.id && item.documentFacts?.rootHorizontalOverflow).map((item) => item.route),
    };
  }
  const summary = {
    auditedAt: new Date().toISOString(),
    productHead: PRODUCT_SHA,
    buildMode: 'strangler:build:production-like',
    sourceCensus: path.basename(CRAWL_JSON),
    browser: { playwright: playwrightPackage.version, chromiumPackage: chromiumPackage.version, chromium: browserVersion, bundledLibraryPath, executableResolved: Boolean(executablePath) },
    navigationMode: '?reader-pilot=0; production-like local dist only',
    theme,
    routeFilter: [...routeFilter],
    viewportFilter: [...viewportFilter],
    viewports: activeViewports,
    routeCount: routes.length,
    expectedTableInstances: expectedTableCount,
    tableInstancesByViewport,
    layoutSummary,
    mismatchRoutes,
    routeInventory: byRoute,
    externalAttempts: Object.fromEntries([...externalAttempts.entries()].sort()),
    pageErrors: rawPageErrors.length,
    localHttpErrors: rawLocalHttpErrors.length,
    localRequestFailures: rawLocalFailures.length,
    rawPageErrors,
    rawLocalHttpErrors,
    rawLocalFailures,
    screenshotCases: [...screenshotCases.entries()].map(([key, value]) => ({ key, ...value })),
    results,
    constraints: [
      'This is a rendered HTML-table geometry census, not an editorial certification of table contents or a full structured-content/layout audit.',
      'reader-pilot=0 forces the Classic/native presentation path; default desktop Reader behaviour is covered separately by the public-surface browser matrix.',
      'All requests to origins other than the local production-like dist server were blocked; the resulting font/assets and external integration boundary is recorded.',
      'All dimensions are CSS pixels; mobile-sized contexts use touch emulation; there is no physical-device/browser-engine comparison here.',
      'The built-app route is included when present in the table inventory but is excluded from the Product public-surface matrix.',
    ],
  };
  fs.writeFileSync(EVIDENCE_JSON, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({
    auditedAt: summary.auditedAt,
    productHead: summary.productHead,
    browser: summary.browser,
    routeCount: summary.routeCount,
    expectedTableInstances: summary.expectedTableInstances,
    tableInstancesByViewport: summary.tableInstancesByViewport,
    layoutSummary: summary.layoutSummary,
    mismatchRoutes: summary.mismatchRoutes,
    externalAttempts: summary.externalAttempts,
    pageErrors: summary.pageErrors,
    localHttpErrors: summary.localHttpErrors,
    localRequestFailures: summary.localRequestFailures,
    screenshots: results.filter((item) => item.tableScreenshot || item.screenshotError).map((item) => ({ route: item.route, viewport: item.viewport, screenshot: item.tableScreenshot || null, error: item.screenshotError || null })),
    evidence: EVIDENCE_JSON,
  }, null, 2));
} finally {
  if (browser) await browser.close().catch(() => {});
  if (server.listening) await new Promise((resolve) => server.close(resolve));
}
