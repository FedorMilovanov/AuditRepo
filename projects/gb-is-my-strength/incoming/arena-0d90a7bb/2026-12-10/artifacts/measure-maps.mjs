/**
 * measure-maps.mjs — wave 10: does the genealogy pathology exist in MapEngine?
 * Two engines, compared on the properties my genealogy waves measured.
 * MapEngine: src/runtime/atlas-runtime.js — replayed from source, not guessed.
 */
import fs from 'node:fs';

const P = process.argv[2] || '/tmp/gb4';
const DESKTOP = { id: 'desktop', w: 1600, h: 1000, min: 350, max: 2200, padX: 320, padY: 230 };
const COMPACT = { id: 'compact', w: 620, h: 1180, min: 220, max: 850, padX: 100, padY: 100 };

// ── 1. the numbers the engine's own layout produces ────────────────────────
function groupCenters(n, profile) {
  const out = [];
  if (profile.id === 'compact') {
    const columns = 2, rows = Math.ceil(n / columns), xInset = 154, yInset = 144;
    const xGap = profile.w - xInset * 2, yGap = rows > 1 ? (profile.h - yInset * 2) / (rows - 1) : 0;
    for (let i = 0; i < n; i++) out.push({ x: xInset + (i % columns) * xGap, y: yInset + Math.floor(i / columns) * yGap });
    return out;
  }
  out.push({ x: profile.w / 2, y: profile.h / 2 });
  for (let i = 0; i < n - 1; i++) {
    const angle = -Math.PI / 2 + Math.PI * 2 * i / Math.max(1, n - 1);
    const stagger = i % 2 ? 1 : 0.88;
    out.push({ x: profile.w / 2 + Math.cos(angle) * 565 * stagger, y: profile.h / 2 + Math.sin(angle) * 360 * stagger });
  }
  return out;
}
function nodeSpan(nodesPerGroup, profile, ringSize) {
  // max radius a node can reach from its group centre
  const rings = Math.ceil((nodesPerGroup - 1) / ringSize);
  const rx = (profile.id === 'compact' ? 48 : 92) + Math.max(0, rings - 1) * (profile.id === 'compact' ? 40 : 68);
  const ry = (profile.id === 'compact' ? 38 : 72) + Math.max(0, rings - 1) * (profile.id === 'compact' ? 32 : 54);
  return { rx, ry, rings };
}

console.log('=== 1. GROUP CENTRES: do they stay inside the world? ===');
for (const [profile, nGroups, ringSize] of [[DESKTOP, 8, 9], [DESKTOP, 12, 9], [COMPACT, 8, 6], [COMPACT, 12, 6]]) {
  const cs = groupCenters(nGroups, profile);
  const xs = cs.map(c => c.x), ys = cs.map(c => c.y);
  const inside = cs.filter(c => c.x >= 0 && c.x <= profile.w && c.y >= 0 && c.y <= profile.h).length;
  console.log(`  ${profile.id} ${nGroups} groups: x ${Math.min(...xs)}..${Math.max(...xs)}, y ${Math.min(...ys)}..${Math.max(...ys)} | centres inside world ${inside}/${nGroups}`);
}
// the outer-ring radius is FIXED at 565*stagger regardless of world size
console.log(`  outer radius desktop: 565 x [0.88..1.0] = ${(565 * 0.88).toFixed(0)}..565 px in a ${DESKTOP.w}x${DESKTOP.h} world`);
console.log(`  with 8 groups the topmost centre is y = ${(DESKTOP.h / 2 - 360).toFixed(0)}; with 12 groups the leftmost is x = ${(DESKTOP.w / 2 - 565).toFixed(0)}`);

