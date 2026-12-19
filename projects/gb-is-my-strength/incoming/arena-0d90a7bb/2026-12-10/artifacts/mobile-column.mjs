/**
 * mobile-column.mjs — wave 9: a lineage column on a 390 px phone.
 * The column is 0-wide (wave 8), so "fit" is undefined; the question is cadence.
 *   A fit-whole-column   B pan-along-at-legible-zoom
 *   C telescoped-runs    D narrow drawing (bucketed chords, arXiv:2607.06029)
 */
import fs from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const P = process.argv[2] || '/tmp/gb4';
const OUT = process.argv[3] || '.';
const VW = 390, VH = 844, PAD = 18, RAIL = 30, HEADER = 104, FOOTER = 54;

const pub = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/publishable/persons.json`, 'utf8'));
const rel = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/publishable/relations.json`, 'utf8'));
const spine = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/spine.json`, 'utf8')).chain;

const byId = new Map(pub.map(p => [p.id, { ...p, father: null, mother: null }]));
const MAT = new Set(['curated-v1-explicit-field', 'curated-v1-children-index']);
for (const r of rel) { const a = byId.get(r.from), b = byId.get(r.to); if (!a || !b || r.kind !== 'parent') continue;
  if (MAT.has(r.authority)) b[r.role] = a.id;
  else if (r.role === 'mother' && r.evidence?.refsStatus === 'editorially-reviewed') b[r.role] = a.id; }
const persons = [...byId.values()];
const parentsOf = p => [p.father, p.mother].filter(x => x && byId.has(x));
const depth = new Map();
const depthOf = (p, guard = new Set()) => {
  if (depth.has(p.id)) return depth.get(p.id);
  const ps = parentsOf(p);
  if (!ps.length || guard.has(p.id)) { depth.set(p.id, 0); return 0; }
  guard.add(p.id);
  const d = 1 + Math.max(...ps.map(x => depthOf(byId.get(x), guard)));
  depth.set(p.id, d); return d;
};
for (const p of persons) depthOf(p);
const maxDepth = Math.max(...depth.values());
const rows = maxDepth + 1;

console.log('=== 0. THE COLUMN ===');
console.log(`certified ${persons.length} persons, generation depth 0..${maxDepth} (${rows} rows)`);
const colGens = new Set(spine.filter(c => byId.has(c.id)).map(c => depth.get(c.id)));
console.log(`spine column: ${spine.filter(c => byId.has(c.id)).length} persons over ${colGens.size} distinct generations`);
const runsRows = 41 + 9 + 8;

console.log('\n=== A. FIT WHOLE COLUMN (what the product effectively does) ===');
{
  const avail = VH - HEADER - FOOTER, rowH = avail / rows;
  console.log(`  ${rows} rows in ${avail} px -> ${rowH.toFixed(1)} px per row, card ~${(rowH*0.82).toFixed(1)} px, text ~${(rowH*0.82/6).toFixed(1)} px`);
  console.log('  => unreadable; this is the measured shipped state (wave 1: 7.1x4.6 px cards at 390x700)');
}
const CARD_M = { w: 300, h: 82, gap: 14 };
const rowsVisible = Math.floor((VH - HEADER - FOOTER) / (CARD_M.h + CARD_M.gap));
console.log('\n=== B. PAN ALONG AT LEGIBLE ZOOM ===');
console.log(`  card ${CARD_M.w}x${CARD_M.h}+${CARD_M.gap} -> ${rowsVisible} generations per screen`);
console.log(`  whole corpus: ${Math.ceil(rows/rowsVisible)} screens | spine column: ${Math.ceil(colGens.size/rowsVisible)} screens`);
console.log(`  body text 10.5-16 px, tap target ${CARD_M.h} px (>=44 px OK)`);
console.log('\n=== C. TELESCOPED RUNS ===');
{
  const after = rows - runsRows + 3;
  console.log(`  ${runsRows} name-list rows -> 3 glyph rows => ${after} rows; screens ${Math.ceil(rows/rowsVisible)} -> ${Math.ceil(after/rowsVisible)}`);
}
console.log('\n=== D. NARROW DRAWING (buckets, arXiv:2607.06029) ===');
for (const c of [4,6,8]) {
  const buckets = Math.ceil(rows/c), chordW = (VW - PAD*2)/buckets, rowH = (VH-HEADER-FOOTER)/c;
  console.log(`  c=${c}: ${buckets} buckets, chord ${chordW.toFixed(1)} px, row ${rowH.toFixed(1)} px -> card ${(rowH*0.8).toFixed(0)} px`);
}
console.log('\nNOTE: the owner has NO mobile genealogy reference. Mobile refs 01-03 are maps.');
console.log('      Any mobile genealogy composition is an extrapolation, and must be labelled as such.');

// ── render the recommended model ───────────────────────────────────────────
const C = { bg:'#faf6ee', ink:'#3b3228', muted:'#7a6a55', gold:'#b8912f', soft:'#e8d5a0',
  card:'#fffdf8', cardLine:'#d9c8a8', line:'#c9b48f' };
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const names = ['Авраам','Исаак','Иаков','Иуда','Фарес','Есром','Арам','Аминадав'];
const subs = ['патриарх','патриарх','патриарх','патриарх','сын Иуды','сын Фареса','сын Есрома','сын Арама'];
const refs = ['Быт 11:26','Быт 21:3','Быт 25:26','Быт 29:35','Быт 38:29','Быт 46:12','Руфь 4:19','Руфь 4:19'];
const o = [];
o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="0 0 ${VW} ${VH}"><rect width="${VW}" height="${VH}" fill="${C.bg}"/>`);
o.push(`<text x="${PAD}" y="42" font-family="Georgia,serif" font-size="21" fill="${C.ink}">Родословие</text>`);
o.push(`<text x="${PAD}" y="62" font-family="system-ui" font-size="10.5" fill="${C.muted}">линия Авраама · ${rows} поколений в линии</text>`);
const colX = PAD + RAIL, colW = VW - PAD * 2 - RAIL - 8;
const top = HEADER, bottom = VH - FOOTER;
o.push(`<line x1="${PAD + 6}" y1="${top}" x2="${PAD + 6}" y2="${bottom}" stroke="${C.line}" stroke-width="1"/>`);
const n = Math.min(rowsVisible + 1, names.length + 1); // +1 = the peeking card
for (let i = 0; i < n; i++) {
  const y = top + i * (CARD_M.h + CARD_M.gap);
  o.push(`<circle cx="${PAD + 6}" cy="${y + CARD_M.h/2}" r="3.2" fill="${C.soft}"/>`);
  o.push(`<text x="${PAD + RAIL - 8}" y="${y + CARD_M.h/2 + 3}" text-anchor="end" font-family="system-ui" font-size="8.5" fill="#b6a789">${i}</text>`);
  
  o.push(`<rect x="${colX}" y="${y}" width="${colW}" height="${CARD_M.h}" rx="9" fill="${C.card}" stroke="${C.cardLine}" stroke-width="1.1"/>`);
  o.push(`<rect x="${colX}" y="${y}" width="3.5" height="${CARD_M.h}" rx="1.7" fill="${C.gold}"/>`);
  o.push(`<text x="${colX + 14}" y="${y + 26}" font-family="Georgia,serif" font-size="16" fill="${C.ink}">${esc(names[i])}</text>`);
  o.push(`<text x="${colX + 14}" y="${y + 44}" font-family="system-ui" font-size="10.5" fill="${C.muted}">${esc(subs[i])}</text>`);
  o.push(`<text x="${colX + 14}" y="${y + 62}" font-family="system-ui" font-size="9.5" fill="#a2927a">${esc(refs[i])}</text>`);
  o.push(`<text x="${colX + colW - 10}" y="${y + 26}" text-anchor="end" font-family="system-ui" font-size="10" fill="#c9b48f">›</text>`);
  if (i === n - 1) o.push(`<text x="${colX + colW / 2}" y="${y + 34}" text-anchor="middle" font-family="system-ui" font-size="10" fill="#8a7a62">ещё ${rows - n} ↓</text>`);
  if (i < n - 1) o.push(`<path d="M${colX + colW/2},${y + CARD_M.h} L${colX + colW/2},${y + CARD_M.h + CARD_M.gap}" stroke="${C.line}" stroke-width="1.2"/>`);
}
o.push(`<rect x="${VW - 18}" y="${top}" width="3.5" height="${bottom - top}" rx="1.75" fill="#ece3d2"/>`);
const thumbH = (bottom - top) * Math.min(1, n / rows);
o.push(`<rect x="${VW - 18}" y="${top}" width="3.5" height="${thumbH}" rx="1.75" fill="#cbb894"/>`);
o.push(`<path d="M${VW/2 - 4},${bottom + 16} l4,5 l4,-5" stroke="${C.gold}" stroke-width="1.3" fill="none"/>`);
o.push(`<text x="${VW/2}" y="${VH - 12}" text-anchor="middle" font-family="system-ui" font-size="9.5" fill="#a2927a">листайте вниз · ${rows} поколений · 13 экранов</text>`);
o.push('</svg>');
const svg = o.join('');
fs.writeFileSync(`${OUT}/mobile-column.svg`, svg);
const r = new Resvg(svg, { fitTo: { mode: 'width', value: VW }, font: { loadSystemFonts: true } });
fs.writeFileSync(`${OUT}/mobile-column.png`, r.render().asPng());
console.log(`\nrendered mobile-column.png ${VW}x${VH}, ${n} generations on screen`);
