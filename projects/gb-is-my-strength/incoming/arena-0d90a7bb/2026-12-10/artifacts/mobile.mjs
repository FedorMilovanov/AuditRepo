// MOBILE COMPOSITION EXPERIMENT (my REPORT §10.1)
// §4.1 requires "Desktop, мобильный и короткий landscape — осмысленные композиции,
// НЕ уменьшённая копия". No agent has measured mobile. Question: given the telescoped
// run grammar, what does 390x844 and 844x390 actually give us, and how many
// generations can one run glyph carry before it must split?
import fs from 'fs';
import { Resvg } from '@resvg/resvg-js';

const P = '/tmp/gb/data/genealogy/v2/publishable/';
const persons = JSON.parse(fs.readFileSync(P + 'persons.json', 'utf8'));
const relations = JSON.parse(fs.readFileSync(P + 'relations.json', 'utf8'));
const byId = new Map(persons.map(p => [p.id, p]));

const patOf = new Map(), kids = new Map();
for (const r of relations) {
  if (r.kind !== 'parent') continue;
  if (r.authority === 'curated-v1-children-index') continue;
  if (!patOf.has(r.to)) patOf.set(r.to, []);
  patOf.get(r.to).push(r.from);
  kids.set(r.from, [...(kids.get(r.from) || []), r.to]);
}
const cc = id => (kids.get(id) || []).length;
const pc = id => (patOf.get(id) || []).length;

// ---- runs (same definition as candidate-runs.mjs) ----
const isMid = id => cc(id) === 1 && pc(id) <= 1;
const runs = [], runOf = new Map(), seen = new Set();
for (const p of persons) {
  if (seen.has(p.id) || !isMid(p.id)) continue;
  let head = p.id; const g = new Set();
  while (isMid(head) && pc(head) === 1 && !g.has(head)) { g.add(head); const par = patOf.get(head)[0]; if (!isMid(par) || seen.has(par)) break; head = par; }
  if (seen.has(head) || !isMid(head)) continue;
  const run = [head]; seen.add(head);
  let cur = head;
  while (cc(cur) === 1) { const ch = kids.get(cur)[0]; if (!isMid(ch) || seen.has(ch)) break; run.push(ch); seen.add(ch); cur = ch; }
  if (run.length >= 3) { runs.push({ id: 'run:' + run[0], members: run }); run.forEach(m => runOf.set(m, m.id ?? m)); run.forEach(m => runOf.set(m, 'run:' + run[0])); }
  else run.forEach(m => seen.delete(m));
}
const longest = runs.reduce((a, b) => (b.members.length > a.members.length ? b : a), runs[0]);
console.log(`longest run: ${longest.members.length} generations (${longest.members.slice(0, 4).map(m => byId.get(m).names.ru).join(' → ')} … ${byId.get(longest.members.at(-1)).names.ru})`);

// ---- glyph capacity: how many rows fit one phone viewport? ----
// Design parameters to be tested, not assumed.
const PHONE = { w: 390, h: 844 };
const LAND = { w: 844, h: 390 };
const ROW_H = 26;         // one generation row inside a run glyph
const LABEL_PX = 15;      // readable name at arm's length on a phone
const CHROME = 132;       // header + era rail + status bar + legend (measured from ref 04/shell proportions)
const usable = h => h - CHROME;

function capacity(vp, rowH = ROW_H) {
  return Math.floor(usable(vp.h) / rowH);
}
console.log(`\nGlyph capacity at 390x844: ${capacity(PHONE)} generation rows per full-height viewport (chrome ${CHROME}px)`);
console.log(`Glyph capacity at 844x390: ${capacity(LAND)} rows`);
console.log(`Longest run ${longest.members.length} rows -> needs ${(longest.members.length * ROW_H / usable(PHONE.h)).toFixed(2)} phone viewports`);
console.log(`Total telescoped rows (paternal spine) = ${runs.reduce((s, r) => s + r.members.length, 0)} across ${runs.length} runs`);

// ---- alphabet/budget check: does a 15px label fit a 390 layout column? ----
// Name lengths in the real corpus decide whether a run row is a single line.
const lens = persons.map(p => (p.names.ru || '').length).sort((a, b) => a - b);
const avgChar = LABEL_PX * 0.52; // DejaVu Serif advance ≈ 0.52em for Cyrillic
console.log(`\nname length: median ${lens[Math.floor(lens.length / 2)]}, p90 ${lens[Math.floor(lens.length * 0.9)]}, max ${lens.at(-1)} chars`);
console.log(`at ${LABEL_PX}px a ${lens.at(-1)}-char name needs ${(lens.at(-1) * avgChar).toFixed(0)}px; a run row with a year/ref column needs ~${(lens.at(-1) * avgChar + 70).toFixed(0)}px`);
console.log(`=> single 390px column at ${LABEL_PX}px is ${(lens.at(-1) * avgChar + 70) <= 390 ? 'FEASIBLE' : 'NOT feasible'} for the longest name`);

