/**
 * Pure Cartography Camera & Coordinate-Space Helpers (`W0/H0`, aspect convergence,
 * horizontal-center retention on resize, full SVG path bounds extraction including
 * analytic elliptical arcs, and fail-closed physical scale formatting).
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

function parsePathTokens(d: string): Array<{ type: 'cmd'; value: string } | { type: 'num'; value: number; raw: string }> | null {
  const tokens: Array<{ type: 'cmd'; value: string } | { type: 'num'; value: number; raw: string }> = [];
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
    tokens.push({ type: 'num', value: val, raw: numMatch[0] });
    i += numMatch[0].length;
  }
  return tokens;
}

function vectorAngle(ux: number, uy: number, vx: number, vy: number): number {
  const sign = ux * vy - uy * vx < 0 ? -1 : 1;
  const dot = ux * vx + uy * vy;
  const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
  if (len === 0) return 0;
  const cos = Math.max(-1, Math.min(1, dot / len));
  return sign * Math.acos(cos);
}

function normalizeAngle0To2Pi(a: number): number {
  const twoPi = Math.PI * 2;
  const r = a % twoPi;
  return r < 0 ? r + twoPi : r;
}

function angleInSweep(theta: number, startAngle: number, deltaAngle: number): boolean {
  const twoPi = Math.PI * 2;
  if (Math.abs(deltaAngle) >= twoPi - 1e-12) return true;
  if (deltaAngle >= 0) {
    const off = normalizeAngle0To2Pi(theta - startAngle);
    return off > 1e-9 && off < deltaAngle - 1e-9;
  }
  const off = normalizeAngle0To2Pi(startAngle - theta);
  return off > 1e-9 && off < -deltaAngle - 1e-9;
}

/**
 * Exact SVG 1.1/2.0 Appendix F.6.5/F.6.6 center parameterization + rotated
 * ellipse extrema for an elliptical arc from `(x1, y1)` to `(x2, y2)`.
 */
function includeSvgArcBounds(
  x1: number,
  y1: number,
  rxIn: number,
  ryIn: number,
  xAxisRotDeg: number,
  largeArcFlag: number,
  sweepFlag: number,
  x2: number,
  y2: number,
  pushPt: (x: number, y: number) => boolean,
): void {
  pushPt(x1, y1);
  pushPt(x2, y2);
  if ((x1 === x2 && y1 === y2) || rxIn === 0 || ryIn === 0) {
    return;
  }
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  const phi = ((xAxisRotDeg % 360) * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);

  const dx2 = (x1 - x2) / 2;
  const dy2 = (y1 - y2) / 2;
  const x1p = cosPhi * dx2 + sinPhi * dy2;
  const y1p = -sinPhi * dx2 + cosPhi * dy2;

  const rxSq = rx * rx;
  const rySq = ry * ry;
  const x1pSq = x1p * x1p;
  const y1pSq = y1p * y1p;
  const lambda = x1pSq / rxSq + y1pSq / rySq;
  if (lambda > 1) {
    const scale = Math.sqrt(lambda);
    rx *= scale;
    ry *= scale;
  }

  const rx2 = rx * rx;
  const ry2 = ry * ry;
  const num = Math.max(0, rx2 * ry2 - rx2 * y1pSq - ry2 * x1pSq);
  const den = rx2 * y1pSq + ry2 * x1pSq;
  const factor = den === 0 ? 0 : (largeArcFlag === sweepFlag ? -1 : 1) * Math.sqrt(num / den);
  const cxp = (factor * rx * y1p) / ry;
  const cyp = (factor * -ry * x1p) / rx;

  const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) / 2;

  const ux = (x1p - cxp) / rx;
  const uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx;
  const vy = (-y1p - cyp) / ry;

  const theta1 = vectorAngle(1, 0, ux, uy);
  let deltaTheta = vectorAngle(ux, uy, vx, vy);
  if (sweepFlag === 0 && deltaTheta > 0) deltaTheta -= Math.PI * 2;
  else if (sweepFlag === 1 && deltaTheta < 0) deltaTheta += Math.PI * 2;

  const evalArcPt = (theta: number) => {
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const px = cx + cosPhi * rx * cosT - sinPhi * ry * sinT;
    const py = cy + sinPhi * rx * cosT + cosPhi * ry * sinT;
    pushPt(px, py);
  };

  // Extrema for x(theta): dx/dtheta = 0 -> tan(theta) = -(ry * sinPhi) / (rx * cosPhi)
  const thetaX0 = Math.atan2(-ry * sinPhi, rx * cosPhi);
  // Extrema for y(theta): dy/dtheta = 0 -> tan(theta) = (ry * cosPhi) / (rx * sinPhi)
  const thetaY0 = Math.atan2(ry * cosPhi, rx * sinPhi);

  for (const cand of [thetaX0, thetaX0 + Math.PI, thetaY0, thetaY0 + Math.PI]) {
    if (angleInSweep(cand, theta1, deltaTheta)) {
      evalArcPt(cand);
    }
  }
}

