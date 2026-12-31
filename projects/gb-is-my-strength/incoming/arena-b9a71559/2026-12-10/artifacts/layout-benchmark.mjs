import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';
import { pathToFileURL, fileURLToPath } from 'node:url';

const PRODUCT = process.env.PRODUCT_ROOT ? path.resolve(process.env.PRODUCT_ROOT) : process.cwd();
const BENCH_ROOT = process.env.BENCH_ROOT ? path.resolve(process.env.BENCH_ROOT) : path.dirname(fileURLToPath(import.meta.url));
const RESULT_PATH = process.env.RESULT_PATH ? path.resolve(process.env.RESULT_PATH) : path.join(BENCH_ROOT, 'layout-benchmark-results.json');
const PERSONS_PATH = path.join(PRODUCT, 'data/genealogy/v2/publishable/persons.json');
const RELATIONS_PATH = path.join(PRODUCT, 'data/genealogy/v2/publishable/relations.json');
const ADAPTER_PATH = path.join(PRODUCT, 'src/components/genealogy/publishableAdapter.mjs');
const LAYOUT_PATH = path.join(PRODUCT, 'src/components/genealogy/layout.ts');
const WIDTH = 172;
const HEIGHT = 112;
const GRAPH_OPTIONS = { rankdir: 'TB', ranksep: 88, nodesep: 56, marginx: 80, marginy: 100 };
const SAMPLES = Number(process.env.SAMPLES ?? 31);
const WARMUPS = Number(process.env.WARMUPS ?? 4);

const personsSource = JSON.parse(fs.readFileSync(PERSONS_PATH, 'utf8'));
const relations = JSON.parse(fs.readFileSync(RELATIONS_PATH, 'utf8'));
const { adaptPublishableGenealogy } = await import(pathToFileURL(ADAPTER_PATH));
const persons = adaptPublishableGenealogy({ persons: personsSource, relations });
if (persons.length !== 154) throw new Error(`Expected 154 adapted persons, got ${persons.length}`);

// Match Product layout.ts: nodes in adapter order; for each person, add primary
// parent first, then remaining father/mother; Jesus' primary lineage is through Mary.
const byId = new Map(persons.map((p) => [p.id, p]));
const resolveParents = (p) => {
  const parentIds = [];
  let primary = null;
  if (p.id === 'jesus' && p.mother && byId.has(p.mother)) primary = p.mother;
  else if (p.father && byId.has(p.father)) primary = p.father;
  else if (p.mother && byId.has(p.mother)) primary = p.mother;
  if (primary) parentIds.push(primary);
  for (const id of [p.father, p.mother]) {
    if (id && byId.has(id) && !parentIds.includes(id)) parentIds.push(id);
  }
  return parentIds;
};
const edges = [];
for (const p of persons) for (const parent of resolveParents(p)) edges.push({ source: parent, target: p.id });
if (edges.length !== 170) throw new Error(`Expected Product topology of 170 edges, got ${edges.length}`);
if (edges.some((e) => e.source === e.target || !byId.has(e.source) || !byId.has(e.target))) throw new Error('Invalid topology edge');

function topoCycleCount() {
  const indegree = new Map(persons.map((p) => [p.id, 0]));
  const childMap = new Map(persons.map((p) => [p.id, []]));
  for (const { source, target } of edges) {
    indegree.set(target, indegree.get(target) + 1);
    childMap.get(source).push(target);
  }
  const queue = [...indegree].filter(([, d]) => d === 0).map(([id]) => id);
  for (let i = 0; i < queue.length; i++) {
    for (const child of childMap.get(queue[i])) {
      indegree.set(child, indegree.get(child) - 1);
      if (indegree.get(child) === 0) queue.push(child);
    }
  }
  return persons.length - queue.length;
}

const require = createRequire(path.join(BENCH_ROOT, 'package.json'));
const dagre = require('@dagrejs/dagre');
const d3Dag = await import(pathToFileURL(require.resolve('d3-dag')));
const dagreVersion = dagre.version;
const d3DagPackage = JSON.parse(fs.readFileSync(path.resolve(path.dirname(require.resolve('d3-dag')), '../package.json'), 'utf8'));
if (dagreVersion !== '3.1.3') throw new Error(`Expected @dagrejs/dagre 3.1.3, got ${dagreVersion}`);
if (d3DagPackage.version !== '2.0.0') throw new Error(`Expected d3-dag 2.0.0, got ${d3DagPackage.version}`);

function graphFor(GraphClass) {
  const graph = new GraphClass();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({ ...GRAPH_OPTIONS });
  for (const p of persons) graph.setNode(p.id, { width: WIDTH, height: HEIGHT });
  for (const { source, target } of edges) graph.setEdge(source, target);
  return graph;
}

