/**
 * l0v2.mjs — wave 6, final: L0 composition over the CERTIFIED corpus.
 * Three scene primitives (card / run glyph / cluster glyph), proven in wave 5.
 *
 * Discipline: every person is counted ONCE. Anchors and runs claim their members
 * first, then clusters claim the remainder by specificity (smallest first), so no
 * name is drawn twice and the coverage number cannot be inflated by overlap.
 *
 * Measured facts this render depends on (see evidence/14):
 *   certified 154 · spine 76 (100 % certified) · 10 anchors
 *   4 runs containing 68 persons · clusters are an OVERLAPPING cover
 *   (121 of 143 clustered persons sit in >=2 clusters, 83 in 3, max 4)
 */
import fs from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const P = process.argv[2] || '/tmp/gb4';
const OUT = process.argv[3] || '.';

const v1 = JSON.parse(fs.readFileSync(`${P}/data/genealogy/genealogy.json`, 'utf8'));
const pub = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/publishable/persons.json`, 'utf8'));
const spine = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/spine.json`, 'utf8')).chain;
const clusters = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/groups.json`, 'utf8')).clusters;

const v1ByV2 = Object.fromEntries(pub.map(p => [p.id, p.v1Id]));
const v2ByV1 = Object.fromEntries(pub.map(p => [p.v1Id, p.id]));
const V = Object.fromEntries(v1.persons.map(p => [p.id, p]));
const nameOf = id => V[id]?.name?.ru || id;
const ERAS = v1.eras;
const eraOf = v => V[v]?.era || 'patriarchs';
const eraName = e => ERAS.find(x => x.id === e)?.name || e;
const eraColor = e => ERAS.find(x => x.id === e)?.color || '#b8912f';

// ── 1. Spine: anchors + maximal runs between them ────────────────────────────
// Anchor identity must come from the spine's stable KEY, not a v1 id: the v1 id
// for Abraham is 'abram', so id-based matching silently dropped him and folded
// him into the run he should have terminated (found by looking at the render).
// Exact keys, not prefixes: 'Judah@' matches both Judah@Gen.29.35 (the patriarch)
// and Judah@Luk.3.30 (a different man 40 generations later). Prefix matching drew
// two "Иуда" anchors in the first render.
const ANCHOR_KEYS = new Set(['Adam@Gen.2.19','Noah@Gen.5.29','Shem@Gen.5.32','Abraham@Gen.11.26',
  'Isaac@Gen.17.19','Israel@Gen.25.26','Judah@Gen.29.35','David@Rut.4.17','Solomon@2Sa.5.14','Jesus@Isa.7.14']);
const anchorV2 = new Set(spine.filter(c => ANCHOR_KEYS.has(c.key)).map(c => c.id));
const anchors = [], runs = [];
let cur = null;
for (const c of spine) {
  if (anchorV2.has(c.id)) { anchors.push(c.id); if (cur) { runs.push(cur); cur = null; } }
  else (cur ??= { ids: [] }).ids.push(c.id);
}
if (cur) runs.push(cur);
for (const r of runs) {
  r.n = r.ids.length;
  r.from = nameOf(v1ByV2[r.ids[0]]);
  r.to = nameOf(v1ByV2[r.ids[r.ids.length - 1]]);
}
const claimed = new Set(anchors);
for (const r of runs) for (const id of r.ids) claimed.add(id);

// ── 2. Clusters over the REMAINDER, specificity first, no double counting ────
const certCount = c => c.members.filter(m => pub.some(p => p.id === m)).length;
const mats = v1.persons.filter(p => p.role === 'matriarch')
  .map(p => v2ByV1[p.id]).filter(id => id && !claimed.has(id));
const glyphDefs = [
  ...clusters.map(c => ({ id: c.id, title: c.titleRu, ids: c.members.filter(m => pub.some(p => p.id === m)) }))
    .sort((a, b) => a.ids.length - b.ids.length),
  { id: 'matriarchs', title: 'Женские фигуры', ids: mats },
];
const glyphs = [];
for (const g of glyphDefs) {
  const take = g.ids.filter(id => !claimed.has(id));
  if (!take.length) continue;
  for (const id of take) claimed.add(id);
  glyphs.push({ ...g, n: take.length, names: take.map(id => pub.find(p => p.id === id).names.ru) });
}

const all = pub.map(p => p.v1Id);
const covered = all.filter(v => claimed.has(v2ByV1[v]));
const missing = all.filter(v => !claimed.has(v2ByV1[v]));
const stats = {
  certified: all.length, anchors: anchors.length,
  runPersons: runs.reduce((s, r) => s + r.n, 0), runCount: runs.length,
  glyphPersons: glyphs.reduce((s, g) => s + g.n, 0), glyphCount: glyphs.length,
  covered: covered.length, coveragePct: +(100 * covered.length / all.length).toFixed(1),
  unaccounted: missing.map(nameOf),
};
console.log(JSON.stringify(stats, null, 1));

// ── 3. Render ────────────────────────────────────────────────────────────────
const W = 1400, H = 900;
const C = { bg:'#faf6ee', ink:'#3b3228', muted:'#7a6a55', gold:'#b8912f', soft:'#e8d5a0',
  line:'#c9b48f', card:'#fffdf8', cardLine:'#d9c8a8', group:'#fdf6e6', groupLine:'#d9b96b',
  run:'#f4efe2', runLine:'#cfb98d' };
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const out = [];

// spine column
const SX = 430, AW = 236, AH = 44, RW = 258, RH = 30, TOP = 104, GAP = 9;
let y = TOP;
const seq = [];
{ // interleave anchors with the run that follows them
  let ri = 0;
  for (let i = 0; i < anchors.length; i++) {
    seq.push({ kind: 'a', id: anchors[i], y, h: AH }); y += AH + GAP;
    const run = runs[ri];
    if (run && (i + 1 >= anchors.length || spine.findIndex(c => c.id === run.ids[0]) < spine.findIndex(c => c.id === anchors[i + 1]))) {
      seq.push({ kind: 'r', run, y, h: RH }); y += RH + GAP; ri++;
    }
  }
}
// era bands behind the anchors
for (const p of seq) {
  if (p.kind !== 'a') continue;
  const e = eraOf(v1ByV2[p.id]);
  out.push(`<rect x="30" y="${p.y - 3}" width="${SX - 30 - AW / 2 - 8}" height="${p.h + 6}" fill="${eraColor(e)}" opacity="0.10"/>`);
  out.push(`<text x="38" y="${p.y + p.h / 2 + 3.5}" font-family="system-ui" font-size="9.5" fill="${C.muted}">${esc(eraName(e))}</text>`);
}
for (let i = 0; i < seq.length - 1; i++) out.push(`<path d="M${SX},${seq[i].y + seq[i].h} L${SX},${seq[i + 1].y}" stroke="${C.line}" stroke-width="1.3"/>`);
for (const p of seq) {
  if (p.kind === 'a') {
    const v = v1ByV2[p.id];
    out.push(`<g><rect x="${SX - AW/2}" y="${p.y}" width="${AW}" height="${AH}" rx="7" fill="${C.card}" stroke="${C.gold}" stroke-width="1.3"/>
    <rect x="${SX - AW/2}" y="${p.y}" width="3.5" height="${AH}" rx="1.7" fill="${eraColor(eraOf(v))}"/>
    <text x="${SX - AW/2 + 13}" y="${p.y + 20}" font-family="Georgia,serif" font-size="14.5" fill="${C.ink}">${esc(nameOf(v))}${['david','jesus'].includes(v) ? ' ★' : ''}</text>
    <text x="${SX + AW/2 - 10}" y="${p.y + 20}" text-anchor="end" font-family="system-ui" font-size="9" fill="#b6a789">${esc((V[v].chronology?.mt?.birthAM != null) ? 'AM ' + V[v].chronology.mt.birthAM : '')}</text></g>`);
  } else {
    const r = p.run;
    out.push(`<g><rect x="${SX - RW/2}" y="${p.y}" width="${RW}" height="${RH}" rx="15" fill="${C.run}" stroke="${C.runLine}" stroke-width="1" stroke-dasharray="4 3"/>
    <text x="${SX - RW/2 + 12}" y="${p.y + RH/2 + 3.5}" font-family="system-ui" font-size="9" fill="${C.muted}">${r.n} пок.</text>
    <text x="${SX + RW/2 - 12}" y="${p.y + RH/2 + 3.5}" text-anchor="end" font-family="Georgia,serif" font-size="10" fill="${C.ink}">${esc(r.from)} → ${esc(r.to)}</text></g>`);
  }
}

// glyph grid: 2 columns to the right of the spine
const GX0 = 640, GY0 = TOP, TIER = 2;
const TW = 350, TX = [GX0, GX0 + TW + 14];
const placed = glyphs.slice(0, 8);
const rowH = [];
placed.forEach((g, i) => {
  const col = i % TIER, row = Math.floor(i / TIER);
  const show = g.names.slice(0, 6);
  const th = 40 + Math.ceil(show.length / 3) * 21 + (g.n > show.length ? 4 : 0);
  (rowH[row] ??= 0); rowH[row] = Math.max(rowH[row], th);
  g._col = col; g._row = row; g._h = th; g._show = show;
});
const rowY = []; let ry = GY0;
for (let r = 0; r < rowH.length; r++) { rowY[r] = ry; ry += rowH[r] + 12; }
for (const g of placed) {
  const x = TX[g._col], yy = rowY[g._row];
  const pills = g._show.map((nm, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const pw = (TW - 24 - 12) / 3, px = x + 12 + col * (pw + 6), py = yy + 32 + row * 21;
    return `<rect x="${px}" y="${py}" width="${pw}" height="17" rx="8.5" fill="#fffdf8" stroke="${C.cardLine}" stroke-width="0.8"/>
    <text x="${px + pw/2}" y="${py + 12}" text-anchor="middle" font-family="system-ui" font-size="9" fill="${C.ink}">${esc(nm)}</text>`;
  }).join('');
  const more = g.n > g._show.length
    ? `<text x="${x + TW - 12}" y="${yy + 20}" text-anchor="end" font-family="system-ui" font-size="9.5" fill="${C.gold}">+${g.n - g._show.length}</text>` : '';
  out.push(`<g><rect x="${x}" y="${yy}" width="${TW}" height="${g._h}" rx="8" fill="${C.group}" stroke="${C.groupLine}" stroke-width="1.1"/>
  <text x="${x + 12}" y="${yy + 19}" font-family="Georgia,serif" font-size="12.5" fill="${C.gold}">${esc(g.title)}</text>
  <text x="${x + 12}" y="${yy + 19}" font-family="system-ui" font-size="9" fill="${C.muted}"></text>${more}${pills}</g>`);
  const near = seq.filter(p => p.kind === 'a').reduce((best, p) => Math.abs(p.y + p.h/2 - (yy + g._h/2)) < Math.abs(best.y + best.h/2 - (yy + g._h/2)) ? p : best);
  out.push(`<path d="M${SX + AW/2},${near.y + near.h/2} C${SX + AW/2 + 50},${near.y + near.h/2} ${x - 40},${yy + g._h/2} ${x},${yy + g._h/2}" stroke="${C.line}" stroke-width="0.9" fill="none" opacity="0.45"/>`);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<text x="38" y="50" font-family="Georgia,serif" font-size="26" fill="${C.ink}">Обзор · вся карта</text>
<text x="38" y="72" font-family="system-ui" font-size="11" fill="${C.muted}">${stats.certified} сертифицированных персон · покрыто ${stats.covered} (${stats.coveragePct}%) · ${stats.anchors} якорей · ${stats.runCount} свёрнутых линий (${stats.runPersons} чел.) · ${stats.glyphCount} глифов (${stats.glyphPersons} чел.)</text>
${out.join('')}
<text x="38" y="${H - 14}" font-family="system-ui" font-size="9.5" fill="#a2927a">Прототип L0 · arena-0d90a7bb · только сертифицированный корпус · каждая персона учтена ровно один раз</text>
</svg>`;
fs.writeFileSync(`${OUT}/l0-v2.svg`, svg);
new Resvg(svg, { fitTo: { mode: 'width', value: W }, font: { loadSystemFonts: true } });
const r = new Resvg(svg, { font: { loadSystemFonts: true } });
fs.writeFileSync(`${OUT}/l0-v2.png`, r.render().asPng());
console.log('spine bottom', y, '| glyph rows bottom', ry);
