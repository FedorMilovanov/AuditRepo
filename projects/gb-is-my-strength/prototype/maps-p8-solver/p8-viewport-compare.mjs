#!/usr/bin/env node
/**
 * p8-viewport-compare.mjs — HEB wave-23 (2026-12-18).
 *
 * Решение «28 имён vs 23 выноски» (волна 17) на РЕАЛЬНОЙ browser-геометрии:
 * для каждого из 8 вьюпортов Avraam-матрицы сравниваем три политики подписей
 * при одинаковых резервах контролов и метрике коллизий GAP=3/EDGE=0.5:
 *
 *   A) engine-якоря (текущий MapEngine): авторские якоря + зеркало + declutter;
 *   B) P-8 solved-12: детерминированный кандидатный набор (8 направлений ×
 *      5 радиусов) для тех же 12 overview-подписей + выноска при r≥24;
 *   C) P-8 solved-all: то же для всех 25 имён (22 места + 3 waypoint) —
 *      политика «показывать имена, а не прятать» (сторона «28 имён»).
 *
 * Аннотации базовой географии (10 топонимов base.svg) везде фоновый слой:
 * уступают подписям (rank 4), считаются отдельно.
 *
 * Usage: node p8-viewport-compare.mjs --route <route.json> --base <base.svg> [--charw 0.64] [--reserve-scale 0.6]
 */

import fs from 'node:fs';
import {
  ENGINE, MATRIX, layoutReserves, cameraFor, extractBaseTexts,
  routeCaptionItems, itemBox, textBox, declutterPass,
} from './viewport-declutter-model.mjs';

const GAP = ENGINE.GAP, EDGE = ENGINE.EDGE;

function makeFits(reserves, W, H) {
  return (box) => {
    if (box.left < EDGE || box.top < EDGE || box.right > W - EDGE || box.bottom > H - EDGE) return false;
    for (const r of reserves) {
      if (box.right > r.left - GAP && box.left < r.right + GAP && box.bottom > r.top - GAP && box.top < r.bottom + GAP) return false;
    }
    return true;
  };
}
const collides = (box, accepted) => accepted.some(o =>
  Math.min(o.right, box.right) - Math.max(o.left, box.left) > -GAP &&
  Math.min(o.bottom, box.bottom) - Math.max(o.top, box.top) > -GAP);

const DIRS = {
  e: [1, 0], w: [-1, 0], n: [0, -1], s: [0, 1],
  ne: [0.7, -0.7], nw: [-0.7, -0.7], se: [0.7, 0.7], sw: [-0.7, 0.7],
};

// Предпочтение направлений: авторский якорь первым, затем компасный порядок.
function dirPreference(item) {
  const authored = item.anchorDir || 'e';
  const rest = ['e', 'w', 'n', 's', 'ne', 'nw', 'se', 'sw'].filter(d => d !== authored);
  return [authored, ...rest];
}

// Кандидатные позиции P-8: 8 направлений × радиусы, плита снаружи маркера.
function candidateBoxes(item, cam, charW) {
  const sx = (item.mx - cam.x) * cam.s, sy = (item.my - cam.y) * cam.s;
  const room = item.text.length * item.font * charW + ENGINE.PLATE_PAD;
  const h = item.bgH;
  const out = [];
  for (const dir of dirPreference(item)) {
    const [ux, uy] = DIRS[dir];
    for (const r of [16, 24, 36, 52, 70]) {
      const px = sx + ux * r, py = sy + uy * r;
      let left, top;
      if (dir === 'e') { left = px; top = py - h / 2; }
      else if (dir === 'w') { left = px - room; top = py - h / 2; }
      else if (dir === 'n') { left = px - room / 2; top = py - h; }
      else if (dir === 's') { left = px - room / 2; top = py; }
      else if (ux > 0 && uy < 0) { left = px; top = py - h; }        // ne
      else if (ux < 0 && uy < 0) { left = px - room; top = py - h; } // nw
      else if (ux > 0 && uy > 0) { left = px; top = py; }            // se
      else { left = px - room; top = py; }                            // sw
      out.push({ box: { left, top, right: left + room, bottom: top + h }, leader: r >= 24, dir, r });
    }
  }
  return out;
}

// Жадный решатель P-8 (детерминированный кандидатный набор — как рекомендация
// handover reverify: сначала малый набор, не отжиг).
function solveP8(items, cam, reserves, W, H, charW) {
  const fits = makeFits(reserves, W, H);
  const order = items.map(item => {
    const box = itemBox(item, cam, W, H, charW, false);
    return { item, area: (box.right - box.left) * (box.bottom - box.top) };
  });
  order.sort((a, b) => a.item.rank - b.item.rank || b.area - a.area);
  const accepted = [];
  const result = new Map();
  let leaders = 0;
  for (const { item } of order) {
    let placed = false;
    for (const cand of candidateBoxes(item, cam, charW)) {
      if (fits(cand.box) && !collides(cand.box, accepted)) {
        accepted.push(cand.box);
        result.set(item.kind + ':' + item.id, { status: cand.leader ? 'leader' : 'direct', dir: cand.dir, r: cand.r });
        if (cand.leader) leaders += 1;
        placed = true;
        break;
      }
    }
    if (!placed) result.set(item.kind + ':' + item.id, { status: 'hidden' });
  }
  return { result, accepted, leaders };
}

