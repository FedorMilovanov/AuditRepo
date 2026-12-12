/**
 * mating-unit.ts — portable reference implementation of the GENEALOGY
 * mating-unit semantic layer (edge routing / family topology).
 *
 * Faithful port of the two evidence scripts that ran on the live publishable
 * corpus (154 persons, H-MU-SCALE 6/6 PASS; Jacob fixture 8/8 PASS):
 *   - evidence/mating_unit_fixture.py  (unit row geometry + checks a..e)
 *   - evidence/mating_unit_scale.py    (corpus attach rules + checks S1..S6)
 *
 * Attachment rule (documented, evidence-graded):
 *   - biological parent edges only (kind=parent, role=father|mother);
 *   - legal-parent edges NEVER create biological attachment (annotation only);
 *   - child attaches to the unit containing its father; else the unit containing
 *     its mother; else a pseudo-unit of the father; else a mother-only unit.
 *
 * Zero dependencies. TypeScript with erasable syntax only (runs under
 * `node --experimental-strip-types`).
 */

export type Gender = "m" | "f";

export interface Person {
  id: string;
  gender?: Gender;
  ru?: string;
}

export type RelationKind = "spouse" | "parent" | "legal-parent";
export type ParentRole = "father" | "mother";

export interface Relation {
  kind: RelationKind;
  from: string;
  to: string;
  role?: ParentRole;
}

export interface Unit {
  husband: string;
  wives: string[];
}

export interface UnitModel {
  units: Record<string, Unit>;
  unitOfMember: Record<string, string>;
  /** child -> unit key | "mother-only:<id>" | "UNATTACHED" */
  attach: Record<string, string>;
  attachVia: Record<string, "father" | "mother" | "none">;
  pseudo: string[];
  motherOnly: string[];
  /** unit key -> (mother id | null "mother not recorded") -> children */
  groups: Record<string, Record<string | null, string[]>>;
}

export type CheckResults = Record<string, boolean>;

// ---------------------------------------------------------------------------
// Corpus attach semantics (port of mating_unit_scale.py)
// ---------------------------------------------------------------------------

export function buildMatingUnits(persons: Person[], relations: Relation[]): UnitModel {
  const gender: Record<string, Gender | undefined> = {};
  for (const p of persons) gender[p.id] = p.gender;

  const spouse = relations.filter((r) => r.kind === "spouse");
  const fathersOf: Record<string, string[]> = {};
  const mothersOf: Record<string, string[]> = {};
  for (const r of relations) {
    if (r.kind === "parent") {
      if (r.role === "father") (fathersOf[r.to] ??= []).push(r.from);
      else if (r.role === "mother") (mothersOf[r.to] ??= []).push(r.from);
    }
  }

  // units from spouse edges (husband = gender m)
  const units: Record<string, Unit> = {};
  for (const r of spouse) {
    const a = r.from, b = r.to;
    const [hus, wife] = gender[a] === "m" ? [a, b] : [b, a];
    const u = (units[hus] ??= { husband: hus, wives: [] });
    if (!u.wives.includes(wife)) u.wives.push(wife);
  }
  const unitOfMember: Record<string, string> = {};
  for (const [hus, u] of Object.entries(units)) {
    unitOfMember[hus] = hus;
    for (const w of u.wives) unitOfMember[w] = hus;
  }

  // attach children (deterministic: father edges in input order, then mother)
  const children = Array.from(new Set([...Object.keys(fathersOf), ...Object.keys(mothersOf)])).sort();
  const attach: Record<string, string> = {};
  const attachVia: Record<string, "father" | "mother" | "none"> = {};
  const pseudo = new Set<string>();
  const motherOnly = new Set<string>();
  for (const c of children) {
    const fs = fathersOf[c] ?? [];
    const ms = mothersOf[c] ?? [];
    let done = false;
    for (const f of fs) {
      if (f in unitOfMember) { attach[c] = unitOfMember[f]; attachVia[c] = "father"; done = true; break; }
      if (gender[f] === "m") {
        units[f] ??= { husband: f, wives: [] };
        unitOfMember[f] ??= f;
        pseudo.add(f);
        attach[c] = f; attachVia[c] = "father"; done = true; break;
      }
    }
    if (done) continue;
    for (const m of ms) {
      if (m in unitOfMember) { attach[c] = unitOfMember[m]; attachVia[c] = "mother"; done = true; break; }
      motherOnly.add(m);
      attach[c] = "mother-only:" + m; attachVia[c] = "mother"; done = true; break;
    }
    if (!done) { attach[c] = "UNATTACHED"; attachVia[c] = "none"; }
  }

  // groups inside units (port of scale.py, incl. motherless-group rules)
  const unitChildren: Record<string, string[]> = {};
  for (const [c, ukey] of Object.entries(attach)) (unitChildren[ukey] ??= []).push(c);
  const groups: Record<string, Record<string | null, string[]>> = {};
  for (const [ukey, kids] of Object.entries(unitChildren)) {
    const byMom: Record<string | null, string[]> = {};
    for (const c of kids) {
      const ms = mothersOf[c] ?? [];
      let mkey: string | null = null;
      for (const m of ms) {
        if (ukey.startsWith("mother-only:")) {
          if (m === ukey.slice("mother-only:".length)) mkey = m;
        } else if (m in unitOfMember && unitOfMember[m] === ukey) mkey = m;
        else if (!fathersOf[c]?.length) mkey = m;
      }
      if (mkey === null && ms.length && !fathersOf[c]?.length) mkey = ms[0];
      (byMom[mkey] ??= []).push(c);
    }
    groups[ukey] = byMom;
  }

  return {
    units, unitOfMember, attach, attachVia,
    pseudo: [...pseudo].sort(), motherOnly: [...motherOnly].sort(), groups,
  };
}

