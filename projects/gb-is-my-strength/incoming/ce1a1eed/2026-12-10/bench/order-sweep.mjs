/**
 * order-sweep.mjs — does a canonical input ordering improve layout quality?
 *
 * Follow-up to bench.mjs: both Dagre and ELK are input-order sensitive, so we
 * test a few deterministic, genealogically meaningful orderings on the exact
 * runtime topology (F1) and measure routed/center crossings and bbox area.
 *
 * Usage: node order-sweep.mjs <dataDir> [outJson]
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import dagre from '@dagrejs/dagre';
import ELK from 'elkjs';

const NODE_W = 172, NODE_H = 112;
const RANKSEP = 88, NODESEP = 56, MARGINX = 80, MARGINY = 100;
const dataDir = process.argv[2] || './data';
const outJson = process.argv[3] || './results/order-sweep.json';
const read = (f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));

/* --- exact runtime topology (same path as bench.mjs F1) --- */
const pub = read('persons_pub.json');
const rel = read('relations_pub.json');
const { adaptPublishableGenealogy } = await import(
  pathToFileURL(path.join(dataDir, 'publishableAdapter.mjs')).href
);
const runtime = adaptPublishableGenealogy({ persons: pub, relations: rel });
const ids = runtime.map((p) => p.id);
const idSet = new Set(ids);
const edges = [];
const seen = new Set();
for (const p of runtime) {
  for (const role of ['father', 'mother']) {
    const pid = p[role];
    if (!pid || !idSet.has(pid)) continue;
    const k = `${pid}->${p.id}`;
    if (seen.has(k)) continue;
    seen.add(k);
    edges.push({ from: pid, to: p.id });
  }
}

/* --- orderings --- */
function rankMap(order) { return new Map(order.map((id, i) => [id, i])); }

function bfsOrder() {
  const children = new Map();
  const indeg = new Map(ids.map((id) => [id, 0]));
  for (const e of edges) {
    if (!children.has(e.from)) children.set(e.from, []);
    children.get(e.from).push(e.to);
    indeg.set(e.to, (indeg.get(e.to) || 0) + 1);
  }
  const out = [];
  const seenN = new Set();
  const queue = ids.filter((id) => (indeg.get(id) || 0) === 0);
  for (const id of queue) { seenN.add(id); out.push(id); }
  while (queue.length) {
    const cur = queue.shift();
    for (const c of children.get(cur) || []) {
      if (seenN.has(c)) continue;
      seenN.add(c); out.push(c); queue.push(c);
    }
  }
  for (const id of ids) if (!seenN.has(id)) out.push(id);
  return out;
}

function generationOrder() {
  // longest-path depth from parentless roots (a person's generation = max over parents)
  const parents = new Map(ids.map((id) => [id, []]));
  for (const e of edges) parents.get(e.to)?.push(e.from);
  const depth = new Map();
  const visiting = new Set();
  const compute = (id) => {
    if (depth.has(id)) return depth.get(id);
    if (visiting.has(id)) return 0; // cycle guard (should not occur)
    visiting.add(id);
    let d = 0;
    for (const p of parents.get(id) || []) d = Math.max(d, compute(p) + 1);
    visiting.delete(id);
    depth.set(id, d);
    return d;
  };
  for (const id of ids) compute(id);
  const originalIndex = new Map(ids.map((id, i) => [id, i]));
  const order = [...ids].sort((a, b) =>
    (depth.get(a) - depth.get(b)) || (originalIndex.get(a) - originalIndex.get(b)));
  return order;
}

const orderings = [
  { label: 'input-order', nodeIds: ids },
  { label: 'alpha-id', nodeIds: [...ids].sort() },
  { label: 'bfs-roots', nodeIds: bfsOrder() },
  { label: 'generation-then-input', nodeIds: generationOrder() },
];

/* --- engines (same configs as bench.mjs) --- */
function layoutDagre(nodeIds, edgeList) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: RANKSEP, nodesep: NODESEP, marginx: MARGINX, marginy: MARGINY });
  for (const id of nodeIds) g.setNode(id, { width: NODE_W, height: NODE_H });
  for (const e of edgeList) g.setEdge(e.from, e.to);
  dagre.layout(g);
  const pos = new Map(nodeIds.map((id) => {
    const n = g.node(id);
    return [id, { x: n.x - NODE_W / 2, y: n.y - NODE_H / 2, cx: n.x, cy: n.y }];
  }));
  const polylines = edgeList.map((e) => ({
    from: e.from, to: e.to,
    pts: (g.edge({ v: e.from, w: e.to })?.points || []).map((p) => [p.x, p.y]),
  }));
  return { pos, polylines };
}

