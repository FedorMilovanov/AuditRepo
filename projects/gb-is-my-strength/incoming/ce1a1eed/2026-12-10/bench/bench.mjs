/**
 * bench.mjs — Dagre (current Product genealogy layout) vs ELK layered, on real
 * gb-is-my-strength genealogy fixtures.
 *
 * Reproducible research harness (AuditRepo incoming/ce1a1eed/2026-12-10/bench).
 * Not a Product change. Fixtures are fetched from Product at an exact SHA (see README).
 *
 * Usage: node bench.mjs <dataDir> [outJson]
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import dagre from '@dagrejs/dagre';
import ELK from 'elkjs';

const NODE_W = 172;   // src/components/genealogy/theme.ts NODE_W
const NODE_H = 112;   // src/components/genealogy/theme.ts NODE_H
// src/components/genealogy/layout.ts buildLayout(): rankdir TB, ranksep 88,
// nodesep 56, marginx 80, marginy 100.
const RANKSEP = 88, NODESEP = 56, MARGINX = 80, MARGINY = 100;

const dataDir = process.argv[2] || './data';
const outJson = process.argv[3] || './results/results.json';
const read = (f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));

/* ---------- fixtures ---------- */

async function buildFixtures() {
  const pub = read('persons_pub.json');
  const rel = read('relations_pub.json');
  const rawP = read('persons_raw.json');
  const rawE = read('edges_raw.json');

  // F1: EXACT runtime topology — execute the Product adapter itself
  // (src/components/genealogy/publishableAdapter.mjs, blob 8c526e86…) on the
  // publishable projection, exactly as src/pages/rodosloviye/index.astro does,
  // then take the father/mother fields that layout.ts feeds into Dagre.
  const { pathToFileURL } = await import('node:url');
  const { adaptPublishableGenealogy } = await import(
    pathToFileURL(path.join(dataDir, 'publishableAdapter.mjs')).href
  );
  const runtime = adaptPublishableGenealogy({ persons: pub, relations: rel });
  const runtimeIds = new Set(runtime.map((p) => p.id));
  const runtimeEdges = [];
  const seenRt = new Set();
  for (const p of runtime) {
    for (const role of ['father', 'mother']) {
      const pid = p[role];
      if (!pid || !runtimeIds.has(pid)) continue;
      const k = `${pid}->${p.id}`;
      if (seenRt.has(k)) continue;
      seenRt.add(k);
      runtimeEdges.push({ from: pid, to: p.id });
    }
  }

  // Reference: every publishable parent relation regardless of runtime policy.
  const pubIds = new Set(pub.map((p) => p.id));
  const seen = new Set();
  const allParentEdges = [];
  for (const r of rel) {
    if (r.kind !== 'parent' || !pubIds.has(r.from) || !pubIds.has(r.to)) continue;
    const k = `${r.from}->${r.to}`;
    if (seen.has(k)) continue;
    seen.add(k);
    allParentEdges.push({ from: r.from, to: r.to });
  }

  const F1 = {
    id: 'F1-runtime-adapter-topology',
    nodeIds: runtime.map((p) => p.id),
    edges: runtimeEdges,
    note: `exact output of adaptPublishableGenealogy() over ${pub.length} publishable persons / ${rel.length} relations; ${allParentEdges.length} publishable parent relations exist, ${runtimeEdges.length} are materialized into runtime father/mother topology by PUBLISHABLE_RUNTIME_POLICY`,
  };

  // F2: Abraham descendant cone, depth 3 (Abraham -> Isaac -> Jacob -> sons),
  // i.e. the ref09 «Авраам и его семья» family scope, derived from F1 edges only.
  const abrahamV1 = pub.find((p) => p.id === 'abraham--gen-11-26')?.v1Id;
  const children = new Map();
  for (const e of runtimeEdges) {
    if (!children.has(e.from)) children.set(e.from, []);
    children.get(e.from).push(e.to);
  }
  const cone = new Set([abrahamV1]);
  let frontier = [abrahamV1];
  for (let d = 0; d < 3; d++) {
    const next = [];
    for (const id of frontier) for (const c of children.get(id) || []) {
      if (!cone.has(c)) { cone.add(c); next.push(c); }
    }
    frontier = next;
  }
  const F2 = {
    id: 'F2-abraham-cone-d3',
    nodeIds: runtime.map((p) => p.id).filter((id) => cone.has(id)),
    edges: runtimeEdges.filter((e) => cone.has(e.from) && cone.has(e.to)),
    note: `v1Id root ${abrahamV1}, depth-3 descendant cone over runtime father/mother topology`,
  };

  // F3: raw corpus stress over every node that has at least one parent edge.
  const rawIds = new Set(rawP.map((p) => p.id));
  const rawParent = rawE.filter(
    (e) => e.kind === 'parent' && rawIds.has(e.from) && rawIds.has(e.to)
  );
  const used = new Set();
  const rawEdges = [];
  const seenR = new Set();
  for (const e of rawParent) {
    const k = `${e.from}->${e.to}`;
    if (seenR.has(k)) continue;
    seenR.add(k);
    rawEdges.push({ from: e.from, to: e.to });
    used.add(e.from); used.add(e.to);
  }
  const F3 = {
    id: 'F3-raw-connected',
    nodeIds: rawP.map((p) => p.id).filter((id) => used.has(id)),
    edges: rawEdges,
    note: `raw corpus total ${rawP.length} persons; ${rawP.length - used.size} have no parent edge and are excluded (no topology to lay out)`,
  };

  return [F1, F2, F3];
}

