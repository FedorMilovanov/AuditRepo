import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const PRODUCT = process.env.PRODUCT_ROOT || '/tmp/gb-is-my-strength';
const PRODUCT_SHA = process.env.PRODUCT_SHA || 'b3b054c3126a1f15f3a4107764127584c44932c0';
const BROWSER_ROOT = process.env.ARENA_BROWSER_ROOT || '/tmp/arena-browser';
const AXE_ROOT = process.env.AXE_ROOT || '/tmp/arena-a11y';
const EVIDENCE_DIR = process.env.EVIDENCE_DIR || process.cwd();
const INPUT = path.join(EVIDENCE_DIR, 'table-source-output-check.json');
const OUTPUT = path.join(EVIDENCE_DIR, 'table-accessibility-axe-audit.json');
const AXE_FILE = path.join(AXE_ROOT, 'node_modules/axe-core/axe.min.js');
const AXE_PACKAGE = JSON.parse(fs.readFileSync(path.join(AXE_ROOT, 'node_modules/axe-core/package.json'), 'utf8'));
const TABLE_REPORT = JSON.parse(fs.readFileSync(INPUT, 'utf8'));
if (TABLE_REPORT.productHead !== PRODUCT_SHA) throw new Error(`Table report SHA ${TABLE_REPORT.productHead} != ${PRODUCT_SHA}`);
if (!fs.existsSync(AXE_FILE)) throw new Error(`axe-core script not found: ${AXE_FILE}`);

const routes = [...new Map(TABLE_REPORT.tables.map((table) => [table.route, table])).keys()]
  .map((route) => ({ route, expectedTables: TABLE_REPORT.tables.filter((table) => table.route === route).length }));
