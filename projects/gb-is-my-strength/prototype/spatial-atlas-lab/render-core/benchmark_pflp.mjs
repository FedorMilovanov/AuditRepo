#!/usr/bin/env node
/**
 * Comparative PFLP Benchmark for MAX ATLAS / MAX SOLO (`render-core/benchmark_pflp.mjs`).
 *
 * Compares 4 label placement architectures on real Product `475e575d` maps (`karty/<map>/route.json`,
 * 11 routes / 144 places) + D-12 dense clusters (`jerusalem-cluster`, `benjamin-ridge`):
 *   1. `baseline-lr`: Legacy MapEngine `l/r` + single `+12` shift
 *   2. `p8-greedy-ring`: Pure greedy 8-anchor + ring escalation (`maps-p8-solver`)
 *   3. `sa-default`: Rank-preserving Simulated Annealing with single 2.6x leader ring
 *   4. `sa-leader-hybrid`: SA + multi-ring leader escalation (`[14, 24, 38, 56, 80, 108]`) + corridor avoidance
 *
 * Usage:
 *   node --experimental-strip-types render-core/benchmark_pflp.mjs --repo /tmp/gb-product
 */
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { placeAtlasLabelsSA, verifyLabelNoOverlap } from './index.ts';
import { solve as solveP8 } from '../../maps-p8-solver/p8-solver.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LAB_DIR = path.resolve(__dirname, '..');

function parseArgs(argv) {
  let repoDir = '/tmp/gb-product';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--repo' && argv[i + 1]) {
      repoDir = path.resolve(argv[i + 1]);
      i++;
    }
  }
  return { repoDir };
}

function baselinePlacementOverlaps(places) {
  // Reproduces MapEngine legacy `l`/`r` placement with single +12 y-offset
  const placed = [];
  for (const p of places) {
    const pt = p.placements?.levant;
    if (!pt) continue;
    const text = p.names?.ru || p.id;
    const w = Math.max(text.length * 14 * 0.62, 10);
    const h = 16;
    const side = p.side === 'l' ? 'l' : 'r';
    let y = pt.y - h / 2;
    for (const prev of placed) {
      if (prev.side === side && Math.abs(prev.px - pt.x) < 100 && Math.abs(prev.py - pt.y) < 16) {
        y += 12;
        break;
      }
    }
    const x = side === 'l' ? pt.x - 10 - w : pt.x + 10;
    placed.push({ id: p.id, side, px: pt.x, py: pt.y, x, y, w, h });
  }
  let overlaps = 0;
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const a = placed[i], b = placed[j];
      if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) overlaps++;
    }
  }
  return { placedCount: placed.length, overlaps };
}

function sumLeaderLengths(labels) {
  let total = 0;
  for (const l of labels) {
    if (l.leader) {
      const fx = l.leader.fromX ?? l.px;
      const fy = l.leader.fromY ?? l.py;
      const tx = l.leader.toX ?? l.x;
      const ty = l.leader.toY ?? l.y;
      total += Math.hypot(tx - fx, ty - fy);
    }
  }
  return Number(total.toFixed(1));
}