/* ---------- engines ---------- */

function layoutDagre(fixture) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: RANKSEP, nodesep: NODESEP, marginx: MARGINX, marginy: MARGINY });
  for (const id of fixture.nodeIds) g.setNode(id, { width: NODE_W, height: NODE_H });
  for (const e of fixture.edges) g.setEdge(e.from, e.to);
  dagre.layout(g);

  const pos = new Map();
  for (const id of fixture.nodeIds) {
    const n = g.node(id);
    pos.set(id, { x: n.x - NODE_W / 2, y: n.y - NODE_H / 2, cx: n.x, cy: n.y });
  }
  const polylines = fixture.edges.map((e) => {
    const pts = (g.edge({ v: e.from, w: e.to })?.points || []).map((p) => [p.x, p.y]);
    if (pts.length < 2) {
      const a = pos.get(e.from), b = pos.get(e.to);
      pts.push([a.cx, a.cy], [b.cx, b.cy]);
    }
    return { from: e.from, to: e.to, pts };
  });
  const gw = g.graph().width, gh = g.graph().height;
  return { pos, polylines, bbox: { w: gw, h: gh } };
}

async function layoutElk(fixture, opts = {}) {
  const elk = new ELK();
  const graph = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': 'DOWN',
      'elk.layered.spacing.nodeNodeBetweenLayers': String(RANKSEP),
      'elk.spacing.nodeNode': String(NODESEP),
      'elk.padding': `[${MARGINY}, ${MARGINX}, ${MARGINY}, ${MARGINX}]`,
      ...opts,
    },
    children: fixture.nodeIds.map((id) => ({ id, width: NODE_W, height: NODE_H })),
    edges: fixture.edges.map((e, i) => ({ id: `e${i}`, sources: [e.from], targets: [e.to] })),
  };
  const res = await elk.layout(graph);
  const byId = new Map(res.children.map((c) => [c.id, c]));
  const pos = new Map();
  for (const id of fixture.nodeIds) {
    const c = byId.get(id);
    pos.set(id, { x: c.x, y: c.y, cx: c.x + NODE_W / 2, cy: c.y + NODE_H / 2 });
  }
  const polylines = res.edges.map((ed, i) => {
    const s = ed.sections?.[0];
    const e = fixture.edges[i];
    let pts;
    if (s) {
      pts = [s.startPoint, ...(s.bendPoints || []), s.endPoint].map((p) => [p.x, p.y]);
    } else {
      const a = pos.get(e.from), b = pos.get(e.to);
      pts = [[a.cx, a.cy], [b.cx, b.cy]];
    }
    return { from: e.from, to: e.to, pts };
  });
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
  for (const p of pos.values()) {
    minx = Math.min(minx, p.x); miny = Math.min(miny, p.y);
    maxx = Math.max(maxx, p.x + NODE_W); maxy = Math.max(maxy, p.y + NODE_H);
  }
  return { pos, polylines, bbox: { w: maxx - minx, h: maxy - miny } };
}

