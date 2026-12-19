/**
 * morph.mjs — wave 8: the transition as a tested state machine + keyframes.
 *
 * Two questions, both answerable without a browser:
 *   A. STATE: does L0 -> glyph -> person -> back return to the exact same state,
 *      for EVERY glyph and EVERY person? (reversibility / no orphan focus)
 *   B. GEOMETRY: can one animating layer move a glyph's pills to their tree
 *      positions without a second camera? Render keyframes and measure.
 *
 * Positions come from the validated dagre replay (154/170/75/5074x14912) and from
 * wave 6's composition (21 elements, 151/154).
 */
import fs from 'node:fs';
import dagre from '@dagrejs/dagre';
import { Resvg } from '@resvg/resvg-js';

const P = process.argv[2] || '/tmp/gb4';
const OUT = process.argv[3] || '.';
const NODE_W = 172, NODE_H = 112;

const pub = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/publishable/persons.json`, 'utf8'));
const rel = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/publishable/relations.json`, 'utf8'));
const spine = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/spine.json`, 'utf8')).chain;
const clusters = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/groups.json`, 'utf8')).clusters;
const v1 = JSON.parse(fs.readFileSync(`${P}/data/genealogy/genealogy.json`, 'utf8'));
const v1ByV2 = Object.fromEntries(pub.map(p => [p.id, p.v1Id]));
const v2ByV1 = Object.fromEntries(pub.map(p => [p.v1Id, p.id]));
const V = Object.fromEntries(v1.persons.map(p => [p.id, p]));

// ── layout ──────────────────────────────────────────────────────────────────
const byId = new Map(pub.map(p => [p.id, { ...p, father: null, mother: null }]));
const MAT = new Set(['curated-v1-explicit-field', 'curated-v1-children-index']);
for (const r of rel) { const a = byId.get(r.from), b = byId.get(r.to); if (!a || !b || r.kind !== 'parent') continue;
  if (MAT.has(r.authority)) b[r.role] = a.id;
  else if (r.role === 'mother' && r.evidence?.refsStatus === 'editorially-reviewed') b[r.role] = a.id; }
const g = new dagre.graphlib.Graph(); g.setDefaultEdgeLabel(() => ({}));
g.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 });
for (const p of byId.values()) g.setNode(p.id, { width: NODE_W, height: NODE_H });
const S = new Set(byId.keys());
for (const p of byId.values()) for (const par of [p.father, p.mother]) if (par && S.has(par)) g.setEdge(par, p.id);
dagre.layout(g);
const treePos = id => ({ x: g.node(id).x, y: g.node(id).y });

// ── composition (wave 6 discipline) ─────────────────────────────────────────
const ANCHOR_KEYS = ['Adam@Gen.2.19','Noah@Gen.5.29','Shem@Gen.5.32','Abraham@Gen.11.26','Isaac@Gen.17.19','Israel@Gen.25.26','Judah@Gen.29.35','David@Rut.4.17','Solomon@2Sa.5.14','Jesus@Isa.7.14'];
const anchors = spine.filter(c => ANCHOR_KEYS.includes(c.key)).map(c => c.id);
const runs = []; let cur = null;
for (const c of spine) { if (anchors.includes(c.id)) { if (cur) { runs.push(cur); cur = null; } } else (cur ??= { ids: [] }).ids.push(c.id); }
if (cur) runs.push(cur);
const claimed = new Set(anchors);
for (const r of runs) for (const id of r.ids) claimed.add(id);
const defs = [...clusters.map(c => ({ id: c.id, title: c.titleRu, ids: c.members.filter(m => byId.has(m)) })).sort((a, b) => a.ids.length - b.ids.length),
  { id: 'matriarchs', title: 'Женские фигуры', ids: v1.persons.filter(p => p.role === 'matriarch').map(p => v2ByV1[p.id]).filter(Boolean) }];
const glyphs = [];
for (const d of defs) { const take = d.ids.filter(i => !claimed.has(i)); if (!take.length) continue; for (const i of take) claimed.add(i); glyphs.push({ ...d, ids: take }); }

// ── STATE MACHINE ───────────────────────────────────────────────────────────
// One owner, one explicit state object, no implicit camera refs.
const SCENES = { L0: 'L0', GLYPH: 'GLYPH', PERSON: 'PERSON' };
function initialState() { return { scene: SCENES.L0, glyph: null, person: null, history: [] }; }
function push(s) { return { ...s, history: [...s.history, { scene: s.scene, glyph: s.glyph, person: s.person }] }; }
function openGlyph(s, gid) {
  if (s.scene !== SCENES.L0) throw new Error('openGlyph only from L0');
  if (!glyphs.some(x => x.id === gid)) throw new Error('unknown glyph ' + gid);
  return { ...push(s), scene: SCENES.GLYPH, glyph: gid, person: null };
}
function openPerson(s, pid) {
  if (s.scene !== SCENES.GLYPH) throw new Error('openPerson only from GLYPH');
  const gl = glyphs.find(x => x.id === s.glyph);
  if (!gl.ids.includes(pid)) throw new Error(`person ${pid} not in glyph ${s.glyph}`);
  return { ...push(s), scene: SCENES.PERSON, person: pid };
}
function back(s) {
  if (!s.history.length) return s;
  const prev = s.history[s.history.length - 1];
  return { ...prev, history: s.history.slice(0, -1) };
}
function stateKey(s) { return `${s.scene}|${s.glyph || ''}|${s.person || ''}`; }

