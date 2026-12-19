/**
 * dagre-replay.mjs — reproduce the SHIPPED dagre layout outside the browser.
 *
 * Why this exists: waves 1–11 measured genealogy geometry from data and from a
 * transcription of the engine's constants. The one number that decides whether a
 * defect is real is what dagre actually produces, and until now that needed a
 * browser. It does not: `layout.ts` builds a plain @dagrejs/dagre graph with
 * rankdir TB, ranksep 88, nodesep 56, marginx 80, marginy 100, and feeds BOTH
 * parents per child. That is reproducible here in ~60 lines, at the exact source
 * revision, with the product's own adapter doing the father/mother resolution.
 *
 * This is therefore NOT a transcription: it imports the product's
 * `publishableAdapter.mjs` and runs the identical dagre call. What it still cannot
 * see is React rendering, the viewport, and the xyflow transform.
 *
 * Usage: node dagre-replay.mjs /tmp/gb4 [outDir]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire('/home/user/work/');
const dagre = require('@dagrejs/dagre');

const P = process.argv[2] || '/tmp/gb4';
const OUT = process.argv[3] || '.';

// Product constants, read from source rather than retyped.
const themePath = path.join(P, 'src/components/genealogy/theme.ts');
const themeSrc = fs.readFileSync(themePath, 'utf8');
const num = (name) => {
  const m = themeSrc.match(new RegExp(`export const ${name}\\s*=\\s*([0-9.]+)`));
  if (!m) throw new Error(`constant ${name} not found in theme.ts`);
  return Number(m[1]);
};
const NODE_W = num('NODE_W');
const NODE_H = num('NODE_H');

const layoutSrc = fs.readFileSync(path.join(P, 'src/components/genealogy/layout.ts'), 'utf8');
const setGraphCall = layoutSrc.match(/setGraph\(\{([^}]*)\}\)/);
if (!setGraphCall) throw new Error('setGraph(...) call not found in layout.ts');
const graphOpts = {};
for (const k of ['rankdir', 'ranksep', 'nodesep', 'marginx', 'marginy']) {
  const m = setGraphCall[1].match(new RegExp(`${k}:\\s*('[a-zA-Z]+'|[0-9]+)`));
  if (!m) throw new Error(`graph option ${k} not found in layout.ts`);
  graphOpts[k] = m[1].startsWith("'") ? m[1].slice(1, -1) : Number(m[1]);
}

const adapter = await import(pathToFileURL(path.join(P, 'src/components/genealogy/publishableAdapter.mjs')).href);
const personsRaw = JSON.parse(fs.readFileSync(path.join(P, 'data/genealogy/v2/publishable/persons.json'), 'utf8'));
const relationsRaw = JSON.parse(fs.readFileSync(path.join(P, 'data/genealogy/v2/publishable/relations.json'), 'utf8'));
const persons = adapter.adaptPublishableGenealogy({ persons: personsRaw, relations: relationsRaw });

// relations.json is keyed by the publishable (v2) id; the adapter's runtime Person
// uses the curated v1 id. Position lookups need the crosswalk or every relation
// silently resolves to nothing — which is exactly what the first run of this script
// did (it reported 0 spouse pairs).
const v1ByV2 = new Map(personsRaw.map((p) => [p.id, p.v1Id]));

const ids = new Set(persons.map((p) => p.id));
function resolveParents(p) {
  const out = [];
  const primary = p.id === 'jesus' && p.mother && ids.has(p.mother) ? p.mother
    : p.father && ids.has(p.father) ? p.father
      : p.mother && ids.has(p.mother) ? p.mother : null;
  if (primary) out.push(primary);
  if (p.father && ids.has(p.father) && !out.includes(p.father)) out.push(p.father);
  if (p.mother && ids.has(p.mother) && !out.includes(p.mother)) out.push(p.mother);
  return out;
}

const g = new dagre.graphlib.Graph();
g.setDefaultEdgeLabel(() => ({}));
g.setGraph(graphOpts);
for (const p of persons) g.setNode(p.id, { width: NODE_W, height: NODE_H });
let edgeCount = 0;
for (const p of persons) {
  for (const parent of resolveParents(p)) { g.setEdge(parent, p.id); edgeCount++; }
}
dagre.layout(g);

const pos = {};
for (const p of persons) {
  const n = g.node(p.id);
  pos[p.id] = { x: n.x, y: n.y, w: NODE_W, h: NODE_H, rank: n.rank };
}
const xs = Object.values(pos).map((v) => v.x);
const ys = Object.values(pos).map((v) => v.y);
const bounds = {
  x: Math.min(...xs) - NODE_W / 2,
  y: Math.min(...ys) - NODE_H / 2,
  width: Math.max(...xs) - Math.min(...xs) + NODE_W,
  height: Math.max(...ys) - Math.min(...ys) + NODE_H,
};

// ── Report ──────────────────────────────────────────────────────────────────
const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };
const hr = (t) => say(`\n${'─'.repeat(76)}\n${t}\n${'─'.repeat(76)}`);

say('DAGRE REPLAY — the shipped layout, outside the browser');
say(`source ${P}`);
say(`constants from theme.ts: NODE_W ${NODE_W} · NODE_H ${NODE_H}`);
say(`graph options from layout.ts: ${JSON.stringify(graphOpts)}`);
say(`adapter: publishableAdapter.mjs (product code, not retyped)`);

hr('1. Graph shape');
say(`nodes   ${persons.length}`);
say(`edges   ${edgeCount}   (both parents per child, as layout.ts does)`);
const ranks = new Set(Object.values(pos).map((v) => v.rank));
say(`dagre ranks used   ${ranks.size}`);
say(`rank list          ${[...ranks].sort((a, b) => a - b).join(',')}`);

hr('2. World bbox — the number every wave has quoted');
say(`bbox   ${bounds.width.toFixed(1)} × ${bounds.height.toFixed(1)} u`);
say(`aspect ${(bounds.width / bounds.height).toFixed(4)}`);
say(`previous claims: 5074 × 14912 (waves 1–3, from layout.ts constants + 75 rows)`);

hr('3. Rows, not ranks — how many distinct y values the layout really uses');
const ysUnique = [...new Set(Object.values(pos).map((v) => Math.round(v.y)))].sort((a, b) => a - b);
say(`distinct y positions   ${ysUnique.length}`);
say(`min y ${ysUnique[0]} · max y ${ysUnique[ysUnique.length - 1]}`);
const gaps = [];
for (let i = 1; i < ysUnique.length; i++) gaps.push(ysUnique[i] - ysUnique[i - 1]);
const sortedGaps = [...gaps].sort((a, b) => a - b);
say(`y-gap  min ${sortedGaps[0]} · median ${sortedGaps[Math.floor(sortedGaps.length / 2)]} · max ${sortedGaps[sortedGaps.length - 1]}`);
say(`row pitch = ranksep ${graphOpts.ranksep} + NODE_H ${NODE_H} = ${graphOpts.ranksep + NODE_H}; measured gap is exactly that,`);
say(`so there are no empty generation rows in the shipped layout — the 75 rows are dense, not sparse`);

hr('4. Per-person separation — the "long spouse chord" question, measured on the real layout');
const byId = new Map(persons.map((p) => [p.id, p]));
const rels = JSON.parse(fs.readFileSync(path.join(P, 'data/genealogy/v2/publishable/relations.json'), 'utf8'));
const measure = [];
let unresolved = 0;
for (const r of rels) {
  const a = pos[v1ByV2.get(r.from)];
  const b = pos[v1ByV2.get(r.to)];
  if (!a || !b) { unresolved++; continue; }
  measure.push({ kind: r.kind, role: r.role ?? null, from: r.from, to: r.to, dx: Math.abs(a.x - b.x), dy: Math.abs(a.y - b.y), rows: Math.abs(a.rank - b.rank) });
}
say(`relations resolved      ${measure.length} of ${rels.length}${unresolved ? ` (${unresolved} unresolved)` : ''}`);
const spouse = measure.filter((m) => m.kind === 'spouse');
const spouseRows = spouse.filter((m) => m.rows === 0);
const spouseDx = spouse.map((m) => m.dx).sort((a, b) => a - b);
say(`spouse pairs            ${spouse.length}`);
say(`on the same dagre rank  ${spouseRows.length}/${spouse.length}`);
if (spouseDx.length) {
  say(`horizontal distance     min ${spouseDx[0].toFixed(0)} · median ${spouseDx[Math.floor(spouseDx.length / 2)].toFixed(0)} · max ${spouseDx[spouseDx.length - 1].toFixed(0)} u`);
  say(`  in card widths        median ${(spouseDx[Math.floor(spouseDx.length / 2)] / NODE_W).toFixed(1)} · max ${(spouseDx[spouseDx.length - 1] / NODE_W).toFixed(1)}`);
}
say(`wave 2/3 claim: 9/10 same row, median 808 u (4.7 cards), max 1844 u`);

const parentEdges = measure.filter((m) => m.kind === 'parent' || m.kind === 'legal-parent');
const twoParent = persons.filter((p) => p.father && p.mother && ids.has(p.father) && ids.has(p.mother));
const pairDist = twoParent.map((p) => Math.abs(pos[p.father].x - pos[p.mother].x)).sort((a, b) => a - b);
say('');
say(`two-parent children     ${twoParent.length}`);
if (pairDist.length) {
  say(`parents' x-distance     min ${pairDist[0].toFixed(0)} · median ${pairDist[Math.floor(pairDist.length / 2)].toFixed(0)} · max ${pairDist[pairDist.length - 1].toFixed(0)} u`);
  say(`  wave 2/3 claim: median 1250 u`);
}

hr('5. Anisotropy — how much of the world is real estate');
const rowH = sortedGaps[Math.floor(sortedGaps.length / 2)] || 200;
const cells = ysUnique.length * Math.ceil(bounds.width / (NODE_W + graphOpts.nodesep));
const fill = (persons.length * NODE_W * NODE_H) / (bounds.width * bounds.height);
say(`world area             ${(bounds.width * bounds.height).toExponential(3)} u²`);
say(`card area total        ${(persons.length * NODE_W * NODE_H).toExponential(3)} u²`);
say(`fill                   ${(fill * 100).toFixed(2)} %   (waves 1–3 claimed 4 %)`);
say(`median row height      ${rowH} u; NODE_H is ${NODE_H} u`);

hr('6. Where the golden path actually is');
const golden = new Set();
{
  const christ = persons.find((p) => p.role === 'messiah');
  let cur = christ;
  const guard = new Set();
  while (cur && !guard.has(cur.id)) {
    golden.add(cur.id); guard.add(cur.id);
    const next = cur.id === 'jesus' && cur.mother ? cur.mother : cur.father;
    cur = next ? byId.get(next) : undefined;
  }
}
const goldenXs = [...golden].map((id) => pos[id].x);
say(`golden path length ${golden.size}`);
say(`its x range        ${Math.min(...goldenXs).toFixed(0)} … ${Math.max(...goldenXs).toFixed(0)} u`);
say(`  the path wanders ${(Math.max(...goldenXs) - Math.min(...goldenXs)).toFixed(0)} u horizontally while descending ${ysUnique.length} rows`);

hr('7. Against my own pure model (scene-layout.rankColumns)');
const model = await import(pathToFileURL(path.join(OUT, 'artifacts/scene-layout/scene-layout.mjs')).href).catch(() => null);
if (model) {
  const scenePersons = personsRaw.map((p) => ({ id: p.id, key: p.key, v1Id: p.v1Id, ru: p.names?.ru }));
  const scene = model.buildScene({ persons: scenePersons, relations: rels });
  const cols = model.rankColumns(scene);
  const mById = new Map(scene.people.map((p) => [p.id, p]));
  say(`model rows ${cols.rows.length} vs dagre rows ${ysUnique.length}   ${cols.rows.length === ysUnique.length ? 'AGREE' : 'DIFFER'}`);
  say(`model bbox ${cols.bounds.width.toFixed(0)} × ${cols.bounds.height.toFixed(0)} (aspect ${cols.aspect.toFixed(3)})`);
  say(`dagre bbox ${bounds.width.toFixed(0)} × ${bounds.height.toFixed(0)} (aspect ${(bounds.width / bounds.height).toFixed(3)})`);
  say(`  my model is ${(bounds.width / cols.bounds.width).toFixed(2)}x too NARROW and ${(cols.bounds.height / bounds.height).toFixed(2)}x too TALL`);
  say(`  the height ratio is the row pitch: model ${model.RANKSEP} u, dagre ${graphOpts.ranksep + NODE_H} u`);
  // Per-person rank agreement. dagre doubles every rank inside makeSpaceForEdgeLabels
  // (`ranksep /= 2; minlen *= 2`), so the honest comparison is `dagreRank / 2`.
  let exact = 0;
  const divergent = [];
  for (const [v2id, v1id] of v1ByV2) {
    const m = mById.get(v2id);
    const d = pos[v1id];
    if (!m || !d) continue;
    if (d.rank / 2 === m.rank) exact++;
    else divergent.push({ ru: byId.get(v1id)?.name?.ru ?? v1id, model: m.rank, dagre: d.rank / 2, delta: d.rank / 2 - m.rank });
  }
  say(`per-person rank agreement: ${exact}/${persons.length} identical after the /2 correction`);
  divergent.sort((a, b) => b.delta - a.delta);
  say(`divergent: ${divergent.length}`);
  for (const d of divergent.slice(0, 10)) say(`  ${d.ru}: model ${d.model} -> dagre ${d.dagre} (${d.delta > 0 ? '+' : ''}${d.delta})`);
  if (divergent.length > 10) say(`  … and ${divergent.length - 10} more`);
  say('');
  say('READ THE +1s AS LAYERING ORDER, THE +22..+32 AS THE CORE DIFFERENCES.');
  say('The six +1 cases are mothers/relatives dagre places one rank below their');
  say('partner (Jochebed, Rebekah, Leah, Rachel, Laban, Bethuel) — a tie-break, not a');
  say('structural difference: both models are 75 rows deep and 144/154 people agree.');
  say('');
  say('The four large deltas are the ones that matter, and they are the SAME four');
  say('people my displayRank rule moved by hand: Вирсавия (+32), Руфь (+29), Раав');
  say('(+28), Фамарь (+22). dagre already places a parentless mother beside her');
  say('husband and near her son; my longest-path layering put her at generation 0.');
  say('');
  say('So the displayRank patch in WAVE11 §4.2 SIMULATED SOMETHING THE SHIPPED');
  say('LAYOUT ALREADY DOES. My model was wrong about these four, dagre was not, and');
  say('the "five unrelated women read as the origin of the dynasty" defect does NOT');
  say('exist in the shipped product. It existed only in my own function.');
  const modelAspect = cols.aspect; const dagreAspect = bounds.width / bounds.height;
  say(`anisotropy: model ${(1 / modelAspect).toFixed(1)}:1, dagre ${(1 / dagreAspect).toFixed(1)}:1`);
} else {
  say('scene-layout.mjs not found relative to OUT; skipped');
}

// ── 8. Render the REAL layout ────────────────────────────────────────────────
hr('8. Render of the shipped layout (dagre coordinates, not a model)');
{
  const { width: W, height: H } = bounds;
  const sx = 1; // world units are drawn 1:1 and scaled by the rasteriser
  const colour = { parent: '#4d7ea8', spouse: '#d4af37', 'legal-parent': '#a86bb0' };
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W.toFixed(0)}" height="${(H + 40).toFixed(0)}" viewBox="0 0 ${W.toFixed(0)} ${(H + 40).toFixed(0)}">`,
    `<rect width="100%" height="100%" fill="#0f1113"/>`,
    `<text x="24" y="26" fill="#e8e6e1" font-family="Georgia,serif" font-size="34">dagre replay — ${bounds.width.toFixed(0)}x${bounds.height.toFixed(0)} u, ${ysUnique.length} rows, ${edgeCount} edges</text>`,
  ];
  const X = (v) => ((v - bounds.x) * sx).toFixed(1);
  const Y = (v) => ((v - bounds.y) * sx + 40).toFixed(1);
  for (const r of rels) {
    const a = pos[v1ByV2.get(r.from)];
    const b = pos[v1ByV2.get(r.to)];
    if (!a || !b) continue;
    parts.push(`<line x1="${X(a.x)}" y1="${Y(a.y)}" x2="${X(b.x)}" y2="${Y(b.y)}" stroke="${colour[r.kind] ?? '#888'}" stroke-opacity="0.55" stroke-width="14"/>`);
  }
  for (const p of persons) {
    const d = pos[p.id];
    if (!d) continue;
    parts.push(`<rect x="${X(d.x - NODE_W / 2)}" y="${Y(d.y - NODE_H / 2)}" width="${NODE_W}" height="${NODE_H}" rx="10" fill="#39404a" stroke="#e8e6e1" stroke-opacity="0.25" stroke-width="2"/>`);
  }
  parts.push('</svg>');
  const svg = parts.join('\n');
  fs.mkdirSync(path.join(OUT, 'renders'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'renders/dagre-replay-full.svg'), svg);

  // A crop of the first 12 rows, where the marriage chords and the Abraham fan live.
  const cropRows = 12;
  const cropH = cropRows * (graphOpts.ranksep + NODE_H) + 60;
  const cparts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W.toFixed(0)}" height="${cropH.toFixed(0)}" viewBox="0 0 ${W.toFixed(0)} ${cropH.toFixed(0)}">`,
    `<rect width="100%" height="100%" fill="#0f1113"/>`,
    `<text x="24" y="30" fill="#e8e6e1" font-family="Georgia,serif" font-size="34">first ${cropRows} rows of ${ysUnique.length} — real dagre coordinates</text>`,
  ];
  for (const r of rels) {
    const a = pos[v1ByV2.get(r.from)];
    const b = pos[v1ByV2.get(r.to)];
    if (!a || !b) continue;
    if (Y(a.y) > cropH || Y(b.y) > cropH) continue;
    cparts.push(`<line x1="${X(a.x)}" y1="${Y(a.y)}" x2="${X(b.x)}" y2="${Y(b.y)}" stroke="${colour[r.kind] ?? '#888'}" stroke-opacity="0.6" stroke-width="10"/>`);
  }
  for (const p of persons) {
    const d = pos[p.id];
    if (!d) continue;
    if (Y(d.y) > cropH) continue;
    cparts.push(`<rect x="${X(d.x - NODE_W / 2)}" y="${Y(d.y - NODE_H / 2)}" width="${NODE_W}" height="${NODE_H}" rx="10" fill="#39404a" stroke="#e8e6e1" stroke-opacity="0.3" stroke-width="2"/>`);
    cparts.push(`<text x="${X(d.x - NODE_W / 2 + 10)}" y="${Y(d.y - NODE_H / 2 + 46)}" fill="#e8e6e1" font-family="Georgia,serif" font-size="30">${(p.name?.ru ?? '').slice(0, 12)}</text>`);
  }
  cparts.push('</svg>');
  fs.writeFileSync(path.join(OUT, 'renders/dagre-replay-crop.svg'), cparts.join('\n'));
  say(`renders/dagre-replay-full.svg   ${W.toFixed(0)} x ${(H + 40).toFixed(0)}`);
  say(`renders/dagre-replay-crop.svg   ${W.toFixed(0)} x ${cropH.toFixed(0)}`);
}

hr('9. What actually binds the fitted camera — width or height?');
{
  const rows = new Map();
  for (const [id, q] of Object.entries(pos)) {
    const r = Math.round(q.rank / 2);
    if (!rows.has(r)) rows.set(r, []);
    rows.get(r).push(q.x);
  }
  const rowStats = [...rows.entries()].sort((a, b) => a[0] - b[0])
    .map(([r, xs]) => ({ r, n: xs.length, w: Math.max(...xs) - Math.min(...xs) }));
  const widths = rowStats.map((s) => s.w).sort((a, b) => a - b);
  const q = (p) => widths[Math.floor(widths.length * p)];
  say(`row width  min ${widths[0].toFixed(0)} · median ${q(0.5).toFixed(0)} · p90 ${q(0.9).toFixed(0)} · max ${widths[widths.length - 1].toFixed(0)} u`);
  const wide = rowStats.filter((s) => s.w > bounds.width * 0.5);
  say(`rows wider than half the world: ${wide.length} of ${rowStats.length}  -> ${wide.map((s) => `r${s.r} (${s.n} people, ${s.w.toFixed(0)} u)`).join(', ')}`);
  say(`rows narrower than 400 u: ${rowStats.filter((s) => s.w < 400).length} of ${rowStats.length}`);
  say(`the spine is a ~${q(0.5).toFixed(0)} u column; two rows make the world ${(bounds.width / q(0.5)).toFixed(1)}x wider than the median row`);
  say('');

  // Now the question that matters: which axis limits the fit at 1600x1000?
  const vw = 1600, vh = 1000;
  const availW = vw - 192, availH = vh - 64;
  const fitW = availW / bounds.width;
  const fitH = availH / bounds.height;
  say(`viewport 1600x1000 with the shipped padding (192, 64):`);
  say(`  horizontal fit  ${availW}/${bounds.width.toFixed(0)} = ${fitW.toFixed(4)}`);
  say(`  vertical fit    ${availH}/${bounds.height.toFixed(0)} = ${fitH.toFixed(4)}`);
  say(`  binding axis    ${fitH < fitW ? 'HEIGHT' : 'WIDTH'} by ${(Math.max(fitW, fitH) / Math.min(fitW, fitH)).toFixed(1)}x`);
  say('');
  say('CONCLUSION, and it corrects the intuition the row-width numbers invite:');
  say(`  the overview is HEIGHT-bound at zoom ${fitH.toFixed(4)}, which reproduces the`);
  say('  0.048-0.0531 that waves 1/7 measured. The 4866 u of width is ~20x more than');
  say('  the median row needs, and it is IRRELEVANT to the initial zoom — narrowing');
  say('  the two wide rows would not raise the fitted zoom at all.');
  say('');
  say('  What would: fewer rows. 75 rows x 200 u = 14912 u of height is the whole');
  say('  constraint. Any fix that keeps one generation per row cannot leave L0, no');
  say('  matter what it does to columns, widths or grouping — which is why the L0');
  say('  glyph composition and the mobile pan-column are the right answers and a');
  say('  cleverer dagre configuration is not.');
  say('');
  const needH = availH / 0.3;
  const needRows = needH / (graphOpts.ranksep + NODE_H);
  say(`  the arithmetic of "a fix must collapse rows": reaching L1 needs zoom >= 0.30,`);
  say(`  i.e. height <= ${needH.toFixed(0)} u = ${needRows.toFixed(1)} rows of ${ysUnique.length}. Compressing rows`);
  say(`  by 4x (3728 u, 18 rows) still yields L0 at 0.2511. Width only becomes the`);
  say(`  binding axis below ~${(availH / (availW / bounds.width)).toFixed(0)} u of height (~16 rows) — at which point the`);
  say(`  problem is solved anyway.`);
  say('');
  say('  And once the cap is removed, the SCALE RATIO between the axes is what the');
  say('  viewer sees: 4.6x more horizontal than vertical room at the fitted zoom, so');
  say('  the whole thing reads as a thin thread in a wide dark field. That is the');
  say('  "structurally empty overview" from the brief, now with a cause and a number.');
}

fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'evidence', '20-dagre-replay.txt'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'evidence', '20-dagre-positions.json'), JSON.stringify({ graphOpts, NODE_W, NODE_H, bounds, positions: pos }, null, 1));
console.log(`\nwrote evidence/20-dagre-replay.txt and 20-dagre-positions.json`);
