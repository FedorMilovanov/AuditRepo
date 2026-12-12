/**
 * projection-replay.mjs — run the SHIPPED projection outside the browser.
 *
 * `semanticGraph.ts` is the layer that turns a laid-out graph into what you see:
 * `fitGenealogyView` (the camera), `overviewIds` (L0 candidate filter),
 * `projectGenealogy` (the `144/zoom` collision box) and `collapseEdges` (folded
 * paths through hidden people). Waves 1–12 measured this layer from a
 * transcription. It is pure TypeScript with one runtime import (`theme.ts`), and
 * no React — so it can be executed directly.
 *
 * Method, deliberately boring: copy the two product files into a scratch dir with
 * their `.ts` extensions intact, add a one-line `.d.ts` shim for the type-only
 * `types.ts` import, and let Node's own type stripping run them. No function body
 * is retyped, no constant is re-derived, and no behaviour is reimplemented.
 *
 * Usage: node projection-replay.mjs /tmp/gb4 [outDir]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { runProductDagre } from './product-dagre.mjs';

const P = process.argv[2] || '/tmp/gb4';
const OUT = process.argv[3] || '.';

const SCRATCH = '/home/user/work/proj';
fs.rmSync(SCRATCH, { recursive: true, force: true });
fs.mkdirSync(SCRATCH, { recursive: true });
for (const f of ['semanticGraph.ts', 'theme.ts']) {
  fs.copyFileSync(path.join(P, 'src/components/genealogy', f), path.join(SCRATCH, f));
}
// The only non-runtime import is `import type ... from './types'`; keep .ts
// resolution honest by providing a declaration stand-in.
fs.writeFileSync(path.join(SCRATCH, 'types.d.ts'), 'export type DetailLevel = 0 | 1 | 2;\nexport type PersonNodeData = any;\n');

const sg = await import(pathToFileURL(path.join(SCRATCH, 'semanticGraph.ts')).href);
const { NODE_W, NODE_H, COSMIC_ANCHORS, KEY_ROLES } = await import(pathToFileURL(path.join(SCRATCH, 'theme.ts')).href);

const replay = await runProductDagre(P);
const { persons, pos, bounds, v1ByV2, relationsRaw, personsRaw, edgeCount } = replay;

// ── Build the xyflow Node/Edge arrays the projection expects ─────────────────
// layout.ts sets node.position = { x: pos.x - NODE_W/2, y: pos.y - NODE_H/2 }.
// `data.golden` is the golden-path flag; replicate traceGoldenPath's traversal
// (Jesus → Mary, everyone else → father) because it is a *data* flag, not a
// projection rule, and the projection only reads the boolean.
const byId = replay.byId;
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

const nodes = persons.map((p) => ({
  id: p.id,
  position: { x: pos[p.id].x - NODE_W / 2, y: pos[p.id].y - NODE_H / 2 },
  width: NODE_W,
  height: NODE_H,
  data: {
    name: p.name?.ru ?? p.id,
    golden: golden.has(p.id),
    role: p.role,
    lineage: p.lineage,
    disputed: Boolean(p.disputed),
    era: p.era,
  },
}));

const edges = [];
for (const p of persons) {
  for (const parent of replay.resolveParents(p)) {
    edges.push({
      id: `${parent}->${p.id}`, source: parent, target: p.id, type: 'smoothstep',
      style: { stroke: '#8d8373', strokeWidth: 1.5 },
    });
  }
}

// `spineIds` in GenealogyTree is the set of ids on the current spine view. The
// projection uses it only for the L1 candidate filter and for the L0 edge filter,
// so pass the golden path, which is the shipped default focus.
const spineIds = golden;

const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };
const hr = (t) => say(`\n${'─'.repeat(76)}\n${t}\n${'─'.repeat(76)}`);

say('PROJECTION REPLAY — semanticGraph.ts executed, not transcribed');
say(`source   ${P}`);
say(`scratch  ${SCRATCH} (copies of semanticGraph.ts and theme.ts)`);
say(`imports  theme.ts at runtime; types.ts via a declaration shim`);
say(`nodes ${nodes.length} · edges ${edges.length} · golden ${golden.size}`);

hr('1. The camera: fitGenealogyView over overviewIds');
const anchors = nodes.filter((n) => COSMIC_ANCHORS.has(n.id));
say(`COSMIC_ANCHORS match in runtime ids: ${anchors.length} (${anchors.map((n) => n.data.name).join(', ') || 'none'})`);
const overview = sg.overviewIds(nodes);
say(`overviewIds() -> ${overview.size} ids: ${[...overview].map((id) => byId.get(id)?.name?.ru ?? id).join(', ')}`);
for (const [w, h, label] of [[1600, 1000, 'desktop 1600x1000'], [1440, 900, 'laptop 1440x900'], [390, 844, 'phone 390x844']]) {
  const fit = sg.fitGenealogyView(nodes.filter((n) => overview.has(n.id)), w, h);
  const lvl = sg.getDetailLevel(fit.zoom);
  const fitAll = sg.fitGenealogyView(nodes, w, h);
  say(`  ${label.padEnd(18)} fit(anchors) zoom ${fit.zoom.toFixed(4)} -> L${lvl}`);
  say(`  ${''.padEnd(18)} fit(all 154) zoom ${fitAll.zoom.toFixed(4)} -> L${sg.getDetailLevel(fitAll.zoom)}`);
}

hr('2. Canvas size decides the first frame — the "Показано 3 из 154" question');
// The live route reports "Показано 3 из 154" at first paint. At the steady-state
// desktop fit (0.0632) this replay gets 5, so either the canvas is smaller at mount
// or something else differs. Sweep canvas sizes instead of arguing.
say('canvas          fit zoom   level  visible   which anchors survive');
for (const [w, h] of [[1600, 1000], [1280, 800], [1024, 700], [900, 600], [800, 500], [700, 450], [600, 400], [500, 360], [420, 320], [390, 844]]) {
  const fit = sg.fitGenealogyView(nodes.filter((n) => overview.has(n.id)), w, h);
  const r = sg.projectGenealogy(nodes, edges, fit.zoom, [], spineIds);
  const names = [...r.visibleIds].map((id) => byId.get(id)?.name?.ru ?? id);
  say(`${String(w + 'x' + h).padEnd(15)} ${fit.zoom.toFixed(4).padEnd(10)} ${r.level}      ${String(r.visibleIds.size).padStart(4)}      ${names.join(', ')}`);
}
say('');
const anchorPos = [...overview].map((id) => ({ id, n: byId.get(id)?.name?.ru, ...pos[id] }));
say('anchor world positions (x, y, dagre row):');
for (const a of anchorPos.sort((p, q) => p.y - q.y)) {
  say(`  ${String(a.n).padEnd(16)} x ${a.x.toFixed(0).padStart(5)} · y ${a.y.toFixed(0).padStart(6)} · row ${Math.round(a.y / 200)}`);
}
const minDy = Math.min(...anchorPos.flatMap((a, i) => anchorPos.slice(i + 1).map((b) => Math.abs(a.y - b.y))));
say('');
say(`closest pair of anchors is ${minDy.toFixed(0)} u apart vertically; the L0 glyph is`);
say(`44/zoom tall, so two anchors start colliding below zoom ${(44 / minDy).toFixed(4)}.`);
say(`the desktop fit is 0.0632 — 4x above that threshold, so all five survive.`);

hr('2b. Reproducing the live route\'s "Показано 3 из 154"');
say('The status bar reports the projection\'s visible count, so the number is a');
say('measurement of this function, not of the layout. Sweeping zoom with the SAME');
say('five anchors as candidates:');
for (const z of [0.005, 0.01, 0.015, 0.02, 0.0244, 0.03, 0.04, 0.05, 0.0632]) {
  const r = sg.projectGenealogy(nodes, edges, z, [], spineIds);
  say(`  zoom ${z.toFixed(4)}  visible ${r.visibleIds.size}  ${[...r.visibleIds].map((id) => byId.get(id)?.name?.ru).join(', ')}`);
}
say('');
say('So "3 из 154" is what this projection returns at zoom <= ~0.01 on the anchored');
say('candidate set, and 4 between 0.02 and 0.0244, and 5 from 0.03 up. The live');
say('figure therefore pins the shipped first-paint zoom to well BELOW the');
say('steady-state desktop fit of 0.0632 — the first frame is more zoomed out than');
say('the fit, which none of my waves had established.');
say('');
say('Narrowed by reading the camera effect (GenealogyTree.tsx:193-212): a fit only');
say('runs when the canvas is first measured, when the lineage filter changes, or on a');
say('resize while the current level is 0. A resize at any OTHER level recentres and');
say('keeps the zoom. Two consequences:');
say('  - on first paint the fit CAN run against a canvas before layout settles, and a');
say('    small canvas means a small zoom (600x400 -> 0.0227 -> 4 badges);');
say('  - once the level is 0, resize re-fits, which is why a narrow window keeps the');
say('    overview stuck at 3-4 badges instead of panning.');
say('What still needs a browser: the actual first canvas size and the zoom React Flow');
say('reports. That is one console log — a far narrower ask than "why is it empty".');
say('');
say('Note the mechanism it exposes: at zoom 0.01 the glyph is 14400 u wide against a');
say('world 4866 u wide, so a single badge is 3x the width of the entire genealogy and');
say('the collision box swallows everything. The failure is not "too few candidates",');
say('it is "the badge does not fit in the world at that scale".');

hr('3. projectGenealogy across the bands');

const zooms = [0.01, 0.05, 0.0628, 0.1, 0.2, 0.26, 0.2999, 0.3, 0.5, 0.69, 0.7, 1, 2, 3];
say('zoom      level  glyph w×h        edges       visible   share of 154');
const rowsOut = [];
for (const z of zooms) {
  const r = sg.projectGenealogy(nodes, edges, z, [], spineIds);
  const share = (r.visibleIds.size / nodes.length) * 100;
  rowsOut.push({ zoom: z, level: r.level, visible: r.visibleIds.size, edges: r.edges.length, w: r.width, h: r.height });
  say(`${String(z).padEnd(9)} ${r.level}      ${r.width.toFixed(0)}×${r.height.toFixed(0)}`.padEnd(34) +
      `${String(r.edges.length).padStart(4)}       ${String(r.visibleIds.size).padStart(4)}      ${share.toFixed(1)} %`);
}
const monotone = rowsOut.every((r, i) => i === 0 || r.visible >= rowsOut[i - 1].visible);
say('');
say(`visible count monotone as zoom increases: ${monotone ? 'YES' : 'NO'}`);
const drops = [];
for (let i = 1; i < rowsOut.length; i++) if (rowsOut[i].visible < rowsOut[i - 1].visible) drops.push(rowsOut[i - 1].zoom + '->' + rowsOut[i].zoom);
say(`drops: ${drops.length ? drops.join(', ') : 'none'}`);
const p02 = rowsOut.find((r) => r.zoom === 0.2);
const p026 = rowsOut.find((r) => r.zoom === 0.26);
const p03 = rowsOut.find((r) => r.zoom === 0.3);
say('');
say(`around the overview cap: 0.2 -> ${p02.visible} · 0.26 -> ${p026.visible} · 0.3 -> ${p03.visible}`);
say(`WAVE 7 measured the real product at 0.26 -> 27 and 0.30 -> 72 persons on a populated viewport.`);
say(`This replay passes NO preferred ids and spans the whole 4866x14912 world, so the`);
say(`absolute counts are a different question; what is comparable is the SHAPE.`);

hr('4. What the L0 glyph actually is, and why the count is what it is');
const at026 = sg.projectGenealogy(nodes, edges, 0.26, [], spineIds);
say(`at zoom 0.26 the glyph is ${at026.width.toFixed(0)} × ${at026.height.toFixed(0)} world units`);
say(`  = 144/zoom × 44/zoom, i.e. a screen-constant 144×44 px badge`);
say(`candidate filter at L0 is anchors.has(id) -> ${overview.size} candidates`);
const survivors = [...at026.visibleIds].map((id) => byId.get(id)?.name?.ru ?? id);
say(`survivors after the collision box: ${survivors.length} — ${survivors.join(', ')}`);
say('');
say('The collision box is the reason this number is small at L0: every anchor is');
say(`tested against a box ${at026.width.toFixed(0)} u wide, and the anchors sit within a`);
say(`column ${(Math.max(...[...overview].map((id) => pos[id].x)) - Math.min(...[...overview].map((id) => pos[id].x))).toFixed(0)} u wide, so most of them overlap.`);
say('This is a *drawing* consequence, not a data-filter consequence: the same five');
say('people are the candidate set at every zoom below 0.30.');

hr('5. collapseEdges — what the dashed "through N hidden people" paths are');
for (const z of [0.0628, 0.26, 0.7]) {
  const r = sg.projectGenealogy(nodes, edges, z, [], spineIds);
  const folded = r.edges.filter((e) => e.data?.collapsed);
  const hidden = folded.reduce((a, e) => a + (e.data.hiddenCount ?? 0), 0);
  say(`zoom ${String(z).padEnd(7)} edges drawn ${String(r.edges.length).padStart(3)} of which folded ${String(folded.length).padStart(3)}, hiding ${hidden} intermediate people`);
}

hr('6. Mobile: the same projection on 390x844');
const mobileFit = sg.fitGenealogyView(nodes.filter((n) => overview.has(n.id)), 390, 844);
say(`fit(anchors) on a phone: zoom ${mobileFit.zoom.toFixed(4)} -> L${sg.getDetailLevel(mobileFit.zoom)}`);
const mobileAll = sg.fitGenealogyView(nodes, 390, 844);
say(`fit(all) on a phone:     zoom ${mobileAll.zoom.toFixed(4)} -> L${sg.getDetailLevel(mobileAll.zoom)}`);
say(`the projection has NO viewport parameter: it decides by zoom alone, so a phone`);
say(`and a desktop at the same zoom draw the same glyphs. That is the mechanical`);
say(`difference from MapEngine (wave 10 §4), confirmed here in the code path.`);

fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'evidence', '21-projection-replay.txt'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'evidence', '21-projection-curve.json'), JSON.stringify(rowsOut, null, 1));
console.log(`\nwrote evidence/21-projection-replay.txt and 21-projection-curve.json`);
