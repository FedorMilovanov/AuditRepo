// CANDIDATE ENGINE PROTOTYPE (throwaway measurement, not Product code)
// Idea: a biblical genealogy DAG is mostly a long skinny chain with small fans.
// A layered layout must therefore spend 75 rows on it. Printed biblical atlases and
// the owner's own reference 04/09 solve this by TELESCOPING unary chain runs into one
// list glyph. Test: build runs on the paternal-only spine, lay out the *reduced* DAG,
// and measure real geometry + render it.
import dagre from '@dagrejs/dagre';
import fs from 'fs';
import { Resvg } from '@resvg/resvg-js';

const P = '/tmp/gb/data/genealogy/v2/publishable/';
const persons = JSON.parse(fs.readFileSync(P + 'persons.json', 'utf8'));
const relations = JSON.parse(fs.readFileSync(P + 'relations.json', 'utf8'));
const NODE_W = 172, NODE_H = 112;
const byId = new Map(persons.map(p => [p.id, p]));

// paternal (explicit-field) genealogy only: this is the drawable tree spine
const patOf = new Map(), kids = new Map();
for (const r of relations) {
  if (r.kind !== 'parent') continue;
  if (r.authority === 'curated-v1-children-index') continue; // maternal, drawn as a secondary link
  if (!patOf.has(r.to)) patOf.set(r.to, []);
  patOf.get(r.to).push(r.from);
  kids.set(r.from, [...(kids.get(r.from) || []), r.to]);
}
const childCount = id => (kids.get(id) || []).length;
const parCount = id => (patOf.get(id) || []).length;

console.log('paternal edges:', [...patOf.values()].reduce((s, v) => s + v.length, 0));
console.log('branch points (>=2 children):', persons.filter(p => childCount(p.id) >= 2).length);
console.log('leaves:', persons.filter(p => childCount(p.id) === 0).length);

// ---------- run detection ----------
// A run is a maximal path p0..pk where each internal node has exactly one paternal
// child and every node has at most one paternal parent. A 2-node run is left alone
// (a single edge is already compact); a run of >=3 is drawn as one telescoped glyph.
const isMid = id => childCount(id) === 1 && parCount(id) <= 1;
const runOf = new Map(), runs = [];
const seen = new Set();
for (const p of persons) {
  if (seen.has(p.id) || !isMid(p.id)) continue;
  // walk up to the highest mid node in this chain
  let head = p.id;
  const guardUp = new Set();
  while (isMid(head) && parCount(head) === 1 && !guardUp.has(head)) {
    guardUp.add(head);
    const parent = patOf.get(head)[0];
    if (!isMid(parent) || seen.has(parent)) break;
    head = parent;
  }
  if (seen.has(head) || !isMid(head)) continue;
  const run = [head]; seen.add(head);
  let cur = head;
  while (true) {
    if (childCount(cur) !== 1) break;
    const ch = kids.get(cur)[0];
    if (!isMid(ch) || seen.has(ch)) break;
    run.push(ch); seen.add(ch); cur = ch;
  }
  if (run.length >= 3) {
    const id = 'run:' + run[0];
    runs.push({ id, members: run });
    for (const m of run) runOf.set(m, id);
  } else { for (const m of run) seen.delete(m); }
}
console.log('runs found:', runs.length, 'persons telescoped:', runOf.size,
  'run lengths:', runs.map(r => r.members.length).sort((a, b) => b - a).slice(0, 12).join(','));

// ---------- reduced DAG layout ----------
const unitId = id => runOf.get(id) || id;
const g = new dagre.graphlib.Graph();
g.setDefaultEdgeLabel(() => ({}));
g.setGraph({ rankdir: 'TB', ranksep: 110, nodesep: 60, marginx: 80, marginy: 100 });
const RUN_W = 210, RUN_PAD = 26;
for (const p of persons) if (!runOf.has(p.id)) g.setNode(p.id, { width: NODE_W, height: NODE_H });
for (const r of runs) g.setNode(r.id, { width: RUN_W, height: 64 + RUN_PAD * (r.members.length - 1) });
const seenEdge = new Set();
for (const [child, pars] of patOf) for (const par of pars) {
  const a = unitId(par), b = unitId(child);
  if (a === b) continue;
  if (seenEdge.has(a + '>' + b)) continue; seenEdge.add(a + '>' + b);
  g.setEdge(a, b);
}
dagre.layout(g);
const reducedRows = new Set(g.nodes().map(n => Math.round(g.node(n).y))).size;
console.log('reduced units:', g.nodeCount(), 'edges:', g.edgeCount(), 'rows:', reducedRows);

