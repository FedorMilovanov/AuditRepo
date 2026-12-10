/**
 * module.test.mjs — headless acceptance for the portable TS module.
 * Run:  node --experimental-strip-types test/module.test.mjs
 * Inputs: fixtures/real-pairs.json (real corpus pairs, extracted from
 * evidence reports) + evidence/vt-nav-fixtures/*.html (real probe pages).
 * Output: ../evidence/module-test-report.json
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, "..");                      // .../2026-12-10/module
const EVID = join(PKG, "..", "evidence");

const { buildMatingUnits, validateUnitModel, summary, refKey, layoutUnitRow, checkUnitRowGeometry } =
  await import(join(HERE, "..", "src", "mating-unit.ts"));
const { createNameRegistry, isCapturableBox, prefersReducedMotion, hasCrossDocAtRule, evaluateCrossDoc, detectVT } =
  await import(join(HERE, "..", "src", "vt-safety.ts"));

const fixtures = JSON.parse(readFileSync(join(PKG, "fixtures", "real-pairs.json"), "utf8"));
const jac = fixtures.jacob_family;

const checks = {};
const details = {};

// ---------------------------------------------------------------------------
// M1. Real Jacob-family relations (from committed fixture evidence)
// ---------------------------------------------------------------------------
const JK = "israel--gen-25-26";
const wives = ["leviah--gen-29-33", "rachel--gen-30-22"]; // Лия, Рахиль (ids preserved)
const liaKids = ["reuben--gen-29-32", "simeon--gen-29-33", "levi--gen-29-34", "judah--gen-29-35",
  "issachar--gen-30-18", "zebulun--gen-30-20"];
const rachelKids = ["joseph--gen-30-24", "benjamin--gen-35-18"];
const motherless = ["dan--gen-30-6", "naphtali--gen-30-8", "gad--gen-30-11", "asher--gen-30-13"];
const jacobChildren = [...liaKids, ...rachelKids, ...motherless];

// Jesus case (legal ≠ biological; attach via mother)
const JOSEPH = "joseph--mat-1-16", MARIA = "maria--mat-1-16", JESUS = "jesus--mat-1-18";
// Abraham unit (real pair, no child ids in evidence → spouse only)
const ABRAHAM = "abraham--gen-11-26", SARRAH = "sarrah--gen-11-29";

const persons = [
  { id: JK, gender: "m" }, { id: wives[0], gender: "f" }, { id: wives[1], gender: "f" },
  ...jacobChildren.map((id) => ({ id })),
  { id: JOSEPH, gender: "m" }, { id: MARIA, gender: "f" }, { id: JESUS },
  { id: ABRAHAM, gender: "m" }, { id: SARRAH, gender: "f" },
];

const relations = [
  { kind: "spouse", from: JK, to: wives[0] },
  { kind: "spouse", from: JK, to: wives[1] },
  { kind: "spouse", from: JOSEPH, to: MARIA },
  { kind: "spouse", from: ABRAHAM, to: SARRAH },
  ...jacobChildren.map((c) => ({ kind: "parent", from: JK, to: c, role: "father" })),
  ...liaKids.map((c) => ({ kind: "parent", from: wives[0], to: c, role: "mother" })),
  ...rachelKids.map((c) => ({ kind: "parent", from: wives[1], to: c, role: "mother" })),
  { kind: "parent", from: MARIA, to: JESUS, role: "mother" },
  { kind: "legal-parent", from: JOSEPH, to: JESUS },
];

const model = buildMatingUnits(persons, relations);
const sc = validateUnitModel(model, relations);

checks.M1_S1_every_child_attaches_once = sc.S1_all_children_attached_once;
checks.M1_S2_deterministic = sc.S2_deterministic && summary(model) === summary(buildMatingUnits(persons, relations));
checks.M1_S3_legal_never_biological = sc.S3_legal_not_biological;
checks.M1_S4_groups_disjoint = sc.S4_groups_disjoint;
checks.M1_S5_group_mother_matches_edges = sc.S5_group_mother_matches_edges;
checks.M1_S6_no_invented_wives = sc.S6_no_invented_wives;

// expected structure on this real subset
checks.M2_units_with_wives_exactly_3 =
  Object.values(model.units).filter((u) => u.wives.length > 0).length === 3;
checks.M2_multi_parent_children_attach_via_father =
  [...liaKids, ...rachelKids].every((c) => model.attachVia[c] === "father") &&
  [...liaKids, ...rachelKids].length === 8;
checks.M2_motherless_explicit_group =
  motherless.every((c) => model.attach[c] === JK) &&
  Object.keys(model.groups[JK]).includes("null") &&
  model.groups[JK]["null"].length === 4;
checks.M2_jesus_attached_via_mother_not_legal_father =
  model.attach[JESUS] === JOSEPH && model.attachVia[JESUS] === "mother" &&
  !relations.some((r) => r.kind === "parent" && r.role === "father" && r.to === JESUS);
checks.M2_no_false_adjacency = (() => {
  const motherEdge = (c, m) => relations.some((r) => r.kind === "parent" && r.role === "mother" && r.to === c && r.from === m);
  const motherlessInData = (c) => !relations.some((r) => r.kind === "parent" && r.role === "mother" && r.to === c);
  for (const [ukey, byMom] of Object.entries(model.groups)) {
    for (const [mk, kids] of Object.entries(byMom)) {
      for (const c of kids) {
        if (model.attach[c] !== ukey) return false;
        if (mk === "null" ? !motherlessInData(c) : !motherEdge(c, mk)) return false;
      }
    }
  }
  return true;
})();

// ---------------------------------------------------------------------------
// M3. Jacob unit-row geometry (port of fixture 8/8)
// ---------------------------------------------------------------------------
const firstRef = (c) => c; // ids already carry scripture order in this subset
const names = Object.fromEntries(persons.map((p) => [p.id, p.id]));
const layout = () => layoutUnitRow(JK, model, firstRef, { nameOf: (id) => names[id] ?? id });
const L1 = layout(), L2 = layout();
const gc = checkUnitRowGeometry(L1, JK, model,
  (c) => relations.some((r) => r.kind === "parent" && r.role === "father" && r.from === JK && r.to === c),
  (c) => relations.some((r) => r.kind === "parent" && r.role === "mother" && r.to === c));

checks.M3_a_one_unit_per_child = gc.a_one_unit_per_child;
checks.M3_b_no_child_box_overlap = gc.b_no_child_box_overlap;
checks.M3_b_vertical_ordering = gc.b_vertical_ordering;
checks.M3_d_membership_matches_relations = gc.d_membership_matches_relations;
checks.M3_e_unrecorded_group_explicit = gc.e_unrecorded_group_explicit;
checks.M3_e_no_invented_mother_edges = gc.e_no_invented_mother_edges;
checks.M3_c_layout_deterministic = JSON.stringify(L1) === JSON.stringify(L2);
details.jacob_groups = L1.groupRects.map((g) => ({ mother: g.mother, n: g.children.length }));

// refKey scripture ordering sanity
checks.M4_refkey_order = (() => {
  const a = refKey("Быт 29:32"), b = refKey("Быт 29:33"), c = refKey("Быт 30:24");
  return a[1] === 29 && a[2] === 32 && a < b && b < c && refKey(undefined)[0] === 99;
})();

// committed reference checks from the live-corpus runs must still be all-pass
checks.M5_reference_reports_all_pass =
  Object.values(fixtures.checks_reference.scale).every(Boolean) &&
  Object.values(fixtures.checks_reference.fixture).every(Boolean) &&
  fixtures.corpus_stats.persons === 154 &&
  fixtures.corpus_stats.units_total === 110;

// ---------------------------------------------------------------------------
// VT-safety (pure logic + real probe fixture pages)
// ---------------------------------------------------------------------------
const reg = createNameRegistry();
checks.V1_claim_ok_then_duplicate_rejected =
  reg.claim("vt-card").ok === true && reg.claim("vt-card").ok === false &&
  reg.claim("vt-card").reason === "duplicate" && reg.size() === 1;

checks.V2_capture_boundary =
  isCapturableBox({ tagName: "DIV", namespaceURI: "http://www.w3.org/1999/xhtml" }) === true &&
  isCapturableBox({ tagName: "svg", namespaceURI: "http://www.w3.org/2000/svg" }) === true &&
  isCapturableBox({ tagName: "g", namespaceURI: "http://www.w3.org/2000/svg" }) === false &&
  isCapturableBox({ tagName: "rect", namespaceURI: "http://www.w3.org/2000/svg" }) === false &&
  isCapturableBox({ tagName: "TEXT", namespaceURI: "http://www.w3.org/2000/svg" }) === false;

checks.V3_reduced_motion_injectable =
  prefersReducedMotion(() => true) === true && prefersReducedMotion(() => false) === false &&
  prefersReducedMotion() === false; // Node: no matchMedia → false, caller gates

// real probe pages: page1 = product pattern (no at-rule), page1b3/page1e carry the rule
const read = (f) => readFileSync(join(EVID, "vt-nav-fixtures", f), "utf8");
const p1 = read("page1.html"), p1b3 = read("page1b3.html"), p1e = read("page1e.html");
checks.V4_atrule_matrix_on_real_fixtures =
  evaluateCrossDoc(p1).participates === false &&       // case A: product pattern → no cross-doc VT
  evaluateCrossDoc(p1b3).participates === true &&      // case B3: rule present → works
  evaluateCrossDoc(p1e).participates === true &&       // case E source side
  hasCrossDocAtRule("/* none */") === false;
details.atrule = { page1: evaluateCrossDoc(p1), page1b3: evaluateCrossDoc(p1b3), page1e: evaluateCrossDoc(p1e) };

// detectVT in Node: no document → both false (honest headless boundary)
const dv = detectVT();
checks.V5_detect_headless_safe = dv.startViewTransition === false;

// ---------------------------------------------------------------------------
const allPass = Object.values(checks).every(Boolean);
const report = {
  module: "g09-portable-ts",
  generated: new Date().toISOString(),
  runtime: `node ${process.version} (--experimental-strip-types)`,
  checks, details,
  all_pass: allPass,
};
mkdirSync(EVID, { recursive: true });
writeFileSync(join(EVID, "module-test-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ all_pass: allPass, failed: Object.entries(checks).filter(([, v]) => !v).map(([k]) => k) }, null, 2));
process.exit(allPass ? 0 : 1);
