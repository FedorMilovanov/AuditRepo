#!/usr/bin/env node
/**
 * viewport-declutter-model.mjs — HEB wave-22 (2026-12-18).
 *
 * Viewport-aware модель runtime-declutter MapEngine против реальной матрицы
 * Avraam-reference-baseline (8 viewports, snapshot Product `43fc2d9af`).
 *
 * Scope: честная модель того, что делает движок, НЕ вторая реализация Product.
 * Воспроизводит по документированным фактам engine blob `213fe2b7` (снапшота
 * 43fc2d9af) и его данных:
 *   1) камера: clampViewAround(meta.viewport_init / mobile_viewport_init ≤560px),
 *      h = w·(canvasH/canvasW), паддинги padX=450/padY=380, canvas = вьюпорт
 *      (страница: #stage position:fixed inset:0);
 *   2) подписи экран-анкерные (`data-screen-anchor` + scale(1/s)) → постоянный
 *      CSS-размер (шрифт 10/8px place, 11px waypoint), ПОЗИЦИИ сжимаются с s;
 *   3) declutterPlaceLabels: точный проход (GAP=3px, EDGE=0.5px, fitPlate
 *      width=len·font·charW+8, зеркало, anchor-keep, sort isActive→rank→area);
 *   4) резервы контролов из CSS движка (таблица позиций desktop/mobile);
 *   5) композиция счётчика baseline (`svg text`, isVisible): компас N/S/E/W
 *      (4, не участвуют в declutter) + элементы после declutter; метки этапов
 *      `.me-route-label` в DOM есть, но CSS display:none → не считаются.
 *
 * Ground truth (Atlas-Ledger `maps/README.md` @ `1837bbe3c`, Chromium 158):
 *   1920×1080:20  1440×900:20  1366×768:18  1024×768:18
 *   430×932:16  390×844:16  360×800:15  360×740:15
 *
 * Usage:
 *   node viewport-declutter-model.mjs --route <route.json> --base <base.svg> [--charw 0.55]
 *   node viewport-declutter-model.mjs --route … --base … --calibrate
 */

import fs from 'node:fs';

// ── Константы движка (provenance: map-engine.js blob 213fe2b7 @ 43fc2d9af) ──
export const ENGINE = Object.freeze({
  W0: 1900, H0: 1430, padX: 450, padY: 380,
  GAP: 3, EDGE: 0.5,
  MOBILE_MAX_W: 560,                       // matchMedia('(max-width:560px)')
  // ANCHOR_POS из Label-модели v2 (§11 P-8), map-engine.js ~2778
  ANCHOR_POS: {
    e: { x: 14, y: 4, ta: 'start' }, w: { x: -14, y: 4, ta: 'end' },
    n: { x: 0, y: -12, ta: 'middle' }, s: { x: 0, y: 20, ta: 'middle' },
    ne: { x: 10, y: -8, ta: 'start' }, nw: { x: -10, y: -8, ta: 'end' },
    se: { x: 10, y: 16, ta: 'start' }, sw: { x: -10, y: 16, ta: 'end' },
  },
  PLACE_FONT_FOCUS: 10, PLACE_FONT_OTHER: 8, WP_FONT: 11,
  BG_H: 14, WP_BG_H: 18, PLATE_PAD: 8,      // fitPlate: room=textLength+8
  // Компас создаётся (showCompass по умолчанию), НО CSS engine-43 line 1109
  // `.me-map #me-compass{display:none!important}` — его тексты не считаются.
  COMPASS_TEXTS: 0,
});

// ── Геометрия матрицы (avraam-reference-baseline.mjs VIEWPORTS) ──
export const MATRIX = Object.freeze([
  { id: 'desktop-1920x1080', w: 1920, h: 1080, visible: 20 },
  { id: 'desktop-1440x900', w: 1440, h: 900, visible: 20 },
  { id: 'desktop-1366x768', w: 1366, h: 768, visible: 18 },
  { id: 'tablet-1024x768', w: 1024, h: 768, visible: 18 },
  { id: 'mobile-430x932', w: 430, h: 932, visible: 16 },
  { id: 'mobile-390x844', w: 390, h: 844, visible: 16 },
  { id: 'mobile-360x800', w: 360, h: 800, visible: 15 },
  { id: 'mobile-360x740', w: 360, h: 740, visible: 15 },
]);