/* ---------- metrics ---------- */

function components(nodeIds, edges) {
  const parent = new Map(nodeIds.map((id) => [id, id]));
  const find = (a) => { while (parent.get(a) !== a) { parent.set(a, parent.get(parent.get(a))); a = parent.get(a); } return a; };
  for (const e of edges) {
    if (!parent.has(e.from) || !parent.has(e.to)) continue;
    const ra = find(e.from), rb = find(e.to);
    if (ra !== rb) parent.set(ra, rb);
  }
  const counts = new Map();
  for (const id of nodeIds) { const r = find(id); counts.set(r, (counts.get(r) || 0) + 1); }
  return { total: counts.size, largest: Math.max(...counts.values()), isolated: [...counts.values()].filter((v) => v === 1).length };
}

function nodeOverlaps(pos) {
  let overlaps = 0;
  const boxes = [...pos.values()].map((p) => ({ x1: p.x, y1: p.y, x2: p.x + NODE_W, y2: p.y + NODE_H }));
  // sweep by x to keep it O(n log n + k)
  boxes.sort((a, b) => a.x1 - b.x1);
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length && boxes[j].x1 < boxes[i].x2; j++) {
      if (boxes[i].y1 < boxes[j].y2 && boxes[j].y1 < boxes[i].y2) overlaps++;
    }
  }
  return overlaps;
}

function properCross(p1, p2, p3, p4) {
  const d = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const d1 = d(p3, p4, p1), d2 = d(p3, p4, p2), d3 = d(p1, p2, p3), d4 = d(p1, p2, p4);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

function segmentCount(pts) {
  let n = 0;
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] !== pts[i - 1][0] || pts[i][1] !== pts[i - 1][1]) n++;
  }
  return Math.max(n, 1);
}

function polylineOf(pts) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] !== pts[i - 1][0] || pts[i][1] !== pts[i - 1][1]) out.push([pts[i - 1], pts[i]]);
  }
  return out.length ? out : [[pts[0], pts[pts.length - 1]]];
}

function crossingStats(polylines, pos) {
  // edge pairs sharing an endpoint are excluded (standard graph-drawing metric)
  let routed = 0, center = 0, totalLen = 0, totalSegs = 0;
  const segs = polylines.map((e) => polylineOf(e.pts));
  const cen = polylines.map((e) => {
    const a = pos.get(e.from), b = pos.get(e.to);
    return [[a.cx, a.cy], [b.cx, b.cy]];
  });
  for (let i = 0; i < polylines.length; i++) {
    let len = 0;
    const si = segs[i];
    for (const [a, b] of si) { len += Math.hypot(b[0] - a[0], b[1] - a[1]); totalSegs++; }
    totalLen += len;
  }
  for (let i = 0; i < polylines.length; i++) {
    for (let j = i + 1; j < polylines.length; j++) {
      const a = polylines[i], b = polylines[j];
      if (a.from === b.from || a.from === b.to || a.to === b.from || a.to === b.to) continue;
      // routed crossings
      const si = segs[i], sj = segs[j];
      let hit = false;
      for (const [p1, p2] of si) {
        for (const [p3, p4] of sj) {
          if (properCross(p1, p2, p3, p4)) { hit = true; break; }
        }
        if (hit) break;
      }
      if (hit) routed++;
      // center-line crossings
      const A = cen[i], B = cen[j];
      if (properCross(A[0], A[1], B[0], B[1])) center++;
    }
  }
  return { crossings_routed: routed, crossings_center: center, routed_length: Math.round(totalLen), routed_segments: totalSegs };
}

function bboxOf(pos) {
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
  for (const p of pos.values()) {
    minx = Math.min(minx, p.x); miny = Math.min(miny, p.y);
    maxx = Math.max(maxx, p.x + NODE_W); maxy = Math.max(maxy, p.y + NODE_H);
  }
  return { w: Math.round(maxx - minx), h: Math.round(maxy - miny), area: Math.round((maxx - minx) * (maxy - miny)) };
}