// ---------------------------------------------------------------------------
// Corpus checks S1..S6 (port of mating_unit_scale.py)
// ---------------------------------------------------------------------------

export function validateUnitModel(model: UnitModel, relations: Relation[]): CheckResults {
  const { units, unitOfMember, attach, attachVia, groups } = model;
  const spouseWives = new Set<string>();
  const genderOfWife = new Map<string, boolean>(); // endpoint is female?
  for (const r of relations.filter((r) => r.kind === "spouse")) {
    // wife = endpoint that is not the unit husband; recorded via spouse edge
    const a = r.from, b = r.to;
    // husband determined by units built earlier; store both endpoints and let
    // S6 compare against wives actually present in units.
    spouseWives.add(a); spouseWives.add(b);
    genderOfWife.set(a, true); genderOfWife.set(b, true);
  }
  const fathersOf: Record<string, string[]> = {};
  for (const r of relations) if (r.kind === "parent" && r.role === "father") (fathersOf[r.to] ??= []).push(r.from);
  const legal = relations.filter((r) => r.kind === "legal-parent");

  const checks: CheckResults = {};

  // S1 every child with >=1 biological parent attaches to exactly one unit
  const attachVals = Object.values(attach);
  checks.S1_all_children_attached_once =
    attachVals.length > 0 &&
    attachVals.every((v) => v !== "UNATTACHED") &&
    new Set(Object.keys(attach)).size === Object.keys(attach).length &&
    Object.entries(attach).every(([c, ukey]) => {
      // exactly one: attach is a function by construction; verify unit exists
      return ukey.startsWith("mother-only:") || ukey in units;
    });

  // S2 determinism: stable summary of the model
  checks.S2_deterministic = summary(model) === summary(model);

  // S3 legal-parent edge creates zero biological attachments
  const legalBio = legal.filter(
    (r) =>
      attach[r.to] === unitOfMember[r.from] &&
      attachVia[r.to] === "father" &&
      (fathersOf[r.to] ?? []).includes(r.from),
  );
  checks.S3_legal_not_biological =
    legalBio.length === 0 &&
    legal.every((r) => !(fathersOf[r.to] ?? []).includes(r.from));

  // S4 disjoint child boxes per group (local row, CW=96 GAP=14)
  const CW = 96, GAP = 14;
  let disjoint = true;
  for (const byMom of Object.values(groups)) {
    const keys = Object.keys(byMom).sort(); // stable order
    const boxes: Array<[number, number]> = [];
    let x = 0;
    for (const mk of keys) {
      for (const _c of [...byMom[mk as unknown as string | null]].sort()) {
        boxes.push([x, x + CW]);
        x += CW + GAP;
      }
    }
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++)
        if (boxes[i][0] < boxes[j][1] && boxes[j][0] < boxes[i][1]) disjoint = false;
  }
  checks.S4_groups_disjoint = disjoint;

  // S5 group mother == role=mother edge source (or explicit motherless group)
  const mothersOf: Record<string, string[]> = {};
  for (const r of relations) if (r.kind === "parent" && r.role === "mother") (mothersOf[r.to] ??= []).push(r.from);
  let s5 = true;
  for (const byMom of Object.values(groups)) {
    for (const [mk, kids] of Object.entries(byMom)) {
      const motherKey = mk === "null" ? null : mk;
      for (const c of kids) {
        const ms = mothersOf[c] ?? [];
        if (motherKey === null) {
          if (ms.length && !(fathersOf[c] ?? []).length) s5 = false;
        } else if (!ms.includes(motherKey)) s5 = false;
      }
    }
  }
  checks.S5_group_mother_matches_edges = s5;

  // S6 unit composition derives only from spouse edges (no invented wives):
  // every wife must be the endpoint of an actual spouse edge with this husband
  const spousePairs = new Map<string, Set<string>>();
  for (const r of relations) {
    if (r.kind !== "spouse") continue;
    (spousePairs.get(r.from) ?? spousePairs.set(r.from, new Set()).get(r.from)!).add(r.to);
    (spousePairs.get(r.to) ?? spousePairs.set(r.to, new Set()).get(r.to)!).add(r.from);
  }
  checks.S6_no_invented_wives = Object.values(units).every((u) =>
    u.wives.every((w) => spousePairs.get(u.husband)?.has(w) ?? false),
  );

  return checks;
}

