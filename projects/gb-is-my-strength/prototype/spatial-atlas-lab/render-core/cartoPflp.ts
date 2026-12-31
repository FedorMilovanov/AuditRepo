/**
 * Pure, DOM-agnostic Rank-Preserving Simulated Annealing Point-Feature Label Placement (PFLP)
 * for Biblical Cartography (`0..1900 × 0..1430` viewBox), designed for direct reuse by MAX ATLAS.
 *
 * Preconditions & fail-closed contracts:
 * - Rejects duplicate or empty place IDs explicitly (no silent multi-label aliasing).
 * - Handles empty active sets cleanly without entering the annealing loop.
 * - Preserves `rank >= 3` truthful `hidden` disposition while reporting geometrically
 *   impossible mandatory (`rank <= 2`) placements in `unresolved` rather than crashing
 *   or silently hiding them.
 * - Exposes full pre-filter inventory conservation in `accounting` (`excludedIds`,
 *   `missingPlacementIds`, `suppressedClusterIds`, `activeCount`).
 */

export type ZoomBucket = 'far' | 'mid' | 'close' | 'detail';

export interface CartoPlaceInput {
  id: string;
  names: { ru: string };
  rank?: number | null;
  placements: { levant?: { x: number; y: number } };
}

export interface CartoRouteInput {
  id: string;
  waypoints: Array<{ placeId?: string; xy?: { x: number; y: number } }>;
}

export interface GreedyLabelSeed {
  id: string;
  zbucket: ZoomBucket;
  x: number;
  leader?: unknown;
}

export interface PlacedCartoLabel {
  id: string;
  text: string;
  x: number;
  y: number;
  px: number;
  py: number;
  anchor: string;
  zbucket: ZoomBucket;
  rank: 1 | 2 | 3;
  font: number;
  w: number;
  h: number;
  zoomMaxW: number;
  leader: { fromX: number; fromY: number; toX: number; toY: number } | null;
}

export interface SaPflpOptions {
  excludeIds?: string[];
  greedySeed?: GreedyLabelSeed[];
  iterations?: number;
  seed?: number;
  clusterRadius?: number;
  frameWidth?: number;
  frameHeight?: number;
  /** Optional multi-ring leader escalation distances (e.g. [14, 26, 42, 62, 86]) for dense cluster unpacking (D-12). */
  leaderRings?: number[];
}

export interface SaPflpResult {
  labels: PlacedCartoLabel[];
  hidden: string[];
  unresolved: string[];
  overlaps: Array<[string, string]>;
  stats: {
    activeCount: number;
    placedCount: number;
    hiddenCount: number;
    unresolvedCount: number;
    leaderCount: number;
    perBucket: Record<ZoomBucket, number>;
  };
  accounting: {
    inputCount: number;
    excludedIds: string[];
    missingPlacementIds: string[];
    suppressedClusterIds: string[];
    activeCount: number;
    placedCount: number;
    hiddenCount: number;
    unresolvedCount: number;
  };
}

const BUCKET_FONT: Record<ZoomBucket, number> = { far: 22, mid: 18.5, close: 18.5, detail: 18.5 };
const BUCKET_ZOOM_MAX_W: Record<ZoomBucket, number> = { far: 2600, mid: 1950, close: 1350, detail: 820 };
const BUCKETS: ZoomBucket[] = ['far', 'mid', 'close', 'detail'];
const RANK_BUCKET: Record<1 | 2 | 3, ZoomBucket> = { 1: 'far', 2: 'mid', 3: 'close' };
const CHAR_W = 0.62;
const PAD = 2;
const ROUTE_BUFFER = 6;

function effRank(p: CartoPlaceInput): 1 | 2 | 3 {
  const r = p.rank;
  if (r === 1 || r === 2 || r === 3) return r;
  return 3;
}

function markerR(rk: 1 | 2 | 3): number {
  return rk === 1 ? 6.5 : rk === 2 ? 5 : 3.8;
}

function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const L2 = dx * dx + dy * dy;
  const t = L2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function rectOverlap(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
  pad = PAD,
): boolean {
  return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
}

