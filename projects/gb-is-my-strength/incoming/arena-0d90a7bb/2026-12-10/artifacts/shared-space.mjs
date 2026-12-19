/**
 * shared-space.mjs — wave 7, the architectural question.
 * Two coordinate spaces = two cameras. Can the L0 composition live INSIDE the
 * L1 world (each glyph pinned at the centroid of its members), so that L0 -> L1
 * is an expansion in one space rather than a scene swap?
 */
import fs from 'node:fs';
import dagre from '@dagrejs/dagre';

const P = process.argv[2] || '/tmp/gb4';
const NODE_W = 172, NODE_H = 112;
const pub = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/publishable/persons.json`, 'utf8'));
const rel = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/publishable/relations.json`, 'utf8'));
const spine = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/spine.json`, 'utf8')).chain;
const clusters = JSON.parse(fs.readFileSync(`${P}/data/genealogy/v2/groups.json`, 'utf8')).clusters;
const v1 = JSON.parse(fs.readFileSync(`${P}/data/genealogy/genealogy.json`, 'utf8'));

const v1ByV2 = Object.fromEntries(pub.map(p => [p.id, p.v1Id]));
const v2ByV1 = Object.fromEntries(pub.map(p => [p.v1Id, p.id]));
const V = Object.fromEntries(v1.persons.map(p => [p.id, p]));

// layout (same as wave 4/6, validated)
const byId = new Map(pub.map(p => [p.id, { ...p, father: null, mother: null }]));
const MAT = new Set(['curated-v1-explicit-field','curated-v1-children-index']);
for (const r of rel) { const a = byId.get(r.from), b = byId.get(r.to); if (!a||!b||r.kind!=='parent') continue;
  if (MAT.has(r.authority)) b[r.role]=a.id; else if (r.role==='mother'&&r.evidence?.refsStatus==='editorially-reviewed') b[r.role]=a.id; }
const g = new dagre.graphlib.Graph(); g.setDefaultEdgeLabel(()=>({}));
g.setGraph({rankdir:'TB',ranksep:88,nodesep:56,marginx:80,marginy:100});
for (const p of byId.values()) g.setNode(p.id,{width:NODE_W,height:NODE_H});
const S = new Set(byId.keys());
for (const p of byId.values()) for (const par of [p.father,p.mother]) if (par&&S.has(par)) g.setEdge(par,p.id);
dagre.layout(g);
const pos = id => ({ x: g.node(id).x, y: g.node(id).y });

// ── membership, same discipline as wave 6 (one claim per person) ────────────
const ANCHOR_KEYS = ['Adam@Gen.2.19','Noah@Gen.5.29','Shem@Gen.5.32','Abraham@Gen.11.26','Isaac@Gen.17.19','Israel@Gen.25.26','Judah@Gen.29.35','David@Rut.4.17','Solomon@2Sa.5.14','Jesus@Isa.7.14'];
const anchors = new Set(spine.filter(c=>ANCHOR_KEYS.includes(c.key)).map(c=>c.id));
const runs=[]; let cur=null;
for (const c of spine) { if (anchors.has(c.id)) { if (cur){runs.push(cur);cur=null;} } else (cur ??= {ids:[]}).ids.push(c.id); }
if (cur) runs.push(cur);
const claimed = new Set(anchors);
for (const r of runs) for (const id of r.ids) claimed.add(id);
const cert = c => c.members.filter(m => byId.has(m));
const defs = [
  ...clusters.map(c=>({id:c.id,title:c.titleRu,ids:cert(c)})).sort((a,b)=>a.ids.length-b.ids.length),
  {id:'matriarchs',title:'Женские фигуры',ids:v1.persons.filter(p=>p.role==='matriarch').map(p=>v2ByV1[p.id]).filter(Boolean)},
];
const glyphs=[];
for (const d of defs) { const take=d.ids.filter(i=>!claimed.has(i)); if(!take.length) continue;
  for (const i of take) claimed.add(i); glyphs.push({...d, ids:take}); }

// ── pin every element at its members' centroid ──────────────────────────────
const elems = [];
for (const id of anchors) elems.push({kind:'anchor', id, ids:[id]});
for (const r of runs) elems.push({kind:'run', ids:r.ids});
for (const gl of glyphs) elems.push({kind:'glyph', id:gl.id, title:gl.title, ids:gl.ids});
for (const e of elems) {
  const ps = e.ids.map(pos);
  e.cx = ps.reduce((s,p)=>s+p.x,0)/ps.length;
  e.cy = ps.reduce((s,p)=>s+p.y,0)/ps.length;
  e.spreadX = Math.max(...ps.map(p=>p.x)) - Math.min(...ps.map(p=>p.x));
  e.spreadY = Math.max(...ps.map(p=>p.y)) - Math.min(...ps.map(p=>p.y));
  e.n = e.ids.length;
}
// ── overlap at centroids (glyph box sized by its name fan) ──────────────────
const boxOf = e => e.kind === 'glyph'
  ? { w: 300, h: 40 + Math.ceil(Math.min(e.n, 6)/3)*21 }
  : e.kind === 'run' ? { w: 200, h: 44 } : { w: 236, h: 60 };
let overlaps = 0, worst = null;
const boxes = elems.map(e => { const b = boxOf(e); return { e, x: e.cx - b.w/2, y: e.cy - b.h/2, width: b.w, height: b.h }; });
for (let i=0;i<boxes.length;i++) for (let j=i+1;j<boxes.length;j++) {
  const a=boxes[i], b=boxes[j];
  if (a.x < b.x+b.width && a.x+a.width > b.x && a.y < b.y+b.height && a.y+a.height > b.y) {
    overlaps++;
    const area = Math.min(a.x+a.width,b.x+b.width) - Math.max(a.x,b.x);
    if (!worst || area > worst.area) worst = { area, a: a.e.id||a.e.kind, b: b.e.id||b.e.kind };
  }
}
let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
for (const b of boxes){minX=Math.min(minX,b.x);maxX=Math.max(maxX,b.x+b.width);minY=Math.min(minY,b.y);maxY=Math.max(maxY,b.y+b.height);}
const w = maxX-minX, h = maxY-minY;
console.log('=== COMPOSITION PINNED TO MEMBER CENTROIDS (one coordinate space) ===');
console.log('elements:', elems.length, '| covered persons:', elems.reduce((s,e)=>s+e.n,0), '/154');
console.log(`bbox ${Math.round(w)} x ${Math.round(h)} | aspect ${(w/h).toFixed(3)}`);
console.log('overlapping element pairs at centroids:', overlaps, worst ? `| worst: ${worst.a} x ${worst.b} (${Math.round(worst.area)} units)` : '');
console.log('full-corpus fit if these were the only nodes: zoom 0.0628 (1440x1000) -> at L0 badge 144 screen px');
console.log('\nper-element spread (how far its members are from the centroid):');
console.log('  element                  n   spreadX  spreadY');
for (const e of elems.sort((a,b)=>b.spreadX-a.spreadX).slice(0,10))
  console.log(`  ${String(e.id||e.kind).padEnd(22)} ${String(e.n).padStart(3)} ${String(Math.round(e.spreadX)).padStart(8)} ${String(Math.round(e.spreadY)).padStart(8)}`);

// ── how empty is the tree world? and how far do elements travel? ────────────
const worldArea = w * h;
const cardArea = 154 * NODE_W * NODE_H;
console.log('\n=== WHY THE FITTED VIEW IS UNREADABLE (fill, not style) ===');
console.log(`world bbox area ${(worldArea/1e6).toFixed(1)}M u² | 154 cards occupy ${(cardArea/1e6).toFixed(2)}M u² = ${(100*cardArea/worldArea).toFixed(1)}% fill`);
console.log(`=> ${(100-100*cardArea/worldArea).toFixed(0)}% of the world is empty; a fitted view shows the emptiness, not the people.`);

// transition travel: L0 compact space (wave-6 render, 1400x900) vs L1 tree
const L0 = { w: 1120, h: 630 };
console.log('\n=== TRANSITION: anisotropic stretch, not a translation ===');
console.log(`L0 ${L0.w}x${L0.h} (aspect ${(L0.w/L0.h).toFixed(2)}) -> L1 ${Math.round(w)}x${Math.round(h)} (aspect ${(w/h).toFixed(2)})`);
console.log(`stretch x ${(w/L0.w).toFixed(1)}x, y ${(h/L0.h).toFixed(1)}x -> ratio ${((h/L0.h)/(w/L0.w)).toFixed(1)}:1 anisotropy`);
console.log('a rigid camera move cannot reconcile these; the node positions themselves must animate.');