function positionsHash(pos) {
  const parts = [...pos.entries()].sort().map(([id, p]) => `${id}:${Math.round(p.x)},${Math.round(p.y)}`);
  let h = 0;
  const s = parts.join('|');
  for (let i = 0; i < s.length; i++) { h = (Math.imul(31, h) + s.charCodeAt(i)) | 0; }
  return String(h >>> 0);
}

async function timeRun(fn, runs) {
  const ms = [];
  for (let i = 0; i < runs; i++) {
    const t0 = performance.now();
    await fn();
    ms.push(performance.now() - t0);
  }
  ms.sort((a, b) => a - b);
  return { runs: ms.map((v) => Math.round(v * 100) / 100), median_ms: Math.round(ms[Math.floor(ms.length / 2)] * 100) / 100 };
}

/* ---------- input-order permutations (order-sensitivity control) ---------- */

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function permutations(fixture) {
  const perms = [{ label: 'input-order', nodeIds: fixture.nodeIds, edges: fixture.edges }];
  perms.push({ label: 'reversed', nodeIds: [...fixture.nodeIds].reverse(), edges: [...fixture.edges].reverse() });
  for (const seed of [7, 42, 1337]) {
    const rnd = mulberry32(seed);
    const nodeIds = [...fixture.nodeIds];
    const edges = [...fixture.edges];
    for (let i = nodeIds.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [nodeIds[i], nodeIds[j]] = [nodeIds[j], nodeIds[i]]; }
    for (let i = edges.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [edges[i], edges[j]] = [edges[j], edges[i]]; }
    perms.push({ label: `shuffle-${seed}`, nodeIds, edges });
  }
  return perms;
}

function summarize(values) {
  const s = [...values].sort((a, b) => a - b);
  return {
    values,
    min: s[0],
    median: s[Math.floor(s.length / 2)],
    max: s[s.length - 1],
  };
}

/* ---------- instrument self-test (negative/positive controls) ---------- */

function selftest() {
  const pos = new Map([
    ['a', { cx: 0, cy: 0 }], ['b', { cx: 10, cy: 0 }],
    ['c', { cx: 0, cy: 10 }], ['d', { cx: 10, cy: 10 }],
  ]);
  // control 1: two independent edges that genuinely cross (X shape)
  const x = crossingStats(
    [{ from: 'a', to: 'd', pts: [[0, 0], [10, 10]] },
     { from: 'b', to: 'c', pts: [[10, 0], [0, 10]] }], pos);
  // control 2: shared-endpoint pair must be excluded even though segments cross
  const shared = crossingStats(
    [{ from: 'a', to: 'c', pts: [[0, 0], [0, 10]] },
     { from: 'a', to: 'd', pts: [[0, 0], [10, 10]] }], pos);
  // control 3: endpoint-touching is not a proper crossing
  const touch = crossingStats(
    [{ from: 'a', to: 'b', pts: [[0, 0], [10, 0]] },
     { from: 'c', to: 'd', pts: [[5, 0], [5, 10]] }], pos);
  const pass =
    x.crossings_routed === 1 && x.crossings_center === 1 &&
    shared.crossings_routed === 0 && shared.crossings_center === 0 &&
    touch.crossings_routed === 0 && touch.crossings_center === 0;
  return {
    pass,
    controls: {
      real_crossing_counted: { routed: x.crossings_routed, center: x.crossings_center, expect: 1 },
      shared_endpoint_excluded: { routed: shared.crossings_routed, center: shared.crossings_center, expect: 0 },
      touching_not_counted: { routed: touch.crossings_routed, center: touch.crossings_center, expect: 0 },
    },
  };
}

/* ---------- main ---------- */