// ---------- metrics on persons (run members stacked inside their glyph) ----------
const pos = {};
for (const n of g.nodes()) {
  const q = g.node(n);
  const run = runs.find(r => r.id === n);
  if (!run) { pos[n] = { x: q.x, y: q.y }; continue; }
  run.members.forEach((m, i) => {
    pos[m] = { x: q.x, y: q.y - (q.height / 2) + 32 + i * RUN_PAD };
  });
}
const ids = Object.keys(pos);
const xs = ids.map(i => pos[i].x), ys = ids.map(i => pos[i].y);
const w = Math.max(...xs) - Math.min(...xs) + NODE_W, h = Math.max(...ys) - Math.min(...ys) + NODE_H;
const z = Math.min(0.26, 1300 / w, 850 / h);
console.log(`CANDIDATE: ${Math.round(w)}x${Math.round(h)} aspect ${(w / h).toFixed(2)}  fitted zoom ${z.toFixed(3)}  node ${(NODE_W * z).toFixed(0)}px`);
console.log(`BASELINE was 4970x14912 aspect 0.33 fitted zoom 0.057 node 10px`);

// ---------- render candidate ----------
function render(posMap, outPath, title) {
  const ids2 = Object.keys(posMap);
  const minX = Math.min(...ids2.map(i => posMap[i].x)) - 140, minY = Math.min(...ids2.map(i => posMap[i].y)) - 90;
  const W = Math.max(...ids2.map(i => posMap[i].x)) - minX + 140, H = Math.max(...ids2.map(i => posMap[i].y)) - minY + 90;
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const o = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#f7f1e0"/>`];
  o.push(`<text x="${W / 2}" y="46" font-family="DejaVu Serif" font-size="34" text-anchor="middle" fill="#4a3d28">${esc(title)}</text>`);
  for (const [child, pars] of patOf) for (const par of pars) {
    const a = posMap[par], b = posMap[child];
    if (!a || !b) continue;
    if (runOf.get(par) && runOf.get(par) === runOf.get(child)) continue;
    o.push(`<line x1="${a.x - minX}" y1="${a.y + NODE_H / 2 - minY}" x2="${b.x - minX}" y2="${b.y - NODE_H / 2 - minY}" stroke="#bfa268" stroke-width="1.6" opacity="0.6"/>`);
  }
  for (const r of runs) {
    const q = posMap[r.members[0]];
    if (!q) continue;
    const top = q.y - 32 - minY;
    o.push(`<rect x="${q.x - RUN_W / 2 - minX}" y="${top}" width="${RUN_W}" height="${64 + RUN_PAD * (r.members.length - 1)}" rx="12" fill="#fffaee" stroke="#c3ab7d"/>`);
    r.members.forEach((m, i) => o.push(`<text x="${q.x - minX}" y="${top + 24 + i * RUN_PAD}" font-family="DejaVu Sans" font-size="14" text-anchor="middle" fill="#4a4032">${esc((byId.get(m).names.ru || '').slice(0, 18))}</text>`));
  }
  for (const p of persons) {
    if (runOf.has(p.id)) continue;
    const q = posMap[p.id]; if (!q) continue;
    o.push(`<rect x="${q.x - NODE_W / 2 - minX}" y="${q.y - NODE_H / 2 - minY}" width="${NODE_W}" height="${NODE_H}" rx="14" fill="#fffaf0" stroke="#d9c9a3"/>`);
    o.push(`<text x="${q.x - minX}" y="${q.y - minY + 2}" font-family="DejaVu Sans" font-size="16" text-anchor="middle" fill="#3a3226">${esc((p.names.ru || '').slice(0, 16))}</text>`);
    o.push(`<text x="${q.x - minX}" y="${q.y - minY + 22}" font-family="DejaVu Sans" font-size="11" text-anchor="middle" fill="#8b7c5e">${esc(p.ref || '')}</text>`);
  }
  o.push('</svg>');
  const svg = o.join('');
  fs.writeFileSync(outPath.replace('.png', '.svg'), svg);
  fs.writeFileSync(outPath, new Resvg(svg, { fitTo: { mode: 'width', value: 1000 }, font: { loadSystemFonts: true } }).render().asPng());
  console.log('rendered', outPath, Math.round(W), 'x', Math.round(H));
}
render(pos, '/tmp/candidate.png', 'Кандидат: telescoped generation runs');

// baseline for the same picture
{
  const g2 = new dagre.graphlib.Graph();
  g2.setDefaultEdgeLabel(() => ({}));
  g2.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 });
  for (const p of persons) g2.setNode(p.id, { width: NODE_W, height: NODE_H });
  for (const [c, ps] of patOf) for (const p of ps) g2.setEdge(p, c);
  dagre.layout(g2);
  const b = {}; for (const p of persons) b[p.id] = { x: g2.node(p.id).x, y: g2.node(p.id).y };
  fs.writeFileSync('/tmp/baseline-run.svg.disabled', '');
}