// ── 2. zoom: a WORLD-WIDTH model, not a scale factor ───────────────────────
console.log('\n=== 2. ZOOM = viewBox width (min/max clamp), level by inverse scale ===');
const levels = (profile, w) => { const s = profile.w / w; return s < 1.35 ? 'overview' : s < 2.45 ? 'cluster' : 'detail'; };
for (const profile of [DESKTOP, COMPACT]) {
  const rows = [];
  for (const w of [profile.max, profile.w, 1000, 700, profile.min]) {
    if (w < profile.min || w > profile.max) continue;
    rows.push(`${w}px→${levels(profile, w)}`);
  }
  console.log(`  ${profile.id}: zoom-out limit ${profile.max} (${(profile.max / profile.w).toFixed(2)}x) → ${levels(profile, profile.max)}; default ${profile.w} → ${levels(profile, profile.w)}; zoom-in limit ${profile.min} → ${levels(profile, profile.min)}`);
}
console.log('  => "overview" is reachable by zooming OUT, and the max zoom-out is 1.375x the world.');
console.log('     Genealogy: "overview" is the fitted initial view and can never be level 1. INVERTED.');

// ── 3. two worlds, not one fit ─────────────────────────────────────────────
console.log('\n=== 3. TWO HAND-TUNED WORLDS ===');
console.log(`  desktop ${DESKTOP.w}x${DESKTOP.h} (${(DESKTOP.w / DESKTOP.h).toFixed(2)}) with pad ${DESKTOP.padX}/${DESKTOP.padY}`);
console.log(`  compact ${COMPACT.w}x${COMPACT.h} (${(COMPACT.w / COMPACT.h).toFixed(2)}) with pad ${COMPACT.padX}/${COMPACT.padY}`);
console.log('  => a media query swaps the whole layout topology (radial↔2-column grid), not a rescale.');
console.log('     Genealogy has ONE world (5074x14912, aspect 0.34) fitted into both; wave 1 measured 27 rows at 390px.');

// ── 4. CLUSTERING: exclusive or overlapping? ───────────────────────────────
console.log('\n=== 4. GROUP ASSIGNMENT ===');
const relations = JSON.parse(fs.readFileSync(`${P}/data/relations.json`, 'utf8')).relations;
console.log(`  source relations: ${relations.length}, kinds ${new Set(relations.map(r => r.kind)).size}`);
console.log('  runtime: nodes are partitioned by node.atlasGroup (data.groups.forEach + filter) — EXCLUSIVE.');
console.log('  genealogy clusters: overlapping cover (121 of 143 persons in >=2 clusters, wave 6).');
console.log('  => the map engine\'s grouping cannot express "a person belongs to a lineage AND a Gospel list";');
console.log('     genealogy needs overlap, and the map engine is the wrong donor for that primitive.');

// ── 5. the engine already has what genealogy lacks ─────────────────────────
console.log('\n=== 5. WHAT THE MAP ENGINE ALREADY HAS THAT GENEALOGY LACKS ===');
for (const [feature, where] of [
  ['two hand-tuned worlds + media-query topology swap', 'DESKTOP_WORLD / COMPACT_WORLD'],
  ['zoom clamp by viewBox width with min/max', 'zoomAt → profile.min/max'],
  ['reachable semantic levels (overview/cluster/detail)', 'scale thresholds 1.35 / 2.45'],
  ['deterministic seed for edge bend (no Math.random)', 'bendSeed from edge.id char codes'],
  ['focus restore after layout change', 'restoreFocusAfterLayout + ResizeObserver'],
  ['no-script + recovery fallback', 'AtlasRecovery / AtlasNoScriptFallback'],
]) console.log(`  - ${feature}  [${where}]`);

// ── 6. negative control: what does NOT transfer ────────────────────────────
console.log('\n=== 6. NEGATIVE CONTROL: WHAT DOES NOT TRANSFER ===');
const ring = nodeSpan(50, DESKTOP, 9);
console.log(`  radial rings: 50 nodes -> ${ring.rings} rings, span ${ring.rx}x${ring.ry} from the centre`);
console.log('  => a genealogy lineage has ONE node per generation; a radial ring would place 9');
console.log('     generations on a circle at the same distance from a hub. Generation ordering is lost.');
console.log('  => the map layout is a CLUSTER overview; it cannot carry rank/order. Do not donate the layout.');
