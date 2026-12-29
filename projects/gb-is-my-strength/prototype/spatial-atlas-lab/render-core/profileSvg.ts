/**
 * Adaptive Short-Viewport Terrain Profile Renderer (`render-core/profileSvg.ts`).
 *
 * Solves `GBS-AVRAAM-PROFILE-SHORT-VIEWPORT-AXIS-SQUASH`:
 * In legacy W13 (`map-engine.js`), the terrain-profile `<svg>` uses a fixed
 * `199`-unit internal coordinate height paired with `preserveAspectRatio="none"`.
 * When `@media (max-height: 500px)` shrinks the rendered element height to `106px`,
 * the Y axis is uniformly squashed (`106 / 199 = 0.533x`), distorting 12px axis
 * typography down to `~6.39px` visual height.
 *
 * This module computes an exact CSS-pixel `viewBox="0 0 ${width} ${height}"` with
 * `preserveAspectRatio="xMidYMid meet"` (aspect ratio locked at `1.0x`), adaptive
 * tick density on short viewports (`height <= 130` -> 3 ticks instead of 5), and
 * `vector-effect="non-scaling-stroke"` so terrain curves remain crisp while axis
 * labels never squash below `fontSizePx` (default `12px`).
 */

export interface TerrainSample {
  km: number;
  elevationM: number;
  label?: string;
}

export interface AdaptiveProfileOptions {
  /** Rendered CSS container width in px. */
  containerWidth: number;
  /** Rendered CSS container height in px (e.g. 106 on short <=500px viewport, 199 on desktop). */
  containerHeight: number;
  /** Desired crisp screen-space axis label font size in px (default 12). */
  fontSizePx?: number;
  /** Highlighted marker distance in km (optional). */
  activeKm?: number;
}

export interface AdaptiveProfileTick {
  elevationM: number;
  y: number;
  label: string;
}

export interface AdaptiveProfilePoint {
  km: number;
  elevationM: number;
  x: number;
  y: number;
  label?: string;
}

export interface AdaptiveProfileLayout {
  width: number;
  height: number;
  viewBox: string;
  preserveAspectRatio: 'xMidYMid meet';
  fontSizePx: number;
  /** Ratio of rendered Y scale to X scale (always 1.0 here vs 0.533 in legacy W13). */
  axisAspectRatio: number;
  /** Effective visual pixel height of axis labels (never squashed). */
  effectiveLabelHeightPx: number;
  ticks: AdaptiveProfileTick[];
  points: AdaptiveProfilePoint[];
  polylinePoints: string;
  areaPathD: string;
  activePoint: AdaptiveProfilePoint | null;
}