// ── Матрица резервов контролов (CSS движка: .me-zoom/.me-search/…; размеры
// текстозависимых элементов оценены по их CSS-правилам, тюнинг только через
// --reserve-scale, калибруется на 2 вьюпортах) ──
export function layoutReserves(W, H, reserveScale = 1) {
  const r = (x, y, w, h) => ({ left: x, top: y, right: x + w, bottom: y + h });
  const out = [];
  const mobile = W <= ENGINE.MOBILE_MAX_W;
  const S = reserveScale;
  if (mobile) {
    // .me-header{padding:8px} первый ряд 44px + stories margin-top:8 + chips 44
    out.push(r(8, 8, Math.max(96, W * 0.28), 44));               // me-back в первом ряду
    out.push(r(W - 112 - (W - 220 < 190 ? W - 220 : 190) + (W - 220 < 190 ? 0 : 0), 8, Math.min(190, Math.max(104, W - 220)), 44)); // me-search
    out.push(r(W - 60 - 44, 8, 44, 44));                          // me-theme-btn
    out.push(r(W - 8 - 44, 8, 44, 44));                           // me-share-btn
    out.push(r(8, 8 + 44 + 8, W - 16, 44));                       // me-stories (chips-ряд)
    out.push(r(8, H - 8 - 44, 4 * 44 + 3 * 4, 44));               // me-zoom (4×44, ряд)
    out.push(r(8, H - 8 - 26, W - 16, 26));                       // me-stages (полный ширина)
    out.push(r(W - 8 - 210 * S, H - 64 - 40, 210 * S, 40));       // me-layers (collapsed)
  } else {
    out.push(r(16, 12, 120, 44));                                 // me-back
    out.push(r(W - 116 - 150, 10, 150, 27));                      // me-search
    out.push(r(W - 62 - 44, 10, 44, 44));                         // me-theme-btn
    out.push(r(W - 10 - 44, 10, 44, 44));                         // me-share-btn
    const storiesW = Math.min(W - 690, 320 * S);
    if (storiesW > 20) out.push(r(W - 286 - storiesW, 10, storiesW, 44)); // me-stories
    out.push(r(W - 8 - 44, H / 2 - 94, 44, 188));                 // me-zoom (колонка 4×44)
    out.push(r(W - 8 - 300 * S, H - 8 - 26, 300 * S, 26));        // me-stages
    out.push(r(W - 8 - 220 * S, H - 40 - 44, 220 * S, 44));       // me-layers (collapsed)
  }
  return out;
}

// ── Камера (clampViewAround engine-43 ~1317) ──
export function cameraFor(route, W, H) {
  const meta = route.meta || {};
  const mobile = W <= ENGINE.MOBILE_MAX_W;
  const raw = mobile ? (meta.mobile_viewport_init || meta.viewport_init) : meta.viewport_init;
  const v = Array.isArray(raw) ? { cx: raw[0], cy: raw[1], w: raw[2] } : (raw || { cx: ENGINE.W0 / 2, cy: ENGINE.H0 / 2, w: ENGINE.W0 });
  const cx = Number(v.cx) || ENGINE.W0 / 2, cy = Number(v.cy) || ENGINE.H0 / 2;
  const w = Number(v.w) || ENGINE.W0;
  const aspect = H / W;
  const h = w * aspect;
  const clamp = (x, lo, hi) => Math.min(Math.max(x, Math.min(lo, hi)), Math.max(lo, hi));
  const yLo = -ENGINE.padY, yHi = ENGINE.H0 + ENGINE.padY - h;
  const y = yLo > yHi ? cy - h / 2 : clamp(cy - h / 2, yLo, yHi);
  const x = clamp(cx - w / 2, -ENGINE.padX, ENGINE.W0 + ENGINE.padX - w);
  return { x, y, w, h, s: Math.min(W / w, H / h), mobile };
}

