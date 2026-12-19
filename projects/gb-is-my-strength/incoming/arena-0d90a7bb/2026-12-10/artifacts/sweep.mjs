// RIGOROUS SWEEP: could ANY off-the-shelf layered engine config fix the 75-row ribbon?
// Invariant under test: generation fidelity (a person's row == their genealogical
// generation). Any config that reduces rows below the DAG's longest path does it by
// moving people off their generation, i.e. by breaking the one invariant a biblical
// genealogy cannot break.
import dagre from '@dagrejs/dagre';
import ELK from 'elkjs/lib/elk.bundled.js';
import fs from 'fs';

const P = '/tmp/gb/data/genealogy/v2/publishable/';
const persons = JSON.parse(fs.readFileSync(P + 'persons.json', 'utf8'));
const relations = JSON.parse(fs.readFileSync(P + 'relations.json', 'utf8'));
const NODE_W = 172, NODE_H = 112;
const parentOf = new Map();
for (const r of relations) if (r.kind === 'parent') {
  if (!parentOf.has(r.to)) parentOf.set(r.to, []);
  parentOf.get(r.to).push(r.from);
}

// longest path in the DAG (the semantic generation depth)
const ids = persons.map(p => p.id);
const depth = new Map(ids.map(i => [i, 0]));
for (let it = 0; it < ids.length; it++) {
  let changed = false;
  for (const [c, ps] of parentOf) for (const p of ps) {
    if ((depth.get(p) ?? 0) + 1 > (depth.get(c) ?? 0)) { depth.set(c, depth.get(p) + 1); changed = true; }
  }
  if (!changed) break;
}
const longest = Math.max(...depth.values());
console.log(`DAG longest path (semantic generations): ${longest + 1}`);

const rows = [];
function record(name, pos, extra = {}) {
  const xs = ids.map(i => pos[i].x), ys = ids.map(i => pos[i].y);
  const w = Math.max(...xs) - Math.min(...xs) + NODE_W, h = Math.max(...ys) - Math.min(...ys) + NODE_H;
  const rowCount = new Set(ids.map(i => Math.round(pos[i].y))).size;
  // generation fidelity: does every person sit on a row consistent with their depth?
  const rowByDepth = new Map();
  let violations = 0;
  for (const i of ids) {
    const d = depth.get(i), r = Math.round(pos[i].y);
    if (!rowByDepth.has(d)) rowByDepth.set(d, r);
    else if (rowByDepth.get(d) !== r) violations++;
  }
  const z = Math.min(0.26, 1300 / w, 850 / h);
  rows.push({ name, w: Math.round(w), h: Math.round(h), rows: rowCount, aspect: +(w / h).toFixed(2), fitZoom: +z.toFixed(4), nodePxAtFit: Math.round(NODE_W * z), generationRows: rowByDepth.size, offGenerationPersons: violations, ...extra });
}

// --- dagre rankers ---
for (const ranker of ['network-simplex', 'tight-tree', 'longest-path']) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100, ranker });
  for (const p of persons) g.setNode(p.id, { width: NODE_W, height: NODE_H });
  for (const [c, ps] of parentOf) for (const p of ps) g.setEdge(p, c);
  dagre.layout(g);
  const pos = {}; for (const p of persons) pos[p.id] = { x: g.node(p.id).x, y: g.node(p.id).y };
  record(`dagre/${ranker}`, pos);
}

// --- ELK variants ---
const elk = new ELK();
const edges = [...parentOf].flatMap(([c, ps]) => ps.map((p, i) => ({ id: `${p}->${c}#${i}`, sources: [p], targets: [c] })));
const variants = {
  'elk/layered default': {},
  'elk/layered nodePromotion': { 'elk.layered.nodePromotion.strategy': 'NIKOLOV' },
  'elk/layered compaction+promotion': { 'elk.layered.nodePromotion.strategy': 'NIKOLOV', 'elk.layered.compaction.postCompaction.strategy': 'SPACES' },
  'elk/layered thoroughness=10': { 'elk.layered.thoroughness': '10' },
  'elk/mrtree': { 'elk.algorithm': 'mrtree' },
};
for (const [name, opts] of Object.entries(variants)) {
  const graph = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered', 'elk.direction': 'DOWN',
      'elk.layered.spacing.nodeNodeBetweenLayers': '88', 'elk.spacing.nodeNode': '56',
      'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX', ...opts,
    },
    children: persons.map(p => ({ id: p.id, width: NODE_W, height: NODE_H })),
    edges,
  };
  try {
    const res = await elk.layout(graph);
    const pos = {}; for (const n of res.children) pos[n.id] = { x: n.x + NODE_W / 2, y: n.y + NODE_H / 2 };
    record(name, pos);
  } catch (e) { rows.push({ name, error: String(e).slice(0, 120) }); }
}

console.table(rows);
fs.writeFileSync('/tmp/sweep.json', JSON.stringify(rows, null, 1));