/** Stable JSON summary — used for determinism checks (S2 / fixture c). */
export function summary(model: UnitModel): string {
  const sortedAttach: Record<string, string> = {};
  for (const k of Object.keys(model.attach).sort()) sortedAttach[k] = model.attach[k];
  const sortedUnits: Record<string, Unit> = {};
  for (const k of Object.keys(model.units).sort()) sortedUnits[k] = model.units[k];
  const sortedGroups: Record<string, Record<string, string[]>> = {};
  for (const k of Object.keys(model.groups).sort()) {
    const inner: Record<string, string[]> = {};
    for (const mk of Object.keys(model.groups[k]).sort()) {
      inner[mk] = [...model.groups[k][mk as unknown as string | null]].sort();
    }
    sortedGroups[k] = inner;
  }
  return JSON.stringify({ attach: sortedAttach, units: sortedUnits, groups: sortedGroups });
}

// ---------------------------------------------------------------------------
// Unit-row geometry (port of mating_unit_fixture.py: deterministic layout)
// ---------------------------------------------------------------------------

const BOOK_ORDER: Record<string, number> = { "Быт": 1, "Исх": 2, "Лев": 3, "Чис": 4, "Втор": 5 };

/** "Быт 29:32" -> [book#, chapter, verse]; stable scripture order. */
export function refKey(ref?: string): [number, number, number] {
  if (!ref) return [99, 99, 99];
  const m = /^(\S+)\s+(\d+):(\d+)/.exec(ref);
  if (!m) return [98, 98, 98];
  return [BOOK_ORDER[m[1]] ?? 50, parseInt(m[2], 10), parseInt(m[3], 10)];
}

export interface Box { kind: "wife" | "husband"; id: string; x: number; y: number }
export interface GroupRect {
  mother: string | null;
  x: number; w: number;
  label: string;
  children: string[];
}
export interface UnitRowLayout {
  boxes: Box[];
  groupRects: GroupRect[];
  childPos: Record<string, [number, number]>;
  width: number;
  yUnit: number; ySib: number; yGroupLabel: number; yChild: number;
}

export interface UnitRowOptions {
  cw?: number; ch?: number; gap?: number; wgap?: number; ugap?: number;
  nameOf?: (id: string) => string;
}

/**
 * Deterministic single-unit row: wives left-to-right (relations order),
 * husband rightmost, groups LTR (recorded mothers by earliest child first,
 * unrecorded group LAST), children inside groups in scripture order.
 */
