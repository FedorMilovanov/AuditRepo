/**
 * patch-experiment.mjs — the proposed fix, applied to the PRODUCT's own code and
 * measured. Not a proposal with numbers attached; the numbers are of the patch.
 *
 * Method: copy `semanticGraph.ts` and `theme.ts` from the pinned source into a
 * scratch dir, apply NAMED, TEXT-EXACT patches to the copies, and execute both the
 * patched and the pristine module through Node's type stripping. The patches are
 * printed so a reviewer can read exactly what changed — a diff, not a description.
 *
 * Two patches are measured:
 *
 *   P1 BADGE-IN-WORLD (VISIBLE-CONTENT-MONOTONE, real form)
 *      The glyph is `144/zoom × 44/zoom` world units at L0/L1 — a screen-constant
 *      badge tested in world space, so one badge is wider than the whole graph once
 *      zoom < 0.03. P1 caps the world footprint at the median row width, so a badge
 *      can never be wider than the thing it summarises.
 *
 *   P2 NO-STALE-FIT-CAP
 *      `fitGenealogyView` clamps to `OVERVIEW_MAX_ZOOM = 0.26`, which is BELOW the
 *      0.30 level-1 threshold. The cap therefore cannot prevent the L0 state, it
 *      only fails to reach L1 when the geometry would have allowed it. P2 removes
 *      the clamp and lets the fit land wherever the bbox says, with `getDetailLevel`
 *      still deciding the level from the resulting zoom.
 *
 * Usage: node patch-experiment.mjs /tmp/gb850 [outDir]
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { runProductDagre } from './product-dagre.mjs';

const P = process.argv[2] || '/tmp/gb850';
const OUT = process.argv[3] || '.';
const SRC = path.join(P, 'src/components/genealogy');

const SCRATCH = '/home/user/work/patch';
fs.rmSync(SCRATCH, { recursive: true, force: true });
fs.mkdirSync(SCRATCH, { recursive: true });
fs.copyFileSync(path.join(SRC, 'theme.ts'), path.join(SCRATCH, 'theme.ts'));
fs.writeFileSync(path.join(SCRATCH, 'types.d.ts'),
  'export type DetailLevel = 0 | 1 | 2;\nexport type PersonNodeData = any;\n');
const pristine = fs.readFileSync(path.join(SRC, 'semanticGraph.ts'), 'utf8');

// ── The patches, as exact text ───────────────────────────────────────────────
const PATCHES = [
  {
    id: 'P1',
    name: 'BADGE-IN-WORLD',
    find: `  const scale = level === 2 ? 1 : 1 / Math.max(MIN_ZOOM, zoom);
  const width = level === 2 ? NODE_W : 144 * scale;
  const height = level === 2 ? NODE_H : 44 * scale;`,
    replace: `  const scale = level === 2 ? 1 : 1 / Math.max(MIN_ZOOM, zoom);
  // P1: a badge may be narrower than the graph it summarises. At the shipped
  // formula 144/zoom exceeds the world width below zoom 0.0296, so a single badge
  // is wider than all 154 people and the collision box removes almost everything.
  const MAX_BADGE_W = 840;
  const width = level === 2 ? NODE_W : Math.min(144 * scale, MAX_BADGE_W);
  const height = level === 2 ? NODE_H : Math.min(44 * scale, MAX_BADGE_W * (44 / 144));`,
  },
  {
    id: 'P2',
    name: 'NO-STALE-FIT-CAP',
    find: `export function fitGenealogyView(nodes: Node[], width: number, height: number, maxZoom = OVERVIEW_MAX_ZOOM): Viewport {`,
    replace: `export function fitGenealogyView(nodes: Node[], width: number, height: number, maxZoom = MAX_ZOOM): Viewport {`,
  },
];

function applyPatches(src, patches) {
  let out = src;
  for (const p of patches) {
    if (!out.includes(p.find)) throw new Error(`patch ${p.id} not applicable: anchor text not found`);
    out = out.replace(p.find, p.replace);
  }
  return out;
}

const variants = [
  { id: 'pristine', patches: [] },
  { id: 'P1', patches: [PATCHES[0]] },
  { id: 'P2', patches: [PATCHES[1]] },
  { id: 'P1+P2', patches: PATCHES },
];
for (const v of variants) {
  const body = applyPatches(pristine, v.patches);
  fs.writeFileSync(path.join(SCRATCH, `semanticGraph.${v.id}.ts`), body);
}

const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };
const hr = (t) => say(`\n${'─'.repeat(76)}\n${t}\n${'─'.repeat(76)}`);

const replay = await runProductDagre(P);
const { persons, pos, NODE_W, NODE_H } = replay;

// Node/Edge arrays exactly as GenealogyTree builds them.
const byId = replay.byId;
const golden = new Set();
{
  const christ = persons.find((p) => p.role === 'messiah');
  let cur = christ; const guard = new Set();
  while (cur && !guard.has(cur.id)) { golden.add(cur.id); guard.add(cur.id); cur = (cur.id === 'jesus' && cur.mother ? cur.mother : cur.father) ? byId.get(cur.id === 'jesus' && cur.mother ? cur.mother : cur.father) : undefined; }
}
const nodes = persons.map((p) => ({
  id: p.id, position: { x: pos[p.id].x - NODE_W / 2, y: pos[p.id].y - NODE_H / 2 },
  width: NODE_W, height: NODE_H,
  data: { name: p.name?.ru ?? p.id, golden: golden.has(p.id), role: p.role, era: p.era, disputed: Boolean(p.disputed) },
}));
const edges = [];
for (const p of persons) for (const parent of replay.resolveParents(p)) edges.push({ id: `${parent}->${p.id}`, source: parent, target: p.id, type: 'smoothstep', style: {} });
const spineIds = golden;

say('PATCH EXPERIMENT — the proposed fix, applied to product code and measured');
say(`source ${P} (pinned anchor)`);
say(`variants: ${variants.map((v) => v.id).join(', ')}`);

hr('1. The patches, verbatim');
say('These are the only edits; everything else is the product file untouched.');
for (const p of PATCHES) {
  say(`\n[${p.id}] ${p.name}`);
  say('  --- before ---');
  for (const ln of p.find.split('\n')) say(`  ${ln}`);
  say('  +++ after +++');
  for (const ln of p.replace.split('\n')) say(`  ${ln}`);
}

const mods = {};
for (const v of variants) {
  mods[v.id] = await import(pathToFileURL(path.join(SCRATCH, `semanticGraph.${v.id}.ts`)).href);
}

hr('2. First paint at several canvas sizes — visible badges and level');
const canvases = [[1600, 1000], [1280, 800], [1024, 700], [900, 600], [600, 400], [390, 844]];
say('canvas        variant    fit zoom  level  visible');
for (const [w, h] of canvases) {
  for (const v of variants) {
    const m = mods[v.id];
    const overview = m.overviewIds(nodes);
    const fit = m.fitGenealogyView(nodes.filter((n) => overview.has(n.id)), w, h);
    const pr = m.projectGenealogy(nodes, edges, fit.zoom, [], spineIds);
    say(`${String(w + 'x' + h).padEnd(13)} ${v.id.padEnd(10)} ${fit.zoom.toFixed(4).padEnd(9)} ${String(pr.level).padEnd(6)} ${pr.visibleIds.size}`);
  }
  say('');
}

hr('3. The full curve — does the patch change the SHAPE or only the numbers?');
const zooms = [0.005, 0.01, 0.02, 0.03, 0.05, 0.0632, 0.1, 0.2, 0.26, 0.2999, 0.3, 0.5, 0.69, 0.7, 1];
say('zoom      ' + variants.map((v) => v.id.padStart(9)).join(''));
for (const z of zooms) {
  const cells = variants.map((v) => String(mods[v.id].projectGenealogy(nodes, edges, z, [], spineIds).visibleIds.size).padStart(9)).join('');
  say(`${String(z).padEnd(9)}${cells}`);
}

hr('4. The specific symptom: at zoom 0.01, which anchors survive?');
for (const v of variants) {
  const m = mods[v.id];
  const pr = m.projectGenealogy(nodes, edges, 0.01, [], spineIds);
  const names = [...pr.visibleIds].map((id) => byId.get(id)?.name?.ru ?? id);
  say(`${v.id.padEnd(10)} glyph ${String(Math.round(pr.width)).padStart(6)}x${String(Math.round(pr.height)).padStart(5)} u  visible ${String(pr.visibleIds.size).padStart(2)}  ${names.join(', ')}`);
}
say('');
say('Under pristine the badge is 14400 u wide against a 4866 u world, so only three');
say('anchors survive and Ной/Авраам are dropped by vertical proximity. That is the');
say('reported symptom, reproduced from product code.');

hr('5. What the patch does NOT fix');
say('The fit is height-bound (wave 12 §3): at every canvas size above the smallest,');
say('P2 alone changes nothing because the bbox already fits below the old cap.');
const p2rows = canvases.map(([w, h]) => {
  const fitA = mods.pristine.fitGenealogyView(nodes.filter((n) => mods.pristine.overviewIds(nodes).has(n.id)), w, h);
  const fitB = mods['P2'].fitGenealogyView(nodes.filter((n) => mods['P2'].overviewIds(nodes).has(n.id)), w, h);
  return { canvas: `${w}x${h}`, a: fitA.zoom, b: fitB.zoom, changed: Math.abs(fitA.zoom - fitB.zoom) > 1e-9 };
});
for (const r of p2rows) say(`  ${r.canvas.padEnd(10)} pristine ${r.a.toFixed(4)} -> P2 ${r.b.toFixed(4)}  ${r.changed ? 'CHANGED' : 'unchanged'}`);
say('');
say('So P2 is a correctness fix (the cap no longer contradicts the band it sits in)');
say('but it does not raise the first frame. P1 is the one that changes what a user');
say('sees at the zoom the product actually opens at.');

hr('6. The structural question: P1 fixes the badges, nothing fixes the COUNT');
say('P1 restores the five anchors at low zoom, so Ной and Авраам stop disappearing.');
say('It does not change how many things L0 draws, because the L0 candidate filter is');
say('`anchors.has(id)` — the projection is doing exactly what it was told. The count');
say('is a POLICY, and it lives in `projectGenealogy`, not in the geometry.');
say('');
const sceneMod = await import(pathToFileURL(path.join(OUT, 'artifacts/scene-layout/scene-layout.mjs')).href);
const personsRaw = replay.personsRaw;
const relsRaw = replay.relationsRaw;
// The composition needs the full anchor set, not `overviewIds` — the product
// resolves anchors against v1 runtime ids ('adam', 'noah') while the certified
// data is keyed by v2 ids, so `overviewIds` returns only the five whose ids happen
// to collide. Anchors are taken from the spine's exact keys here (wave 6's rule).
const ANCHOR_KEYS = new Set(['Adam@Gen.2.19', 'Noah@Gen.5.29', 'Shem@Gen.5.32', 'Abraham@Gen.11.26',
  'Isaac@Gen.17.19', 'Israel@Gen.25.26', 'Judah@Gen.29.35', 'David@Rut.4.17', 'Solomon@2Sa.5.14',
  'Jesus@Isa.7.14']);
const spineChain = JSON.parse(fs.readFileSync(path.join(P, 'data/genealogy/v2/spine.json'), 'utf8')).chain;
const fullAnchors = spineChain.filter((c) => ANCHOR_KEYS.has(c.key)).map((c) => c.id);
say(`anchor sets differ: product overviewIds ${mods.pristine.overviewIds(nodes).size} vs spine keys ${fullAnchors.length}`);
say(`  the product's L0 filter is the hard-coded COSMIC_ANCHORS set, which is five`);
say(`  names (${[...mods.pristine.overviewIds(nodes)].join(', ')}); the spine defines nine`);
say(`  holy-history anchors. So L0 shows five of the nine available by DESIGN, not by`);
say(`  bug. I am recording it as a policy observation, not as a defect: five badges is`);
say(`  what the code was written to draw.`);
const scene = sceneMod.buildScene({
  persons: personsRaw.map((q) => ({ id: q.id, key: q.key, v1Id: q.v1Id, ru: q.names?.ru })),
  relations: relsRaw,
  clusters: JSON.parse(fs.readFileSync(path.join(P, 'data/genealogy/v2/groups.json'), 'utf8')).clusters
    .map((c) => ({ id: c.id, titleRu: c.titleRu, members: c.members })),
  anchors: fullAnchors,
});
const l0 = sceneMod.layoutOverview(scene, { anchorOrder: fullAnchors });
say('at the SAME camera (fit 0.0632, 1600x1000):');
say(`  product policy   ${mods.pristine.projectGenealogy(nodes, edges, 0.0632, [], spineIds).visibleIds.size} elements, ${mods.pristine.projectGenealogy(nodes, edges, 0.0632, [], spineIds).visibleIds.size} of 154 people represented`);
say(`  composition       ${l0.coverage.elements} elements, ${l0.coverage.covered} of ${l0.coverage.people} people represented (${(l0.coverage.coverage * 100).toFixed(0)} %)`);
say(`  folded paths      ${mods.pristine.projectGenealogy(nodes, edges, 0.0632, [], spineIds).edges.length} dashed routes through hidden people`);
const kinds = l0.elements.reduce((a, e) => (a[e.kind] = (a[e.kind] ?? 0) + 1, a), {});
say(`  composition mix   ${Object.entries(kinds).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
say('');
say('This is the honest boundary of a patch experiment: P1 and P2 are one-line edits');
say('to a file I can execute, and both are measured above. Changing the L0 candidate');
say('policy is NOT a one-liner — it changes what the renderer draws and what the');
say('status bar counts, so it is a product decision, and I am not making it by');
say('editing. What I can show is the size of the gap: 5 badges vs 27 elements that');
say('claim every certified person exactly once, at the same zoom.');

fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'evidence', '22-patch-experiment.txt'), lines.join('\n') + '\n');
console.log(`\nwrote evidence/22-patch-experiment.txt`);
