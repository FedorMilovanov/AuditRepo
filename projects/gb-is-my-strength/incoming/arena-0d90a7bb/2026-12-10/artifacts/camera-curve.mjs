/**
 * cam.mjs — wave 7: the camera, not the picture.
 * Faithful re-implementation of src/components/genealogy/semanticGraph.ts
 * (projectGenealogy / overviewIds / collapseEdges) + theme constants, to measure
 * what the shipped camera can actually reach at each zoom.
 */
import fs from 'node:fs';
import dagre from '@dagrejs/dagre';

const P = process.argv[2] || '/tmp/gb4';
const NODE_W = 172, NODE_H = 112;
const MIN_ZOOM = 0.01, MAX_ZOOM = 3, OVERVIEW_MAX_ZOOM = 0.26;
const LEVEL1_MIN = 0.3, LEVEL2_MIN = 0.7;
const COSMIC_ANCHORS = new Set(['adam', 'noah', 'abram', 'david', 'jesus']);

// ── layout (validated in wave 4: reproduces 154/170/75/5074x14912) ───────────
const pub = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/publishable/persons.json`, 'utf8'));
const rel = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/publishable/relations.json`, 'utf8'));
const byId = new Map(pub.map(p => [p.id, { ...p, father: null, mother: null }]));
const MAT = new Set(['curated-v1-explicit-field', 'curated-v1-children-index']);
for (const r of rel) {
  const a = byId.get(r.from), b = byId.get(r.to);
  if (!a || !b || r.kind !== 'parent') continue;
  if (MAT.has(r.authority)) b[r.role] = a.id;
  else if (r.role === 'mother' && r.evidence?.refsStatus === 'editorially-reviewed') b[r.role] = a.id;
}
const persons = [...byId.values()];
const g = new dagre.graphlib.Graph(); g.setDefaultEdgeLabel(() => ({}));
g.setGraph({ rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 });
for (const p of persons) g.setNode(p.id, { width: NODE_W, height: NODE_H });
const S = new Set(persons.map(p => p.id));
for (const p of persons) for (const par of [p.father, p.mother]) if (par && S.has(par)) g.setEdge(par, p.id);
dagre.layout(g);
const nodes = persons.map(p => ({ id: p.id, x: g.node(p.id).x, y: g.node(p.id).y, data: {} }));
const byIdNode = new Map(nodes.map(n => [n.id, n]));

// ── semanticGraph.ts, re-implemented ────────────────────────────────────────
const centerOf = n => ({ x: n.x, y: n.y });
const getDetailLevel = z => z < LEVEL1_MIN ? 0 : z < LEVEL2_MIN ? 1 : 2;
const boxesOverlap = (a, b, gap = 0) =>
  a.x < b.x + b.width + gap && a.x + a.width + gap > b.x &&
  a.y < b.y + b.height + gap && a.y + a.height + gap > b.y;

function fitGenealogyView(ns, width, height, maxZoom = OVERVIEW_MAX_ZOOM) {
  if (!ns.length) return { x: width / 2, y: height / 2, zoom: maxZoom };
  const c = ns.map(centerOf);
  const minX = Math.min(...c.map(p => p.x)), maxX = Math.max(...c.map(p => p.x));
  const minY = Math.min(...c.map(p => p.y)), maxY = Math.max(...c.map(p => p.y));
  const zoom = Math.max(MIN_ZOOM, Math.min(maxZoom,
    Math.max(1, width - 192) / Math.max(1, maxX - minX),
    Math.max(1, height - 64) / Math.max(1, maxY - minY)));
  return { zoom, x: width / 2 - (minX + maxX) / 2 * zoom, y: height / 2 - (minY + maxY) / 2 * zoom };
}
function overviewIds(ns) {
  const a = ns.filter(n => COSMIC_ANCHORS.has(n.id));
  if (a.length) return new Set(a.map(n => n.id));
  const ordered = [...ns].sort((x, y) => x.y - y.y || x.id.localeCompare(y.id));
  const out = new Set();
  const k = Math.min(5, ordered.length);
  for (let i = 0; i < k; i++) out.add(ordered[Math.round(i * (ordered.length - 1) / Math.max(1, k - 1))].id);
  return out;
}
const KEY_ROLES = new Set(['patriarch','king','messiah','prophet','matriarch','priest','governor','foster-father']);
const roleOf = id => pub.find(p => p.id === id)?.role;
const golden = new Set(); // goldenPath: not needed for the count at level 0

