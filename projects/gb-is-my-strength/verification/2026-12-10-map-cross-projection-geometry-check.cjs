'use strict';

/*
 * Exact-anchor comparison of route geometry inputs used by the interactive
 * MapEngine and the static sheet-engine. Product data remains external.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ANCHOR = '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5';
const root = process.env.PRODUCT_ROOT || '/tmp/gb-product-current';

function bytes(relative) {
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) throw new Error(`missing Product file: ${relative}`);
  return fs.readFileSync(file);
}
function text(relative) { return bytes(relative).toString('utf8'); }
function json(relative) { return JSON.parse(text(relative)); }
function blob(buffer) {
  const header = Buffer.from(`blob ${buffer.length}\0`, 'utf8');
  return crypto.createHash('sha1').update(Buffer.concat([header, buffer])).digest('hex');
}
function requireValue(condition, message) { if (!condition) throw new Error(message); }
function lineNumber(source, needle) {
  const index = source.split(/\r?\n/).findIndex(line => line.includes(needle));
  if (index < 0) throw new Error(`pattern not found: ${needle}`);
  return index + 1;
}

const expected = {
  'karty/_engine/map-engine.js': '213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19',
  'scripts/lib/sheet-engine.js': '854af38e9b3f378a2b4b98b56d6885a49496e881',
  'karty/avraam/route.json': '87c94acfbb75a525dd1d5e9c805978df08dfb4c8',
  'karty/ishod/route.json': 'd0b54d28b5ccd36e6db2c3db3ba399ed17d70b03',
  'karty/shvatim/route.json': '1004791e190085e5b998f4906368d49fece8f018',
};
const blobChecks = {};
for (const [relative, expectedSha] of Object.entries(expected)) {
  const actual = blob(bytes(relative));
  requireValue(actual === expectedSha, `blob mismatch ${relative}: ${actual} != ${expectedSha}`);
  blobChecks[relative] = { expected: expectedSha, actual, status: 'PASS' };
}

const interactive = text('karty/_engine/map-engine.js');
const sheet = text('scripts/lib/sheet-engine.js');
requireValue(interactive.includes('function normalizeAuthoredStagePaths'), 'interactive authored path normalizer missing');
requireValue(interactive.includes('Array.isArray(stage.paths)'), 'interactive stage.paths consumer missing');
requireValue(interactive.includes("source:'authored'"), 'interactive authored source marker missing');
requireValue(interactive.includes("source:'generated'"), 'interactive generated source marker missing');
requireValue(!sheet.includes('stage.paths'), 'static sheet unexpectedly consumes stage.paths');
requireValue(sheet.includes('const routeStops = places.filter'), 'static route-stop projection missing');
requireValue(sheet.includes('route.route_via'), 'static route_via projection missing');
requireValue(sheet.includes('const routePath = catmullRom(routePts)'), 'static Catmull-Rom route projection missing');
requireValue(!sheet.includes('data-route-source'), 'static sheet unexpectedly emits interactive route-source markers');

const routeFiles = fs.readdirSync(path.join(root, 'karty')).filter(slug => {
  try { return fs.statSync(path.join(root, 'karty', slug, 'route.json')).isFile(); } catch (_) { return false; }
}).sort();
const rows = routeFiles.map(slug => {
  const route = json(`karty/${slug}/route.json`);
  const stages = route.stages || [];
  const authoredPathCount = stages.reduce((sum, stage) => sum + (Array.isArray(stage.paths) ? stage.paths.length : 0), 0);
  const authoredPathStages = stages.reduce((sum, stage) => sum + (Array.isArray(stage.paths) && stage.paths.length ? 1 : 0), 0);
  const routeStops = (route.places || []).filter(place =>
    typeof place.stage === 'number' &&
    place.type !== 'region' && place.type !== 'cand' && place.type !== 'lot' &&
    !place.noRoute && !place.asRegion);
  const excluded = (route.places || []).filter(place =>
    !(typeof place.stage === 'number' &&
      place.type !== 'region' && place.type !== 'cand' && place.type !== 'lot' &&
      !place.noRoute && !place.asRegion));
  return {
    slug,
    authoredPathCount,
    authoredPathStages,
    routeViaCount: Array.isArray(route.route_via) ? route.route_via.length : 0,
    staticSheetRouteStops: routeStops.length,
    staticSheetExcludedPlaceCount: excluded.length,
    regions: Array.isArray(route.regions) ? route.regions.length : 0,
    placeCount: (route.places || []).length,
  };
});

const avraam = rows.find(row => row.slug === 'avraam');
const ishod = rows.find(row => row.slug === 'ishod');
const shvatim = rows.find(row => row.slug === 'shvatim');
requireValue(avraam.authoredPathCount === 15 && avraam.authoredPathStages === 8,
  `Avraam authored geometry drift: ${JSON.stringify(avraam)}`);
requireValue(avraam.routeViaCount === 4 && avraam.staticSheetRouteStops === 12,
  `Avraam static route projection drift: ${JSON.stringify(avraam)}`);
requireValue(ishod.authoredPathCount === 0 && ishod.staticSheetRouteStops === 11,
  `Ishod static route projection drift: ${JSON.stringify(ishod)}`);
requireValue(shvatim.regions === 13 && shvatim.staticSheetRouteStops === 0,
  `Shvatim territorial projection drift: ${JSON.stringify(shvatim)}`);

const assertions = [
  {
    id: 'interactive-consumes-stage-authored-paths',
    status: 'PASS',
    lines: [
      lineNumber(interactive, 'function normalizeAuthoredStagePaths'),
      lineNumber(interactive, 'Array.isArray(stage.paths)'),
      lineNumber(interactive, "source:'authored'"),
    ],
    evidence: 'Interactive MapEngine has a stage-level authored geometry path with an explicit source marker.',
  },
  {
    id: 'static-sheet-does-not-consume-stage-authored-paths',
    status: 'PASS',
    lines: [
      lineNumber(sheet, 'const routeStops = places.filter'),
      lineNumber(sheet, 'const routePath = catmullRom(routePts)'),
    ],
    evidence: 'Static sheet builds one route path from ordered place stops and route_via control points; stage.paths is absent from the source.',
  },
  {
    id: 'avraam-geometry-source-diverges',
    status: 'PASS',
    lines: [],
    evidence: 'Avraam has 15 authored stage paths across 8 stages, while the static sheet projection uses 12 place stops plus 4 route_via entries.',
  },
  {
    id: 'territorial-sheet-route-is-empty',
    status: 'PASS',
    lines: [],
    evidence: 'Shvatim has 13 regions and zero static sheet journey stops; its territorial geometry is separate from the journey-path projection.',
  },
];

const output = {
  status: 'PASS',
  project: 'gb-is-my-strength',
  productAnchor: ANCHOR,
  blobChecks,
  geometryConsumers: {
    interactive: {
      stageAuthoredPaths: true,
      generatedFallback: true,
      sourceMarker: 'data-route-source',
    },
    staticSheet: {
      stageAuthoredPaths: false,
      routeStops: 'ordered places with stage, excluding region/cand/lot/noRoute/asRegion',
      controlPoints: 'route_via',
      curve: 'Catmull-Rom',
      sourceMarker: null,
    },
  },
  rows,
  assertions,
  boundary: {
    geometrySourceDivergence: 'verified',
    interactiveStaticParity: 'unproven',
    browserWitness: 'not-run',
    ownerAcceptance: 'unproven',
    masterAdmission: 'not-requested',
  },
};
process.stdout.write(JSON.stringify(output, null, 2) + '\n');