// ── Разбор base.svg: тексты с абсолютными координатами (transform-aware) ──
function parseTransform(str) {
  let m = [1, 0, 0, 1, 0, 0];
  const mm = (a, b) => {
    const [a1, b1, c1, d1, e1, f1] = a, [a2, b2, c2, d2, e2, f2] = b;
    return [a1 * a2 + c1 * b2, b1 * a2 + d1 * b2, a1 * c2 + c1 * d2, b1 * c2 + d1 * d2, a1 * e2 + c1 * f2 + e1, b1 * e2 + d1 * f2 + f1];
  };
  for (const t of (str || '').matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
    const args = t[2].split(/[\s,]+/).filter(Boolean).map(Number);
    if (t[1] === 'translate') m = mm(m, [1, 0, 0, 1, args[0] || 0, args[1] || 0]);
    else if (t[1] === 'scale') m = mm(m, [args[0] ?? 1, 0, 0, args[1] ?? args[0] ?? 1, 0, 0]);
    else if (t[1] === 'rotate') {
      const a = (args[0] || 0) * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
      let r = [cos, sin, -sin, cos, 0, 0];
      if (args.length >= 3) r = mm(mm([1, 0, 0, 1, args[1], args[2]], r), [1, 0, 0, 1, -args[1], -args[2]]);
      m = mm(m, r);
    } else if (t[1] === 'matrix') m = mm(m, args);
  }
  return m;
}

