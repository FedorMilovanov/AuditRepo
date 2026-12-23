/**
 * bench.mjs — ELK.js (layered) vs @dagrejs/dagre on real GB genealogy fixtures.
 * Canonical run for AuditRepo intake arena-737f99e6, 2026-12-10.
 *
 * Fixtures (Product main 850a1ca4, fetched 2026-12-10 via gh api contents raw):
 *   1. publishable       154 nodes / 171 directed edges — runtime authority
 *                        (data/genealogy/v2/publishable/{persons,relations}.json), 1 component
 *   2. raw-full          3056 nodes / 1909 directed edges — phase1-draft corpus
 *                        (data/genealogy/v2/{persons,edges}.json), 1334 weak components
 *   3. raw-connected     same, zero-degree nodes removed (2051 nodes)
 *   4. raw-main-component largest weak component only (1002 nodes / 1148 edges)
 *                        — isolates layout quality from component-packing behaviour
 *
 * Same input graph for both engines: directed edges only (kind parent | legal-parent |
 * ancestor -> from->to; spouse excluded: undirected, neither engine consumes it here).
 * Same node box 172x112 (Product NODE_W/NODE_H, src/components/genealogy/theme.ts:62-63).
 * Dagre: Product production params (src/components/genealogy/layout.ts:
 *        rankdir TB, ranksep 88, nodesep 56, marginx 80, marginy 100).
 * ELK:   layered, DOWN, mirrored spacing (nodeNodeBetweenLayers=88, nodeNode=56);
 *        ELK_DEFAULT variant = layered/DOWN with stock spacing.
 *
 * Metrics:
 *   layout_ms   wall time per layout (median/min/max of RUNS runs, 1 warmup)
 *   crossings   proper crossings of straight center->center edge segments, endpoint-sharing
 *               pairs excluded; O(E^2) exact for straight lines. NEGATIVE CONTROL: unit
 *               cases X=1, shared-endpoint=0, parallel=0 pass (see REPORT §3.2).
 *   total_len   sum of straight edge lengths (same metric both engines)
 *   overlaps    strict AABB node-overlap pairs
 *   bands       distinct rounded top-left Y values = layer/rank count
 *   rowStats    (publishable) rows, single-node rows, rows with <=2 nodes — replication
 *               probe for AuditRepo PR #736 headline
 *
 * Boundary: straight-line geometry metric (dagre ships no routing; ELK polyline routing
 * is not scored). Default engine configs apart from mirrored spacing. Node sizes uniform.
 * Not a renderer benchmark: no React/XYFlow/Canvas involved.
 */
import { readFileSync } from 'node:fs';
import dagre from '@dagrejs/dagre';
import elkjs from 'elkjs';

const NODE_W = 172, NODE_H = 112;
const RUNS = 5;
const DIRECTED_KINDS = new Set(['parent', 'legal-parent', 'ancestor']);

const load = (p) => JSON.parse(readFileSync(p, 'utf8'));
const DATA = process.env.BENCH_DATA || '/tmp/atlas-data';

function buildFixture(personsPath, relationsPath) {
  const persons = load(personsPath);
  const rels = load(relationsPath);
  const ids = new Set(persons.map((p) => p.id));
  const edges = [];
  let dropped = 0;
  for (const r of rels) {
    if (!DIRECTED_KINDS.has(r.kind)) continue; // spouse undirected: excluded by design
    if (!ids.has(r.from) || !ids.has(r.to)) { dropped++; continue; }
    if (r.from === r.to) { dropped++; continue; }
    edges.push([r.from, r.to]);
  }
  const seen = new Set(); const uniq = [];
  for (const [a, b] of edges) { const k = a + '>' + b; if (!seen.has(k)) { seen.add(k); uniq.push([a, b]); } }
  return { nodes: persons.map((p) => p.id), edges: uniq, dropped, relTotal: rels.length };
}