export function verifyLabelNoOverlap(labels: PlacedCartoLabel[], pad = 0): Array<[string, string]> {
  const hits: Array<[string, string]> = [];
  for (let i = 0; i < labels.length; i++) {
    const la = labels[i];
    const ra = { x: la.x, y: la.y - (la.h - 2), w: la.w, h: la.h };
    for (let j = i + 1; j < labels.length; j++) {
      const lb = labels[j];
      const rb = { x: lb.x, y: lb.y - (lb.h - 2), w: lb.w, h: lb.h };
      if (rectOverlap(ra, rb, pad)) hits.push([la.id, lb.id]);
    }
  }
  return hits;
}

export function filterLabelsForZoomWidth(labels: PlacedCartoLabel[], viewBoxWidth: number): PlacedCartoLabel[] {
  return labels.filter((l) => viewBoxWidth <= l.zoomMaxW);
}

export function placeAtlasLabelsSA(
  placesAll: CartoPlaceInput[],
  routesAll: CartoRouteInput[],
  options: SaPflpOptions = {},
): SaPflpResult {
  const excludeSet = new Set(options.excludeIds ?? []);
  const clusterRadius = options.clusterRadius ?? 26;
  const frameW = options.frameWidth ?? 1900;
  const frameH = options.frameHeight ?? 1430;
  const iterations = options.iterations ?? 12000;

  // Enforce unique non-empty place IDs up front (fail closed against aliasing)
  const seenIds = new Set<string>();
  for (const p of placesAll) {
    if (!p || typeof p.id !== 'string' || !p.id.trim()) {
      throw new Error('placeAtlasLabelsSA: every place must carry a non-empty string id');
    }
    if (seenIds.has(p.id)) {
      throw new Error(`placeAtlasLabelsSA: duplicate place id "${p.id}"`);
    }
    seenIds.add(p.id);
  }

  const excludedIds: string[] = [];
  const missingPlacementIds: string[] = [];
  const places: CartoPlaceInput[] = [];

  for (const p of [...placesAll].sort((a, b) => a.id.localeCompare(b.id))) {
    if (excludeSet.has(p.id)) {
      excludedIds.push(p.id);
      continue;
    }
    const pt = p.placements?.levant;
    if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) {
      missingPlacementIds.push(p.id);
      continue;
    }
    places.push(p);
  }

  const byId = new Map(places.map((p) => [p.id, p]));
  const jerusalem = byId.get('jerusalem');
  const clusterSet = new Set<string>();
  if (jerusalem?.placements.levant) {
    const J = jerusalem.placements.levant;
    for (const p of places) {
      const pt = p.placements.levant!;
      if (p.id !== 'jerusalem' && effRank(p) >= 2 && Math.hypot(pt.x - J.x, pt.y - J.y) < clusterRadius) {
        clusterSet.add(p.id);
      }
    }
  }
  const suppressedClusterIds = [...clusterSet].sort((a, b) => a.localeCompare(b));
  const activePlaces = places.filter((p) => !clusterSet.has(p.id));

  if (activePlaces.length === 0) {
    return {
      labels: [],
      hidden: [],
      unresolved: [],
      overlaps: [],
      stats: {
        activeCount: 0,
        placedCount: 0,
        hiddenCount: 0,
        unresolvedCount: 0,
        leaderCount: 0,
        perBucket: { far: 0, mid: 0, close: 0, detail: 0 },
      },
      accounting: {
        inputCount: placesAll.length,
        excludedIds,
        missingPlacementIds,
        suppressedClusterIds,
        activeCount: 0,
        placedCount: 0,
        hiddenCount: 0,
        unresolvedCount: 0,
      },
    };
  }

  const markers = places.map((p) => {
    const pt = p.placements.levant!;
    return { x: pt.x, y: pt.y, r: markerR(effRank(p)) + 2 };
  });

  const routeLines = [...routesAll]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((r) => {
      const pts = r.waypoints
        .map((w) => {
          if (w.placeId && byId.get(w.placeId)?.placements.levant) {
            const c = byId.get(w.placeId)!.placements.levant!;
            return [c.x, c.y] as [number, number];
          }
          if (w.xy) return [w.xy.x, w.xy.y] as [number, number];
          return null;
        })
        .filter((x): x is [number, number] => Boolean(x));
      return { id: r.id, pts };
    })
    .filter((r) => r.pts.length >= 2);

  const anchorsFor = (x: number, y: number, w: number, h: number, r: number) => {
    const g = r + 3;
    const base = [
      { a: 'e', x: x + g, y: y - h / 2, leader: false, pref: 0 },
      { a: 'w', x: x - g - w, y: y - h / 2, leader: false, pref: 1 },
      { a: 'ne', x: x + g * 0.8, y: y - g * 0.8 - h, leader: false, pref: 2 },
      { a: 'nw', x: x - g * 0.8 - w, y: y - g * 0.8 - h, leader: false, pref: 3 },
      { a: 'se', x: x + g * 0.8, y: y + g * 0.8, leader: false, pref: 4 },
      { a: 'sw', x: x - g * 0.8 - w, y: y + g * 0.8, leader: false, pref: 5 },
      { a: 'n', x: x - w / 2, y: y - g - h, leader: false, pref: 6 },
      { a: 's', x: x - w / 2, y: y + g, leader: false, pref: 7 },
    ];
    if (options.leaderRings && options.leaderRings.length > 0) {
      const rings: typeof base = [];
      for (let ri = 0; ri < options.leaderRings.length; ri++) {
        const d = options.leaderRings[ri];
        const diag = d * 0.78;
        const ringPref = 10 + ri * 12;
        rings.push(
          { a: 'e', x: x + d, y: y - h / 2, leader: true, pref: ringPref + 0 },
          { a: 'w', x: x - d - w, y: y - h / 2, leader: true, pref: ringPref + 1 },
          { a: 'ne', x: x + diag, y: y - diag - h, leader: true, pref: ringPref + 2 },
          { a: 'nw', x: x - diag - w, y: y - diag - h, leader: true, pref: ringPref + 3 },
          { a: 'se', x: x + diag, y: y + diag, leader: true, pref: ringPref + 4 },
          { a: 'sw', x: x - diag - w, y: y + diag, leader: true, pref: ringPref + 5 },
          { a: 'n', x: x - w / 2, y: y - d - h, leader: true, pref: ringPref + 6 },
          { a: 's', x: x - w / 2, y: y + d, leader: true, pref: ringPref + 7 },
        );
      }
      return base.concat(rings);
    }
    const far = base.map((c, idx) => ({
      a: c.a,
      leader: true,
      pref: 10 + idx,
      x: x + (c.x - x) * 2.6 + (c.x < x ? -6 : c.x > x ? 6 : 0),
      y: y + (c.y - y) * 2.6 + (c.y < y ? -6 : c.y > y ? 6 : 0),
    }));
    return base.concat(far);
  };

  const inFrame = (rc: { x: number; y: number; w: number; h: number }) =>
    rc.x >= 4 && rc.y >= 4 && rc.x + rc.w <= frameW - 4 && rc.y + rc.h <= frameH - 4;

  const rectMarkerHit = (rc: { x: number; y: number; w: number; h: number }, sx: number, sy: number) =>
    markers.some((m) => {
      if (m.x === sx && m.y === sy) return false;
      const nx = Math.max(rc.x, Math.min(m.x, rc.x + rc.w));
      const ny = Math.max(rc.y, Math.min(m.y, rc.y + rc.h));
      return Math.hypot(m.x - nx, m.y - ny) < m.r;
    });

  const rectRouteHit = (rc: { x: number; y: number; w: number; h: number }, sx: number, sy: number) => {
    const cx = rc.x + rc.w / 2;
    const cy = rc.y + rc.h / 2;
    const rad = Math.hypot(rc.w, rc.h) / 2;
    for (const rl of routeLines) {
      for (let i = 1; i < rl.pts.length; i++) {
        const [ax, ay] = rl.pts[i - 1];
        const [bx, by] = rl.pts[i];
        if ((ax === sx && ay === sy) || (bx === sx && by === sy)) continue;
        if (segDist(cx, cy, ax, ay, bx, by) < ROUTE_BUFFER + rad * 0.45) return true;
      }
    }
    return false;
  };

  interface Candidate {
    id: string;
    hidden?: boolean;
    text?: string;
    px?: number;
    py?: number;
    x?: number;
    y?: number;
    rc?: { x: number; y: number; w: number; h: number };
    anchor?: string;
    zbucket?: ZoomBucket;
    rank?: 1 | 2 | 3;
    font?: number;
    cost: number;
    leader?: { fromX: number; fromY: number; toX: number; toY: number } | null;
  }

  const unresolved: string[] = [];
  const candidatesPerPlace: Array<{ id: string; rank: 1 | 2 | 3; cands: Candidate[] }> = [];

  for (const p of activePlaces) {
    const rk = effRank(p);
    const { x, y } = p.placements.levant!;
    const text = p.names.ru;
    const startBi = BUCKETS.indexOf(RANK_BUCKET[rk]);
    const mr = markerR(rk);
    const cands: Candidate[] = [];
    for (let bi = startBi; bi < BUCKETS.length; bi++) {
      const fs2 = BUCKET_FONT[BUCKETS[bi]];
      const w = Math.max(text.length * fs2 * CHAR_W, 10);
      const h = fs2 + 2;
      for (const c of anchorsFor(x, y, w, h, mr)) {
        const rc = { x: c.x, y: c.y, w, h };
        if (!inFrame(rc) || rectMarkerHit(rc, x, y) || rectRouteHit(rc, x, y)) continue;
        const demoteCost = (bi - startBi) * (rk <= 2 ? 1000 : 40);
        const seaDriftPenalty = x >= 560 && y >= 500 && y <= 900 && rc.x < 570 ? 30 : 0;
        const leaderObj = c.leader
          ? { fromX: x, fromY: y, toX: c.x < x ? rc.x + rc.w : rc.x, toY: rc.y + h / 2 }
          : null;
        const leaderDist = leaderObj
          ? Math.hypot(leaderObj.toX - leaderObj.fromX, leaderObj.toY - leaderObj.fromY)
          : 0;
        const leaderCost = c.leader
          ? options.leaderRings && options.leaderRings.length > 0
            ? 24 + leaderDist * 0.9
            : 15
          : 0;
        const cost = demoteCost + seaDriftPenalty + leaderCost + c.pref * 0.2;
        cands.push({
          id: p.id,
          text,
          px: x,
          py: y,
          x: rc.x,
          y: rc.y + h - 2,
          rc,
          anchor: c.a,
          zbucket: BUCKETS[bi],
          rank: rk,
          font: fs2,
          cost,
          leader: leaderObj,
        });
      }
    }
    if (rk >= 3) {
      cands.push({ id: p.id, hidden: true, cost: 220 });
    }
    if (cands.length === 0) {
      // Mandatory rank <= 2 place with zero geometrically admissible candidates:
      // expose explicitly in `unresolved` rather than crashing or silently hiding.
      unresolved.push(p.id);
    } else {
      candidatesPerPlace.push({ id: p.id, rank: rk, cands });
    }
  }

  let rng = options.seed ?? 20261210;
  const rand = () => {
    rng |= 0;
    rng = (rng + 0x6d2b79f5) | 0;
    let t = Math.imul(rng ^ (rng >>> 15), 1 | rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const greedyMap = new Map((options.greedySeed ?? []).map((l) => [l.id, l]));
  const hasLeaderRings = Boolean(options.leaderRings && options.leaderRings.length > 0);
  const state = candidatesPerPlace.map((item) => {
    const gl = greedyMap.get(item.id);
    if (!gl) return hasLeaderRings ? 0 : item.cands.length - 1;
    const idx = item.cands.findIndex(
      (c) => !c.hidden && c.zbucket === gl.zbucket && Math.abs((c.x ?? 0) - gl.x) < 1e-3 && Boolean(c.leader) === Boolean(gl.leader),
    );
    return idx >= 0 ? idx : 0;
  });

  const totalCost = (st: number[]) => {
    let c = 0;
    let overlaps = 0;
    for (let i = 0; i < st.length; i++) {
      const ci = candidatesPerPlace[i].cands[st[i]];
      c += ci.cost;
      if (ci.hidden || !ci.rc) continue;
      for (let j = i + 1; j < st.length; j++) {
        const cj = candidatesPerPlace[j].cands[st[j]];
        if (!cj.hidden && cj.rc && rectOverlap(ci.rc, cj.rc, PAD)) overlaps++;
      }
    }
    return c + overlaps * 5000;
  };

  let bestState = state.slice();
  if (state.length > 0) {
    let curCost = totalCost(state);
    let bestCost = curCost;

    for (let iter = 0; iter < iterations; iter++) {
      const temp = 60 * Math.pow(0.005, iter / iterations);
      const i = Math.floor(rand() * state.length);
      const nC = candidatesPerPlace[i].cands.length;
      if (nC <= 1) continue;
      const oldIdx = state[i];
      const newIdx = Math.floor(rand() * nC);
      if (newIdx === oldIdx) continue;
      state[i] = newIdx;
      const nextCost = totalCost(state);
      const dE = nextCost - curCost;
      if (dE <= 0 || rand() < Math.exp(-dE / Math.max(temp, 1e-6))) {
        curCost = nextCost;
        if (curCost < bestCost) {
          bestCost = curCost;
          bestState = state.slice();
        }
      } else {
        state[i] = oldIdx;
      }
    }

    if (hasLeaderRings) {
      // Deterministic coordinate-descent tightening: snap any unnecessarily
      // distant leader label back to the lowest-cost zero-overlap anchor.
      for (let pass = 0; pass < 2; pass++) {
        let improved = false;
        for (let i = 0; i < bestState.length; i++) {
          const curIdx = bestState[i];
          const curC = candidatesPerPlace[i].cands[curIdx];
          let bestLocalIdx = curIdx;
          let bestLocalCost = curC.cost;
          for (let k = 0; k < candidatesPerPlace[i].cands.length; k++) {
            const cand = candidatesPerPlace[i].cands[k];
            if (cand.cost >= bestLocalCost) continue;
            if (!cand.hidden && cand.rc) {
              let hits = false;
              for (let j = 0; j < bestState.length; j++) {
                if (j === i) continue;
                const other = candidatesPerPlace[j].cands[bestState[j]];
                if (!other.hidden && other.rc && rectOverlap(cand.rc, other.rc, PAD)) {
                  hits = true;
                  break;
                }
              }
              if (hits) continue;
            }
            bestLocalIdx = k;
            bestLocalCost = cand.cost;
          }
          if (bestLocalIdx !== curIdx) {
            bestState[i] = bestLocalIdx;
            improved = true;
          }
        }
        if (!improved) break;
      }
    }
  }

  const labels: PlacedCartoLabel[] = [];
  const hidden: string[] = [];
  const perBucket: Record<ZoomBucket, number> = { far: 0, mid: 0, close: 0, detail: 0 };
  let leaderCount = 0;

  for (let i = 0; i < bestState.length; i++) {
    const ci = candidatesPerPlace[i].cands[bestState[i]];
    if (ci.hidden || !ci.rc || !ci.zbucket || !ci.rank || !ci.font || !ci.anchor || !ci.text) {
      hidden.push(ci.id);
    } else {
      perBucket[ci.zbucket]++;
      if (ci.leader) leaderCount++;
      labels.push({
        id: ci.id,
        text: ci.text,
        x: ci.x!,
        y: ci.y!,
        px: ci.px!,
        py: ci.py!,
        anchor: ci.anchor,
        zbucket: ci.zbucket,
        rank: ci.rank,
        font: ci.font,
        w: ci.rc.w,
        h: ci.rc.h,
        zoomMaxW: BUCKET_ZOOM_MAX_W[ci.zbucket],
        leader: ci.leader ?? null,
      });
    }
  }

  return {
    labels,
    hidden,
    unresolved,
    overlaps: verifyLabelNoOverlap(labels, 0),
    stats: {
      activeCount: activePlaces.length,
      placedCount: labels.length,
      hiddenCount: hidden.length,
      unresolvedCount: unresolved.length,
      leaderCount,
      perBucket,
    },
    accounting: {
      inputCount: placesAll.length,
      excludedIds,
      missingPlacementIds,
      suppressedClusterIds,
      activeCount: activePlaces.length,
      placedCount: labels.length,
      hiddenCount: hidden.length,
      unresolvedCount: unresolved.length,
    },
  };
}