// A. exhaustive reversibility over every glyph x every member
let checked = 0, fails = [];
for (const gl of glyphs) {
  const s0 = initialState();
  const s1 = openGlyph(s0, gl.id);
  for (const pid of gl.ids) {
    const s2 = openPerson(s1, pid);
    const s3 = back(s2);            // person -> glyph
    const s4 = back(s3);            // glyph -> L0
    checked++;
    if (stateKey(s3) !== stateKey(s1)) fails.push(`back-to-glyph ${gl.id}/${pid}`);
    if (stateKey(s4) !== stateKey(s0)) fails.push(`back-to-L0 ${gl.id}/${pid}`);
    if (s4.history.length !== 0) fails.push(`history leak ${gl.id}/${pid}`);
  }
}
console.log('=== A. STATE MACHINE (exhaustive) ===');
console.log(`glyphs ${glyphs.length}, person-openings tested ${checked}, failures ${fails.length}`);
if (fails.length) console.log(fails.slice(0, 5));
// illegal transitions must throw, not silently pass
for (const [label, fn] of [
  ['openPerson from L0', () => openPerson(initialState(), glyphs[0].ids[0])],
  ['openGlyph while in GLYPH', () => openGlyph(openGlyph(initialState(), glyphs[0].id), glyphs[1].id)],
  ['openPerson not in glyph', () => openPerson(openGlyph(initialState(), glyphs[0].id), '__nope__')],
  ['back from L0', () => back(initialState())],
]) {
  try { const r = fn(); console.log(`  ${label}: NO THROW -> ${JSON.stringify(r).slice(0, 40)}`); }
  catch (e) { console.log(`  ${label}: throws (${e.message.slice(0, 42)})`); }
}

// ── B. MORPH GEOMETRY ───────────────────────────────────────────────────────
// Pick the largest glyph; each member starts at its pill inside the glyph box and
// ends at its tree position. Interpolate positions, fade everything else.
const gl = glyphs.sort((a, b) => b.ids.length - a.ids.length)[0];
const show = gl.ids.slice(0, 12);
const treeSet = show.map(id => treePos(id));
const tMinX = Math.min(...treeSet.map(p => p.x)), tMaxX = Math.max(...treeSet.map(p => p.x));
const tMinY = Math.min(...treeSet.map(p => p.y)), tMaxY = Math.max(...treeSet.map(p => p.y));
// glyph layout: 3 columns of pills
const pillStart = show.map((id, i) => ({ x: (i % 3) * 110, y: Math.floor(i / 3) * 30 }));
// normalise both spaces into a 1200x760 canvas
const norm = (p, src, pad = 60) => {
  const sx = (1200 - pad * 2) / Math.max(1, src.maxX - src.minX);
  const sy = (760 - pad * 2) / Math.max(1, src.maxY - src.minY);
  return { x: pad + (p.x - src.minX) * sx, y: pad + (p.y - src.minY) * sy };
};
const pillSrc = { minX: 0, maxX: 220, minY: 0, maxY: 150 };
const treeSrc = { minX: tMinX - 100, maxX: tMaxX + 100, minY: tMinY - 80, maxY: tMaxY + 80 };
const A = pillStart.map(p => norm(p, pillSrc));
const B = treeSet.map(p => norm(p, treeSrc));
// travel distance, in canvas px
const travels = A.map((a, i) => Math.hypot(B[i].x - a.x, B[i].y - a.y));
console.log('\n=== B. MORPH GEOMETRY ===');
console.log(`glyph "${gl.title}" members shown ${show.length} of ${gl.ids.length}`);
console.log(`travel per node: min ${Math.round(Math.min(...travels))} px, median ${Math.round(travels.sort((a,b)=>a-b)[Math.floor(travels.length/2)])} px, max ${Math.round(Math.max(...travels))} px`);
const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
// monotone / no-overshoot check on the interpolant
let mono = true, prev = -1;
for (let t = 0; t <= 1.0001; t += 0.02) { const e = easeInOut(t); if (e < prev - 1e-9) mono = false; prev = e; }
console.log(`easing monotone without overshoot: ${mono}`);
// crossing check: do two nodes' straight-line paths cross? (they would swap visually)
let crossings = 0;
const seg = (p1, p2, p3, p4) => {
  const d = (p2.x - p1.x) * (p4.y - p3.y) - (p2.y - p1.y) * (p4.x - p3.x);
  if (Math.abs(d) < 1e-9) return false;
  const ua = ((p3.x - p1.x) * (p4.y - p3.y) - (p3.y - p1.y) * (p4.x - p3.x)) / d;
  const ub = ((p3.x - p1.x) * (p2.y - p1.y) - (p3.y - p1.y) * (p2.x - p1.x)) / d;
  return ua > 0.02 && ua < 0.98 && ub > 0.02 && ub < 0.98;
};
for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++)
  if (seg(A[i], B[i], A[j], B[j])) crossings++;