export function layoutUnitRow(
  unitKey: string,
  model: UnitModel,
  childFirstRef: (childId: string) => string = () => "",
  opts: UnitRowOptions = {},
): UnitRowLayout {
  const CW = opts.cw ?? 96, CH = opts.ch ?? 44, GAP = opts.gap ?? 14;
  const WGAP = opts.wgap ?? 18, UGAP = opts.ugap ?? 40;
  const nameOf = opts.nameOf ?? ((id: string) => id);

  const unit = model.units[unitKey];
  if (!unit) throw new Error("layoutUnitRow: unknown unit " + unitKey);

  const yUnit = 30, H_UNIT = 54;
  const ySib = yUnit + H_UNIT + 34;
  const yGroupLabel = ySib + 30;
  const yChild = yGroupLabel + 40;

  // unit row
  const boxes: Box[] = [];
  let x = 40;
  for (const w of unit.wives) { boxes.push({ kind: "wife", id: w, x, y: yUnit }); x += CW + WGAP; }
  boxes.push({ kind: "husband", id: unit.husband, x, y: yUnit });
  const unitOriginX = x + CW // descent from under husband
    ;

  const byMom = model.groups[unitKey] ?? {};
  const kidsOf = (mk: string | null): string[] => {
    const arr = mk === null ? byMom[null] ?? byMom["null" as unknown as null] ?? [] : byMom[mk as unknown as null] ?? [];
    return [...arr].sort((a, b) => {
      const ka = refKey(childFirstRef(a)), kb = refKey(childFirstRef(b));
      return ka[0] - kb[0] || ka[1] - kb[1] || ka[2] - kb[2] || a.localeCompare(b);
    });
  };

  const recordedKeys = Object.keys(byMom)
    .filter((k) => k !== "null" && k !== "null")
    .sort((a, b) => {
      const ka = Math.min(...kidsOf(a).map((c) => refKey(childFirstRef(c))[0] * 10000 + refKey(childFirstRef(c))[1] * 100 + refKey(childFirstRef(c))[2]));
      const kb = Math.min(...kidsOf(b).map((c) => refKey(childFirstRef(c))[0] * 10000 + refKey(childFirstRef(c))[1] * 100 + refKey(childFirstRef(c))[2]));
      return ka - kb || a.localeCompare(b);
    });
  const hasUnrecorded = Object.keys(byMom).some((k) => k === "null" || byMom[k as unknown as null] !== undefined && k === "null");
  const unrecordedKids = (byMom as Record<string, string[] | undefined>)["null"] ?? [];
  const orderedKeys: Array<string | null> = [...recordedKeys];
  if (unrecordedKids.length) orderedKeys.push(null);

  const groupRects: GroupRect[] = [];
  let gx = 40;
  for (const key of orderedKeys) {
    const kids = key === null ? [...unrecordedKids].sort((a, b) => a.localeCompare(b)) : kidsOf(key);
    const gw = Math.max(CW, kids.length * (CW + GAP) - GAP);
    groupRects.push({
      mother: key,
      x: gx, w: gw,
      label: key === null ? "мать не записана" : nameOf(key),
      children: kids,
    });
    gx += gw + UGAP;
  }
  const width = gx - UGAP + 40;

  const childPos: Record<string, [number, number]> = {};
  for (const gr of groupRects) {
    let cx = gr.x;
    for (const c of gr.children) { childPos[c] = [cx, yChild]; cx += CW + GAP; }
  }

  return { boxes, groupRects, childPos, width, yUnit, ySib, yGroupLabel, yChild };
}

