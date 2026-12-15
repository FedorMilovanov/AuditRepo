#!/usr/bin/env node
/**
 * build_lab.mjs — Deterministic generator for the AuditRepo Spatial Atlas Prototype Lab.
 * Reads FedorMilovanov/gb-is-my-strength (default /tmp/gb-product) read-only and emits
 * self-contained zero-CDN SVG-first interactive HTML prototypes into this directory.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire, stripTypeScriptTypes } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PRODUCT_ROOT = process.argv.includes('--repo')
  ? process.argv[process.argv.indexOf('--repo') + 1]
  : '/tmp/gb-product';

if (!fs.existsSync(path.join(PRODUCT_ROOT, 'package.json'))) {
  console.error(`Product checkout not found at ${PRODUCT_ROOT}`);
  process.exit(1);
}

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(PRODUCT_ROOT, rel), 'utf8'));
const readText = (rel) => fs.readFileSync(path.join(PRODUCT_ROOT, rel), 'utf8');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ── 1. Load real Genealogy data via canonical GB publishableAdapter.mjs ───────
const adapterMod = await import(
  pathToFileURL(path.join(PRODUCT_ROOT, 'src/components/genealogy/publishableAdapter.mjs')).href
);
const pubPersons = readJson('data/genealogy/v2/publishable/persons.json');
const pubRelations = readJson('data/genealogy/v2/publishable/relations.json');
const textualAssertions = readJson('data/genealogy/v2/publishable/textual-assertions.json');
const gospelSeq = readJson('data/genealogy/v2/publishable/gospel-sequences.json');
const layoutL0 = readJson('data/genealogy/v2/build/layout-l0.json');
const layoutTribes12 = readJson('data/genealogy/v2/build/layout-l1-tribes-12.json');
const v2Meta = readJson('data/genealogy/v2/meta.json');
const etymologyRaw = readJson('data/genealogy/v2/name-etymology.json');
const groupsJson = readJson('data/genealogy/v2/groups.json');

const adaptedPersons = adapterMod.adaptPublishableGenealogy({ persons: pubPersons, relations: pubRelations });
const adaptedRelations = adapterMod.adaptPublishableRelationEvidence({
  persons: pubPersons,
  relations: pubRelations,
  textualAssertions,
});

const mtOcc = (gospelSeq.sequences || []).find((s) => s.id === 'matthew')?.occurrences || [];
const lkOcc = (gospelSeq.sequences || []).find((s) => s.id === 'luke')?.occurrences || [];

const RAW_SCENE_INPUT = {
  adaptedPersons,
  adaptedRelations,
  publishablePersons: pubPersons.map((p) => ({
    id: p.id,
    v1Id: p.v1Id,
    key: p.key,
    names: p.names,
    ref: p.ref ?? p.firstRef?.ru ?? null,
    era: p.era ?? null,
    role: p.role ?? null,
    lineage: p.lineage,
    significance: p.significance ?? null,
  })),
  etymologyEntries: (etymologyRaw.entries || []).map((e) => ({
    key: e.key,
    heb: e.heb || null,
    translit: e.translit || null,
    meaningRu: e.meaningRu || null,
  })),
  groupsClusters: groupsJson.clusters || [],
  layoutL0,
  layoutTribes12,
  matthewOccurrences: mtOcc.map((o, idx) => ({
    step: idx + 1,
    name: o.name || o.sourceForm || o.personId,
    ref: o.ref || '',
    personId: o.personId ?? null,
    sourcePersonId: o.sourcePersonId ?? null,
  })),
  lukeOccurrences: lkOcc.map((o, idx) => ({
    step: idx + 1,
    name: o.name || o.sourceForm || o.personId,
    ref: o.ref || '',
    personId: o.personId ?? null,
    sourcePersonId: o.sourcePersonId ?? null,
  })),
  fullPersonsCount: v2Meta.counts?.persons ?? 3056,
  fullEdgesCount: v2Meta.counts?.edges ?? 2053,
};

function compileRenderCoreBrowserBundle() {
  const files = ['themeTokens.ts', 'sceneAdapter.ts', 'sceneBuilder.ts', 'svgRenderer.ts'];
  const chunks = files.map((fname) => {
    const rawTs = fs.readFileSync(path.join(HERE, 'render-core', fname), 'utf8');
    let js = stripTypeScriptTypes(rawTs, { mode: 'strip' });
    js = js
      .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .replace(/\bexport\s+(?=(?:const|let|var|function|async\s+function)\b)/g, '');
    return `// ── ${fname} ──\n${js}`;
  });
  return `const RenderCore = (() => {\n${chunks.join('\n')}\nreturn {\n  LIGHT_THEME_TOKENS, DARK_THEME_TOKENS, getSceneThemeTokens, renderCrestGlyph,\n  buildPublishableToV1Map, resolveBoundaryPersonId, normalizePublishableSceneData, getClusterFanSlice, getIndependentParentalEvidence,\n  buildL0OverviewScene, buildTribes12Scene, buildFamilySpecimenScene, buildGospelsSyncScene, buildDualTreeScene, buildGenealogyScene, buildMinimapContent,\n  renderSceneDefs, renderSceneEdge, renderSceneNode, renderSceneBodyMarkup, renderFullSvgDocument\n};\n})();`;
}
const RENDER_CORE_BUNDLE = compileRenderCoreBrowserBundle();

const GENEALOGY_COUNTS = {
  pubPersons: adaptedPersons.length,
  pubRelations: adaptedRelations.length,
  fullPersons: v2Meta.counts?.persons ?? 3056,
  fullEdges: v2Meta.counts?.edges ?? 2053,
  mtOccurrences: mtOcc.length,
  lkOccurrences: lkOcc.length,
};

// ── 2. Load real Cartography data (base-geo.svg + routes + PFLP greedy vs SA) ──
const baseGeoSvg = readText('karty/_engine/base-geo.svg');
const baseGeoInner = baseGeoSvg
  .replace(/^[\s\S]*?<svg[^>]*>/i, '')
  .replace(/<\/svg>\s*$/i, '')
  .replace(/<defs>[\s\S]*?<\/defs>/i, '');

const avraamRoute = readJson('karty/avraam/route.json');
const ishodRoute = readJson('karty/ishod/route.json');
const shvatimRoute = readJson('karty/shvatim/route.json');
const pihahirothAuth = readJson('karty/ishod/pihahiroth-authority.json');

// Optional W13 / v0.61.0 / Coordinate-Space / Effective-Route metadata (GB#2557 + GB#2570)
const hasRel = (rel) => fs.existsSync(path.join(PRODUCT_ROOT, rel));
const avraamEdition = hasRel('docs/atlas/avraam-edition.json') ? readJson('docs/atlas/avraam-edition.json') : null;
const w13Integrity = hasRel('public/karty/avraam/atlas-w13/integrity.json')
  ? readJson('public/karty/avraam/atlas-w13/integrity.json')
  : null;
const w13Entries = w13Integrity ? Object.keys(w13Integrity) : [];
const w13RouteFile = w13Entries.find((p) => /^route-[a-f0-9]+\.json$/i.test(p)) || null;
const w13Route = w13RouteFile && hasRel(`public/karty/avraam/atlas-w13/${w13RouteFile}`)
  ? readJson(`public/karty/avraam/atlas-w13/${w13RouteFile}`)
  : null;
const coordinateSpacesRaw = hasRel('data/atlas/coordinate-spaces.json')
  ? readJson('data/atlas/coordinate-spaces.json')
  : null;
const mapEngineSrc = hasRel('karty/_engine/map-engine.js') ? readText('karty/_engine/map-engine.js') : '';
const mapEngineVersion = mapEngineSrc.match(/version:\s*['"]([^'"]+)['"]/)?.[1] || 'v0.60';
let resolvedIshod = { route: ishodRoute, uncertainty: null };
if (hasRel('scripts/lib/atlas-effective-route.js')) {
  const { resolveEffectiveRoute } = require(path.join(PRODUCT_ROOT, 'scripts/lib/atlas-effective-route.js'));
  resolvedIshod = resolveEffectiveRoute('ishod', ishodRoute, pihahirothAuth);
}

// Compute BOTH Greedy baseline and Rank-Preserving SA PFLP on real data/atlas/places/*
const atlasLabels = require(path.join(PRODUCT_ROOT, 'scripts/atlas-labels.js'));
const loadDir = (dir) => fs.readdirSync(path.join(PRODUCT_ROOT, dir))
  .filter((f) => f.endsWith('.json') && f !== '_index.json')
  .sort((a, b) => a.localeCompare(b))
  .map((f) => readJson(`${dir}/${f}`));

const placesAll = loadDir('data/atlas/places');
const routesAll = loadDir('data/atlas/routes');
const greedyPayload = atlasLabels.buildLabelsPayload(placesAll, routesAll).payload;

function computeSaRankPreserving() {
  const BUCKET_FONT = { far: 22, mid: 18.5, close: 18.5, detail: 18.5 };
  const CHAR_W = 0.62;
  const PAD = 2;
  const ROUTE_BUFFER = 6;
  const BUCKETS = ['far', 'mid', 'close', 'detail'];
  const RANK_BUCKET = { 1: 'far', 2: 'mid', 3: 'close' };

  const places = placesAll
    .filter((p) => p.id !== 'pihahiroth' && !atlasLabels.classifyPlaceExclusion(p))
    .sort((a, b) => a.id.localeCompare(b.id));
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

  const segDist = (px, py, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    const t = L2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)) : 0;
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  };
  const anchorsFor = (x, y, w, h, r) => {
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
  };
  const inFrame = (rc) => rc.x >= 4 && rc.y >= 4 && rc.x + rc.w <= 1896 && rc.y + rc.h <= 1426;
  const rectMarkerHit = (rc, sx, sy) => markers.some((m) => {
    if (m.x === sx && m.y === sy) return false;
    const nx = Math.max(rc.x, Math.min(m.x, rc.x + rc.w));
    const ny = Math.max(rc.y, Math.min(m.y, rc.y + rc.h));
    return Math.hypot(m.x - nx, m.y - ny) < m.r;
  });
  const rectRouteHit = (rc, sx, sy) => {
    const cx = rc.x + rc.w / 2, cy = rc.y + rc.h / 2, rad = Math.hypot(rc.w, rc.h) / 2;
    for (const rl of routeLines) for (let i = 1; i < rl.pts.length; i++) {
      const [ax, ay] = rl.pts[i - 1], [bx, by] = rl.pts[i];
      if ((ax === sx && ay === sy) || (bx === sx && by === sy)) continue;
      if (segDist(cx, cy, ax, ay, bx, by) < ROUTE_BUFFER + rad * 0.45) return true;
    }
    return false;
  };
  const overlap = (a, b) => a.x < b.x + b.w + PAD && a.x + a.w + PAD > b.x && a.y < b.y + b.h + PAD && a.y + a.h + PAD > b.y;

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
        const demoteCost = (bi - startBi) * (rk <= 2 ? 1000 : 40);
        // Soft preference to keep inland Levant labels east of open water when an east slot is free
        const seaDriftPenalty = (x >= 560 && y >= 500 && y <= 900 && rc.x < 570) ? 30 : 0;
        const cost = demoteCost + seaDriftPenalty + (c.leader ? 15 : 0) + c.pref * 0.2;
        cands.push({
          id: p.id, text, px: x, py: y, x: rc.x, y: rc.y + h - 2, rc,
          anchor: c.a, zbucket: BUCKETS[bi], rank: rk, font: fs2, cost,
          leader: c.leader ? { fromX: x, fromY: y, toX: c.x < x ? rc.x + rc.w : rc.x, toY: rc.y + h / 2 } : null,
        });
      }
    }
    if (rk >= 3) cands.push({ id: p.id, hidden: true, cost: 220 });
    return { id: p.id, rank: rk, cands };
  });

  let seed = 20261210;
  const rand = () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const greedyMap = new Map(greedyPayload.labels.map((l) => [l.id, l]));
  const state = candidatesPerPlace.map((item) => {
    const gl = greedyMap.get(item.id);
    if (!gl) return item.cands.length - 1;
    const idx = item.cands.findIndex((c) => !c.hidden && c.zbucket === gl.zbucket && Math.abs(c.x - gl.x) < 1e-3 && !!c.leader === !!gl.leader);
    return idx >= 0 ? idx : 0;
  });
  const totalCost = (st) => {
    let c = 0, overlaps = 0;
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
  };
  let curCost = totalCost(state), bestState = state.slice(), bestCost = curCost;
  for (let iter = 0; iter < 12000; iter++) {
    const temp = 60 * Math.pow(0.005, iter / 12000);
    const i = Math.floor(rand() * state.length);
    const nC = candidatesPerPlace[i].cands.length;
    if (nC <= 1) continue;
    const oldIdx = state[i], newIdx = Math.floor(rand() * nC);
    if (newIdx === oldIdx) continue;
    state[i] = newIdx;
    const nextCost = totalCost(state), dE = nextCost - curCost;
    if (dE <= 0 || rand() < Math.exp(-dE / Math.max(temp, 1e-6))) {
      curCost = nextCost;
      if (curCost < bestCost) { bestCost = curCost; bestState = state.slice(); }
    } else state[i] = oldIdx;
  }
  const labels = [];
  const hidden = [];
  for (let i = 0; i < bestState.length; i++) {
    const ci = candidatesPerPlace[i].cands[bestState[i]];
    if (ci.hidden) hidden.push(ci.id);
    else labels.push({ id: ci.id, text: ci.text, x: ci.x, y: ci.y, px: ci.px, py: ci.py, anchor: ci.anchor, zbucket: ci.zbucket, rank: ci.rank, font: ci.font, w: ci.rc.w, h: ci.rc.h, leader: ci.leader });
  }
  return { labels, hidden };
}

const saResult = computeSaRankPreserving();

// Strip heavy HTML from place dossiers lightly for lab size while keeping real refs/story/arch
const stripPlace = (p, keepCoords = true) => ({
  id: p.id,
  name: p.name,
  he: p.he || null,
  kick: p.kick || null,
  x: keepCoords ? p.x : null,
  y: keepCoords ? p.y : null,
  stage: p.stage ?? null,
  ep1: p.ep1 || null,
  story: p.story || null,
  arch: p.arch || null,
  dispute: p.dispute || null,
});

const greedyLabelsClean = greedyPayload.labels
  .filter((l) => l.id !== 'pihahiroth')
  .map((l) => {
    const p = placesAll.find((x) => x.id === l.id);
    return {
      ...l,
      px: p?.placements?.levant?.x ?? l.x,
      py: p?.placements?.levant?.y ?? l.y,
      w: Math.max(l.text.length * l.font * 0.62, 10),
      h: l.font + 2,
    };
  });

const ishodEffectivePlaces = resolvedIshod.route?.places || ishodRoute.places || [];
const ishodById = Object.fromEntries(ishodEffectivePlaces.map((p) => [p.id, p]));
const mkPtPath = (ids) => ids.map((id, i) => {
  const pl = ishodById[id];
  return pl && Number.isFinite(pl.x) && Number.isFinite(pl.y) ? `${i === 0 ? 'M' : 'L'}${pl.x},${pl.y}` : null;
}).filter(Boolean).join(' ');

const CARTO_PAYLOAD = {
  greedyLabels: greedyLabelsClean,
  greedyHidden: greedyPayload.report.hiddenAtStatic,
  saLabels: saResult.labels,
  saHidden: saResult.hidden,
  clusters: greedyPayload.clusters,
  meta: {
    mapEngineVersion,
    w13Edition: avraamEdition?.selected || null,
    w13OwnerDecision: avraamEdition?.ownerDecision || null,
    w13FilesCount: w13Entries.length,
    ishodBreakAfter: resolvedIshod.uncertainty?.breakAfter || 'etham',
    coordinateSpaces: coordinateSpacesRaw?.spaces
      ? Object.entries(coordinateSpacesRaw.spaces)
          .filter(([, s]) => s.status === 'active')
          .map(([id, s]) => ({
            id,
            scaleKmPerUnit: s.kmPerUnit ?? null,
            calibrationStatus: s.scaleStatus || s.status || 'unknown',
            maps: s.maps || [],
          }))
      : [],
  },
  routes: {
    avraamW13: w13Route ? {
      title: `${w13Route.meta?.title || 'Путь Авраама'} · W13`,
      subtitle: w13Route.meta?.subtitle || 'Бытие 11–25 · ASTRO W13 (H · Графит)',
      edition: 'W13',
      stats: w13Route.meta?.stats || {},
      places: (w13Route.places || []).map((p) => ({
        ...stripPlace(p, true),
        role: (p.type === 'ctx' || p.type === 'region') ? 'context' : 'route',
        photosCount: Array.isArray(p.photos) ? p.photos.length : 0,
      })),
      stages: (w13Route.stages || []).map((s, idx) => ({
        n: s.n || (idx + 1),
        title: s.title || s.t,
        age: s.r || s.age || null,
        km: s.km || null,
        geometryPending: Boolean(s.geometryPending),
        paths: (s.paths || []).map((pp) => ({ d: pp.d, c: pp.c || 'gold' })),
        desc: s.desc || s.d || null,
      })),
      stories: (w13Route.stories || []).map((st) => ({ id: st.id, title: st.t || st.title || st.id })),
    } : null,
    avraam: {
      title: `${avraamRoute.meta?.title || 'Путь Авраама'} · LEGACY`,
      subtitle: avraamRoute.meta?.subtitle || 'Ур Халдейский → Харран → Земля Обетованная',
      places: (avraamRoute.places || []).map((p) => stripPlace(p, true)),
      stages: (avraamRoute.stages || []).map((s, idx) => ({
        n: idx + 1,
        title: s.title || s.t,
        age: s.age || null,
        km: s.km || null,
        paths: (s.paths || []).map((pp) => ({ d: pp.d, c: pp.c || 'gold' })),
        desc: s.desc || s.d || null,
      })),
    },
    ishod: {
      title: ishodRoute.meta?.title || 'Исход из Египта',
      subtitle: 'Раамсес → Синай → равнины Моава (Пи-Гахироф как коридоры неопределённости)',
      places: ishodEffectivePlaces.map((p) => {
        if (p.id === 'pihahiroth') {
          return {
            id: 'pihahiroth',
            name: pihahirothAuth.panel?.name || 'Пи-Гахироф (место не установлено)',
            he: pihahirothAuth.panel?.he || 'פִּי הַחִירֹת',
            kick: pihahirothAuth.readerLabel,
            x: null, y: null, stage: null,
            ep1: pihahirothAuth.panel?.ep1 || 'Исх 14:2',
            story: pihahirothAuth.panel?.story || pihahirothAuth.palaeowaterDisclaimer,
            arch: pihahirothAuth.panel?.arch || 'Показаны 3 исследовательских коридора без единой точечной координаты.',
            dispute: pihahirothAuth.panel?.dispute || null,
            nonPoint: true,
          };
        }
        return stripPlace(p, true);
      }),
      stages: (ishodRoute.stages || []).map((s, idx) => {
        const stagePaths = [
          [{ d: mkPtPath(['rameses', 'succoth', 'etham']), c: 'gold' }],
          [{ d: 'M330,940 Q360,955 390,945', c: 'cand' }],
          [{ d: mkPtPath(['marah', 'elim', 'rephidim']), c: 'gold' }],
          [{ d: mkPtPath(['rephidim', 'sinai']), c: 'gold' }],
          [{ d: mkPtPath(['sinai', 'kadesh_barnea']), c: 'gold' }],
          [{ d: mkPtPath(['kadesh_barnea', 'aaron_mount', 'plains_moab']), c: 'gold' }],
        ];
        return {
          n: idx + 1,
          title: s.title || s.t,
          age: s.age || null,
          km: s.km || null,
          paths: stagePaths[idx] || [],
          desc: s.desc || s.d || null,
        };
      }),
      corridors: pihahirothAuth.corridors || [],
      pihahirothDisclaimer: pihahirothAuth.readerLabel,
    },
    shvatim: {
      title: shvatimRoute.meta?.title || '12 Колен Израиля',
      subtitle: shvatimRoute.meta?.subtitle || 'Наследие колен · Иисус Навин 13–21',
      regions: (shvatimRoute.regions || []).map((r) => ({
        id: r.id,
        name: r.name === 'Наффтали' ? 'Неффалим' : r.name,
        badge: r.badge,
        d: r.d,
        labelPos: r.labelPos,
      })),
      places: (shvatimRoute.places || []).map((p) => stripPlace(p, true)),
      stages: (shvatimRoute.stages || []).map((s, idx) => ({
        n: idx + 1,
        title: s.title || s.t,
        age: s.age || null,
        km: s.r || null,
        paths: [],
        desc: s.desc || s.d || null,
      })),
    },
  },
};

const corridorGreedyCount = greedyPayload.labels.filter((l) => l.id !== 'pihahiroth').length;

// ── 3. Write index.html ───────────────────────────────────────────────────────
const indexHtml = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Spatial Atlas Lab — AuditRepo Prototype (arena-f2bcb980)</title>
<style>
  :root{--paper:#f5ebd4;--paper2:#eadbb8;--ink:#231b12;--muted:#68573f;--gold:#9e7828;--border:rgba(130,98,38,.28);--card:#fbf5e6}
  *{box-sizing:border-box}
  body{margin:0;background:radial-gradient(circle at 50% 0%,#fbf4e3,var(--paper));color:var(--ink);font:16px/1.55 Georgia,"Times New Roman",serif;min-height:100vh}
  .wrap{max-width:1080px;margin:0 auto;padding:36px 20px 64px}
  header{border-bottom:1px solid var(--border);padding-bottom:20px;margin-bottom:28px}
  .kicker{font:700 11px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);margin-bottom:8px}
  h1{margin:0 0 8px;font-size:clamp(26px,4vw,38px);line-height:1.15}
  .sub{color:var(--muted);max-width:74ch;margin:0}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px;margin-top:24px}
  .card{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:22px;box-shadow:0 8px 24px rgba(45,30,10,.06);display:flex;flex-direction:column;gap:12px}
  .card h2{margin:0;font-size:22px}
  .card p{margin:0;color:var(--muted);font-size:15px}
  .metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:4px 0}
  .metric{background:rgba(158,120,40,.08);border:1px solid rgba(158,120,40,.18);border-radius:10px;padding:8px 10px}
  .metric b{display:block;font-size:18px;color:var(--ink)}
  .metric span{font:600 11px/1.25 system-ui,sans-serif;color:var(--muted)}
  .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 16px;border-radius:11px;background:var(--ink);color:#fbf5e6;text-decoration:none;font:700 14px/1.2 system-ui,-apple-system,sans-serif;margin-top:auto}
  .btn:hover{background:#3a2c1d}
  .note{margin-top:28px;padding:16px 18px;border-radius:12px;background:rgba(158,120,40,.09);border:1px solid var(--border);font:14px/1.5 system-ui,-apple-system,sans-serif;color:var(--muted)}
  code{background:rgba(0,0,0,.06);padding:1px 5px;border-radius:5px;font-size:13px}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div class="kicker">AuditRepo Prototype Lab · arena-f2bcb980 · GB main@03a4b61 + #2570 (${esc(mapEngineVersion)} / W13)</div>
    <h1>Пространственный Атлас: SVG-first RenderCore + ASTRO W13 & SA PFLP</h1>
    <p class="sub">Лабораторные прототипы и переносимое TS/SVG-ядро (<code>render-core/</code>), собранные напрямую из канонических данных <code>gb-is-my-strength</code> (<code>publishableAdapter.mjs</code>, <code>v2/publishable/*</code>, <code>karty/*</code>, <code>docs/atlas/avraam-edition.json</code>, <code>data/atlas/coordinate-spaces.json</code>) без внешних CDN-зависимостей.</p>
  </header>

  <main class="grid">
    <section class="card">
      <h2>1. Атлас родословий (SVG-First RenderCore)</h2>
      <p>Единый <code>&lt;svg&gt;</code> сценограф на переносимом TS-ядре <code>render-core/</code>: <b>REF04</b> (золотой хребет + честные раскрываемые веера без декоративных превью-точек), <b>REF06</b> (радиальные 12 колен с раздельной доказательностью отца и матери), <b>REF09</b> (семья Авраама, все 12 сыновей кликабельны), TimeNet <b>Мф 1 / Лк 3</b> и <b>L2 Двойное дерево</b> без усечения.</p>
      <div class="metrics">
        <div class="metric"><b>${GENEALOGY_COUNTS.pubPersons} / ${GENEALOGY_COUNTS.pubRelations}</b><span>персон / связей (publishable)</span></div>
        <div class="metric"><b>${GENEALOGY_COUNTS.mtOccurrences} / ${GENEALOGY_COUNTS.lkOccurrences}</b><span>шагов Мф 1 / Лк 3</span></div>
      </div>
      <a class="btn" href="./genealogy-atlas.html">Открыть Атлас родословий →</a>
    </section>

    <section class="card">
      <h2>2. Библейские карты (ASTRO W13 + SA PFLP)</h2>
      <p>Живое сравнение нового пакета <b>ASTRO W13</b> (<code>${w13Route ? `${w13Route.places?.length || 22} мест · ${w13Route.meta?.stats?.photos || 38} фото · geometryPending` : 'не найден'}</code>) и <code>LEGACY</code> поверх <code>base-geo.svg</code> (1900×1430), <b>Greedy vs SA PFLP</b>, <code>resolveEffectiveRoute</code> на Исходе (<code>breakAfter: ${esc(resolvedIshod.uncertainty?.breakAfter || 'etham')}</code>), 13 уделов колен (<code>Shvatim</code>) и режим векторного PDF (<code>.paper-fx</code>).</p>
      <div class="metrics">
        <div class="metric"><b>${corridorGreedyCount} → ${saResult.labels.length}</b><span>corridor-filtered в Lab (+${saResult.labels.length - corridorGreedyCount}; raw: ${greedyPayload.report.placed}→${saResult.labels.length + 1})</span></div>
        <div class="metric"><b>${greedyPayload.report.hiddenAtStatic.length} → ${saResult.hidden.length}</b><span>скрыто до зума (−40%)</span></div>
      </div>
      <a class="btn" href="./cartography-atlas.html">Открыть Картографический Атлас →</a>
    </section>
  </main>

  <aside class="note">
    <b>Граница лаборатории:</b> это исследовательский стенд и переносимый <code>render-core/</code> в <code>AuditRepo</code>, не прямой PR в <code>gb-is-my-strength</code>. Подробнее — в <code>render-core/index.ts</code> и <code>SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md</code>.
  </aside>
</div>
</body>
</html>
`;
fs.writeFileSync(path.join(HERE, 'index.html'), indexHtml);

// ── 4. Write genealogy-atlas.html (powered by render-core/ + canonical adapter) ──
const genealogyHtml = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Библейский атлас родословий — SVG-First RenderCore (REF04/06/09)</title>
<style>
  :root{
    --bg0:#f1e7cf;--bg1:#fbf6e9;--panel:#f6eedb;--card:#fffcf4;--card2:#f4ead2;
    --ink:#241b12;--soft:#5e4c38;--faint:#86735b;--gold:#9c7221;--gold2:#d4a64a;
    --border:#d8c59e;--shadow:0 8px 24px rgba(54,38,16,.12);
    --mt:#3d588f;--lk:#276c7a;--priest:#4f4a86;--cain:#9e4736;--accent:#2c6b4f;
  }
  body.theme-dark{
    --bg0:#14110d;--bg1:#1d1812;--panel:#191510;--card:#241e16;--card2:#2d251b;
    --ink:#f3ead8;--soft:#cbbda4;--faint:#998971;--gold:#ddb45c;--gold2:#f0cc79;
    --border:#473b29;--shadow:0 10px 28px rgba(0,0,0,.45);
    --mt:#81a4ea;--lk:#67b8c7;--priest:#9992dc;--cain:#e07b67;--accent:#63b58e;
  }
  *{box-sizing:border-box}
  html,body{margin:0;height:100%;background:var(--bg0);color:var(--ink);font:14px/1.45 Georgia,"Times New Roman",serif}
  .studio{display:grid;grid-template-columns:224px minmax(0,1fr) 276px;grid-template-rows:auto minmax(0,1fr);height:100vh;overflow:hidden}
  .topbar{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;padding:7px 14px;background:var(--panel);border-bottom:1px solid var(--border);z-index:10}
  .brand{display:flex;align-items:center;gap:8px}
  .brand a{color:var(--gold);text-decoration:none;font:700 11.5px/1 system-ui,sans-serif;padding:5px 8px;border:1px solid var(--border);border-radius:8px}
  .brand h1{margin:0;font-size:16px;letter-spacing:.01em;white-space:nowrap}
  .tabs{display:flex;flex-wrap:wrap;gap:4px}
  .tab{min-height:32px;padding:4px 9px;border-radius:8px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer;font:600 11.5px/1.2 system-ui,-apple-system,sans-serif;white-space:nowrap}
  .tab.active{background:var(--gold);color:#fffaf0;border-color:var(--gold)}
  body.theme-dark .tab.active{color:#15110a}
  .actions{display:flex;align-items:center;gap:5px}
  .icon-btn{min-height:32px;padding:4px 9px;border-radius:8px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer;font:600 11.5px/1.2 system-ui,sans-serif;white-space:nowrap}
  .left-rail,.right-rail{background:var(--panel);overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
  .left-rail{border-right:1px solid var(--border)}
  .right-rail{border-left:1px solid var(--border)}
  .sec-title{font:700 10.5px/1.2 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin:0 0 6px}
  .era-btn{width:100%;text-align:left;padding:8px 10px;margin-bottom:5px;border-radius:9px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer;font:12.5px/1.3 Georgia,serif;display:flex;justify-content:space-between;align-items:center;gap:6px}
  .era-btn:hover,.era-btn.active{border-color:var(--gold);background:var(--card2)}
  .era-btn span{font:600 10.5px/1 system-ui,sans-serif;color:var(--faint);white-space:nowrap}
  .canvas-wrap{position:relative;overflow:hidden;background:radial-gradient(circle at 50% 42%,var(--bg1),var(--bg0))}
  svg#atlas-svg{width:100%;height:100%;display:block;cursor:grab;touch-action:none;user-select:none}
  svg#atlas-svg.grabbing{cursor:grabbing}
  .hud-bottom{position:absolute;right:12px;bottom:10px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:var(--panel);border:1px solid var(--border);border-radius:10px;padding:5px 9px;box-shadow:var(--shadow);font:600 11.5px/1.2 system-ui,sans-serif}
  .hud-bottom button{min-width:28px;min-height:28px;border-radius:7px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer;font:700 14px/1 system-ui,sans-serif}
  .search-row{display:flex;gap:5px;align-items:center}
  .search-box{flex:1;min-width:0;min-height:36px;padding:6px 10px;border-radius:9px;border:1px solid var(--border);background:var(--card);color:var(--ink);font:13px/1.3 system-ui,sans-serif}
  .outside-btn{min-height:36px;padding:0 9px;border-radius:9px;border:1px solid var(--border);background:var(--card2);color:var(--gold);cursor:pointer;font:700 11px/1.1 system-ui,sans-serif;white-space:nowrap}
  .outside-btn.active{background:var(--gold);color:#fffaf0;border-color:var(--gold)}
  .search-res{display:flex;flex-direction:column;gap:3px;max-height:148px;overflow-y:auto;margin-top:6px;padding-right:2px}
  .sr-item{text-align:left;padding:5px 8px;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--ink);cursor:pointer;font:12.5px/1.25 Georgia,serif}
  .sr-item:hover{background:var(--card2);border-color:var(--border)}
  .sr-item small{display:block;font:10.5px/1.2 system-ui,sans-serif;color:var(--faint)}
  .dossier{border:1px solid var(--border);background:var(--card);border-radius:11px;padding:10px 11px}
  .dossier h3{margin:0 0 3px;font-size:16.5px}
  .he{font-size:16px;color:var(--gold);direction:rtl;display:inline-block;margin-right:6px}
  .badge{display:inline-block;padding:2px 7px;border-radius:999px;font:700 10px/1.2 system-ui,sans-serif;background:rgba(156,114,33,.14);color:var(--gold);margin:0 4px 3px 0}
  .badge.rev{background:rgba(44,107,79,.15);color:var(--accent)}
  .badge.pend{background:rgba(158,71,54,.14);color:var(--cain)}
  .rel-list{margin:7px 0 0;padding-left:15px;font:12px/1.45 system-ui,sans-serif;color:var(--soft)}
  .rel-list li{margin-bottom:4px}
  .rel-list button{background:none;border:none;padding:0;color:var(--gold);cursor:pointer;font:inherit;text-decoration:underline;font-weight:600}
  .rel-meta{display:block;font-size:10.5px;color:var(--faint)}
  .legend{font:11.5px/1.4 system-ui,sans-serif;color:var(--soft);display:flex;flex-direction:column;gap:4px}
  .leg-row{display:flex;align-items:center;gap:7px}
  .leg-dot{width:10px;height:10px;border-radius:50%;flex:none}
  .minimap{border:1px solid var(--border);border-radius:10px;background:var(--bg0);padding:5px}
  .minimap svg{width:100%;height:102px;display:block}
  .sr-only-table{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
  .node-hit{cursor:pointer;outline:none}
  .node-hit:hover rect,.node-hit:focus-visible rect{stroke-width:2.6}
  .node-hit:focus:not(:focus-visible){outline:none}
  @media (max-width:960px){
    .studio{grid-template-columns:1fr;grid-template-rows:auto auto auto;height:auto;min-height:100vh;overflow:visible}
    .left-rail{display:none}
    .canvas-wrap{height:54vh;min-height:360px;display:flex;flex-direction:column}
    svg#atlas-svg{flex:1;min-height:0}
    .hud-bottom{position:static;border-radius:0;border-left:none;border-right:none;border-bottom:none;box-shadow:none;justify-content:space-between;padding:6px 12px}
    .right-rail{border-left:none;border-top:1px solid var(--border);max-height:none;overflow:visible;padding:10px}
    .minimap{display:none}
  }
</style>
</head>
<body>
<div class="studio">
  <header class="topbar">
    <div class="brand">
      <a href="./index.html">← Лаб</a>
      <h1>Библейский атлас родословий</h1>
    </div>
    <nav class="tabs" role="tablist" aria-label="Архетипы атласа">
      <button class="tab active" data-view="l0" role="tab" aria-selected="true">L0 Панорама (REF04)</button>
      <button class="tab" data-view="tribes" role="tab" aria-selected="false">L1 12 колен (REF06)</button>
      <button class="tab" data-view="family" role="tab" aria-selected="false">L1 Семья Авраама (REF09)</button>
      <button class="tab" data-view="gospels" role="tab" aria-selected="false">L1 Мф 1 / Лк 3</button>
      <button class="tab" data-view="dualtree" role="tab" aria-selected="false">L2 Двойное дерево</button>
    </nav>
    <div class="actions">
      <button class="icon-btn" id="theme-btn" type="button">Ночь / Пергамент</button>
      <button class="icon-btn" id="reset-btn" type="button">⌂ Сброс</button>
    </div>
  </header>

  <aside class="left-rail" aria-label="Эпохи и навигация">
    <div>
      <p class="sec-title">Эпохи Писания</p>
      <button class="era-btn active" data-focus="adam" data-view-jump="l0">I. От Адама до потопа <span>Быт 1–5</span></button>
      <button class="era-btn" data-focus="noah" data-view-jump="l0">II. Ной и 70 народов <span>Быт 6–11</span></button>
      <button class="era-btn" data-focus="abraham" data-view-jump="family">III. Семья Авраама <span>Быт 12–35</span></button>
      <button class="era-btn" data-focus="jacob" data-view-jump="tribes">IV. 12 колен Израиля <span>Быт 29–49</span></button>
      <button class="era-btn" data-focus="david" data-view-jump="l0">V. Дом Давида <span>Руф 4 · 2Цар</span></button>
      <button class="era-btn" data-focus="jesus" data-view-jump="gospels">VI. Евангельские линии <span>Мф 1 · Лк 3</span></button>
    </div>
    <div class="dossier">
      <p class="sec-title">Срез publishable</p>
      <div style="font:12px/1.42 system-ui,sans-serif;color:var(--soft)">
        <div>• В слое: <b>${GENEALOGY_COUNTS.pubPersons}</b> персон / <b>${GENEALOGY_COUNTS.pubRelations}</b> связей.</div>
        <div>• Полный v2 (draft): <b>${GENEALOGY_COUNTS.fullPersons}</b> персон / <b>${GENEALOGY_COUNTS.fullEdges}</b> рёбер.</div>
        <div>• Мф 1 (<b>${GENEALOGY_COUNTS.mtOccurrences}</b>) · Лк 3 (<b>${GENEALOGY_COUNTS.lkOccurrences}</b>).</div>
      </div>
    </div>
    <div class="legend">
      <p class="sec-title">Легенда связей</p>
      <div class="leg-row"><span class="leg-dot" style="background:var(--gold)"></span> Мессианский хребет</div>
      <div class="leg-row"><span class="leg-dot" style="background:var(--mt)"></span> Линия Матфея 1</div>
      <div class="leg-row"><span class="leg-dot" style="background:var(--lk)"></span> Линия Луки 3</div>
      <div class="leg-row"><span class="leg-dot" style="background:var(--accent)"></span> Колена / завет (reviewed)</div>
      <div class="leg-row"><span class="leg-dot" style="background:var(--cain)"></span> Pending / v2-draft / юрид.</div>
    </div>
  </aside>

  <main class="canvas-wrap">
    <svg id="atlas-svg" viewBox="-790 -108 1580 1545" role="img" aria-label="Интерактивный атлас библейских родословий">
      <g id="scene-defs"></g>
      <g id="scene-root"></g>
    </svg>
    <div class="hud-bottom" aria-label="Управление масштабом">
      <button type="button" id="zoom-out" aria-label="Уменьшить">−</button>
      <span id="zoom-pct">100%</span>
      <button type="button" id="zoom-in" aria-label="Увеличить">+</button>
      <span id="mark-count" style="color:var(--faint);margin-left:6px">SVG marks: —</span>
    </div>
  </main>

  <aside class="right-rail" aria-label="Поиск, мини-карта и карточка персоны">
    <div>
      <p class="sec-title">Поиск по ${GENEALOGY_COUNTS.pubPersons} персонам</p>
      <div class="search-row">
        <input class="search-box" id="search-input" type="search" placeholder="Имя (Иаков, Фамарь…)" aria-label="Поиск персоны">
        <button class="outside-btn" id="outside-filter-btn" type="button" title="Показать 11 персон вне 14 кластеров">Вне (11)</button>
      </div>
      <div class="search-res" id="search-res"></div>
    </div>
    <div class="minimap" aria-hidden="true">
      <svg id="mini-svg" viewBox="-790 -108 1580 1545">
        <g id="mini-content"></g>
        <rect id="mini-vp" x="-790" y="-108" width="1580" height="1545" fill="rgba(156,114,33,.16)" stroke="var(--gold)" stroke-width="16"/>
      </svg>
    </div>
    <div class="dossier" id="person-dossier" aria-live="polite">
      <p class="sec-title">Карточка персоны</p>
      <h3>Выберите узел на схеме</h3>
    </div>
  </aside>
</div>

<!-- Paired Semantic HTML Table for Screen Readers & Accessibility (Sharif et al. 2021) -->
<section class="sr-only-table" aria-label="Текстовая таблица родословий">
  <h2>Персоны сертифицированного слоя (${GENEALOGY_COUNTS.pubPersons})</h2>
  <table><thead><tr><th>Имя</th><th>Ссылка</th><th>Роль</th></tr></thead>
  <tbody id="sr-table-body"></tbody></table>
</section>

<script>
const RAW_SCENE_INPUT = ${JSON.stringify(RAW_SCENE_INPUT)};
${RENDER_CORE_BUNDLE}
(function(){
  const DATA = RenderCore.normalizePublishableSceneData(RAW_SCENE_INPUT);
  const svg = document.getElementById('atlas-svg');
  const defsGroup = document.getElementById('scene-defs');
  const root = document.getElementById('scene-root');
  const miniSvg = document.getElementById('mini-svg');
  const miniContent = document.getElementById('mini-content');
  const miniVp = document.getElementById('mini-vp');
  const zoomPct = document.getElementById('zoom-pct');
  const markCountEl = document.getElementById('mark-count');
  const dossierEl = document.getElementById('person-dossier');
  const searchInput = document.getElementById('search-input');
  const searchRes = document.getElementById('search-res');
  const outsideBtn = document.getElementById('outside-filter-btn');

  document.getElementById('sr-table-body').innerHTML = DATA.persons.slice(0, 80).map(p =>
    \`<tr><td>\${p.name.ru}</td><td>\${p.ref || ''}</td><td>\${p.role || ''}</td></tr>\`
  ).join('');

  let curView = 'l0';
  let focusPersonId = 'david';
  let themeMode = 'light';
  let outsideOnly = false;
  const openFans = new Set();
  const fanLimits = {};
  let baseVb = [-790, -108, 1580, 1545];
  let vb = baseVb.slice();

  function escHtml(s){ return String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

  function applyVb() {
    svg.setAttribute('viewBox', vb.map(n => n.toFixed(1)).join(' '));
    miniVp.setAttribute('x', vb[0]); miniVp.setAttribute('y', vb[1]);
    miniVp.setAttribute('width', vb[2]); miniVp.setAttribute('height', vb[3]);
    zoomPct.textContent = Math.round((baseVb[2] / vb[2]) * 100) + '%';
  }

  function updateMarksCounter() {
    const marks = root.querySelectorAll('rect,path,circle,line,text,ellipse,polygon').length;
    markCountEl.textContent = 'SVG marks: ' + marks + ' (cap ≤ 1500)';
  }

  const TRIBE_MAP = {
    'reuben': 'reuben', 'simeon': 'simeon', 'levi': 'judah', 'judah': 'judah',
    'dan': 'dan', 'naphtali': 'naphtali', 'gad': 'gad', 'asher': 'asher',
    'issachar': 'issachar', 'zebulun': 'zebulun', 'joseph': 'ephraim', 'benjamin': 'benjamin',
    'jacob': 'judah',
  };

  function renderRelEvidenceBadge(rel) {
    const status = rel.evidence?.refsStatus || 'pending';
    const isRev = status === 'editorially-reviewed';
    const refs = (rel.evidence?.refs || []).slice(0, 3);
    const kindLabel = rel.kind === 'legal-parent' ? 'legal-parent' : (rel.role || rel.kind);
    const taCount = (rel.textualAssertions || []).length;
    return \`<span class="badge \${isRev ? 'rev' : 'pend'}">\${escHtml(kindLabel)} · \${isRev ? 'reviewed' : 'pending'}</span>\` +
      \`<span class="rel-meta">\${escHtml(rel.authority)}\${refs.length ? ' · refs: ' + escHtml(refs.join(', ')) : ''}\${taCount ? ' · текстовых соп.: ' + taCount : ''}</span>\`;
  }

  function selectPerson(pid, switchToDual = false) {
    const resolved = RenderCore.resolveBoundaryPersonId(pid, DATA.publishableToV1Id, DATA.personById);
    const p = (resolved && DATA.personById.get(resolved)) || DATA.persons[0];
    if (!p) return;
    focusPersonId = p.id;
    const pars = (DATA.parentsByChild.get(p.id) || []).map(r => ({ rel: r, person: DATA.personById.get(r.from) })).filter(x => x.person);
    const chld = (DATA.childrenByParent.get(p.id) || []).map(r => ({ rel: r, person: DATA.personById.get(r.to) })).filter(x => x.person);
    const sps = (DATA.spousesByPerson.get(p.id) || []).map(r => {
      const oid = r.from === p.id ? r.to : r.from;
      return { rel: r, person: DATA.personById.get(oid) };
    }).filter(x => x.person);
    const isOutside = DATA.outsideClusterIds.includes(p.id);

    dossierEl.innerHTML = \`
      <p class="sec-title">Карточка персоны (\${escHtml(p.id)})</p>
      <h3>\${escHtml(p.name.ru)}</h3>
      \${p.name.he ? \`<span class="he" lang="he">\${escHtml(p.name.he)}</span>\` : ''}
      \${p.name.greek ? \`<span style="color:var(--gold);font-size:14px">\${escHtml(p.name.greek)}</span>\` : ''}
      <div style="margin:5px 0">
        \${p.ref ? \`<span class="badge">\${escHtml(p.ref)}</span>\` : ''}
        \${p.era ? \`<span class="badge">\${escHtml(p.era)}</span>\` : ''}
        \${isOutside ? '<span class="badge pend">вне 14 кластеров</span>' : ''}
      </div>
      \${p.meaningRu ? \`<p style="margin:5px 0;font-size:12.5px"><b>Имя:</b> \${escHtml(p.meaningRu)}</p>\` : ''}
      \${p.significance ? \`<p style="margin:5px 0;font-size:12px;color:var(--soft)">\${escHtml(p.significance)}</p>\` : ''}
      \${pars.length ? \`<ul class="rel-list"><b>Родители (\${pars.length}):</b> \${pars.map(x => \`<li><button data-pick="\${escHtml(x.person.id)}">\${escHtml(x.person.name.ru)}</button> \${renderRelEvidenceBadge(x.rel)}</li>\`).join('')}</ul>\` : ''}
      \${sps.length ? \`<ul class="rel-list"><b>Супруги (\${sps.length}):</b> \${sps.map(x => \`<li><button data-pick="\${escHtml(x.person.id)}">\${escHtml(x.person.name.ru)}</button> \${renderRelEvidenceBadge(x.rel)}</li>\`).join('')}</ul>\` : ''}
      \${chld.length ? \`<ul class="rel-list"><b>Дети (\${chld.length}, все):</b> \${chld.map(x => \`<li><button data-pick="\${escHtml(x.person.id)}">\${escHtml(x.person.name.ru)}</button> \${renderRelEvidenceBadge(x.rel)}</li>\`).join('')}</ul>\` : ''}
      \${TRIBE_MAP[p.id] ? \`<a class="tab active" style="display:block;text-align:center;text-decoration:none;margin-top:8px" href="./cartography-atlas.html#route=shvatim&tribe=\${TRIBE_MAP[p.id]}">Удел колена на карте (Shvatim) →</a>\` : ''}
      <button class="tab" style="margin-top:8px;width:100%" id="open-dual-btn" type="button">Открыть L2 Двойное дерево →</button>
    \`;
    dossierEl.querySelectorAll('[data-pick]').forEach(btn => btn.addEventListener('click', () => selectPerson(btn.dataset.pick, curView === 'dualtree')));
    const db = document.getElementById('open-dual-btn');
    if (db) db.addEventListener('click', () => switchView('dualtree'));
    if (switchToDual) {
      if (curView !== 'dualtree') switchView('dualtree');
      else render();
    }
  }

  function render() {
    const tokens = RenderCore.getSceneThemeTokens(themeMode);
    const scene = RenderCore.buildGenealogyScene(
      DATA,
      { view: curView, focusPersonId, expandedFans: openFans, fanLimits, mode: themeMode },
      tokens,
    );
    baseVb = scene.viewBox.slice();
    defsGroup.innerHTML = RenderCore.renderSceneDefs(tokens);
    root.innerHTML = RenderCore.renderSceneBodyMarkup(scene, tokens);
    miniSvg.setAttribute('viewBox', baseVb.join(' '));
    miniContent.innerHTML = RenderCore.buildMinimapContent(scene, tokens);

    vb = baseVb.slice();
    applyVb();
    updateMarksCounter();

    root.querySelectorAll('.node-hit').forEach(el => {
      const act = () => {
        const action = el.dataset.action;
        const cid = el.dataset.clusterId;
        const pid = el.dataset.personId;
        const jump = el.dataset.jumpView;
        if (action === 'toggle-fan' && cid) {
          if (openFans.has(cid)) openFans.delete(cid);
          else openFans.add(cid);
          render();
          return;
        }
        if (action === 'fan-more' && cid) {
          const cur = fanLimits[cid] || 10;
          fanLimits[cid] = cur === 10 ? 30 : 999;
          render();
          return;
        }
        if (action === 'jump-view' && jump && jump !== curView) {
          if (pid) selectPerson(pid, false);
          switchView(jump);
          return;
        }
        if (pid) selectPerson(pid, curView === 'dualtree');
      };
      el.addEventListener('click', act);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    });
  }

  window.__vtProbe = { supported: typeof document.startViewTransition === 'function', calls: 0, readyOk: 0, skippedOrErr: 0, svgComputedNames: [] };

  function switchView(v) {
    const apply = () => {
      curView = v;
      document.querySelectorAll('.tab').forEach(t => {
        const on = t.dataset.view === v;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      render();
      window.__vtProbe.svgComputedNames = [...root.querySelectorAll('[style*="view-transition-name"]')].map(el => ({
        pid: el.dataset.personId || '',
        computed: getComputedStyle(el).viewTransitionName,
      }));
    };
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && typeof document.startViewTransition === 'function') {
      window.__vtProbe.calls++;
      try {
        const vt = document.startViewTransition(apply);
        vt.ready.then(() => { window.__vtProbe.readyOk++; }).catch(() => { window.__vtProbe.skippedOrErr++; });
        return vt;
      } catch (_) {
        window.__vtProbe.skippedOrErr++;
      }
    }
    apply();
  }

  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => switchView(t.dataset.view)));
  document.querySelectorAll('.era-btn').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.era-btn').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    if (b.dataset.focus) selectPerson(b.dataset.focus, false);
    switchView(b.dataset.viewJump || 'l0');
  }));

  document.getElementById('theme-btn').addEventListener('click', () => {
    themeMode = themeMode === 'light' ? 'dark' : 'light';
    document.body.classList.toggle('theme-dark', themeMode === 'dark');
    render();
  });
  document.getElementById('reset-btn').addEventListener('click', () => { vb = baseVb.slice(); applyVb(); });
  document.getElementById('zoom-in').addEventListener('click', () => zoomBy(0.8));
  document.getElementById('zoom-out').addEventListener('click', () => zoomBy(1.25));

  function zoomBy(factor, mx, my) {
    const cx = mx ?? (vb[0] + vb[2] / 2), cy = my ?? (vb[1] + vb[3] / 2);
    const nw = Math.max(baseVb[2] * 0.22, Math.min(baseVb[2] * 1.4, vb[2] * factor));
    const nh = nw * (vb[3] / vb[2]);
    vb = [cx - (cx - vb[0]) * (nw / vb[2]), cy - (cy - vb[1]) * (nh / vb[3]), nw, nh];
    applyVb();
  }

  svg.addEventListener('wheel', e => {
    e.preventDefault();
    const r = svg.getBoundingClientRect();
    const mx = vb[0] + ((e.clientX - r.left) / r.width) * vb[2];
    const my = vb[1] + ((e.clientY - r.top) / r.height) * vb[3];
    zoomBy(e.deltaY > 0 ? 1.12 : 1 / 1.12, mx, my);
  }, { passive: false });

  let drag = null;
  svg.addEventListener('pointerdown', e => {
    if (e.target.closest('.node-hit')) return;
    drag = { x: e.clientX, y: e.clientY, vb: vb.slice() };
    svg.classList.add('grabbing');
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    const r = svg.getBoundingClientRect();
    vb[0] = drag.vb[0] - ((e.clientX - drag.x) / r.width) * drag.vb[2];
    vb[1] = drag.vb[1] - ((e.clientY - drag.y) / r.height) * drag.vb[3];
    applyVb();
  });
  window.addEventListener('pointerup', () => { drag = null; svg.classList.remove('grabbing'); });

  function renderSearch(q) {
    const needle = q.trim().toLowerCase();
    let pool = outsideOnly ? DATA.outsideClusterIds.map(id => DATA.personById.get(id)).filter(Boolean) : DATA.persons;
    const hits = needle
      ? pool.filter(p => p.name.ru.toLowerCase().includes(needle) || p.id.toLowerCase().includes(needle)).slice(0, 18)
      : outsideOnly
        ? pool
        : ['adam','abraham','jacob','david','jesus'].map(id => DATA.personById.get(id)).filter(Boolean);
    searchRes.innerHTML = hits.map(p => \`<button class="sr-item" type="button" data-sr="\${escHtml(p.id)}">\${escHtml(p.name.ru)}<small>\${escHtml(p.ref || p.id)}</small></button>\`).join('');
    searchRes.querySelectorAll('[data-sr]').forEach(btn => btn.addEventListener('click', () => selectPerson(btn.dataset.sr, true)));
  }
  searchInput.addEventListener('input', e => renderSearch(e.target.value));
  outsideBtn.addEventListener('click', () => {
    outsideOnly = !outsideOnly;
    outsideBtn.classList.toggle('active', outsideOnly);
    renderSearch(searchInput.value);
  });

  const hashMatch = (window.location.hash || '').match(/view=(l0|tribes|family|gospels|dualtree)/);
  if (hashMatch) curView = hashMatch[1];
  document.querySelectorAll('.tab').forEach(t => {
    const on = t.dataset.view === curView;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  render();
  renderSearch('');
  selectPerson(curView === 'tribes' ? 'jacob' : 'david', false);
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(HERE, 'genealogy-atlas.html'), genealogyHtml);

// ── 5. Write cartography-atlas.html ───────────────────────────────────────────
const cartoHtml = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Библейский картографический атлас — Sheet + MapEngine + SA PFLP Prototype</title>
<style>
  :root{
    --bg:#efe4c6;--panel:#fbf5e6;--card:#fffaf0;--ink:#231b12;--soft:#5e4c36;--gold:#9c7524;--border:rgba(130,98,38,.28);
    --sea:#8fb7cb;--land:#ecdcb4;
  }
  body.theme-dark{
    --bg:#070a10;--panel:#101622;--card:#151d2d;--ink:#f4eedd;--soft:#c4b79c;--gold:#e8c879;--border:rgba(232,200,121,.25);
    --sea:#0e2136;--land:#17202e;
  }
  *{box-sizing:border-box}
  html,body{margin:0;height:100%;background:var(--bg);color:var(--ink);font:14px/1.45 Georgia,"Times New Roman",serif}
  .layout{display:grid;grid-template-rows:auto minmax(0,1fr) auto;height:100vh;overflow:hidden}
  .topbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 16px;background:var(--panel);border-bottom:1px solid var(--border);z-index:10}
  .brand{display:flex;align-items:center;gap:10px}
  .brand a{color:var(--gold);text-decoration:none;font:700 12px/1 system-ui,sans-serif;padding:6px 10px;border:1px solid var(--border);border-radius:8px}
  .brand h1{margin:0;font-size:17px}
  .controls{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  .btn{min-height:36px;padding:6px 11px;border-radius:9px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer;font:600 12px/1.2 system-ui,-apple-system,sans-serif}
  .btn.active{background:var(--gold);color:#fffaf0;border-color:var(--gold)}
  body.theme-dark .btn.active{color:#15110a}
  .stage-wrap{position:relative;overflow:hidden;background:var(--sea)}
  svg#map-svg{width:100%;height:100%;display:block;cursor:grab;touch-action:none;user-select:none}
  svg#map-svg.grabbing{cursor:grabbing}
  .lbl-text{font:700 13px/1 Georgia,"Times New Roman",serif;fill:#2b1f10;paint-order:stroke;stroke:#f8efd8;stroke-width:3.5px;stroke-linejoin:round;pointer-events:none}
  body.theme-dark .lbl-text{fill:#f4eedd;stroke:#07101a}
  .leader-line{stroke:#8b6c2c;stroke-width:1.1;stroke-dasharray:2 2;pointer-events:none}
  .corridor-path{fill-opacity:.22;stroke-width:2.4;stroke-dasharray:8 5;cursor:pointer;vector-effect:non-scaling-stroke}
  .corridor-path:hover{fill-opacity:.38}
  .tribe-region{outline:none}
  .tribe-region:focus-visible path{stroke:#5b2b10;stroke-width:2.4}
  .tribe-region:hover path{fill-opacity:.52}
  .hud-stats{position:absolute;left:12px;top:12px;background:var(--panel);border:1px solid var(--border);border-radius:10px;padding:8px 12px;font:600 12px/1.35 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.12);max-width:340px}
  .dossier-drawer{position:absolute;right:12px;top:12px;bottom:12px;width:min(340px,calc(100% - 24px));background:var(--panel);border:1px solid var(--border);border-radius:14px;padding:14px;overflow-y:auto;box-shadow:0 12px 32px rgba(0,0,0,.22);display:none;z-index:8}
  .dossier-drawer.open{display:block}
  .dossier-drawer h2{margin:0 0 4px;font-size:20px}
  .dossier-close{float:right;min-width:32px;min-height:32px;border-radius:8px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer;font:700 16px/1 system-ui,sans-serif}
  .stage-ribbon{display:flex;gap:8px;overflow-x:auto;padding:8px 14px;background:var(--panel);border-top:1px solid var(--border)}
  .stage-chip{flex:none;min-height:38px;padding:6px 11px;border-radius:9px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer;font:600 12px/1.2 system-ui,sans-serif;text-align:left}
  .stage-chip.active{border-color:var(--gold);background:rgba(156,117,36,.15)}
  body.no-paper-fx .paper-fx{display:none}
  body.no-paper-fx svg [filter]{filter:none !important}
  @media print{.topbar,.hud-stats,.stage-ribbon,.dossier-drawer{display:none !important}.layout{display:block;height:auto}svg#map-svg{width:1900px;height:1430px}}
  @media (max-width:640px){
    .topbar{padding:8px 10px;gap:6px}
    .brand h1{font-size:15px}
    .btn{min-height:30px;padding:4px 8px;font-size:11px}
    .hud-stats{left:8px;top:8px;padding:6px 9px;font-size:11px;max-width:calc(100% - 16px)}
  }
</style>
</head>
<body>
<div class="layout">
  <header class="topbar">
    <div class="brand">
      <a href="./index.html">← Лаб</a>
      <h1 id="map-title">Путь Авраама</h1>
    </div>
    <div class="controls">
      <button class="btn active" data-route="avraam" type="button">Авраам LEGACY (SA PFLP)</button>
      ${w13Route ? '<button class="btn" data-route="avraamW13" type="button">Авраам W13 (ASTRO · 22 места)</button>' : ''}
      <button class="btn" data-route="ishod" type="button">Исход (коридоры Пи-Гахирофа)</button>
      <button class="btn" data-route="shvatim" type="button">Уделы колен (13)</button>
      <button class="btn" id="pflp-btn" type="button" aria-pressed="true">PFLP: SA Rank-Preserving (${saResult.labels.length})</button>
      <button class="btn" id="fx-btn" type="button" aria-pressed="true">Paper-FX: ВКЛ</button>
      <button class="btn" id="theme-btn" type="button">Ночь / Паргамент</button>
      <button class="btn" id="home-btn" type="button">⌂ Обзор</button>
    </div>
  </header>

  <main class="stage-wrap">
    <svg id="map-svg" viewBox="0 0 1900 1430" role="img" aria-label="Интерактивная карта Библейского атласа">
      <defs>
        <linearGradient id="landG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f2e4c2"/><stop offset="100%" stop-color="#e3cd9d"/>
        </linearGradient>
        <radialGradient id="desertG" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#e6cc93" stop-opacity=".55"/><stop offset="100%" stop-color="#e6cc93" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="fertileG" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#b9ca8e" stop-opacity=".42"/><stop offset="100%" stop-color="#b9ca8e" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="mtG" x1="0" y1="0" x2=".3" y2="1">
          <stop offset="0%" stop-color="#cbb486"/><stop offset="100%" stop-color="#8c7248"/>
        </linearGradient>
        <linearGradient id="mtLitG" x1="0" y1="0" x2=".25" y2="1">
          <stop offset="0%" stop-color="#e7dab6"/><stop offset="100%" stop-color="#c8b083"/>
        </linearGradient>
        <linearGradient id="seaG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#96bed1"/><stop offset="100%" stop-color="#7fa8be"/>
        </linearGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="8"/></filter>
        <filter id="paperTex" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" result="n"/>
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 .45 0 0 0 0 .36 0 0 0 0 .2 0 0 0 .06 0"/>
        </filter>
        <symbol id="peak" viewBox="0 0 20 16" overflow="visible">
          <path d="M1,15 L5.5,7 L8,2 L10,6 L11.5,4.6 L13.5,5.4 L16,9 L19,15 Z" fill="url(#mtLitG)" stroke="#6f5b38" stroke-width=".6" vector-effect="non-scaling-stroke"/>
        </symbol>
        <symbol id="peak-snow" viewBox="0 0 20 16" overflow="visible">
          <path d="M1,15 L5.5,7 L8,2 L10,6 L11.5,4.6 L13.5,5.4 L16,9 L19,15 Z" fill="url(#mtLitG)" stroke="#6f5b38" stroke-width=".6" vector-effect="non-scaling-stroke"/>
          <path d="M5.7,5 L8,2 L10.4,5 Z" fill="#f7fafc"/>
        </symbol>
        <symbol id="hill" viewBox="0 0 18 10" overflow="visible">
          <path d="M1,9.2 Q3.5,4.2 7.5,4 Q12,3.9 14,4.6 Q16.2,5.6 17,9.2 Z" fill="url(#mtLitG)" stroke="#6f5b38" stroke-width=".55" vector-effect="non-scaling-stroke"/>
        </symbol>
      </defs>
      <g id="base-geo-layer">${baseGeoInner}</g>
      <rect class="paper-fx" x="0" y="0" width="1900" height="1430" filter="url(#paperTex)" pointer-events="none"/>
      <g id="regions-layer"></g>
      <g id="route-layer"></g>
      <g id="corridor-layer"></g>
      <g id="labels-layer"></g>
      <g id="markers-layer"></g>
      <!-- Compass Rose -->
      <g transform="translate(1780,120)" opacity=".75" pointer-events="none">
        <circle r="34" fill="none" stroke="var(--gold)" stroke-width="1.2"/>
        <path d="M0,-32 L6,-6 L32,0 L6,6 L0,32 L-6,6 L-32,0 L-6,-6 Z" fill="var(--gold)" fill-opacity=".35" stroke="var(--gold)" stroke-width="1"/>
        <text x="0" y="-38" text-anchor="middle" font-size="13" font-weight="bold" fill="var(--gold)">С</text>
      </g>
    </svg>

    <div class="hud-stats" id="hud-stats" aria-live="polite"></div>

    <aside class="dossier-drawer" id="dossier-drawer" aria-label="Досье места">
      <button class="dossier-close" id="dossier-close" type="button" aria-label="Закрыть">×</button>
      <div id="dossier-body"></div>
    </aside>
  </main>

  <footer class="stage-ribbon" id="stage-ribbon" aria-label="Этапы маршрута"></footer>
</div>

<script>
const CARTO = ${JSON.stringify(CARTO_PAYLOAD)};
(function(){
  const svg = document.getElementById('map-svg');
  const regionsLayer = document.getElementById('regions-layer');
  const routeLayer = document.getElementById('route-layer');
  const corridorLayer = document.getElementById('corridor-layer');
  const labelsLayer = document.getElementById('labels-layer');
  const markersLayer = document.getElementById('markers-layer');
  const hudStats = document.getElementById('hud-stats');
  const ribbon = document.getElementById('stage-ribbon');
  const drawer = document.getElementById('dossier-drawer');
  const dossierBody = document.getElementById('dossier-body');

  let activeRouteKey = 'avraam';
  let useSa = true;
  let paperFx = true;
  let vb = [0, 0, 1900, 1430];

  const escHtml = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  function applyVb() {
    svg.setAttribute('viewBox', vb.map(n => n.toFixed(1)).join(' '));
  }

  function openDossier(place, corridor) {
    if (!place) return;
    const cNote = corridor ? \`<div style="margin:8px 0;padding:8px 10px;border-radius:9px;border:1px solid var(--gold);background:rgba(156,117,36,.1);font:600 12.5px/1.35 system-ui,sans-serif"><b>Коридор:</b> \${escHtml(corridor.label)}<br><span style="color:var(--soft)">Статус: \${escHtml(corridor.status)} · Уверенность: \${escHtml(corridor.confidence)}</span></div>\` : '';
    const crossLink = activeRouteKey === 'shvatim' ? \`<a class="btn" style="display:inline-flex;align-items:center;margin-top:10px;text-decoration:none;background:var(--gold);color:#fffaf0" href="./genealogy-atlas.html#view=tribes">Открыть колено в Атласе родословий (REF06) →</a>\` : '';
    dossierBody.innerHTML = \`
      <h2>\${escHtml(place.name)}</h2>
      \${place.he ? \`<div style="color:var(--gold);font-size:17px" dir="rtl" lang="he">\${escHtml(place.he)}</div>\` : ''}
      \${place.kick ? \`<p style="margin:6px 0;font:600 12px/1.3 system-ui,sans-serif;color:var(--gold)">\${escHtml(place.kick)}</p>\` : ''}
      \${cNote}
      \${place.ep1 ? \`<p style="margin:6px 0;font-size:12.5px;color:var(--soft)"><b>Стих:</b> \${escHtml(place.ep1)}</p>\` : ''}
      \${place.story ? \`<div style="margin:10px 0;font-size:13.5px">\${place.story}</div>\` : ''}
      \${place.arch ? \`<div style="margin:10px 0;font-size:13px;color:var(--soft)"><b>Археология:</b> \${place.arch}</div>\` : ''}
      \${crossLink}
    \`;
    drawer.classList.add('open');
  }
  document.getElementById('dossier-close').addEventListener('click', () => drawer.classList.remove('open'));

  function render() {
    const route = CARTO.routes[activeRouteKey];
    document.getElementById('map-title').textContent = route.title;

    // 0. Territorial regions (Shvatim 13 polygons)
    const TRIBE_PALETTE = ['#7f9c6d','#c2934b','#6894a6','#a7758a','#8ea05f','#b67d57','#6c8ea8','#9d8651','#7a9d82','#be8c63','#8278a4','#6f9b91','#a56e62'];
    regionsLayer.innerHTML = '';
    if (activeRouteKey === 'shvatim' && route.regions) {
      regionsLayer.innerHTML = route.regions.map((reg, idx) => {
        const col = TRIBE_PALETTE[idx % TRIBE_PALETTE.length];
        const sideSuffix = reg.id.endsWith('_w') ? ' (З)' : reg.id.endsWith('_e') ? ' (В)' : '';
        return \`<g class="tribe-region" data-region-id="\${escHtml(reg.id)}" style="cursor:pointer" tabindex="0" role="button" aria-label="\${escHtml(reg.name + sideSuffix)}">
          <path d="\${escHtml(reg.d)}" fill="\${col}" fill-opacity=".34" stroke="\${col}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
          <text x="\${reg.labelPos[0]}" y="\${reg.labelPos[1]}" text-anchor="middle" class="lbl-text" style="font-size:5.8px">\${reg.badge}. \${escHtml(reg.name + sideSuffix)}</text>
        </g>\`;
      }).join('');
      regionsLayer.querySelectorAll('.tribe-region').forEach(el => {
        const rid = el.dataset.regionId.replace(/_[ew]$/, '');
        const act = () => openDossier(route.places.find(p => p.id === rid || p.id === el.dataset.regionId) || { name: el.getAttribute('aria-label'), kick: 'Удел колена · Нав 13–21' });
        el.addEventListener('click', act);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
      });
    }

    // 1. Routes (stages[].paths)
    routeLayer.innerHTML = route.stages.flatMap(s => (s.paths || []).map(pp => {
      if (!pp.d) return '';
      const col = pp.c === 'cand' ? '#587c96' : '#9b4322';
      return \`<path d="\${escHtml(pp.d)}" fill="none" stroke="\${col}" stroke-width="3.2" stroke-dasharray="10 6" stroke-linecap="round" opacity=".86"/>\`;
    })).join('');

    // 2. Non-point Pihahiroth corridors (Ishod only) with non-overlapping clickable pills
    corridorLayer.innerHTML = '';
    if (activeRouteKey === 'ishod' && route.corridors) {
      const shapes = route.corridors.map(c => \`
        <path class="corridor-path" data-corridor-shape="\${escHtml(c.featureId)}" d="\${escHtml(c.d)}" fill="\${escHtml(c.fill)}" stroke="\${escHtml(c.stroke)}"/>
      \`).join('');
      const pills = route.corridors.map((c, idx) => {
        const lx = c.labelPos[0], ly = c.labelPos[1] + (idx === 0 ? -18 : idx === 1 ? -4 : 14);
        const w = Math.max(76, c.shortLabel.length * 7.5 + 16);
        return \`<g class="corridor-pill" data-corridor="\${escHtml(c.featureId)}" transform="translate(\${lx},\${ly})" style="cursor:pointer" tabindex="0" role="button" aria-label="\${escHtml(c.label)}">
          <rect x="\${-w/2}" y="-11" width="\${w}" height="20" rx="10" fill="var(--panel)" stroke="\${escHtml(c.stroke)}" stroke-width="1.6"/>
          <text x="0" y="3" text-anchor="middle" font-size="10.5" font-weight="bold" fill="var(--ink)" style="font-family:system-ui,sans-serif">\${escHtml(c.shortLabel)}</text>
        </g>\`;
      }).join('');
      corridorLayer.innerHTML = shapes + pills;
      corridorLayer.querySelectorAll('[data-corridor]').forEach(el => {
        const act = () => {
          const cor = route.corridors.find(x => x.featureId === el.dataset.corridor);
          openDossier(route.places.find(p => p.id === 'pihahiroth'), cor);
        };
        el.addEventListener('click', act);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
      });
    }

    // 3. PFLP labels (hidden on Shvatim territorial view so region labels remain crisp)
    const activeLabels = activeRouteKey === 'shvatim' ? [] : (useSa ? CARTO.saLabels : CARTO.greedyLabels);
    const hiddenLabels = useSa ? CARTO.saHidden : CARTO.greedyHidden;
    labelsLayer.innerHTML = activeLabels.map(l => {
      const ldr = l.leader ? \`<line class="leader-line" x1="\${l.leader.fromX}" y1="\${l.leader.fromY}" x2="\${l.leader.toX}" y2="\${l.leader.toY}"/>\` : '';
      return \`\${ldr}<text class="lbl-text" data-label-id="\${escHtml(l.id)}" x="\${l.x.toFixed(1)}" y="\${l.y.toFixed(1)}" style="font-size:\${(l.font * 0.72).toFixed(1)}px">\${escHtml(l.text)}</text>\`;
    }).join('');

    // 4. Route markers (STRICT finite-point guard: non-point Pihahiroth never gets a point!)
    markersLayer.innerHTML = (activeRouteKey === 'shvatim' ? [] : route.places).filter(p => Number.isFinite(p.x) && Number.isFinite(p.y)).map(p => {
      const isCtx = p.role === 'context';
      const strokeCol = isCtx ? '#2a6f7f' : '#8b421f';
      return \`
      <g class="place-marker" data-place-id="\${escHtml(p.id)}" data-role="\${escHtml(p.role || 'route')}" transform="translate(\${p.x},\${p.y})" style="cursor:pointer" tabindex="0" role="button" aria-label="\${escHtml(p.name)}">
        <circle r="\${isCtx ? 6.5 : 7.5}" fill="#fffaf0" stroke="\${strokeCol}" stroke-width="2.4"/>
        <circle r="2.8" fill="\${strokeCol}"/>
      </g>\`;
    }).join('');
    markersLayer.querySelectorAll('.place-marker').forEach(el => {
      const act = () => openDossier(route.places.find(p => p.id === el.dataset.placeId));
      el.addEventListener('click', act);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    });

    // 5. Ribbon
    ribbon.innerHTML = route.stages.map((s, idx) => \`
      <button class="stage-chip" type="button" data-stage-idx="\${idx}">
        <div><b>\${s.n}.</b> \${escHtml(s.title)}</div>
        <small style="color:var(--soft)">\${escHtml([s.age, s.km, s.geometryPending ? 'geometryPending' : ''].filter(Boolean).join(' · '))}</small>
      </button>
    \`).join('');
    ribbon.querySelectorAll('.stage-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        ribbon.querySelectorAll('.stage-chip').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        const stIdx = Number(btn.dataset.stageIdx);
        if (activeRouteKey === 'shvatim') {
          const zBoxes = [[520,620,230,175],[500,765,240,170],[595,660,210,220]];
          vb = zBoxes[stIdx] || [430, 595, 420, 325];
          applyVb();
          return;
        }
        const st = route.stages[stIdx];
        const dStr = st?.paths?.[0]?.d;
        const m = dStr?.match(/M\\s*([\\d.]+)[,\\s]+([\\d.]+)/);
        if (m) {
          const cx = Number(m[1]), cy = Number(m[2]);
          vb = [cx - 450, cy - 340, 900, 680];
          applyVb();
        }
      });
    });

    const csSummary = (CARTO.meta?.coordinateSpaces || []).map(cs => \`\${cs.id}: \${cs.scaleKmPerUnit ?? 'null'} (\${cs.calibrationStatus})\`).join(' · ');
    hudStats.innerHTML = activeRouteKey === 'shvatim'
      ? \`<div><b>Уделы колен (REF06 ↔ Shvatim):</b> 13 территориальных полигонов (Манассия З/В) · Нажмите на удел для досье</div>\`
      : activeRouteKey === 'avraamW13'
        ? \`<div><b>ASTRO W13 (\${escHtml(CARTO.meta?.w13Edition || 'W13')}):</b> \${route.places.length} мест (19 route + 3 context) · \${route.stats?.photos || 38} фото · 5 сюжетов · 8 стилей A–H · <code>geometryPending</code></div>
           <div style="color:var(--soft);margin-top:3px">MapEngine \${escHtml(CARTO.meta?.mapEngineVersion || 'v0.61.0')} · <code>ane-core-study</code>: uncalibrated · Рельеф: Mapzen/USGS/NOAA WebP</div>\`
        : \`<div><b>PFLP (\${useSa ? 'SA Rank-Preserving' : 'Greedy'}):</b> \${activeLabels.length} подписей на карте · <b>\${hiddenLabels.length}</b> скрыто (corridor: 48→54; raw PFLP: 49→55)</div>
           <div style="color:var(--soft);margin-top:3px">MapEngine \${escHtml(CARTO.meta?.mapEngineVersion || 'v0.61.0')} · \${escHtml(csSummary || 'levant: 0.92')}</div>
           \${activeRouteKey === 'ishod' ? \`<div style="color:var(--gold);margin-top:3px">Пи-Гахироф: 3 коридора неопределённости (0 точечных пинов · breakAfter: \${escHtml(CARTO.meta?.ishodBreakAfter || 'etham')})</div>\` : ''}\`;
  }

  document.querySelectorAll('[data-route]').forEach(btn => btn.addEventListener('click', () => {
    activeRouteKey = btn.dataset.route;
    document.querySelectorAll('[data-route]').forEach(b => b.classList.toggle('active', b === btn));
    vb = activeRouteKey === 'ishod' ? [120, 620, 960, 720] : activeRouteKey === 'shvatim' ? [430, 595, 420, 325] : [0, 0, 1900, 1430];
    applyVb();
    drawer.classList.remove('open');
    render();
  }));

  const pflpBtn = document.getElementById('pflp-btn');
  pflpBtn.addEventListener('click', () => {
    useSa = !useSa;
    pflpBtn.textContent = useSa ? \`PFLP: SA Rank-Preserving (\${CARTO.saLabels.length})\` : \`PFLP: Greedy Baseline (\${CARTO.greedyLabels.length})\`;
    pflpBtn.setAttribute('aria-pressed', String(useSa));
    render();
  });

  const fxBtn = document.getElementById('fx-btn');
  fxBtn.addEventListener('click', () => {
    paperFx = !paperFx;
    document.body.classList.toggle('no-paper-fx', !paperFx);
    fxBtn.textContent = paperFx ? 'Paper-FX: ВКЛ' : 'Paper-FX: ВЫКЛ (Vector PDF)';
    fxBtn.setAttribute('aria-pressed', String(paperFx));
  });

  document.getElementById('theme-btn').addEventListener('click', () => document.body.classList.toggle('theme-dark'));
  document.getElementById('home-btn').addEventListener('click', () => { vb = [0, 0, 1900, 1430]; applyVb(); });

  svg.addEventListener('wheel', e => {
    e.preventDefault();
    const f = e.deltaY > 0 ? 1.12 : 1 / 1.12;
    const r = svg.getBoundingClientRect();
    const mx = vb[0] + ((e.clientX - r.left) / r.width) * vb[2];
    const my = vb[1] + ((e.clientY - r.top) / r.height) * vb[3];
    const nw = Math.max(240, Math.min(2200, vb[2] * f));
    const nh = nw * (1430 / 1900);
    vb = [mx - (mx - vb[0]) * (nw / vb[2]), my - (my - vb[1]) * (nh / vb[3]), nw, nh];
    applyVb();
  }, { passive: false });

  let drag = null;
  svg.addEventListener('pointerdown', e => {
    if (e.target.closest('.place-marker,[data-corridor]')) return;
    drag = { x: e.clientX, y: e.clientY, vb: vb.slice() };
    svg.classList.add('grabbing');
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    const r = svg.getBoundingClientRect();
    vb[0] = drag.vb[0] - ((e.clientX - drag.x) / r.width) * drag.vb[2];
    vb[1] = drag.vb[1] - ((e.clientY - drag.y) / r.height) * drag.vb[3];
    applyVb();
  });
  window.addEventListener('pointerup', () => { drag = null; svg.classList.remove('grabbing'); });

  // Deep-link hash support: #route=shvatim&tribe=judah
  const hashParams = new URLSearchParams((location.hash || '').replace(/^#/, ''));
  const initRoute = hashParams.get('route');
  const initTribe = hashParams.get('tribe');
  if (initRoute && CARTO.routes[initRoute]) {
    activeRouteKey = initRoute;
    document.querySelectorAll('[data-route]').forEach(b => b.classList.toggle('active', b.dataset.route === activeRouteKey));
    vb = activeRouteKey === 'ishod' ? [120, 620, 960, 720] : activeRouteKey === 'shvatim' ? [430, 595, 420, 325] : [0, 0, 1900, 1430];
  }

  render();
  applyVb();
  if (initRoute === 'shvatim' && initTribe && CARTO.routes.shvatim) {
    const rid = initTribe.replace(/_[ew]$/, '');
    const tp = CARTO.routes.shvatim.places.find(p => p.id === rid || p.id === initTribe);
    if (tp) openDossier(tp);
  }
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(HERE, 'cartography-atlas.html'), cartoHtml);

console.log(JSON.stringify({
  ok: true,
  outDir: HERE,
  files: {
    'index.html': fs.statSync(path.join(HERE, 'index.html')).size,
    'genealogy-atlas.html': fs.statSync(path.join(HERE, 'genealogy-atlas.html')).size,
    'cartography-atlas.html': fs.statSync(path.join(HERE, 'cartography-atlas.html')).size,
  },
  pflpComparison: {
    rawBaseline: {
      greedyPlaced: greedyPayload.report.placed,
      greedyHidden: greedyPayload.report.hiddenAtStatic.length,
      saPlaced: saResult.labels.length + 1,
      saHidden: saResult.hidden.length,
    },
    corridorFilteredLab: {
      greedyPlaced: greedyPayload.labels.filter(l => l.id !== 'pihahiroth').length,
      greedyHidden: greedyPayload.report.hiddenAtStatic.length,
      saPlaced: saResult.labels.length,
      saHidden: saResult.hidden.length,
    },
  },
}, null, 2));
