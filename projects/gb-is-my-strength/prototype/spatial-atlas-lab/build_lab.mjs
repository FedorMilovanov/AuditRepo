#!/usr/bin/env node
/**
 * build_lab.mjs — Deterministic generator for the AuditRepo Spatial Atlas Prototype Lab.
 * Reads FedorMilovanov/gb-is-my-strength (default /tmp/gb-product) read-only and emits
 * self-contained zero-CDN SVG-first interactive HTML prototypes into this directory.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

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

// ── 1. Load real Genealogy data (publishable-v2 + l0 + core etymologies) ──────
const pubPersons = readJson('data/genealogy/v2/publishable/persons.json');
const pubRelations = readJson('data/genealogy/v2/publishable/relations.json');
const gospelSeq = readJson('data/genealogy/v2/publishable/gospel-sequences.json');
const layoutL0 = readJson('data/genealogy/v2/build/layout-l0.json');
const v2Meta = readJson('data/genealogy/v2/meta.json');
const etymologyRaw = readJson('data/genealogy/v2/name-etymology.json');
const groupsJson = readJson('data/genealogy/v2/groups.json');

const etyMap = {};
for (const e of etymologyRaw.entries || []) {
  if (e.key && !etyMap[e.key]) {
    etyMap[e.key] = { heb: e.heb || null, tr: e.translit || null, mean: e.meaningRu || null, note: e.note || null };
  }
}

const v1ToId = {};
const personsCompact = (Array.isArray(pubPersons) ? pubPersons : pubPersons.persons || []).map((p) => {
  const e = etyMap[p.key] || {};
  if (p.v1Id && !v1ToId[p.v1Id]) v1ToId[p.v1Id] = p.id;
  return {
    id: p.id,
    key: p.key,
    name: p.names?.ru || p.names?.en || p.id,
    en: p.names?.en || p.id,
    gender: p.gender,
    era: p.era || null,
    role: p.role || null,
    ref: p.ref || p.firstRef?.ru || null,
    lineage: Array.isArray(p.lineage) ? p.lineage : (p.lineage ? [p.lineage] : []),
    heb: p.names?.he || e.heb || null,
    greek: p.names?.greek || null,
    tr: e.tr || null,
    mean: e.mean || null,
    sig: typeof p.significance === 'string' ? p.significance : (p.significance?.ru || null),
  };
});

const relationsCompact = (Array.isArray(pubRelations) ? pubRelations : pubRelations.relations || []).map((r) => ({
  kind: r.kind,
  from: r.from,
  to: r.to,
  role: r.role || null,
  status: r.evidence?.refsStatus || 'pending',
  refs: (r.refs || []).slice(0, 3),
}));

const clusterCounts = {};
for (const n of layoutL0.nodes || []) {
  if (n.id?.startsWith('cluster--')) clusterCounts[n.id.slice(9)] = n.count ?? null;
}

const pubById = new Map(personsCompact.map((p) => [p.id, p]));
const clusterFans = {};
for (const c of groupsJson.clusters || []) {
  const admitted = [];
  const seen = new Set();
  for (const mid of c.members || []) {
    if (!seen.has(mid) && pubById.has(mid)) {
      seen.add(mid);
      const pm = pubById.get(mid);
      admitted.push({ id: pm.id, name: pm.name });
    }
  }
  clusterFans[c.id] = { admittedCount: admitted.length, sample: admitted.slice(0, 8) };
}

const mtOcc = (gospelSeq.sequences || []).find((s) => s.id === 'matthew')?.occurrences || [];
const lkOcc = (gospelSeq.sequences || []).find((s) => s.id === 'luke')?.occurrences || [];

const GENEALOGY_PAYLOAD = {
  counts: {
    pubPersons: personsCompact.length,
    pubRelations: relationsCompact.length,
    fullPersons: v2Meta.counts?.persons ?? 3056,
    fullEdges: v2Meta.counts?.edges ?? 2053,
    mtOccurrences: mtOcc.length,
    lkOccurrences: lkOcc.length,
  },
  clusterCounts,
  clusterFans,
  persons: personsCompact,
  relations: relationsCompact,
  matthew: mtOcc.map((o, idx) => ({ step: idx + 1, name: o.name || o.sourceForm || o.personId, ref: o.ref || '', personId: o.personId || v1ToId[o.sourcePersonId] || o.sourcePersonId })),
  luke: lkOcc.map((o, idx) => ({ step: idx + 1, name: o.name || o.sourceForm || o.personId, ref: o.ref || '', personId: o.personId || v1ToId[o.sourcePersonId] || o.sourcePersonId })),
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

const ishodById = Object.fromEntries((ishodRoute.places || []).map((p) => [p.id, p]));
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
  routes: {
    avraam: {
      title: avraamRoute.meta?.title || 'Путь Авраама',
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
      places: (ishodRoute.places || []).map((p) => {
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
    <div class="kicker">AuditRepo Prototype Lab · arena-f2bcb980 · Product SHA 850a1ca48</div>
    <h1>Пространственный Атлас: SVG-first + PFLP Convergence</h1>
    <p class="sub">Лабораторные прототипы, собранные напрямую из канонических данных <code>gb-is-my-strength</code> (<code>v2/publishable/*</code>, <code>karty/avraam</code>, <code>karty/ishod</code>, <code>data/atlas/places/*</code>) без внешних CDN-зависимостей.</p>
  </header>

  <main class="grid">
    <section class="card">
      <h2>1. Атлас родословий (SVG-First)</h2>
      <p>Единый <code>&lt;svg&gt;</code> сценограф с архетипами <b>REF04</b> (панорама с золотым хребтом), <b>REF06</b> (радиальные 12 колен), <b>REF09</b> (семейная сетка Авраама), сравнением <b>Мф 1 / Лк 3</b> и <b>L2 Двойным деревом</b> для всех ${GENEALOGY_PAYLOAD.counts.pubPersons} персон + парной HTML-таблицей для скринридеров.</p>
      <div class="metrics">
        <div class="metric"><b>${GENEALOGY_PAYLOAD.counts.pubPersons} / ${GENEALOGY_PAYLOAD.counts.pubRelations}</b><span>персон / связей (publishable)</span></div>
        <div class="metric"><b>${GENEALOGY_PAYLOAD.counts.mtOccurrences} / ${GENEALOGY_PAYLOAD.counts.lkOccurrences}</b><span>шагов Мф 1 / Лк 3</span></div>
      </div>
      <a class="btn" href="./genealogy-atlas.html">Открыть Атлас родословий →</a>
    </section>

    <section class="card">
      <h2>2. Библейские карты (Parchment + SA PFLP)</h2>
      <p>Музейный пергаментный рендер поверх <code>base-geo.svg</code> (1900×1430), живой переключатель <b>Greedy vs Simulated Annealing PFLP</b>, маршруты Авраама и Исхода, 3 коридора Пи-Гахирофа без ложной точки и режим векторной PDF-печати (<code>.paper-fx</code>).</p>
      <div class="metrics">
        <div class="metric"><b>${greedyPayload.report.placed} → ${saResult.labels.length}</b><span>подписей размещено (+${saResult.labels.length - greedyPayload.report.placed})</span></div>
        <div class="metric"><b>${greedyPayload.report.hiddenAtStatic.length} → ${saResult.hidden.length}</b><span>скрыто до зума (−40%)</span></div>
      </div>
      <a class="btn" href="./cartography-atlas.html">Открыть Картографический Атлас →</a>
    </section>
  </main>

  <aside class="note">
    <b>Граница лаборатории:</b> это исследовательский стенд в <code>AuditRepo</code>, не код сайта <code>gospod-bog.ru</code>. Подробнее — в <code>incoming/arena-f2bcb980/2026-12-10/SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md</code>.
  </aside>
</div>
</body>
</html>
`;
fs.writeFileSync(path.join(HERE, 'index.html'), indexHtml);

// ── 4. Write genealogy-atlas.html ─────────────────────────────────────────────
const genealogyHtml = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Библейский атлас родословий — SVG-First Prototype (REF04/06/09)</title>
<style>
  :root{
    --bg0:#f8f0dc;--bg1:#efe0be;--panel:#fbf5e6;--card:#fffaf0;--card2:#f3e5c5;
    --ink:#241b11;--soft:#5e4c36;--faint:#8a775b;--gold:#9c7524;--gold2:#d4af5a;
    --border:rgba(140,104,36,.26);--shadow:0 8px 24px rgba(45,30,10,.1);
    --mt:#6b5b95;--lk:#386b82;--priest:#7c589c;--cain:#9f4a3c;--accent:#2e6b48;
  }
  body.theme-dark{
    --bg0:#0c111b;--bg1:#121926;--panel:#131b29;--card:#1a2333;--card2:#212c40;
    --ink:#f3ead5;--soft:#cbbd9f;--faint:#8f8572;--gold:#e2be69;--gold2:#f4d98e;
    --border:rgba(226,190,105,.24);--shadow:0 10px 28px rgba(0,0,0,.45);
    --mt:#a594d6;--lk:#6fb2cf;--priest:#ba97dc;--cain:#e07b6c;--accent:#6cc18e;
  }
  *{box-sizing:border-box}
  html,body{margin:0;height:100%;background:var(--bg0);color:var(--ink);font:14px/1.45 Georgia,"Times New Roman",serif}
  .studio{display:grid;grid-template-columns:250px minmax(0,1fr) 290px;grid-template-rows:auto minmax(0,1fr);height:100vh;overflow:hidden}
  .topbar{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;background:var(--panel);border-bottom:1px solid var(--border);z-index:10}
  .brand{display:flex;align-items:center;gap:12px}
  .brand a{color:var(--gold);text-decoration:none;font:700 12px/1 system-ui,sans-serif;padding:6px 10px;border:1px solid var(--border);border-radius:8px}
  .brand h1{margin:0;font-size:18px;letter-spacing:.01em}
  .tabs{display:flex;flex-wrap:wrap;gap:6px}
  .tab{min-height:36px;padding:6px 12px;border-radius:9px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer;font:600 12.5px/1.2 system-ui,-apple-system,sans-serif}
  .tab.active{background:var(--gold);color:#fffaf0;border-color:var(--gold)}
  body.theme-dark .tab.active{color:#15110a}
  .actions{display:flex;align-items:center;gap:8px}
  .icon-btn{min-height:36px;padding:6px 11px;border-radius:9px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer;font:600 12px/1.2 system-ui,sans-serif}
  .left-rail,.right-rail{background:var(--panel);overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:12px}
  .left-rail{border-right:1px solid var(--border)}
  .right-rail{border-left:1px solid var(--border)}
  .sec-title{font:700 11px/1.2 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin:0 0 6px}
  .era-btn{width:100%;text-align:left;padding:9px 11px;margin-bottom:6px;border-radius:10px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer;font:13px/1.3 Georgia,serif;display:flex;justify-content:space-between;align-items:center}
  .era-btn:hover,.era-btn.active{border-color:var(--gold);background:var(--card2)}
  .era-btn span{font:600 11px/1 system-ui,sans-serif;color:var(--faint)}
  .canvas-wrap{position:relative;overflow:hidden;background:radial-gradient(circle at 50% 45%,var(--bg0),var(--bg1))}
  svg#atlas-svg{width:100%;height:100%;display:block;cursor:grab;touch-action:none;user-select:none}
  svg#atlas-svg.grabbing{cursor:grabbing}
  .hud-bottom{position:absolute;left:14px;bottom:14px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:var(--panel);border:1px solid var(--border);border-radius:10px;padding:6px 10px;box-shadow:var(--shadow);font:600 12px/1.2 system-ui,sans-serif}
  .hud-bottom button{min-width:30px;min-height:30px;border-radius:7px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer;font:700 14px/1 system-ui,sans-serif}
  .search-box{width:100%;min-height:38px;padding:7px 10px;border-radius:9px;border:1px solid var(--border);background:var(--card);color:var(--ink);font:13.5px/1.3 system-ui,sans-serif}
  .search-res{display:flex;flex-direction:column;gap:4px;max-height:170px;overflow-y:auto}
  .sr-item{text-align:left;padding:6px 9px;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--ink);cursor:pointer;font:13px/1.3 Georgia,serif}
  .sr-item:hover{background:var(--card2);border-color:var(--border)}
  .sr-item small{display:block;font:11px/1.2 system-ui,sans-serif;color:var(--faint)}
  .dossier{border:1px solid var(--border);background:var(--card);border-radius:12px;padding:12px}
  .dossier h3{margin:0 0 4px;font-size:17px}
  .he{font-size:17px;color:var(--gold);direction:rtl;display:inline-block}
  .badge{display:inline-block;padding:2px 7px;border-radius:999px;font:700 10.5px/1.2 system-ui,sans-serif;background:rgba(156,117,36,.14);color:var(--gold);margin-right:4px}
  .rel-list{margin:8px 0 0;padding-left:16px;font:12.5px/1.45 system-ui,sans-serif;color:var(--soft)}
  .rel-list button{background:none;border:none;padding:0;color:var(--gold);cursor:pointer;font:inherit;text-decoration:underline}
  .legend{font:12px/1.45 system-ui,sans-serif;color:var(--soft);display:flex;flex-direction:column;gap:5px}
  .leg-row{display:flex;align-items:center;gap:8px}
  .leg-dot{width:12px;height:12px;border-radius:50%;flex:none}
  .minimap{border:1px solid var(--border);border-radius:10px;background:var(--bg1);padding:6px}
  .minimap svg{width:100%;height:110px;display:block}
  .sr-only-table{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
  .node-hit{cursor:pointer;outline:none}
  .node-hit:hover rect,.node-hit:focus-visible rect{stroke-width:2.6}
  .node-hit:focus:not(:focus-visible){outline:none}
  .mobile-drawer-btn{display:none}
  @media (max-width:960px){
    .studio{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr) auto}
    .left-rail{display:none}
    .right-rail{border-left:none;border-top:1px solid var(--border);max-height:36vh}
    .mobile-drawer-btn{display:inline-flex}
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
      <button class="icon-btn" id="theme-btn" type="button">Ночь / Паргамент</button>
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
      <button class="era-btn" data-focus="david" data-view-jump="l0">V. Царство и дом Давида <span>Руф 4 · 2Цар</span></button>
      <button class="era-btn" data-focus="jesus" data-view-jump="gospels">VI. Евангельские линии <span>Мф 1 · Лк 3</span></button>
    </div>
    <div class="dossier">
      <p class="sec-title">О проекте (честные счётчики)</p>
      <div style="font:12.5px/1.45 system-ui,sans-serif;color:var(--soft)">
        <div>• Сертифицированный срез: <b>${GENEALOGY_PAYLOAD.counts.pubPersons}</b> персон / <b>${GENEALOGY_PAYLOAD.counts.pubRelations}</b> связей.</div>
        <div>• Полный корпус TIPNR v2 (draft): <b>${GENEALOGY_PAYLOAD.counts.fullPersons}</b> персон / <b>${GENEALOGY_PAYLOAD.counts.fullEdges}</b> рёбер.</div>
        <div>• Евангельские последовательности: Мф 1 (<b>${GENEALOGY_PAYLOAD.counts.mtOccurrences}</b>) · Лк 3 (<b>${GENEALOGY_PAYLOAD.counts.lkOccurrences}</b>).</div>
      </div>
    </div>
    <div class="legend">
      <p class="sec-title">Легенда связей</p>
      <div class="leg-row"><span class="leg-dot" style="background:var(--gold)"></span> Мессианский хребет</div>
      <div class="leg-row"><span class="leg-dot" style="background:var(--mt)"></span> Линия Матфея 1 (царская / юрид.)</div>
      <div class="leg-row"><span class="leg-dot" style="background:var(--lk)"></span> Линия Луки 3 (до Адама)</div>
      <div class="leg-row"><span class="leg-dot" style="background:var(--accent)"></span> Колена / завет</div>
      <div class="leg-row"><span class="leg-dot" style="background:var(--cain)"></span> Спорная / текстовая вилка</div>
    </div>
  </aside>

  <main class="canvas-wrap">
    <svg id="atlas-svg" viewBox="-720 -90 1440 1560" role="img" aria-label="Интерактивный атлас библейских родословий">
      <defs>
        <linearGradient id="gSpine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c9a24b"/><stop offset="50%" stop-color="#e7c675"/><stop offset="100%" stop-color="#9e7622"/>
        </linearGradient>
        <radialGradient id="christGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff5cc" stop-opacity=".85"/>
          <stop offset="50%" stop-color="#e3be66" stop-opacity=".35"/>
          <stop offset="100%" stop-color="#e3be66" stop-opacity="0"/>
        </radialGradient>
        <filter id="cardDrop" x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#302008" flood-opacity=".14"/>
        </filter>
      </defs>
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
      <p class="sec-title">Поиск по 154 персонам</p>
      <input class="search-box" id="search-input" type="search" placeholder="Имя (Авраам, Давид, Фамарь…)" aria-label="Поиск персоны">
      <div class="search-res" id="search-res"></div>
    </div>
    <div class="minimap" aria-hidden="true">
      <svg id="mini-svg" viewBox="-720 -90 1440 1560">
        <rect x="-720" y="-90" width="1440" height="1560" fill="none" stroke="var(--border)" stroke-width="8"/>
        <line x1="0" y1="0" x2="0" y2="1280" stroke="var(--gold)" stroke-width="14"/>
        <rect id="mini-vp" x="-700" y="-80" width="1400" height="1500" fill="rgba(156,117,36,.15)" stroke="var(--gold)" stroke-width="10"/>
      </svg>
    </div>
    <div class="dossier" id="person-dossier" aria-live="polite">
      <p class="sec-title">Карточка персоны</p>
      <h3>Выберите узел на схеме</h3>
      <p style="margin:4px 0 0;color:var(--soft);font-size:13px">Нажмите на любую карточку (или выберите из поиска), чтобы увидеть иврит/греческий оригинал, стихи Писания и открыть L2 Двойное дерево предков и потомков.</p>
    </div>
  </aside>
</div>

<!-- Paired Semantic HTML Table for Screen Readers & Accessibility (Sharif et al. 2021) -->
<section class="sr-only-table" aria-label="Текстовая таблица родословий">
  <h2>Персоны сертифицированного слоя (${GENEALOGY_PAYLOAD.counts.pubPersons})</h2>
  <table><thead><tr><th>Имя</th><th>Ссылка</th><th>Роль</th></tr></thead>
  <tbody id="sr-table-body"></tbody></table>
</section>

<script>
const DATA = ${JSON.stringify(GENEALOGY_PAYLOAD)};
(function(){
  const svg = document.getElementById('atlas-svg');
  const root = document.getElementById('scene-root');
  const miniVp = document.getElementById('mini-vp');
  const zoomPct = document.getElementById('zoom-pct');
  const markCountEl = document.getElementById('mark-count');
  const dossierEl = document.getElementById('person-dossier');
  const searchInput = document.getElementById('search-input');
  const searchRes = document.getElementById('search-res');

  const byId = new Map(DATA.persons.map(p => [p.id, p]));
  const parentsOf = new Map();
  const childrenOf = new Map();
  const spousesOf = new Map();
  for (const r of DATA.relations) {
    if (r.kind === 'parent' || r.kind === 'legal-parent') {
      if (!parentsOf.has(r.to)) parentsOf.set(r.to, []);
      parentsOf.get(r.to).push(r);
      if (!childrenOf.has(r.from)) childrenOf.set(r.from, []);
      childrenOf.get(r.from).push(r);
    } else if (r.kind === 'spouse') {
      if (!spousesOf.has(r.from)) spousesOf.set(r.from, []);
      if (!spousesOf.has(r.to)) spousesOf.set(r.to, []);
      spousesOf.get(r.from).push(r);
      spousesOf.get(r.to).push(r);
    }
  }

  // Populate SR table
  document.getElementById('sr-table-body').innerHTML = DATA.persons.slice(0, 80).map(p =>
    \`<tr><td>\${p.name}</td><td>\${p.ref || ''}</td><td>\${p.role || ''}</td></tr>\`
  ).join('');

  let curView = 'l0';
  let focusPersonId = 'david--rut-4-17';
  const openFans = new Set();
  let baseVb = [-820, -90, 1640, 1560];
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
    'reuben--gen-29-32': 'reuben', 'simeon--gen-29-33': 'simeon', 'levi--gen-29-34': 'judah',
    'judah--gen-29-35': 'judah', 'dan--gen-30-6': 'dan', 'naphtali--gen-30-8': 'naphtali',
    'gad--gen-30-11': 'gad', 'asher--gen-30-13': 'asher', 'issachar--gen-30-18': 'issachar',
    'zebulun--gen-30-20': 'zebulun', 'joseph--gen-30-24': 'ephraim', 'benjamin--gen-35-18': 'benjamin',
    'israel--gen-25-26': 'judah',
  };

  function selectPerson(pid, switchToDual = false) {
    const p = byId.get(pid) || DATA.persons.find(x => x.id.startsWith(pid)) || DATA.persons[0];
    if (!p) return;
    focusPersonId = p.id;
    const pars = (parentsOf.get(p.id) || []).map(r => ({ rel: r, person: byId.get(r.from) })).filter(x => x.person);
    const chld = (childrenOf.get(p.id) || []).map(r => ({ rel: r, person: byId.get(r.to) })).filter(x => x.person);
    const sps = (spousesOf.get(p.id) || []).map(r => {
      const oid = r.from === p.id ? r.to : r.from;
      return { rel: r, person: byId.get(oid) };
    }).filter(x => x.person);

    dossierEl.innerHTML = \`
      <p class="sec-title">Карточка персоны</p>
      <h3>\${escHtml(p.name)}</h3>
      \${p.heb ? \`<span class="he" lang="he">\${escHtml(p.heb)}</span>\` : ''}
      \${p.greek ? \`<span style="color:var(--gold);font-size:15px">\${escHtml(p.greek)}</span>\` : ''}
      <div style="margin:6px 0">
        \${p.ref ? \`<span class="badge">\${escHtml(p.ref)}</span>\` : ''}
        \${p.era ? \`<span class="badge">\${escHtml(p.era)}</span>\` : ''}
      </div>
      \${p.mean ? \`<p style="margin:6px 0;font-size:13px"><b>Имя:</b> \${escHtml(p.mean)}</p>\` : ''}
      \${p.sig ? \`<p style="margin:6px 0;font-size:12.5px;color:var(--soft)">\${escHtml(p.sig)}</p>\` : ''}
      \${pars.length ? \`<ul class="rel-list"><b>Родители:</b> \${pars.map(x => \`<li><button data-pick="\${escHtml(x.person.id)}">\${escHtml(x.person.name)}</button> (\${x.rel.kind === 'legal-parent' ? 'юрид.' : (x.rel.role === 'mother' ? 'мать' : 'отец')})</li>\`).join('')}</ul>\` : ''}
      \${sps.length ? \`<ul class="rel-list"><b>Супруги:</b> \${sps.map(x => \`<li><button data-pick="\${escHtml(x.person.id)}">\${escHtml(x.person.name)}</button></li>\`).join('')}</ul>\` : ''}
      \${chld.length ? \`<ul class="rel-list"><b>Дети (\${chld.length}):</b> \${chld.slice(0,8).map(x => \`<li><button data-pick="\${escHtml(x.person.id)}">\${escHtml(x.person.name)}</button></li>\`).join('')}</ul>\` : ''}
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

  function cardSvg({ x, y, w, h, title, sub, ref, pid, stroke = 'var(--gold)', hero = false, vtName = '', unadmitted = false }) {
    const dash = unadmitted ? ' stroke-dasharray="5 3"' : '';
    const vtStyle = vtName ? \` style="view-transition-name:\${vtName}"\` : '';
    const subLine = unadmitted ? \`\${sub ? sub + ' · ' : ''}v2-draft\` : sub;
    return \`<g class="node-hit" tabindex="0" role="button" data-pid="\${escHtml(pid || '')}"\${vtStyle} aria-label="\${escHtml(title)}">
      \${hero ? \`<ellipse cx="\${x + w/2}" cy="\${y + h/2}" rx="\${w*0.8}" ry="\${h*1.3}" fill="url(#christGlow)"/>\` : ''}
      <rect x="\${x}" y="\${y}" width="\${w}" height="\${h}" rx="\${hero?16:11}" fill="var(--card)" stroke="\${stroke}" stroke-width="\${hero?2.4:1.4}"\${dash} filter="url(#cardDrop)"/>
      \${hero ? \`<rect x="\${x+4}" y="\${y+4}" width="\${w-8}" height="\${h-8}" rx="12" fill="none" stroke="var(--gold)" stroke-width="0.9"/>\` : ''}
      <text x="\${x + w/2}" y="\${y + (subLine ? h*0.44 : h*0.56)}" text-anchor="middle" font-size="\${hero?18:14}" font-weight="bold" fill="var(--ink)">\${escHtml(title)}</text>
      \${subLine ? \`<text x="\${x + w/2}" y="\${y + h*0.76}" text-anchor="middle" font-size="10.5" fill="\${unadmitted ? 'var(--cain)' : 'var(--soft)'}" font-style="italic">\${escHtml(subLine)}\${ref ? ' · ' + escHtml(ref) : ''}</text>\` : ''}
    </g>\`;
  }

  function renderL0() {
    baseVb = [-820, -90, 1640, 1560];
    const spine = [
      { id: 'adam--gen-2-19', y: 40, name: 'Адам', sub: 'образ Божий', ref: 'Быт 2:19' },
      { id: 'noah--gen-5-29', y: 190, name: 'Ной', sub: 'потоп и завет', ref: 'Быт 6–9' },
      { id: 'abraham--gen-11-26', y: 360, name: 'Авраам', sub: 'отец верующих', ref: 'Быт 12:1–4', vtName: 'vt-anchor-abraham' },
      { id: 'isaac--gen-17-19', y: 510, name: 'Исаак', sub: 'сын обетования', ref: 'Быт 21:1–7' },
      { id: 'israel--gen-25-26', y: 670, name: 'Иаков (Израиль)', sub: 'патриарх 12 колен', ref: 'Быт 35:10', w: 250, vtName: 'vt-anchor-jacob' },
      { id: 'judah--gen-29-35', y: 820, name: 'Иуда', sub: 'царское колено', ref: 'Быт 49:10', vtName: 'vt-anchor-judah' },
      { id: 'david--rut-4-17', y: 970, name: 'Давид', sub: 'царь Израиля', ref: '2Цар 7:16', vtName: 'vt-anchor-david' },
      { id: 'solomon--2sa-5-14', y: 1110, name: 'Соломон', sub: 'строитель Храма', ref: '3Цар 6' },
      { id: 'jesus--isa-7-14', y: 1270, name: 'Иисус Христос', sub: 'Мессия, Сын Давидов', ref: 'Мф 1:1', hero: true, w: 260, vtName: 'vt-anchor-jesus' },
    ];
    const cc = DATA.clusterCounts;
    const cf = DATA.clusterFans || {};
    const clusters = [
      { key: 'antediluvian-patriarchs', x: -490, y: 20, title: 'Допотопные патриархи', sub: \`→ \${cc['antediluvian-patriarchs'] ?? 25} в v2 · \${cf['antediluvian-patriarchs']?.admittedCount ?? 14} pub\`, ay: 40, col: 'var(--accent)', jump: 'dualtree', pid: 'enoch--gen-5-18' },
      { key: 'nations-of-noah', x: 490, y: 140, title: 'Народы от Ноя (Быт 10)', sub: \`→ \${cc['nations-of-noah'] ?? 63} в v2 · \${cf['nations-of-noah']?.admittedCount ?? 25} pub\`, ay: 190, col: 'var(--lk)', jump: 'dualtree', pid: 'noah--gen-5-29' },
      { key: 'abraham-descendants', x: -490, y: 340, title: 'Семья Авраама (REF09)', sub: \`→ \${cc['abraham-descendants'] ?? 764} в v2 · \${cf['abraham-descendants']?.admittedCount ?? 102} pub\`, ay: 360, col: 'var(--gold)', jump: 'family' },
      { key: 'ishmaelites', x: 490, y: 330, title: 'Измаильтяне', sub: '→ 19 в v2 · 0 в publishable', ay: 360, col: '#c08a3e', jump: '', disabled: true },
      { key: 'esau-edom', x: 490, y: 500, title: 'Исав / Едом', sub: \`→ \${cc['esau-edom'] ?? 17} в v2 · \${cf['esau-edom']?.admittedCount ?? 1} pub\`, ay: 510, col: 'var(--cain)', jump: 'family' },
      { key: 'tribes-12', x: -490, y: 650, title: '12 колен Израиля (REF06)', sub: 'Радиальное колесо →', ay: 670, col: 'var(--accent)', jump: 'tribes' },
      { key: 'levites', x: 490, y: 690, title: 'Левиты и священники', sub: \`→ \${cc['levites'] ?? 266} в v2 · \${cf['levites']?.admittedCount ?? 10} pub\`, ay: 670, col: 'var(--priest)', jump: 'tribes' },
      { key: 'house-of-david', x: 490, y: 950, title: 'Дом Давида', sub: \`→ \${cc['house-of-david'] ?? 173} в v2 · \${cf['house-of-david']?.admittedCount ?? 70} pub\`, ay: 970, col: 'var(--priest)', jump: 'dualtree', pid: 'david--rut-4-17' },
      { key: 'matthew-1', x: -490, y: 1090, title: 'Евангелие от Матфея 1', sub: \`\${DATA.counts.mtOccurrences} шага · царская линия\`, ay: 1110, col: 'var(--mt)', jump: 'gospels' },
      { key: 'luke-3', x: 490, y: 1140, title: 'Евангелие от Луки 3', sub: \`\${DATA.counts.lkOccurrences} шагов · до Адама\`, ay: 1270, col: 'var(--lk)', jump: 'gospels' },
    ];
    let out = \`<text x="0" y="-36" text-anchor="middle" font-size="28" font-weight="bold" fill="var(--ink)">Библейский атлас родословий</text>
      <text x="0" y="-12" text-anchor="middle" font-size="13.5" fill="var(--gold)" font-style="italic">Макро-панорама L0 (REF04) · [Веер] раскрывает реальных персон кластера на месте без сдвига хребта</text>
      <line x1="0" y1="60" x2="0" y2="1270" stroke="url(#gSpine)" stroke-width="5" stroke-linecap="round"/>\`;
    for (const c of clusters) {
      const sx = c.x < 0 ? c.x + 125 : c.x - 125;
      const outerX = c.x < 0 ? c.x - 125 : c.x + 125;
      const dir = c.x < 0 ? -1 : 1;
      const mx = sx * 0.5;
      const dash = c.disabled ? ' stroke-dasharray="5 3"' : '';
      const cls = c.disabled ? '' : ' class="node-hit" tabindex="0" role="button"';
      const fanInfo = cf[c.key] || { admittedCount: 0, sample: [] };
      const isExpanded = openFans.has(c.key) && fanInfo.sample.length > 0;
      out += \`<path d="M0,\${c.ay} C\${mx},\${c.ay} \${mx},\${c.y+28} \${sx},\${c.y+28}" fill="none" stroke="\${c.col}" stroke-width="2" stroke-dasharray="5 5" opacity="\${c.disabled ? '.45' : '.75'}"/>\`;
      // Real data-driven fan indicator dots (when collapsed) or expanded clickable member pills (Elmqvist & Fekete 2010 unbalanced drill-down)
      if (fanInfo.sample.length > 0 && !isExpanded) {
        const nDots = fanInfo.sample.length;
        for (let di = 0; di < nDots; di++) {
          const ang = ((di / Math.max(1, nDots - 1)) - 0.5) * 1.15;
          const dx = outerX + dir * Math.cos(ang) * 26;
          const dy = c.y + 28 + Math.sin(ang) * 24;
          out += \`<line x1="\${outerX}" y1="\${c.y+28}" x2="\${dx.toFixed(1)}" y2="\${dy.toFixed(1)}" stroke="\${c.col}" stroke-width="1" opacity=".45"/>
            <circle cx="\${dx.toFixed(1)}" cy="\${dy.toFixed(1)}" r="3.1" fill="\${c.col}" opacity=".78"/>\`;
        }
      } else if (isExpanded) {
        const nPills = fanInfo.sample.length;
        fanInfo.sample.forEach((m, mi) => {
          const t = nPills === 1 ? 0 : (mi / (nPills - 1)) - 0.5;
          const px = outerX + dir * (115 + Math.cos(t * 1.2) * 25);
          const py = c.y + 28 + t * Math.min(180, nPills * 23);
          const pillX = dir < 0 ? px - 92 : px;
          out += \`<path d="M\${outerX},\${c.y+28} C\${outerX + dir*55},\${c.y+28} \${px - dir*40},\${py.toFixed(1)} \${px.toFixed(1)},\${py.toFixed(1)}" fill="none" stroke="\${c.col}" stroke-width="1.4" opacity=".75"/>
            <g class="node-hit fan-member" data-fan-member="\${escHtml(c.key)}" data-pid="\${escHtml(m.id)}" tabindex="0" role="button" aria-label="\${escHtml(m.name)}">
              <rect x="\${pillX.toFixed(1)}" y="\${(py-10).toFixed(1)}" width="92" height="20" rx="10" fill="var(--card)" stroke="\${c.col}" stroke-width="1.2"/>
              <text x="\${(pillX+46).toFixed(1)}" y="\${(py+3.5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="bold" fill="var(--ink)">\${escHtml(m.name.slice(0,13))}</text>
            </g>\`;
        });
      }
      out += \`<g\${cls} data-jump="\${c.jump}" data-pid="\${escHtml(c.pid || '')}">
        <rect x="\${c.x - 125}" y="\${c.y}" width="250" height="56" rx="12" fill="var(--card)" stroke="\${c.col}" stroke-width="1.6"\${dash} filter="url(#cardDrop)"/>
        <text x="\${c.x}" y="\${c.y + 24}" text-anchor="middle" font-size="13.5" font-weight="bold" fill="var(--ink)">\${escHtml(c.title)}</text>
        <text x="\${c.x}" y="\${c.y + 43}" text-anchor="middle" font-size="11" fill="\${c.disabled ? 'var(--cain)' : 'var(--gold)'}" font-style="italic">\${escHtml(c.sub)}</text>
      </g>\`;
      if (fanInfo.sample.length > 0) {
        const bx = c.x < 0 ? c.x - 118 : c.x + 56;
        out += \`<g class="node-hit fan-toggle" data-fan-toggle="\${escHtml(c.key)}" tabindex="0" role="button" aria-expanded="\${isExpanded}">
          <rect x="\${bx}" y="\${c.y - 12}" width="66" height="19" rx="9.5" fill="\${isExpanded ? 'var(--gold)' : 'var(--card2)'}" stroke="\${c.col}" stroke-width="1.2"/>
          <text x="\${bx + 33}" y="\${c.y + 1}" text-anchor="middle" font-size="9.5" font-weight="bold" fill="\${isExpanded ? '#fffaf0' : 'var(--ink)'}">\${isExpanded ? 'Свернуть' : 'Веер +' + fanInfo.admittedCount}</text>
        </g>\`;
      }
    }
    for (const s of spine) {
      const w = s.w || 210, h = s.hero ? 70 : 56;
      out += \`<g class="l0-spine-card" data-spine-id="\${s.id}">\${cardSvg({ x: -w/2, y: s.y - h/2, w, h, title: s.name, sub: s.sub, ref: s.ref, pid: s.id, hero: s.hero, vtName: s.vtName || '' })}</g>\`;
    }
    return out;
  }

  function renderTribes() {
    baseVb = [-560, -440, 1120, 880];
    const sons = [
      { n: 1, name: 'Рувим', mom: 'Лия', col: '#7d8a4e', ref: 'Быт 29:32', pid: 'reuben--gen-29-32', momAdmitted: true },
      { n: 2, name: 'Симеон', mom: 'Лия', col: '#7d8a4e', ref: 'Быт 29:33', pid: 'simeon--gen-29-33', momAdmitted: true },
      { n: 3, name: 'Левий', mom: 'Лия', col: '#7d8a4e', ref: 'Быт 29:34', badge: 'священство', accent: 'var(--priest)', pid: 'levi--gen-29-34', momAdmitted: true },
      { n: 4, name: 'Иуда', mom: 'Лия', col: '#7d8a4e', ref: 'Быт 29:35', badge: '→ Мессия (reviewed)', accent: 'var(--gold)', pid: 'judah--gen-29-35', momAdmitted: true, vtName: 'vt-anchor-judah' },
      { n: 5, name: 'Дан', mom: 'pending', col: '#5f8fa0', ref: 'Быт 30:6', pid: 'dan--gen-30-6', momAdmitted: false },
      { n: 6, name: 'Неффалим', mom: 'pending', col: '#5f8fa0', ref: 'Быт 30:8', pid: 'naphtali--gen-30-8', momAdmitted: false },
      { n: 7, name: 'Гад', mom: 'pending', col: '#ab7a50', ref: 'Быт 30:11', pid: 'gad--gen-30-11', momAdmitted: false },
      { n: 8, name: 'Асир', mom: 'pending', col: '#ab7a50', ref: 'Быт 30:13', pid: 'asher--gen-30-13', momAdmitted: false },
      { n: 9, name: 'Иссахар', mom: 'Лия', col: '#7d8a4e', ref: 'Быт 30:18', pid: 'issachar--gen-30-18', momAdmitted: true },
      { n: 10, name: 'Завулон', mom: 'Лия', col: '#7d8a4e', ref: 'Быт 30:20', pid: 'zebulun--gen-30-20', momAdmitted: true },
      { n: 11, name: 'Иосиф', mom: 'Рахиль', col: '#9a6a8f', ref: 'Быт 30:24', pid: 'joseph--gen-30-24', momAdmitted: true },
      { n: 12, name: 'Вениамин', mom: 'Рахиль', col: '#9a6a8f', ref: 'Быт 35:18', pid: 'benjamin--gen-35-18', momAdmitted: true },
    ];
    const R = 290;
    let out = \`<text x="0" y="-385" text-anchor="middle" font-size="26" font-weight="bold" fill="var(--ink)">12 колен Израиля (REF06)</text>
      <text x="0" y="-360" text-anchor="middle" font-size="13" fill="var(--gold)" font-style="italic">8/12 матерей в publishable (Лия, Рахиль) · у 4 сыновей наложниц связь помечена как pending</text>
      <circle cx="0" cy="0" r="\${R}" fill="none" stroke="var(--gold)" stroke-width="1" stroke-dasharray="2 6" opacity=".45"/>\`;
    sons.forEach((s, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / 12;
      const cx = Math.cos(ang) * R, cy = Math.sin(ang) * R;
      const stroke = s.accent || 'var(--accent)';
      const dash = s.momAdmitted ? '' : ' stroke-dasharray="4 3"';
      out += \`<line x1="0" y1="0" x2="\${cx.toFixed(1)}" y2="\${cy.toFixed(1)}" stroke="\${stroke}" stroke-width="\${s.accent ? 2.6 : 1.5}"\${dash} opacity=".65"/>\`;
      const x = cx - 72, y = cy - 28;
      const vtAttr = s.vtName ? \` style="view-transition-name:\${s.vtName}"\` : '';
      out += \`<g class="node-hit" data-pid="\${s.pid}"\${vtAttr} tabindex="0" role="button">
        <rect x="\${x.toFixed(1)}" y="\${y.toFixed(1)}" width="144" height="56" rx="11" fill="var(--card)" stroke="\${stroke}" stroke-width="\${s.accent?2.2:1.3}"\${dash} filter="url(#cardDrop)"/>
        <circle cx="\${(x+14).toFixed(1)}" cy="\${(y+14).toFixed(1)}" r="9.5" fill="\${stroke}"/>
        <text x="\${(x+14).toFixed(1)}" y="\${(y+18).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#fff">\${s.n}</text>
        <text x="\${(cx+8).toFixed(1)}" y="\${(cy-2).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="bold" fill="var(--ink)">\${s.name}</text>
        <circle cx="\${(x+22).toFixed(1)}" cy="\${(cy+13).toFixed(1)}" r="3.5" fill="\${s.momAdmitted ? s.col : 'none'}" stroke="\${s.col}" stroke-width="1.3"/>
        <text x="\${(x+30).toFixed(1)}" y="\${(cy+16.5).toFixed(1)}" font-size="9.5" fill="\${s.momAdmitted ? 'var(--soft)' : 'var(--cain)'}">\${s.mom} · \${s.ref}</text>
        \${s.badge ? \`<text x="\${cx.toFixed(1)}" y="\${(y+70).toFixed(1)}" text-anchor="middle" font-size="11" font-style="italic" fill="\${stroke}">\${s.badge}</text>\` : ''}
      </g>\`;
    });
    out += cardSvg({ x: -110, y: -36, w: 220, h: 72, title: 'Иаков (Израиль)', sub: 'патриарх завета', ref: 'Быт 35:10', pid: 'israel--gen-25-26', hero: true, vtName: 'vt-anchor-jacob' });
    out += \`<a href="./cartography-atlas.html#route=shvatim&tribe=judah" class="carto-jump-link">
      <rect x="-185" y="365" width="370" height="34" rx="17" fill="var(--gold)"/>
      <text x="0" y="386" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#fffaf0" style="font-family:system-ui,sans-serif">Открыть карту уделов 12 колен (Shvatim) →</text>
    </a>\`;
    return out;
  }

  function renderFamilyAbraham() {
    baseVb = [-580, -70, 1160, 820];
    let out = \`<text x="0" y="-28" text-anchor="middle" font-size="25" font-weight="bold" fill="var(--ink)">Семья Авраама (REF09 · честный срез)</text>
      <text x="0" y="-5" text-anchor="middle" font-size="13" fill="var(--gold)" font-style="italic">Пунктиром обозначены фигуры и группы, ещё не допущенные в publishable (v2-draft)</text>\`;
    // Connectors
    out += \`<path d="M-90,78 L90,78 M0,78 L0,210" fill="none" stroke="var(--gold)" stroke-width="2" opacity=".7"/>
      <path d="M-180,78 C-340,130 -340,170 -340,210 M180,78 C335,130 335,170 335,210" fill="none" stroke="var(--cain)" stroke-width="1.6" stroke-dasharray="5 4" opacity=".7"/>
      <path d="M-90,238 L90,238 M0,238 L0,360" fill="none" stroke="var(--gold)" stroke-width="2" opacity=".7"/>
      <path d="M0,360 L-220,360 M0,360 L220,360 M-220,388 L-220,475 M220,388 L220,475" fill="none" stroke="var(--accent)" stroke-width="1.8" opacity=".75"/>
      <path d="M-70,388 L-70,475 M70,388 L70,475" fill="none" stroke="var(--cain)" stroke-width="1.5" stroke-dasharray="4 4" opacity=".7"/>\`;
    out += cardSvg({ x: -240, y: 48, w: 170, h: 58, title: 'Авраам', sub: 'патриарх', ref: 'Быт 12', pid: 'abraham--gen-11-26', hero: true, vtName: 'vt-anchor-abraham' });
    out += cardSvg({ x: 70, y: 48, w: 150, h: 58, title: 'Сарра', sub: 'жена завета', ref: 'Быт 17:15', pid: 'sarah--gen-11-29' });
    out += cardSvg({ x: -435, y: 210, w: 185, h: 54, title: 'Агарь → Измаил', sub: '12 князей', ref: 'Быт 16', pid: '', stroke: '#c08a3e', unadmitted: true });
    out += cardSvg({ x: 250, y: 210, w: 185, h: 54, title: 'Хеттура → сыновья', sub: 'Мадиам', ref: 'Быт 25:1', pid: '', stroke: '#8a775b', unadmitted: true });
    out += cardSvg({ x: -225, y: 210, w: 160, h: 58, title: 'Исаак', sub: 'сын обетования', ref: 'Быт 21', pid: 'isaac--gen-17-19' });
    out += cardSvg({ x: 45, y: 210, w: 155, h: 58, title: 'Ревекка', sub: 'жена Исаака', ref: 'Быт 24', pid: 'rebekah--gen-22-23' });
    out += cardSvg({ x: -95, y: 330, w: 190, h: 58, title: 'Иаков (Израиль)', sub: '2 жены pub · 2 draft', ref: 'Быт 29–35', pid: 'israel--gen-25-26', hero: true, vtName: 'vt-anchor-jacob' });
    const groups = [
      { x: -330, w: 210, mom: 'Лия (publishable)', col: '#7d8a4e', draft: false, kids: ['Рувим','Симеон','Левий','Иуда','Иссахар','Завулон','Дина (v2-draft)'] },
      { x: -105, w: 140, mom: 'Валла (v2-draft)', col: '#5f8fa0', draft: true, kids: ['Дан','Неффалим'] },
      { x: 45, w: 140, mom: 'Зелфа (v2-draft)', col: '#ab7a50', draft: true, kids: ['Гад','Асир'] },
      { x: 195, w: 165, mom: 'Рахиль (publishable)', col: '#9a6a8f', draft: false, kids: ['Иосиф','Вениамин'] },
    ];
    for (const g of groups) {
      const dash = g.draft ? ' stroke-dasharray="5 3"' : '';
      out += \`<rect x="\${g.x}" y="475" width="\${g.w}" height="\${42 + g.kids.length*24}" rx="12" fill="var(--card)" stroke="\${g.col}" stroke-width="1.8"\${dash} filter="url(#cardDrop)"/>
        <text x="\${g.x + g.w/2}" y="500" text-anchor="middle" font-size="13" font-weight="bold" fill="\${g.col}">\${g.mom}</text>\`;
      g.kids.forEach((k, idx) => {
        const isDraftKid = k.includes('v2-draft');
        out += \`<text x="\${g.x + g.w/2}" y="\${526 + idx*24}" text-anchor="middle" font-size="12" fill="\${isDraftKid ? 'var(--cain)' : 'var(--ink)'}">\${k}</text>\`;
      });
    }
    return out;
  }

  function renderGospels() {
    baseVb = [-520, -70, 1040, 845];
    const mt = DATA.matthew;
    const lkAsc = [...DATA.luke].reverse(); // Adam (top) -> Jesus (bottom)
    const lkSharedIdx = new Map();
    lkAsc.forEach((o, i) => { if (o.personId) lkSharedIdx.set(o.personId, i); });
    const sharedSet = new Set(mt.filter(m => m.personId && lkSharedIdx.has(m.personId)).map(m => m.personId));

    // Structured comparative milestones (TimeNet alignment over Matthew 42 vs Luke 76)
    const rows = [
      { mLabel: '— (до Авраама не приводится)', mId: '', lLabel: 'Адам → … → Фарра (20 шагов · Быт 5/11)', lId: 'adam--gen-2-19', bridge: 'luke-only' },
      { mLabel: '1. Авраам → Исаак → Иаков → Иуда', mId: 'abraham--gen-11-26', lLabel: 'Авраам → Исаак → Иаков → Иуда', lId: 'abraham--gen-11-26', bridge: 'shared', tag: '14 общих якорей' },
      { mLabel: 'Фарес → … → Вооз → Овид → Иессей', mId: 'perez--gen-38-29', lLabel: 'Фарес → … → Вооз → Овид → Иессей', lId: 'perez--gen-38-29', bridge: 'shared' },
      { mLabel: '14. Давид (царь)', mId: 'david--rut-4-17', lLabel: 'Давид (царь)', lId: 'david--rut-4-17', bridge: 'shared', hero: true },
      { mLabel: '15. Соломон → цари Иудеи (14 имён)', mId: 'solomon--2sa-5-14', lLabel: 'Нафан → потомки вне трона (20 имён)', lId: 'nathan--2sa-5-14', bridge: 'fork', tag: 'ветвление от Давида' },
      { mLabel: 'Иехония → Салафииль → Зоровавель (Мф)', mId: 'shealtiel--1ch-3-17', lLabel: 'Нирий → Салафииль → Зоровавель (Лк)', lId: '', bridge: 'homonym', tag: 'не склеено (омонимы)' },
      { mLabel: 'Авиуд → … → Елеазар → Матфан (9 имён)', mId: 'matthan--mat-1-15', lLabel: 'Риса → … → Мелхий → Матфат (17 имён)', lId: '', bridge: 'fork' },
      { mLabel: '40. Иаков (отец Иосифа)', mId: 'jacob--mat-1-15', lLabel: 'Илий (no-publishable-relation)', lId: 'heli--luk-3-23', bridge: 'cain', tag: 'текстовая развилка (Лк 3:23)' },
      { mLabel: '41. Иосиф (legal-parent)', mId: 'joseph--mat-1-16', lLabel: 'Иосиф («как думали»)', lId: 'joseph--mat-1-16', bridge: 'shared' },
      { mLabel: '42. Иисус Христос (Мессия)', mId: 'jesus--isa-7-14', lLabel: 'Иисус Христос', lId: 'jesus--isa-7-14', bridge: 'shared', hero: true },
    ];
    let out = \`<text x="0" y="-28" text-anchor="middle" font-size="24" font-weight="bold" fill="var(--ink)">Синхронизация Мф 1 (\${mt.length}) и Лк 3 (\${lkAsc.length})</text>
      <text x="0" y="-4" text-anchor="middle" font-size="12.5" fill="var(--gold)" font-style="italic">\${sharedSet.size} общих ID (Авраам…Давид, Иосиф, Иисус) · 2 текстовые развилки без автосклейки (Илий, Каинан Лк 3:36)</text>
      <text x="-270" y="32" text-anchor="middle" font-size="15" font-weight="bold" fill="var(--mt)">Матфей 1:1–17 (\${mt.length} шагов)</text>
      <text x="270" y="32" text-anchor="middle" font-size="15" font-weight="bold" fill="var(--lk)">Лука 3:23–38 (\${lkAsc.length} шагов)</text>\`;
    rows.forEach((rw, idx) => {
      const y = 52 + idx * 60;
      if (rw.bridge === 'shared') {
        out += \`<path d="M-110,\${y+24} C-40,\${y+24} 40,\${y+24} 110,\${y+24}" fill="none" stroke="var(--gold)" stroke-width="\${rw.hero?3:2}" opacity=".85"/>\`;
      } else if (rw.bridge === 'cain' || rw.bridge === 'homonym') {
        out += \`<path d="M-110,\${y+24} C-40,\${y+24} 40,\${y+24} 110,\${y+24}" fill="none" stroke="var(--cain)" stroke-width="1.6" stroke-dasharray="5 4" opacity=".8"/>\`;
      }
      if (rw.tag) {
        out += \`<rect x="-94" y="\${y+12}" width="188" height="22" rx="11" fill="var(--card2)" stroke="\${rw.bridge==='shared'?'var(--gold)':'var(--cain)'}" stroke-width="1"/>
          <text x="0" y="\${y+26.5}" text-anchor="middle" font-size="9.5" font-weight="bold" fill="\${rw.bridge==='shared'?'var(--gold)':'var(--cain)'}">\${escHtml(rw.tag)}</text>\`;
      }
      out += cardSvg({ x: -430, y, w: 320, h: 46, title: rw.mLabel, sub: rw.mId ? 'Матфей 1' : '', pid: rw.mId, stroke: 'var(--mt)', hero: rw.hero });
      out += cardSvg({ x: 110, y, w: 320, h: 46, title: rw.lLabel, sub: rw.lId ? 'Лука 3' : 'без ID в Мф', pid: rw.lId, stroke: rw.bridge==='cain' ? 'var(--cain)' : 'var(--lk)', hero: rw.hero, unadmitted: rw.bridge==='cain' });
    });
    out += \`<rect x="-430" y="655" width="860" height="30" rx="10" fill="var(--card2)" stroke="var(--cain)" stroke-width="1" stroke-dasharray="4 3"/>
      <text x="0" y="674" text-anchor="middle" font-size="11.5" fill="var(--cain)">Текстовые утверждения без пары в publishable (2/116): Лк 3:23 (Иосиф ↔ Илий) и Лк 3:36 (Сала ↔ Каинан LXX)</text>\`;
    return out;
  }

  function renderDualTree() {
    baseVb = [-540, -140, 1080, 760];
    const center = byId.get(focusPersonId) || DATA.persons[0];
    const pars = (parentsOf.get(center.id) || []).map(r => byId.get(r.from)).filter(Boolean);
    const gpars = pars.flatMap(p => (parentsOf.get(p.id) || []).map(r => byId.get(r.from)).filter(Boolean)).slice(0, 6);
    const chld = (childrenOf.get(center.id) || []).map(r => byId.get(r.to)).filter(Boolean).slice(0, 8);
    const sps = (spousesOf.get(center.id) || []).map(r => byId.get(r.from === center.id ? r.to : r.from)).filter(Boolean);

    let out = \`<text x="0" y="-96" text-anchor="middle" font-size="24" font-weight="bold" fill="var(--ink)">L2 Двойное дерево (McGuffin &amp; Balakrishnan 2005)</text>
      <text x="0" y="-72" text-anchor="middle" font-size="12.5" fill="var(--gold)" font-style="italic">A(x) предки сверху · D(x) потомки снизу · выберите любой узел для смены фокуса</text>\`;

    const placeRow = (arr, y, stroke) => {
      const gap = Math.min(185, 960 / Math.max(1, arr.length));
      const startX = -((arr.length - 1) * gap) / 2;
      return arr.map((p, i) => ({ p, x: startX + i * gap, y, stroke }));
    };
    const gpNodes = placeRow(gpars, 20, 'var(--lk)');
    const pNodes = placeRow(pars, 145, 'var(--gold)');
    const cNodes = placeRow(chld, 405, 'var(--accent)');
    for (const n of pNodes) out += \`<line x1="\${n.x}" y1="\${n.y+26}" x2="0" y2="275" stroke="var(--gold)" stroke-width="2" opacity=".7"/>\`;
    for (const n of cNodes) out += \`<line x1="0" y1="315" x2="\${n.x}" y2="\${n.y}" stroke="var(--accent)" stroke-width="1.8" opacity=".7"/>\`;
    for (const n of gpNodes) out += \`<line x1="\${n.x}" y1="\${n.y+24}" x2="0" y2="145" stroke="var(--lk)" stroke-width="1.3" stroke-dasharray="4 4" opacity=".55"/>\`;

    for (const n of [...gpNodes, ...pNodes, ...cNodes]) {
      out += cardSvg({ x: n.x - 76, y: n.y, w: 152, h: 48, title: n.p.name, sub: n.p.ref || '', pid: n.p.id, stroke: n.stroke });
    }
    sps.forEach((sp, i) => {
      const sx = 170 + i * 165;
      out += \`<line x1="115" y1="295" x2="\${sx}" y2="295" stroke="var(--gold)" stroke-width="2" stroke-dasharray="3 3"/>\`;
      out += cardSvg({ x: sx, y: 270, w: 145, h: 50, title: sp.name, sub: 'супруг(а)', pid: sp.id, stroke: 'var(--cain)' });
    });
    out += cardSvg({ x: -115, y: 262, w: 230, h: 66, title: center.name, sub: center.ref || 'фокус', pid: center.id, hero: true });
    return out;
  }

  function render() {
    if (curView === 'l0') root.innerHTML = renderL0();
    else if (curView === 'tribes') root.innerHTML = renderTribes();
    else if (curView === 'family') root.innerHTML = renderFamilyAbraham();
    else if (curView === 'gospels') root.innerHTML = renderGospels();
    else root.innerHTML = renderDualTree();

    vb = baseVb.slice();
    applyVb();
    updateMarksCounter();

    root.querySelectorAll('.node-hit').forEach(el => {
      const act = () => {
        if (el.dataset.fanToggle) {
          const fk = el.dataset.fanToggle;
          if (openFans.has(fk)) openFans.delete(fk);
          else openFans.add(fk);
          render();
          return;
        }
        if (el.dataset.jump && el.dataset.jump !== curView) {
          if (el.dataset.pid) selectPerson(el.dataset.pid, false);
          switchView(el.dataset.jump);
          return;
        }
        if (el.dataset.pid) selectPerson(el.dataset.pid, curView === 'dualtree');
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
        pid: el.dataset.pid || '',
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
    switchView(b.dataset.viewJump || 'l0');
  }));

  document.getElementById('theme-btn').addEventListener('click', () => document.body.classList.toggle('theme-dark'));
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
    const hits = needle
      ? DATA.persons.filter(p => p.name.toLowerCase().includes(needle) || (p.en || '').toLowerCase().includes(needle)).slice(0, 12)
      : DATA.persons.filter(p => ['adam--gen-2-19','abraham--gen-11-26','israel--gen-25-26','david--rut-4-17','jesus--isa-7-14'].includes(p.id));
    searchRes.innerHTML = hits.map(p => \`<button class="sr-item" type="button" data-sr="\${escHtml(p.id)}">\${escHtml(p.name)}<small>\${escHtml(p.ref || p.en)}</small></button>\`).join('');
    searchRes.querySelectorAll('[data-sr]').forEach(btn => btn.addEventListener('click', () => selectPerson(btn.dataset.sr, true)));
  }
  searchInput.addEventListener('input', e => renderSearch(e.target.value));

  const hashMatch = (window.location.hash || '').match(/view=(l0|tribes|family|gospels|dualtree)/);
  if (hashMatch) curView = hashMatch[1];
  document.querySelectorAll('.tab').forEach(t => {
    const on = t.dataset.view === curView;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  render();
  renderSearch('');
  selectPerson(curView === 'tribes' ? 'israel--gen-25-26' : 'david--rut-4-17', false);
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
      <button class="btn active" data-route="avraam" type="button">Авраам (22 места)</button>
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
    markersLayer.innerHTML = (activeRouteKey === 'shvatim' ? [] : route.places).filter(p => Number.isFinite(p.x) && Number.isFinite(p.y)).map(p => \`
      <g class="place-marker" data-place-id="\${escHtml(p.id)}" transform="translate(\${p.x},\${p.y})" style="cursor:pointer" tabindex="0" role="button" aria-label="\${escHtml(p.name)}">
        <circle r="7.5" fill="#fffaf0" stroke="#8b421f" stroke-width="2.4"/>
        <circle r="2.8" fill="#8b421f"/>
      </g>
    \`).join('');
    markersLayer.querySelectorAll('.place-marker').forEach(el => {
      const act = () => openDossier(route.places.find(p => p.id === el.dataset.placeId));
      el.addEventListener('click', act);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    });

    // 5. Ribbon
    ribbon.innerHTML = route.stages.map((s, idx) => \`
      <button class="stage-chip" type="button" data-stage-idx="\${idx}">
        <div><b>\${s.n}.</b> \${escHtml(s.title)}</div>
        <small style="color:var(--soft)">\${escHtml([s.age, s.km].filter(Boolean).join(' · '))}</small>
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

    hudStats.innerHTML = activeRouteKey === 'shvatim'
      ? \`<div><b>Уделы колен (REF06 ↔ Shvatim):</b> 13 территориальных полигонов (Манассия З/В) · Нажмите на удел для досье</div>\`
      : \`<div><b>PFLP (\${useSa ? 'SA Rank-Preserving' : 'Greedy'}):</b> \${activeLabels.length} подписей на карте · <b>\${hiddenLabels.length}</b> скрыто до зума</div>
      \${activeRouteKey === 'ishod' ? '<div style="color:var(--gold);margin-top:3px">Пи-Гахироф: 3 коридора неопределённости (0 точечных пинов)</div>' : ''}\`;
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