function runDagre(label, lib, graphClass, quality) {
  return { label, run: () => {
    const graph = graphFor(graphClass);
    if (quality !== undefined) graph.setGraph({ ...GRAPH_OPTIONS, quality });
    const before = performance.now();
    lib.layout(graph);
    const elapsedMs = performance.now() - before;
    return { graph, elapsedMs };
  } };
}

function pointList(value) {
  if (!Array.isArray(value)) return [];
  return value.map((p) => ({ x: Number(p.x), y: Number(p.y) }));
}
function canonical(graph) {
  const nodeRows = persons.map((p) => {
    const n = graph.node(p.id);
    return [p.id, Number(n.x), Number(n.y), Number(n.width), Number(n.height)];
  });
  const edgeRows = edges.map(({ source, target }) => {
    const e = graph.edge(source, target);
    return [source, target, pointList(e?.points).map((p) => [p.x, p.y])];
  });
  return { nodeRows, edgeRows };
}
function sha256(value) { return crypto.createHash('sha256').update(value).digest('hex'); }
function bbox(nodeRows) {
  const xs = nodeRows.map(([, x, , w]) => [x - w / 2, x + w / 2]).flat();
  const ys = nodeRows.map(([, , y, , h]) => [y - h / 2, y + h / 2]).flat();
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}
function overlapStats(nodeRows) {
  let pairs = 0, maxPenetrationX = 0, maxPenetrationY = 0;
  for (let i = 0; i < nodeRows.length; i++) for (let j = i + 1; j < nodeRows.length; j++) {
    const [, ax, ay, aw, ah] = nodeRows[i], [, bx, by, bw, bh] = nodeRows[j];
    const px = (aw + bw) / 2 - Math.abs(ax - bx);
    const py = (ah + bh) / 2 - Math.abs(ay - by);
    if (px > 1e-7 && py > 1e-7) {
      pairs++;
      maxPenetrationX = Math.max(maxPenetrationX, px);
      maxPenetrationY = Math.max(maxPenetrationY, py);
    }
  }
  return { pairs, maxPenetrationX, maxPenetrationY };
}
function cross2(a, b, c) { return (b.x-a.x)*(c.y-a.y) - (b.y-a.y)*(c.x-a.x); }
function intersection(a, b, c, d) {
  const rx=b.x-a.x, ry=b.y-a.y, sx=d.x-c.x, sy=d.y-c.y;
  const denom=rx*sy-ry*sx;
  if (Math.abs(denom) < 1e-9) return null;
  const qx=c.x-a.x, qy=c.y-a.y;
  const t=(qx*sy-qy*sx)/denom, u=(qx*ry-qy*rx)/denom;
  const e=1e-8;
  if (t < -e || t > 1+e || u < -e || u > 1+e) return null;
  return { x: a.x + t*rx, y: a.y + t*ry };
}
function crossingStats(edgeRows) {
  let edgePairsWithCrossings = 0, properCrossingPoints = 0;
  const edgeCrossCounts = [];
  for (let i = 0; i < edgeRows.length; i++) {
    const [s1,t1,raw1] = edgeRows[i];
    const p1 = raw1.map(([x,y]) => ({x,y}));
    for (let j = i + 1; j < edgeRows.length; j++) {
      const [s2,t2,raw2] = edgeRows[j];
      if (s1 === s2 || s1 === t2 || t1 === s2 || t1 === t2) continue;
      const p2 = raw2.map(([x,y]) => ({x,y}));
      const hits = new Set();
      for (let a = 0; a + 1 < p1.length; a++) for (let b = 0; b + 1 < p2.length; b++) {
        const hit = intersection(p1[a], p1[a+1], p2[b], p2[b+1]);
        if (hit && Number.isFinite(hit.x) && Number.isFinite(hit.y)) hits.add(`${hit.x.toFixed(5)},${hit.y.toFixed(5)}`);
      }
      if (hits.size) { edgePairsWithCrossings++; properCrossingPoints += hits.size; edgeCrossCounts.push(hits.size); }
    }
  }
  return { edgePairsWithCrossings, properCrossingPoints, maxCrossingsBetweenOneEdgePair: Math.max(0,...edgeCrossCounts) };
}
function routeStats(nodeRows, edgeRows) {
  const centers = new Map(nodeRows.map(([id,x,y]) => [id,{x,y}]));
  let totalLength=0, diagonalSegments=0, segments=0, missingRoutes=0;
  const allRouteRows=[];
  for (const [source,target,rawPoints] of edgeRows) {
    const points = rawPoints.map(([x,y]) => ({x,y}));
    const route = points.length >= 2 ? points : [centers.get(source), centers.get(target)];
    if (points.length < 2) missingRoutes++;
    let length=0;
    for (let i=0;i+1<route.length;i++) {
      const dx=route[i+1].x-route[i].x, dy=route[i+1].y-route[i].y;
      length += Math.hypot(dx,dy); segments++;
      if (Math.abs(dx)>1e-6 && Math.abs(dy)>1e-6) diagonalSegments++;
    }
    totalLength+=length;
    allRouteRows.push([source,target,route]);
  }
  return { totalLength, averagePerEdge: totalLength/edgeRows.length, segments, diagonalSegments, orthogonalSegmentShare: segments ? 1-diagonalSegments/segments : null, missingRoutes, allRouteRows };
}
function centerLineCrossings(nodeRows, edgeRows) {
  const centers = new Map(nodeRows.map(([id,x,y]) => [id,[x,y]]));
  const rows = edgeRows.map(([source,target]) => [source,target,[centers.get(source),centers.get(target)]]);
  return crossingStats(rows);
}
function centerLineLength(nodeRows, edgeRows) {
  const centers = new Map(nodeRows.map(([id,x,y]) => [id,{x,y}]));
  const lengths=edgeRows.map(([source,target]) => {
    const a=centers.get(source), b=centers.get(target);
    return Math.hypot(b.x-a.x,b.y-a.y);
  });
  return { totalLength:lengths.reduce((sum,n)=>sum+n,0), averagePerEdge:lengths.reduce((sum,n)=>sum+n,0)/lengths.length, min:Math.min(...lengths), max:Math.max(...lengths) };
}
function segmentCrossesRect(a,b,rect) {
  const eps=1e-7;
  const xmin=rect.xmin+eps, xmax=rect.xmax-eps, ymin=rect.ymin+eps, ymax=rect.ymax-eps;
  if (xmin>=xmax || ymin>=ymax) return false;
  let t0=0,t1=1;
  const dx=b.x-a.x, dy=b.y-a.y;
  for (const [p,q] of [[-dx,a.x-xmin],[dx,xmax-a.x],[-dy,a.y-ymin],[dy,ymax-a.y]]) {
    if (Math.abs(p)<1e-12) { if (q<0) return false; continue; }
    const r=q/p;
    if (p<0) { if (r>t1) return false; if (r>t0) t0=r; }
    else { if (r<t0) return false; if (r<t1) t1=r; }
  }
  return t1-t0>1e-8 && t1>1e-8 && t0<1-1e-8;
}
function edgeNodeIntrusions(nodeRows, allRouteRows) {
  const rects=nodeRows.map(([id,x,y,w,h])=>[id,{xmin:x-w/2,xmax:x+w/2,ymin:y-h/2,ymax:y+h/2}]);
  const hits=[];
  for (const [source,target,route] of allRouteRows) for (const [nodeId,rect] of rects) {
    if (nodeId===source || nodeId===target) continue;
    let hit=false;
    for(let i=0;i+1<route.length;i++) if(segmentCrossesRect(route[i],route[i+1],rect)){hit=true;break;}
    if(hit) hits.push([source,target,nodeId]);
  }
  return { edgeNodePairs: hits.length, samples: hits.slice(0,12) };
}
function structuralStats(nodeRows, edgeRows) {
  const ys = [...new Set(nodeRows.map(([, , y]) => Math.round(y*1000)/1000))].sort((a,b)=>a-b);
  const yOf = new Map(nodeRows.map(([id,,y])=>[id,y]));
  const backwardEdges=edgeRows.filter(([s,t])=>yOf.get(t) <= yOf.get(s)+1e-6).length;
  return { uniqueNodeCenterY: ys.length, backwardOrSameRankEdges: backwardEdges, layers: ys };
}

