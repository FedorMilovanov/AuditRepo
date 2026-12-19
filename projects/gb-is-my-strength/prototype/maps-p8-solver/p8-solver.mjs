/**
 * p8-solver.mjs — P1 общий solver-модуль модели подписей P-8 (MAPS-P8-RUNTIME-SPEC §2, фаза P1).
 * arena-084415e4 (HEB), волна 15, 2026-12-12. Stage: MODULE (Prototype Lab) — эталон для
 * переноса в Product (`karty/_engine/map-engine.js` + общий гейт с `scripts/atlas-labels.js`),
 * НЕ Product-код и не UI.
 *
 * Алгоритм — детерминированный порт experiment.py/registry-run.py (волны 4–5) с предикатом
 * коллизий KA-3 (волна 7; CHAR_W=0.62, PAD=2, label↔marker, label↔коридор маршрута, кадр).
 * Режимы: 'label-only' (регрессионный якорь волн 4–5, метрика 0.58·font) и 'full'
 * (спецификация §2.3, метрика CHAR_W=0.62). Выноска РЕШАЕТСЯ кольцевой эскалацией,
 * фиксированных смещений недостаточно (измерено волной 4).
 */

import { compareLabelPriority } from './vendor/label-priority.mjs';

// ——— Константы (источник: MAPS-P8-RUNTIME-SPEC §2; atlas-labels.js KA-3) ———
export const KA3 = Object.freeze({
  CHAR_W: 0.62,        // множитель ширины символа (та же метрика, что в KA-3)
  PAD: 2,              // label↔label
  MARKER_PAD: 2,       // label↔маркер (markerR + 2)
  ROUTE_BUFFER: 6,     // label↔коридор маршрута
  ROUTE_CORRIDOR: 0.45, // + 0.45 · радиус
  FRAME: 4,            // поля кадра
  FONT_FAR: 22,        // ЗАКОН КЕГЛЯ: far
  FONT_MID: 18.5,      // ЗАКОН КЕГЛЯ: mid
});
export const CLUSTER_R = 26;        // радиус бейджа ⊕N
export const FAR_RING_BASE = 2.6;   // дальний ряд 2.6× радиально (KA-3)
export const RINGS = Object.freeze([1.0, 2.25, 3.75, 5.5, 7.5, 10.0]); // эскалация выноски
export const PAD_X = 8.0;           // базовое смещение якоря (единицы карты)

// Режим волн 4–5 (регрессионный якорь измерений)
export const LEGACY = Object.freeze({
  CHAR_W_FACTOR: 0.58, FONT: 18.5, ROW_H: 14.0, PAD_X: 8.0, SHIFT: 12.0,
  PRED_DX: 100.0, PRED_DY: 16.0,
});

// P-8 якоря: (имя, dx, dy, text-align) — порядок значим для детерминированных ничьих
export const ANCHORS = Object.freeze([
  { name: 'E', dx: 1, dy: 0, align: 'start' },
  { name: 'W', dx: -1, dy: 0, align: 'end' },
  { name: 'N', dx: 0, dy: -1, align: 'middle' },
  { name: 'S', dx: 0, dy: 1, align: 'middle' },
  { name: 'NE', dx: 1, dy: -0.75, align: 'start' },
  { name: 'NW', dx: -1, dy: -0.75, align: 'end' },
  { name: 'SE', dx: 1, dy: 0.75, align: 'start' },
  { name: 'SW', dx: -1, dy: 0.75, align: 'end' },
]);

// ——— Геометрия ———
export function textWidth(text, charW) {
  return charW * [...String(text)].length; // code points, не UTF-16 units
}

export function rectFor(text, x, y, align, charW, rowH) {
  const w = textWidth(text, charW);
  const x0 = align === 'start' ? x : align === 'end' ? x - w : x - w / 2;
  return { x0, y0: y - rowH / 2, x1: x0 + w, y1: y + rowH / 2 };
}

export function overlaps(a, b, pad = 0) {
  return !(a.x1 + pad <= b.x0 || b.x1 + pad <= a.x0 || a.y1 + pad <= b.y0 || b.y1 + pad <= a.y0);
}

export function hitsMarker(rect, px, py, markerR, pad = KA3.MARKER_PAD) {
  const cx = Math.max(rect.x0, Math.min(px, rect.x1));
  const cy = Math.max(rect.y0, Math.min(py, rect.y1));
  return Math.hypot(px - cx, py - cy) < markerR + pad;
}

export function hitsCorridor(rect, seg, buffer) {
  // минимальное расстояние осевой линии маршрута до ректа < buffer
  const { x1, y1, x2, y2 } = seg;
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t;
    const cx = Math.max(rect.x0, Math.min(px, rect.x1));
    const cy = Math.max(rect.y0, Math.min(py, rect.y1));
    if (Math.hypot(px - cx, py - cy) < buffer) return true;
  }
  return false;
}

export function outsideFrame(rect, frame, margin = KA3.FRAME) {
  return rect.x0 < margin || rect.y0 < margin || rect.x1 > frame.w - margin || rect.y1 > frame.h - margin;
}

export function countOverlaps(rects, pad = 0) {
  let n = 0;
  for (let i = 0; i < rects.length; i++)
    for (let j = i + 1; j < rects.length; j++)
      if (overlaps(rects[i], rects[j], pad)) n++;
  return n;
}