function projectGenealogy(ns, zoom, spineIds = new Set()) {
  const level = getDetailLevel(zoom);
  const scale = level === 2 ? 1 : 1 / Math.max(MIN_ZOOM, zoom);
  const width = level === 2 ? NODE_W : 144 * scale;
  const height = level === 2 ? NODE_H : 44 * scale;
  const anchors = overviewIds(ns);
  const candidates = ns.filter(n => level === 2 ||
    (level === 0 ? anchors.has(n.id)
      : spineIds.has(n.id) || KEY_ROLES.has(roleOf(n.id)) || pub.find(p => p.id === n.id)?.disputed));
  const priority = n => anchors.has(n.id) ? 1 : spineIds.has(n.id) ? 2 : 3;
  candidates.sort((a, b) => priority(a) - priority(b) || a.y - b.y || a.id.localeCompare(b.id));
  const visible = []; const occupied = [];
  for (const n of candidates) {
    const c = centerOf(n);
    const box = { x: c.x - width / 2, y: c.y - height / 2, width, height };
    if (level !== 2 && occupied.some(o => boxesOverlap(box, o, level === 0 ? 0 : 8 * scale))) continue;
    occupied.push(box); visible.push(n.id);
  }
  return { level, visible, boxW: width, boxH: height, screenW: (level === 2 ? NODE_W : 144) , screenH: (level === 2 ? NODE_H : 44) };
}

// ── 1. The constant ordering ────────────────────────────────────────────────
console.log('=== 1. THREE CONSTANTS, ONE ORDERING BUG ===');
console.log(`OVERVIEW_MAX_ZOOM = ${OVERVIEW_MAX_ZOOM}   level1 threshold = ${LEVEL1_MIN}`);
console.log(`getDetailLevel(${OVERVIEW_MAX_ZOOM}) = ${getDetailLevel(OVERVIEW_MAX_ZOOM)}  <-- a fitted overview can NEVER be level 1`);
// what zoom the certified corpus actually needs
let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
for (const n of nodes){minX=Math.min(minX,n.x-NODE_W/2);maxX=Math.max(maxX,n.x+NODE_W/2);minY=Math.min(minY,n.y-NODE_H/2);maxY=Math.max(maxY,n.y+NODE_H/2);}
const W = maxX-minX, H = maxY-minY;
for (const [w,h,label] of [[1440,1000,'1440x1000'],[1300,850,'1300x850'],[1280,720,'1280x720']]) {
  const need = Math.min((w-192)/W, (h-64)/H);
  console.log(`  ${label}: full-corpus fit needs zoom ${need.toFixed(4)} | capped at ${OVERVIEW_MAX_ZOOM} -> level ${getDetailLevel(Math.min(need,OVERVIEW_MAX_ZOOM))}`);
}

// ── 2. What the shipped camera reaches at the initial view ──────────────────
console.log('\n=== 2. INITIAL VIEW (fitOverview: fits 5 COSMIC_ANCHORS only) ===');
const anchorNodes = nodes.filter(n => COSMIC_ANCHORS.has(n.id));
console.log('  COSMIC_ANCHORS present in certified corpus:', anchorNodes.map(n => n.id).join(', '));
for (const [w,h,label] of [[1440,1000,'1440x1000'],[1300,850,'1300x850'],[390,700,'390x700 mobile']]) {
  const vp = fitGenealogyView(anchorNodes, w, h);
  const pr = projectGenealogy(nodes, vp.zoom);
  console.log(`  ${label}: zoom ${vp.zoom.toFixed(4)} -> level ${pr.level}, visible ${pr.visible.length}/154 ${pr.visible.length<=8?'['+pr.visible.join(', ')+']':''}`);
}

// ── 3. The curve: visible count vs zoom (the "cliffs") ──────────────────────
console.log('\n=== 3. VISIBLE PERSONS AS A FUNCTION OF ZOOM ===');
const spineIds = new Set(JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/spine.json`,'utf8')).chain.map(c => c.id));
console.log('  zoom    level  visible  of 154   note');
const spineKeys = new Set();
for (const z of [0.05,0.0531,0.1,0.2,0.26,0.29,0.3,0.4,0.5,0.6,0.69,0.7,0.8,1.0,1.5,2.0]) {
  const pr = projectGenealogy(nodes, z, spineKeys);
  const note = z === 0.0531 ? 'shipped initial view' : z === 0.26 ? 'OVERVIEW_MAX_ZOOM (cap)' : z === 0.3 ? 'level-1 threshold' : z === 0.7 ? 'level-2 threshold' : '';
  console.log(`  ${z.toFixed(4).padStart(6)}   ${pr.level}      ${String(pr.visible.length).padStart(3)}     ${(100*pr.visible.length/154).toFixed(1).padStart(5)}%   ${note}`);
}
