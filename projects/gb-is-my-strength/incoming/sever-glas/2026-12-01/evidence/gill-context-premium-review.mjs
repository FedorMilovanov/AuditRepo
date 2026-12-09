import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const PRODUCT = process.env.PRODUCT_ROOT || '/tmp/gb-is-my-strength';
const DIST = path.join(PRODUCT, 'dist');
const BROWSER_ROOT = process.env.ARENA_BROWSER_ROOT || '/tmp/arena-browser';
const OUT_DIR = process.env.EVIDENCE_DIR || process.cwd();
const OUTPUT = process.env.EVIDENCE_JSON || path.join(OUT_DIR, 'gill-context-premium-review.json');
const PRODUCT_SHA = process.env.PRODUCT_SHA || null;
const ROUTE = '/articles/dzhon-gill-istoricheskiy-kontekst/';
const VIEWPORTS = [
  { id: '320x568', width: 320, height: 568, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { id: '360x640', width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { id: '390x844', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { id: '430x844', width: 430, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { id: '768x900', width: 768, height: 900, isMobile: false, hasTouch: true, deviceScaleFactor: 2 },
  { id: '820x900', width: 820, height: 900, isMobile: false, hasTouch: true, deviceScaleFactor: 2 },
  { id: '1024x900', width: 1024, height: 900, isMobile: false, hasTouch: true, deviceScaleFactor: 2 },
  { id: '1440x900', width: 1440, height: 900, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
];
const normalize = (value) => String(value || '').normalize('NFC').replace(/\s+/g, ' ').trim();
const MIME = new Map([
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
  try { if (fs.statSync(target).isDirectory()) target = path.join(target, 'index.html'); }
  catch { if (!path.extname(target)) target = path.join(target, 'index.html'); }
  return target;
}
const server = http.createServer((req, res) => {
  const target = resolveDistPath(req.url || '/');
  if (!target) return res.writeHead(400).end('bad path');
  let stat;
  try { stat = fs.statSync(target); } catch { return res.writeHead(404).end('not found'); }
  if (!stat.isFile()) return res.writeHead(404).end('not found');
  res.writeHead(200, {
    'content-type': MIME.get(path.extname(target).toLowerCase()) || 'application/octet-stream',
    'content-length': stat.size,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  fs.createReadStream(target).pipe(res);
});
const requireBrowser = createRequire(path.join(BROWSER_ROOT, 'package.json'));
const { chromium } = requireBrowser('playwright');
const browserPackage = JSON.parse(fs.readFileSync(path.join(BROWSER_ROOT, 'node_modules/@sparticuz/chromium/package.json'), 'utf8'));
const playwrightPackage = JSON.parse(fs.readFileSync(path.join(BROWSER_ROOT, 'node_modules/playwright/package.json'), 'utf8'));
const chromiumModule = await import(pathToFileURL(path.join(BROWSER_ROOT, 'node_modules/@sparticuz/chromium/build/index.js')).href);
let browser;
const externalAttempts = new Map();
const rawPageErrors = [];
const rawLocalFailures = [];
const rawLocalHttpErrors = [];
const viewportResults = [];
let noJsResult = null;
let printResult = null;

function tableContentSnapshot(tables) {
  return tables.map((table) => [...table.rows].map((row) => ({
    group: row.parentElement?.tagName.toLowerCase() || null,
    cells: [...row.cells].map((cell) => ({
      tag: cell.tagName.toLowerCase(),
      text: normalize(cell.textContent),
      scope: cell.getAttribute('scope'),
      headers: cell.getAttribute('headers'),
      dataLabel: cell.getAttribute('data-label'),
      links: [...cell.querySelectorAll('a[href]')].map((link) => ({ text: normalize(link.textContent), href: link.getAttribute('href') })),
    })),
  })));
}

try {
  if (PRODUCT_SHA) {
    const buildWitness = process.env.PRODUCT_BUILD_WITNESS || '';
    if (buildWitness && !fs.existsSync(buildWitness)) throw new Error(`Missing Product build witness: ${buildWitness}`);
  }
  const executablePath = await chromiumModule.default.executablePath();
  if (process.platform === 'linux') {
    const runtimePath = await chromiumModule.inflate(path.join(BROWSER_ROOT, 'node_modules/@sparticuz/chromium/bin/al2023.tar.br'));
    chromiumModule.setupLambdaEnvironment(path.join(runtimePath, 'lib'));
  }
  browser = await chromium.launch({ executablePath, headless: true });
  const browserVersion = browser.version();
  if (!browserVersion.startsWith(`${browserPackage.version.split('.')[0]}.`)) throw new Error(`Unexpected browser ${browserVersion}`);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  fs.mkdirSync(path.join(OUT_DIR, 'screenshots', 'gill-whole-page'), { recursive: true });
  const screenshotDir = path.join(OUT_DIR, 'screenshots', 'gill-whole-page');
  const baseline390ByTheme = {};

  for (const theme of ['light', 'dark']) {
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: viewport.isMobile,
        hasTouch: viewport.hasTouch,
        deviceScaleFactor: viewport.deviceScaleFactor,
        reducedMotion: 'reduce',
        serviceWorkers: 'block',
        colorScheme: theme,
      });
      await context.addInitScript((preferenceTheme) => {
        try { localStorage.setItem('gb:reader-preferences:v1', JSON.stringify({
          version: 1, theme: preferenceTheme, fontScale: 1, fontFamily: 'lora',
          lineHeight: 'normal', measure: 'normal', textMode: 'rich', motion: 'reduced',
        })); } catch {}
      }, theme);
      await context.route('**/*', async (route) => {
        let requestOrigin;
        try { requestOrigin = new URL(route.request().url()).origin; } catch { await route.abort(); return; }
        if (requestOrigin !== origin) {
          const hostname = new URL(route.request().url()).hostname;
          externalAttempts.set(hostname, (externalAttempts.get(hostname) || 0) + 1);
          await route.abort();
          return;
        }
        await route.continue();
      });
      const page = await context.newPage();
      const renderStartedAt = Date.now();
      const localErrorStart = rawLocalHttpErrors.length;
      const failureStart = rawLocalFailures.length;
      const pageErrorStart = rawPageErrors.length;
      page.on('pageerror', (error) => rawPageErrors.push({ theme, viewport: viewport.id, message: String(error.message || error).slice(0, 500) }));
      page.on('response', (response) => {
        if (response.url().startsWith(origin) && response.status() >= 400) rawLocalHttpErrors.push({ theme, viewport: viewport.id, url: response.url(), status: response.status() });
      });
      page.on('requestfailed', (request) => {
        if (request.url().startsWith(origin)) rawLocalFailures.push({ theme, viewport: viewport.id, url: request.url(), failure: request.failure()?.errorText || 'unknown' });
      });
      const response = await page.goto(`${origin}${ROUTE}?reader-pilot=0`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(350);
      await page.waitForFunction((expectedTheme) => document.documentElement.getAttribute('data-reader-theme') === expectedTheme, theme, { timeout: 10000 }).catch(() => {});
      await page.evaluate(() => document.fonts?.ready?.then(() => true).catch(() => false));
      const facts = await page.evaluate(() => {
        const normalize = (value) => String(value || '').normalize('NFC').replace(/\s+/g, ' ').trim();
        const text = (node) => normalize(node?.textContent || '');
        const visibleText = (node) => normalize(node?.innerText || node?.textContent || '');
        const rect = (node) => {
          const r = node.getBoundingClientRect();
          return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), width: +r.width.toFixed(1), height: +r.height.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1) };
        };
        const root = document.scrollingElement || document.documentElement;
        const main = document.querySelector('#main-content') || document.querySelector('main');
        const article = document.querySelector('[data-gill-v16] .article-body, .article-body') || main;
        const headings = [...(main?.querySelectorAll('h1,h2,h3,h4,h5,h6') || [])].map((node) => ({ level: Number(node.tagName.slice(1)), text: visibleText(node), id: node.id || null }));
        const tables = [...(main?.querySelectorAll('table') || [])].map((table) => ({
          caption: text(table.caption),
          ariaLabel: table.getAttribute('aria-label'),
          headerRow: [...(table.tHead?.rows[0]?.cells || [])].map((cell) => text(cell)),
          rows: [...table.rows].map((row) => ({ group: row.parentElement?.tagName.toLowerCase() || null, cells: [...row.cells].map((cell) => ({
            tag: cell.tagName.toLowerCase(), text: text(cell), scope: cell.getAttribute('scope'), headers: cell.getAttribute('headers'), dataLabel: cell.getAttribute('data-label'),
            links: [...cell.querySelectorAll('a[href]')].map((link) => ({ text: visibleText(link), href: link.getAttribute('href') })),
          })) })),
          display: getComputedStyle(table).display,
          headDisplay: getComputedStyle(table.tHead || table).display,
          bodyDisplay: getComputedStyle(table.tBodies[0] || table).display,
          rowDisplay: getComputedStyle(table.rows[1] || table).display,
          rect: rect(table),
          clientWidth: table.clientWidth,
          scrollWidth: table.scrollWidth,
          fontSize: getComputedStyle(table.querySelector('tbody td, tbody th') || table).fontSize,
        }));
        const images = [...(main?.querySelectorAll('img') || [])].map((img) => ({
          alt: img.getAttribute('alt'), altPresent: img.hasAttribute('alt'),
          complete: img.complete, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight,
          loading: img.loading, rect: rect(img),
        }));
        const visibleContent = [...(main?.querySelectorAll('h2,h3,figure,.summary-card,.context-bridge,.table-scroll,table,blockquote') || [])]
          .filter((node) => getComputedStyle(node).display !== 'none' && getComputedStyle(node).visibility !== 'hidden')
          .map((node) => ({ tag: node.tagName.toLowerCase(), classList: [...node.classList].slice(0, 6), text: visibleText(node).slice(0, 240), rect: rect(node) }));
        const geometricXOutsideViewport = [...(main?.querySelectorAll('*') || [])].map((node) => ({ node, box: node.getBoundingClientRect(), style: getComputedStyle(node) }))
          .filter(({ node, box, style }) => style.display !== 'none' && style.visibility !== 'hidden' && box.width > 0 && (box.left < -1 || box.right > innerWidth + 1))
          .slice(0, 40).map(({ node, box, style }) => {
            const clipAncestors = [];
            for (let parent = node.parentElement; parent && parent !== document.documentElement; parent = parent.parentElement) {
              const parentStyle = getComputedStyle(parent);
              if (parentStyle.clipPath !== 'none' || parentStyle.clip !== 'auto') {
                const parentBox = parent.getBoundingClientRect();
                clipAncestors.push({
                  tag: parent.tagName.toLowerCase(), id: parent.id || null,
                  classList: [...parent.classList].slice(0, 6),
                  clipPath: parentStyle.clipPath, clip: parentStyle.clip,
                  width: +parentBox.width.toFixed(1), height: +parentBox.height.toFixed(1),
                });
              }
              if (parent === main) break;
            }
            const clippedScreenReaderHeader = clipAncestors.some((ancestor) => ancestor.tag === 'thead' && ancestor.clipPath === 'inset(50%)' && ancestor.width <= 1.5 && ancestor.height <= 1.5);
            return {
              tag: node.tagName.toLowerCase(), id: node.id || null,
              classList: [...node.classList].slice(0, 6),
              text: text(node).slice(0, 120),
              left: +box.left.toFixed(1), right: +box.right.toFixed(1), width: +box.width.toFixed(1),
              position: style.position, overflowX: style.overflowX,
              clippedScreenReaderHeader, clipAncestors,
            };
          });
        const visuallyClippedXOutsideViewport = geometricXOutsideViewport.filter((item) => item.clippedScreenReaderHeader);
        const visibleXOutsideViewport = geometricXOutsideViewport.filter((item) => !item.clippedScreenReaderHeader);
        const allIds = [...document.querySelectorAll('[id]')].map((node) => node.id);
        const duplicateIds = allIds.filter((id, index) => allIds.indexOf(id) !== index).filter((id, index, list) => list.indexOf(id) === index);
        const unresolvedLocalFragments = [...(main?.querySelectorAll('a[href^="#"]') || [])].map((a) => a.getAttribute('href')).filter((href) => href && href.length > 1 && !document.getElementById(decodeURIComponent(href.slice(1))));
        return {
          title: document.title,
          theme: document.documentElement.getAttribute('data-reader-theme'),
          darkClass: document.documentElement.classList.contains('dark'),
          readyState: document.readyState,
          viewport: { width: innerWidth, height: innerHeight, devicePixelRatio },
          document: { scrollWidth: root.scrollWidth, clientWidth: root.clientWidth, scrollHeight: root.scrollHeight, bodyScrollWidth: document.body.scrollWidth, bodyScrollHeight: document.body.scrollHeight, horizontalOverflow: root.scrollWidth > root.clientWidth + 1 },
          main: main ? { rect: rect(main), textChars: text(main).length, visibleTextChars: visibleText(main).length, mainCount: document.querySelectorAll('main').length } : null,
          article: article ? { rect: rect(article), textChars: text(article).length, fontSize: getComputedStyle(article).fontSize, lineHeight: getComputedStyle(article).lineHeight } : null,
          headings,
          sectionCount: main?.querySelectorAll('section').length || 0,
          tables,
          images,
          imageSummary: { count: images.length, missingAlt: images.filter((img) => !img.altPresent || !img.alt?.trim()).length, failedLocal: images.filter((img) => img.complete && img.naturalWidth === 0).length },
          citations: { count: main?.querySelectorAll('[data-journal-citation]').length || 0, links: [...(main?.querySelectorAll('[data-journal-citation]') || [])].slice(0, 40).map((link) => ({ text: visibleText(link), href: link.getAttribute('href') })) },
          links: { total: main?.querySelectorAll('a[href]').length || 0, unresolvedLocalFragments: unresolvedLocalFragments.slice(0, 30) },
          buttons: { total: main?.querySelectorAll('button').length || 0, ariaNameMissing: [...(main?.querySelectorAll('button') || [])].filter((button) => !text(button) && !button.getAttribute('aria-label') && !button.getAttribute('aria-labelledby')).length },
          duplicateIds: duplicateIds.slice(0, 30),
          contentBlocks: visibleContent,
          geometricXOutsideViewport,
          visuallyClippedXOutsideViewport,
          visibleXOutsideViewport,
          rootFontScale: getComputedStyle(document.documentElement).getPropertyValue('--gb-reader-font-scale').trim(),
          preferenceApi: Boolean(window.GBReaderPreferences?.set),
          printPaginationApi: Boolean(window.GBPrintPagination),
        };
      });
      const topPath = path.join(screenshotDir, `gill-context-${theme}-${viewport.id}-first-fold.png`);
      await page.screenshot({ path: topPath, animations: 'disabled', timeout: 20000 });
      let fullPageScreenshot = null;
      if (['390x844', '1440x900'].includes(viewport.id)) {
        fullPageScreenshot = path.join(screenshotDir, `gill-context-${theme}-${viewport.id}-whole-page.png`);
        await page.screenshot({ path: fullPageScreenshot, fullPage: true, animations: 'disabled', timeout: 60000 });
      }
      let fontScaleTest = null;
      if (theme === 'light' && ['320x568', '390x844', '1440x900'].includes(viewport.id)) {
        const before = await page.evaluate(() => {
          const article = document.querySelector('article.article-body');
          const prose = article?.querySelector('p.reveal');
          const summary = article?.querySelector('.summary-card__text');
          const heading = article?.querySelector('h2');
          const cell = article?.querySelector('table tbody td, table tbody th');
          const tableFontSamples = [...(article?.querySelectorAll('table') || [])].map((table, index) => {
            const fontSizes = (nodes) => [...new Set(nodes.map((node) => getComputedStyle(node).fontSize))].sort();
            return {
              index,
              caption: table.caption?.textContent.trim() || null,
              headerFontSizes: fontSizes([...table.querySelectorAll('thead th')]),
              bodyCellFontSizes: fontSizes([...table.querySelectorAll('tbody th, tbody td')]),
              bodyCellCount: table.querySelectorAll('tbody th, tbody td').length,
              bodyRowCount: table.tBodies[0]?.rows.length || 0,
            };
          });
          const root = document.scrollingElement || document.documentElement;
          return {
            apiAvailable: Boolean(window.GBReaderPreferences?.set),
            preferenceScale: window.GBReaderPreferences?.get?.().fontScale ?? null,
            cssScale: getComputedStyle(document.documentElement).getPropertyValue('--gb-reader-font-scale').trim(),
            inlineArticleFontSize: article?.style.fontSize || null,
            articleFont: article ? getComputedStyle(article).fontSize : null,
            revealParagraphFont: prose ? getComputedStyle(prose).fontSize : null,
            revealParagraphLineHeight: prose ? getComputedStyle(prose).lineHeight : null,
            articleLineHeight: article ? getComputedStyle(article).lineHeight : null,
            headingFont: heading ? getComputedStyle(heading).fontSize : null,
            summaryTextFont: summary ? getComputedStyle(summary).fontSize : null,
            tableCellFont: cell ? getComputedStyle(cell).fontSize : null,
            tableFontSamples,
            tableCount: article?.querySelectorAll('table').length || 0,
            documentWidth: root.scrollWidth,
            documentClientWidth: root.clientWidth,
            documentHeight: root.scrollHeight,
          };
        });
        const settingsOpener = page.locator('[data-gill-settings-open]:visible').first();
        const settingsOpenerCount = await settingsOpener.count();
        let settingsOpened = false;
        let fontUpClicks = 0;
        if (settingsOpenerCount) {
          await settingsOpener.click({ timeout: 5000 });
          await page.locator('#gillSettingsOverlay').waitFor({ state: 'visible', timeout: 5000 });
          settingsOpened = await page.locator('#gillSettingsOverlay').getAttribute('aria-hidden') === 'false';
          const fontUp = page.locator('#gillSettingsOverlay [data-fc-action="font-up"]');
          for (let index = 0; index < 5; index++) {
            await fontUp.click({ timeout: 5000 });
            fontUpClicks++;
            await page.waitForTimeout(80);
          }
        }
        let settingsClosed = false;
        if (settingsOpened) {
          await page.locator('#gillSettingsOverlay [data-overlay-close]').last().click({ timeout: 5000 });
          await page.waitForFunction(() => document.getElementById('gillSettingsOverlay')?.getAttribute('aria-hidden') === 'true', null, { timeout: 5000 });
          settingsClosed = await page.locator('#gillSettingsOverlay').getAttribute('aria-hidden') === 'true';
          await page.waitForTimeout(100);
        }
        const after = await page.evaluate(() => {
          const article = document.querySelector('article.article-body');
          const prose = article?.querySelector('p.reveal');
          const summary = article?.querySelector('.summary-card__text');
          const heading = article?.querySelector('h2');
          const cell = article?.querySelector('table tbody td, table tbody th');
          const tableFontSamples = [...(article?.querySelectorAll('table') || [])].map((table, index) => {
            const fontSizes = (nodes) => [...new Set(nodes.map((node) => getComputedStyle(node).fontSize))].sort();
            return {
              index,
              caption: table.caption?.textContent.trim() || null,
              headerFontSizes: fontSizes([...table.querySelectorAll('thead th')]),
              bodyCellFontSizes: fontSizes([...table.querySelectorAll('tbody th, tbody td')]),
              bodyCellCount: table.querySelectorAll('tbody th, tbody td').length,
              bodyRowCount: table.tBodies[0]?.rows.length || 0,
            };
          });
          const root = document.scrollingElement || document.documentElement;
          return {
            preferenceScale: window.GBReaderPreferences?.get?.().fontScale ?? null,
            cssScale: getComputedStyle(document.documentElement).getPropertyValue('--gb-reader-font-scale').trim(),
            inlineArticleFontSize: article?.style.fontSize || null,
            articleFont: article ? getComputedStyle(article).fontSize : null,
            revealParagraphFont: prose ? getComputedStyle(prose).fontSize : null,
            revealParagraphLineHeight: prose ? getComputedStyle(prose).lineHeight : null,
            articleLineHeight: article ? getComputedStyle(article).lineHeight : null,
            headingFont: heading ? getComputedStyle(heading).fontSize : null,
            summaryTextFont: summary ? getComputedStyle(summary).fontSize : null,
            tableCellFont: cell ? getComputedStyle(cell).fontSize : null,
            tableFontSamples,
            tableCount: article?.querySelectorAll('table').length || 0,
            documentWidth: root.scrollWidth,
            documentClientWidth: root.clientWidth,
            documentHorizontalOverflow: root.scrollWidth > root.clientWidth + 1,
            documentHeight: root.scrollHeight,
          };
        });
        fontScaleTest = {
          control: 'visible settings opener + five A+ button activations',
          requested: 1.25,
          accepted: after.preferenceScale,
          settingsOpenerCount,
          settingsOpened,
          settingsClosed,
          fontUpClicks,
          before,
          after,
        };
        if (viewport.id === '390x844') {
          const fontPath = path.join(screenshotDir, 'gill-context-light-390x844-font-125.png');
          await page.screenshot({ path: fontPath, animations: 'disabled', timeout: 20000 });
          fontScaleTest.screenshot = fontPath;
        }
      }
      viewportResults.push({
        route: ROUTE,
        theme,
        viewport,
        responseStatus: response?.status() ?? null,
        elapsedMs: facts.document.scrollHeight ? Date.now() - renderStartedAt : null,
        facts,
        fontScaleTest,
        topScreenshot: topPath,
        fullPageScreenshot,
        pageErrorCount: rawPageErrors.length - pageErrorStart,
        localHttpErrorCount: rawLocalHttpErrors.length - localErrorStart,
        localFailureCount: rawLocalFailures.length - failureStart,
      });
      if (viewport.id === '390x844') baseline390ByTheme[theme] = facts;
      await context.close();
    }
  }

  // No-JavaScript semantic check: the authored HTML remains the complete source.
  {
    const viewport = VIEWPORTS.find((item) => item.id === '390x844');
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, javaScriptEnabled: false, serviceWorkers: 'block', colorScheme: 'light' });
    await context.route('**/*', async (route) => {
      let requestOrigin;
      try { requestOrigin = new URL(route.request().url()).origin; } catch { await route.abort(); return; }
      if (requestOrigin !== origin) { const host = new URL(route.request().url()).hostname; externalAttempts.set(host, (externalAttempts.get(host) || 0) + 1); await route.abort(); return; }
      await route.continue();
    });
    const page = await context.newPage();
    const response = await page.goto(`${origin}${ROUTE}?reader-pilot=0`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(250);
    noJsResult = await page.evaluate(() => {
      const norm = (value) => String(value || '').normalize('NFC').replace(/\s+/g, ' ').trim();
      const main = document.querySelector('#main-content') || document.querySelector('main');
      const tables = [...(main?.querySelectorAll('table') || [])].map((table) => [...table.rows].map((row) => ({ group: row.parentElement?.tagName.toLowerCase() || null, cells: [...row.cells].map((cell) => ({ tag: cell.tagName.toLowerCase(), text: norm(cell.textContent), scope: cell.getAttribute('scope'), headers: cell.getAttribute('headers'), dataLabel: cell.getAttribute('data-label') })) })));
      const root = document.scrollingElement || document.documentElement;
      return {
        readyState: document.readyState,
        title: document.title,
        h1: norm(document.querySelector('h1')?.textContent),
        mainVisible: Boolean(main?.getClientRects().length),
        mainTextChars: norm(main?.textContent).length,
        h2Count: main?.querySelectorAll('h2').length || 0,
        tables,
        tableCount: tables.length,
        rowsPerTable: tables.map((rows) => rows.filter((row) => row.group === 'tbody').length),
        summaryCardBodyVisible: [...(main?.querySelectorAll('.summary-card__body') || [])].map((node) => getComputedStyle(node).display !== 'none' && getComputedStyle(node).visibility !== 'hidden'),
        rootHorizontalOverflow: root.scrollWidth > root.clientWidth + 1,
        jsPreferenceApiPresent: Boolean(window.GBReaderPreferences),
      };
    });
    noJsResult.responseStatus = response?.status() ?? null;
    const light390 = baseline390ByTheme.light;
    noJsResult.tableBodiesMatchJs = JSON.stringify(noJsResult.tables.map((rows) => rows.filter((row) => row.group === 'tbody').map((row) => row.cells.map((cell) => cell.text)))) === JSON.stringify(light390.tables.map((table) => table.rows.filter((row) => row.group === 'tbody').map((row) => row.cells.map((cell) => cell.text))));
    noJsResult.expectedTableCount = 7;
    await context.close();
  }

  // Print/PDF check at a paper-width viewport with the print media styles enabled.
  {
    const context = await browser.newContext({ viewport: { width: 794, height: 1123 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block', colorScheme: 'light' });
    await context.addInitScript(() => { try { localStorage.setItem('gb:reader-preferences:v1', JSON.stringify({ version: 1, theme: 'light', fontScale: 1, fontFamily: 'lora', lineHeight: 'normal', measure: 'normal', textMode: 'rich', motion: 'reduced' })); } catch {} });
    await context.route('**/*', async (route) => {
      let requestOrigin;
      try { requestOrigin = new URL(route.request().url()).origin; } catch { await route.abort(); return; }
      if (requestOrigin !== origin) { const host = new URL(route.request().url()).hostname; externalAttempts.set(host, (externalAttempts.get(host) || 0) + 1); await route.abort(); return; }
      await route.continue();
    });
    const page = await context.newPage();
    const response = await page.goto(`${origin}${ROUTE}?reader-pilot=0`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(300);
    await page.emulateMedia({ media: 'print' });
    await page.waitForTimeout(150);
    const printDom = await page.evaluate(() => {
      const norm = (value) => String(value || '').normalize('NFC').replace(/\s+/g, ' ').trim();
      const main = document.querySelector('#main-content') || document.querySelector('main');
      const root = document.scrollingElement || document.documentElement;
      const tables = [...(main?.querySelectorAll('table') || [])].map((table) => ({
        caption: norm(table.caption?.textContent),
        headerCells: [...(table.tHead?.querySelectorAll('th') || [])].map((cell) => norm(cell.textContent)),
        bodyRows: [...table.tBodies].flatMap((body) => [...body.rows].map((row) => [...row.cells].map((cell) => norm(cell.textContent)))),
        display: getComputedStyle(table).display,
        theadDisplay: getComputedStyle(table.tHead || table).display,
        tbodyDisplay: getComputedStyle(table.tBodies[0] || table).display,
        firstBodyRowDisplay: getComputedStyle(table.tBodies[0]?.rows[0] || table).display,
        firstCellDisplay: getComputedStyle(table.tBodies[0]?.rows[0]?.cells[0] || table).display,
        width: +table.getBoundingClientRect().width.toFixed(1),
        scrollWidth: table.scrollWidth,
        clientWidth: table.clientWidth,
        textChars: norm(table.textContent).length,
      }));
      return {
        viewport: { width: innerWidth, height: innerHeight },
        mainVisible: Boolean(main?.getClientRects().length),
        mainTextChars: norm(main?.textContent).length,
        rootHorizontalOverflow: root.scrollWidth > root.clientWidth + 1,
        h2Count: main?.querySelectorAll('h2').length || 0,
        tables,
        images: [...(main?.querySelectorAll('img') || [])].map((img) => ({ alt: img.getAttribute('alt'), display: getComputedStyle(img).display, naturalWidth: img.naturalWidth })),
      };
    });
    const pdfPath = path.join(OUT_DIR, 'gill-context-print-a4.pdf');
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
    const extractedTextPath = path.join(OUT_DIR, 'gill-context-print-a4.txt');
    let pdfInfo = null;
    let extractedText = '';
    let pdfTextExtractor = null;
    try {
      pdfInfo = execFileSync('pdfinfo', [pdfPath], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      extractedText = execFileSync('pdftotext', ['-layout', pdfPath, '-'], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
      pdfTextExtractor = 'poppler';
    } catch (popplerError) {
      try {
        const pypdfScript = [
          'import json, sys',
          'from pypdf import PdfReader',
          'reader = PdfReader(sys.argv[1])',
          'pages = reader.pages',
          'text = chr(10).join((page.extract_text() or "") for page in pages)',
          'sizes = [[float(page.mediabox.width), float(page.mediabox.height)] for page in pages]',
          'info = {"extractor": "pypdf", "pages": len(pages), "pageSizesPt": sizes, "metadata": str(reader.metadata) if reader.metadata else None}',
          'print(json.dumps({"info": info, "text": text}, ensure_ascii=False))',
        ].join('\n');
        const parsed = JSON.parse(execFileSync('python3', ['-c', pypdfScript, pdfPath], { encoding: 'utf8', maxBuffer: 40 * 1024 * 1024 }));
        pdfInfo = parsed.info;
        extractedText = parsed.text;
        pdfTextExtractor = 'pypdf';
      } catch (pypdfError) {
        pdfInfo = {
          error: 'PDF metadata/text extraction unavailable',
          popplerError: String(popplerError.message || popplerError).slice(0, 300),
          pypdfError: String(pypdfError.message || pypdfError).slice(0, 300),
        };
      }
    }
    if (pdfTextExtractor) fs.writeFileSync(extractedTextPath, extractedText, 'utf8');
    const compactText = (value) => normalize(value).toLocaleLowerCase('ru-RU').replace(/\s+/g, '');
    const compactPdfText = compactText(extractedText);
    const pdfChecks = printDom.tables.flatMap((table, tableIndex) => [
      ...table.headerCells.map((text) => ({ tableIndex, kind: 'header', text, found: compactPdfText.includes(compactText(text)) })),
      ...table.bodyRows.flatMap((row, rowIndex) => row.map((text) => ({ tableIndex, rowIndex, kind: 'body-cell', text, found: compactPdfText.includes(compactText(text)) }))),
    ]).filter((check) => check.text);
    printResult = {
      responseStatus: response?.status() ?? null,
      pdf: pdfPath,
      pdfSizeBytes: fs.statSync(pdfPath).size,
      pdfInfo,
      extractedText: extractedTextPath,
      extractedTextChars: extractedText.length,
      printDom,
      pdfCellTextChecks: {
        extractor: pdfTextExtractor,
        status: pdfTextExtractor ? 'checked' : 'unavailable',
        normalization: 'NFC text with case folded and whitespace removed to tolerate uppercase styling, letter spacing and line breaks',
        checks: pdfChecks.length,
        missing: pdfTextExtractor ? pdfChecks.filter((item) => !item.found) : [],
        missingCount: pdfTextExtractor ? pdfChecks.filter((item) => !item.found).length : null,
        allFound: pdfTextExtractor ? pdfChecks.every((item) => item.found) : null,
      },
    };
    await context.close();
  }

  const summary = {
    auditedAt: new Date().toISOString(),
    productHead: PRODUCT_SHA,
    route: ROUTE,
    browser: { playwright: playwrightPackage.version, chromiumPackage: browserPackage.version, chromium: browserVersion },
    mode: '?reader-pilot=0; local production-like dist; external origins blocked; reduced motion; no physical-device validation',
    viewportIds: VIEWPORTS.map((viewport) => viewport.id),
    viewportThemeCases: viewportResults.length,
    viewportResults,
    noJavaScript: noJsResult,
    printPdf: printResult,
    externalAttempts: Object.fromEntries([...externalAttempts.entries()].sort()),
    pageErrors: rawPageErrors,
    localHttpErrors: rawLocalHttpErrors,
    localRequestFailures: rawLocalFailures,
    constraints: [
      'Whole-page review is browser rendering evidence on the local dist, not live production visual sign-off.',
      'Font preference was exercised through five visible A+ clicks at the supported maximum 1.25; the settings overlay is closed before post-scale layout/overflow and all-table font samples are recorded. Browser zoom, OS text enlargement, screen-reader output, and physical-device behavior are not simulated.',
      'The page screenshot includes the visible local floating reader chrome; section text, images, anchors and tables are separately measured.',
      'Print/PDF is Chromium PDF emulation; no physical printer, alternate PDF engine, or actual device printing was exercised.',
      'A successful PDF text extraction checks content presence, not page-by-page clipping or visual typography by itself.',
    ],
  };
  fs.writeFileSync(OUTPUT, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ auditedAt: summary.auditedAt, productHead: summary.productHead, route: summary.route, browser: summary.browser, viewportThemeCases: summary.viewportThemeCases, viewportSummary: viewportResults.map((item) => ({ theme: item.theme, viewport: item.viewport.id, status: item.responseStatus, title: item.facts.title, h1: item.facts.headings.find((heading) => heading.level === 1)?.text, headings: item.facts.headings.length, tables: item.facts.tables.length, images: item.facts.imageSummary, rootOverflow: item.facts.document.horizontalOverflow, outsideViewportCount: item.facts.visibleXOutsideViewport.length, geometricOutsideViewportCount: item.facts.geometricXOutsideViewport.length, screenReaderClippedOutsideViewportCount: item.facts.visuallyClippedXOutsideViewport.length, fontScale: item.fontScaleTest ? { articleBefore: item.fontScaleTest.before.articleFont, articleAfter: item.fontScaleTest.after.articleFont, proseBefore: item.fontScaleTest.before.revealParagraphFont, proseAfter: item.fontScaleTest.after.revealParagraphFont, summaryBefore: item.fontScaleTest.before.summaryTextFont, summaryAfter: item.fontScaleTest.after.summaryTextFont, tableCellBefore: item.fontScaleTest.before.tableCellFont, tableCellAfter: item.fontScaleTest.after.tableCellFont, accepted: item.fontScaleTest.accepted, settingsClosed: item.fontScaleTest.settingsClosed, tableCellFontSetsBefore: item.fontScaleTest.before.tableFontSamples.map((table) => table.bodyCellFontSizes), tableCellFontSetsAfter: item.fontScaleTest.after.tableFontSamples.map((table) => table.bodyCellFontSizes), rootOverflow: item.fontScaleTest.after.documentHorizontalOverflow, documentHeightAfter: item.fontScaleTest.after.documentHeight } : null, topScreenshot: item.topScreenshot, fullPageScreenshot: item.fullPageScreenshot })), noJavaScript: { status: noJsResult.responseStatus, h1: noJsResult.h1, tableCount: noJsResult.tableCount, rowsPerTable: noJsResult.rowsPerTable, tableBodiesMatchJs: noJsResult.tableBodiesMatchJs, mainVisible: noJsResult.mainVisible, mainTextChars: noJsResult.mainTextChars, summaryCardBodyVisible: noJsResult.summaryCardBodyVisible, rootOverflow: noJsResult.rootHorizontalOverflow }, printPdf: { status: printResult.responseStatus, path: printResult.pdf, bytes: printResult.pdfSizeBytes, tables: printResult.printDom.tables.length, displayStates: printResult.printDom.tables.map((table) => [table.display, table.theadDisplay, table.tbodyDisplay, table.firstBodyRowDisplay]), extractedTextChars: printResult.extractedTextChars, cellChecks: { extractor: printResult.pdfCellTextChecks.extractor, status: printResult.pdfCellTextChecks.status, checks: printResult.pdfCellTextChecks.checks, missingCount: printResult.pdfCellTextChecks.missingCount, allFound: printResult.pdfCellTextChecks.allFound } }, externalAttempts: summary.externalAttempts, pageErrors: summary.pageErrors.length, localHttpErrors: summary.localHttpErrors.length, localRequestFailures: summary.localRequestFailures.length, evidence: OUTPUT }, null, 2));
} finally {
  if (browser) await browser.close().catch(() => {});
  if (server.listening) await new Promise((resolve) => server.close(resolve));
}
