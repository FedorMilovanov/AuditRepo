import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const PRODUCT = process.env.PRODUCT_ROOT || '/tmp/gb-is-my-strength';
const PRODUCT_SHA = process.env.PRODUCT_SHA || null;
const CENSUS = process.env.CENSUS_JSON;
const CENSUS_DARK = process.env.CENSUS_DARK_JSON;
const OUTPUT = process.env.EVIDENCE_JSON;
if (!CENSUS || !CENSUS_DARK || !OUTPUT) throw new Error('CENSUS_JSON, CENSUS_DARK_JSON, and EVIDENCE_JSON are required');
const productRequire = createRequire(path.join(PRODUCT, 'package.json'));
const parse5 = productRequire('parse5');
const normalize = (value) => String(value || '').normalize('NFC').replace(/\s+/g, ' ').trim();
const normalizedHeader = (cells) => cells.map((cell) => normalize(cell.text).toLocaleLowerCase('ru'));

function readJson(filename) {
  const data = JSON.parse(fs.readFileSync(filename, 'utf8'));
  if (PRODUCT_SHA && data.productHead !== PRODUCT_SHA) throw new Error(`${filename} Product SHA ${data.productHead} != ${PRODUCT_SHA}`);
  return data;
}
const light = readJson(CENSUS);
const dark = readJson(CENSUS_DARK);

