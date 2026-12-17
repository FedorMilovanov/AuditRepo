/**
 * Pure Cartography Camera & Coordinate-Space Helpers (`W0/H0`, aspect convergence,
 * horizontal-center retention on resize, SVG path bounds extraction, and fail-closed
 * physical scale formatting).
 */

export interface CoordinateSpaceSpec {
  id: string;
  W0: number;
  H0: number;
  pad?: { x: number; y: number };
  zoom: { minW: number; maxW: number };
  kmPerUnit: number | null;
  scaleStatus: 'calibrated' | 'approximate' | 'uncalibrated' | string;
}

export type ViewBoxTuple = [number, number, number, number];
export type BoundsTuple = [number, number, number, number];

export interface SvgPathBoundsResult {
  bounds: BoundsTuple | null;
  supported: boolean;
  unsupportedCommands: string[];
}

export interface StageFocusEvaluation {
  viewBox: ViewBoxTuple;
  bounds: BoundsTuple | null;
  fitsBothAxes: boolean;
  usedFallback: boolean;
  reason: 'ok' | 'geometry-pending' | 'empty-or-unsupported-geometry' | 'clamped-by-zoom-bounds';
}

const VALID_SCALE_STATUSES = new Set(['calibrated', 'approximate']);

function parsePathTokens(d: string): Array<{ type: 'cmd'; value: string } | { type: 'num'; value: number }> | null {
  const tokens: Array<{ type: 'cmd'; value: string } | { type: 'num'; value: number }> = [];
  let i = 0;
  const n = d.length;
  while (i < n) {
    const ch = d[i];
    if (ch === ',' || ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++;
      continue;
    }
    if ((ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z')) {
      tokens.push({ type: 'cmd', value: ch });
      i++;
      continue;
    }
    const numMatch = d.slice(i).match(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
    if (!numMatch) return null;
    const val = Number(numMatch[0]);
    if (!Number.isFinite(val)) return null;
    tokens.push({ type: 'num', value: val });
    i += numMatch[0].length;
  }
  return tokens;
}

/**
 * Extract bounding box from a standard SVG path `d` string supporting
 * `M/m, L/l, H/h, V/v, C/c, S/s, Q/q, T/t, A/a, Z/z` (including implicit
 * repeated coordinates and relative commands). Fails closed (`supported: false`,
 * `bounds: null`) on unknown commands or malformed numeric streams.
 */
export function extractSvgPathBounds(d: string): SvgPathBoundsResult {
  if (typeof d !== 'string' || !d.trim()) {
    return { bounds: null, supported: false, unsupportedCommands: [] };
  }
  const tokens = parsePathTokens(d);
  if (!tokens || tokens.length === 0) {
    return { bounds: null, supported: false, unsupportedCommands: [] };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const pushPt = (x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    return true;
  };

  let idx = 0;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let prevCmd = '';
  let lastCtrlX = 0;
  let lastCtrlY = 0;
  let hasPoint = false;

  const nextNum = (): number | null => {
    if (idx >= tokens.length || tokens[idx].type !== 'num') return null;
    return (tokens[idx++] as { type: 'num'; value: number }).value;
  };

  const nextFlag = (): number | null => {
    // SVG arc flags are single digits 0 or 1; parsePathTokens handles separated flags,
    // and only exact 0/1 values are valid here.
    const v = nextNum();
    if (v === 0 || v === 1) return v;
    return null;
  };

  while (idx < tokens.length) {
    const tok = tokens[idx];
    if (tok.type !== 'cmd') {
      return { bounds: null, supported: false, unsupportedCommands: [] };
    }
    let cmd = tok.value;
    idx++;

    if (cmd === 'Z' || cmd === 'z') {
      if (!hasPoint) return { bounds: null, supported: false, unsupportedCommands: [] };
      cx = sx;
      cy = sy;
      prevCmd = cmd;
      continue;
    }

    const expectedCmd = cmd.toUpperCase();
    if (!'MLHVCSQTA'.includes(expectedCmd)) {
      return { bounds: null, supported: false, unsupportedCommands: [cmd] };
    }

    let firstTuple = true;
    while (idx < tokens.length && tokens[idx].type === 'num') {
      const effectiveCmd = !firstTuple && (cmd === 'M' || cmd === 'm')
        ? (cmd === 'M' ? 'L' : 'l')
        : cmd;
      const upper = effectiveCmd.toUpperCase();
      const isRel = effectiveCmd !== upper;
      firstTuple = false;

      if (upper === 'M' || upper === 'L' || upper === 'T') {
        const nx = nextNum();
        const ny = nextNum();
        if (nx === null || ny === null) return { bounds: null, supported: false, unsupportedCommands: [] };
        const x = isRel ? cx + nx : nx;
        const y = isRel ? cy + ny : ny;
        if (upper === 'T') {
          const ctrlX = (prevCmd === 'Q' || prevCmd === 'q' || prevCmd === 'T' || prevCmd === 't')
            ? 2 * cx - lastCtrlX
            : cx;
          const ctrlY = (prevCmd === 'Q' || prevCmd === 'q' || prevCmd === 'T' || prevCmd === 't')
            ? 2 * cy - lastCtrlY
            : cy;
          pushPt(ctrlX, ctrlY);
          lastCtrlX = ctrlX;
          lastCtrlY = ctrlY;
        }
        pushPt(x, y);
        cx = x;
        cy = y;
        if (upper === 'M') {
          sx = cx;
          sy = cy;
        }
        hasPoint = true;
        prevCmd = effectiveCmd;
      } else if (upper === 'H') {
        const nx = nextNum();
        if (nx === null) return { bounds: null, supported: false, unsupportedCommands: [] };
        cx = isRel ? cx + nx : nx;
        pushPt(cx, cy);
        hasPoint = true;
        prevCmd = effectiveCmd;
      } else if (upper === 'V') {
        const ny = nextNum();
        if (ny === null) return { bounds: null, supported: false, unsupportedCommands: [] };
        cy = isRel ? cy + ny : ny;
        pushPt(cx, cy);
        hasPoint = true;
        prevCmd = effectiveCmd;
      } else if (upper === 'C') {
        const x1 = nextNum(), y1 = nextNum(), x2 = nextNum(), y2 = nextNum(), x = nextNum(), y = nextNum();
        if ([x1, y1, x2, y2, x, y].some((v) => v === null)) {
          return { bounds: null, supported: false, unsupportedCommands: [] };
        }
        const ax1 = isRel ? cx + (x1 as number) : (x1 as number);
        const ay1 = isRel ? cy + (y1 as number) : (y1 as number);
        const ax2 = isRel ? cx + (x2 as number) : (x2 as number);
        const ay2 = isRel ? cy + (y2 as number) : (y2 as number);
        const ax = isRel ? cx + (x as number) : (x as number);
        const ay = isRel ? cy + (y as number) : (y as number);
        pushPt(ax1, ay1);
        pushPt(ax2, ay2);
        pushPt(ax, ay);
        lastCtrlX = ax2;
        lastCtrlY = ay2;
        cx = ax;
        cy = ay;
        hasPoint = true;
        prevCmd = effectiveCmd;
      } else if (upper === 'S') {
        const x2 = nextNum(), y2 = nextNum(), x = nextNum(), y = nextNum();
        if ([x2, y2, x, y].some((v) => v === null)) {
          return { bounds: null, supported: false, unsupportedCommands: [] };
        }
        const ax1 = (prevCmd === 'C' || prevCmd === 'c' || prevCmd === 'S' || prevCmd === 's')
          ? 2 * cx - lastCtrlX
          : cx;
        const ay1 = (prevCmd === 'C' || prevCmd === 'c' || prevCmd === 'S' || prevCmd === 's')
          ? 2 * cy - lastCtrlY
          : cy;
        const ax2 = isRel ? cx + (x2 as number) : (x2 as number);
        const ay2 = isRel ? cy + (y2 as number) : (y2 as number);
        const ax = isRel ? cx + (x as number) : (x as number);
        const ay = isRel ? cy + (y as number) : (y as number);
        pushPt(ax1, ay1);
        pushPt(ax2, ay2);
        pushPt(ax, ay);
        lastCtrlX = ax2;
        lastCtrlY = ay2;
        cx = ax;
        cy = ay;
        hasPoint = true;
        prevCmd = effectiveCmd;
      } else if (upper === 'Q') {
        const x1 = nextNum(), y1 = nextNum(), x = nextNum(), y = nextNum();
        if ([x1, y1, x, y].some((v) => v === null)) {
          return { bounds: null, supported: false, unsupportedCommands: [] };
        }
        const ax1 = isRel ? cx + (x1 as number) : (x1 as number);
        const ay1 = isRel ? cy + (y1 as number) : (y1 as number);
        const ax = isRel ? cx + (x as number) : (x as number);
        const ay = isRel ? cy + (y as number) : (y as number);
        pushPt(ax1, ay1);
        pushPt(ax, ay);
        lastCtrlX = ax1;
        lastCtrlY = ay1;
        cx = ax;
        cy = ay;
        hasPoint = true;
        prevCmd = effectiveCmd;
      } else if (upper === 'A') {
        const rx = nextNum(), ry = nextNum(), rot = nextNum(), largeArc = nextFlag(), sweep = nextFlag(), x = nextNum(), y = nextNum();
        if ([rx, ry, rot, largeArc, sweep, x, y].some((v) => v === null)) {
          return { bounds: null, supported: false, unsupportedCommands: [] };
        }
        const ax = isRel ? cx + (x as number) : (x as number);
        const ay = isRel ? cy + (y as number) : (y as number);
        const rMax = Math.max(Math.abs(rx as number), Math.abs(ry as number));
        const mx = (cx + ax) / 2;
        const my = (cy + ay) / 2;
        pushPt(cx, cy);
        pushPt(ax, ay);
        if (rMax > 0 && largeArc === 1) {
          pushPt(mx - rMax, my - rMax);
          pushPt(mx + rMax, my + rMax);
        }
        cx = ax;
        cy = ay;
        hasPoint = true;
        prevCmd = effectiveCmd;
      }
    }

    if (firstTuple) {
      // Command appeared with 0 numeric arguments (invalid for non-Z commands)
      return { bounds: null, supported: false, unsupportedCommands: [] };
    }
  }

  if (!hasPoint || !Number.isFinite(minX) || !Number.isFinite(minY)) {
    return { bounds: null, supported: false, unsupportedCommands: [] };
  }
  return { bounds: [minX, minY, maxX, maxY], supported: true, unsupportedCommands: [] };
}

export function clampCartoViewBox(
  vb: ViewBoxTuple,
  space: CoordinateSpaceSpec,
  containerAspect: number,
): ViewBoxTuple {
  const safeAspect = Number.isFinite(containerAspect) && containerAspect > 0 ? containerAspect : space.W0 / space.H0;
  const padX = space.pad?.x ?? 0;
  const padY = space.pad?.y ?? 0;
  const minW = Math.max(36, space.zoom.minW);
  const maxW = Math.max(minW, space.zoom.maxW);

  const curCx = vb[0] + vb[2] / 2;
  const curCy = vb[1] + vb[3] / 2;
  const w = Math.max(minW, Math.min(maxW, vb[2]));
  const h = w / safeAspect;

  const minCx = -padX + Math.min(w / 2, space.W0 / 2);
  const maxCx = space.W0 + padX - Math.min(w / 2, space.W0 / 2);
  const minCy = -padY + Math.min(h / 2, space.H0 / 2);
  const maxCy = space.H0 + padY - Math.min(h / 2, space.H0 / 2);

  const cx = minCx <= maxCx ? Math.max(minCx, Math.min(maxCx, curCx)) : space.W0 / 2;
  const cy = minCy <= maxCy ? Math.max(minCy, Math.min(maxCy, curCy)) : space.H0 / 2;

  return [cx - w / 2, cy - h / 2, w, h];
}

export function resizePreservingCenter(
  prevVb: ViewBoxTuple,
  space: CoordinateSpaceSpec,
  newContainerAspect: number,
): ViewBoxTuple {
  const safeAspect = Number.isFinite(newContainerAspect) && newContainerAspect > 0 ? newContainerAspect : space.W0 / space.H0;
  const cx = prevVb[0] + prevVb[2] / 2;
  const cy = prevVb[1] + prevVb[3] / 2;
  const w = prevVb[2];
  const h = w / safeAspect;
  return clampCartoViewBox([cx - w / 2, cy - h / 2, w, h], space, safeAspect);
}

/**
 * Evaluate and compute stage focus viewBox fitting BOTH horizontal and vertical
 * bounds at the active `containerAspect`. Uses typed precomputed `bounds` when
 * provided, or parses SVG path grammar via `extractSvgPathBounds`.
 */
export function evaluateStageFocusViewBox(
  stage: {
    geometryPending?: boolean;
    bounds?: BoundsTuple;
    paths?: Array<{ d?: string; bounds?: BoundsTuple }>;
  },
  fallbackVb: ViewBoxTuple,
  space: CoordinateSpaceSpec,
  containerAspect = space.W0 / space.H0,
): StageFocusEvaluation {
  const safeAspect = Number.isFinite(containerAspect) && containerAspect > 0 ? containerAspect : space.W0 / space.H0;
  if (stage.geometryPending) {
    return {
      viewBox: clampCartoViewBox(fallbackVb, space, safeAspect),
      bounds: null,
      fitsBothAxes: true,
      usedFallback: true,
      reason: 'geometry-pending',
    };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const mergeBounds = (b: BoundsTuple) => {
    if (b.some((v) => !Number.isFinite(v))) return false;
    minX = Math.min(minX, b[0], b[2]);
    minY = Math.min(minY, b[1], b[3]);
    maxX = Math.max(maxX, b[0], b[2]);
    maxY = Math.max(maxY, b[1], b[3]);
    return true;
  };

  if (stage.bounds && Array.isArray(stage.bounds) && stage.bounds.length === 4) {
    mergeBounds(stage.bounds);
  }

  for (const p of stage.paths || []) {
    if (p.bounds && Array.isArray(p.bounds) && p.bounds.length === 4) {
      mergeBounds(p.bounds);
      continue;
    }
    if (p.d) {
      const parsed = extractSvgPathBounds(p.d);
      if (!parsed.supported || !parsed.bounds) {
        return {
          viewBox: clampCartoViewBox(fallbackVb, space, safeAspect),
          bounds: null,
          fitsBothAxes: true,
          usedFallback: true,
          reason: 'empty-or-unsupported-geometry',
        };
      }
      mergeBounds(parsed.bounds);
    }
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return {
      viewBox: clampCartoViewBox(fallbackVb, space, safeAspect),
      bounds: null,
      fitsBothAxes: true,
      usedFallback: true,
      reason: 'empty-or-unsupported-geometry',
    };
  }

  const dx = Math.max(0, maxX - minX);
  const dy = Math.max(0, maxY - minY);
  const targetW = Math.max(420, dx * 1.45, dx + 80);
  const targetH = Math.max(dy * 1.45, dy + 80);
  const requiredW = Math.max(targetW, targetH * safeAspect);

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const h = requiredW / safeAspect;
  const viewBox = clampCartoViewBox([cx - requiredW / 2, cy - h / 2, requiredW, h], space, safeAspect);
  const fitsBothAxes =
    viewBox[0] <= minX + 1e-6 &&
    viewBox[0] + viewBox[2] >= maxX - 1e-6 &&
    viewBox[1] <= minY + 1e-6 &&
    viewBox[1] + viewBox[3] >= maxY - 1e-6;

  return {
    viewBox,
    bounds: [minX, minY, maxX, maxY],
    fitsBothAxes,
    usedFallback: false,
    reason: fitsBothAxes ? 'ok' : 'clamped-by-zoom-bounds',
  };
}

export function computeStageFocusViewBox(
  stage: {
    geometryPending?: boolean;
    bounds?: BoundsTuple;
    paths?: Array<{ d?: string; bounds?: BoundsTuple }>;
  },
  fallbackVb: ViewBoxTuple,
  space: CoordinateSpaceSpec,
  containerAspect = space.W0 / space.H0,
): ViewBoxTuple {
  return evaluateStageFocusViewBox(stage, fallbackVb, space, containerAspect).viewBox;
}

/**
 * Fail-closed physical scale formatter: accepts ONLY `'calibrated'` or `'approximate'`
 * with positive finite `kmPerUnit`, `units`, and finite positive product. Returns `null`
 * on `'uncalibrated'`, unknown status, or non-positive/non-finite multipliers.
 */
export function formatPhysicalDistance(units: number, space: CoordinateSpaceSpec): string | null {
  if (!Number.isFinite(units) || units <= 0) return null;
  if (!VALID_SCALE_STATUSES.has(space.scaleStatus)) return null;
  if (space.kmPerUnit === null || !Number.isFinite(space.kmPerUnit) || space.kmPerUnit <= 0) {
    return null;
  }
  const rawKm = units * space.kmPerUnit;
  if (!Number.isFinite(rawKm) || rawKm <= 0) return null;
  const km = Math.round(rawKm);
  if (km <= 0) return null;
  const prefix = space.scaleStatus === 'approximate' ? '~' : '';
  return `${prefix}${km} км`;
}
