#!/usr/bin/env node
/**
 * Reproduce Product's pinned genealogy overview fit and semantic visibility curve.
 *
 * Usage:
 *   PRODUCT_ROOT=/path/to/gb-is-my-strength \
 *   DAGRE_NODE_MODULES=/path/to/node_modules \
 *   node verification/gb-atlas-research/replay-product-camera-projection.mjs
 *
 * This is a small JavaScript source-port of Product layout.ts / semanticGraph.ts,
 * using Product's publishableAdapter.mjs and @dagrejs/dagre. It is not a browser
 * witness; it emits source-level geometry and candidate visibility only.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const PRODUCT_ANCHOR = '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5';
const PRODUCT_ROOT = path.resolve(process.argv[2] || process.env.PRODUCT_ROOT || '');
if (!fs.existsSync(path.join(PRODUCT_ROOT, 'data/genealogy/v2/publishable/persons.json'))) {
  throw new Error('Pass PRODUCT_ROOT pointing at the pinned Product checkout.');
}
function productGit(...args) {
  return execFileSync('git', ['-C', PRODUCT_ROOT, ...args], { encoding: 'utf8' }).trim();
}
const actualRoot = fs.realpathSync(productGit('rev-parse', '--show-toplevel'));
assert.equal(actualRoot, fs.realpathSync(PRODUCT_ROOT),
  'PRODUCT_ROOT must be the root of the pinned Product Git checkout.');
const actualProductHead = productGit('rev-parse', 'HEAD');
assert.equal(actualProductHead, PRODUCT_ANCHOR,
  `Wrong Product revision: expected ${PRODUCT_ANCHOR}, got ${actualProductHead}.`);
const trackedStatus = productGit('status', '--porcelain', '--untracked-files=no');
assert.equal(trackedStatus, '', 'Product checkout has tracked changes; refusing source-parity replay.');
const productInputs = [
  'data/genealogy/v2/publishable/persons.json',
  'data/genealogy/v2/publishable/relations.json',
  'src/components/genealogy/publishableAdapter.mjs',
  'src/components/genealogy/theme.ts',
  'src/components/genealogy/semanticGraph.ts',
  'src/components/genealogy/layout.ts',
];
for (const rel of productInputs) {
  assert.equal(productGit('ls-files', '--error-unmatch', '--', rel), rel,
    `Expected pinned Product input to be tracked: ${rel}`);
}
const moduleRoots = [
  process.env.DAGRE_NODE_MODULES,
  path.join(PRODUCT_ROOT, 'node_modules'),
  path.join(PRODUCT_ROOT, '..', 'node_modules'),
  process.cwd(),
].filter(Boolean);
const require = createRequire(import.meta.url);
const dagre = require(require.resolve('@dagrejs/dagre', { paths: moduleRoots }));
const { adaptPublishableGenealogy } = await import(pathToFileURL(
  path.join(PRODUCT_ROOT, 'src/components/genealogy/publishableAdapter.mjs'),
));

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(PRODUCT_ROOT, rel), 'utf8'));
const publishable = readJson('data/genealogy/v2/publishable/persons.json');
const relations = readJson('data/genealogy/v2/publishable/relations.json');
const persons = adaptPublishableGenealogy({ persons: publishable, relations });
const byId = new Map(persons.map((person) => [person.id, person]));
const ids = new Set(byId.keys());

// These constants and role sets are copied from the pinned Product theme.ts and
// semanticGraph.ts; fail closed if the source values drift from this replay.
const NODE_W = 172;
const NODE_H = 112;
const MIN_ZOOM = 0.01;
const MAX_ZOOM = 3;
const OVERVIEW_MAX_ZOOM = 0.26;
const COSMIC_ANCHORS = new Set(['adam', 'noah', 'abram', 'david', 'jesus']);
const KEY_ROLES = new Set([
  'patriarch', 'king', 'messiah', 'prophet', 'matriarch', 'priest', 'governor', 'foster-father',
]);
const themeSource = fs.readFileSync(path.join(PRODUCT_ROOT, 'src/components/genealogy/theme.ts'), 'utf8');
const semanticSource = fs.readFileSync(path.join(PRODUCT_ROOT, 'src/components/genealogy/semanticGraph.ts'), 'utf8');
const layoutSource = fs.readFileSync(path.join(PRODUCT_ROOT, 'src/components/genealogy/layout.ts'), 'utf8');
assert.match(themeSource, /NODE_W\s*=\s*172/);
assert.match(themeSource, /NODE_H\s*=\s*112/);
assert.match(themeSource, /COSMIC_ANCHORS\s*=\s*new Set<string>\(\['adam',\s*'noah',\s*'abram',\s*'david',\s*'jesus'\]\)/);
assert.match(semanticSource, /OVERVIEW_MAX_ZOOM\s*=\s*0\.26/);
assert.match(semanticSource, /zoom\s*<\s*0\.3\s*\?\s*0\s*:\s*zoom\s*<\s*0\.7\s*\?\s*1\s*:\s*2/);
assert.match(layoutSource, /rankdir:\s*'TB',\s*ranksep:\s*88,\s*nodesep:\s*56,\s*marginx:\s*80,\s*marginy:\s*100/);

function resolvePrimaryParent(person) {
  if (person.id === 'jesus' && person.mother && ids.has(person.mother)) return person.mother;
  if (person.father && ids.has(person.father)) return person.father;
  if (person.mother && ids.has(person.mother)) return person.mother;
  return null;
}
function resolveParents(person) {
  const out = [];
  const primary = resolvePrimaryParent(person);
  if (primary) out.push(primary);
  if (person.father && ids.has(person.father) && !out.includes(person.father)) out.push(person.father);
  if (person.mother && ids.has(person.mother) && !out.includes(person.mother)) out.push(person.mother);
  return out;
}

const graph = new dagre.graphlib.Graph();
graph.setDefaultEdgeLabel(() => ({}));
graph.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 });
for (const person of persons) graph.setNode(person.id, { width: NODE_W, height: NODE_H });
for (const person of persons) {
  for (const parentId of resolveParents(person)) graph.setEdge(parentId, person.id);
}
dagre.layout(graph);

const goldenPath = new Set();
let current = persons.find((person) => person.role === 'messiah');
const goldenGuard = new Set();
while (current && !goldenGuard.has(current.id)) {
  goldenPath.add(current.id);
  goldenGuard.add(current.id);
  current = current.id === 'jesus' && current.mother
    ? byId.get(current.mother)
    : current.father ? byId.get(current.father) : undefined;
}

const nodes = persons.map((person) => {
  const laid = graph.node(person.id);
  return {
    id: person.id,
    position: { x: laid.x - NODE_W / 2, y: laid.y - NODE_H / 2 },
    data: { role: person.role, disputed: person.disputed, golden: goldenPath.has(person.id) },
  };
});
const centerOf = (node) => ({ x: node.position.x + NODE_W / 2, y: node.position.y + NODE_H / 2 });
const detailLevel = (zoom) => zoom < 0.3 ? 0 : zoom < 0.7 ? 1 : 2;
const boxesOverlap = (a, b, gap = 0) =>
  a.x < b.x + b.width + gap && a.x + a.width + gap > b.x &&
  a.y < b.y + b.height + gap && a.y + a.height + gap > b.y;
function overviewIds(laidNodes) {
  const anchors = laidNodes.filter((node) => COSMIC_ANCHORS.has(node.id));
  if (anchors.length) return new Set(anchors.map((node) => node.id));
  const ordered = [...laidNodes].sort((a, b) =>
    a.position.y - b.position.y || a.id.localeCompare(b.id));
  const result = new Set();
  for (let index = 0; index < Math.min(5, ordered.length); index++) {
    result.add(ordered[Math.round(index * (ordered.length - 1) / Math.max(1, Math.min(5, ordered.length) - 1))].id);
  }
  return result;
}
function fitGenealogyView(fitNodes, width, height, maxZoom = OVERVIEW_MAX_ZOOM) {
  if (!fitNodes.length) return { x: width / 2, y: height / 2, zoom: maxZoom };
  const centers = fitNodes.map(centerOf);
  const minX = Math.min(...centers.map((point) => point.x));
  const maxX = Math.max(...centers.map((point) => point.x));
  const minY = Math.min(...centers.map((point) => point.y));
  const maxY = Math.max(...centers.map((point) => point.y));
  const zoom = Math.max(MIN_ZOOM, Math.min(maxZoom,
    Math.max(1, width - 192) / Math.max(1, maxX - minX),
    Math.max(1, height - 64) / Math.max(1, maxY - minY)));
  return {
    zoom,
    x: width / 2 - ((minX + maxX) / 2) * zoom,
    y: height / 2 - ((minY + maxY) / 2) * zoom,
  };
}
function projectGenealogy(laidNodes, zoom, preferredIds = []) {
  const level = detailLevel(zoom);
  const scale = level === 2 ? 1 : 1 / Math.max(MIN_ZOOM, zoom);
  const width = level === 2 ? NODE_W : 144 * scale;
  const height = level === 2 ? NODE_H : 44 * scale;
  const preferred = new Set(preferredIds);
  const anchors = overviewIds(laidNodes);
  const priority = (node) => preferred.has(node.id) ? 0
    : anchors.has(node.id) ? 1
      : (node.data.golden || goldenPath.has(node.id)) ? 2 : 3;
  const candidates = laidNodes.filter((node) => level === 2 || preferred.has(node.id) ||
    (level === 0 ? anchors.has(node.id)
      : node.data.golden || goldenPath.has(node.id) ||
        (node.data.role && KEY_ROLES.has(node.data.role)) || node.data.disputed));
  candidates.sort((a, b) => priority(a) - priority(b) ||
    a.position.y - b.position.y || a.id.localeCompare(b.id));
  const visible = [];
  const occupied = [];
  for (const node of candidates) {
    const center = centerOf(node);
    const box = { x: center.x - width / 2, y: center.y - height / 2, width, height };
    if (level !== 2 && occupied.some((other) => boxesOverlap(box, other, level === 0 ? 0 : 8 * scale))) continue;
    occupied.push(box);
    visible.push(node.id);
  }
  return { level, visible, boxWidth: width, boxHeight: height };
}

const anchors = [...overviewIds(nodes)];
const anchorNodes = nodes.filter((node) => COSMIC_ANCHORS.has(node.id));
const fitViewports = [[1440, 1000], [1300, 850], [1280, 720], [320, 430], [390, 550], [1440, 700]];
const fits = fitViewports.map(([width, height]) => {
  const viewport = fitGenealogyView(nodes.filter((node) => overviewIds(nodes).has(node.id)), width, height);
  const projection = projectGenealogy(nodes, viewport.zoom);
  return {
    viewport: `${width}x${height}`,
    zoom: viewport.zoom,
    level: projection.level,
    visibleAnchors: projection.visible,
  };
});
const zooms = [0.05, 0.0531, 0.1, 0.2, 0.26, 0.29, 0.3, 0.4, 0.5, 0.6, 0.69, 0.7];
const curve = zooms.map((zoom) => {
  const projection = projectGenealogy(nodes, zoom);
  return {
    zoom,
    level: projection.level,
    visibleCount: projection.visible.length,
    visibleAnchors: projection.visible.filter((id) => COSMIC_ANCHORS.has(id)),
  };
});

assert.equal(persons.length, 154, 'Expected pinned Product publishable people');
assert.equal(graph.edgeCount(), 170, "Expected Product's 170 admitted layout parent edges");
assert.deepEqual(anchors.sort(), ['abram', 'adam', 'david', 'jesus', 'noah']);
assert.equal(anchorNodes.length, 5);
assert.equal(goldenPath.size, 75);
for (const fit of fits) assert.deepEqual(fit.visibleAnchors, ['adam', 'noah', 'abram', 'david', 'jesus']);

console.log(JSON.stringify({
  productAnchor: PRODUCT_ANCHOR,
  verifiedProductHead: actualProductHead,
  trackedProductWorktreeClean: true,
  method: 'Product publishable adapter + source-port of layout.ts and semanticGraph.ts; not browser evidence.',
  layout: {
    persons: persons.length,
    parentEdges: graph.edgeCount(),
    goldenPath: goldenPath.size,
    dagreGraph: graph.graph(),
    nodeContentBounds: {
      width: Math.max(...nodes.map((node) => node.position.x + NODE_W)) - Math.min(...nodes.map((node) => node.position.x)),
      height: Math.max(...nodes.map((node) => node.position.y + NODE_H)) - Math.min(...nodes.map((node) => node.position.y)),
    },
  },
  anchorIDs: anchors,
  fits,
  curve,
}, null, 2));
