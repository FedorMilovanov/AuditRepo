import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const PRODUCT = process.env.PRODUCT_ROOT || '/tmp/gb-is-my-strength';
const PRODUCT_SHA = process.env.PRODUCT_SHA || 'b3b054c3126a1f15f3a4107764127584c44932c0';
const EVIDENCE_DIR = process.env.EVIDENCE_DIR || process.cwd();
const AUTOMATED_REPORT = path.join(EVIDENCE_DIR, 'table-source-output-check.json');
const OUTPUT = path.join(EVIDENCE_DIR, 'table-source-output-manual-check.json');
const BROWSER_ROOT = process.env.ARENA_BROWSER_ROOT || '/tmp/arena-browser';
const productRequire = createRequire(path.join(PRODUCT, 'package.json'));
const parse5 = productRequire('parse5');
const normalize = (value) => String(value || '').normalize('NFC').replace(/\s+/g, ' ').trim();
const eq = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const auto = JSON.parse(fs.readFileSync(AUTOMATED_REPORT, 'utf8'));
if (auto.productHead !== PRODUCT_SHA) throw new Error(`Automated report SHA ${auto.productHead} != ${PRODUCT_SHA}`);

function parseMarkdownRow(line) {
  const cells = [];
  let cell = '';
  let code = false;
  let escaped = false;
  for (const char of line.trim()) {
    if (escaped) { cell += char; escaped = false; continue; }
    if (char === '\\') { cell += char; escaped = true; continue; }
    if (char === '`') { code = !code; cell += char; continue; }
    if (char === '|' && !code) { cells.push(cell); cell = ''; continue; }
    cell += char;
  }
  cells.push(cell);
  if (cells[0]?.trim() === '') cells.shift();
  if (cells.at(-1)?.trim() === '') cells.pop();
  return cells.map((value) => normalize(value.replace(/`/g, '')));
}
function parseMarkdownTables(filename) {
  const lines = fs.readFileSync(filename, 'utf8').split(/\r?\n/);
  const tables = [];
  for (let index = 0; index < lines.length - 1; index++) {
    if (!/^\s*\|.*\|\s*$/.test(lines[index])) continue;
    const headers = parseMarkdownRow(lines[index]);
    const separator = parseMarkdownRow(lines[index + 1]);
    if (!separator.length || separator.some((cell) => !/^:?-{3,}:?$/.test(cell))) continue;
    const rows = [];
    let cursor = index + 2;
    while (cursor < lines.length && /^\s*\|.*\|\s*$/.test(lines[cursor])) {
      rows.push(parseMarkdownRow(lines[cursor]));
      cursor++;
    }
    tables.push({ startLine: index + 1, endLine: cursor, headers, rows });
    index = cursor - 1;
  }
  return tables;
}
function renderedRows(table) {
  return (table?.renderedBodyRows || []).map((row) => row.cells.map((cell) => normalize(cell.text)));
}
function renderedTags(table) {
  return (table?.renderedBodyRows || []).map((row) => row.cells.map((cell) => cell.tag));
}
function tableFromAuto(route, index) {
  const table = auto.tables.find((entry) => entry.route === route && entry.tableIndex === index);
  if (!table) throw new Error(`Missing automated table ${route} #${index}`);
  return table;
}

const checks = [];
const mdxTargets = [
  {
    route: '/hard-texts/kniga-enoha-kotoroy-ne-bylo-kak-raznye-proizvedeniya-stali-korpusom/',
    source: 'src/content/articles/kniga-enoha-kotoroy-ne-bylo-kak-raznye-proizvedeniya-stali-korpusom.mdx',
  },
  {
    route: '/hard-texts/mozhno-li-doveryat-1-enohu-kanonicheskiy-audit/',
    source: 'src/content/articles/mozhno-li-doveryat-1-enohu-kanonicheskiy-audit.mdx',
  },
];
for (const target of mdxTargets) {
  const sourcePath = path.join(PRODUCT, target.source);
  const sourceTables = parseMarkdownTables(sourcePath);
  const outputTables = auto.tables.filter((entry) => entry.route === target.route).sort((a, b) => a.tableIndex - b.tableIndex);
  if (sourceTables.length !== outputTables.length) throw new Error(`${target.route}: source Markdown tables ${sourceTables.length} != rendered tables ${outputTables.length}`);
  for (const [index, source] of sourceTables.entries()) {
    const output = outputTables[index];
    const actualRows = renderedRows(output);
    const actualTags = renderedTags(output);
    const expectedTags = source.rows.map((row) => row.map(() => 'td'));
    const headerMatch = eq(source.headers, output.tableTypeHints.headerTexts.map(normalize));
    const bodyMatch = eq(source.rows, actualRows);
    const cellTagsMatch = eq(expectedTags, actualTags);
    checks.push({
      route: target.route,
      tableIndex: output.tableIndex,
      sourceStatusBeforeManualCheck: output.sourceStatus,
      verification: 'source-aware-mdx-pipe-table',
      source: target.source,
      sourceLines: { start: source.startLine, end: source.endLine },
      headers: { source: source.headers, rendered: output.tableTypeHints.headerTexts, match: headerMatch },
      sourceRows: source.rows,
      renderedRows: actualRows,
      bodyRowsChecked: source.rows.length,
      bodyMatch,
      bodyCellTagShapeMatch: cellTagsMatch,
      rowCountMatch: source.rows.length === actualRows.length,
      pass: headerMatch && bodyMatch && cellTagsMatch,
    });
  }
}

const g3Route = '/journal/dossiers/g3/';
const annualTable = tableFromAuto(g3Route, 0);
const annualDataPath = 'src/components/journal/g3-visual/adopted-visual-data.json';
const annualComponentPath = 'src/components/journal/g3-visual/G3AnnualFinance.astro';
const annualData = JSON.parse(fs.readFileSync(path.join(PRODUCT, annualDataPath), 'utf8')).finance;
const annualComponent = fs.readFileSync(path.join(PRODUCT, annualComponentPath), 'utf8');
const labelBlock = annualComponent.match(/const labels\s*=\s*\[([^\]]+)\]/)?.[1];
if (!labelBlock) throw new Error('Could not read annual-finance table labels');
const annualHeaders = [...labelBlock.matchAll(/'([^']+)'/g)].map((match) => normalize(match[1]));
const formatRussianLocale = (value) => new Intl.NumberFormat('ru-RU').format(value).replace('-', '−');
const annualSourceRows = annualData.rows.map((row) => [
  String(row.fy), formatRussianLocale(row.revenue), formatRussianLocale(row.expenses),
  formatRussianLocale(row.result), formatRussianLocale(row.netAssets),
].map(normalize));
const annualActualRows = renderedRows(annualTable);
const annualTagsMatch = eq(annualData.rows.map(() => ['th', 'td', 'td', 'td', 'td']), renderedTags(annualTable));
const annualHeaderMatch = eq(annualHeaders, annualTable.tableTypeHints.headerTexts.map(normalize));
const annualRowsMatch = eq(annualSourceRows, annualActualRows);
checks.push({
  route: g3Route,
  tableIndex: 0,
  sourceStatusBeforeManualCheck: annualTable.sourceStatus,
  verification: 'adopted-g3-finance-data-to-rendered-table',
  source: annualComponentPath,
  sourceData: annualDataPath,
  publicationClaim: annualData.claimId,
  researchMerge: annualData.researchMerge,
  sourceIds: annualData.sourceIds,
  headers: { source: annualHeaders, rendered: annualTable.tableTypeHints.headerTexts, match: annualHeaderMatch },
  sourceRows: annualSourceRows,
  renderedRows: annualActualRows,
  bodyRowsChecked: annualSourceRows.length,
  bodyMatch: annualRowsMatch,
  bodyCellTagShapeMatch: annualTagsMatch,
  rowCountMatch: annualSourceRows.length === annualActualRows.length,
  pass: annualHeaderMatch && annualRowsMatch && annualTagsMatch,
});

const waterfallComponentPath = 'src/components/journal/g3-graphics/G3ExpenseWaterfall.astro';
const dossierPath = 'src/components/journal/G3Dossier.astro';
const modelPath = path.join(PRODUCT, 'src/components/journal/g3-graphics/finance-model.mjs');
const dossier = fs.readFileSync(path.join(PRODUCT, dossierPath), 'utf8');
const deltasBlock = dossier.match(/const financeDeltas\s*=\s*\[([\s\S]*?)\];/)?.[1];
if (!deltasBlock) throw new Error('Could not read G3 financeDeltas caller values');
const deltas = [...deltasBlock.matchAll(/\{\s*label:\s*'([^']+)'\s*,\s*value:\s*(\d+)\s*\}/g)].map((match) => ({ label: match[1], value: Number(match[2]) }));
const getDelta = (label) => deltas.find((entry) => entry.label === label)?.value;
const inputs = {
  total: getDelta('Общее увеличение расходов'),
  conferences: getDelta('Конференции и встречи'),
  advertising: getDelta('Реклама'),
};
if (Object.values(inputs).some((value) => !Number.isSafeInteger(value))) throw new Error('G3 waterfall caller inputs were not fully resolved');
const { financeModel } = await import(pathToFileURL(modelPath).href);
const waterfallModel = financeModel(inputs);
const waterfallTable = tableFromAuto(g3Route, 1);
const waterfallSourceRows = waterfallModel.rows.map((row, index) => [
  `${row.label}${index < 3 ? `${row.percent} от чистого изменения` : ''}`,
  row.display,
].map(normalize));
const waterfallActualRows = renderedRows(waterfallTable);
const waterfallHeaders = ['Статья расходов', 'Изменение, USD'];
const waterfallHeaderMatch = eq(waterfallHeaders, waterfallTable.tableTypeHints.headerTexts.map(normalize));
const waterfallRowsMatch = eq(waterfallSourceRows, waterfallActualRows);
const waterfallTagsMatch = eq(waterfallModel.rows.map(() => ['th', 'td']), renderedTags(waterfallTable));
checks.push({
  route: g3Route,
  tableIndex: 1,
  sourceStatusBeforeManualCheck: waterfallTable.sourceStatus,
  verification: 'dynamic-g3-finance-caller-model-to-rendered-table',
  source: [dossierPath, waterfallComponentPath, 'src/components/journal/g3-graphics/finance-model.mjs'],
  publicationClaim: 'G3-PUB-002',
  callerInputs: inputs,
  calculatedResidual: waterfallModel.residual,
  headers: { source: waterfallHeaders, rendered: waterfallTable.tableTypeHints.headerTexts, match: waterfallHeaderMatch },
  sourceRows: waterfallSourceRows,
  renderedRows: waterfallActualRows,
  bodyRowsChecked: waterfallSourceRows.length,
  bodyMatch: waterfallRowsMatch,
  bodyCellTagShapeMatch: waterfallTagsMatch,
  rowCountMatch: waterfallSourceRows.length === waterfallActualRows.length,
  pass: waterfallHeaderMatch && waterfallRowsMatch && waterfallTagsMatch,
});

function parseObservationRows(filename) {
  const source = fs.readFileSync(filename, 'utf8');
  const block = source.match(/rows\s*=\s*\{\s*\[([\s\S]*?)\]\s*\}/)?.[1];
  if (!block) throw new Error(`Could not read observation rows from ${filename}`);
  const rowPattern = /\{\s*observation:\s*'((?:\\.|[^'\\])*)'\s*,\s*possibleExplanation:\s*'((?:\\.|[^'\\])*)'\s*,\s*competingExplanation:\s*'((?:\\.|[^'\\])*)'\s*,\s*confidence:\s*'((?:\\.|[^'\\])*)'\s*\}/g;
  return [...block.matchAll(rowPattern)].map((match) => match.slice(1).map((value) => value.replace(/\\'/g, "'").replace(/\\\\/g, '\\')));
}
const observationCallerPaths = [
  'src/components/nagornaya/chast-1/NagornayaChast1MainShell.astro',
  'src/components/nagornaya/chast-1/NagornayaChast1SectionII.astro',
];
const callerObservations = observationCallerPaths.map((source) => ({ source, rows: parseObservationRows(path.join(PRODUCT, source)) }));
if (callerObservations.some((caller) => caller.rows.length !== 4)) throw new Error('Nagornaya observation caller row count changed');
const observationRows = callerObservations[0].rows;
const observationCallerMatch = callerObservations.every((caller) => eq(caller.rows, observationRows));
const observationRoute = '/nagornaya/chast-1/';
const observationTable = tableFromAuto(observationRoute, 1);
const observationActualRows = renderedRows(observationTable);
const observationSourceRows = observationRows.map((row) => row.map(normalize));
const observationHeaders = ['Наблюдение', 'Возможное объяснение', 'Конкурирующее объяснение', 'Уверенность'];
const observationHeaderMatch = eq(observationHeaders, observationTable.tableTypeHints.headerTexts.map(normalize));
const observationRowsMatch = eq(observationSourceRows, observationActualRows);
const observationTagsMatch = eq(observationRows.map(() => ['td', 'td', 'td', 'td']), renderedTags(observationTable));
checks.push({
  route: observationRoute,
  tableIndex: 1,
  sourceStatusBeforeManualCheck: observationTable.sourceStatus,
  verification: 'dynamic-nagornaya-caller-props-to-rendered-observation-table',
  source: [...observationCallerPaths, 'src/components/nagornaya/_shared/NagornayaObservationComparison.astro'],
  headers: { source: observationHeaders, rendered: observationTable.tableTypeHints.headerTexts, match: observationHeaderMatch },
  sourceRows: observationSourceRows,
  renderedRows: observationActualRows,
  bodyRowsChecked: observationSourceRows.length,
  callerDataMatch: observationCallerMatch,
  bodyMatch: observationRowsMatch,
  bodyCellTagShapeMatch: observationTagsMatch,
  rowCountMatch: observationSourceRows.length === observationActualRows.length,
  pass: observationHeaderMatch && observationCallerMatch && observationRowsMatch && observationTagsMatch,
});

function parseComparisonSource(filename) {
  const text = fs.readFileSync(filename, 'utf8');
  const rowPattern = /\{\s*aspect:\s*'((?:\\.|[^'\\])*)'\s*,\s*rs:\s*'((?:\\.|[^'\\])*)'\s*,\s*msc:\s*'((?:\\.|[^'\\])*)'\s*\}/g;
  return [...text.matchAll(rowPattern)].map((match) => match.slice(1).map((value) => value.replace(/\\'/g, "'").replace(/\\\\/g, '\\')));
}
const appSourcePath = '_build-tools/konfessii-baptizm/reconciled-app/src/components/Comparison.tsx';
const appSourceRows = parseComparisonSource(path.join(PRODUCT, appSourcePath)).map((row) => row.map(normalize));
if (appSourceRows.length !== 5) throw new Error(`Russian Baptism Comparison.tsx rows: ${appSourceRows.length} != 5`);

const MIME = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'], ['.svg', 'image/svg+xml'], ['.png', 'image/png'],
  ['.webp', 'image/webp'], ['.woff2', 'font/woff2'], ['.json', 'application/json'],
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
const requireBrowser = createRequire(path.join(BROWSER_ROOT, 'package.json'));
const { chromium } = requireBrowser('playwright');
const browserPackage = JSON.parse(fs.readFileSync(path.join(BROWSER_ROOT, 'node_modules/@sparticuz/chromium/package.json'), 'utf8'));
const chromiumModule = await import(pathToFileURL(path.join(BROWSER_ROOT, 'node_modules/@sparticuz/chromium/build/index.js')).href);
let browser;
const externalAttempts = [];
const pageErrors = [];
let appResult;
try {
  const executablePath = await chromiumModule.default.executablePath();
  if (process.platform === 'linux') {
    const runtimePath = await chromiumModule.inflate(path.join(BROWSER_ROOT, 'node_modules/@sparticuz/chromium/bin/al2023.tar.br'));
    chromiumModule.setupLambdaEnvironment(path.join(runtimePath, 'lib'));
  }
  browser = await chromium.launch({ executablePath, headless: true });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.route('**/*', async (route) => {
    let url;
    try { url = new URL(route.request().url()); } catch { await route.abort(); return; }
    if (url.origin !== origin) { externalAttempts.push(url.hostname); await route.abort(); return; }
    await route.continue();
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => pageErrors.push(String(error.message || error).slice(0, 500)));
  const response = await page.goto(`${origin}/konfessii/russkij-baptizm/_app/index.html`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => [...document.querySelectorAll('table')].some((table) => [...(table.tHead?.rows[0]?.cells || [])].map((cell) => cell.textContent.trim()).join('|') === 'Параметр|РС ЕХБ|МСЦ ЕХБ'), { timeout: 20000 });
  const dom = await page.evaluate(() => {
    const norm = (value) => String(value || '').normalize('NFC').replace(/\s+/g, ' ').trim();
    const tables = [...document.querySelectorAll('table')].map((table) => ({
      header: [...(table.tHead?.rows[0]?.cells || [])].map((cell) => norm(cell.textContent)),
      rows: [...(table.tBodies[0]?.rows || [])].map((row) => [...row.cells].map((cell) => ({ text: norm(cell.textContent), tag: cell.tagName.toLowerCase() }))),
    }));
    return { title: document.title, tables, rootHorizontalOverflow: (document.scrollingElement || document.documentElement).scrollWidth > document.documentElement.clientWidth + 1 };
  });
  const appTable = dom.tables.find((table) => eq(table.header, ['Параметр', 'РС ЕХБ', 'МСЦ ЕХБ']));
  if (!appTable) throw new Error('Could not find rendered Russian Baptism comparison table');
  const appRenderedRows = appTable.rows.map((row) => row.map((cell) => cell.text));
  const appTagsMatch = eq(appTable.rows.map((row) => row.map((cell) => cell.tag)), appSourceRows.map(() => ['td', 'td', 'td']));
  const appHeaders = ['Параметр', 'РС ЕХБ', 'МСЦ ЕХБ'];
  const appHeaderMatch = eq(appHeaders, appTable.header);
  const appRowsMatch = eq(appSourceRows, appRenderedRows);
  const appAuto = tableFromAuto('/konfessii/russkij-baptizm/_app/', 0);
  appResult = {
    route: '/konfessii/russkij-baptizm/_app/',
    tableIndex: 0,
    sourceStatusBeforeManualCheck: appAuto.sourceStatus,
    verification: 'react-source-array-to-hydrated-built-app-table',
    source: appSourcePath,
    sourceCommentary: 'reconciled-app is identified by the Product _build-tools README as the current build source; built _app/index.html is an inline-bundle React app and requires browser execution to expose this table.',
    browser: { viewport: '1440x900', colorScheme: 'dark', chromium: browser.version(), chromiumPackage: browserPackage.version, javaScript: true, responseStatus: response?.status() ?? null, pageErrors, externalAttempts: Object.fromEntries([...new Set(externalAttempts)].map((host) => [host, externalAttempts.filter((entry) => entry === host).length])), rootHorizontalOverflow: dom.rootHorizontalOverflow },
    headers: { source: appHeaders, rendered: appTable.header, match: appHeaderMatch },
    sourceRows: appSourceRows,
    renderedRows: appRenderedRows,
    bodyRowsChecked: appSourceRows.length,
    bodyMatch: appRowsMatch,
    bodyCellTagShapeMatch: appTagsMatch,
    rowCountMatch: appSourceRows.length === appRenderedRows.length,
    pass: appHeaderMatch && appRowsMatch && appTagsMatch && response?.status() === 200 && pageErrors.length === 0,
  };
  await context.close();
} finally {
  if (browser) await browser.close().catch(() => {});
  if (server.listening) await new Promise((resolve) => server.close(resolve));
}
checks.push(appResult);

const manualAt = new Date().toISOString();
const allChecksPass = checks.length === 8 && checks.every((check) => check.pass);
const originalCounts = auto.sourceStatusCounts;
const summary = {
  renderedTables: auto.renderedTableInstances,
  automaticMatcherCountsBeforeManualChecks: originalCounts,
  manualChecks: checks.length,
  manualChecksPassed: checks.filter((check) => check.pass).length,
  previouslyUnmatchedTablesVerified: checks.filter((check) => check.sourceStatusBeforeManualCheck === 'unmatched').length,
  previouslyDynamicTablesVerified: checks.filter((check) => check.sourceStatusBeforeManualCheck === 'dynamic-source-requires-data-registry-check').length,
  remainingUnreconciledTables: checks.filter((check) => !check.pass).length,
  overallSourceOutputReconciled: allChecksPass && originalCounts['exact-static-body'] + checks.length === auto.renderedTableInstances,
};
const report = {
  auditedAt: manualAt,
  productHead: PRODUCT_SHA,
  anchor: { light: auto.anchor.light, dark: auto.anchor.dark, viewportForContentCompare: auto.anchor.viewportForContentCompare },
  method: 'Source-aware text, row order, headers, and applicable cell-tag-shape comparison. MDX tables are parsed from pipe syntax; dynamic tables are recalculated from the current caller/data source and compared with rendered census cells; Russian Baptism _app is hydrated in Chromium because its bundled React table is not present in static HTML parsing. Text normalized to NFC with collapsed whitespace.',
  summary,
  checks,
  limits: [
    'Matching rendered text and table structure to source is not an independent factual/editorial verification of the content.',
    'Russian Baptism browser check uses the local production-like dist at Product SHA and Chromium; it is not a live deployed-site verification or a physical-device accessibility test.',
    'For G3 annual finance, values are compared to the adopted G3-PUB-017 data registry and its renderer; the registry’s source provenance is not re-audited here.',
  ],
};
fs.writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`);

const updatedAuto = JSON.parse(fs.readFileSync(AUTOMATED_REPORT, 'utf8'));
const byKey = new Map(checks.map((check) => [`${check.route}#${check.tableIndex}`, check]));
for (const table of updatedAuto.tables) {
  const check = byKey.get(`${table.route}#${table.tableIndex}`);
  if (check) {
    table.manualVerificationStatus = check.pass ? 'exact-source-to-rendered-cells-verified' : 'manual-source-check-failed';
    table.manualVerificationRef = path.basename(OUTPUT);
    table.manualVerificationKind = check.verification;
  }
}
updatedAuto.manualReconciliation = {
  auditedAt: manualAt,
  report: path.basename(OUTPUT),
  manuallyCheckedTables: checks.length,
  manuallyPassedTables: summary.manualChecksPassed,
  originallyUnmatchedManuallyChecked: summary.previouslyUnmatchedTablesVerified,
  dynamicTablesManuallyChecked: summary.previouslyDynamicTablesVerified,
  allOutputTablesAccountedFor: summary.overallSourceOutputReconciled,
};
fs.writeFileSync(AUTOMATED_REPORT, `${JSON.stringify(updatedAuto, null, 2)}\n`);

console.log(JSON.stringify({ auditedAt: manualAt, productHead: PRODUCT_SHA, summary, checks: checks.map((check) => ({ route: check.route, tableIndex: check.tableIndex, verification: check.verification, sourceStatusBeforeManualCheck: check.sourceStatusBeforeManualCheck, rows: check.bodyRowsChecked, pass: check.pass, sourceLines: check.sourceLines || null, sourceRowsMatchRendered: check.bodyMatch, cellTagShapeMatch: check.bodyCellTagShapeMatch })), output: OUTPUT, updatedAutomatedReport: AUTOMATED_REPORT }, null, 2));
if (!allChecksPass) process.exitCode = 1;