const fixtures = await buildFixtures();
const instrument = selftest();
if (!instrument.pass) {
  console.error('INSTRUMENT SELF-TEST FAILED', JSON.stringify(instrument));
  process.exit(2);
}
console.log('instrument self-test: PASS');
const results = {
  meta: {
    generated_at: new Date().toISOString(),
    instrument_selftest: instrument,
    node: process.version,
    platform: `${os.platform()} ${os.arch()} cpus=${os.cpus().length}`,
    node_size: [NODE_W, NODE_H],
    dagre_params: { rankdir: 'TB', ranksep: RANKSEP, nodesep: NODESEP, marginx: MARGINX, marginy: MARGINY },
    elk_params: { algorithm: 'layered', direction: 'DOWN', spacing_nodeNodeBetweenLayers: RANKSEP, spacing_nodeNode: NODESEP, padding: `[${MARGINY},${MARGINX},${MARGINY},${MARGINX}]`, edgeRouting: 'ELK default (orthogonal)' },
    metric_notes: [
      'crossings_routed: proper segment intersections between routed polylines of edge pairs that share no endpoint; one routed crossing counted per edge pair.',
      'crossings_center: same pairs, straight node-center to node-center lines (engine-independent approximation).',
      'Dagre routes via its returned points (smoothstep); ELK via section startPoint/bendPoints/endPoint (orthogonal). Routed counts are therefore routing-scheme dependent; center counts are not.',
      'bbox is the node bounding box (dagre graph width/height equals node extent incl. margins; here reported as node extent for both engines).',
      'Both engines are input-order sensitive: quality is therefore reported across five input orders (input-order, reversed, three seeded shuffles); single-order numbers are shown only as the canonical input-order run.',
    ],
  },
  fixtures: [],
};

for (const f of fixtures) {
  const comp = components(f.nodeIds, f.edges);
  const entry = {
    id: f.id, nodes: f.nodeIds.length, edges: f.edges.length,
    components: comp, note: f.note, engines: {},
    order_sensitivity: {
      method: 'same graph, five input orders (input-order, reversed, three seeded shuffles of nodes+edges); engines receive identical graphs per order',
    },
  };
  const perms = permutations(f);

  for (const [engineName, run] of [
    ['dagre', (fx) => layoutDagre(fx)],
    ['elk_layered', (fx) => layoutElk(fx)],
  ]) {
    // quality across input orders
    const qr = [], qc = [], areas = [], detHashes = [];
    for (const p of perms) {
      const fx = { nodeIds: p.nodeIds, edges: p.edges };
      const lay = await run(fx);
      const st = crossingStats(lay.polylines, lay.pos);
      qr.push(st.crossings_routed);
      qc.push(st.crossings_center);
      areas.push(bboxOf(lay.pos).area);
      detHashes.push(`${p.label}=${positionsHash(lay.pos)}`);
    }
    // canonical-order timing, bbox, overlaps, determinism
    const runs = f.nodes > 500 ? 3 : 5;
    const t = await timeRun(() => run(f), runs);
    const lay = await run(f);
    const st = crossingStats(lay.polylines, lay.pos);
    const lay2 = await run(f);
    entry.engines[engineName] = {
      time: t,
      bbox: bboxOf(lay.pos),
      node_overlaps: nodeOverlaps(lay.pos),
      crossings_routed: st.crossings_routed,
      crossings_center: st.crossings_center,
      routed_length: st.routed_length,
      routed_segments: st.routed_segments,
      deterministic_same_input: positionsHash(lay2.pos) === positionsHash(lay.pos),
      quality_across_orders: {
        crossings_routed: summarize(qr),
        crossings_center: summarize(qc),
        bbox_area: summarize(areas),
        per_order: detHashes,
      },
    };
  }

  const d = entry.engines.dagre.quality_across_orders.crossings_routed;
  const e = entry.engines.elk_layered.quality_across_orders.crossings_routed;
  entry.verdict_routed_crossings_median = { dagre: d.median, elk: e.median, better: d.median < e.median ? 'dagre' : e.median < d.median ? 'elk' : 'tie' };
  console.log(`${entry.id}: nodes=${entry.nodes} edges=${entry.edges} | routed x median over5 orders: dagre=${d.median} [${d.min}-${d.max}] elk=${e.median} [${e.min}-${e.max}] | time d=${entry.engines.dagre.time.median_ms}ms e=${entry.engines.elk_layered.time.median_ms}ms`);

  results.fixtures.push(entry);
}

fs.mkdirSync(path.dirname(outJson), { recursive: true });
fs.writeFileSync(outJson, JSON.stringify(results, null, 2));
console.log(`wrote ${outJson}`);