console.log(`straight-line path crossings: ${crossings} of ${show.length * (show.length - 1) / 2} pairs`);

// keyframe filmstrip — 4 frames side by side, each a full 640x420 panel
const PW = 640, PH = 420, COLS = 4, TS = [0, 0.35, 0.7, 1];
const W = PW * COLS, H = PH + 56;
const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ease2 = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const names = show.map(id => pub.find(x => x.id === id).names.ru);

// One shared normalisation for BOTH spaces so the morph is a genuine position
// interpolation (not a per-frame rescale, which would fake the effect).
const allX = [...A.map(p => p.x), ...B.map(p => p.x)];
const allY = [...A.map(p => p.y), ...B.map(p => p.y)];
const PAD = 46;
const fitX = (PW - PAD * 2) / (Math.max(...allX) - Math.min(...allX));
const fitY = (PH - PAD * 2 - 24) / (Math.max(...allY) - Math.min(...allY));
const sc = Math.min(fitX, fitY);
const nx = x => PAD + (x - Math.min(...allX)) * sc;
const ny = y => PAD + 24 + (y - Math.min(...allY)) * sc;
const A2 = A.map(p => ({ x: nx(p.x), y: ny(p.y) }));
const B2 = B.map(p => ({ x: nx(p.x), y: ny(p.y) }));

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#f3eee3"/>`;
TS.forEach((t, fi) => {
  const e = ease2(t);
  const ox = fi * PW;
  svg += `<rect x="${ox + 6}" y="6" width="${PW - 12}" height="${PH - 12}" rx="8" fill="#faf6ee" stroke="#e0d5bf"/>`;
  svg += `<text x="${ox + 18}" y="30" font-family="system-ui" font-size="13" fill="#7a6a55">t = ${t.toFixed(2)}${t === 0 ? '  (глиф L0)' : t === 1 ? '  (дерево L1)' : ''}</text>`;
  // glyph container fades out as the pills leave
  if (e < 0.6) svg += `<rect x="${ox + 24}" y="44" width="${PW - 60}" height="${PH - 80}" rx="10" fill="#fdf6e6" stroke="#d9b96b" opacity="${(1 - e / 0.6).toFixed(2)}"/>`;
  // paths of travel for reference
  A2.forEach((a, i) => { svg += `<path d="M${ox + a.x},${a.y} L${ox + a.x + (B2[i].x - a.x) * e},${a.y + (B2[i].y - a.y) * e}" stroke="#e6dcc6" stroke-width="0.8" opacity="0.7"/>`; });
  A2.forEach((a, i) => {
    const px = ox + a.x + (B2[i].x - a.x) * e;
    const py = a.y + (B2[i].y - a.y) * e;
    const r = e > 0.85 ? 17 : 11;
    svg += `<circle cx="${px}" cy="${py}" r="${r}" fill="#fffdf8" stroke="${e > 0.85 ? '#b8912f' : '#d9c8a8'}" stroke-width="1.3"/>`;
    if (e > 0.85) svg += `<text x="${px}" y="${py + 3}" text-anchor="middle" font-family="system-ui" font-size="7.5" fill="#3b3228">${esc(names[i].slice(0, 7))}</text>`;
  });
  if (fi < COLS - 1) svg += `<path d="M${ox + PW - 12},${PH / 2} l7,-6 v12 z" fill="#b8912f" opacity="0.5"/>`;
});
svg += `<text x="18" y="${H - 14}" font-family="system-ui" font-size="11" fill="#a2927a">Morph keyframes · глиф «${esc(gl.title)}» · ${show.length} из ${gl.ids.length} участников · одна плоскость, без смены камеры · пути ${Math.round(Math.min(...travels))}–${Math.round(Math.max(...travels))} px</text></svg>`;
fs.writeFileSync(`${OUT}/morph-keyframes.svg`, svg);
const r = new Resvg(svg, { fitTo: { mode: 'width', value: W }, font: { loadSystemFonts: true } });
fs.writeFileSync(`${OUT}/morph-keyframes.png`, r.render().asPng());
console.log('\nwrote morph-keyframes.png', W + 'x' + H);

// ── C. does the morph endpoint itself look like the tree we criticise? ─────
const bw = tMaxX - tMinX, bh = tMaxY - tMinY;
console.log('\n=== C. THE ENDPOINT IS HONEST BUT STILL A THREAD ===');
console.log(`glyph "${gl.title}" subset at t=1: bbox ${Math.round(bw)} x ${Math.round(bh)} (aspect ${(bw / bh).toFixed(3)}), ${show.length} nodes`);
console.log(`whole tree: aspect 0.338 | this subset: aspect ${(bw / bh).toFixed(3)}`);
console.log('=> the morph does not promise a wide picture; it delivers the true shape of the');
console.log('   lineage the user opened. The vertical thread is CORRECT inside a single line.');