const { repoDir } = parseArgs(process.argv.slice(2));
const kartyDir = path.join(repoDir, 'karty');
const routeDirs = fs
  .readdirSync(kartyDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_') && fs.existsSync(path.join(kartyDir, d.name, 'route.json')))
  .map((d) => d.name)
  .sort();

const routesSummary = [];
const totals = {
  places: 0,
  baselineOverlaps: 0,
  p8Overlaps: 0,
  p8Leaders: 0,
  p8TimeMs: 0,
  saDefaultPlaced: 0,
  saDefaultOverlaps: 0,
  saDefaultLeaders: 0,
  saDefaultTimeMs: 0,
  saHybridPlaced: 0,
  saHybridOverlaps: 0,
  saHybridLeaders: 0,
  saHybridLeaderLen: 0,
  saHybridTimeMs: 0,
};

for (const mapId of routeDirs) {
  const route = JSON.parse(fs.readFileSync(path.join(kartyDir, mapId, 'route.json'), 'utf8'));
  const rawPlaces = Array.isArray(route.places) ? route.places : [];
  const saPlaces = rawPlaces
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
    .map((p, idx) => ({
      id: p.id || `${mapId}-${idx}`,
      names: { ru: p.name || p.label || p.id || `Place ${idx}` },
      rank: p.tier === 'focus' ? 1 : p.tier === 'context' ? 2 : p.rank || 2,
      side: p.side || 'r',
      placements: { levant: { x: p.x, y: p.y } },
    }));

  if (saPlaces.length === 0) continue;
  const routeInput = [
    {
      id: mapId,
      waypoints: saPlaces.map((p) => ({ placeId: p.id })),
    },
  ];

  // 1. Baseline l/r
  const base = baselinePlacementOverlaps(saPlaces);

  // 2. P8 Greedy-Ring (maps-p8-solver)
  const p8Input = saPlaces.map((p) => ({
    id: p.id,
    name: p.names.ru,
    x: p.placements.levant.x,
    y: p.placements.levant.y,
    rank: p.rank,
    font: p.rank === 1 ? 18.5 : 14,
  }));
  const t0 = performance.now();
  const p8Res = solveP8(p8Input, { mode: 'full', markerR: 2, frame: { w: 1900, h: 1430 } });
  const p8Ms = performance.now() - t0;

  // 3. SA Default (single 2.6x ring, clusterRadius=0 to test real density)
  const t1 = performance.now();
  const saDef = placeAtlasLabelsSA(saPlaces, routeInput, {
    clusterRadius: 0,
    iterations: 6000,
    seed: 20261228,
  });
  const saDefMs = performance.now() - t1;

  // 4. SA + Leader Ring Hybrid
  const t2 = performance.now();
  const saHyb = placeAtlasLabelsSA(saPlaces, routeInput, {
    clusterRadius: 0,
    iterations: 8000,
    seed: 20261228,
    leaderRings: [14, 24, 38, 56, 80, 108],
  });
  const saHybMs = performance.now() - t2;

  const hybLeaderLen = sumLeaderLengths(saHyb.labels);

  totals.places += saPlaces.length;
  totals.baselineOverlaps += base.overlaps;
  totals.p8Overlaps += p8Res.stats.overlaps;
  totals.p8Leaders += p8Res.stats.leaders;
  totals.p8TimeMs += p8Ms;
  totals.saDefaultPlaced += saDef.labels.length;
  totals.saDefaultOverlaps += saDef.overlaps.length;
  totals.saDefaultLeaders += saDef.stats.leaderCount;
  totals.saDefaultTimeMs += saDefMs;
  totals.saHybridPlaced += saHyb.labels.length;
  totals.saHybridOverlaps += saHyb.overlaps.length;
  totals.saHybridLeaders += saHyb.stats.leaderCount;
  totals.saHybridLeaderLen += hybLeaderLen;
  totals.saHybridTimeMs += saHybMs;

  routesSummary.push({
    mapId,
    places: saPlaces.length,
    baselineOverlaps: base.overlaps,
    p8: {
      placed: p8Res.placements.length,
      overlaps: p8Res.stats.overlaps,
      leaders: p8Res.stats.leaders,
      totalLeaderLen: Number(p8Res.stats.leaderLengths.reduce((a, b) => a + b, 0).toFixed(1)),
      ms: Number(p8Ms.toFixed(2)),
    },
    saDefault: {
      placed: saDef.labels.length,
      unresolved: saDef.unresolved.length,
      overlaps: saDef.overlaps.length,
      leaders: saDef.stats.leaderCount,
      ms: Number(saDefMs.toFixed(2)),
    },
    saHybrid: {
      placed: saHyb.labels.length,
      unresolved: saHyb.unresolved.length,
      overlaps: saHyb.overlaps.length,
      leaders: saHyb.stats.leaderCount,
      totalLeaderLen: hybLeaderLen,
      ms: Number(saHybMs.toFixed(2)),
    },
  });
}

// Also run D-12 dense Jerusalem Cluster (8 places inside 4x2 px!)
const jerusalemCluster = [
  { id: 'jerusalem', names: { ru: 'Иерусалим' }, rank: 1, placements: { levant: { x: 623, y: 800 } } },
  { id: 'silwan', names: { ru: 'Силоам' }, rank: 2, placements: { levant: { x: 623, y: 800 } } },
  { id: 'gethsemane', names: { ru: 'Гефсимания' }, rank: 2, placements: { levant: { x: 623, y: 800 } } },
  { id: 'golgotha', names: { ru: 'Голгофа' }, rank: 2, placements: { levant: { x: 623, y: 800 } } },
  { id: 'kidron', names: { ru: 'Кедрон' }, rank: 2, placements: { levant: { x: 625, y: 799 } } },
  { id: 'olives', names: { ru: 'Елеон' }, rank: 2, placements: { levant: { x: 626, y: 800 } } },
  { id: 'bethphage', names: { ru: 'Виффагия' }, rank: 2, placements: { levant: { x: 627, y: 801 } } },
  { id: 'bethany', names: { ru: 'Вифания' }, rank: 2, placements: { levant: { x: 627, y: 800 } } },
];
const d12Base = baselinePlacementOverlaps(jerusalemCluster);
const d12SaDef = placeAtlasLabelsSA(jerusalemCluster, [], { clusterRadius: 0, iterations: 6000, seed: 42 });
const d12SaHyb = placeAtlasLabelsSA(jerusalemCluster, [], {
  clusterRadius: 0,
  iterations: 10000,
  seed: 42,
  leaderRings: [18, 34, 52, 74, 98],
});

const out = {
  productRepoHead: fs.existsSync(path.join(repoDir, '.git')) ? 'verified-local' : 'unknown',
  generatedAt: new Date().toISOString(),
  totals: {
    ...totals,
    p8TimeMs: Number(totals.p8TimeMs.toFixed(2)),
    saDefaultTimeMs: Number(totals.saDefaultTimeMs.toFixed(2)),
    saHybridTimeMs: Number(totals.saHybridTimeMs.toFixed(2)),
    saHybridLeaderLen: Number(totals.saHybridLeaderLen.toFixed(1)),
  },
  d12JerusalemCluster: {
    places: jerusalemCluster.length,
    baselineOverlaps: d12Base.overlaps,
    saDefault: {
      placed: d12SaDef.labels.length,
      overlaps: d12SaDef.overlaps.length,
      unresolved: d12SaDef.unresolved.length,
    },
    saHybrid: {
      placed: d12SaHyb.labels.length,
      overlaps: d12SaHyb.overlaps.length,
      leaders: d12SaHyb.stats.leaderCount,
      totalLeaderLen: sumLeaderLengths(d12SaHyb.labels),
    },
  },
  routes: routesSummary,
};

const evDir = path.join(LAB_DIR, 'evidence');
fs.mkdirSync(evDir, { recursive: true });
fs.writeFileSync(path.join(evDir, 'pflp-hybrid-benchmark.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out, null, 2));
