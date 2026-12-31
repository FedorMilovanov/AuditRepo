import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const PRODUCT = process.env.PRODUCT_ROOT || '/tmp/gb-is-my-strength';
const PRODUCT_SHA = process.env.PRODUCT_SHA || 'b3b054c3126a1f15f3a4107764127584c44932c0';
const BROWSER_ROOT = process.env.ARENA_BROWSER_ROOT || '/tmp/arena-browser';
const EVIDENCE_DIR = process.env.EVIDENCE_DIR || process.cwd();
const AXE_REPORT = JSON.parse(fs.readFileSync(path.join(EVIDENCE_DIR, 'table-accessibility-axe-audit.json'), 'utf8'));
const CENSUS = JSON.parse(fs.readFileSync(path.join(EVIDENCE_DIR, 'table-layout-census.json'), 'utf8'));
const OUTPUT = path.join(EVIDENCE_DIR, 'table-accessibility-manual-probe.json');
if (AXE_REPORT.productHead !== PRODUCT_SHA || CENSUS.productHead !== PRODUCT_SHA) throw new Error('Axe/census report Product SHA does not match the pinned build');
const targets = AXE_REPORT.tableFindings.filter((item) => item.checkpoint === '390x844-light' && item.rule === 'scrollable-region-focusable');
const axeTargets = [...new Map(targets.map((item) => [`${item.route}|${item.tableIndexes.join(',')}|${item.target.join(',')}`, item])).values()];
if (axeTargets.length !== 12) throw new Error(`Expected 12 unique axe mobile keyboard-scroll targets, got ${axeTargets.length}`);
const axeTableKeys = new Set(axeTargets.map((item) => `${item.route}|${item.tableIndexes[0]}`));
const censusOnlyTargets = CENSUS.results.filter((item) => item.viewport === '390x844').flatMap((item) => item.tables
  .filter((table) => table.scrollAncestor?.horizontalOverflow && table.scrollAncestor.tabIndexValue < 0 && !axeTableKeys.has(`${item.route}|${table.index}`))
  .map((table) => ({ route: item.route, tableIndexes: [table.index], target: [], source: 'census-only ancestor overflow; not an axe target' })));