function walk(directory, out = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(?:astro|mdx|html)$/i.test(entry.name)) out.push(full);
  }
  return out;
}
function descendants(node, predicate, out = []) {
  if (predicate(node)) out.push(node);
  for (const child of node.childNodes || []) descendants(child, predicate, out);
  if (node.content) for (const child of node.content.childNodes || []) descendants(child, predicate, out);
  return out;
}
function textOf(node) {
  if (node.nodeName === '#text') return node.value || '';
  if (node.nodeName === '#comment') return '';
  return (node.childNodes || []).map(textOf).join('') + (node.content?.childNodes || []).map(textOf).join('');
}
function directChildren(node, name) {
  return (node.childNodes || []).filter((child) => child.tagName === name);
}
function rowsIn(group) {
  return group ? descendants(group, (node) => node.tagName === 'tr').filter((row) => {
    let parent = row.parentNode;
    while (parent && parent !== group) {
      if (parent.tagName === 'table') return false;
      parent = parent.parentNode;
    }
    return true;
  }) : [];
}
function cellsIn(row) {
  return (row.childNodes || []).filter((node) => node.tagName === 'th' || node.tagName === 'td');
}
function sourceTableRecord(file, original, frontmatterLineOffset, table) {
  const location = table.sourceCodeLocation || {};
  const start = location.startOffset ?? 0;
  const end = location.endOffset ?? original.length;
  const block = original.slice(start, end);
  const thead = descendants(table, (node) => node.tagName === 'thead')[0] || null;
  const tbody = descendants(table, (node) => node.tagName === 'tbody')[0] || null;
  const headerRow = rowsIn(thead)[0] || null;
  const headerCells = headerRow ? cellsIn(headerRow).map((cell) => ({
    text: normalize(textOf(cell)),
    tag: cell.tagName,
    scope: cell.attrs?.find((attr) => attr.name === 'scope')?.value || null,
  })) : [];
  const bodyRows = rowsIn(tbody).map((row) => cellsIn(row).map((cell) => ({
    text: normalize(textOf(cell)),
    tag: cell.tagName,
    scope: cell.attrs?.find((attr) => attr.name === 'scope')?.value || null,
    dataLabel: cell.attrs?.find((attr) => attr.name === 'data-label')?.value || null,
  })));
  const dynamic = /\{\s*(?:[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*|[^{}]*(?:\.map\(|Astro\.|\$\{))/s.test(block) || /\.map\s*\(/.test(block);
  return {
    source: path.relative(PRODUCT, file).split(path.sep).join('/'),
    line: (location.startLine || 1) + frontmatterLineOffset,
    headerTexts: headerCells.map((cell) => cell.text),
    headerCells,
    bodyRows,
    dynamic,
    sourceExcerpt: block.replace(/\s+/g, ' ').trim().slice(0, 600),
  };
}

const sourceFiles = [
  ...walk(path.join(PRODUCT, 'src')),
  path.join(PRODUCT, 'konfessii/russkij-baptizm/_app/index.html'),
].filter((file) => fs.existsSync(file));
const sourceTables = [];
for (const file of sourceFiles) {
  const original = fs.readFileSync(file, 'utf8');
  let template = original;
  let frontmatterLineOffset = 0;
  if (file.endsWith('.astro')) {
    const match = original.match(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n/);
    if (match) {
      frontmatterLineOffset = match[0].split('\n').length - 1;
      template = original.slice(match[0].length);
    }
  } else if (file.endsWith('.mdx')) {
    const match = original.match(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n/);
    if (match) {
      frontmatterLineOffset = match[0].split('\n').length - 1;
      template = original.slice(match[0].length);
    }
  }
  const fragment = parse5.parseFragment(template, { sourceCodeLocationInfo: true });
  for (const table of descendants(fragment, (node) => node.tagName === 'table')) {
    sourceTables.push(sourceTableRecord(file, original, frontmatterLineOffset, table));
  }
}

function actualRows(table) {
  return (table.semanticRows || []).map((row) => ({
    group: row.group,
    cells: row.cells.map((cell) => ({ text: normalize(cell.text), tag: cell.tag, scope: cell.scope || null, dataLabel: cell.dataLabel || null })),
  }));
}
function actualHeader(table) {
  const row = (table.semanticRows || []).find((item) => item.group === 'thead');
  return row ? normalizedHeader(row.cells) : [];
}
function actualBody(table) {
  return (table.semanticRows || []).filter((item) => item.group === 'tbody').map((row) => row.cells.map((cell) => normalize(cell.text)));
}
function sameCells(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}
const baseViewport = '390x844';
const lightResults = light.results.filter((item) => item.viewport === baseViewport);
const darkByRoute = new Map(dark.results.filter((item) => item.viewport === baseViewport).map((item) => [item.route, item]));
const outputTables = [];
for (const routeResult of lightResults) {
  const darkResult = darkByRoute.get(routeResult.route);
  for (const table of routeResult.tables || []) {
    const headers = actualHeader(table);
    const body = actualBody(table);
    const candidates = sourceTables.filter((source) => sameCells(normalizedHeader(source.headerCells), headers));
    const exactStatic = candidates.filter((source) => !source.dynamic && sameCells(source.bodyRows.map((row) => row.map((cell) => cell.text)), body));
    const sameHeaderButDifferentBody = candidates.filter((source) => !source.dynamic && !sameCells(source.bodyRows.map((row) => row.map((cell) => cell.text)), body));
    let sourceStatus = 'unmatched';
    if (exactStatic.length) sourceStatus = 'exact-static-body';
    else if (candidates.some((source) => source.dynamic)) sourceStatus = 'dynamic-source-requires-data-registry-check';
    else if (sameHeaderButDifferentBody.length) sourceStatus = 'header-matched-body-differs';
    const darkTable = darkResult?.tables?.[table.index] || null;
    outputTables.push({
      route: routeResult.route,
      owner: routeResult.owner,
      ownerSource: routeResult.ownerSource,
      tableIndex: table.index,
      tableTypeHints: {
        classList: table.classList,
        responsiveLayout: table.responsiveLayout,
        keyType: table.keyType,
        headerTexts: table.headerTexts,
        rows: table.rowCount,
        bodyColumnCounts: table.columnCounts,
      },
      semanticFacts: {
        caption: table.caption || null,
        ariaLabel: table.ariaLabel,
        ariaLabelledBy: table.ariaLabelledBy,
        role: table.role,
        headerCellsMissingScope: table.headerCellsMissingScope,
        scopedColumnHeaders: table.scopedColumnHeaders,
        scopedRowHeaders: table.scopedRowHeaders,
      },
      sourceStatus,
      sourceCandidates: candidates.map((source) => ({ source: source.source, line: source.line, dynamic: source.dynamic, bodyRows: source.bodyRows.length, sourceExcerpt: source.sourceExcerpt })),
      expectedBodyRows: exactStatic[0]?.bodyRows || null,
      renderedBodyRows: actualRows(table).filter((row) => row.group === 'tbody'),
      bodyMatchesAcrossLightDark390: Boolean(darkTable && sameCells(actualRows(table), actualRows(darkTable))),
      renderedHeaderDataLabelMismatches: table.dataLabelMismatches || [],
      horizontalFacts: {
        tableScrollOverflow: Boolean(table.tableStyle.horizontalOverflow),
        tableScrollOverflowPx: Math.max(0, table.tableStyle.scrollWidth - table.tableStyle.clientWidth),
        tableOverflowX: table.tableStyle.overflowX,
        tableTabIndex: table.tabIndex,
        scrollingParent: table.wrapper?.horizontalOverflow ? table.wrapper : table.scrollAncestor?.horizontalOverflow ? table.scrollAncestor : null,
      },
    });
  }
}

const countByStatus = Object.fromEntries([...new Set(outputTables.map((item) => item.sourceStatus))].map((status) => [status, outputTables.filter((item) => item.sourceStatus === status).length]));
const report = {
  auditedAt: new Date().toISOString(),
  productHead: PRODUCT_SHA || light.productHead,
  anchor: { light: light.productHead, dark: dark.productHead, viewportForContentCompare: baseViewport },
  sourceRepository: PRODUCT,
  sourceFilesScanned: sourceFiles.length,
  authoredSourceTableNodes: sourceTables.length,
  renderedTableInstances: outputTables.length,
  routeCount: new Set(outputTables.map((item) => item.route)).size,
  sourceStatusCounts: countByStatus,
  tables: outputTables,
  limits: [
    'Source candidates are matched by normalized thead text and body text. Exact static-source equality is a strong content-preservation check, not a complete editorial fact-check.',
    'Dynamic Astro tables are identified but their props/data registries need owner-specific data checks; duplicate source components can be ambiguous when their header/body is identical.',
    'The built-app _app source is treated as copied owner output, not as an independently maintained Astro page.',
  ],
};
fs.writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ auditedAt: report.auditedAt, productHead: report.productHead, sourceFilesScanned: report.sourceFilesScanned, authoredSourceTableNodes: report.authoredSourceTableNodes, renderedTableInstances: report.renderedTableInstances, routeCount: report.routeCount, sourceStatusCounts: report.sourceStatusCounts, mismatches: outputTables.filter((item) => item.sourceStatus === 'header-matched-body-differs' || item.sourceStatus === 'unmatched').map((item) => ({ route: item.route, index: item.tableIndex, headers: item.tableTypeHints.headerTexts, status: item.sourceStatus, candidates: item.sourceCandidates.map((candidate) => ({ source: candidate.source, line: candidate.line, dynamic: candidate.dynamic, rows: candidate.bodyRows })) })), dynamic: outputTables.filter((item) => item.sourceStatus === 'dynamic-source-requires-data-registry-check').map((item) => ({ route: item.route, index: item.tableIndex, headers: item.tableTypeHints.headerTexts, source: item.sourceCandidates.map((candidate) => ({ source: candidate.source, line: candidate.line, dynamic: candidate.dynamic, rows: candidate.bodyRows })) })), crossThemeMismatches: outputTables.filter((item) => !item.bodyMatchesAcrossLightDark390).map((item) => ({ route: item.route, index: item.tableIndex })), labelMismatches: outputTables.filter((item) => item.renderedHeaderDataLabelMismatches.length).map((item) => ({ route: item.route, index: item.tableIndex, mismatches: item.renderedHeaderDataLabelMismatches })), evidence: OUTPUT }, null, 2));