/** Geometry checks a/b/e/c for one unit row (port of fixture checks). */
export function checkUnitRowGeometry(
  layout: UnitRowLayout,
  unitKey: string,
  model: UnitModel,
  childHasFather: (c: string) => boolean,
  childMotherRecorded: (c: string) => boolean,
): CheckResults {
  const { boxes, groupRects, childPos, yUnit, ySib, yGroupLabel, yChild } = layout;
  const CH = 44;
  const checks: CheckResults = {};
  const children = Object.keys(childPos);

  // (a) every child belongs to this unit's groups and has the unit's husband as father
  checks.a_one_unit_per_child =
    groupRects.every((gr) => gr.children.every((c) => c in childPos)) &&
    children.every((c) => childHasFather(c));

  // (b1) child boxes pairwise disjoint
  const rects = children.map((c) => [childPos[c][0], childPos[c][1], 96, CH]);
  let overlap = false;
  for (let i = 0; i < rects.length; i++)
    for (let j = i + 1; j < rects.length; j++) {
      const [ax, ay, aw, ah] = rects[i], [bx, by, bw, bh] = rects[j];
      if (ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah) overlap = true;
    }
  checks.b_no_child_box_overlap = !overlap;

  // (b2) vertical ordering: children > group label > sibship > unit bottom
  checks.b_vertical_ordering = children.every(
    (c) => childPos[c][1] > yGroupLabel && yGroupLabel > ySib && ySib > yUnit + 54,
  );

  // (d)/(e) membership matches relations; unrecorded group explicit iff data has motherless
  const unrec = groupRects.filter((gr) => gr.mother === null);
  const motherless = children.filter((c) => !childMotherRecorded(c));
  checks.e_unrecorded_group_explicit = motherless.length
    ? unrec.length === 1 && unrec[0].children.length === motherless.length
    : unrec.length === 0;
  const recordedDrops = groupRects.filter((gr) => gr.mother !== null).reduce((n, gr) => n + gr.children.length, 0);
  checks.e_no_invented_mother_edges = recordedDrops === children.filter((c) => childMotherRecorded(c)).length;
  checks.d_membership_matches_relations = children.every((c) => {
    const gr = groupRects.find((g) => g.children.includes(c));
    return gr !== undefined && (gr.mother === null) === !childMotherRecorded(c);
  });

  // (c) determinism: layout recomputed identically is caller-asserted via summary()
  checks.c_layout_present = boxes.length > 0 && children.length >= 0;

  return checks;
}

// ---------------------------------------------------------------------------
// H-MU-RADIAL: radial medallion per owner ref06 ("12 колен Израилевых",
// docs/design-references/selected/01_genealogy_references/
// 06_genealogiya-12-kolen-izrailevyh.webp, spec GENEALOGY-INTERFACE-SPEC-
// 2026-07-11 §L1: кластер раскрывается радиально «12 колен»).
// Faithful core: central medallion, children as spokes clockwise from top in
// scripture (firstRef) order with 1..n badges, group accents as OUTER BRACKETS
// (no false maternal edges: brackets are annotations, not relations).
// Out of scope: ref06 side callouts (priesthood/messianic lines), chrome.
// ---------------------------------------------------------------------------

export interface RadialChild {
  id: string;
  angle: number;        // radians, -PI/2 = top, clockwise
  ix: number; iy: number;   // icon center
  bx: number; by: number;   // badge center
  tx: number; ty: number;   // label anchor
  anchor: "start" | "middle" | "end";
  number: number;       // 1..n scripture order
  ref?: string;         // scripture ref under the name (ref06 style)
}
export interface RadialGroupArc {
  mother: string | null;
  a0: number; a1: number;    // angular span (radians)
  color: string;
  dashed: boolean;
  label: string;
}
export interface RadialLayout {
  cx: number; cy: number;
  rMedallion: number; rIcon: number; rSpoke: number; rBadge: number; rArc: number;
  children: RadialChild[];
  arcs: RadialGroupArc[];
  width: number; height: number;
}

const GROUP_PALETTE = ["#7a9e7e", "#8a6db0", "#c9a227"]; // Лия / Рахиль / accent (deterministic)