function weakComponents(nodes, edges) {
  const adj = new Map(nodes.map((i) => [i, []]));
  for (const [a, b] of edges) { adj.get(a)?.push(b); adj.get(b)?.push(a); }
  const comp = new Map(); const sizes = []; let ci = 0;
  for (const id of nodes) {
    if (comp.has(id)) continue;
    const st = [id]; comp.set(id, ci); let n = 0;
    while (st.length) { const x = st.pop(); n++; for (const y of adj.get(x)) if (!comp.has(y)) { comp.set(y, ci); st.push(y); } }
    sizes.push(n); ci++;
  }
  return { comp, count: ci, sizes };
}

function layoutDagre(nodes, edges) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 });
  for (const id of nodes) g.setNode(id, { width: NODE_W, height: NODE_H });
  for (const [a, b] of edges) g.setEdge(a, b);
  dagre.layout(g);
  const pos = {};
  for (const id of nodes) { const n = g.node(id); pos[id] = { x: n.x - NODE_W / 2, y: n.y - NODE_H / 2, w: NODE_W, h: NODE_H }; }
  return pos;
}

const ELK_MIRRORED = {
  'org.eclipse.elk.algorithm': 'layered',
  'org.eclipse.elk.direction': 'DOWN',
  'org.eclipse.elk.layered.spacing.nodeNodeBetweenLayers': '88',
  'org.eclipse.elk.spacing.nodeNode': '56',
};
const ELK_DEFAULT = { 'org.eclipse.elk.algorithm': 'layered', 'org.eclipse.elk.direction': 'DOWN' };

async function layoutElk(nodes, edges, opts) {
  const elk = new elkjs();
  const res = await elk.layout({
    id: 'root', layoutOptions: opts,
    children: nodes.map((id) => ({ id, width: NODE_W, height: NODE_H })),
    edges: edges.map(([a, b], i) => ({ id: 'e' + i, sources: [a], targets: [b] })),
  });
  const pos = {};
  for (const c of res.children) pos[c.id] = { x: c.x, y: c.y, w: c.width, h: c.height };
  return pos;
}

function metrics(nodes, edges, pos) {
  const seg = edges.map(([a, b]) => {
    const A = pos[a], B = pos[b];
    return { ax: A.x + A.w / 2, ay: A.y + A.h / 2, bx: B.x + B.w / 2, by: B.y + B.h / 2, a, b };
  });
  const orient = (px, py, qx, qy, rx, ry) => Math.sign((qy - py) * (rx - qx) - (qx - px) * (ry - qy));
  let crossings = 0;
  for (let i = 0; i < seg.length; i++) {
    const s1 = seg[i];
    for (let j = i + 1; j < seg.length; j++) {
      const s2 = seg[j];
      if (s1.a === s2.a || s1.a === s2.b || s1.b === s2.a || s1.b === s2.b) continue;
      if (Math.min(s1.ax, s1.bx) > Math.max(s2.ax, s2.bx) || Math.max(s1.ax, s1.bx) < Math.min(s2.ax, s2.bx)) continue;
      if (Math.min(s1.ay, s1.by) > Math.max(s2.ay, s2.by) || Math.max(s1.ay, s1.by) < Math.min(s2.ay, s2.by)) continue;
      const d1 = orient(s1.ax, s1.ay, s1.bx, s1.by, s2.ax, s2.ay);
      const d2 = orient(s1.ax, s1.ay, s1.bx, s1.by, s2.bx, s2.by);
      const d3 = orient(s2.ax, s2.ay, s2.bx, s2.by, s1.ax, s1.ay);
      const d4 = orient(s2.ax, s2.ay, s2.bx, s2.by, s1.bx, s1.by);
      if (d1 * d2 < 0 && d3 * d4 < 0) crossings++;
    }
  }
  let totalLen = 0;
  for (const s of seg) totalLen += Math.hypot(s.bx - s.ax, s.by - s.ay);
  let overlaps = 0;
  const list = nodes.map((id) => ({ id, ...pos[id] }));
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const A = list[i], B = list[j];
      const ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x);
      const oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
      if (ox > 0 && oy > 0) overlaps++;
    }
  }
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of list) { minX = Math.min(minX, n.x); minY = Math.min(minY, n.y); maxX = Math.max(maxX, n.x + n.w); maxY = Math.max(maxY, n.y + n.h); }
  const width = maxX - minX, height = maxY - minY;
  const bands = new Set(list.map((n) => Math.round(n.y)));
  // row occupancy (PR #736 replication probe): nodes per rounded-Y band
  const rows = new Map();
  for (const n of list) { const k = Math.round(n.y); rows.set(k, (rows.get(k) || 0) + 1); }
  const occ = [...rows.values()];
  return {
    crossings, totalLen: Math.round(totalLen), overlaps,
    width: Math.round(width), height: Math.round(height), area: Math.round(width * height),
    bands: bands.size,
    rowStats: { rows: rows.size, singleNodeRows: occ.filter((v) => v === 1).length, rowsLe2: occ.filter((v) => v <= 2).length },
    aspect: +(width / height).toFixed(2),
  };
}