/**
 * Extract bounding box from a standard SVG path `d` string supporting
 * `M/m, L/l, H/h, V/v, C/c, S/s, Q/q, T/t, A/a, Z/z` (including implicit
 * repeated coordinates, relative commands, and exact elliptical arc extrema).
 * Fails closed (`supported: false`, `bounds: null`) if the path does not begin
 * with `M`/`m`, contains unknown commands, or has malformed numeric streams.
 */
export function extractSvgPathBounds(d: string): SvgPathBoundsResult {
  if (typeof d !== 'string' || !d.trim()) {
    return { bounds: null, supported: false, unsupportedCommands: [] };
  }
  const tokens = parsePathTokens(d);
  if (!tokens || tokens.length === 0) {
    return { bounds: null, supported: false, unsupportedCommands: [] };
  }
  if (tokens[0].type !== 'cmd' || (tokens[0].value !== 'M' && tokens[0].value !== 'm')) {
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
    return (tokens[idx++] as { type: 'num'; value: number; raw: string }).value;
  };

  const nextFlag = (): number | null => {
    if (idx >= tokens.length || tokens[idx].type !== 'num') return null;
    const tok = tokens[idx] as { type: 'num'; value: number; raw: string };
    if (tok.value === 0 || tok.value === 1) {
      if (tok.raw === '0' || tok.raw === '1') {
        idx++;
        return tok.value;
      }
    }
    if ((tok.raw[0] === '0' || tok.raw[0] === '1') && tok.raw.length > 1 && tok.raw[1] !== '.' && tok.raw[1] !== 'e' && tok.raw[1] !== 'E') {
      const rest = tok.raw.slice(1);
      const restVal = Number(rest);
      if (!Number.isFinite(restVal)) return null;
      tokens[idx] = { type: 'num', value: restVal, raw: rest };
      return tok.raw[0] === '1' ? 1 : 0;
    }
    return null;
  };

  while (idx < tokens.length) {
    const tok = tokens[idx];
    if (tok.type !== 'cmd') {
      return { bounds: null, supported: false, unsupportedCommands: [] };
    }
    const cmd = tok.value;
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
        includeSvgArcBounds(
          cx,
          cy,
          rx as number,
          ry as number,
          rot as number,
          largeArc as number,
          sweep as number,
          ax,
          ay,
          pushPt,
        );
        cx = ax;
        cy = ay;
        hasPoint = true;
        prevCmd = effectiveCmd;
      }
    }

    if (firstTuple) {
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
 * bounds at the active `containerAspect`. Rejects invalid `bounds` or unsupported
 * path syntax cleanly without silently skipping bad entries, and never sets
 * `fitsBothAxes: true` when falling back with unknown geometry.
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
      fitsBothAxes: false,
      usedFallback: true,
      reason: 'geometry-pending',
    };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const mergeBounds = (b: BoundsTuple): boolean => {
    if (!Array.isArray(b) || b.length !== 4 || b.some((v) => !Number.isFinite(v))) return false;
    if (b[0] > b[2] || b[1] > b[3]) return false;
    minX = Math.min(minX, b[0]);
    minY = Math.min(minY, b[1]);
    maxX = Math.max(maxX, b[2]);
    maxY = Math.max(maxY, b[3]);
    return true;
  };

  if (stage.bounds !== undefined) {
    if (!mergeBounds(stage.bounds)) {
      return {
        viewBox: clampCartoViewBox(fallbackVb, space, safeAspect),
        bounds: null,
        fitsBothAxes: false,
        usedFallback: true,
        reason: 'empty-or-unsupported-geometry',
      };
    }
  }

  for (const p of stage.paths || []) {
    if (p.bounds !== undefined) {
      if (!mergeBounds(p.bounds)) {
        return {
          viewBox: clampCartoViewBox(fallbackVb, space, safeAspect),
          bounds: null,
          fitsBothAxes: false,
          usedFallback: true,
          reason: 'empty-or-unsupported-geometry',
        };
      }
      continue;
    }
    if (p.d !== undefined) {
      const parsed = extractSvgPathBounds(p.d);
      if (!parsed.supported || !parsed.bounds || !mergeBounds(parsed.bounds)) {
        return {
          viewBox: clampCartoViewBox(fallbackVb, space, safeAspect),
          bounds: null,
          fitsBothAxes: false,
          usedFallback: true,
          reason: 'empty-or-unsupported-geometry',
        };
      }
    }
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return {
      viewBox: clampCartoViewBox(fallbackVb, space, safeAspect),
      bounds: null,
      fitsBothAxes: false,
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

// ---------------------------------------------------------------------------
// Resize-safe Camera FlyTo Reconciliation (GBS-AVRAAM-MOBILE-JOURNEY-CAMERA-CANCELLED)
// ---------------------------------------------------------------------------

export interface ContainerRect {
  width: number;
  height: number;
}

export interface CameraAnimationState {
  active: boolean;
  cancelled: boolean;
  targetCx: number;
  targetCy: number;
  targetW: number;
  fromViewBox: ViewBoxTuple;
  toViewBox: ViewBoxTuple;
  currentViewBox: ViewBoxTuple;
  startedAtMs: number;
  durationMs: number;
  resizeCount: number;
}

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

function safeAspectFromRect(rect: ContainerRect, space: CoordinateSpaceSpec): number {
  if (
    Number.isFinite(rect.width) &&
    Number.isFinite(rect.height) &&
    rect.width > 1 &&
    rect.height > 1
  ) {
    return rect.width / rect.height;
  }
  return space.W0 / space.H0;
}

function buildTargetViewBox(
  targetCx: number,
  targetCy: number,
  targetW: number,
  aspect: number,
  space: CoordinateSpaceSpec,
): ViewBoxTuple {
  const safeW = Number.isFinite(targetW) && targetW > 0 ? targetW : space.W0;
  const h = safeW / aspect;
  return clampCartoViewBox([targetCx - safeW / 2, targetCy - h / 2, safeW, h], space, aspect);
}

/**
 * Start a world-anchored camera animation (`flyTo(cx, cy, w)`).
 * Storing `(targetCx, targetCy, targetW)` in world space instead of only baking a
 * pixel-aspect rectangle lets `retargetCameraAnimationOnResize` preserve the
 * destination even when mobile panel open/close resizes the `<canvas>` mid-flight.
 */
export function beginCameraAnimation(
  currentViewBox: ViewBoxTuple,
  targetCx: number,
  targetCy: number,
  targetW: number,
  rect: ContainerRect,
  space: CoordinateSpaceSpec,
  options: { durationMs?: number; startedAtMs?: number; reducedMotion?: boolean } = {},
): CameraAnimationState {
  const aspect = safeAspectFromRect(rect, space);
  const fromClamped = clampCartoViewBox(currentViewBox, space, aspect);
  const toClamped = buildTargetViewBox(targetCx, targetCy, targetW, aspect, space);
  const durationMs = options.reducedMotion ? 0 : Math.max(0, options.durationMs ?? 500);
  const startedAtMs = options.startedAtMs ?? 0;

  if (durationMs === 0) {
    return {
      active: false,
      cancelled: false,
      targetCx,
      targetCy,
      targetW,
      fromViewBox: fromClamped,
      toViewBox: toClamped,
      currentViewBox: toClamped,
      startedAtMs,
      durationMs: 0,
      resizeCount: 0,
    };
  }

  return {
    active: true,
    cancelled: false,
    targetCx,
    targetCy,
    targetW,
    fromViewBox: fromClamped,
    toViewBox: toClamped,
    currentViewBox: fromClamped,
    startedAtMs,
    durationMs,
    resizeCount: 0,
  };
}

export function stepCameraAnimation(
  state: CameraAnimationState,
  nowMs: number,
): CameraAnimationState {
  if (!state.active || state.cancelled) return state;
  const elapsed = Math.max(0, nowMs - state.startedAtMs);
  const progress = state.durationMs <= 0 ? 1 : Math.min(1, elapsed / state.durationMs);
  const k = easeOutCubic(progress);
  const nextVb: ViewBoxTuple = [
    state.fromViewBox[0] + (state.toViewBox[0] - state.fromViewBox[0]) * k,
    state.fromViewBox[1] + (state.toViewBox[1] - state.fromViewBox[1]) * k,
    state.fromViewBox[2] + (state.toViewBox[2] - state.fromViewBox[2]) * k,
    state.fromViewBox[3] + (state.toViewBox[3] - state.fromViewBox[3]) * k,
  ];
  return {
    ...state,
    active: progress < 1,
    currentViewBox: progress >= 1 ? state.toViewBox : nextVb,
  };
}

/**
 * Reconcile an in-flight `flyTo` animation when `ResizeObserver` fires (e.g.
 * opening the mobile journey sheet shrinks `<canvas>` height on 320/390px).
 * Never cancels `flyTo` toward the pending place; instead re-evaluates `toViewBox`
 * and re-anchors `fromViewBox` from the resized current center.
 */
export function retargetCameraAnimationOnResize(
  state: CameraAnimationState,
  nextRect: ContainerRect,
  space: CoordinateSpaceSpec,
  nowMs: number,
): CameraAnimationState {
  const aspect = safeAspectFromRect(nextRect, space);
  const stepped = state.active ? stepCameraAnimation(state, nowMs) : state;
  const resizedCurrent = resizePreservingCenter(stepped.currentViewBox, space, aspect);

  if (!stepped.active) {
    return {
      ...stepped,
      currentViewBox: resizedCurrent,
      resizeCount: stepped.resizeCount + 1,
    };
  }

  const nextTo = buildTargetViewBox(
    stepped.targetCx,
    stepped.targetCy,
    stepped.targetW,
    aspect,
    space,
  );
  const elapsed = Math.max(0, nowMs - stepped.startedAtMs);
  const remaining = Math.max(120, stepped.durationMs - elapsed);

  return {
    ...stepped,
    cancelled: false,
    fromViewBox: resizedCurrent,
    toViewBox: nextTo,
    currentViewBox: resizedCurrent,
    startedAtMs: nowMs,
    durationMs: remaining,
    resizeCount: stepped.resizeCount + 1,
  };
}

export function isWorldPointVisible(
  px: number,
  py: number,
  viewBox: ViewBoxTuple,
  marginWorld = 0,
): boolean {
  return (
    px >= viewBox[0] + marginWorld &&
    px <= viewBox[0] + viewBox[2] - marginWorld &&
    py >= viewBox[1] + marginWorld &&
    py <= viewBox[1] + viewBox[3] - marginWorld
  );
}

// ---------------------------------------------------------------------------
// Keyboard-Safe Photo Gallery Focus Contract (GBS-AVRAAM-PHOTO-KEYBOARD-FOCUS-LOSS)
// ---------------------------------------------------------------------------

export type PhotoLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

export interface PhotoTriggerState {
  photoIndex: number;
  status: PhotoLoadStatus;
  triggerTag: 'button';
  tabIndex: 0;
  ariaLabel: string;
  focusedElementId: string;
  modalOpen: boolean;
}

export type PhotoTriggerEvent =
  | { type: 'load-start'; placeName: string; photoLabel?: string }
  | { type: 'load-success'; placeName: string; photoLabel?: string }
  | { type: 'load-error' }
  | { type: 'activate' }
  | { type: 'close-modal' };

export function createInitialPhotoTriggerState(
  photoIndex: number,
  placeName: string,
  photoLabel?: string,
): PhotoTriggerState {
  const id = `me-photo-trigger-${photoIndex}`;
  const detail = photoLabel ? `: ${photoLabel}` : '';
  return {
    photoIndex,
    status: 'idle',
    triggerTag: 'button',
    tabIndex: 0,
    ariaLabel: `Загрузить фото ${photoIndex + 1} (${placeName}${detail})`,
    focusedElementId: id,
    modalOpen: false,
  };
}

/**
 * Pure state transitions proving keyboard focus NEVER falls back to `document.body`:
 * on `load-success`, the loading `<button>` mutates in-place (or swaps to a `<button
 * class="me-photo-trigger">` wrapping the `<img>`) keeping the exact same `focusedElementId`;
 * on `close-modal`, focus is restored to that trigger button.
 */
export function advancePhotoTriggerState(
  state: PhotoTriggerState,
  event: PhotoTriggerEvent,
): PhotoTriggerState {
  const triggerId = `me-photo-trigger-${state.photoIndex}`;
  switch (event.type) {
    case 'load-start':
      return {
        ...state,
        status: 'loading',
        triggerTag: 'button',
        tabIndex: 0,
        ariaLabel: `Загрузка фото ${state.photoIndex + 1} (${event.placeName})…`,
        focusedElementId: triggerId,
      };
    case 'load-success': {
      const detail = event.photoLabel ? `: ${event.photoLabel}` : '';
      return {
        ...state,
        status: 'loaded',
        triggerTag: 'button',
        tabIndex: 0,
        ariaLabel: `Открыть фото ${state.photoIndex + 1} (${event.placeName}${detail}) во весь экран`,
        focusedElementId: triggerId,
      };
    }
    case 'load-error':
      return {
        ...state,
        status: 'error',
        triggerTag: 'button',
        tabIndex: 0,
        ariaLabel: `Повторить загрузку фото ${state.photoIndex + 1}`,
        focusedElementId: triggerId,
      };
    case 'activate':
      if (state.status !== 'loaded') return state;
      return {
        ...state,
        modalOpen: true,
        focusedElementId: 'me-photo-modal-close',
      };
    case 'close-modal':
      return {
        ...state,
        modalOpen: false,
        focusedElementId: triggerId,
      };
  }
}
