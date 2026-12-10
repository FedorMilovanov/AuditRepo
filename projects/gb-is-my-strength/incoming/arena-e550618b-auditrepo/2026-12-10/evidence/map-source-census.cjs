'use strict';

/*
 * Read-only source census for an external Product snapshot.
 * Required environment:
 *   PRODUCT_ROOT=/path/to/Product (contains route JSON files below karty/<slug>/)
 *   MAP_ENGINE=/path/to/karty/_engine/map-engine.js
 * The script deliberately does not copy Product data into AuditRepo.
 */
const fs = require('fs');
const path = require('path');
const productRoot = process.env.PRODUCT_ROOT || '/tmp/gb-product-850a1ca';
const enginePath = process.env.MAP_ENGINE || path.join(productRoot, 'karty/_engine/map-engine.js');
const MapEngine = require(enginePath);
const karty = path.join(productRoot, 'karty');
const routes = fs.readdirSync(karty).filter(slug => {
  try { return fs.statSync(path.join(karty, slug, 'route.json')).isFile(); } catch (_) { return false; }
}).sort();
const rows = routes.map(slug => {
  const raw = JSON.parse(fs.readFileSync(path.join(karty, slug, 'route.json'), 'utf8'));
  const route = MapEngine.normalizeRouteData(raw);
  const authoredPaths = (route.stages || []).reduce((sum, stage) =>
    sum + (Array.isArray(stage.paths) && stage.paths.length ? stage.paths.length : 0), 0);
  const stagePlaceCounts = (route.stages || []).map((_, index) =>
    (route.places || []).filter(place => place.stage === index).length);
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
const engineSource = fs.readFileSync(enginePath, 'utf8');
const result = {
  source: process.env.SOURCE_LABEL || 'external Product snapshot',
  routeCount: rows.length,
  byArchetype: Object.fromEntries([...new Set(rows.map(row => row.archetype))]
    .map(archetype => [archetype, rows.filter(row => row.archetype === archetype).length])),
  engineHasRouteRegionsRead: /route\.regions/.test(engineSource),
  rows,
};
console.log(JSON.stringify(result, null, 2));
