// fitOverview() does NOT fit the whole corpus: it fits overviewIds() (here the five
// COSMIC_ANCHORS), then clamps to the same 0.26 cap. Recompute the real initial view.
import fs from 'fs';
import { Resvg } from '@resvg/resvg-js';

const P = '/tmp/gb/data/genealogy/v2/publishable/';
const persons = JSON.parse(fs.readFileSync(P + 'persons.json', 'utf8'));
const relations = JSON.parse(fs.readFileSync(P + 'relations.json', 'utf8'));
const pos = JSON.parse(fs.readFileSync('/tmp/posA.json', 'utf8'));
const COSMIC = ['adam', 'noah', 'abram', 'david', 'jesus'];
const v1 = persons.filter(p => pos[p.id]);
const byV1 = new Map(persons.map(p => [p.v1Id, p]));
const anchors = COSMIC.map(a => byV1.get(a)).filter(p => p && pos[p.id]);
const NODE_W = 172, NODE_H = 112, CAP = 0.26, MIN = 0.01;
const VW = 1300, VH = 850;

const ax = anchors.map(p => pos[p.id].x), ay = anchors.map(p => pos[p.id].y);
const minX = Math.min(...ax), maxX = Math.max(...ax), minY = Math.min(...ay), maxY = Math.max(...ay);
const zw = (VW - 192) / (maxX - minX), zh = (VH - 64) / (maxY - minY);
const zoom = Math.max(MIN, Math.min(CAP, zw, zh));
console.log('anchor world bbox:', Math.round(maxX - minX), 'x', Math.round(maxY - minY));
console.log(`fitGenealogyView(anchors) -> zoom ${zoom.toFixed(4)}  (raw width-fit ${zw.toFixed(3)}, height-fit ${zh.toFixed(3)}, cap ${CAP})`);
console.log('clamped by cap:', Math.abs(zoom - CAP) < 1e-9);
const level = zoom < 0.3 ? 0 : zoom < 0.7 ? 1 : 2;
console.log('=> detail level L' + level);
const scale = 1 / zoom, bw = 144 * scale, bh = 44 * scale;
console.log(`label box ${bw.toFixed(0)}x${bh.toFixed(0)} world = 144x44 px on screen`);
// visibility test (level 0: only COSMIC candidates)
const ov = (a, b, gap = 0) => a.x < b.x + b.width + gap && a.x + a.width + gap > b.x && a.y < b.y + b.height + gap && a.y + a.height + gap > b.y;
const occ = [], vis = [];
for (const p of anchors) {
  const x = pos[p.id].x, y = pos[p.id].y;
  const b = { x: x - NODE_W / 2, y: y - NODE_H / 2, width: NODE_W, height: NODE_H };
  if (occ.some(o => ov(b, o, 8 * scale))) continue;
  occ.push(b); vis.push(p.names.ru);
}
console.log(`visible at L0: ${vis.length}/${anchors.length} -> ${vis.join(', ')}`);
console.log('=> live page reported "Показано 3 из 154";', vis.length === 3 ? 'MATCH' : 'MISMATCH');

// render the true initial view
const tx = x => VW / 2 + (x - (minX + maxX) / 2) * zoom;
const ty = y => VH / 2 + (y - (minY + maxY) / 2) * zoom;
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const o = [`<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="0 0 ${VW} ${VH}"><rect width="100%" height="100%" fill="#f7f1e0"/>`];
const m = new Map(); for (const r of relations) if (r.kind === 'parent') m.set(r.to, [...(m.get(r.to) || []), r.from]);
for (const [ch, ps] of m) for (const par of ps) if (pos[par] && pos[ch])
  o.push(`<line x1="${tx(pos[par].x).toFixed(1)}" y1="${ty(pos[par].y).toFixed(1)}" x2="${tx(pos[ch].x).toFixed(1)}" y2="${ty(pos[ch].y).toFixed(1)}" stroke="#dccbaa" stroke-width="0.7" opacity="0.45"/>`);
for (const p of v1) {
  const q = pos[p.id];
  if (!vis.includes(p.names.ru)) { o.push(`<circle cx="${tx(q.x).toFixed(1)}" cy="${ty(q.y).toFixed(1)}" r="1.6" fill="#b49f74" opacity="0.55"/>`); }
}
for (const p of anchors) {
  if (!vis.includes(p.names.ru)) continue;
  const q = pos[p.id], cx = tx(q.x), cy = ty(q.y);
  o.push(`<rect x="${(cx - 72).toFixed(1)}" y="${(cy - 22).toFixed(1)}" width="144" height="44" rx="10" fill="#fffaf0" stroke="#d4a857"/>`);
  o.push(`<text x="${cx.toFixed(1)}" y="${(cy + 6).toFixed(1)}" font-family="DejaVu Serif" font-size="16" text-anchor="middle" fill="#3a3226">${esc(p.names.ru)}</text>`);
}
o.push(`<text x="20" y="26" font-family="DejaVu Sans" font-size="12" fill="#8a7a5a">Reproduced live initial view, desktop 1300x850 canvas. zoom ${zoom.toFixed(3)} -> L${level}; fit is clamped by OVERVIEW_MAX_ZOOM=0.26, not by content. Visible: ${vis.length} of 154 published persons.</text>`);
o.push('</svg>');
fs.writeFileSync('/tmp/initial-view.svg', o.join(''));
fs.writeFileSync('/tmp/initial-view.png', new Resvg(o.join(''), { font: { loadSystemFonts: true } }).render().asPng());
console.log('wrote /tmp/initial-view.png');