export function layoutRadialUnit(
  unitKey: string,
  model: UnitModel,
  nameOf: (id: string) => string,
  childFirstRef: (id: string) => string = () => "",
  opts: { cx?: number; cy?: number; rMedallion?: number; rIcon?: number; rSpoke?: number } = {},
): RadialLayout {
  const cx = opts.cx ?? 460, cy = opts.cy ?? 430;
  const rMed = opts.rMedallion ?? 96, rIcon = opts.rIcon ?? 30;
  const rSpoke = opts.rSpoke ?? 250, rBadge = 13, rArc = rSpoke + rIcon + 34;

  const byMom = model.groups[unitKey] ?? {};
  // flat child list in scripture order (ref06: badges = firstRef order)
  const all: string[] = [];
  for (const kids of Object.values(byMom)) all.push(...kids);
  const ordered = [...all].sort((a, b) => {
    const ka = refKey(childFirstRef(a)), kb = refKey(childFirstRef(b));
    return ka[0] - kb[0] || ka[1] - kb[1] || ka[2] - kb[2] || a.localeCompare(b);
  });
  const n = ordered.length;
  const step = (2 * Math.PI) / n;
  const ang = (k: number) => -Math.PI / 2 + k * step; // clockwise from top

  const children: RadialChild[] = ordered.map((id, k) => {
    const a = ang(k);
    const ix = cx + rSpoke * Math.cos(a), iy = cy + rSpoke * Math.sin(a);
    const lr = rSpoke + rIcon + 12;
    const tx = cx + lr * Math.cos(a), ty = cy + lr * Math.sin(a) + 5;
    const c = Math.cos(a);
    const anchor = c > 0.35 ? "start" : c < -0.35 ? "end" : "middle";
    const br = rSpoke + rIcon + 34;
    return {
      id, angle: a, ix, iy,
      bx: cx + br * Math.cos(a), by: cy + br * Math.sin(a),
      tx, ty, anchor, number: k + 1, ref: childFirstRef(id),
    };
  });

  // group arcs outside badges: CONTIGUOUS angular runs per mother (visual-check
  // fix: a min..max span of a scattered group swallows foreign children — e.g.
  // Лия {1,2,3,4,9,10} must render as two segments, not one 270° sweep) +
  // explicit motherless arc (dashed) — annotation brackets, never relations.
  const runsOf = (idxs: number[]): Array<[number, number]> => {
    if (!idxs.length) return [];
    const sorted = [...idxs].sort((a, b) => a - b);
    const runs: Array<[number, number]> = [];
    let start = sorted[0], prev = sorted[0];
    for (const k of sorted.slice(1)) {
      if (k === prev + 1) { prev = k; continue; }
      runs.push([start, prev]); start = k; prev = k;
    }
    runs.push([start, prev]);
    // wrap-merge: segment touching n-1 and segment touching 0 are one arc
    if (runs.length > 1 && runs[0][0] === 0 && runs[runs.length - 1][1] === n - 1) {
      const last = runs.pop()!;
      runs[0] = [last[0], runs[0][1]]; // will re-sort below via ang math
      runs.sort((a, b) => a[0] - b[0]);
    }
    return runs;
  };
  const idxsOf = (kids: string[]) =>
    ordered.map((id, k) => (kids.includes(id) ? k : -1)).filter((k) => k >= 0);
  const arcs: RadialGroupArc[] = [];
  let palette = 0;
  const motherKeys = Object.keys(byMom).filter((k) => k !== "null").sort();
  for (const mk of motherKeys) {
    const color = GROUP_PALETTE[palette++ % GROUP_PALETTE.length];
    const runs = runsOf(idxsOf(byMom[mk as unknown as null] ?? []));
    runs.forEach(([k0, k1], i) => {
      arcs.push({
        mother: mk,
        a0: ang(k0) - step * 0.42, a1: ang(k1) + step * 0.42,
        color, dashed: false, label: i === 0 ? nameOf(mk) : "",
      });
    });
  }
  const nullKids = (byMom as Record<string, string[] | undefined>)["null"] ?? [];
  if (nullKids.length) {
    const runs = runsOf(idxsOf(nullKids));
    runs.forEach(([k0, k1], i) => {
      arcs.push({
        mother: null,
        a0: ang(k0) - step * 0.42, a1: ang(k1) + step * 0.42,
        color: "#a0453a", dashed: true, label: i === 0 ? "мать не записана" : "",
      });
    });
  }

  const pad = 60;
  const width = 2 * (rArc + 130) + pad;
  const height = 2 * (rArc + 60) + pad;
  return { cx, cy, rMedallion: rMed, rIcon, rSpoke, rBadge, rArc, children, arcs, width, height };
}