if (routes.length !== 17 || TABLE_REPORT.renderedTableInstances !== 39) throw new Error('Expected the anchored 17-route/39-table census');
const CHECKPOINTS = [
  { id: '390x844-light', width: 390, height: 844, theme: 'light', isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { id: '390x844-dark', width: 390, height: 844, theme: 'dark', isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { id: '1440x900-light', width: 1440, height: 900, theme: 'light', isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
  { id: '1440x900-dark', width: 1440, height: 900, theme: 'dark', isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
];
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const MIME = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'], ['.css', 'text/css; charset=utf-8'],
  ['.svg', 'image/svg+xml'], ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.webp', 'image/webp'],
  ['.woff2', 'font/woff2'], ['.woff', 'font/woff'], ['.ttf', 'font/ttf'],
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
const cases = [];
let browser;

try {
  const executablePath = await chromiumModule.default.executablePath();
  if (process.platform === 'linux') {
    const runtimePath = await chromiumModule.inflate(path.join(BROWSER_ROOT, 'node_modules/@sparticuz/chromium/bin/al2023.tar.br'));
    chromiumModule.setupLambdaEnvironment(path.join(runtimePath, 'lib'));
  }
  browser = await chromium.launch({ executablePath, headless: true });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const origin = `http://127.0.0.1:${server.address().port}`;

  for (const checkpoint of CHECKPOINTS) {
    const context = await browser.newContext({
      viewport: { width: checkpoint.width, height: checkpoint.height },
      isMobile: checkpoint.isMobile,
      hasTouch: checkpoint.hasTouch,
      deviceScaleFactor: checkpoint.deviceScaleFactor,
      colorScheme: checkpoint.theme,
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    await context.addInitScript((themePreference) => {
      try {
        localStorage.setItem('gb:reader-preferences:v1', JSON.stringify({
          version: 1, theme: themePreference, fontScale: 1, fontFamily: 'lora',
          lineHeight: 'normal', measure: 'normal', textMode: 'rich', motion: 'reduced',
        }));
      } catch {}
    }, checkpoint.theme);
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
    page.setDefaultTimeout(30000);
    let activeRoute = null;
    page.on('pageerror', (error) => pageErrors.push({ checkpoint: checkpoint.id, route: activeRoute, message: String(error.message || error).slice(0, 400) }));
    page.on('response', (response) => {
      if (response.url().startsWith(origin) && response.status() >= 400) localHttpErrors.push({ checkpoint: checkpoint.id, route: activeRoute, url: response.url(), status: response.status() });
    });
    page.on('requestfailed', (request) => {
      if (request.url().startsWith(origin)) localRequestFailures.push({ checkpoint: checkpoint.id, route: activeRoute, url: request.url(), failure: request.failure()?.errorText || 'unknown' });
    });
    for (const entry of routes) {
      activeRoute = entry.route;
      const caseStarted = Date.now();
      const pageErrorStart = pageErrors.length;
      const httpErrorStart = localHttpErrors.length;
      const failureStart = localRequestFailures.length;
      let response = null;
      let navigationError = null;
      let audit = null;
      try {
        response = await page.goto(`${origin}${entry.route}?reader-pilot=0`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForFunction((expected) => document.querySelectorAll('main table').length >= expected || document.querySelectorAll('table').length >= expected, entry.expectedTables, { timeout: 20000 });
        await page.waitForTimeout(180);
        await page.addScriptTag({ path: AXE_FILE });
        audit = await page.evaluate(async (axeTags) => {
          const main = document.querySelector('#main-content') || document.querySelector('main') || document.body;
          const allTables = [...main.querySelectorAll('table')];
          const getTableIndexes = (targets) => [...new Set(targets.flatMap((selector) => {
            try {
              return [...document.querySelectorAll(selector)].flatMap((node) => {
                const indexes = [];
                const nearestTable = node.matches('table') ? node : node.closest('table');
                if (nearestTable) indexes.push(allTables.indexOf(nearestTable));
                // Axe can target an overflow wrapper rather than the contained
                // table. Keep that relationship visible in table-focused review.
                for (const childTable of node.querySelectorAll('table')) indexes.push(allTables.indexOf(childTable));
                return indexes;
              });
            } catch { return []; }
          }).filter((index) => index >= 0))].sort((a, b) => a - b);
          const result = await window.axe.run(main, { runOnly: { type: 'tag', values: axeTags } });
          const tableRelated = (rule) => {
            const nodes = rule.nodes.filter((node) => getTableIndexes(node.target).length).map((node) => ({
              target: node.target,
              tableIndexes: getTableIndexes(node.target),
              summary: String(node.failureSummary || '').slice(0, 1000),
            }));
            return nodes.length ? { id: rule.id, impact: rule.impact, help: rule.help, nodes } : null;
          };
          return {
            title: document.title,
            theme: document.documentElement.getAttribute('data-reader-theme'),
            darkClass: document.documentElement.classList.contains('dark'),
            tableCount: allTables.length,
            mainTableCount: main.querySelectorAll('table').length,
            rootHorizontalOverflow: (document.scrollingElement || document.documentElement).scrollWidth > document.documentElement.clientWidth + 1,
            passes: result.passes.length,
            inapplicable: result.inapplicable.length,
            violationCount: result.violations.length,
            incompleteCount: result.incomplete.length,
            pageViolations: result.violations.map((rule) => ({ id: rule.id, impact: rule.impact, nodeCount: rule.nodes.length })),
            tableRelatedViolations: result.violations.map(tableRelated).filter(Boolean),
            tableRelatedIncomplete: result.incomplete.map(tableRelated).filter(Boolean),
          };
        }, AXE_TAGS);
      } catch (error) {
        navigationError = String(error.message || error).slice(0, 700);
      }
      cases.push({
        checkpoint: checkpoint.id,
        viewport: { width: checkpoint.width, height: checkpoint.height },
        theme: checkpoint.theme,
        route: entry.route,
        expectedTables: entry.expectedTables,
        responseStatus: response?.status() ?? null,
        elapsedMs: Date.now() - caseStarted,
        navigationError,
        audit,
        pageErrorCount: pageErrors.length - pageErrorStart,
        localHttpErrorCount: localHttpErrors.length - httpErrorStart,
        localFailureCount: localRequestFailures.length - failureStart,
      });
    }
    await context.close();
  }

  const tableFindings = cases.flatMap((item) => [
    ...(item.audit?.tableRelatedViolations || []).flatMap((rule) => rule.nodes.map((node) => ({
      checkpoint: item.checkpoint, route: item.route, rule: rule.id, impact: rule.impact,
      tableIndexes: node.tableIndexes, target: node.target, summary: node.summary,
    }))),
    ...(item.audit?.tableRelatedIncomplete || []).flatMap((rule) => rule.nodes.map((node) => ({
      checkpoint: item.checkpoint, route: item.route, rule: rule.id, impact: rule.impact,
      tableIndexes: node.tableIndexes, target: node.target, summary: node.summary, status: 'incomplete/manual-review-needed',
    }))),
  ]);
  const uniqueTableIssues = new Map();
  for (const issue of tableFindings) {
    const key = `${issue.route}#${issue.tableIndexes.join(',')}|${issue.rule}|${issue.target.join(',')}`;
    const current = uniqueTableIssues.get(key) || { route: issue.route, tableIndexes: issue.tableIndexes, rule: issue.rule, impact: issue.impact, targets: new Set(), checkpoints: new Set(), status: issue.status || 'violation' };
    current.targets.add(issue.target.join(', '));
    current.checkpoints.add(issue.checkpoint);
    uniqueTableIssues.set(key, current);
  }
  const summary = {
    routeCount: routes.length,
    sourceTableInstances: TABLE_REPORT.renderedTableInstances,
    checkpoints: CHECKPOINTS.map((entry) => entry.id),
    cases: cases.length,
    completedCases: cases.filter((item) => item.audit && item.responseStatus === 200 && !item.navigationError).length,
    casesWithTableViolations: cases.filter((item) => item.audit?.tableRelatedViolations?.length).length,
    casesWithTableReviewItems: cases.filter((item) => item.audit?.tableRelatedIncomplete?.length).length,
    uniqueTableFindingKeys: uniqueTableIssues.size,
    tableFindingNodesAcrossCases: tableFindings.length,
    tableViolationNodesByRule: Object.fromEntries([...new Set(tableFindings.filter((item) => item.status !== 'incomplete/manual-review-needed').map((item) => item.rule))].sort().map((rule) => [rule, tableFindings.filter((item) => item.rule === rule && item.status !== 'incomplete/manual-review-needed').length])),
    tableReviewNodesByRule: Object.fromEntries([...new Set(tableFindings.filter((item) => item.status === 'incomplete/manual-review-needed').map((item) => item.rule))].sort().map((rule) => [rule, tableFindings.filter((item) => item.rule === rule && item.status === 'incomplete/manual-review-needed').length])),
    pageRuleViolationOccurrences: cases.reduce((sum, item) => sum + (item.audit?.violationCount || 0), 0),
    pageRuleIncompleteOccurrences: cases.reduce((sum, item) => sum + (item.audit?.incompleteCount || 0), 0),
    pageErrors: pageErrors.length,
    localHttpErrors: localHttpErrors.length,
    localRequestFailures: localRequestFailures.length,
  };
  const report = {
    auditedAt: new Date().toISOString(),
    productHead: PRODUCT_SHA,
    productDist: DIST,
    sourceTableReport: path.basename(INPUT),
    axeCore: AXE_PACKAGE.version,
    browser: { playwright: playwrightPackage.version, chromiumPackage: chromiumPackage.version, chromium: browser.version() },
    method: 'axe-core WCAG 2.0/2.1/2.2 A/AA and best-practice rules run on each route main at mobile and desktop widths in light and dark. Table-related violation/incomplete nodes are filtered by whether the target resolves inside a main table or on a wrapper containing one. Local dist only; external requests blocked; JavaScript enabled.',
    ruleTags: AXE_TAGS,
    routes,
    checkpoints: CHECKPOINTS,
    summary,
    tableFindings,
    uniqueTableFindings: [...uniqueTableIssues.values()].map((item) => ({ ...item, targets: [...item.targets], checkpoints: [...item.checkpoints] })),
    cases,
    externalAttempts: Object.fromEntries([...externalAttempts.entries()].sort()),
    pageErrors,
    localHttpErrors,
    localRequestFailures,
    limits: [
      'axe-core is an automated rules engine, not a screen-reader or keyboard usability test; incomplete results require human review.',
      'Missing explicit caption/ARIA naming and missing explicit scope are retained as census review leads; absence alone is not reported here as a WCAG violation.',
      'This run uses the local production-like dist at the pinned Product SHA, not the live site, another browser engine, or a physical device.',
      'Axe findings outside tables are summarized per page but intentionally not enumerated as W61 table findings.',
    ],
  };
  fs.writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify({ auditedAt: report.auditedAt, productHead: report.productHead, axeCore: report.axeCore, browser: report.browser, summary, structuralTableFindings: report.uniqueTableFindings.filter((item) => item.rule !== 'color-contrast').map((item) => ({ route: item.route, tables: item.tableIndexes, rule: item.rule, impact: item.impact, checkpoints: item.checkpoints, status: item.status, targets: item.targets })), output: OUTPUT }, null, 2));
} finally {
  if (browser) await browser.close().catch(() => {});
  if (server.listening) await new Promise((resolve) => server.close(resolve));
}
