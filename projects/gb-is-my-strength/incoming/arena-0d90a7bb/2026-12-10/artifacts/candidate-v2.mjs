// CANDIDATE v2 — typed runs.
// v1 (report §5) telescoped every unary chain equally. Measurement now shows 40 of 84
// telescoped rows are the Luke 3 / Matthew 1 name list with 6/40 substantive entries.
// v2 splits the grammar into two glyph classes:
//   NARRATIVE run  -> vertical telescoped list (1 row per generation)
//   TEXTUAL SEQUENCE -> compact multi-column block (k generations per row)
// and measures the resulting composition.
import dagre from '@dagrejs/dagre';
import fs from 'fs';
import { Resvg } from '@resvg/resvg-js';

const P = '/tmp/gb/data/genealogy/v2/publishable/';
const persons = JSON.parse(fs.readFileSync(P + 'persons.json', 'utf8'));
const relations = JSON.parse(fs.readFileSync(P + 'relations.json', 'utf8'));
const byId = new Map(persons.map(p => [p.id, p]));
const NODE_W = 172, NODE_H = 112;

const patOf = new Map(), kids = new Map();
for (const r of relations) {
  if (r.kind !== 'parent') continue;
  if (r.authority === 'curated-v1-children-index') continue;
  if (!patOf.has(r.to)) patOf.set(r.to, []);
  patOf.get(r.to).push(r.from);
  kids.set(r.from, [...(kids.get(r.from) || []), r.to]);
}
const cc = id => (kids.get(id) || []).length, pc = id => (patOf.get(id) || []).length;
const isMid = id => cc(id) === 1 && pc(id) <= 1;
const hasSig = p => !!(p.significance && p.significance.trim().length > 20);

const runs = [], runOf = new Map(), seen = new Set();
for (const p of persons) {
  if (seen.has(p.id) || !isMid(p.id)) continue;
  let head = p.id; const g = new Set();
  while (isMid(head) && pc(head) === 1 && !g.has(head)) { g.add(head); const par = patOf.get(head)[0]; if (!isMid(par) || seen.has(par)) break; head = par; }
  if (seen.has(head) || !isMid(head)) continue;
  const run = [head]; seen.add(head);
  let cur = head;
  while (cc(cur) === 1) { const ch = kids.get(cur)[0]; if (!isMid(ch) || seen.has(ch)) break; run.push(ch); seen.add(ch); cur = ch; }
  if (run.length >= 3) {
    const sig = run.filter(m => hasSig(byId.get(m))).length;
    const kind = sig / run.length < 0.25 ? 'sequence' : 'narrative';
    const r = { id: 'run:' + run[0], members: run, kind };
    runs.push(r);
    for (const m of run) runOf.set(m, r.id);
  } else run.forEach(m => seen.delete(m));
}
const SEQ_COLS = 4, SEQ_ROW = 30, SEQ_GAP = 6;
const NAR_ROW = 30, NAR_GAP = 6;

function glyphSize(r) {
  if (r.kind === 'sequence') {
    const rows = Math.ceil(r.members.length / SEQ_COLS);
    return { w: 250, h: rows * SEQ_ROW + 34, rows };
  }
  return { w: 210, h: r.members.length * NAR_ROW + 30, rows: r.members.length };
}

const g = new dagre.graphlib.Graph();
g.setDefaultEdgeLabel(() => ({}));
g.setGraph({ rankdir: 'TB', ranksep: 120, nodesep: 70, marginx: 80, marginy: 100 });
for (const p of persons) if (!runOf.has(p.id)) g.setNode(p.id, { width: NODE_W, height: NODE_H });
for (const r of runs) { const s = glyphSize(r); g.setNode(r.id, { width: s.w, height: s.h }); }
const unit = id => runOf.get(id) || id;
const seenE = new Set();
for (const [c, ps] of patOf) for (const p of ps) {
  const a = unit(p), b = unit(c);
  if (a === b || seenE.has(a + '>' + b)) continue;
  seenE.add(a + '>' + b); g.setEdge(a, b);
}
dagre.layout(g);
const rows = new Set(g.nodes().map(n => Math.round(g.node(n).y))).size;

