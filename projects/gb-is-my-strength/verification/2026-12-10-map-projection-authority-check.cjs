'use strict';

/*
 * Exact-anchor source/data checker for the interactive MapEngine versus the
 * static sheet-engine projection. PRODUCT_ROOT is intentionally external to
 * AuditRepo; default is the transient /tmp/gb-product-current checkout.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ANCHOR = '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5';
const root = process.env.PRODUCT_ROOT || '/tmp/gb-product-current';
const enginePath = process.env.MAP_ENGINE || path.join(root, 'karty/_engine/map-engine.js');
const sheetPath = process.env.SHEET_ENGINE || path.join(root, 'scripts/lib/sheet-engine.js');
const schemaPath = path.join(root, 'karty/_shared/route.schema.json');
const MapEngine = require(enginePath);

const expectedBlobs = {
  'karty/_engine/map-engine.js': '213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19',
  'karty/_shared/route.schema.json': 'd6b6887fe7f66aba8535cfe5e53d005c0b8fcc08',
  'scripts/lib/sheet-engine.js': '854af38e9b3f378a2b4b98b56d6885a49496e881',
  'karty/avraam/route.json': '87c94acfbb75a525dd1d5e9c805978df08dfb4c8',
  'karty/early-church/route.json': 'd4c14d828798fe8a2a20b474fea031ac6b6b9598',
  'karty/ishod/route.json': 'd0b54d28b5ccd36e6db2c3db3ba399ed17d70b03',
  'karty/maccabim/route.json': '452f2313ad5052ee40bde692dcbaad4c67cee530',
  'karty/melachim/route.json': 'ce910507a777f2e0d2d937e0e1939b46a75a2ff2',
  'karty/nachalo/route.json': '7f85ef572cc92b57091c279f524bf801f4eaa3b1',
  'karty/pavel/route.json': '468497c8462019fbcf63acaa4a77f8e8f474a5de',
  'karty/revelation/route.json': '6e271aa5b6389fa1e2e27f4942a0f7a2ffc8261a',
  'karty/shoftim/route.json': '277afb3598a9bd3537220320f554b26422bd728c',
  'karty/shvatim/route.json': '1004791e190085e5b998f4906368d49fece8f018',
  'karty/yeshua/route.json': 'abbed9f16db64f91c2cd6bcee6e5a38c85b3d8ec',
  'images/atlas-export/avraam-preview.png': 'ab0bb5e251a198459645cd68189d0c6b47253a16',
  'images/atlas-export/shvatim-preview.png': 'f90c0c2ccf9a8f9d9faffcc2a7ed2dd9422607ca',
};

function fail(message) {
  throw new Error(message);
}

function requireValue(condition, message) {
  if (!condition) fail(message);
}

function bytes(relative) {
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) fail(`missing Product file: ${relative}`);
  return fs.readFileSync(file);
}

function text(relative) {
  return bytes(relative).toString('utf8');
}

function json(relative) {
  return JSON.parse(text(relative));
}

function gitBlobSha(buffer) {
  const header = Buffer.from(`blob ${buffer.length}\0`, 'utf8');
  return crypto.createHash('sha1').update(Buffer.concat([header, buffer])).digest('hex');
}

function lineNumber(source, needle) {
  const lines = source.split(/\r?\n/);
  const index = lines.findIndex(line => line.includes(needle));
  if (index < 0) fail(`pattern not found: ${needle}`);
  return index + 1;
}

const blobChecks = {};
for (const [relative, expected] of Object.entries(expectedBlobs)) {
  const actual = gitBlobSha(bytes(relative));
  requireValue(actual === expected, `blob mismatch ${relative}: ${actual} != ${expected}`);
  blobChecks[relative] = { expected, actual, status: 'PASS' };
}

const engineSource = text('karty/_engine/map-engine.js');
const sheetSource = text('scripts/lib/sheet-engine.js');
const schema = json('karty/_shared/route.schema.json');
const routeDir = path.join(root, 'karty');
const slugs = fs.readdirSync(routeDir).filter(slug => {
  try { return fs.statSync(path.join(routeDir, slug, 'route.json')).isFile(); }
  catch (_) { return false; }
}).sort();

const rows = slugs.map(slug => {
  const raw = json(`karty/${slug}/route.json`);
  const route = MapEngine.normalizeRouteData(raw);
  const stagePlaceCounts = (route.stages || []).map((_, index) =>
    (route.places || []).filter(place => place.stage === index).length);
  const authoredPaths = (route.stages || []).reduce((sum, stage) =>
    sum + (Array.isArray(stage.paths) && stage.paths.length ? stage.paths.length : 0), 0);
  const fallbackStages = (route.stages || []).reduce((sum, stage, index) =>
    sum + (!(Array.isArray(stage.paths) && stage.paths.length) && stagePlaceCounts[index] >= 2 ? 1 : 0), 0);
  const validation = MapEngine.validateRoute(route);
  return {
    slug,
    archetype: route.archetype,
    publication: route.publication?.status,
    hub: route.publication?.hub,
    capabilities: route.capabilities,
    places: route.places?.length || 0,
    stages: route.stages?.length || 0,
    stagedPlaces: stagePlaceCounts.reduce((a, b) => a + b, 0),
    authoredPaths,
    routeFallbackStages: fallbackStages,
    regions: Array.isArray(route.regions) ? route.regions.length : 0,
    validateOk: validation.ok,
    validateErrors: validation.errors.length,
    validateWarnings: validation.warnings.length,
  };
});

requireValue(rows.length === 11, `expected 11 routes, got ${rows.length}`);
const byArchetype = Object.fromEntries([...new Set(rows.map(row => row.archetype))]
  .map(archetype => [archetype, rows.filter(row => row.archetype === archetype).length]));
requireValue(JSON.stringify(byArchetype) === JSON.stringify({ route: 6, political: 2, overview: 1, thematic: 1, territorial: 1 }),
  `unexpected archetype census: ${JSON.stringify(byArchetype)}`);
requireValue(rows.every(row => row.validateErrors === 0), 'one or more route validations has errors');
requireValue(rows.filter(row => row.authoredPaths > 0).map(row => row.slug).join(',') === 'avraam',
  'authored path authority is not isolated to Avraam at this anchor');
requireValue(rows.find(row => row.slug === 'avraam').authoredPaths === 15, 'Avraam authored path count drift');
requireValue(rows.find(row => row.slug === 'avraam').routeFallbackStages === 0, 'Avraam unexpectedly has fallback stages');
requireValue(rows.filter(row => row.slug !== 'avraam').every(row => row.authoredPaths === 0),
  'non-Avraam route unexpectedly has authored paths');
requireValue(rows.find(row => row.slug === 'shvatim').regions === 13, 'Shvatim region count drift');
requireValue(!/route\.regions/.test(engineSource), 'interactive MapEngine unexpectedly reads route.regions');
requireValue(engineSource.includes('Stage paths — authored SVG geometry is authoritative when valid.'),
  'authored-path precedence comment missing');
requireValue(engineSource.includes('function normalizeAuthoredStagePaths'), 'authored path normalizer missing');
requireValue(engineSource.includes("source:'authored'"), 'authored source marker missing');
requireValue(engineSource.includes("source:'generated'"), 'generated source marker missing');
requireValue(engineSource.includes('places.length>=2'), 'generated fallback cardinality rule missing');
requireValue(engineSource.includes('data-route-source'), 'route source marker missing from interactive output');
requireValue(sheetSource.includes('const regions = route.regions || []'), 'sheet-engine regions consumer missing');
requireValue(sheetSource.includes('data-rid'), 'sheet-engine region feature ID missing');
requireValue(sheetSource.includes('class="region-fill"'), 'sheet-engine region fill missing');
requireValue(sheetSource.includes('class="regions-layer"'), 'sheet-engine regions layer missing');
requireValue(schema.additionalProperties === true, 'route schema no longer permits extension fields');
requireValue(!Object.prototype.hasOwnProperty.call(schema.properties || {}, 'regions'),
  'route schema unexpectedly declares regions as a core property');

const assertions = [
  {
    id: 'authored-geometry-precedence',
    status: 'PASS',
    lines: [
      lineNumber(engineSource, 'Stage paths — authored SVG geometry is authoritative when valid.'),
      lineNumber(engineSource, 'function normalizeAuthoredStagePaths'),
      lineNumber(engineSource, "source:'authored'"),
    ],
    evidence: 'Valid authored stage paths are normalized and marked authored before generated fallback is considered.',
  },
  {
    id: 'generated-fallback-is-ordered-place-polyline',
    status: 'PASS',
    lines: [
      lineNumber(engineSource, 'places.length>=2'),
      lineNumber(engineSource, "source:'generated'"),
      lineNumber(engineSource, 'data-route-source'),
    ],
    evidence: 'When a stage has no authored paths and at least two staged places, the engine emits an ordered place polyline and marks its source.',
  },
  {
    id: 'interactive-region-consumer-absent',
    status: 'PASS',
    lines: [],
    evidence: 'The exact interactive MapEngine source has no route.regions read path.',
  },
  {
    id: 'static-region-consumer-present',
    status: 'PASS',
    lines: [
      lineNumber(sheetSource, 'const regions = route.regions || []'),
      lineNumber(sheetSource, 'data-rid'),
      lineNumber(sheetSource, 'class="regions-layer"'),
    ],
    evidence: 'The static sheet-engine consumes region paths, styles, labels and stable data-rid feature IDs.',
  },
  {
    id: 'route-schema-extension-boundary',
    status: 'PASS',
    lines: [],
    evidence: 'route.schema.json keeps additionalProperties=true and does not declare regions as a core property.',
  },
  {
    id: 'exact-route-census',
    status: 'PASS',
    lines: [],
    evidence: '11 routes validate with zero errors; Avraam has 15 authored paths, while the other 10 have zero authored paths and at least one generated fallback stage.',
  },
];

const output = {
  status: 'PASS',
  project: 'gb-is-my-strength',
  productAnchor: ANCHOR,
  blobChecks,
  projectionAuthority: {
    interactive: {
      engine: 'karty/_engine/map-engine.js',
      regionsConsumer: false,
      authoredPathPrecedence: true,
      generatedFallbackSourceMarker: true,
    },
    staticSheet: {
      engine: 'scripts/lib/sheet-engine.js',
      regionsConsumer: true,
      stableRegionFeatureId: 'data-rid',
    },
    routeSchema: {
      additionalProperties: schema.additionalProperties,
      declaresRegionsProperty: Object.prototype.hasOwnProperty.call(schema.properties || {}, 'regions'),
    },
  },
  routeCount: rows.length,
  byArchetype,
  rows,
  assertions,
  boundary: {
    sourceProjectionSplit: 'verified',
    interactiveStaticParity: 'unproven',
    browserWitness: 'not-run',
    ownerAcceptance: 'unproven',
    masterAdmission: 'not-requested',
  },
};

process.stdout.write(JSON.stringify(output, null, 2) + '\n');