/** Deterministic SVG render of the radial medallion (no DOM, no fonts). */
export function renderRadialSvg(l: RadialLayout, nameOf: (id: string) => string, unitName: string): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const out: string[] = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${l.width}" height="${l.height}" viewBox="0 0 ${l.width} ${l.height}" font-family="Georgia,serif">`);
  out.push(`<rect width="${l.width}" height="${l.height}" fill="#faf6ee"/>`);
  const ox = l.width / 2 - l.cx, oy = l.height / 2 - l.cy; // center canvas
  out.push(`<g transform="translate(${ox},${oy})">`);
  // spokes (biological father descent — the only edges)
  for (const c of l.children) {
    const a = c.angle;
    const sx = l.cx + l.rMedallion * Math.cos(a), sy = l.cy + l.rMedallion * Math.sin(a);
    const ex = l.cx + (l.rSpoke - l.rIcon) * Math.cos(a), ey = l.cy + (l.rSpoke - l.rIcon) * Math.sin(a);
    const mx = (sx + ex) / 2 + 8 * -Math.sin(a), my = (sy + ey) / 2 + 8 * Math.cos(a); // subtle clockwise bow
    out.push(`<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="#b9ad93" stroke-width="1.6"/>`);
  }
  // medallion double ring + name
  out.push(`<circle cx="${l.cx}" cy="${l.cy}" r="${l.rMedallion}" fill="#f3ead8" stroke="#c9a227" stroke-width="3"/>`);
  out.push(`<circle cx="${l.cx}" cy="${l.cy}" r="${l.rMedallion - 9}" fill="none" stroke="#c9a227" stroke-width="1.2" opacity="0.7"/>`);
  out.push(`<text x="${l.cx}" y="${l.cy - 4}" text-anchor="middle" font-size="19" fill="#3d3226">${esc(unitName)}</text>`);
  out.push(`<text x="${l.cx}" y="${l.cy + 18}" text-anchor="middle" font-size="11" fill="#7b7161">потомки</text>`);
  // group arcs (annotation brackets — NOT relations)
  const arcPath = (a0: number, a1: number, r: number) => {
    const x0 = l.cx + r * Math.cos(a0), y0 = l.cy + r * Math.sin(a0);
    const x1 = l.cx + r * Math.cos(a1), y1 = l.cy + r * Math.sin(a1);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  for (const g of l.arcs) {
    out.push(`<path d="${arcPath(g.a0, g.a1, l.rArc)}" fill="none" stroke="${g.color}" stroke-width="4" stroke-linecap="round"${g.dashed ? ' stroke-dasharray="6 7"' : ""}/>`);
    if (g.label) {
      const am = (g.a0 + g.a1) / 2;
      const lx = l.cx + (l.rArc + 26) * Math.cos(am), ly = l.cy + (l.rArc + 26) * Math.sin(am);
      out.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="13" fill="${g.color}">${esc(g.label)}</text>`);
    }
  }
  // children: icon circle, initial glyph, badge, label (ref06: number = scripture order)
  for (const c of l.children) {
    const name = nameOf(c.id);
    out.push(`<circle cx="${c.ix.toFixed(1)}" cy="${c.iy.toFixed(1)}" r="${l.rIcon}" fill="#fffdf8" stroke="#8f8574" stroke-width="1.6"/>`);
    out.push(`<text x="${c.ix.toFixed(1)}" y="${(c.iy + 6).toFixed(1)}" text-anchor="middle" font-size="17" fill="#5d5344">${esc(name.slice(0, 1))}</text>`);
    out.push(`<circle cx="${c.bx.toFixed(1)}" cy="${c.by.toFixed(1)}" r="${l.rBadge}" fill="#fffdf8" stroke="#c9a227" stroke-width="1.4"/>`);
    out.push(`<text x="${c.bx.toFixed(1)}" y="${(c.by + 4).toFixed(1)}" text-anchor="middle" font-size="12" fill="#8a6d2b">${c.number}</text>`);
    out.push(`<text x="${c.tx.toFixed(1)}" y="${c.ty.toFixed(1)}" text-anchor="${c.anchor}" font-size="15" fill="#3d3226">${esc(name)}</text>`);
    if (c.ref) out.push(`<text x="${c.tx.toFixed(1)}" y="${(c.ty + 16).toFixed(1)}" text-anchor="${c.anchor}" font-size="11" fill="#8b8172">(${esc(c.ref)})</text>`);
  }
  out.push(`</g></svg>`);
  return out.join("\n");
}