if (censusOnlyTargets.length !== 2) throw new Error(`Expected two additional unscoped 390px ancestor scroll regions, got ${censusOnlyTargets.length}`);
const uniqueTargets = [...axeTargets, ...censusOnlyTargets];
const lotRoute = '/articles/lot-i-sodom/';
const routes = [...new Set([...uniqueTargets.map((item) => item.route), lotRoute])];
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
const chromiumModule = await import(pathToFileURL(path.join(BROWSER_ROOT, 'node_modules/@sparticuz/chromium/build/index.js')).href);
const externalAttempts = new Map();
const pageErrors = [];
const localHttpErrors = [];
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
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, colorScheme: 'light', reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.addInitScript(() => {
    try { localStorage.setItem('gb:reader-preferences:v1', JSON.stringify({ version: 1, theme: 'light', fontScale: 1, fontFamily: 'lora', lineHeight: 'normal', measure: 'normal', textMode: 'rich', motion: 'reduced' })); } catch {}
  });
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
  page.on('pageerror', (error) => pageErrors.push({ route: page.url(), message: String(error.message || error).slice(0, 400) }));
  page.on('response', (response) => { if (response.url().startsWith(origin) && response.status() >= 400) localHttpErrors.push({ route: page.url(), url: response.url(), status: response.status() }); });
  const focusProbes = [];
  let lotAxTree = null;

  for (const route of routes) {
    const response = await page.goto(`${origin}${route}?reader-pilot=0`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(300);
    if (route === lotRoute) {
      const cdp = await context.newCDPSession(page);
      const { nodes } = await cdp.send('Accessibility.getFullAXTree');
      const nodeMap = new Map(nodes.map((node) => [node.nodeId, node]));
      const tableNodes = nodes.filter((node) => node.role?.value === 'table');
      const walk = (node, acc = []) => {
        acc.push(node);
        for (const childId of node.childIds || []) {
          const child = nodeMap.get(childId);
          if (child) walk(child, acc);
        }
        return acc;
      };
      const axTables = tableNodes.map((table, tableIndex) => {
        const subtree = walk(table, []);
        const cellNodes = subtree.filter((node) => ['cell', 'rowheader', 'columnheader'].includes(node.role?.value));
        return {
          tableIndex,
          accessibleName: table.name?.value || null,
          columnHeaderRoleCount: subtree.filter((node) => node.role?.value === 'columnheader').length,
          rowHeaderRoleCount: subtree.filter((node) => node.role?.value === 'rowheader').length,
          cellRoleCount: subtree.filter((node) => node.role?.value === 'cell').length,
          cells: cellNodes.slice(0, 12).map((node) => ({ role: node.role?.value, name: node.name?.value || '' })),
          ignoredHeaderNodes: subtree.filter((node) => node.role?.value === 'none' && node.name?.value).map((node) => node.name.value),
        };
      });
      const domTables = await page.evaluate(() => [...document.querySelectorAll('#main-content table, main table')].filter((table, index, all) => all.indexOf(table) === index).map((table, tableIndex) => ({
        tableIndex,
        ariaLabel: table.getAttribute('aria-label'),
        captionText: table.caption?.innerText.trim() || null,
        headerDisplay: getComputedStyle(table.tHead || table.querySelector('thead')).display,
        headers: [...table.querySelectorAll('thead th')].map((th) => ({ text: (th.innerText || '').trim(), scope: th.getAttribute('scope'), display: getComputedStyle(th).display })),
        cells: [...table.querySelectorAll('tbody td')].map((cell) => ({ text: (cell.innerText || '').trim().slice(0, 80), dataLabel: cell.getAttribute('data-label'), generatedLabel: getComputedStyle(cell, '::before').content })).slice(0, 12),
      })));
      lotAxTree = { route, responseStatus: response?.status() ?? null, viewport: { width: 390, height: 844 }, domTables, accessibilityTreeTables: axTables, note: 'Chromium AX-tree observation only; generated ::before label text appears in cell accessible names, while the display:none thead contributes no columnheader roles. Does not substitute for screen-reader/AT testing.' };
      await cdp.detach();
      continue;
    }

    const routeTargets = uniqueTargets.filter((item) => item.route === route);
    const prepared = await page.evaluate((entries) => {
      let probeIndex = 0;
      const main = document.querySelector('#main-content') || document.querySelector('main') || document.body;
      const mainTables = [...main.querySelectorAll('table')];
      return entries.map((entry) => {
        const tableIndex = entry.tableIndexes[0];
        const table = mainTables[tableIndex];
        if (!table) return null;
        let node = null;
        for (const selector of entry.target) {
          try {
            node = [...document.querySelectorAll(selector)].find((candidate) => candidate === table || candidate.contains(table) || candidate.closest('table') === table) || null;
          } catch {}
          if (node) break;
        }
        if (!node) {
          let current = table;
          while (current) {
            const currentStyle = getComputedStyle(current);
            if (['auto', 'scroll'].includes(currentStyle.overflowX) && current.scrollWidth > current.clientWidth + 1) { node = current; break; }
            current = current.parentElement;
          }
        }
        if (!node) return null;
        const probeId = `w61-scroll-probe-${probeIndex++}`;
        const focusableDescendants = [...node.querySelectorAll('a[href],button,input,select,textarea,iframe,[tabindex]:not([tabindex="-1"]),[contenteditable="true"]')]
          .filter((child) => { const childStyle = getComputedStyle(child); return childStyle.display !== 'none' && childStyle.visibility !== 'hidden' && !child.disabled; }).length;
        const style = getComputedStyle(node);
        const originalScroll = { left: node.scrollLeft, top: node.scrollTop };
        node.scrollLeft = 0;
        node.scrollTop = 0;
        const sentinel = document.createElement('button');
        sentinel.type = 'button';
        sentinel.id = probeId;
        sentinel.tabIndex = 0;
        sentinel.setAttribute('aria-label', 'Temporary audit focus sentinel');
        sentinel.style.cssText = 'position:fixed;inset-block-start:0;inset-inline-start:0;width:1px;height:1px;opacity:0;z-index:-1;pointer-events:none;padding:0;border:0';
        node.setAttribute('data-w61-scroll-probe-target', probeId);
        node.parentNode.insertBefore(sentinel, node);
        return {
          probeId,
          route: entry.route,
          tableIndexes: entry.tableIndexes,
          source: entry.source || 'axe-target',
          axeTarget: entry.target.join(' '),
          element: { tag: node.tagName.toLowerCase(), classes: [...node.classList], role: node.getAttribute('role'), tabIndexAttribute: node.getAttribute('tabindex'), tabIndexValue: node.tabIndex, ariaLabel: node.getAttribute('aria-label'), overflowX: style.overflowX, clientWidth: node.clientWidth, scrollWidth: node.scrollWidth, horizontalOverflow: node.scrollWidth > node.clientWidth + 1, rect: { x: Math.round(node.getBoundingClientRect().x * 10) / 10, width: Math.round(node.getBoundingClientRect().width * 10) / 10 } },
          focusableDescendantCount: focusableDescendants,
          originalScroll,
          responseStatus: entry.responseStatus,
        };
      }).filter(Boolean);
    }, routeTargets.map((item) => ({ ...item, responseStatus: response?.status() ?? null })));
    for (const entry of prepared) {
      await page.locator(`#${entry.probeId}`).focus();
      await page.keyboard.press('Tab');
      await page.waitForTimeout(80);
      const afterTab = await page.evaluate((probeId) => {
        const node = document.querySelector(`[data-w61-scroll-probe-target="${probeId}"]`);
        const active = document.activeElement;
        return { tabReachedTarget: active === node, activeTag: active?.tagName?.toLowerCase() || null, activeId: active?.id || null, scrollLeft: node?.scrollLeft ?? null, scrollTop: node?.scrollTop ?? null };
      }, entry.probeId);
      if (afterTab.tabReachedTarget) {
        for (let press = 0; press < 3; press++) {
          await page.keyboard.press('ArrowRight');
          await page.waitForTimeout(80);
        }
      }
      const afterArrow = await page.evaluate((probeId) => {
        const node = document.querySelector(`[data-w61-scroll-probe-target="${probeId}"]`);
        const active = document.activeElement;
        return { arrowKeptTargetFocused: active === node, scrollLeft: node?.scrollLeft ?? null, scrollTop: node?.scrollTop ?? null };
      }, entry.probeId);
      await page.evaluate(({ probeId, originalScroll }) => {
        const node = document.querySelector(`[data-w61-scroll-probe-target="${probeId}"]`);
        const sentinel = document.getElementById(probeId);
        if (node) { node.scrollLeft = originalScroll.left; node.scrollTop = originalScroll.top; node.removeAttribute('data-w61-scroll-probe-target'); }
        sentinel?.remove();
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      }, { probeId: entry.probeId, originalScroll: entry.originalScroll });
      focusProbes.push({ ...entry, tabNavigation: afterTab, arrowRightResult: { ...afterArrow, horizontalScrollDelta: afterArrow.scrollLeft !== null && afterTab.scrollLeft !== null ? afterArrow.scrollLeft - afterTab.scrollLeft : null } });
    }
  }

  if (focusProbes.length !== uniqueTargets.length) throw new Error(`Resolved ${focusProbes.length}/${uniqueTargets.length} scroll targets for keyboard probe`);
  const report = {
    auditedAt: new Date().toISOString(),
    productHead: PRODUCT_SHA,
    productDist: DIST,
    axeReport: path.basename(path.join(EVIDENCE_DIR, 'table-accessibility-axe-audit.json')),
    censusReport: path.basename(path.join(EVIDENCE_DIR, 'table-layout-census.json')),
    browser: { chromiumPackage: chromiumPackage.version, chromium: browser.version() },
    viewport: { width: 390, height: 844, theme: 'light' },
    keyboardMethod: 'For each axe target, insert a temporary 1px transparent sentinel immediately before the target, focus the sentinel, send a real Playwright Tab, then three ArrowRight key presses with 80ms waits; record target focus and horizontal scroll delta, restore scroll offsets, remove sentinel and marker.',
    summary: {
      uniqueAxeTargets: axeTargets.length,
      additionalCensusOnlyTargets: censusOnlyTargets.length,
      totalScrollTargetsProbed: focusProbes.length,
      directTables: focusProbes.filter((item) => item.element.tag === 'table').length,
      scrollWrappers: focusProbes.filter((item) => item.element.tag !== 'table').length,
      targetsWithNoTabIndexAttribute: focusProbes.filter((item) => item.element.tabIndexAttribute === null).length,
      targetsWithFocusableDescendants: focusProbes.filter((item) => item.focusableDescendantCount > 0).length,
      targetsReachedBySequentialTab: focusProbes.filter((item) => item.tabNavigation.tabReachedTarget).length,
      targetsHorizontallyScrolledByArrowRight: focusProbes.filter((item) => item.arrowRightResult.horizontalScrollDelta > 0).length,
      totalArrowRightScrollPixels: focusProbes.reduce((sum, item) => sum + Math.max(0, item.arrowRightResult.horizontalScrollDelta || 0), 0),
      mobileLotTables: lotAxTree?.domTables.length || 0,
      lotTablesWithColumnHeaderRoles: lotAxTree?.accessibilityTreeTables.filter((table) => table.columnHeaderRoleCount > 0).length || 0,
    },
    scrollFocusProbes: focusProbes,
    lotMobileAccessibilityTree: lotAxTree,
    externalAttempts: Object.fromEntries([...externalAttempts.entries()].sort()),
    pageErrors,
    localHttpErrors,
    limits: [
      'The sequential Tab check isolates each target by inserting a temporary sentinel immediately before it; it does not test every preceding/following focus stop in the full page.',
      'This is Chromium 153 behavior only. The axe rule still flags the targets because scrollable-region keyboard focus behavior differs by browser; Safari/macOS/iOS must be tested separately before closing the finding.',
      'Chromium accessibility-tree output is not a screen-reader transcript and does not test VoiceOver, NVDA, JAWS, TalkBack, or a physical device.',
      'Only local production-like dist at the pinned SHA is tested; live deployment verification remains open.',
    ],
  };
  fs.writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify({ auditedAt: report.auditedAt, summary: report.summary, scrollFocusProbes: focusProbes.map((item) => ({ route: item.route, tableIndexes: item.tableIndexes, source: item.source, target: item.axeTarget, tag: item.element.tag, tabIndex: item.element.tabIndexAttribute, overflowX: item.element.overflowX, overflow: item.element.scrollWidth - item.element.clientWidth, tabbed: item.tabNavigation.tabReachedTarget, arrowRightScrollDelta: item.arrowRightResult.horizontalScrollDelta, focusableDescendants: item.focusableDescendantCount })), lotAX: lotAxTree?.accessibilityTreeTables.map((table) => ({ tableIndex: table.tableIndex, accessibleName: table.accessibleName, columnHeaderRoleCount: table.columnHeaderRoleCount, sampleCells: table.cells.slice(0, 4) })), output: OUTPUT }, null, 2));
} finally {
  if (browser) await browser.close().catch(() => {});
  if (server.listening) await new Promise((resolve) => server.close(resolve));
}
