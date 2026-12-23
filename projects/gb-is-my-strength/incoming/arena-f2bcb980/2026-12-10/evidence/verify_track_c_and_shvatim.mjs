import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const REPO = process.argv[2] || '/tmp/gb-product';
const OUT = path.resolve('projects/gb-is-my-strength/incoming/arena-f2bcb980/2026-12-10/evidence/track-c-and-shvatim-audit.json');

const engineMod = await import(pathToFileURL(path.join(REPO, 'src/lib/relations/engine.mjs')).href);
const graphData = JSON.parse(fs.readFileSync(path.join(REPO, 'data/links-graph.json'), 'utf8'));
const seriesData = JSON.parse(fs.readFileSync(path.join(REPO, 'data/series.json'), 'utf8'));
const catalogData = JSON.parse(fs.readFileSync(path.join(REPO, 'data/relations.json'), 'utf8'));

const t0 = performance.now();
const compiled = engineMod.compileRelations({ graphData, seriesData, catalogData, strict: true });
const compileMs = Number((performance.now() - t0).toFixed(2));

const nodes = compiled.nodes || [];
const edges = compiled.edges || [];
const nodeSources = {};
for (const n of nodes) nodeSources[n.source || 'unknown'] = (nodeSources[n.source || 'unknown'] || 0) + 1;

const shvatimPath = path.join(REPO, 'karty/shvatim/route.json');
const shvatim = JSON.parse(fs.readFileSync(shvatimPath, 'utf8'));
const kartyDirs = fs.readdirSync(path.join(REPO, 'karty')).filter(d => !d.startsWith('_') && fs.existsSync(path.join(REPO, 'karty', d, 'route.json')));

const result = {
  measuredAt: new Date().toISOString(),
  repoPath: REPO,
  trackC: {
    schemaVersion: compiled.schemaVersion || null,
    engineVersion: compiled.engineVersion || 'unknown',
    relationTypesSupported: Object.keys(engineMod.RELATION_TYPES || {}),
    compileMs,
    nodeCount: compiled.stats?.nodes ?? nodes.length,
    edgeCount: compiled.stats?.edges ?? edges.length,
    nodeSources,
    atlasKinds: compiled.stats?.atlasKinds || {},
    semanticKinds: compiled.stats?.semanticKinds || {},
    origins: compiled.stats?.origins || {},
    groupCount: compiled.stats?.groups ?? (compiled.groups || []).length,
    articlePanelCount: compiled.stats?.articlePanels ?? Object.keys(compiled.projections?.articlePanels || {}).length,
    orphanCount: compiled.stats?.orphanNodes ?? 0,
    errorCount: (compiled.stats?.errors || []).length,
    kartyNodes: nodes.filter(n => n.source === 'karty' || String(n.id).startsWith('karty-') || String(n.url || '').includes('/karty/')).map(n => ({ id: n.id, url: n.url, group: n.group })),
    mapOfEdges: compiled.stats?.semanticKinds?.['map-of'] || 0,
    totalKartyRoutesInRepo: kartyDirs.length,
    kartyRouteSlugsInRepo: kartyDirs.sort(),
    unwiredKartySlugsCount: kartyDirs.filter(s => !nodes.some(n => n.id === `karty-${s}`)).length,
  },
  shvatimRouteAudit: {
    byteSize: fs.statSync(shvatimPath).size,
    publicationStatus: shvatim.publication?.status || null,
    regionCount: (shvatim.regions || []).length,
    placeCount: (shvatim.places || []).length,
    stageCount: (shvatim.stages || []).length,
    manassehSplitIds: (shvatim.regions || []).filter(r => String(r.id).includes('manasseh')).map(r => r.id),
    naphtaliRegionLabel: (shvatim.regions || []).find(r => String(r.id).includes('naphtali'))?.name || null,
    naphtaliPlaceName: (shvatim.places || []).find(p => String(p.id).includes('naphtali'))?.name || null,
    regionBadges: (shvatim.regions || []).map(r => ({ id: r.id, badge: r.badge, name: r.name, labelPos: r.labelPos })),
  },
};

fs.writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