// ——— baseline: задокументированная legacy-модель движка (l/r + один бинарный сдвиг) ———
export function baselineModel(places) {
  const placed = [];
  for (const p of places) {
    const rect = rectFor(p.text, p.x + PAD_X, p.y, 'start', LEGACY.CHAR_W_FACTOR * LEGACY.FONT, LEGACY.ROW_H);
    let shifted = false;
    for (const q of placed) {
      if (Math.abs((rect.x0 + rect.x1) / 2 - (q.rect.x0 + q.rect.x1) / 2) < LEGACY.PRED_DX &&
          Math.abs(p.y - (q.rect.y0 + q.rect.y1) / 2) < LEGACY.PRED_DY) {
        rect.y0 += LEGACY.SHIFT; rect.y1 += LEGACY.SHIFT;
        shifted = true;
        break; // бинарный сдвиг — один раз
      }
    }
    placed.push({ rect, shifted });
  }
  return placed.map(q => q.rect);
}

// ——— Основной solver P-8 ———
/**
 * @param {Array<{id,text,x,y,rank?}>} places
 * @param {object} opts — mode: 'label-only' | 'full'; metrics: {charW,rowH}; markerR;
 *   corridors: [{x1,y1,x2,y2}]; frame: {w,h}; rings: number[]
 * @returns {{placements, stats, demoted, hidden}}
 */
export function solve(places, opts = {}) {
  const mode = opts.mode ?? 'full';
  const font = opts.font ?? KA3.FONT_MID;
  const charW = opts.charW ?? (mode === 'label-only' ? LEGACY.CHAR_W_FACTOR * LEGACY.FONT : KA3.CHAR_W * font);
  const rowH = opts.rowH ?? (mode === 'label-only' ? LEGACY.ROW_H : font + 2); // KA-3: h = font + 2
  const markerR = opts.markerR ?? 2;
  const corridors = opts.corridors ?? [];
  const frame = opts.frame ?? null;
  // label-only: кольца волн 4–5 (регрессионный якорь); full: эскалация «до чистой раскладки»
  // (спецификация §2.2; пространство выносок KA-3 измерено до 352 ед.)
  const rings = opts.rings ?? (mode === 'label-only' ? RINGS : [1.0, 2.25, 3.75, 5.5, 7.5, 10.0, 13, 16, 20, 25]);
  // полный режим: канонический компаратор Atlas-Ledger (vendor/label-priority.mjs):
  // isActive → rank (focus 0/context 1/other 2/waypoint 3/annotation 4) → area; стабильные ничьи
  const order = (opts.priority ?? mode === 'full')
    ? [...places]
        .map(p => ({ ...p, area: textWidth(p.text, charW) * rowH }))
        .sort(compareLabelPriority)
        .map(({ area, ...p }) => p)
    : places;

  const collisions = (rect, accepted) => {
    let n = 0;
    for (const q of accepted) if (overlaps(rect, q.rect, mode === 'full' ? KA3.PAD : 0)) n++;
    if (mode === 'full') {
      for (const p of places) if (hitsMarker(rect, p.x, p.y, markerR)) n++;
      for (const seg of corridors) if (hitsCorridor(rect, seg, KA3.ROUTE_BUFFER + KA3.ROUTE_CORRIDOR * markerR)) n++;
      if (frame && outsideFrame(rect, frame)) n++;
    }
    return n;
  };

  const accepted = [];   // рендерятся: 0 коллизий
  const demoted = [], hidden = [], attention = [];

  for (const p of order) {
    let best = null;
    let ringBest = null;
    for (const mult of rings) {
      ringBest = null;
      for (const a of ANCHORS) {
        const ax = p.x + a.dx * PAD_X * mult, ay = p.y + a.dy * PAD_X * mult;
        const rect = rectFor(p.text, ax, ay, a.align, charW, rowH);
        const ov = collisions(rect, accepted);
        const leaderLen = (a.name === 'E' || a.name === 'W') && mult === 1.0
          ? 0 : Math.hypot(a.dx * PAD_X * mult, a.dy * PAD_X * mult);
        const score = [ov, leaderLen];
        if (ringBest === null || score[0] < ringBest.score[0] ||
            (score[0] === ringBest.score[0] && score[1] < ringBest.score[1])) {
          ringBest = { score, rect, anchor: a.name, leaderLen };
        }
      }
      if (ringBest.score[0] === 0) { best = ringBest; break; }
    }
    if (best === null) best = ringBest; // минимальный вред fallback (измеряется честно)
    const rec = { id: p.id, text: p.text, x: p.x, y: p.y, rect: best.rect, anchor: best.anchor, leader: best.leaderLen > 0, leaderLen: best.leaderLen, rank: p.rank ?? 2, collisions: best.score[0] };
    if (best.score[0] === 0) {
      accepted.push(rec);
    } else {
      // §2.4 демотация far→mid→close→detail: не встало чисто на этом зуме — не рендерится
      demoted.push(p.id);
      if (rec.rank <= 1) attention.push(p.id); // focus/context («именованные r1/r2») — только со следом в отчёте
      else hidden.push(p.id);
    }
  }

  return {
    placements: accepted,
    demoted, hidden, attention,
    stats: {
      labels: places.length,
      rendered: accepted.length,
      overlaps: countOverlaps(accepted.map(q => q.rect), mode === 'full' ? KA3.PAD : 0),
      leaders: accepted.filter(q => q.leader).length,
      leaderLengths: accepted.filter(q => q.leader).map(q => Math.round(q.leaderLen * 10) / 10),
      demoted: demoted.length,
      hidden: hidden.length,
      attention: attention.length,
    },
  };
}

// ——— Кластер-бейдж ⊕N (P-8 п.5 / фаза P3) ———
export function clusterBadge(places, clusterId) {
  const cx = places.reduce((s, p) => s + p.x, 0) / places.length;
  const cy = places.reduce((s, p) => s + p.y, 0) / places.length;
  return { clusterId, cx, cy, r: CLUSTER_R, count: places.length, label: `⊕${places.length}` };
}

export function unpackCluster(places, opts) {
  return solve(places, opts); // распаковка обязана пройти полный предикат — solve уже его применяет
}