async function layoutElk(nodeIds, edgeList) {
  const elk = new ELK();
  const res = await elk.layout({
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered', 'elk.direction': 'DOWN',
      'elk.layered.spacing.nodeNodeBetweenLayers': String(RANKSEP),
      'elk.spacing.nodeNode': String(NODESEP),
      'elk.padding': `[${MARGINY}, ${MARGINX}, ${MARGINY}, ${MARGINX}]`,
    },
    children: nodeIds.map((id) => ({ id, width: NODE_W, height: NODE_H })),
    edges: edgeList.map((e, i) => ({ id: `e${i}`, sources: [e.from], targets: [e.to] })),
  });
  const byId = new Map(res.children.map((c) => [c.id, c]));
  const pos = new Map(nodeIds.map((id) => {
    const c = byId.get(id);
    return [id, { x: c.x, y: c.y, cx: c.x + NODE_W / 2, cy: c.y + NODE_H / 2 }];
  }));
  const polylines = res.edges.map((ed, i) => {
    const s = ed.sections?.[0];
    const e = edgeList[i];
    const pts = s
      ? [s.startPoint, ...(s.bendPoints || []), s.endPoint].map((p) => [p.x, p.y])
      : [[pos.get(e.from).cx, pos.get(e.from).cy], [pos.get(e.to).cx, pos.get(e.to).cy]];
    return { from: e.from, to: e.to, pts };
  });
  return { pos, polylines };
}

/* --- metrics (identical to bench.mjs) --- */
function properCross(p1, p2, p3, p4) {
  const d = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const d1 = d(p3, p4, p1), d2 = d(p3, p4, p2), d3 = d(p1, p2, p3), d4 = d(p1, p2, p4);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}
function polylineOf(pts) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] !== pts[i - 1][0] || pts[i][1] !== pts[i - 1][1]) out.push([pts[i - 1], pts[i]]);
  }
  return out.length ? out : [[pts[0], pts[pts.length - 1]]];
}
function stats(lay) {
  const segs = lay.polylines.map((e) => polylineOf(e.pts));
  let routed = 0, center = 0;
  for (let i = 0; i < lay.polylines.length; i++) {
    for (let j = i + 1; j < lay.polylines.length; j++) {
      const a = lay.polylines[i], b = lay.polylines[j];
      if (a.from === b.from || a.from === b.to || a.to === b.from || a.to === b.to) continue;
      let hit = false;
      for (const [p1, p2] of segs[i]) {
        for (const [p3, p4] of segs[j]) if (properCross(p1, p2, p3, p4)) { hit = true; break; }
        if (hit) break;
      }
      if (hit) routed++;
      const A = [lay.pos.get(a.from), lay.pos.get(a.to)];
      const B = [lay.pos.get(b.from), lay.pos.get(b.to)];
      if (properCross([A[0].cx, A[0].cy], [A[1].cx, A[1].cy], [B[0].cx, B[0].cy], [B[1].cx, B[1].cy])) center++;
    }
  }
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
  for (const p of lay.pos.values()) {
    minx = Math.min(minx, p.x); miny = Math.min(miny, p.y);
    maxx = Math.max(maxx, p.x + NODE_W); maxy = Math.max(maxy, p.y + NODE_H);
  }
  return {
    crossings_routed: routed,
    crossings_center: center,
    bbox: { w: Math.round(maxx - minx), h: Math.round(maxy - miny), area: Math.round((maxx - minx) * (maxy - miny)) },
  };
}

/* --- run --- */
const out = {
  meta: {
    generated_at: new Date().toISOString(),
    fixture: 'F1-runtime-adapter-topology (154 nodes / 170 edges)',
    question: 'does a deterministic genealogically meaningful input ordering improve layout quality for the SAME graph?',
    note: 'edges are re-ordered consistently with the node ordering (sorted by rank of source, then target)',
  },
  results: [],
};

for (const ord of orderings) {
  const r = rankMap(ord.nodeIds);
  const edgeList = [...edges].sort((a, b) => (r.get(a.from) - r.get(b.from)) || (r.get(a.to) - r.get(b.to)));
  const row = { ordering: ord.label };
  const dl = layoutDagre(ord.nodeIds, edgeList);
  row.dagre = stats(dl);
  const el = await layoutElk(ord.nodeIds, edgeList);
  row.elk_layered = stats(el);
  out.results.push(row);
  console.log(`${ord.label.padEnd(22)} dagre x=${String(row.dagre.crossings_routed).padStart(3)} area=${row.dagre.bbox.area} | elk x=${String(row.elk_layered.crossings_routed).padStart(3)} area=${row.elk_layered.bbox.area}`);
}

fs.mkdirSync(path.dirname(outJson), { recursive: true });
fs.writeFileSync(outJson, JSON.stringify(out, null, 2));
console.log(`wrote ${outJson}`);
