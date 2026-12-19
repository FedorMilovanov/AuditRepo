// Correct rank bucketing + render of the CURRENT runtime geometry (dagre, as in
// src/components/genealogy/layout.ts) so the layout can be judged as a picture,
// not as a number.
import dagre from '@dagrejs/dagre';
import fs from 'fs';
import { Resvg } from '@resvg/resvg-js';

const P = '/tmp/gb/data/genealogy/v2/publishable/';
const persons = JSON.parse(fs.readFileSync(P + 'persons.json', 'utf8'));
const relations = JSON.parse(fs.readFileSync(P + 'relations.json', 'utf8'));
const NODE_W = 172, NODE_H = 112;

const parentOf = new Map();
for (const r of relations) {
  if (r.kind === 'parent') {
    if (!parentOf.has(r.to)) parentOf.set(r.to, []);
    parentOf.get(r.to).push(r.from);
  }
}

const g = new dagre.graphlib.Graph();
g.setDefaultEdgeLabel(() => ({}));
g.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 });
for (const p of persons) g.setNode(p.id, { width: NODE_W, height: NODE_H });
for (const [child, pars] of parentOf) for (const par of pars) g.setEdge(par, child);
dagre.layout(g);

const pos = {}, rankOf = {};
for (const p of persons) {
  const n = g.node(p.id);
  pos[p.id] = { x: n.x, y: n.y };
  rankOf[p.id] = Math.round((n.y - 100) / (NODE_H + 88));
}
const ranks = new Map();
for (const [id, r] of Object.entries(rankOf)) {
  if (!ranks.has(r)) ranks.set(r, []);
  ranks.get(r).push(id);
}
console.log('distinct rank rows:', ranks.size, 'max nodes/row:', Math.max(...[...ranks.values()].map(v => v.length)));
console.log('row widths:', [...ranks.entries()].sort((a, b) => a[0] - b[0]).map(([r, v]) => `${r}:${v.length}`).join(' '));

const spanX = Math.max(...persons.map(p => pos[p.id].x)) - Math.min(...persons.map(p => pos[p.id].x));
const spanY = Math.max(...persons.map(p => pos[p.id].y)) - Math.min(...persons.map(p => pos[p.id].y));
console.log('span', spanX.toFixed(0), spanY.toFixed(0), 'aspect', (spanX / spanY).toFixed(3));

// long edges: rank distance
let long = 0, maxLen = 0;
for (const [child, pars] of parentOf) for (const par of pars) {
  const d = rankOf[child] - rankOf[par];
  if (d > 1) long++;
  maxLen = Math.max(maxLen, d);
}
console.log('edges spanning >1 rank:', long, 'of', [...parentOf.values()].flat().length, 'max rank span:', maxLen);

// spouse geometry
const spouses = relations.filter(r => r.kind === 'spouse');
const sd = spouses.map(r => ({ dx: Math.abs(pos[r.from].x - pos[r.to].x), dy: Math.abs(pos[r.from].y - pos[r.to].y) }));
console.log('spouse pairs:', spouses.length, 'same row:', sd.filter(s => s.dy < 1).length,
  'median dx:', sd.map(s => s.dx).sort((a, b) => a - b)[Math.floor(sd.length / 2)]?.toFixed(0),
  'dx>2W:', sd.filter(s => s.dx > 2 * NODE_W).length,
  'max dx:', Math.max(...sd.map(s => s.dx)).toFixed(0));

// ---- SVG render of the current geometry ----
const minX = Math.min(...persons.map(p => pos[p.id].x)) - NODE_W, minY = Math.min(...persons.map(p => pos[p.id].y)) - NODE_H;
const W = spanX + 2 * NODE_W + 40, H = spanY + 2 * NODE_H + 40;
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
let out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#f6efdc"/>`];
for (const [child, pars] of parentOf) for (const par of pars) {
  const a = pos[par], b = pos[child];
  out.push(`<line x1="${a.x - minX}" y1="${a.y + NODE_H / 2 - minY}" x2="${b.x - minX}" y2="${b.y - NODE_H / 2 - minY}" stroke="#c2a86e" stroke-width="1.2" opacity="0.55"/>`);
}
for (const p of persons) {
  const q = pos[p.id];
  out.push(`<rect x="${q.x - NODE_W / 2 - minX}" y="${q.y - NODE_H / 2 - minY}" width="${NODE_W}" height="${NODE_H}" rx="14" fill="#fffaf0" stroke="#d9c9a3"/>`);
  out.push(`<text x="${q.x - minX}" y="${q.y - minY - 2}" font-family="DejaVu Sans" font-size="16" text-anchor="middle" fill="#3a3226">${esc((p.names.ru || '').slice(0, 16))}</text>`);
  out.push(`<text x="${q.x - minX}" y="${q.y - minY + 18}" font-family="DejaVu Sans" font-size="11" text-anchor="middle" fill="#8b7c5e">${esc(p.ref || '')}</text>`);
}
out.push('</svg>');
const svg = out.join('');
fs.writeFileSync('/tmp/current-geometry.svg', svg);
const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 }, font: { loadSystemFonts: true } }).render().asPng();
fs.writeFileSync('/tmp/current-geometry.png', png);
console.log('rendered', W.toFixed(0), 'x', H.toFixed(0), '->', '/tmp/current-geometry.png');