export function extractBaseTexts(svgText, opts = {}) {
  const out = [];
  const bucket = opts.bucket || 'overview';
  // Правила CSS движка по бакетам (engine-43 ~1232–1248 + 1170):
  // overview прячет lbl-z1/lbl-z2/region-he + группы routeWaypoints/tradeRoutes/
  // coordGrid/star*; region — lbl-z2/region-he/coordGrid; detail — ничего из этого;
  // .lbl-overview показан только на overview.
  const RULES = {
    overview: {
      ids: new Set(['routeWaypoints', 'tradeRoutes', 'coordGrid', 'starDeep', 'starMid', 'starField', 'starMilky', 'starShoot', 'starMoriah']),
      cls: new Set(['lbl-z1', 'lbl-z2', 'region-he']),
    },
    region: { ids: new Set(['coordGrid']), cls: new Set(['lbl-z2', 'region-he', 'lbl-overview']) },
    detail: { ids: new Set(), cls: new Set(['lbl-overview']) },
  };
  const R = RULES[bucket] || RULES.overview;
  // Токенайзер: учитывает '>' внутри кавычек атрибутов и комментарии;
  // стек ведём только по <g>.
  const tokens = svgText.match(/<!--[\s\S]*?-->|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/g) || [];
  const stack = [{ m: [1, 0, 0, 1, 0, 0], id: null, hidden: false }];
  let cur = null;
  const attr = (s, name) => {
    const mm = new RegExp(name + '\\s*=\\s*"([^"]*)"').exec(s || '');
    return mm ? mm[1] : null;
  };
  const flush = () => {
    if (!cur) return;
    const { matrix, ...rest } = cur;
    const x = Number(rest.x), y = Number(rest.y);
    const hasXY = Number.isFinite(x) && Number.isFinite(y);
    out.push({ ...rest, x: hasXY ? x : 0, y: hasXY ? y : 0, matrix, positioned: hasXY });
    cur = null;
  };
  for (const tok of tokens) {
    if (tok.startsWith('<')) {
      const inner = tok.slice(1, tok.endsWith('/>') ? -2 : -1);
      const close = inner.startsWith('/');
      const body = close ? inner.slice(1) : inner;
      const name = (/^([A-Za-z][\w:-]*)/.exec(body) || [])[1];
      const attrs = body.slice((name || '').length);
      if (name === 'g') {
        if (close) { flush(); if (stack.length > 1) stack.pop(); }
        else {
          flush();
          const id = attr(attrs, 'id');
          const cls = (attr(attrs, 'class') || '').split(/\s+/).filter(Boolean);
          const style = attr(attrs, 'style') || '';
          const parent = stack[stack.length - 1];
          const hidden = parent.hidden || (id && R.ids.has(id)) || cls.some(c => R.cls.has(c)) || /display\s*:\s*none/.test(style) || false;
          stack.push({ m: compose(parent.m, parseTransform(attr(attrs, 'transform'))), id, hidden });
        }
      } else if (name === 'text') {
        if (close) flush();
        else if (!tok.endsWith('/>')) {
          flush();
          const parent = stack[stack.length - 1];
          const cls = (attr(attrs, 'class') || '').split(/\s+/).filter(Boolean);
          const style = attr(attrs, 'style') || '';
          cur = {
            x: attr(attrs, 'x'), y: attr(attrs, 'y'),
            font: Number(attr(attrs, 'font-size')) || 10,
            anchor: attr(attrs, 'text-anchor') || 'start',
            opacity: Number(attr(attrs, 'opacity') ?? 1),
            cls, gid: parent.id,
            hidden: parent.hidden || cls.some(c => R.cls.has(c)) || /display\s*:\s*none/.test(style),
            text: '', matrix: compose(parent.m, parseTransform(attr(attrs, 'transform'))),
          };
        }
      } else if (name === 'tspan' && !close && cur) {
        // tspan может нести собственные x/y — если у <text> их нет, берём первый tspan
        if (!cur.positioned) {
          const tx = attr(attrs, 'x'), ty = attr(attrs, 'y');
          if (tx !== null) cur.x = tx;
          if (ty !== null) cur.y = ty;
        }
      }
    } else if (cur) {
      cur.text += tok;
    }
  }
  flush();
  return out.map(o => ({
    ...o,
    text: o.text.replace(/&#160;|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(),
  })).filter(o => o.text);
}

function compose(m1, m2) {
  const [a1, b1, c1, d1, e1, f1] = m1, [a2, b2, c2, d2, e2, f2] = m2;
  return [a1 * a2 + c1 * b2, b1 * a2 + d1 * b2, a1 * c2 + c1 * d2, b1 * c2 + d1 * d2, a1 * e2 + c1 * f2 + e1, b1 * e2 + d1 * f2 + f1];
}

// ── Caption-модель v2 (якоря/лидеры/legacy-сдвиг — map-engine.js ~2775) ──
export function routeCaptionItems(route, opts = {}) {
  const allPlaces = Boolean(opts.allPlaces);
  const places = (route.places || []).filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
  const renderable = places;
  // overviewLabelIds: первый на этап (type!=='cand') + vis[0] + vis[-1]
  const oids = new Set(); const seenStages = new Set();
  for (const p of renderable) {
    if (Number.isInteger(p.stage) && !seenStages.has(p.stage) && p.type !== 'cand') { oids.add(p.id); seenStages.add(p.stage); }
  }
  if (renderable[0]) oids.add(renderable[0].id);
  if (renderable[renderable.length - 1]) oids.add(renderable[renderable.length - 1].id);

  const items = [];
  for (const p of renderable) {
    if (!allPlaces && !oids.has(p.id)) continue;      // detail-подписи CSS display:none
    const side = p.side || 'r';
    const anchor = p.labelAnchor || (side === 'l' ? 'w' : 'e');
    const ap = ENGINE.ANCHOR_POS[anchor] || ENGINE.ANCHOR_POS.e;
    let lx = ap.x, ly = ap.y;
    if (!p.labelAnchor) {
      const near = renderable.filter(op => op.id !== p.id && !op.labelAnchor &&
        Math.abs(op.x - p.x) < 100 && Math.abs(op.y - p.y) < 16 && (op.side || 'r') === side);
      if (near.length) ly += 12;
    }
    if (p.leader && Number.isFinite(p.leader.dx)) { lx += p.leader.dx; ly += p.leader.dy; }
    items.push({
      kind: 'place', id: p.id, text: p.name || '',
      mx: p.x, my: p.y, lx, ly, ta: ap.ta, anchorDir: anchor,
      font: ENGINE.PLACE_FONT_FOCUS,             // storyRole 'overview' → 10px
      bgH: ENGINE.BG_H, rank: 2, canMirror: ap.ta !== 'middle',
    });
  }
  for (const wp of (route.verified_waypoints || [])) {
    items.push({
      kind: 'wp', id: 'wp:' + wp.name, text: wp.name || '',
      mx: wp.x, my: wp.y, lx: 11, ly: 4, ta: 'start', anchorDir: 'e',
      font: ENGINE.WP_FONT, bgH: ENGINE.WP_BG_H, rank: 3, canMirror: true,
    });
  }
  return items;
}

// ── Box-модель (fitPlate: ширина = len·font·charW + 8) ──
export function itemBox(item, cam, W, H, charW, mirrored) {
  const s = cam.s;
  const sx = (item.mx - cam.x) * s, sy = (item.my - cam.y) * s;
  const lx = mirrored && item.ta !== 'middle' ? -item.lx : item.lx;
  const ta = mirrored ? (item.ta === 'middle' ? 'middle' : item.ta === 'end' ? 'start' : 'end') : item.ta;
  const room = item.text.length * item.font * charW + ENGINE.PLATE_PAD;
  let left;
  if (ta === 'middle') left = sx + lx - room / 2;
  else if (ta === 'end') left = sx + lx - room + 4;
  else left = sx + lx - 3;
  return {
    left, top: sy + item.ly - item.bgH + 3, right: left + room,
    bottom: sy + item.ly + 3, ta, mirrored,
  };
}

export function textBox(t, cam, W, H, charW) {
  // аннотации base.svg: map-пространство (масштабируется с view)
  const s = cam.s;
  const [a, b, c, d, e, f] = t.matrix;
  const px = (a * t.x + c * t.y + e - cam.x) * s, py = (b * t.x + d * t.y + f - cam.y) * s;
  const font = t.font * s;                       // НЕ screen-anchored: масштабируется
  const room = t.text.length * font * charW;
  let left;
  if (t.anchor === 'middle') left = px - room / 2;
  else if (t.anchor === 'end') left = px - room;
  else left = px;
  return { left, top: py - font * 0.85, right: left + room, bottom: py + font * 0.35 };
}

// ── Точный проход declutterPlaceLabels (engine-43 ~2058–2270) ──
export function declutterPass(candidates, reserves, W, H) {
  const GAP = ENGINE.GAP, EDGE = ENGINE.EDGE;
  const fits = (box) => {
    if (box.left < EDGE || box.top < EDGE || box.right > W - EDGE || box.bottom > H - EDGE) return false;
    for (const r of reserves) {
      if (box.right > r.left - GAP && box.left < r.right + GAP && box.bottom > r.top - GAP && box.top < r.bottom + GAP) return false;
    }
    return true;
  };
  const collides = (box, accepted) => accepted.some(o =>
    Math.min(o.right, box.right) - Math.max(o.left, box.left) > -GAP &&
    Math.min(o.bottom, box.bottom) - Math.max(o.top, box.top) > -GAP);
  const placeable = candidates.filter(c => c.box.right - c.box.left > 1 && c.box.bottom - c.box.top > 1);
  for (const c of placeable) c.area = (c.box.right - c.box.left) * (c.box.bottom - c.box.top);
  placeable.sort((a, b) => a.isActive - b.isActive || a.rank - b.rank || b.area - a.area);
  const accepted = [];
  const result = new Map();
  for (const c of placeable) {
    let box = c.box;
    if (fits(box) && !collides(box, accepted)) { accepted.push(box); result.set(c.key, 'visible'); continue; }
    if (c.canMirror && c.mirrorBox) {
      const mb = c.mirrorBox;
      if (fits(mb) && !collides(mb, accepted)) { accepted.push(mb); result.set(c.key, 'visible-mirrored'); continue; }
    }
    if (c.rank === 0 || c.isActive === 0) { accepted.push(box); result.set(c.key, 'anchor-kept'); continue; }
    result.set(c.key, 'hidden');
  }
  for (const c of candidates) if (!result.has(c.key)) result.set(c.key, 'unprocessed');  // sub-px
  return result;
}

export function semanticBucket(route, cam, W) {
  const cfg = (route.meta && route.meta.semantic_zoom) || {};
  const overviewMinW = Number(cfg.overview_min_w ?? cfg.overviewMinW) || ENGINE.W0 * 0.68;
  const detailMaxW = Number(cfg.detail_max_w ?? cfg.detailMaxW) || ENGINE.W0 * 0.34;
  const overviewMinDensity = Number(cfg.overview_min_units_per_pixel ?? cfg.overviewMinUnitsPerPixel) || 1.25;
  const detailMaxDensity = Number(cfg.detail_max_units_per_pixel ?? cfg.detailMaxUnitsPerPixel) || 0.72;
  if (cam.w >= overviewMinW) return 'overview';
  const upp = cam.w / W;
  if (upp >= overviewMinDensity) return 'overview';
  if (cam.w <= detailMaxW && upp <= detailMaxDensity) return 'detail';
  return 'region';
}

// ── Полная симуляция одного вьюпорта ──
export function simulate(route, baseTexts, W, H, opts = {}) {
  const charW = opts.charW ?? 0.55;
  const reserveScale = opts.reserveScale ?? 1;
  const cam = cameraFor(route, W, H);
  const bucket = opts.bucket || semanticBucket(route, cam, W);
  const reserves = layoutReserves(W, H, reserveScale);
  const items = routeCaptionItems(route, { allPlaces: bucket !== 'overview' });
  const candidates = [];
  for (const it of items) {
    const box = itemBox(it, cam, W, H, charW, false);
    const mirrorBox = it.canMirror ? itemBox(it, cam, W, H, charW, true) : null;
    candidates.push({ key: it.kind + ':' + it.id, rank: it.rank, isActive: 1, canMirror: it.canMirror, box, mirrorBox });
  }
  for (const t of baseTexts) {
    if (t.neverHidden) continue;                   // вне declutter (не [data-map-declutter-annotation])
    if (t.hidden || !t.positioned) continue;        // bucket CSS или не позиционирован
    const box = textBox(t, cam, W, H, charW);
    candidates.push({ key: 'ann:' + t.text.slice(0, 24), rank: 4, isActive: 1, canMirror: false, box, mirrorBox: null });
  }
  const verdicts = declutterPass(candidates, reserves, W, H);
  // Счётчик baseline: isVisible (≥0.5px, в пределах вьюпорта) + не hidden
  const counted = [];
  for (const c of candidates) {
    const b = c.box;
    const wBox = b.right - b.left, hBox = b.bottom - b.top;
    const inView = b.right > 0 && b.bottom > 0 && b.left < W && b.top < H;
    const vis05 = wBox > 0.5 && hBox > 0.5;
    const v = verdicts.get(c.key);
    if (inView && vis05 && v !== 'hidden') counted.push(c.key);
  }
  for (const t of baseTexts) {
    if (!t.neverHidden) continue;
    const b = textBox(t, cam, W, H, charW);
    if (b.right > 0 && b.bottom > 0 && b.left < W && b.top < H && b.right - b.left > 0.5 && b.bottom - b.top > 0.5) {
      counted.push('ann:' + t.text.slice(0, 24));
    }
  }
  return {
    viewport: `${W}x${H}`, bucket, view: cam, counted, hidden: [...verdicts.entries()].filter(([, v]) => v === 'hidden').map(([k]) => k),
    verdicts, visibleLabels: counted.length + ENGINE.COMPASS_TEXTS,
  };
}

// ── CLI ──
if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  const arg = (k) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : null; };
  const route = JSON.parse(fs.readFileSync(arg('route'), 'utf8'));
  const charW = Number(arg('charw') || 0.64);
  const reserveScale = Number(arg('reserve-scale') || 0.6);
  const bucketOpt = arg('bucket');   // overview|region|detail|auto (auto по умолчанию)
  const oneVp = arg('viewport');     // например 1440x900 — один прогон с деталями

  // Бакет нужен до разбора base.svg (правила видимости текстов зависят от него).
  const probeW = oneVp ? Number(oneVp.split('x')[0]) : MATRIX[0].w;
  const probeH = oneVp ? Number(oneVp.split('x')[1]) : MATRIX[0].h;
  const probeCam = cameraFor(route, probeW, probeH);
  const bucket = (!bucketOpt || bucketOpt === 'auto') ? semanticBucket(route, probeCam, probeW) : bucketOpt;
  // --base принимает список файлов через запятую: движок инлайнит вложенные
  // <image href="*.svg"> в #me-base-geo (inlineNestedBaseGeo), поэтому обёртка
  // вроде karty/ishod/base.svg = транзитивно география avraam/base.svg.
  const baseTexts = (arg('base') || '').split(',').filter(Boolean).flatMap((f, i) =>
    extractBaseTexts(fs.readFileSync(f, 'utf8'), { bucket }).map(t => ({ ...t, source: f, nested: i > 0 })));

  // --authority <pihahiroth-authority.json>: подписи коридоров (labelPos,
  // shortLabel, anchor middle, 8px) = [data-map-declutter-annotation]; плюс
  // страницная caption «Пи-Гахироф…» (384,846, 9px) — ВНЕ declutter (не item).
  const authPath = arg('authority');
  if (authPath) {
    const auth = JSON.parse(fs.readFileSync(authPath, 'utf8'));
    for (const c of (auth.corridors || [])) {
      baseTexts.push({
        x: c.labelPos[0], y: c.labelPos[1], font: 8, anchor: 'middle', opacity: 1,
        cls: [], gid: null, hidden: false, positioned: true, matrix: [1, 0, 0, 1, 0, 0],
        text: c.shortLabel,
      });
    }
    if (auth.placeId === 'pihahiroth') {
      baseTexts.push({
        x: 384, y: 846, font: 9, anchor: 'middle', opacity: 1,
        cls: [], gid: null, hidden: false, positioned: true, matrix: [1, 0, 0, 1, 0, 0],
        text: 'Пи-Гахироф — точное место не установлено', neverHidden: true,
      });
    }
    console.log(`authority: +${(auth.corridors || []).length} corridor labels${auth.placeId === 'pihahiroth' ? ' +1 page caption (вне declutter)' : ''}`);
  }
  console.log(`bucket=${bucket} | base texts: ${baseTexts.length} (visible@bucket: ${baseTexts.filter(t => !t.hidden).length})`);

  if (oneVp) {
    const [W, H] = oneVp.split('x').map(Number);
    const r = simulate(route, baseTexts, W, H, { charW, reserveScale, bucket });
    console.log(`\n${oneVp} → visibleLabels=${r.visibleLabels} (compass ${ENGINE.COMPASS_TEXTS} скрыт CSS)`);
    console.log('counted:', r.counted.join(' | '));
    console.log('hidden :', r.hidden.join(' | ') || '—');
    process.exit(0);
  }
  if (argv.includes('--calibrate')) {
    // Калибровка на 2 вьюпортах (1920×1080→20, 360×740→15), предсказание 6 остальных.
    const cal = [MATRIX[0], MATRIX[7]];
    let best = null;
    for (let cw = 0.50; cw <= 0.80; cw += 0.02) {
      for (let rs = 0.6; rs <= 2.0; rs += 0.1) {
        const err = cal.reduce((s, m) => s + Math.abs(simulate(route, baseTexts, m.w, m.h, { charW: cw, reserveScale: rs }).visibleLabels - m.visible), 0);
        if (!best || err < best.err) best = { err, cw, rs };
      }
    }
    console.log(`\ncalibration (2 viewports): charW=${best.cw.toFixed(2)} reserveScale=${best.rs.toFixed(1)} err=${best.err}`);
    const rows = MATRIX.map(m => {
      const r = simulate(route, baseTexts, m.w, m.h, { charW: best.cw, reserveScale: best.rs });
      return { id: m.id, real: m.visible, model: r.visibleLabels, delta: r.visibleLabels - m.visible, hidden: r.hidden.length };
    });
    console.log('\n| viewport | real | model | Δ | hidden items |');
    for (const r of rows) console.log(`| ${r.id} | ${r.real} | ${r.model} | ${r.delta > 0 ? '+' : ''}${r.delta} | ${r.hidden} |`);
    const err6 = rows.slice(1, 7).reduce((s, r) => s + Math.abs(r.delta), 0);
    console.log(`\nprediction error on 6 non-calibration viewports: ${err6}`);
    process.exit(0);
  }
  const rows = MATRIX.map(m => {
    const r = simulate(route, baseTexts, m.w, m.h, { charW, reserveScale });
    return { id: m.id, real: m.visible, model: r.visibleLabels, delta: r.visibleLabels - m.visible, hidden: r.hidden.length };
  });
  console.log('\n| viewport | real | model | Δ | captions/ann hidden |');
  for (const r of rows) console.log(`| ${r.id} | ${r.real} | ${r.model} | ${r.delta > 0 ? '+' : ''}${r.delta} | ${r.hidden} |`);
  const err = rows.reduce((s, r) => s + Math.abs(r.delta), 0);
  console.log(`\nabs error: ${err}/8 viewports`);
}
