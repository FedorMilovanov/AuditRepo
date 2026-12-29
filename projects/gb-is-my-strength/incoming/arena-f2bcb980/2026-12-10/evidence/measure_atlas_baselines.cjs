#!/usr/bin/env node
/**
 * measure_atlas_baselines.mjs — read-only empirical measurement & PFLP experiment
 * against a local checkout of FedorMilovanov/gb-is-my-strength (default: /tmp/gb-product).
 *
 * Outputs JSON metrics to stdout (and optional --out <file>).
 * Does NOT modify the target repository.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const args = process.argv.slice(2);
let repoRoot = '/tmp/gb-product';
let outFile = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--repo' && args[i + 1]) repoRoot = args[++i];
  else if (args[i] === '--out' && args[i + 1]) outFile = args[++i];
}

if (!fs.existsSync(path.join(repoRoot, 'package.json'))) {
  console.error(`Target repo not found at ${repoRoot}`);
  process.exit(1);
}

const gitSha = execFileSync('git', ['-C', repoRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, rel), 'utf8'));
}

// ── 1. Genealogy topology & build SVG element census ───────────────────────────
function measureGenealogy() {
  const meta = readJson('data/genealogy/v2/meta.json');
  const pubPersonsRaw = readJson('data/genealogy/v2/publishable/persons.json');
  const pubPersons = Array.isArray(pubPersonsRaw) ? pubPersonsRaw : (pubPersonsRaw.persons || []);
  const pubRelsRaw = readJson('data/genealogy/v2/publishable/relations.json');
  const pubRels = Array.isArray(pubRelsRaw) ? pubRelsRaw : (pubRelsRaw.relations || []);
  const rawPersonsRaw = readJson('data/genealogy/v2/persons.json');
  const rawPersons = Array.isArray(rawPersonsRaw) ? rawPersonsRaw : (rawPersonsRaw.persons || []);
  const rawEdgesRaw = readJson('data/genealogy/v2/edges.json');
  const rawEdges = Array.isArray(rawEdgesRaw) ? rawEdgesRaw : (rawEdgesRaw.edges || []);
  const gospelSeq = readJson('data/genealogy/v2/publishable/gospel-sequences.json');

  const buildDir = path.join(repoRoot, 'data/genealogy/v2/build');
  const svgMetrics = {};
  for (const fname of fs.readdirSync(buildDir).sort()) {
    if (!fname.endsWith('.svg') && !fname.endsWith('.html')) continue;
    const content = fs.readFileSync(path.join(buildDir, fname), 'utf8');
    const tags = ['path', 'rect', 'circle', 'line', 'text', 'g', 'use', 'polygon', 'ellipse'];
    const counts = {};
    let totalSvgMarks = 0;
    for (const t of tags) {
      const m = content.match(new RegExp(`<${t}(?=[\\s>])`, 'g'));
      counts[t] = m ? m.length : 0;
      totalSvgMarks += counts[t];
    }
    svgMetrics[fname] = { bytes: Buffer.byteLength(content, 'utf8'), totalSvgMarks, counts };
  }

  // Publishable DAG metrics
  const parentCounts = new Map();
  const childCounts = new Map();
  let reviewedRels = 0;
  let pendingRels = 0;
  const relByKind = {};
  for (const r of pubRels) {
    relByKind[r.kind] = (relByKind[r.kind] || 0) + 1;
    if (r.evidence?.refsStatus === 'editorially-reviewed') reviewedRels++;
    else pendingRels++;
    if (r.kind === 'parent') {
      parentCounts.set(r.to, (parentCounts.get(r.to) || 0) + 1);
      childCounts.set(r.from, (childCounts.get(r.from) || 0) + 1);
    }
  }
  const twoParentPub = [...parentCounts.values()].filter((c) => c >= 2).length;
  const maxChildrenPub = Math.max(0, ...childCounts.values());

  // Full v2 DAG metrics
  const v2ParentCounts = new Map();
  const v2ChildCounts = new Map();
  const v2Degree = new Map();
  for (const e of rawEdges) {
    v2Degree.set(e.from, (v2Degree.get(e.from) || 0) + 1);
    v2Degree.set(e.to, (v2Degree.get(e.to) || 0) + 1);
    if (e.kind === 'parent') {
      v2ParentCounts.set(e.to, (v2ParentCounts.get(e.to) || 0) + 1);
      v2ChildCounts.set(e.from, (v2ChildCounts.get(e.from) || 0) + 1);
    }
  }
  const twoParentV2 = [...v2ParentCounts.values()].filter((c) => c >= 2).length;
  const maxChildrenV2 = Math.max(0, ...v2ChildCounts.values());

  // Connected components on full v2
  const adj = new Map();
  for (const p of rawPersons) adj.set(p.id, []);
  for (const e of rawEdges) {
    if (adj.has(e.from) && adj.has(e.to)) {
      adj.get(e.from).push(e.to);
      adj.get(e.to).push(e.from);
    }
  }
  const seen = new Set();
  const compSizes = [];
  for (const id of adj.keys()) {
    if (seen.has(id)) continue;
    let sz = 0;
    const q = [id];
    seen.add(id);
    while (q.length) {
      const cur = q.pop();
      sz++;
      for (const nxt of adj.get(cur)) {
        if (!seen.has(nxt)) {
          seen.add(nxt);
          q.push(nxt);
        }
      }
    }
    compSizes.push(sz);
  }
  compSizes.sort((a, b) => b - a);

  return {
    metaCounts: meta.counts,
    publishable: {
      persons: pubPersons.length,
      relations: pubRels.length,
      relByKind,
      reviewedRels,
      pendingRels,
      personsWith2PlusParents: twoParentPub,
      maxChildrenForSingleParent: maxChildrenPub,
      gospelSequences: Object.fromEntries(
        (gospelSeq.sequences || []).map((s) => [s.id, (s.occurrences || []).length]),
      ),
    },
    fullV2: {
      persons: rawPersons.length,
      edges: rawEdges.length,
      personsWith2PlusParents: twoParentV2,
      maxChildrenForSingleParent: maxChildrenV2,
      connectedComponentsTotal: compSizes.length,
      largestComponentNodes: compSizes[0] || 0,
      isolatedSingletons: compSizes.filter((s) => s === 1).length,
      nonTrivialComponents: compSizes.filter((s) => s > 1).slice(0, 10),
    },
    buildSvgAndHtmlFootprints: svgMetrics,
  };
}

// ── 2. Atlas Routes & MapEngine vs SheetEngine census ──────────────────────────
function measureMaps() {
  const kartyDir = path.join(repoRoot, 'karty');
  const slugs = fs.readdirSync(kartyDir)
    .filter((d) => !d.startsWith('_') && fs.existsSync(path.join(kartyDir, d, 'route.json')))
    .sort();

  const routes = slugs.map((slug) => {
    const r = readJson(`karty/${slug}/route.json`);
    const sciCount = r.scientific_variants ? Object.keys(r.scientific_variants).length : 0;
    const photoCount = (r.places || []).reduce((acc, p) => acc + ((p.photos || []).length), 0);
    return {
      slug,
      status: r.publication?.status || null,
      places: (r.places || []).length,
      stages: (r.stages || []).length,
      stories: (r.stories || []).length,
      timeline: (r.timeline || []).length,
      regions: (r.regions || []).length,
      sciVariants: sciCount,
      photos: photoCount,
      viewport_init: r.meta?.viewport_init || null,
      sheet_viewport: r.meta?.sheet_viewport || null,
    };
  });

  const engineFiles = {
    'karty/_engine/map-engine.js': fs.statSync(path.join(repoRoot, 'karty/_engine/map-engine.js')).size,
    'scripts/lib/sheet-engine.js': fs.statSync(path.join(repoRoot, 'scripts/lib/sheet-engine.js')).size,
    'audit/atlas-preview/atlas-reader.js': fs.statSync(path.join(repoRoot, 'audit/atlas-preview/atlas-reader.js')).size,
    'scripts/atlas-labels.js': fs.statSync(path.join(repoRoot, 'scripts/atlas-labels.js')).size,
    'karty/avraam/avraam-app.js': fs.statSync(path.join(repoRoot, 'karty/avraam/avraam-app.js')).size,
  };

  return { routes, engineFileBytes: engineFiles };
}

// ── 3. PFLP Benchmark: Existing Greedy vs Simulated Annealing Post-Pass ────────
function benchmarkLabelPlacement() {
  const atlasLabels = require(path.join(repoRoot, 'scripts/atlas-labels.js'));
  const placesDir = path.join(repoRoot, 'data/atlas/places');
  const routesDir = path.join(repoRoot, 'data/atlas/routes');
  const loadDir = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== '_index.json')
    .sort((a, b) => a.localeCompare(b))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));

  const placesAll = loadDir(placesDir);
  const routesAll = loadDir(routesDir);

  const t0 = performance.now();
  const greedyRes = atlasLabels.buildLabelsPayload(placesAll, routesAll);
  const greedyMs = performance.now() - t0;

  // Build exact same candidate set and test Simulated Annealing / Local Search PFLP
  // matching Christensen, Marks & Shieber (1995) discrete candidate search
  const BUCKET_FONT = { far: 22, mid: 18.5, close: 18.5, detail: 18.5 };
  const CHAR_W = 0.62;
  const PAD = 2;
  const ROUTE_BUFFER = 6;
  const BUCKETS = ['far', 'mid', 'close', 'detail'];
  const RANK_BUCKET = { 1: 'far', 2: 'mid', 3: 'close' };

  const places = [];
  for (const p of [...placesAll].sort((a, b) => a.id.localeCompare(b.id))) {
    if (!atlasLabels.classifyPlaceExclusion(p)) places.push(p);
  }
  const byId = new Map(places.map((p) => [p.id, p]));
  const jerusalem = byId.get('jerusalem');
  const clusterSet = new Set();
  if (jerusalem) {
    const J = jerusalem.placements.levant;
    for (const p of places) {
      if (p.id !== 'jerusalem' && atlasLabels.effectiveRank(p) >= 2 &&
          Math.hypot(p.placements.levant.x - J.x, p.placements.levant.y - J.y) < atlasLabels.CLUSTER_R) {
        clusterSet.add(p.id);
      }
    }
  }
  const activePlaces = places.filter((p) => !clusterSet.has(p.id));
  const markers = places.map((p) => ({ x: p.placements.levant.x, y: p.placements.levant.y, r: atlasLabels.markerR(p) + 2 }));
  const routeLines = [...routesAll].sort((a, b) => a.id.localeCompare(b.id)).map((r) => {
    const pts = r.waypoints.map((w) => {
      if (w.placeId && byId.get(w.placeId)) { const c = byId.get(w.placeId).placements.levant; return [c.x, c.y]; }
      if (w.xy) return [w.xy.x, w.xy.y];
      return null;
    }).filter(Boolean);
    return { id: r.id, pts };
  }).filter((r) => r.pts.length >= 2);

  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const L2 = dx * dx + dy * dy;
    const t = L2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)) : 0;
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }
  function anchorsFor(x, y, w, h, r) {
    const g = r + 3;
    const base = [
      { a: 'e',  x: x + g,          y: y - h / 2, leader: false, pref: 0 },
      { a: 'w',  x: x - g - w,      y: y - h / 2, leader: false, pref: 1 },
      { a: 'ne', x: x + g * 0.8,    y: y - g * 0.8 - h, leader: false, pref: 2 },
      { a: 'nw', x: x - g * 0.8 - w, y: y - g * 0.8 - h, leader: false, pref: 3 },
      { a: 'se', x: x + g * 0.8,    y: y + g * 0.8, leader: false, pref: 4 },
      { a: 'sw', x: x - g * 0.8 - w, y: y + g * 0.8, leader: false, pref: 5 },
      { a: 'n',  x: x - w / 2,      y: y - g - h, leader: false, pref: 6 },
      { a: 's',  x: x - w / 2,      y: y + g, leader: false, pref: 7 },
    ];
    const far = base.map((c, idx) => ({
      a: c.a, leader: true, pref: 10 + idx,
      x: x + (c.x - x) * 2.6 + (c.x < x ? -6 : c.x > x ? 6 : 0),
      y: y + (c.y - y) * 2.6 + (c.y < y ? -6 : c.y > y ? 6 : 0),
    }));
    return base.concat(far);
  }
  const inFrame = (rc) => rc.x >= 4 && rc.y >= 4 && rc.x + rc.w <= 1896 && rc.y + rc.h <= 1426;
  function rectMarkerHit(rc, sx, sy) {
    for (const m of markers) {
      if (m.x === sx && m.y === sy) continue;
      const nx = Math.max(rc.x, Math.min(m.x, rc.x + rc.w));
      const ny = Math.max(rc.y, Math.min(m.y, rc.y + rc.h));
      if (Math.hypot(m.x - nx, m.y - ny) < m.r) return true;
    }
    return false;
  }
  function rectRouteHit(rc, sx, sy) {
    const cx = rc.x + rc.w / 2, cy = rc.y + rc.h / 2;
    const rad = Math.hypot(rc.w, rc.h) / 2;
    for (const rl of routeLines) for (let i = 1; i < rl.pts.length; i++) {
      const [ax, ay] = rl.pts[i - 1], [bx, by] = rl.pts[i];
      if ((ax === sx && ay === sy) || (bx === sx && by === sy)) continue;
      if (segDist(cx, cy, ax, ay, bx, by) < ROUTE_BUFFER + rad * 0.45) return true;
    }
    return false;
  }
  function overlap(a, b) {
    return a.x < b.x + b.w + PAD && a.x + a.w + PAD > b.x && a.y < b.y + b.h + PAD && a.y + a.h + PAD > b.y;
  }

  function runSA(demotePenaltyRank12) {
    const candidatesPerPlace = activePlaces.map((p) => {
      const rk = atlasLabels.effectiveRank(p);
      const { x, y } = p.placements.levant;
      const text = p.names.ru;
      const startBi = BUCKETS.indexOf(RANK_BUCKET[rk] || 'close');
      const mr = atlasLabels.markerR(p);
      const cands = [];
      for (let bi = startBi; bi < BUCKETS.length; bi++) {
        const fs2 = BUCKET_FONT[BUCKETS[bi]];
        const w = Math.max(text.length * fs2 * CHAR_W, 10), h = fs2 + 2;
        for (const c of anchorsFor(x, y, w, h, mr)) {
          const rc = { x: c.x, y: c.y, w, h };
          if (!inFrame(rc) || rectMarkerHit(rc, x, y) || rectRouteHit(rc, x, y)) continue;
          const demoteCost = (bi - startBi) * (rk <= 2 ? demotePenaltyRank12 : 40);
          const cost = demoteCost + (c.leader ? 15 : 0) + c.pref * 0.2;
          cands.push({ rc, bucket: BUCKETS[bi], leader: c.leader, demoted: bi > startBi, cost });
        }
      }
      if (rk >= 3) cands.push({ hidden: true, cost: 220 });
      return { id: p.id, rank: rk, cands };
    });

    let seed = 20261210;
    const rand = () => {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const tSa0 = performance.now();
    const greedyMap = new Map(greedyRes.payload.labels.map((l) => [l.id, l]));
    const state = candidatesPerPlace.map((item) => {
      const gl = greedyMap.get(item.id);
      if (!gl) return item.cands.length - 1;
      const idx = item.cands.findIndex((c) => !c.hidden && c.bucket === gl.zbucket && Math.abs(c.rc.x - gl.x) < 1e-3 && !!c.leader === !!gl.leader);
      return idx >= 0 ? idx : 0;
    });

    function totalCost(st) {
      let c = 0;
      let overlaps = 0;
      for (let i = 0; i < st.length; i++) {
        const ci = candidatesPerPlace[i].cands[st[i]];
        c += ci.cost;
        if (ci.hidden) continue;
        for (let j = i + 1; j < st.length; j++) {
          const cj = candidatesPerPlace[j].cands[st[j]];
          if (!cj.hidden && overlap(ci.rc, cj.rc)) overlaps++;
        }
      }
      return c + overlaps * 5000;
    }

    let curCost = totalCost(state);
    let bestState = state.slice();
    let bestCost = curCost;
    const ITERS = 12000;
    for (let iter = 0; iter < ITERS; iter++) {
      const temp = 60 * Math.pow(0.005, iter / ITERS);
      const i = Math.floor(rand() * state.length);
      const nC = candidatesPerPlace[i].cands.length;
      if (nC <= 1) continue;
      const oldIdx = state[i];
      const newIdx = Math.floor(rand() * nC);
      if (newIdx === oldIdx) continue;
      state[i] = newIdx;
      const nextCost = totalCost(state);
      const dE = nextCost - curCost;
      if (dE <= 0 || rand() < Math.exp(-dE / Math.max(temp, 1e-6))) {
        curCost = nextCost;
        if (curCost < bestCost) {
          bestCost = curCost;
          bestState = state.slice();
        }
      } else {
        state[i] = oldIdx;
      }
    }
    const saMs = performance.now() - tSa0;

    let saPlaced = 0, saLeaders = 0, saDemoted = 0, saHidden = 0, saOverlaps = 0;
    const saPerBucket = { far: 0, mid: 0, close: 0, detail: 0 };
    for (let i = 0; i < bestState.length; i++) {
      const ci = candidatesPerPlace[i].cands[bestState[i]];
      if (ci.hidden) { saHidden++; continue; }
      saPlaced++;
      saPerBucket[ci.bucket]++;
      if (ci.leader) saLeaders++;
      if (ci.demoted) saDemoted++;
      for (let j = i + 1; j < bestState.length; j++) {
        const cj = candidatesPerPlace[j].cands[bestState[j]];
        if (!cj.hidden && overlap(ci.rc, cj.rc)) saOverlaps++;
      }
    }
    return {
      iterations: ITERS,
      elapsedMs: Number(saMs.toFixed(2)),
      placed: saPlaced,
      perBucket: saPerBucket,
      leaders: saLeaders,
      demoted: saDemoted,
      hiddenAtStatic: saHidden,
      rectOverlaps: saOverlaps,
    };
  }

  return {
    greedyBaseline: {
      elapsedMs: Number(greedyMs.toFixed(2)),
      placed: greedyRes.payload.report.placed,
      perBucket: greedyRes.payload.report.perBucket,
      leaders: greedyRes.payload.report.leaders,
      demoted: greedyRes.payload.report.demoted.length,
      hiddenAtStatic: greedyRes.payload.report.hiddenAtStatic.length,
      unresolved: greedyRes.payload.report.unresolved.length,
    },
    saUnconstrained: runSA(40),
    saRankPreserving: runSA(1000),
  };
}

const result = {
  measuredAtUtc: new Date().toISOString(),
  targetRepoHeadSha: gitSha,
  nodeVersion: process.version,
  genealogy: measureGenealogy(),
  maps: measureMaps(),
  pflpBenchmark: benchmarkLabelPlacement(),
};

const json = JSON.stringify(result, null, 2) + '\n';
if (outFile) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, json);
}
process.stdout.write(json);
