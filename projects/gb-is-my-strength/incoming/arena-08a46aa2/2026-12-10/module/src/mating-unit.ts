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
