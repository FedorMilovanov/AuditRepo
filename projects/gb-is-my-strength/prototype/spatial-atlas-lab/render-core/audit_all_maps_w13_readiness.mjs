#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { placeAtlasLabelsSA, verifyLabelNoOverlap } from './index.ts';

function parseArgs(argv) {
  const out = {
    repo: '/tmp/gb-product',
    outPath: 'projects/gb-is-my-strength/prototype/spatial-atlas-lab/evidence/all-11-maps-readiness-475e575d.json',
  };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--repo' && argv[i + 1]) out.repo = argv[++i];
    if (argv[i] === '--out' && argv[i + 1]) out.outPath = argv[++i];
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const root = path.resolve(args.repo);
const enginePath = path.join(root, 'karty/_engine/map-engine.js');
const engineText = fs.readFileSync(enginePath, 'utf8');
const engineLines = engineText.split(/\r?\n/);

const resizeLines = [];
for (let i = 0; i < engineLines.length; i++) {
  if (engineLines[i].includes('scaleResizeObserver = new ResizeObserver')) {
    for (let j = i; j < Math.min(engineLines.length, i + 16); j++) {
      resizeLines.push({ line: j + 1, text: engineLines[j] });
    }
    break;
  }
}
const sharedEngineCancelsFlyToOnResize = resizeLines.some((l) => l.text.includes('cancelAnimationFrame(rafId)'));
const sharedEngineDeclutterHasOnlyMirror = engineText.includes('const paint=(label,bg,leader,authored,mirrored)=>');

const kartyDir = path.join(root, 'karty');
const maps = fs
  .readdirSync(kartyDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .sort();

const mapReports = [];
for (const name of maps) {
  const rjPath = path.join(kartyDir, name, 'route.json');
  if (!fs.existsSync(rjPath)) continue;
  const route = JSON.parse(fs.readFileSync(rjPath, 'utf8'));
  const places = (route.places || []).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const closePairs = [];
  for (let i = 0; i < places.length; i++) {
    for (let j = i + 1; j < places.length; j++) {
      const dist = Math.hypot(places[i].x - places[j].x, places[i].y - places[j].y);
      if (dist < 50) {
        closePairs.push({ a: places[i].id, b: places[j].id, dist: Number(dist.toFixed(1)) });
      }
    }
  }
  const astroPath = path.join(root, 'src/pages/karty', name, 'index.astro');
  const astroText = fs.existsSync(astroPath) ? fs.readFileSync(astroPath, 'utf8') : '';
  const isHolding = astroText.includes('KartyHoldingPage');

  const saPlaces = places.map((p, idx) => ({
    id: p.id || `${name}-${idx}`,
    names: { ru: p.name || p.label || p.id || `Place ${idx}` },
    rank: p.tier === 'focus' ? 1 : p.tier === 'context' ? 2 : p.rank || 2,
    side: p.side || 'r',
    placements: { levant: { x: p.x, y: p.y } },
  }));
  const routeInput = [{ id: name, waypoints: saPlaces.map((p) => ({ placeId: p.id })) }];
  const res = placeAtlasLabelsSA(saPlaces, routeInput, {
    clusterRadius: 0,
    iterations: 8000,
    seed: 20261228,
    leaderRings: [14, 24, 38, 56, 80, 108],
  });
  const overlaps = verifyLabelNoOverlap(res.labels);
  const leaders = res.labels.filter((l) => Boolean(l.leader)).length;

  mapReports.push({
    map: name,
    status: astroText ? (isHolding ? 'holding-page' : 'live-interactive') : 'no-astro-page',
    placesCount: places.length,
    closePairsUnder50WorldPx: closePairs.length,
    minPairDistWorldPx: closePairs.length ? Math.min(...closePairs.map((c) => c.dist)) : null,
    hasMobileViewportInit: Boolean(route.meta?.mobile_viewport_init),
    hasCoordSystem: Boolean(route.meta?.coord_system),
    saHybrid: {
      placed: res.labels.length,
      unresolved: res.unresolved.length,
      overlaps: overlaps.length,
      leaders,
    },
  });
}

const out = {
  repoAnchor: '475e575d387399f5a846abfe44b98f1610378f2d',
  sharedMapEngine: {
    file: 'karty/_engine/map-engine.js',
    cancelsFlyToOnResize: sharedEngineCancelsFlyToOnResize,
    declutterOnly2PosesMirror: sharedEngineDeclutterHasOnlyMirror,
    resizeBlockLines: resizeLines,
  },
  mapsCount: mapReports.length,
  maps: mapReports,
};

fs.mkdirSync(path.dirname(args.outPath), { recursive: true });
fs.writeFileSync(args.outPath, JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({
  ok: true,
  sharedEngineCancelsFlyToOnResize,
  sharedEngineDeclutterHasOnlyMirror,
  mapsTested: mapReports.length,
  holdingWithoutMobileViewport: mapReports.filter((m) => m.status === 'holding-page' && !m.hasMobileViewportInit).length,
  totalPlaced: mapReports.reduce((s, m) => s + m.saHybrid.placed, 0),
  totalOverlaps: mapReports.reduce((s, m) => s + m.saHybrid.overlaps, 0),
  totalUnresolved: mapReports.reduce((s, m) => s + m.saHybrid.unresolved, 0),
}, null, 2));
