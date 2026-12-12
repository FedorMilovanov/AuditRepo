// Replicates src/components/genealogy/layout.ts (current Product runtime) on the
// real publishable projection, then measures geometric quality.
import dagre from '@dagrejs/dagre';
import fs from 'fs';

const P = '/tmp/gb/data/genealogy/v2/publishable/';
const persons = JSON.parse(fs.readFileSync(P + 'persons.json', 'utf8'));
const relations = JSON.parse(fs.readFileSync(P + 'relations.json', 'utf8'));
const NODE_W = 172, NODE_H = 112;

// ---- derive father/mother as the runtime adapter does (publishableAdapter) ----
const parentOf = new Map(); // child -> [parents]
for (const r of relations) {
  if (r.kind === 'parent' || r.kind === 'mother' || r.kind === 'father') {
    if (!parentOf.has(r.to)) parentOf.set(r.to, []);
    parentOf.get(r.to).push({ id: r.from, authority: r.authority, kind: r.kind });
  }
}
// replicate resolveParent(): father first, except jesus through mother.
// The adapter exposes father/mother from the curated v1 fields; the publishable
// relation list itself carries no sex-of-parent field, so we use the child-index
// authority marker as the "maternal" signal, which is what G02 materialized.
function parentsOf(id) {
  const list = parentOf.get(id) || [];
  const biological = list.filter(p => p.kind === 'parent');
  const maternal = biological.filter(p => p.authority === 'curated-v1-children-index');
  const paternal = biological.filter(p => p.authority !== 'curated-v1-children-index');
  return { paternal: paternal.map(p => p.id), maternal: maternal.map(p => p.id), legal: list.filter(p => p.kind === 'legal-parent').map(p => p.id) };
}

function runDagre(includeMaternal) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 });
  for (const p of persons) g.setNode(p.id, { width: NODE_W, height: NODE_H });
  for (const p of persons) {
    const { paternal, maternal, legal } = parentsOf(p.id);
    const ps = [...paternal, ...legal];
    if (includeMaternal) ps.push(...maternal);
    for (const par of ps) if (par !== p.id) g.setEdge(par, p.id);
  }
  dagre.layout(g);
  const pos = {};
  for (const p of persons) { const n = g.node(p.id); pos[p.id] = { x: n.x, y: n.y, rank: n.rank ?? Math.round(n.y) }; }
  return { pos, graph: g.graph(), edgeCount: g.edgeCount() };
}

const base = runDagre(true);

// ---- metrics ----
function crossings(pos, edges) {
  // Count segment-segment crossings between non-adjacent edges, straight-line model.
  const segs = edges.map(e => [pos[e.v], pos[e.w], e]).filter(([a, b]) => a && b);
  const ccw = (a, b, c) => (c.y - a.y) * (b.x - a.x) > (b.y - a.y) * (c.x - a.x);
  const inter = (a, b, c, d) => ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
  let n = 0;
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
    const [a, b] = segs[i], [c, d] = segs[j];
    if (a === c || a === d || b === c || b === d) continue;
    if (inter(a, b, c, d)) n++;
  }
  return n;
}

const edges = [];
for (const p of persons) {
  const { paternal, maternal, legal } = parentsOf(p.id);
  for (const par of [...paternal, ...legal, ...maternal]) edges.push({ v: par, w: p.id });
}

const wx = persons.map(p => base.pos[p.id].x), wy = persons.map(p => base.pos[p.id].y);
const bbox = { w: Math.max(...wx) - Math.min(...wx) + NODE_W, h: Math.max(...wy) - Math.min(...wy) + NODE_H };

// spouse separation measured on real spouse relations
const spouses = relations.filter(r => r.kind === 'spouse');
const sp = spouses.map(r => ({ a: r.from, b: r.to, dx: Math.abs(base.pos[r.from].x - base.pos[r.to].x), dy: Math.abs(base.pos[r.from].y - base.pos[r.to].y) }));

console.log(JSON.stringify({
  persons: persons.length, relations: relations.length, edgesFedToDagre: base.edgeCount,
  bbox, aspect: +(bbox.w / bbox.h).toFixed(3),
  crossings_straight_model: crossings(base.pos, edges),
  spouses: sp.length, spouseSameRank: sp.filter(s => s.dy < 1).length,
  spouseMedianDx: sp.map(s => s.dx).sort((a, b) => a - b)[Math.floor(sp.length / 2)],
  spouseDxOver2NodeWidth: sp.filter(s => s.dx > 2 * NODE_W).length,
  longEdges_over_2ranks: edges.filter(e => (base.pos[e.w].rank ?? 0) - (base.pos[e.v].rank ?? 0) > 1).length,
}, null, 1));

// coupling: children whose two parents are far apart (edge bus would be impossible)
const pairStats = [];
for (const [child, ps] of parentOf) {
  if (ps.length < 2) continue;
  const [a, b] = ps.map(p => p.id);
  pairStats.push({ child, a, b, dx: Math.abs(base.pos[a].x - base.pos[b].x), dy: Math.abs(base.pos[a].y - base.pos[b].y) });
}
console.log('two-parent children:', pairStats.length);
console.log('median parent dx:', pairStats.map(p => p.dx).sort((x, y) => x - y)[Math.floor(pairStats.length / 2)]);
console.log('parents not on same rank:', pairStats.filter(p => p.dy > 1).length);
fs.writeFileSync('/tmp/layout-base.json', JSON.stringify({ pos: base.pos, bbox, edges }, null, 0));
