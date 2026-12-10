// EXPERIMENT: does modelling a marriage as a first-class "couple vertex"
// (union node) change the geometry budget? This is the central structural
// question for a genealogy engine: parent pairs are a *junction*, not two
// independent rank edges.
import dagre from '@dagrejs/dagre';
import fs from 'fs';

const P = '/tmp/gb/data/genealogy/v2/publishable/';
const persons = JSON.parse(fs.readFileSync(P + 'persons.json', 'utf8'));
const relations = JSON.parse(fs.readFileSync(P + 'relations.json', 'utf8'));
const NODE_W = 172, NODE_H = 112;

const byId = new Map(persons.map(p => [p.id, p]));
const parentOf = new Map();
for (const r of relations) {
  if (r.kind === 'parent') {
    if (!parentOf.has(r.to)) parentOf.set(r.to, []);
    parentOf.get(r.to).push(r.from);
  }
}

function stats(g, ids) {
  const pos = {};
  for (const id of ids) { const n = g.node(id); if (n) pos[id] = { x: n.x, y: n.y, w: n.width, h: n.height }; }
  const xs = Object.values(pos).map(p => p.x), ys = Object.values(pos).map(p => p.y);
  const spanX = Math.max(...xs) - Math.min(...xs), spanY = Math.max(...ys) - Math.min(...ys);
  return { spanX: Math.round(spanX), spanY: Math.round(spanY), aspect: +(spanX / spanY).toFixed(3), rows: new Set(Object.values(pos).map(p => Math.round(p.y))).size };
}

// ---------- A: current model (person vertices) ----------
function runPersonModel() {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 });
  for (const p of persons) g.setNode(p.id, { width: NODE_W, height: NODE_H });
  for (const [child, pars] of parentOf) for (const par of pars) g.setEdge(par, child);
  dagre.layout(g);
  const pos = {}; for (const p of persons) { const n = g.node(p.id); pos[p.id] = { x: n.x, y: n.y }; }
  return { g, pos };
}

// ---------- B: couple-vertex model ----------
// Each marriage becomes one union vertex sized as the couple block. Children hang
// from the union; a person's own union hangs from the union of their parents.
function runCoupleModel(expand) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: expand ? 110 : 88, nodesep: 48, marginx: 80, marginy: 100 });

  const spouseOf = new Map();
  for (const r of relations.filter(r => r.kind === 'spouse')) {
    if (!spouseOf.has(r.from)) spouseOf.set(r.from, []);
    if (!spouseOf.has(r.to)) spouseOf.set(r.to, []);
    spouseOf.get(r.from).push(r.to); spouseOf.get(r.to).push(r.from);
  }
  // union per person = sorted spouse group (single-spouse corpus)
  const unionOf = new Map();
  const unions = new Map();
  for (const p of persons) {
    const sp = (spouseOf.get(p.id) || []).slice().sort();
    const key = sp.length ? [p.id, ...sp].sort().join('+') : p.id;
    unionOf.set(p.id, key);
    if (!unions.has(key)) unions.set(key, [p.id, ...sp]);
  }
  for (const [key, members] of unions) {
    const w = expand ? NODE_W * members.length + 24 * (members.length - 1) : NODE_W;
    g.setNode('u:' + key, { width: w, height: NODE_H });
  }
  let dangling = 0;
  for (const [child, pars] of parentOf) {
    const childUnion = 'u:' + unionOf.get(child);
    // group the child's parents into their unions; a child normally hangs from one union
    const pu = [...new Set(pars.map(p => 'u:' + unionOf.get(p)))];
    for (const u of pu) if (u !== childUnion) g.setEdge(u, childUnion);
    if (pu.length === 0) dangling++;
  }
  dagre.layout(g);
  const pos = {};
  for (const [key, members] of unions) {
    const n = g.node('u:' + key);
    members.forEach((m, i) => { pos[m] = { x: n.x - (members.length - 1) * (NODE_W + 24) / 2 + i * (NODE_W + 24), y: n.y }; });
  }
  return { g, pos, unionCount: unions.size };
}

const A = runPersonModel();
const B = runCoupleModel(true);

function edgeLen(pos, model) {
  const lens = [];
  for (const [child, pars] of parentOf) {
    if (model === 'person') for (const par of pars) lens.push(Math.hypot(pos[child].x - pos[par].x, pos[child].y - pos[par].y));
    else {
      // couple model: distance from the parent union centre to the child union centre
      const pc = pars.reduce((a, p) => ({ x: a.x + pos[p].x / pars.length, y: a.y + pos[p].y / pars.length }), { x: 0, y: 0 });
      lens.push(Math.hypot(pos[child].x - pc.x, pos[child].y - pc.y));
    }
  }
  lens.sort((a, b) => a - b);
  return { median: Math.round(lens[Math.floor(lens.length / 2)]), mean: Math.round(lens.reduce((a, b) => a + b, 0) / lens.length), max: Math.round(lens[lens.length - 1]) };
}

const sa = stats(A.g, persons.map(p => p.id));
const sb = stats(B.g, [...B.g.nodes()]);
console.log('A person-vertex model:', JSON.stringify(sa), 'edgeLen', JSON.stringify(edgeLen(A.pos, 'person')));
console.log('B couple-vertex model:', JSON.stringify(sb), 'edgeLen', JSON.stringify(edgeLen(B.pos, 'couple')));
console.log('area A:', (sa.spanX * sa.spanY / 1e6).toFixed(1), 'M px^2   area B:', (sb.spanX * sb.spanY / 1e6).toFixed(1), 'M px^2');

// spouse adjacency check in couple model
const sp = relations.filter(r => r.kind === 'spouse');
const dy = sp.map(r => Math.abs(B.pos[r.from].y - B.pos[r.to].y));
const dx = sp.map(r => Math.abs(B.pos[r.from].x - B.pos[r.to].x));
console.log('couple model spouses: same row', dy.filter(d => d < 1).length + '/' + sp.length,
  'gap px', [...new Set(dx.map(d => Math.round(d)))].sort((a, b) => a - b).join(','));

fs.writeFileSync('/tmp/posB.json', JSON.stringify(B.pos));
fs.writeFileSync('/tmp/posA.json', JSON.stringify(A.pos));