const pos = {}, centre = {};
for (const n of g.nodes()) {
  const q = g.node(n);
  centre[n] = { x: q.x, y: q.y };
  const run = runs.find(r => r.id === n);
  if (!run) { pos[n] = { x: q.x, y: q.y }; continue; }
  const s = glyphSize(run);
  run.members.forEach((m, i) => {
    if (run.kind === 'sequence') {
      const col = i % SEQ_COLS, row = Math.floor(i / SEQ_COLS);
      pos[m] = { x: q.x - s.w / 2 + 14 + col * ((s.w - 28) / SEQ_COLS), y: q.y - s.h / 2 + 26 + row * SEQ_ROW };
    } else {
      pos[m] = { x: q.x, y: q.y - s.h / 2 + 24 + i * NAR_ROW };
    }
  });
}
const ids = Object.keys(pos);
const xs = ids.map(i => pos[i].x), ys = ids.map(i => pos[i].y);
const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
const W = maxX - minX + 260, H = maxY - minY + 200;
const z = Math.min(0.26, 1300 / W, 850 / H);
console.log('runs:', runs.map(r => `${r.kind}:${r.members.length}`).join(' '));
console.log(`CANDIDATE v2 bbox ${Math.round(W)}x${Math.round(H)} aspect ${(W / H).toFixed(2)} rows ${rows} fitZoom ${z.toFixed(3)} card ${(NODE_W * z).toFixed(0)}px`);
console.log('v1 was 4455x5568 aspect 0.80 rows 20 fitZoom 0.153 card 26px');
console.log('baseline 4970x14912 aspect 0.33 fitZoom 0.057 card 10px');
console.log(`sequence rows saved: ${runs.filter(r => r.kind === 'sequence').reduce((s, r) => s + r.members.length - Math.ceil(r.members.length / SEQ_COLS), 0)}`);

// render
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const o = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#f7f1e0"/>`];
const tx = x => x - minX + 130, ty = y => y - minY + 100;
for (const [c, ps] of patOf) for (const p of ps) {
  if (!pos[p] || !pos[c] || unit(p) === unit(c)) continue;
  o.push(`<line x1="${tx(pos[p].x).toFixed(1)}" y1="${ty(pos[p].y + 14).toFixed(1)}" x2="${tx(pos[c].x).toFixed(1)}" y2="${ty(pos[c].y - 14).toFixed(1)}" stroke="#c2a86e" stroke-width="1.3" opacity="0.55"/>`);
}
for (const r of runs) {
  const c = centre[r.id], s = glyphSize(r);
  const seq = r.kind === 'sequence';
  const gx = tx(c.x) - s.w / 2, gy = ty(c.y) - s.h / 2;
  o.push(`<rect x="${gx.toFixed(1)}" y="${gy.toFixed(1)}" width="${s.w}" height="${s.h}" rx="${seq ? 8 : 10}" fill="${seq ? '#f4f7fb' : '#fffaee'}" stroke="${seq ? '#9fb4c9' : '#c3ab7d'}"${seq ? ' stroke-dasharray="5 4"' : ''}/>`);
  o.push(`<text x="${(gx + 10).toFixed(1)}" y="${(gy + 15).toFixed(1)}" font-family="DejaVu Sans" font-size="${seq ? 10 : 11}" fill="${seq ? '#5b7893' : '#8a6a30'}">${seq ? `Лк 3 · последовательность · ${r.members.length} имён` : `${r.members.length} поколений`}</text>`);
  r.members.forEach((m, i) => {
    const p = byId.get(m), q2 = pos[m];
    const label = (p.names.ru || '').slice(0, seq ? 13 : 18);
    o.push(`<text x="${tx(q2.x).toFixed(1)}" y="${ty(q2.y).toFixed(1)}" font-family="DejaVu Sans" font-size="${seq ? 10 : 13}" fill="#3a3226">${esc(label)}</text>`);
  });
}
for (const p of persons) {
  if (runOf.has(p.id)) continue;
  const q = pos[p.id];
  o.push(`<rect x="${(tx(q.x) - NODE_W / 2).toFixed(1)}" y="${(ty(q.y) - NODE_H / 2).toFixed(1)}" width="${NODE_W}" height="${NODE_H}" rx="12" fill="#fffaf0" stroke="#d9c9a3"/>`);
  o.push(`<text x="${tx(q.x).toFixed(1)}" y="${(ty(q.y) + 2).toFixed(1)}" font-family="DejaVu Sans" font-size="15" text-anchor="middle" fill="#3a3226">${esc((p.names.ru || '').slice(0, 16))}</text>`);
  o.push(`<text x="${tx(q.x).toFixed(1)}" y="${(ty(q.y) + 20).toFixed(1)}" font-family="DejaVu Sans" font-size="10" text-anchor="middle" fill="#8b7c5e">${esc((p.ref || '').slice(0, 18))}</text>`);
}
o.push('</svg>');
const svg = o.join('');
fs.writeFileSync('/tmp/candidate-v2.svg', svg);
fs.writeFileSync('/tmp/candidate-v2.png', new Resvg(svg, { fitTo: { mode: 'width', value: 1100 }, font: { loadSystemFonts: true } }).render().asPng());
console.log('wrote /tmp/candidate-v2.png');