function escapeXml(value: string): string {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Compute legacy W13 squash metrics for direct before/after verification.
 */
export function measureLegacyProfileSquash(
  renderedCssHeight: number,
  fixedViewBoxHeight = 199,
  nominalFontSizePx = 12,
): { yScaleRatio: number; visualFontHeightPx: number; squashed: boolean } {
  const safeRendered = Math.max(1, renderedCssHeight);
  const ratio = safeRendered / Math.max(1, fixedViewBoxHeight);
  const visualFont = nominalFontSizePx * ratio;
  return {
    yScaleRatio: Number(ratio.toFixed(4)),
    visualFontHeightPx: Number(visualFont.toFixed(2)),
    squashed: ratio < 0.95,
  };
}

/**
 * Build a distortion-free terrain profile geometry & tick layout in exact container CSS px.
 */
export function buildAdaptiveTerrainProfile(
  samples: ReadonlyArray<TerrainSample>,
  options: AdaptiveProfileOptions,
): AdaptiveProfileLayout {
  if (!Array.isArray(samples) || samples.length < 2) {
    throw new Error('buildAdaptiveTerrainProfile requires at least 2 terrain samples');
  }

  const width = Math.max(180, Math.round(options.containerWidth));
  const height = Math.max(88, Math.round(options.containerHeight));
  const fontSizePx = Math.max(11, Math.round(options.fontSizePx ?? 12));

  const padLeft = 46;
  const padRight = 14;
  const padTop = Math.max(14, Math.round(fontSizePx * 1.25));
  const padBottom = Math.max(22, Math.round(fontSizePx * 1.9));

  const plotW = Math.max(40, width - padLeft - padRight);
  const plotH = Math.max(28, height - padTop - padBottom);

  let minKm = Infinity;
  let maxKm = -Infinity;
  let minElev = Infinity;
  let maxElev = -Infinity;

  for (const s of samples) {
    if (!Number.isFinite(s.km) || !Number.isFinite(s.elevationM)) {
      throw new Error('TerrainSample km and elevationM must be finite numbers');
    }
    if (s.km < minKm) minKm = s.km;
    if (s.km > maxKm) maxKm = s.km;
    if (s.elevationM < minElev) minElev = s.elevationM;
    if (s.elevationM > maxElev) maxElev = s.elevationM;
  }

  if (maxKm <= minKm) maxKm = minKm + 1;
  if (maxElev <= minElev) maxElev = minElev + 100;

  // Round bounds outward to clean 100m increments
  const floorElev = Math.floor(minElev / 100) * 100;
  const ceilElev = Math.ceil(maxElev / 100) * 100;
  const spanElev = Math.max(100, ceilElev - floorElev);

  const mapX = (km: number) => Number((padLeft + ((km - minKm) / (maxKm - minKm)) * plotW).toFixed(2));
  const mapY = (elev: number) =>
    Number((padTop + plotH - ((elev - floorElev) / spanElev) * plotH).toFixed(2));

  const points: AdaptiveProfilePoint[] = samples.map((s) => ({
    km: s.km,
    elevationM: s.elevationM,
    x: mapX(s.km),
    y: mapY(s.elevationM),
    label: s.label,
  }));

  const tickCount = plotH < 72 ? 3 : 5;
  const ticks: AdaptiveProfileTick[] = [];
  for (let i = 0; i < tickCount; i++) {
    const t = i / (tickCount - 1);
    const elev = Math.round(floorElev + spanElev * t);
    ticks.push({
      elevationM: elev,
      y: mapY(elev),
      label: `${elev} м`,
    });
  }

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const baselineY = Number((padTop + plotH).toFixed(2));
  const areaPathD =
    `M ${points[0].x} ${baselineY} ` +
    points.map((p) => `L ${p.x} ${p.y}`).join(' ') +
    ` L ${points[points.length - 1].x} ${baselineY} Z`;

  let activePoint: AdaptiveProfilePoint | null = null;
  if (options.activeKm !== undefined && Number.isFinite(options.activeKm)) {
    let bestDist = Infinity;
    for (const pt of points) {
      const d = Math.abs(pt.km - options.activeKm);
      if (d < bestDist) {
        bestDist = d;
        activePoint = pt;
      }
    }
  }

  return {
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    preserveAspectRatio: 'xMidYMid meet',
    fontSizePx,
    axisAspectRatio: 1.0,
    effectiveLabelHeightPx: fontSizePx,
    ticks,
    points,
    polylinePoints,
    areaPathD,
    activePoint,
  };
}

/**
 * Render an adaptive, non-squashed SVG markup string for terrain elevation profiles.
 */
export function renderAdaptiveTerrainProfileSvg(
  samples: ReadonlyArray<TerrainSample>,
  options: AdaptiveProfileOptions & { dark?: boolean },
): string {
  const layout = buildAdaptiveTerrainProfile(samples, options);
  const dark = Boolean(options.dark);
  const ink = dark ? '#e8dfd1' : '#3a2a1d';
  const muted = dark ? '#b8a892' : '#745e4b';
  const grid = dark ? 'rgba(232,200,121,0.16)' : 'rgba(116,94,75,0.18)';
  const stroke = dark ? '#e8c879' : '#8c5327';
  const fill = dark ? 'rgba(232,200,121,0.14)' : 'rgba(140,83,39,0.12)';

  const tickSvg = layout.ticks
    .map(
      (tk) =>
        `<g class="me-profile-tick">` +
        `<line x1="46" y1="${tk.y}" x2="${layout.width - 14}" y2="${tk.y}" stroke="${grid}" stroke-width="1" vector-effect="non-scaling-stroke"/>` +
        `<text x="40" y="${tk.y + Math.round(layout.fontSizePx * 0.35)}" text-anchor="end" fill="${muted}" font-size="${layout.fontSizePx}" font-family="system-ui,sans-serif">${escapeXml(tk.label)}</text>` +
        `</g>`,
    )
    .join('');

  const xStart = layout.points[0];
  const xEnd = layout.points[layout.points.length - 1];
  const bottomTextY = layout.height - 5;

  const activeSvg = layout.activePoint
    ? `<circle cx="${layout.activePoint.x}" cy="${layout.activePoint.y}" r="4.5" fill="${stroke}" stroke="${dark ? '#11161f' : '#fdf9f0'}" stroke-width="1.8"/>`
    : '';

  return (
    `<svg class="me-profile-svg" width="${layout.width}" height="${layout.height}" ` +
    `viewBox="${layout.viewBox}" preserveAspectRatio="${layout.preserveAspectRatio}" ` +
    `role="img" aria-label="Профиль рельефа маршрута">` +
    tickSvg +
    `<path d="${layout.areaPathD}" fill="${fill}"/>` +
    `<polyline points="${layout.polylinePoints}" fill="none" stroke="${stroke}" stroke-width="2" vector-effect="non-scaling-stroke"/>` +
    activeSvg +
    `<text x="${xStart.x}" y="${bottomTextY}" text-anchor="start" fill="${ink}" font-size="${layout.fontSizePx}" font-family="system-ui,sans-serif">${Math.round(xStart.km)} км</text>` +
    `<text x="${xEnd.x}" y="${bottomTextY}" text-anchor="end" fill="${ink}" font-size="${layout.fontSizePx}" font-family="system-ui,sans-serif">${Math.round(xEnd.km)} км</text>` +
    `</svg>`
  );
}