const candidates = [
  runDagre('dagre-3.1.3-current-options', dagre, dagre.graphlib.Graph),
  runDagre('d3-dag-2.0.0-compatible-default', d3Dag.dagre, d3Dag.dagre.graphlib.Graph),
  runDagre('d3-dag-2.0.0-compatible-fast', d3Dag.dagre, d3Dag.dagre.graphlib.Graph, 'fast'),
];
const runs=new Map(candidates.map((candidate)=>[candidate.label,{candidate,warmups:[],samples:[]} ]));
for(let i=0;i<WARMUPS;i++) for(let offset=0;offset<candidates.length;offset++) {
  const candidate=candidates[(i+offset)%candidates.length];
  runs.get(candidate.label).warmups.push(candidate.run());
}
// Round-robin with a rotating first candidate limits fixed-order CPU/thermal bias.
for(let i=0;i<SAMPLES;i++) for(let offset=0;offset<candidates.length;offset++) {
  const candidate=candidates[(i+offset)%candidates.length];
  runs.get(candidate.label).samples.push(candidate.run());
}
const outputs=[];
for (const {candidate,samples} of runs.values()) {
  const canonicals=samples.map((s)=>canonical(s.graph));
  const first=canonicals[0];
  const determinismHashes=canonicals.map((x)=>sha256(JSON.stringify(x)));
  const nodeRows=first.nodeRows;
  const edgeRows=first.edgeRows;
  const route=routeStats(nodeRows,edgeRows);
  const graphMeta=samples[0].graph.graph();
  const sorted=samples.map((s)=>s.elapsedMs).sort((a,b)=>a-b);
  outputs.push({
    label:candidate.label,
    runtimeMs:{ samples:SAMPLES, median:sorted[Math.floor(sorted.length*0.5)], p90:sorted[Math.min(sorted.length-1,Math.ceil(sorted.length*0.9)-1)], min:sorted[0], max:sorted.at(-1) },
    runtimeSamplesMs:samples.map((s)=>s.elapsedMs),
    deterministic:samples.every((s)=>sha256(JSON.stringify(canonical(s.graph)))===determinismHashes[0]),
    layoutSha256:determinismHashes[0],
    bounds:bbox(nodeRows),
    overlap:overlapStats(nodeRows),
    edgeCrossings:crossingStats(edgeRows),
    centerLineCrossings:centerLineCrossings(nodeRows,edgeRows),
    centerLineLength:centerLineLength(nodeRows,edgeRows),
    edgeNodeIntrusions:edgeNodeIntrusions(nodeRows,route.allRouteRows),
    routedEdgeLength:((({allRouteRows,...rest})=>rest)(route)),
    structure:structuralStats(nodeRows,edgeRows),
    graphMetadata:{ graphWidth: graphMeta.width ?? null, graphHeight: graphMeta.height ?? null },
    _layout: { nodes:nodeRows, edges:edgeRows },
  });
}
const sourceHash=(file)=>sha256(fs.readFileSync(file));
const productFileSHA256={
  persons:sourceHash(PERSONS_PATH),
  relations:sourceHash(RELATIONS_PATH),
  adapter:sourceHash(ADAPTER_PATH),
  layout:sourceHash(LAYOUT_PATH),
};
const expectedSourceHashes={
  persons:'573cca27f2ffce3f7f6c42561c6f6afcd68b2941a066cad4d38823753ed08022',
  relations:'544901b8afc6709ba0e872a5124b6bf8d6d9688f65e40b6cb0c91aecfaf8e8e2',
  adapter:'0d41cd7165f7e8261d7753fbd7743ab9014acbca7cbfe87ff2c1f0b070b3f93e',
  layout:'9f4b85049da779a706d70f07d6fab7a093c875ae6a64505c52f7754429f2a19d',
};
for(const [name,expected] of Object.entries(expectedSourceHashes)) if(productFileSHA256[name]!==expected) {
  throw new Error(`Product ${name} source hash mismatch: expected ${expected}, got ${productFileSHA256[name]}`);
}
const result={
  benchmark:{
    timestampUTC:new Date().toISOString(),
    node:process.version,
    os:`${process.platform} ${process.arch}`,
    productAnchor:'850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5',
    productFileSHA256,
    packages:{ dagre:dagreVersion, d3Dag:d3DagPackage.version },
    input:{ persons:persons.length, parentEdges:edges.length, relationCounts:{ total:relations.length, parent:relations.filter((r)=>r.kind==='parent').length, spouse:relations.filter((r)=>r.kind==='spouse').length, legalParent:relations.filter((r)=>r.kind==='legal-parent').length }, topologyCycleNodes:topoCycleCount(), nodeSize:{width:WIDTH,height:HEIGHT}, graphOptions:GRAPH_OPTIONS, order:'publishable persons JSON order; edges in Product layout.ts resolved-parent order; full graph before filters' },
    measurement:{ samples:SAMPLES, warmups:WARMUPS, timing:'graph construction excluded; only dagre.layout() wall time measured; each sample constructs a fresh graph; candidate order rotates round-robin to reduce fixed-order bias', metrics:'node AABB overlaps; edge crossings from polyline route points (edge pairs sharing graph endpoints excluded); center-to-center edge length; route length; non-incident edge/node box intrusions; bounds from node boxes only' },
  },
  results:outputs,
};
const compact={...result,results:result.results.map(({_layout,...x})=>x)};
fs.mkdirSync(path.dirname(RESULT_PATH),{recursive:true});
const serialized=JSON.stringify(compact,null,2)+'\n';
fs.writeFileSync(RESULT_PATH,serialized);
console.log(serialized);