async function timeIt(fn) {
  await fn();
  const times = [];
  for (let i = 0; i < RUNS; i++) { const t0 = performance.now(); await fn(); times.push(performance.now() - t0); }
  times.sort((a, b) => a - b);
  return { median: +times[Math.floor(RUNS / 2)].toFixed(1), min: +times[0].toFixed(1), max: +times[RUNS - 1].toFixed(1) };
}

async function runFixture(name, nodes, edges, extra = {}) {
  const out = { fixture: name, nodes: nodes.length, edges: edges.length, ...extra, engines: {} };
  for (const [eng, fn] of [
    ['dagre', async () => layoutDagre(nodes, edges)],
    ['elk-mirrored', async () => layoutElk(nodes, edges, ELK_MIRRORED)],
    ['elk-default', async () => layoutElk(nodes, edges, ELK_DEFAULT)],
  ]) {
    const time = await timeIt(fn);
    const pos = await fn();
    out.engines[eng] = { layout_ms: time, ...metrics(nodes, edges, pos) };
  }
  return out;
}

// ---- build fixtures ----
const pub = buildFixture(`${DATA}/publishable_persons.json`, `${DATA}/publishable_relations.json`);
const raw = buildFixture(`${DATA}/persons.json`, `${DATA}/edges.json`);
const deg = new Map(raw.nodes.map((i) => [i, 0]));
for (const [a, b] of raw.edges) { deg.set(a, deg.get(a) + 1); deg.set(b, deg.get(b) + 1); }
const connected = raw.nodes.filter((i) => deg.get(i) > 0);
const connSet = new Set(connected);
const connEdges = raw.edges.filter(([a, b]) => connSet.has(a) && connSet.has(b));
const { comp, count: compCount } = weakComponents(raw.nodes, raw.edges);
// largest component
let best = -1, bestSize = 0;
const sizeOf = new Map();
for (const [, k] of comp) sizeOf.set(k, (sizeOf.get(k) || 0) + 1);
for (const [k, s] of sizeOf) if (s > bestSize) { bestSize = s; best = k; }
const mainNodes = raw.nodes.filter((i) => comp.get(i) === best);
const mainSet = new Set(mainNodes);
const mainEdges = raw.edges.filter(([a, b]) => mainSet.has(a) && mainSet.has(b));

const results = [];
results.push(await runFixture('publishable', pub.nodes, pub.edges, { components: 1, note: 'runtime authority, single component' }));
results.push(await runFixture('raw-full', raw.nodes, raw.edges, { components: compCount, zeroDegree: raw.nodes.filter((i) => deg.get(i) === 0).length, note: 'includes 1005 zero-degree nodes; component packing confounds bbox/bands' }));
results.push(await runFixture('raw-connected', connected, connEdges, { components: compCount - raw.nodes.filter((i) => deg.get(i) === 0).length, note: 'zero-degree removed; cross-component edge pairs still contaminate crossings' }));
results.push(await runFixture('raw-main-component', mainNodes, mainEdges, { components: 1, note: 'clean within-component comparison' }));

console.log(JSON.stringify(results, null, 2));
