/**
 * Pure Cartography Camera & Coordinate-Space Helpers (`W0/H0`, aspect convergence,
 * horizontal-center retention on resize, and fail-closed physical scale formatting).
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
  const cx = prevVb[0] + prevVb[2] / 2;
  const cy = prevVb[1] + prevVb[3] / 2;
  const w = prevVb[2];
  const h = w / (newContainerAspect > 0 ? newContainerAspect : space.W0 / space.H0);
  return clampCartoViewBox([cx - w / 2, cy - h / 2, w, h], space, newContainerAspect);
}

export function computeStageFocusViewBox(
  stage: { geometryPending?: boolean; paths?: Array<{ d?: string }> },
  fallbackVb: ViewBoxTuple,
  space: CoordinateSpaceSpec,
  containerAspect = space.W0 / space.H0,
): ViewBoxTuple {
  if (stage.geometryPending || !stage.paths || stage.paths.length === 0) {
    return clampCartoViewBox(fallbackVb, space, containerAspect);
  }
  const coords: Array<[number, number]> = [];
  for (const p of stage.paths) {
    if (!p.d) continue;
    const nums = p.d.match(/-?\d+(?:\.\d+)?/g);
    if (!nums) continue;
    for (let i = 0; i + 1 < nums.length; i += 2) {
      const x = Number(nums[i]);
      const y = Number(nums[i + 1]);
      if (Number.isFinite(x) && Number.isFinite(y)) coords.push([x, y]);
    }
  }
  if (coords.length === 0) return clampCartoViewBox(fallbackVb, space, containerAspect);

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of coords) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  const spanW = Math.max(420, (maxX - minX) * 1.45);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const h = spanW / (containerAspect > 0 ? containerAspect : space.W0 / space.H0);
  return clampCartoViewBox([cx - spanW / 2, cy - h / 2, spanW, h], space, containerAspect);
}

/**
 * Fail-closed physical scale formatter: returns `null` when `scaleStatus === 'uncalibrated'`
 * or `kmPerUnit === null` so callers never fabricate km rulers on non-calibrated spaces.
 */
export function formatPhysicalDistance(units: number, space: CoordinateSpaceSpec): string | null {
  if (!Number.isFinite(units) || units <= 0) return null;
  if (space.scaleStatus === 'uncalibrated' || space.kmPerUnit === null || !Number.isFinite(space.kmPerUnit)) {
    return null;
  }
  const km = Math.round(units * space.kmPerUnit);
  const prefix = space.scaleStatus === 'approximate' ? '~' : '';
  return `${prefix}${km} км`;
}
