/**
 * edge-route.ts — H-ER: deterministic edge routing over the mating-unit
 * row layout (specialist zone: mating-unit/edge routing, MAX ATLAS mandate).
 *
 * Gold lineage: pedigree/interval-graph sandwich (Tores & Barillot 2001),
 * CraneFoot duplicate-transformation tidy pedigrees (Mäkinen et al. 2005) —
 * couple row → sibling bar → child drops, channels assigned so no segment
 * crosses a box it is not attached to.
 *
 * Fixes a real defect found in the wave-2 fixture render
 * (evidence/mating_unit_fixture.svg): the non-adjacent marriage bar
 * Лия→Иаков (136,52)→(268,52) strikes THROUGH Рахиль's box (154..250).
 * Here: adjacent spouse pairs = direct gap line; non-adjacent = elevated
 * stacked channels above the row (never through a box).
 *
 * Zero dependencies; pure functions; no DOM.
 */
import type { UnitRowLayout } from "./mating-unit.js";

export type EdgeKind =
  | "marriage-direct"   // adjacent spouse pair, horizontal through the gap
  | "marriage-elevated" // non-adjacent spouse, stacked channel above the row
  | "trunk"             // unit origin → sibship bar (single descent)
  | "sibship"           // horizontal sibling bar across group centers
  | "group-drop"        // sibship → group label
  | "child-drop";       // group label → child box top

export interface EdgePath {
  kind: EdgeKind;
  /** SVG polyline "M x y L x y ..." — integer-grid deterministic */
  d: string;
  /** endpoints for assertions: [from, to] as [x,y] pairs */
  from: [number, number];
  to: [number, number];
}

export interface RouteOptions {
  cw?: number;          // child/box width  (layout default 96)
  ch?: number;          // box height       (layout default 44)
  elevatedBase?: number; // first elevated channel y (default yUnit - 14)
  elevatedStep?: number; // stacking step         (default 8)
}

const poly = (pts: Array<[number, number]>): string =>
  "M " + pts.map(([x, y]) => `${x} ${y}`).join(" L ");

export function routeUnitEdges(l: UnitRowLayout, opts: RouteOptions = {}): EdgePath[] {
  const CW = opts.cw ?? 96;
  const CH = opts.ch ?? 44;
  const elev0 = opts.elevatedBase ?? l.yUnit - 14;
  const elevStep = opts.elevatedStep ?? 8;
  const out: EdgePath[] = [];

  // --- marriage bars along the unit row ---
  const row = l.boxes; // wives left-to-right, husband rightmost
  for (let i = 0; i < row.length; i++) {
    const a = row[i];
    if (a.kind !== "wife") continue;
    const husband = row[row.length - 1];
    const hi = row.indexOf(husband);
    const ai = row.indexOf(a);
    const midA: [number, number] = [a.x + CW / 2, a.y + CH / 2];
    if (hi - ai === 1) {
      // adjacent: direct line through the gap (right edge → left edge)
      const from: [number, number] = [a.x + CW, a.y + CH / 2];
      const to: [number, number] = [husband.x, husband.y + CH / 2];
      out.push({ kind: "marriage-direct", d: poly([from, to]), from, to });
    } else {
      // non-adjacent: elevated stacked channel above the row — never through a box
      const yE = elev0 - (ai % row.length) * elevStep;
      const fromTop: [number, number] = [midA[0], a.y];
      const chanA: [number, number] = [midA[0], yE];
      const chanH: [number, number] = [husband.x + CW / 2, yE];
      const toTop: [number, number] = [husband.x + CW / 2, husband.y];
      out.push({ kind: "marriage-elevated", d: poly([fromTop, chanA, chanH, toTop]), from: fromTop, to: toTop });
    }
  }

  // --- descent: trunk → sibship → group drops → child drops ---
  const husband = row[row.length - 1];
  const originX = husband.x + CW / 2;
  const trunkFrom: [number, number] = [originX, husband.y + CH];
  const trunkTo: [number, number] = [originX, l.ySib];
  out.push({ kind: "trunk", d: poly([trunkFrom, trunkTo]), from: trunkFrom, to: trunkTo });

  const centers = l.groupRects.map((g) => g.x + g.w / 2);
  if (centers.length) {
    const s0: [number, number] = [Math.min(...centers), l.ySib];
    const s1: [number, number] = [Math.max(...centers), l.ySib];
    out.push({ kind: "sibship", d: poly([s0, s1]), from: s0, to: s1 });
    const labelTop = l.yGroupLabel - 18;
    const labelBottom = l.yGroupLabel + 8;
    for (const g of l.groupRects) {
      const cx = g.x + g.w / 2;
      const g0: [number, number] = [cx, l.ySib];
      const g1: [number, number] = [cx, labelTop];
      out.push({ kind: "group-drop", d: poly([g0, g1]), from: g0, to: g1 });
      for (const c of g.children) {
        const [px, py] = l.childPos[c];
        const c0: [number, number] = [px + CW / 2, labelBottom];
        const c1: [number, number] = [px + CW / 2, py];
        out.push({ kind: "child-drop", d: poly([c0, c1]), from: c0, to: c1 });
      }
    }
  }
  void CH;
  return out;
}

/**
 * Classic two-layer crossing count (Walker-II-adjacent metric): pairs of
 * edges (a→x),(b→y) with a before b in `top` and x after y in `bottom`.
 * Used to assert the real subset routes with zero crossings and that the
 * counter itself detects a known-crossing synthetic.
 */
export function countBipartiteCrossings(
  top: string[],
  bottom: string[],
  pairs: Array<[string, string]>,
): number {
  const ti = new Map(top.map((t, i) => [t, i]));
  const bi = new Map(bottom.map((b, i) => [b, i]));
  let n = 0;
  for (let i = 0; i < pairs.length; i++) {
    for (let j = i + 1; j < pairs.length; j++) {
      const [a, x] = pairs[i];
      const [b, y] = pairs[j];
      const ta = ti.get(a), tb = ti.get(b), bx = bi.get(x), by = bi.get(y);
      if (ta === undefined || tb === undefined || bx === undefined || by === undefined) continue;
      if (ta === tb || bx === by) continue;
      if ((ta < tb && bx > by) || (ta > tb && bx < by)) n++;
    }
  }
  return n;
}
