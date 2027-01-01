#!/usr/bin/env node
/**
 * engine-v2-audit.mjs — аудит ТЕКУЩЕЙ label-модели v2 map-engine.js (v0.53, §11 P-8/P-9)
 * против измеренных альтернатив (волны 4–5): legacy l/r, P-8 solved-leaders.
 * arena-084415e4 (HEB), волна 17, 2026-12-15.
 *
 * Модель движка (map-engine.js:2779–2830): anchor = place.labelAnchor || (side l→w, r→e);
 * ANCHOR_POS фиксированные смещения; textWidth = len·font·0.6; legacy-сдвиг +12 при
 * соседе |dx|<100,|dy|<16 той же стороны (только legacy-места); авторская выноска
 * place.leader{dx,dy}; безопасная сеть — declutter (скрытие ранжированием, GAP=3).
 * НЕТ: решённых выносок (кольцевая эскалация), общего предиката KA-3, бейджей ⊕N.
 *
 * Usage: node engine-v2-audit.mjs --registry <dir с 11 route.json> [--json out.json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { solve, countOverlaps, rectFor, overlaps, baselineModel } from './p8-solver.mjs';

const args = process.argv.slice(2);
const get = n => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : null; };
const dir = get('registry');
if (!dir) { console.error('usage: node engine-v2-audit.mjs --registry <dir>'); process.exit(2); }
const MAPS = ['avraam', 'ishod', 'pavel', 'revelation', 'melachim', 'shvatim', 'yeshua', 'shoftim', 'maccabim', 'early-church', 'nachalo'];

const FONT = 18.5, CHAR_W = 0.6, ROW_H = FONT + 2, GAP = 3;
const ANCHOR_POS = {
  e: { x: 14, y: 4, ta: 'start' }, w: { x: -14, y: 4, ta: 'end' },
  n: { x: 0, y: -12, ta: 'middle' }, s: { x: 0, y: 20, ta: 'middle' },
  ne: { x: 10, y: -8, ta: 'start' }, nw: { x: -10, y: -8, ta: 'end' },
  se: { x: 10, y: 16, ta: 'start' }, sw: { x: -10, y: 16, ta: 'end' },
};

function v2Place(p) {
  const side = p.side || 'r';
  const anchor = p.labelAnchor || (side === 'l' ? 'w' : 'e');
  const ap = ANCHOR_POS[anchor] || ANCHOR_POS.e;
  let lx = ap.x, ly = ap.y;
  return { id: p.id, text: p.name || p.id, x: +p.x, y: +p.y, anchor, lx, ly, ta: ap.ta, hasLA: !!p.labelAnchor, leader: p.leader && typeof p.leader.dx === 'number' ? p.leader : null };
}

function v2Layout(places) {
  const v2 = places.map(v2Place);
  for (const q of v2) {
    if (!q.hasLA) {
      const near = v2.filter(op => op.id !== q.id && !op.hasLA &&
        Math.abs(op.x - q.x) < 100 && Math.abs(op.y - q.y) < 16 &&
        (op.anchor === q.anchor));
      if (near.length > 0) q.ly += 12;
    }
    if (q.leader) { q.lx += q.leader.dx; q.ly += q.leader.dy; }
  }
  return v2.map(q => {
    const cx = q.x + q.lx, cy = q.y + q.ly;
    return { ...q, rect: rectFor(q.text, cx, cy, q.ta, CHAR_W * FONT, ROW_H) };
  });
}

function declutterSim(items) {
  // приближение: ранжирование (авторские labelAnchor выше), жадное скрытие при коллизии GAP
  const sorted = [...items].sort((a, b) => (b.hasLA ? 1 : 0) - (a.hasLA ? 1 : 0));
  const kept = [], hidden = [];
  for (const it of sorted) {
    if (kept.some(k => overlaps(it.rect, k.rect, GAP))) hidden.push(it.id);
    else kept.push(it);
  }
  return { kept, hidden };
}

const agg = { places: 0, v2Pairs: 0, v2Hidden: 0, legacyPairs: 0, p8Pairs: 0, p8Leaders: 0, maps: {} };
for (const m of MAPS) {
  const f = path.join(dir, `${m}.json`);
  if (!fs.existsSync(f)) { agg.maps[m] = 'missing'; continue; }
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  const places = (d.places ?? []).filter(p => 'x' in p && 'y' in p);
  const laid = v2Layout(places);
  const v2Pairs = countOverlaps(laid.map(q => q.rect), GAP);
  const { hidden } = declutterSim(laid);
  const plain = places.map(p => ({ id: p.id, text: p.name || p.id, x: +p.x, y: +p.y }));
  const legacyPairs = countOverlaps(baselineModel(plain));
  const r = solve(plain, { mode: 'label-only' });
  agg.places += places.length;
  agg.v2Pairs += v2Pairs; agg.v2Hidden += hidden.length;
  agg.legacyPairs += legacyPairs;
  agg.p8Pairs += r.stats.overlaps; agg.p8Leaders += r.stats.leaders;
  agg.maps[m] = { places: places.length, v2Pairs, v2Hidden: hidden.length, legacyPairs, p8Leaders: r.stats.leaders };
  console.log(`${m.padEnd(13)} places=${String(places.length).padStart(2)} legacyPairs=${String(legacyPairs).padStart(2)} v2Pairs=${String(v2Pairs).padStart(2)} v2Hidden=${String(hidden.length).padStart(2)} p8Leaders=${r.stats.leaders}`);
}
console.log(`TOTAL places=${agg.places} legacyPairs=${agg.legacyPairs} v2Pairs=${agg.v2Pairs} v2Hidden=${agg.v2Hidden} p8(0 pairs) leaders=${agg.p8Leaders}`);
if (get('json')) fs.writeFileSync(get('json'), JSON.stringify({ audit: 'engine-v2', ts: new Date().toISOString(), agg }, null, 2));