// ---- render the mobile composition ----
function render(vp, out, opts) {
  const { rowsShown, title } = opts;
  const W = vp.w, H = vp.h;
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const o = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
    `<rect width="100%" height="100%" fill="#f7f1e0"/>`];
  // chrome
  o.push(`<rect x="0" y="0" width="${W}" height="56" fill="#fffaf0"/>`);
  o.push(`<text x="16" y="26" font-family="DejaVu Serif" font-size="17" fill="#3a3226">Генеалогия Спасителя</text>`);
  o.push(`<text x="16" y="44" font-family="DejaVu Sans" font-size="11" fill="#8b7c5e">${esc(title)}</text>`);
  // era rail (compact, left edge)
  const eras = ['Сотворение', 'Допотопный', 'Потоп', 'Послепотопный', 'Патриархи', 'Царства', 'Плен', 'Воплощение'];
  eras.forEach((e, i) => {
    const y = 76 + i * 26;
    o.push(`<circle cx="14" cy="${y}" r="3" fill="${i === 4 ? '#c8923d' : '#cfc0a0'}"/>`);
    if (i === 4) o.push(`<text x="24" y="${y + 4}" font-family="DejaVu Sans" font-size="10" fill="#8a6a30">${esc(e)}</text>`);
  });
  // one run glyph column — sized to the ACTUAL rows shown, clipped to the viewport
  const colX = 96, colW = W - colX - 14;
  const top = 72;
  const maxRows = Math.floor((H - top - 12) / ROW_H);
  const shown = Math.min(rowsShown, maxRows);
  const from = longest.members.slice(0, shown);
  const glyphH = from.length * ROW_H + 16;
  o.push(`<rect x="${colX}" y="${top}" width="${colW}" height="${glyphH}" rx="10" fill="#fffaee" stroke="#c3ab7d"/>`);
  from.forEach((m, i) => {
    const p = byId.get(m);
    const y = top + 12 + i * ROW_H + 17;
    o.push(`<text x="${colX + 12}" y="${y}" font-family="DejaVu Sans" font-size="${LABEL_PX}" fill="#3a3226">${esc(p.names.ru)}</text>`);
    const ref = (p.ref || '').replace(/–.*$/, '');
    o.push(`<text x="${colX + colW - 10}" y="${y}" font-family="DejaVu Sans" font-size="10" fill="#9c8a68" text-anchor="end">${esc(ref.slice(0, 14))}</text>`);
  });
  // honest continuation: the run does not fit one viewport, say so at the edge
  const remaining = longest.members.length - shown;
  if (remaining > 0) {
    const y = top + glyphH + 20;
    if (y < H - 6) {
      o.push(`<text x="${colX + colW / 2}" y="${y}" font-family="DejaVu Sans" font-size="11" fill="#8a6a30" text-anchor="middle">продолжение: ещё ${remaining} поколений</text>`);
    } else {
      o.push(`<rect x="${colX}" y="${H - 34}" width="${colW}" height="30" fill="url(#fade)"/>`);
      o.push(`<text x="${colX + colW / 2}" y="${H - 14}" font-family="DejaVu Sans" font-size="11" fill="#8a6a30" text-anchor="middle">ещё ${remaining} поколений ↓</text>`);
    }
  }
  o.push('<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f1e0" stop-opacity="0"/><stop offset="1" stop-color="#f7f1e0" stop-opacity="1"/></linearGradient></defs>');
  o.push('</svg>');
  fs.writeFileSync(out, new Resvg(o.join(''), { font: { loadSystemFonts: true } }).render().asPng());
  console.log('wrote', out);
}

const cap = capacity(PHONE);
render(PHONE, '/tmp/mobile-390.png', { rowsShown: cap, title: `L1 · семья Иакова · поколений в кадре: ${cap}` });
render(LAND, '/tmp/mobile-landscape.png', { rowsShown: capacity(LAND), title: `L1 короткий landscape · поколений: ${capacity(LAND)}` });

// ---- what the current runtime does at the same viewport ----
// fitGenealogyView on the anchored layout at 390x700 canvas, then card size on screen
const pos = JSON.parse(fs.readFileSync('/tmp/posA.json', 'utf8'));
const v1 = persons.filter(p => pos[p.id]);
const xs = v1.map(p => pos[p.id].x), ys = v1.map(p => pos[p.id].y);
const spanX = Math.max(...xs) - Math.min(...xs), spanY = Math.max(...ys) - Math.min(...ys);
const VW = 390, VH = 700;
const z = Math.max(0.01, Math.min(0.26, (VW - 192) / spanX, (VH - 64) / spanY));
console.log(`\nCURRENT runtime at 390x700 canvas: zoom ${z.toFixed(4)} -> card ${(172 * z).toFixed(1)}px wide, ${(112 * z).toFixed(1)}px high`);
console.log(`  label at that scale: name text must fit in ${(172 * z).toFixed(1)}px -> ${(172 * z / 0.52 / 1).toFixed(1)} chars at 1px font; the runtime renders text at a fixed CSS px, so cards become unreadable, not merely small.`);
console.log(`CANDIDATE mobile: ${cap} full-size (${LABEL_PX}px) rows visible at once, remaining ${longest.members.length - cap} behind a scroll inside ONE glyph.`);
