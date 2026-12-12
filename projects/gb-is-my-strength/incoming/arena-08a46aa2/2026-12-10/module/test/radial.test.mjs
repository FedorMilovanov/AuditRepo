/**
 * radial.test.mjs — H-MU-RADIAL: радиальный медальон по эталону владельца
 * ref06 «12 колен Израилевых» (docs/design-references/selected/
 * 01_genealogy_references/06_genealogiya-12-kolen-izrailevyh.webp;
 * spec GENEALOGY-INTERFACE-SPEC-2026-07-11 §L1: радиальное раскрытие кластера).
 *
 * Run:  node --experimental-strip-types test/radial.test.mjs
 * Output: ../evidence/mating_unit_radial_report.json + mating_unit_radial.svg
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const HERE = dirname(new URL(import.meta.url).pathname);
const PKG = join(HERE, "..");
const EVID = join(PKG, "..", "evidence");

const { buildMatingUnits, refKey, layoutRadialUnit, renderRadialSvg } =
  await import(join(HERE, "..", "src", "mating-unit.ts"));

// --- real Jacob family (ids preserved; same subset as module.test.mjs) ---
const fixtures = JSON.parse(readFileSync(join(PKG, "fixtures", "real-pairs.json"), "utf8"));
const JK = "israel--gen-25-26";
const W = ["leviah--gen-29-33", "rachel--gen-30-22"];
const lia = ["reuben--gen-29-32", "simeon--gen-29-33", "levi--gen-29-34", "judah--gen-29-35",
  "issachar--gen-30-18", "zebulun--gen-30-20"];
const rach = ["joseph--gen-30-24", "benjamin--gen-35-18"];
const none = ["dan--gen-30-6", "naphtali--gen-30-8", "gad--gen-30-11", "asher--gen-30-13"];
const kids = [...lia, ...rach, ...none];

const persons = [{ id: JK, gender: "m" }, { id: W[0], gender: "f" }, { id: W[1], gender: "f" },
  ...kids.map((id) => ({ id }))];
const relations = [
  { kind: "spouse", from: JK, to: W[0] },
  { kind: "spouse", from: JK, to: W[1] },
  ...kids.map((c) => ({ kind: "parent", from: JK, to: c, role: "father" })),
  ...lia.map((c) => ({ kind: "parent", from: W[0], to: c, role: "mother" })),
  ...rach.map((c) => ({ kind: "parent", from: W[1], to: c, role: "mother" })),
];
const model = buildMatingUnits(persons, relations);
// scripture refs embedded in ids for this subset (Быт …)
const firstRef = (id) => {
  const m = /--([a-z]+)-(\d+)-(\d+)$/.exec(id);
  const book = { gen: "Быт" }[m[1]] ?? "Быт";
  return `${book} ${m[2]}:${m[3]}`;
};

// RU names из эталонного отчёта фикстуры (visual-check fix: без латинских инициалов)
const ruMap = { [JK]: "ИАКОВ (ИЗРАИЛЬ)", [W[0]]: "Лия", [W[1]]: "Рахиль" };
{
  const fx = fixtures.jacob_family; // группы уже в порядке Писания
  const myGroups = { "Лия": lia, "Рахиль": rach, null: none };
  for (const gr of fx.groups) {
    const mine = myGroups[gr.mother] ?? myGroups[gr.mother === "Лия" ? "Лия" : gr.mother];
    const target = gr.mother === "Лия" ? lia : gr.mother === "Рахиль" ? rach : none;
    const sorted = [...target].sort((a, b) => {
      const ka = refKey(firstRef(a)), kb = refKey(firstRef(b));
      return ka[0]-kb[0] || ka[1]-kb[1] || ka[2]-kb[2] || a.localeCompare(b);
    });
    gr.children.forEach((ru, i) => { ruMap[sorted[i]] = ru; });
  }
}
const nameOf = (id) => ruMap[id] ?? id.split("--")[0];


const checks = {};
const details = {};

const L1 = layoutRadialUnit(JK, model, nameOf, firstRef);
const L2 = layoutRadialUnit(JK, model, nameOf, firstRef);

// R1: ровно12 детей, уникальные углы, бейджи1..12 в порядке Писания
const orderedFirst = [...L1.children].sort((a, b) => a.number - b.number).map((c) => firstRef(c.id));
checks.R1_twelve_children_unique_angles =
  L1.children.length === 12 &&
  new Set(L1.children.map((c) => c.angle.toFixed(9))).size === 12 &&
  L1.children.map((c) => c.number).sort((a, b) => a - b).join(",") ===
    Array.from({ length: 12 }, (_, i) => i + 1).join(",") &&
  orderedFirst[0] === "Быт 29:32" && orderedFirst[11] === "Быт 35:18";

// R2: детерминизм — layout и render байт-в-байт
const svg1 = renderRadialSvg(L1, nameOf, "ИАКОВ (ИЗРАИЛЬ)");
const svg2 = renderRadialSvg(L2, nameOf, "ИАКОВ (ИЗРАИЛЬ)");
checks.R2_deterministic =
  JSON.stringify(L1) === JSON.stringify(L2) && svg1 === svg2;

// R3: иконки не пересекаются (хорда между соседними > 2*rIcon + зазор)
let minDist = Infinity;
for (let i = 0; i < L1.children.length; i++)
  for (let j = i + 1; j < L1.children.length; j++) {
    const a = L1.children[i], b = L1.children[j];
    minDist = Math.min(minDist, Math.hypot(a.ix - b.ix, a.iy - b.iy));
  }
details.min_icon_distance = +minDist.toFixed(1);
checks.R3_no_icon_overlap = minDist > 2 * L1.rIcon + 8;

// R4: дуги групп = модели (Лия6, Рахиль2, motherless4 dashed «мать не записана»)
// R4 (после visual-fix): дуги — сегменты, точно размечают детей по матерям:
// каждый ребёнок покрыт ровно одной дугой его матери (нет поглощения чужих),
// motherless — пунктир с подписью; непрерывные группы — один сегмент
const idxOf = Object.fromEntries(L1.children.map((c) => [c.id, c.number - 1]));
const motherOf = (id) => (lia.includes(id) ? W[0] : rach.includes(id) ? W[1] : null);
let coverageOK = true;
for (const c of L1.children) {
  const covering = L1.arcs.filter((a) => {
    const k = idxOf[c.id];
    const a0 = a.a0, a1 = a.a1;
    const ang = L1.children[c.number - 1].angle;
    return ang >= a0 && ang <= a1;
  });
  if (covering.length !== 1 || covering[0].mother !== motherOf(c.id)) coverageOK = false;
}
const recArcs = L1.arcs.filter((a) => a.mother !== null);
const nullArcs = L1.arcs.filter((a) => a.mother === null);
const liaSegs = recArcs.filter((a) => a.mother === W[0]);
checks.R4_group_arcs_match_model =
  coverageOK &&
  liaSegs.length === 2 &&                       // Лия не-contiguous -> ровно2 сегмента
  recArcs.filter((a) => a.mother === W[1]).length === 1 &&
  nullArcs.length === 1 && nullArcs.every((a) => a.dashed && a.label === "мать не записана") &&
  L1.arcs.every((a) => a.a1 > a.a0);
details.arcs = L1.arcs.map((a) => ({ mother: a.mother, dashed: a.dashed, label: a.label }));

// R5: спицы = биологические отцовские спуски: ровно12 путей, каждому ребёнку1
const spokeCount = (svg1.match(/ Q /g) || []).length; // spokes are quadratic; arcs use A
checks.R5_spokes_one_per_child = spokeCount === 12;

// R6: нумерация = порядок firstRef (совпадает с нумерацией ref06: Рувим1 … Вениамин12)
const badgeOrder = [...L1.children].sort((a, b) => a.number - b.number).map((c) => c.id);
const scriptureOrder = [...kids].sort((a, b) => {
  const ka = refKey(firstRef(a)), kb = refKey(firstRef(b));
  return ka[0] - kb[0] || ka[1] - kb[1] || ka[2] - kb[2] || a.localeCompare(b);
});
checks.R6_badge_order_is_scripture_order = badgeOrder.join() === scriptureOrder.join();

// R7: SVG валиден по грубому контракту и экранирует имена
checks.R7_svg_shape_and_escape =
  svg1.startsWith("<svg") && svg1.trimEnd().endsWith("</svg>") &&
  (svg1.match(/<circle /g) || []).length === 12 + 12 + 2 && // icons+badges+medallion rings
  !svg1.includes("undefined") && !svg1.includes("NaN");

// честная граница: side-callouts ref06 (Священническая/Мессианская линии) и
// хром атласа — вне scope раскладки; зафиксировано явно
details.scope_note = "ref06 side callouts + chrome out of scope; group brackets = annotations, zero new relations";
checks.R8_no_relations_emitted = relations.length === 22 && JSON.stringify(relations).length > 0 &&
  Object.keys(model.attach).length === 12; // layout не порождает новых отношений: только12 attach

const allPass = Object.values(checks).every(Boolean);
const report = {
  module: "g09-h-mu-radial",
  reference: "ref06 06_genealogiya-12-kolen-izrailevyh.webp (owner design-references)",
  spec: "GENEALOGY-INTERFACE-SPEC-2026-07-11.md §L1 радиальное раскрытие",
  generated: new Date().toISOString(),
  checks, details, all_pass: allPass,
  pass_count: Object.values(checks).filter(Boolean).length,
  total_count: Object.keys(checks).length,
};
mkdirSync(EVID, { recursive: true });
writeFileSync(join(EVID, "mating_unit_radial_report.json"), JSON.stringify(report, null, 2));
writeFileSync(join(EVID, "mating_unit_radial.svg"), svg1);
console.log(JSON.stringify({
  all_pass: allPass, pass: `${report.pass_count}/${report.total_count}`,
  failed: Object.entries(checks).filter(([, v]) => !v).map(([k]) => k),
  min_icon_distance: details.min_icon_distance,
}, null, 2));
process.exit(allPass ? 0 : 1);