function runVariant(name, captions, annotations, cam, reserves, W, H, charW, useP8) {
  let verdicts, leaders = 0, placements = null;
  if (useP8) {
    const solved = solveP8(captions, cam, reserves, W, H, charW);
    leaders = solved.leaders;
    placements = Object.fromEntries([...solved.result.entries()].map(([k, v]) => [k, v.status === 'hidden' ? { status: 'hidden' } : { status: v.status, dir: v.dir, r: v.r }]));
    // аннотации — фоновый слой: авторские позиции, уступают решённым подписям
    verdicts = new Map();
    const fits = makeFits(reserves, W, H);
    for (const t of annotations) {
      const box = textBox(t, cam, W, H, charW);
      if (box.right - box.left <= 1 || box.bottom - box.top <= 1) { verdicts.set('ann:' + t.text.slice(0, 24), 'unprocessed'); continue; }
      const key = 'ann:' + t.text.slice(0, 24);
      if (fits(box) && !collides(box, solved.accepted)) { solved.accepted.push(box); verdicts.set(key, 'visible'); }
      else verdicts.set(key, 'hidden');
    }
    for (const [k, v] of solved.result) verdicts.set(k, v.status);
  } else {
    const candidates = [];
    for (const it of captions) {
      candidates.push({
        key: it.kind + ':' + it.id, rank: it.rank, isActive: 1, canMirror: it.canMirror,
        box: itemBox(it, cam, W, H, charW, false),
        mirrorBox: it.canMirror ? itemBox(it, cam, W, H, charW, true) : null,
      });
    }
    for (const t of annotations) {
      if (t.hidden || !t.positioned) continue;
      candidates.push({ key: 'ann:' + t.text.slice(0, 24), rank: 4, isActive: 1, canMirror: false, box: textBox(t, cam, W, H, charW), mirrorBox: null });
    }
    verdicts = declutterPass(candidates, reserves, W, H);
  }
  const namesVisible = captions.filter(c => {
    const v = verdicts.get(c.kind + ':' + c.id);
    return v === 'visible' || v === 'visible-mirrored' || v === 'leader' || v === 'anchor-kept' || v === 'direct';
  }).length;
  const namesHidden = captions.filter(c => {
    const v = verdicts.get(c.kind + ':' + c.id);
    return v === 'hidden';
  }).map(c => c.id);
  const geoKept = annotations.filter(t => {
    const v = verdicts.get('ann:' + t.text.slice(0, 24));
    return v === 'visible' || v === 'visible-mirrored';
  }).length;
  return { variant: name, namesVisible, namesTotal: captions.length, namesHidden, leaders, geoKept, placements };
}

// ── CLI ──
if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  const arg = (k) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : null; };
  const route = JSON.parse(fs.readFileSync(arg('route'), 'utf8'));
  const baseTexts = extractBaseTexts(fs.readFileSync(arg('base'), 'utf8'));
  const charW = Number(arg('charw') || 0.64);
  const reserveScale = Number(arg('reserve-scale') || 0.6);
  const annotations = baseTexts.filter(t => !t.hidden && t.positioned);
  const items12 = routeCaptionItems(route);                    // 9 place + 3 wp
  const itemsAll = routeCaptionItems(route, { allPlaces: true }); // 22 place + 3 wp

  const report = { generated: '2026-12-18', charW, reserveScale, viewports: [] };
  console.log(`items: overview=${items12.length}, all=${itemsAll.length}, annotations=${annotations.length}\n`);
  console.log('| viewport | A engine (12) | B P-8 solved-12 | C P-8 solved-all (25) | leaders B/C |');
  console.log('|---|---|---|---|---|');
  for (const vp of MATRIX) {
    const cam = cameraFor(route, vp.w, vp.h);
    const reserves = layoutReserves(vp.w, vp.h, reserveScale);
    const a = runVariant('A-engine', items12, annotations, cam, reserves, vp.w, vp.h, charW, false);
    const b = runVariant('B-solved12', items12, annotations, cam, reserves, vp.w, vp.h, charW, true);
    const c = runVariant('C-solved25', itemsAll, annotations, cam, reserves, vp.w, vp.h, charW, true);
    console.log(`| ${vp.id} | ${a.namesVisible}/${a.namesTotal} (geo ${a.geoKept}) | ${b.namesVisible}/${b.namesTotal} (geo ${b.geoKept}) | ${c.namesVisible}/${c.namesTotal} (geo ${c.geoKept}) | ${b.leaders}/${c.leaders} |`);
    report.viewports.push({ id: vp.id, w: vp.w, h: vp.h, a, b, c });
  }
  const out = arg('out');
  if (out) { fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n'); console.log(`\nwritten ${out}`); }
}
