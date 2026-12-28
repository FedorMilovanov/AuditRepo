#!/usr/bin/env node
/**
 * test.mjs — C-набор MAPS-P8-RUNTIME-SPEC (тесты = измерения волн 4–7).
 * arena-084415e4 (HEB), волна 15. Запуск: node test.mjs [--registry <dir с 11 route.json>]
 * Режимы: без --registry — фикстуры D-12 (детерминированные); с --registry — полный реестр.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  baselineModel, solve, countOverlaps, clusterBadge, unpackCluster, KA3, textWidth,
} from './p8-solver.mjs';
import { compareLabelPriority } from './vendor/label-priority.mjs';

// ——— Фикстуры DEBT D-12 (реальные координаты Product main 850a1ca486, из experiment.py) ———
const P = (id, text, x, y, rank = 0) => ({ id, text, x, y, rank });
const JERUSALEM = [
  P('jerusalem', 'Иерусалим', 623, 800, 0), P('jerusalem-temple', 'Иерусалим · Храм', 623, 800),
  P('jerusalem-upper-room', 'Иерусалим · Горница', 623, 800), P('salem-moriah', 'Шалем · гора Мория', 623, 800),
  P('solomons-porch', 'Притвор Соломонов', 624, 800), P('temple-beautiful-gate', 'Храм · Красные ворота', 624, 800),
  P('golgotha', 'Голгофа', 622, 799, 0), P('gethsemane', 'Гефсимания', 626, 798),
];
const BENJAMIN = [
  P('gibeah', 'Гива', 624, 795), P('gibeon', 'Гаваон', 619, 792), P('mizpah-judah', 'Массифа', 623, 787),
  P('ai', 'Гай', 627, 784), P('bethel', 'Бет-Эль и Гай', 624, 782),
];
const TRIANGLE = [P('ai', 'Гай', 627, 784), P('gibeon', 'Гаваон', 619, 792), P('jericho', 'Иерихон', 645, 789)];
const SARDIS = [P('sardis', 'Сардис', 1213, 490), P('philadelphia', 'Филадельфия', 1244, 501)];
const CASES = { 'jerusalem-cluster': JERUSALEM, 'benjamin-ridge': BENJAMIN, triangle: TRIANGLE, 'sardis-chain': SARDIS };
// Опубликованные измерения волн 4–5 (регрессионный якорь)
const PUBLISHED = {
  'jerusalem-cluster': { baseline: 28, p8: 0, leaders: 6, lenMin: 18, lenMax: 60 },
  'benjamin-ridge': { baseline: 10, p8: 0, leaders: 3, lenMin: 10, lenMax: 18 },
  triangle: { baseline: 1, p8: 0, leaders: 1, lenMin: 18, lenMax: 18 },
  'sardis-chain': { baseline: 0, p8: 0, leaders: 1, lenMin: 8, lenMax: 8 },
};

const results = { test: 'maps-p8-solver C-set', ts: new Date().toISOString(), cases: {}, registry: null };
let pass = 0;

// C1 — регрессионный якорь: label-only, метрика 0.58·font, точное воспроизведение волн 4–5
for (const [cid, places] of Object.entries(CASES)) {
  const bRects = baselineModel(places);
  const bOv = countOverlaps(bRects);
  const r = solve(places, { mode: 'label-only' });
  const pub = PUBLISHED[cid];
  assert.equal(bOv, pub.baseline, `C1 ${cid}: baseline overlaps ${bOv} != ${pub.baseline}`);
  assert.equal(r.stats.overlaps, pub.p8, `C1 ${cid}: p8 overlaps ${r.stats.overlaps} != ${pub.p8}`);
  assert.equal(r.stats.leaders, pub.leaders, `C1 ${cid}: leaders ${r.stats.leaders} != ${pub.leaders}`);
  const L = r.stats.leaderLengths;
  if (L.length) {
    assert.ok(Math.min(...L) >= pub.lenMin - 0.2, `C1 ${cid}: leader min ${Math.min(...L)} < ${pub.lenMin}`);
    assert.ok(Math.max(...L) <= pub.lenMax + 0.2, `C1 ${cid}: leader max ${Math.max(...L)} > ${pub.lenMax}`);
  }
  results.cases[cid] = { baseline: bOv, p8: r.stats.overlaps, leaders: r.stats.leaders, leaderLengths: L };
  console.log(`C1 PASS ${cid}: baseline=${bOv} p8=${r.stats.overlaps} leaders=${r.stats.leaders} (${L.join(',')})`);
  pass++;
}

// C2 — полный предикат KA-3 (PAD=2, маркеры markerR=2, кадр) на тех же фикстурах
for (const [cid, places] of Object.entries(CASES)) {
  const r = solve(places, {
    mode: 'full', markerR: 2, frame: { w: 2000, h: 1200 }, corridors: [],
  });
  assert.equal(r.stats.overlaps, 0, `C2 ${cid}: rendered overlaps ${r.stats.overlaps}`);
  for (const q of r.placements) {
    assert.equal(q.collisions, 0, `C2 ${cid}/${q.id}: placement collisions ${q.collisions}`);
  }
  assert.equal(r.stats.rendered + r.stats.demoted, places.length, `C2 ${cid}: report accounting`);
  assert.equal(r.attention.length, 0, `C2 ${cid}: named demoted ${r.attention.join(',')} (§2.4 — именованные без потерь)`);
  results.cases[cid].full = { overlaps: r.stats.overlaps, rendered: r.stats.rendered, demoted: r.stats.demoted, leaders: r.stats.leaders };
  console.log(`C2 PASS ${cid}: full-predicate overlaps=0 rendered=${r.stats.rendered}/${places.length} leaders=${r.stats.leaders}`);
  pass++;
}

// C3 — честность отчёта демотации/сокрытий: 30 подписей в одной точке
{
  const swarm = Array.from({ length: 30 }, (_, i) => P(`s${i}`, `Место ${i}`, 500, 500, i < 3 ? 0 : 2));
  const r = solve(swarm, { mode: 'full', markerR: 2, frame: { w: 640, h: 480 } });
  assert.equal(r.demoted.length, r.stats.demoted, 'C3: demoted report mismatch');
  assert.equal(r.hidden.length, r.stats.hidden, 'C3: hidden report mismatch');
  for (const id of r.hidden) assert.ok(r.demoted.includes(id), `C3: hidden ${id} not in demoted`);
  for (const id of r.hidden) assert.ok(!swarm.slice(0, 3).some(s => s.id === id), 'C3: named must not be silently hidden');
  assert.equal(r.stats.overlaps, 0, 'C3: rendered must be clean');
  results.cases['swarm-30'] = { demoted: r.stats.demoted, hidden: r.stats.hidden, attention: r.stats.attention, rendered: r.stats.rendered, overlaps: r.stats.overlaps };
  console.log(`C3 PASS swarm-30: rendered=${r.stats.rendered} demoted=${r.stats.demoted} hidden=${r.stats.hidden} attention=${r.stats.attention} (named preserved)`);
  pass++;
}

// C4 — кластер-бейдж ⊕N и распаковка (P-8 п.5): jerusalem 8 → ⊕8, распаковка проходит предикат
{
  const badge = clusterBadge(JERUSALEM, 'jerusalem-cluster');
  assert.equal(badge.label, '⊕8', 'C4: badge count');
  assert.equal(badge.r, KA3 && 26, 'C4: CLUSTER_R');
  const un = unpackCluster(JERUSALEM, { mode: 'label-only' });
  assert.equal(un.stats.overlaps, 0, 'C4: unpack overlaps');
  results.cases['cluster-badge'] = { badge: badge.label, unpackOverlaps: un.stats.overlaps, unpackLeaders: un.stats.leaders };
  console.log(`C4 PASS cluster-badge: ${badge.label}, unpack overlaps=0 leaders=${un.stats.leaders}`);
  pass++;
}

// C5 — полный реестр 144 мест (опционально): 0 пересечений, выноски ≤ 23 (волна 5)
const regIdx = process.argv.indexOf('--registry');
if (regIdx >= 0 && process.argv[regIdx + 1]) {
  const dir = process.argv[regIdx + 1];
  const MAPS = ['avraam', 'ishod', 'pavel', 'revelation', 'melachim', 'shvatim', 'yeshua', 'shoftim', 'maccabim', 'early-church', 'nachalo'];
  const agg = { places: 0, baseline: 0, p8: 0, leaders: 0, maps: {} };
  for (const m of MAPS) {
    const f = path.join(dir, `${m}.json`);
    if (!fs.existsSync(f)) { agg.maps[m] = 'missing'; continue; }
    const d = JSON.parse(fs.readFileSync(f, 'utf8'));
    const places = (d.places ?? []).filter(p => 'x' in p && 'y' in p)
      .map(p => P(p.id ?? '?', p.name ?? p.id ?? '?', +p.x, +p.y));
    if (!places.length) continue;
    const bOv = countOverlaps(baselineModel(places));
    const r = solve(places, { mode: 'label-only' });
    assert.equal(r.stats.overlaps, 0, `C5 ${m}: p8 overlaps ${r.stats.overlaps}`);
    agg.places += places.length;
    agg.baseline += bOv; agg.p8 += r.stats.overlaps; agg.leaders += r.stats.leaders;
    agg.maps[m] = { places: places.length, baseline: bOv, p8: r.stats.overlaps, leaders: r.stats.leaders };
  }
  assert.ok(agg.places >= 140 && agg.places <= 150, `C5: registry places ${agg.places} != ~144`);
  assert.ok(agg.leaders <= 23, `C5: leaders ${agg.leaders} > 23`);
  results.registry = agg;
  console.log(`C5 PASS registry: places=${agg.places} baseline=${agg.baseline} p8=${agg.p8} leaders=${agg.leaders}`);
  pass++;
} else {
  console.log('C5 SKIP registry (нет --registry <dir>; полный реестр — внешние данные Product)');
}

fs.mkdirSync('research', { recursive: true });
fs.writeFileSync('research/p1-test-results.json', JSON.stringify(results, null, 2));
console.log(`ALL PASS (${pass} groups) → research/p1-test-results.json`);
