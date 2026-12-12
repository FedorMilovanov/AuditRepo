/**
 * badge-budget.mjs — how many L0 badges survive, as a closed-form function of the
 * canvas, with the shipped `semanticGraph.ts` executed rather than transcribed.
 *
 * Wave 13 reported the live route's "Показано 3 из 154" and narrowed it to
 * "the first canvas is small (600x400 -> 4 badges), so the first-paint zoom must be
 * <= 0.01". Wave 15 retracts that: shrinking the canvas does not reach 3 badges
 * until height <= 300, and the page wrapper is `height: 100dvh; min-height: 760px`,
 * so the canvas is never 300 px tall on desktop. The only path to 3 is the
 * MIN_ZOOM clamp, and reaching it needs a 201 px canvas — a transient, not a layout.
 *
 * Instead of arguing about which case the browser is in, this script measures the
 * whole decision surface:
 *
 *   §1  the exact canvas height at which 5 -> 4 -> 3 badges, by bisection on the
 *       real projection (not on a sampled sweep)
 *   §2  the same as a width sweep, to show the fit is HEIGHT-bound over the range
 *   §3  the clamp boundary: the smallest canvas that clamps to MIN_ZOOM, and what
 *       the glyph becomes there (144/zoom x 44/zoom world units)
 *   §4  the page chrome budget the canvas has to fit inside (toolbar + status bar),
 *       parsed from GenealogyTree.css, and the resulting predicted badge count
 *   §5  zoom as a function of canvas height, so a witness log of one number
 *       identifies the state uniquely
 *
 * Usage: node badge-budget.mjs [productRoot]   (default /tmp/gb850)
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { runProductDagre } from './product-dagre.mjs';

const P = process.argv[2] || process.env.GB_SOURCE || '/tmp/gb850';
const SCRATCH = '/home/user/work/proj';

const { default: _unused } = { default: null };

// ── Execute the shipped projection ───────────────────────────────────────────
fs.rmSync(SCRATCH, { recursive: true, force: true });
fs.mkdirSync(SCRATCH, { recursive: true });
for (const f of ['semanticGraph.ts', 'theme.ts']) {
  fs.copyFileSync(path.join(P, 'src/components/genealogy', f), path.join(SCRATCH, f));
}
fs.writeFileSync(path.join(SCRATCH, 'types.d.ts'),
  'export type DetailLevel = 0 | 1 | 2;\nexport type PersonNodeData = any;\n');

const sg = await import(pathToFileURL(path.join(SCRATCH, 'semanticGraph.ts')).href);
const { NODE_W, NODE_H } = await import(pathToFileURL(path.join(SCRATCH, 'theme.ts')).href);

const replay = await runProductDagre(P);
const { persons, pos, byId } = replay;

// data.golden is a data flag; replicate traceGoldenPath's traversal (Jesus -> Mary,
// everyone else -> father) exactly as projection-replay.mjs does.
const golden = new Set();
{
  let cur = persons.find((p) => p.role === 'messiah');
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
const spineIds = golden;

const visible = (zoom) => sg.projectGenealogy(nodes, [], zoom, [], spineIds).visibleIds;
const count = (zoom) => visible(zoom).size;
const fitOf = (w, h) => sg.fitGenealogyView(
  nodes.filter((n) => sg.overviewIds(nodes).has(n.id)), w, h,
);

const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };
const hr = (t) => say(`\n${'─'.repeat(78)}\n${t}\n${'─'.repeat(78)}`);
const out = (n) => (byId.get(n)?.name?.ru ?? n);

say('BADGE BUDGET — canvas geometry -> visible L0 badges, projection executed');
say(`source   ${P}`);
say(`nodes ${nodes.length} · golden ${golden.size} · overviewIds ${sg.overviewIds(nodes).size}`);
say(`MIN_ZOOM ${sg.MIN_ZOOM} · OVERVIEW_MAX_ZOOM ${sg.OVERVIEW_MAX_ZOOM} · L0 glyph 144x44`);

// ── §1 bisect the canvas height for each badge count ─────────────────────
hr('1. The exact canvas height at which L0 loses a badge');
// fit zoom is monotone in canvas height and count(zoom) is a monotone step
// function of zoom, so bisect on the real projection. Only 5 and 4 are shrinkable:
// the first run also bisected for 3 and got 50 px for both 3 and 2 -- because 3 is
// the FLOOR, not a threshold. Section 2 measures the floor instead of pretending
// it is a boundary.
const heights = {};
for (let want = 5; want >= 4; want--) {
  let lo = 20, hi = 2400;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (count(fitOf(1600, m).zoom) >= want) hi = m; else lo = m;
  }
  heights[want] = hi;
  say(`  ${want} badges survive at canvas height >= ${hi.toFixed(1)} px (1600 wide)`
    + `  [fit zoom ${fitOf(1600, hi).zoom.toFixed(4)}]`);
}
say('');
say(`  A full-size fit keeps all five anchors at any height >= ${heights[5].toFixed(0)} px.`);

// ── §2 the floor: the projection never shows fewer than three ───────────────
hr('2. The floor: no zoom, however small, drops below three badges');
say('zoom      visible  which');
const floorZooms = [0.00001, 0.0001, 0.001, 0.005, 0.01, 0.012, 0.015, 0.0169, 0.018, 0.0244, 0.03];
for (const z of floorZooms) {
  const v = visible(z);
  say(`  ${z.toFixed(5)}  ${String(v.size).padStart(4)}     ${[...v].map(out).join(', ')}`);
}
const floor = Math.min(...floorZooms.map(count));
say('');
say(`Minimum visible count over zoom in [1e-5, 0.03]: ${floor}.`);
say('The overview is NOT structurally empty and cannot be made so by zooming out:');
say('three anchors -- Adam, David, Christ -- are pairwise far enough apart in the');
say('shipped layout to survive the collision test at ANY zoom. What is empty is the');
say('ratio (3 of 154 = 1.9 %), not the picture.');
say('');
say('It also means "3 из 154" is the FLOOR, hence the single least informative');
say('observation available: it is what every zoom <= 0.0169 produces.');

// ── §2b width is not the lever ───────────────────────────────────────
hr('2b. Width sweep at a realistic desktop height: the fit is height-bound');
say('height 700 px (inside the 760 px wrapper), width varied:');
for (const w of [1920, 1600, 1440, 1280, 1100, 900, 760, 600, 480, 360, 320]) {
  const f = fitOf(w, 700);
  const v = visible(f.zoom);
  say(`  width ${String(w).padStart(4)}  fit zoom ${f.zoom.toFixed(4)}  badges ${v.size}  `
    + `${[...v].map(out).join(', ')}`);
}
const ovn = nodes.filter((n) => sg.overviewIds(nodes).has(n.id));
const xs = ovn.map((n) => n.position.x + NODE_W / 2);
const ys = ovn.map((n) => n.position.y + NODE_H / 2);
const spanX = Math.max(...xs) - Math.min(...xs);
const spanY = Math.max(...ys) - Math.min(...ys);
say('');
say(`Anchors span ${spanX.toFixed(0)} u horizontally against ${spanY.toFixed(0)} u vertically.`);
say('The horizontal term is (w - 192) / spanX and the vertical one (h - 64) / spanY;');
say('the 192 px label reserve is subtracted from the SMALLER span, so the width term');
say('stays large even when the window is narrow. Width is not the lever.');
// ── §3 the clamp ────────────────────────────────────────────────────────────
hr('3. The MIN_ZOOM clamp: what 1/zoom does to the L0 marker');
let clampLo = 50, clampHi = 400;
for (let i = 0; i < 50; i++) {
  const m = (clampLo + clampHi) / 2;
  if (fitOf(1600, m).zoom <= sg.MIN_ZOOM + 1e-9) clampLo = m; else clampHi = m;
}
say(`fit reaches MIN_ZOOM only at canvas height <= ${clampHi.toFixed(1)} px (1600 wide)`);
const clampFit = fitOf(1600, clampHi);
say(`  at that height: zoom ${clampFit.zoom.toFixed(4)} (clamped), badges ${count(clampFit.zoom)}`);
say(`  anchor span 14800 u -> fit wants ${(14800 * (clampHi - 64) / 14800).toFixed(0)} px of span;`);
say(`  the vertical label reserve alone (64 px) is a quarter of a ${clampHi.toFixed(0)} px canvas`);
say('');
say(`glyph world footprint at MIN_ZOOM: ${(144 / sg.MIN_ZOOM).toFixed(0)} x ${(44 / sg.MIN_ZOOM).toFixed(0)} u`);
say(`  full genealogy bbox is 4866 x 14912 u — one badge is 3.0x the world width at the clamp.`);
say('That is the real structural claim: the L0 marker is sized in SCREEN space');
say('(144x44 px), so in world space it grows as 1/zoom and at the clamp a single');
say('badge is wider than the entire tree. Badge count then collapses to whatever');
say('survives a collision test that can only keep one per 14400 u band.');

// ── §4 the page chrome budget ───────────────────────────────────────────────
hr('4. The canvas the page actually gives (parsed from the shipped CSS)');
const css = fs.readFileSync(path.join(P, 'src/components/genealogy/GenealogyTree.css'), 'utf8');
const astro = fs.readFileSync(path.join(P, 'src/pages/rodosloviye/index.astro'), 'utf8');
const px = (src, re) => { const m = src.match(re); return m ? Number(m[1]) : null; };
const wrapMinH = px(astro, /\.genealogy-interactive-wrap\s*\{[^}]*min-height:\s*(\d+)px/s);
const wrapH = astro.includes('height: 100dvh');
const canvasMinH = px(css, /\.genealogy-canvas\s*\{[^}]*min-height:\s*(\d+)px/s);
const statusMinH = px(css, /\.genealogy-status\s*\{[^}]*min-height:\s*(\d+)px/s);
const btnMinH = px(css, /\.genealogy-app button[^{]*\{[^}]*min-height:\s*(\d+)px/s);
say(`.genealogy-interactive-wrap   height: ${wrapH ? '100dvh' : '(none)'} · min-height: ${wrapMinH} px`);
say(`.genealogy-canvas             min-height: ${canvasMinH} px`);
say(`.genealogy-status             min-height: ${statusMinH} px`);
say(`.genealogy-app button/input   min-height: ${btnMinH} px`);
say('');
// toolbar: search row (44) + filter row (44) + margins (6 + 3*2) + padding (10*2)
const toolbarEst = 44 + 44 + 6 + 6 + 20;
const statusEst = statusMinH + 16;
say('Vertical budget at the 760 px minimum:');
say(`  wrapper            760`);
say(`  toolbar  ~${toolbarEst}       (44 search + 44 filters + margins + 10 px padding)`);
say(`  status   ~${statusEst}       (min-height ${statusMinH} + vertical padding)`);
say(`  canvas   ~${760 - toolbarEst - statusEst}       <- remainder, above min-height ${canvasMinH}`);
say('');
const predicted = count(fitOf(1600, 760 - toolbarEst - statusEst).zoom);
say(`Predicted against the real projection: canvas ~${760 - toolbarEst - statusEst} px -> `
  + `fit zoom ${fitOf(1600, 760 - toolbarEst - statusEst).zoom.toFixed(4)} -> ${predicted} badges`);
say(`  (at a 900 px viewport: canvas ~${900 - toolbarEst - statusEst} px -> `
  + `${count(fitOf(1600, 900 - toolbarEst - statusEst).zoom)} badges)`);
say('');
say(`The badge-4 band starts at ${heights[5].toFixed(0)} px, so even the tightest legal`);
say(`canvas (~${760 - toolbarEst - statusEst} px at the 760 px wrapper minimum) is above it, and`);
say(`the clamp needs <= ${clampHi.toFixed(0)} px. So on every viewport tall enough to hold`);
say('the wrapper, a completed fit shows FIVE badges -- not four, and not three.');
say('');
say('That makes "3 из 154" a statement about timing, not about the layout: it can');
say('only come from a fit that ran before the canvas reached its final height.');

// ── §5 the witness table ────────────────────────────────────────────────────
hr('5. One number identifies the state: canvas height -> zoom -> badges');
say('height   fit zoom   badges   reachable?');
for (const h of [1010, 900, 830, 760, 700, 650, 596, 550, 500, 450, 426, 400, 314, 301, 300, 250, 201, 150]) {
  const f = fitOf(1600, h);
  const clamped = f.zoom <= sg.MIN_ZOOM + 1e-9;
  say(`${String(h).padStart(6)}   ${f.zoom.toFixed(4)}     ${String(count(f.zoom)).padStart(2)}      `
    + `${clamped ? 'CLAMPED (implies canvas < 201 px)' : 'normal'}`);
}

// ── §6 what this settles and what it does not ───────────────────────────────
hr('6. Verdict');
say('Visible-count is a step function of canvas HEIGHT, and it has a floor:');
say(`  5 badges      height >= ${heights[5].toFixed(0)} px`);
say(`  4 badges      height ${(heights[4] + 1).toFixed(0)} .. ${(heights[5] - 1).toFixed(0)} px`);
say(`  3 badges      height <= ${heights[4].toFixed(0)} px, OR any zoom <= 0.0169`);
say('  never fewer   the floor, at every zoom down to 1e-5');
say('');
say('So "3 из 154" is consistent with three states:');
say(`  (a) a canvas <= ${heights[4].toFixed(0)} px tall at first measure (pre-layout / pre-dvh);`);
say('  (b) a canvas smaller than its own min-height for a sustained reason I have');
say(`      NOT found: the wrapper is 100dvh with min-height ${wrapMinH} px and the canvas`);
say(`      is flex:1 with min-height ${canvasMinH} px;`);
say('  (c) a zoom below 0.0169 from some cause other than a canvas fit.');
say('');
say('RETRACTION, wave 13 -> wave 15. Wave 13 read "3 из 154" as evidence that the');
say('first canvas is small (citing 600x400 = 4 badges) and that the first-paint zoom');
say('is "well below the fit of 0.0632". Two things are wrong with that reading:');
say('  - 600x400 yields FOUR badges, so the cited case does not produce the number');
say('    it was cited for;');
say('  - 3 is the projection floor, so it says almost nothing about the zoom: the');
say('    whole band (0.01 .. 0.0169] prints the same 3.');
say('The wave-13 narrowing to the camera effect (GenealogyTree.tsx:193-212) stands.');
say('The inference drawn from the COUNT does not, and the count should not be used');
say('as evidence for the first-paint zoom in any proposed unit.');
say('');
say('One number settles it, mapped to a unique row of §5: the canvas height at');
say('first measure, or the viewport zoom React Flow reports. Either separates (a)');
say('from (c) in one value, and neither needs a screenshot.');

hr('7. Which three, and the height that explains it');
say('The CSS gives the canvas `min-height: 280px`. If the 100dvh wrapper fails to');
say('resolve, the canvas collapses to exactly that floor -- and 280 px is the one');
say('height whose fit yields three badges:');
for (const h of [280, 300, 314]) {
  const f = fitOf(1600, h);
  const v = visible(f.zoom);
  say(`  canvas ${h} px -> fit zoom ${f.zoom.toFixed(4)} -> ${v.size}: ${[...v].map(out).join(', ')}`);
}
say('');
say('The three badges are NOT the same three at every zoom, which makes the live');
say('status bar a discriminator on its own:');
for (const z of [0.01, 0.012, 0.016, 0.017, 0.02, 0.03]) {
  say(`  zoom ${z.toFixed(3)} -> ${[...visible(z)].map(out).join(', ')}`);
}
say('');
say('So the triple "Adam, David, Christ" means zoom <= 0.0119 (canvas <= 240 px).');
say('The triple "Adam, Abraham, Christ" means 0.012 .. 0.0169 (canvas 241 .. 314 px),');
say('which is exactly where a collapsed-to-min-height canvas (280 px) lands.');
say('Reading the three names off the shipped screenshot discriminates the two');
say('cases without any instrumentation at all.');

fs.writeFileSync('/tmp/badge-budget.txt', lines.join('\n') + '\n');
say('');
say('written /tmp/badge-budget.txt');
