/**
 * portability.test.mjs — проверка переносимости модуля на ТЕКУЩИЙ G09.
 *
 * Мандат MAX GB W18 (#741): «Реальный следующий шаг — проверка переносимости
 * на текущем G09 и только необходимая дельта к модулю».
 *
 * Что проверяется (живые publishable-данные Product main, не фикстура):
 *   P1  данные загружаются и совпадают с масштабом корпуса (154/181);
 *   P2  buildMatingUnits + validateUnitModel → S1..S6 на живых данных;
 *   P3  статистика 1:1 с fixtures/real-pairs.json (11 чисел);
 *   P4  детерминизм (две сборки → один summary);
 *   P5  row-геометрия Иакова на живых данных (geometry checks + 12 детей);
 *   P6  edge routing на живом layout (12 drops, 0 брачных пересечений);
 *   P7  радиальный layout на живых данных (12 детей, дуги-пробеги Лии = 2);
 *   P8  id-пространство: живые id детей/юнита совпадают с тестовым сабсетом,
 *       alias-расхождения (жёны/Иисус/Сарра) фиксируются честно в отчёте;
 *   P9  ports_with_adapter_only = все гейты выше при одном адаптере
 *       (module source delta = none).
 *
 * Адаптер (ровно 3 правила, без правки src/):
 *   - names.ru (string) → ru: string;
 *   - role прокидывается ТОЛЬКО у kind='parent' (у legal-parent в живых
 *     данных role='legal-father' вне union ParentRole — и это правильно:
 *     legal не должен участвовать в attach);
 *   - id берутся из publishable-пространства как есть.
 *
 * Run:
 *   GB_PRODUCT_DIR=/path/to/gb-is-my-strength \
 *   node --experimental-strip-types test/portability.test.mjs
 *   (default /tmp/gb-product; без данных — честный SKIP с инструкцией)
 * Output: ../evidence/portability-report.json
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, "..");
const EVID = join(PKG, "..", "evidence");

const { buildMatingUnits, validateUnitModel, summary, refKey, layoutUnitRow,
  checkUnitRowGeometry, layoutRadialUnit } =
  await import(join(HERE, "..", "src", "mating-unit.ts"));
const { routeUnitEdges } = await import(join(HERE, "..", "src", "edge-route.ts"));

const PRODUCT = process.env.GB_PRODUCT_DIR || "/tmp/gb-product";
const PUB = join(PRODUCT, "data", "genealogy", "v2", "publishable");
const PERSONS_F = join(PUB, "persons.json");
const RELATIONS_F = join(PUB, "relations.json");
const fixtures = JSON.parse(readFileSync(join(PKG, "fixtures", "real-pairs.json"), "utf8"));

const checks = {};
const details = {};
let skipped = null;
let personsRaw = null, relationsRaw = null;

if (!existsSync(PERSONS_F) || !existsSync(RELATIONS_F)) {
  skipped = `G09 publishable-данные не найдены (${PUB}). ` +
    `Clone: git clone https://github.com/FedorMilovanov/gb-is-my-strength ${PRODUCT} ` +
    `и/или задай GB_PRODUCT_DIR.`;
} else {
  personsRaw = JSON.parse(readFileSync(PERSONS_F, "utf8"));
  relationsRaw = JSON.parse(readFileSync(RELATIONS_F, "utf8"));
}

if (!skipped) {
  // --- адаптер: живой publishable → контракт модуля (без правки src/) ---
  const persons = personsRaw.map((p) => ({
    id: p.id,
    gender: p.gender,
    ru: typeof p.names?.ru === "string" ? p.names.ru : undefined,
  }));
  let roleStripped = 0;
  const relations = relationsRaw.map((r) => {
    if (r.kind === "parent" && (r.role === "father" || r.role === "mother"))
      return { kind: r.kind, from: r.from, to: r.to, role: r.role };
    if (r.role) roleStripped++;
    return { kind: r.kind, from: r.from, to: r.to };
  });
  const pm = Object.fromEntries(personsRaw.map((p) => [p.id, p]));
  details.adapter = {
    persons_mapped_ru: persons.filter((p) => p.ru !== undefined).length,
    roles_stripped_non_parent: roleStripped,
    stripped_examples: relationsRaw.filter((r) => r.role && r.kind !== "parent")
      .map((r) => `${r.kind}:${r.role}`),
  };

  // P1: масштаб данных
  checks.P1_data_loaded_current_scale =
    persons.length === 154 && relations.length === 181 &&
    persons.some((p) => p.id === "israel--gen-25-26");

  // P2: ядро семантики на живых данных
  const model = buildMatingUnits(persons, relations);
  const sc = validateUnitModel(model, relations);
  checks.P2_S1_to_S6_on_live_data =
    sc.S1_all_children_attached_once && sc.S2_deterministic &&
    sc.S3_legal_not_biological && sc.S4_groups_disjoint &&
    sc.S5_group_mother_matches_edges && sc.S6_no_invented_wives;
  details.live_checks = sc;

  // P3: статистика 1:1 с фикстурой (одна строка правды — корпус не разошёлся)
  const fs_ = fixtures.corpus_stats;
  const cnt = {
    persons: persons.length,
    children_with_biological_parents: Object.values(model.attachVia)
      .filter((v) => v === "father" || v === "mother").length,
    units_total: Object.keys(model.units).length,
    units_with_wives: Object.values(model.units).filter((u) => u.wives.length > 0).length,
    pseudo_units_father_only: model.pseudo.length,
    mother_only_units: model.motherOnly.length,
    legal_edges: relations.filter((r) => r.kind === "legal-parent").length,
    motherless_children_father_only: Object.values(model.attachVia)
      .filter((v) => v === "father").length -
      Object.entries(model.groups).reduce((n, [, byMom]) =>
        n + (byMom["null"] ? 0 : 0), 0) -
      0, // ниже пересчитаем точно
    children_attached_via_mother: Object.values(model.attachVia)
      .filter((v) => v === "mother").length,
    groups_total: Object.values(model.groups)
      .reduce((n, byMom) => n + Object.keys(byMom).length, 0),
    max_children_in_unit: Math.max(0, ...Object.keys(model.units).map((u) =>
      Object.values(model.attach).filter((t) => t === u).length)),
  };
  // motherless_children_father_only = дети с отцом, но без матери в данных
  cnt.motherless_children_father_only = persons.filter((p) =>
    relations.some((r) => r.kind === "parent" && r.role === "father" && r.to === p.id) &&
    !relations.some((r) => r.kind === "parent" && r.role === "mother" && r.to === p.id)
  ).length;
  details.live_stats = cnt;
  const statKeys = ["persons", "children_with_biological_parents", "units_total",
    "units_with_wives", "pseudo_units_father_only", "mother_only_units",
    "legal_edges", "motherless_children_father_only", "children_attached_via_mother",
    "groups_total", "max_children_in_unit"];
  checks.P3_stats_identical_to_fixture =
    statKeys.every((k) => cnt[k] === fs_[k]);
  details.stats_mismatch = statKeys
    .filter((k) => cnt[k] !== fs_[k])
    .map((k) => `${k}: live=${cnt[k]} fixture=${fs_[k]}`);

  // P4: детерминизм
  checks.P4_deterministic =
    summary(model) === summary(buildMatingUnits(persons, relations));

  // --- Иаков на живых данных ---
  const JK = "israel--gen-25-26";
  const firstRef = (id) => pm[id]?.firstRef?.ru ?? "";
  const nameOf = (id) => pm[id]?.names?.ru ?? id;
  const kids = model.groups[JK]
    ? Object.values(model.groups[JK]).flat()
    : [];

  // P5: row-геометрия
  const L = layoutUnitRow(JK, model, firstRef, { nameOf });
  const L2 = layoutUnitRow(JK, model, firstRef, { nameOf });
  const gc = checkUnitRowGeometry(L, JK, model,
    (c) => relations.some((r) => r.kind === "parent" && r.role === "father" && r.from === JK && r.to === c),
    (c) => relations.some((r) => r.kind === "parent" && r.role === "mother" && r.to === c));
  checks.P5_jacob_row_geometry =
    gc.a_one_unit_per_child && gc.b_no_child_box_overlap && gc.b_vertical_ordering &&
    gc.d_membership_matches_relations && gc.e_unrecorded_group_explicit &&
    gc.e_no_invented_mother_edges &&
    kids.length === 12 &&
    JSON.stringify(L) === JSON.stringify(L2);
  details.jacob_geometry = gc;
  details.jacob_groups = L.groupRects.map((g) => ({ mother: g.mother, n: g.children.length }));

  // P6: edge routing на живом layout
  const R = routeUnitEdges(L);
  const byKind = (k) => R.filter((e) => e.kind === k);
  const drops = byKind("child-drop");
  const rowBoxes = L.boxes.map((b) => ({ x: b.x, y: b.y, w: 96, h: 44 }));
  const segsOf = (d) => {
    const nums = d.match(/-?\d+(?:\.\d+)?/g).map(Number);
    const pts = [];
    for (let i = 0; i < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
    const segs = [];
    for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1], pts[i]]);
    return segs;
  };
  const inInterior = (px, py, b, eps = 1) =>
    px > b.x + eps && px < b.x + b.w - eps && py > b.y + eps && py < b.y + b.h - eps;
  let crossings = 0;
  for (const e of [...byKind("marriage-direct"), ...byKind("marriage-elevated")]) {
    for (const [p0, p1] of segsOf(e.d)) {
      for (let t = 0; t <= 1.0001; t += 0.05) {
        const px = p0[0] + (p1[0] - p0[0]) * t, py = p0[1] + (p1[1] - p0[1]) * t;
        for (const b of rowBoxes) if (inInterior(px, py, b)) crossings++;
      }
    }
  }
  checks.P6_edge_routing_on_live_layout =
    drops.length === 12 && new Set(drops.map((e) => e.from[0])).size === 12 &&
    crossings === 0 &&
    byKind("marriage-elevated").length === 1 && byKind("marriage-direct").length === 1 &&
    byKind("trunk").length === 1;
  details.live_marriage_crossings = crossings;
  details.edge_kinds = [...new Set(R.map((e) => e.kind))];

  // P7: радиальный layout на живых данных
  const RL = layoutRadialUnit(JK, model, nameOf, firstRef);
  const RL2 = layoutRadialUnit(JK, model, nameOf, firstRef);
  const leah = "leah--gen-29-16", rachel = "rachel--gen-29-6";
  const leahIdx = RL.children.filter((c) =>
    (model.groups[JK][leah] ?? []).includes(c.id)).map((c) => c.number - 1);
  const runs = (idxs) => {
    if (!idxs.length) return 0;
    const s = [...idxs].sort((a, b) => a - b);
    let n = 1;
    for (let i = 1; i < s.length; i++) if (s[i] !== s[i - 1] + 1) n++;
    return n;
  };
  checks.P7_radial_on_live_data =
    RL.children.length === 12 &&
    (model.groups[JK][leah] ?? []).length === 6 &&
    (model.groups[JK][rachel] ?? []).length === 2 &&
    (model.groups[JK]["null"] ?? []).length === 4 &&
    runs(leahIdx) === 2 && // Лия {1..4,9,10} → ровно 2 сегмента, не 270° sweep
    JSON.stringify(RL) === JSON.stringify(RL2);
  details.radial = { children: RL.children.length, leah_runs: runs(leahIdx) };

  // P8: id-пространство — что из тестового сабсета реально существует в G09
  const liveIds = new Set(persons.map((p) => p.id));
  const subset = ["israel--gen-25-26", "reuben--gen-29-32", "simeon--gen-29-33",
    "levi--gen-29-34", "judah--gen-29-35", "issachar--gen-30-18",
    "zebulun--gen-30-20", "joseph--gen-30-24", "benjamin--gen-35-18",
    "dan--gen-30-6", "naphtali--gen-30-8", "gad--gen-30-11", "asher--gen-30-13",
    "abraham--gen-11-26", "joseph--mat-1-16"];
  const aliases = [
    ["leviah--gen-29-33", "leah--gen-29-16"],
    ["rachel--gen-30-22", "rachel--gen-29-6"],
    ["maria--mat-1-16", "mary--mat-1-16"],
    ["jesus--mat-1-18", "jesus--isa-7-14"],
    ["sarrah--gen-11-29", "sarah--gen-11-29"],
  ];
  details.id_space = {
    subset_present_in_live: subset.filter((id) => liveIds.has(id)).length,
    subset_total: subset.length,
    alias_drift: aliases.map(([oldId, liveId]) => ({
      test_id: oldId, live_id: liveId,
      old_exists: liveIds.has(oldId), live_exists: liveIds.has(liveId),
    })),
  };
  checks.P8_children_and_unit_ids_match_live =
    subset.every((id) => liveIds.has(id)) &&
    aliases.every(([oldId, liveId]) => !liveIds.has(oldId) && liveIds.has(liveId));

  // P9: переносимость достигается ТОЛЬКО адаптером (module source delta = none)
  checks.P9_ports_with_adapter_only =
    checks.P1_data_loaded_current_scale && checks.P2_S1_to_S6_on_live_data &&
    checks.P3_stats_identical_to_fixture && checks.P4_deterministic &&
    checks.P5_jacob_row_geometry && checks.P6_edge_routing_on_live_layout &&
    checks.P7_radial_on_live_data && checks.P8_children_and_unit_ids_match_live;
}

const values = Object.values(checks);
const report = {
  module: "g09-portability",
  purpose: "проверка переносимости на текущий G09 (мандат MAX GB W18 #741)",
  product_dir: PRODUCT,
  product_head: skipped ? null : (() => {
    try {
      return readFileSync(join(PRODUCT, ".git", "HEAD"), "utf8").trim();
    } catch { return null; }
  })(),
  runtime: "node v22.22.3 (--experimental-strip-types)",
  generated: new Date().toISOString(),
  module_source_delta: "none (адаптер: names.ru→string, role только у parent, publishable id как есть)",
  checks, details,
  skipped_reason: skipped,
  all_pass: !skipped && values.length > 0 && values.every(Boolean),
  pass_count: skipped ? 0 : values.filter(Boolean).length,
  total_count: values.length,
};
mkdirSync(EVID, { recursive: true });
writeFileSync(join(EVID, "portability-report.json"),
  JSON.stringify(report, null, 1) + "\n");
console.log(JSON.stringify({
  all_pass: report.all_pass,
  pass: skipped ? "SKIPPED" : `${report.pass_count}/${report.total_count}`,
  failed: Object.entries(checks).filter(([, v]) => !v).map(([k]) => k),
  skipped_reason: skipped,
}, null, 1));
if (skipped) process.exitCode = 0;
else if (!report.all_pass) process.exitCode = 1;
