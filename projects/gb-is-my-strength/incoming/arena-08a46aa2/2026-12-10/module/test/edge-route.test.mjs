/**
 * edge-route.test.mjs — H-ER acceptance: edge routing over the mating-unit row.
 * Run:  node --experimental-strip-types test/edge-route.test.mjs
 * Output: ../evidence/mating_unit_edges_report.json + mating_unit_edges.svg
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const HERE = dirname(new URL(import.meta.url).pathname);
const PKG = join(HERE, "..");
const EVID = join(PKG, "..", "evidence");

const { buildMatingUnits, refKey, layoutUnitRow } =
  await import(join(HERE, "..", "src", "mating-unit.ts"));
const { routeUnitEdges, countBipartiteCrossings } =
  await import(join(HERE, "..", "src", "edge-route.ts"));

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
  { kind: "legal-parent", from: "joseph--mat-1-16", to: "jesus--mat-1-18" }, // вводимо в API не может
];
const model = buildMatingUnits(persons, relations);
const firstRef = (id) => { const m = /--([a-z]+)-(\d+)-(\d+)$/.exec(id); return `Быт ${m[2]}:${m[3]}`; };
const L = layoutUnitRow(JK, model, firstRef, {});
const R1 = routeUnitEdges(L);
const R2 = routeUnitEdges(L);

const checks = {};
const details = {};
const byKind = (k) => R1.filter((e) => e.kind === k);

// E1: child-drops ровно12, каждый заканчивается в центре верха своего ребёнка
const drops = byKind("child-drop");
checks.E1_child_drops_land_on_children =
  drops.length === 12 &&
  drops.every((e) => {
    const hit = Object.entries(L.childPos).find(([, [x, y]]) =>
      e.to[0] === x + 48 && e.to[1] === y);
    return hit !== undefined && e.from[1] === L.yGroupLabel + 8;
  });

// E2: вертикали child-drop не разделяют x (нет общих каналов)
checks.E2_drop_channels_distinct = new Set(drops.map((e) => e.from[0])).size === 12;

// E3: один trunk; sibship ровно от min до max центров групп
const trunks = byKind("trunk"), sibs = byKind("sibship");
const centers = L.groupRects.map((g) => g.x + g.w / 2);
checks.E3_trunk_single_sibship_span =
  trunks.length === 1 && sibs.length === 1 &&
  sibs[0].from[0] === Math.min(...centers) && sibs[0].to[0] === Math.max(...centers) &&
  trunks[0].from[0] === trunks[0].to[0];

// E4/E5: ни одна брачная линия не пересекает ВНУТРЕННОСТЬ чужой коробки
// (дефект wave-2 fixture: Лия→Иаков (136,52)→(268,52) резала коробку Рахиль 154..250)
const rowBoxes = L.boxes.map((b) => ({ x: b.x, y: b.y, w: 96, h: 44, id: b.id }));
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
let marriageCrossings = 0;
for (const e of [...byKind("marriage-direct"), ...byKind("marriage-elevated")]) {
  for (const [p0, p1] of segsOf(e.d)) {
    for (let t = 0; t <= 1.0001; t += 0.05) {
      const px = p0[0] + (p1[0] - p0[0]) * t, py = p0[1] + (p1[1] - p0[1]) * t;
      for (const b of rowBoxes) {
        // свои коробки: касание границы допустимо, внутренность — нет
        if (inInterior(px, py, b)) marriageCrossings++;
      }
    }
  }
}
details.marriage_crossings = marriageCrossings;
checks.E4_no_marriage_through_boxes = marriageCrossings === 0;
const elevPts = (() => {
  const nums = byKind("marriage-elevated")[0].d.match(/-?\d+(?:\.\d+)?/g).map(Number);
  const ys = []; for (let i = 1; i < nums.length; i += 2) ys.push(nums[i]);
  return ys;
})();
checks.E5_wave2_defect_fixed =
  byKind("marriage-elevated").length === 1 &&   // Лия (не-смежная) идёт верхним каналом
  byKind("marriage-direct").length === 1 &&     // Рахиль—Иаков в зазоре
  Math.min(...elevPts) < L.yUnit &&             // канал строго выше ряда
  Math.min(...elevPts) >= L.yUnit - 20;         // и не улетает далеко

// E6: детерминизм
checks.E6_deterministic = JSON.stringify(R1) === JSON.stringify(R2);

// E7: legal-parent не может попасть в маршруты — API его не принимает;
//   kinds замкнуты, child-drops == детям layout (Иисус в unit-attach не входит)
const src = readFileSync(join(HERE, "..", "src", "edge-route.ts"), "utf8");
checks.E7_legal_never_routed =
  !/legal/.test(src) && !/relations/.test(src) &&
  new Set(R1.map((e) => e.kind)).size <= 6 &&
  drops.length === Object.keys(L.childPos).length;

// E8: метрика пересечений — звезда отца и материнские звёзды реального сабсета =0;
//   синтетический interleaved случай детектирует ровно4
const top = [JK, W[0], W[1]].sort((a, b) => {
  const ka = refKey(firstRef(a)), kb = refKey(firstRef(b));
  return ka[1] - kb[1] || ka[2] - kb[2];
});
const bottom = [...kids].sort((a, b) => {
  const ka = refKey(firstRef(a)), kb = refKey(firstRef(b));
  return ka[1] - kb[1] || ka[2] - kb[2];
});
const parentPairs = relations
  .filter((r) => r.kind === "parent")
  .map((r) => [r.from, r.to]);
const rawCombined = countBipartiteCrossings(top, bottom, parentPairs);
// звёзды (отец ко всем; каждая мать к своим) под ЛЮБЫМ порядком слоёв =0
const fatherStar = countBipartiteCrossings([JK], bottom,
  kids.map((c) => [JK, c]));
const motherW0 = countBipartiteCrossings([W[0]],
  [...lia].sort((a, b) => refKey(firstRef(a))[2] - refKey(firstRef(b))[2]),
  lia.map((c) => [W[0], c]));
const synth = countBipartiteCrossings(["A", "B"], ["a", "b", "c", "d"],
  [["A", "c"], ["A", "d"], ["B", "a"], ["B", "b"]]);
// Сырые прямые parent→child рёбра между слоями пересекаются (rawCombined>0) —
// именно поэтому сиблинг-бар (E3) обязателен: он сводит родителей к одной
// точке и устраняет пересечения конструктивно (CraneFoot/Walker-приём).
details.crossings = { raw_combined_direct: rawCombined, father_star: fatherStar, mother_star: motherW0, synthetic: synth };
checks.E8_crossing_metric =
  synth === 4 && fatherStar === 0 && motherW0 === 0 && rawCombined > 0;

// --- render ---
const ru = { [JK]: "ИАКОВ", [W[0]]: "Лия", [W[1]]: "Рахиль" };
{
  const fx = fixtures.jacob_family;
  const targets = { "Лия": lia, "Рахиль": rach, null: none };
  for (const gr of fx.groups) {
    const target = targets[gr.mother];
    const sorted = [...target].sort((a, b) => {
      const ka = refKey(firstRef(a)), kb = refKey(firstRef(b));
      return ka[1] - kb[1] || ka[2] - kb[2] || a.localeCompare(b);
    });
    gr.children.forEach((name, i) => { ru[sorted[i]] = name; });
  }
}
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const stroke = { "marriage-direct": "#8a6db0", "marriage-elevated": "#8a6db0",
  trunk: "#444", sibship: "#444", "group-drop": "#444", "child-drop": "#6d4b9a" };
const dash = { "marriage-elevated": "6 5" };
const H = L.yChild + 44 + 40;
const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="${L.width}" height="${H}" viewBox="0 0 ${L.width} ${H}" font-family="Georgia,serif">`,
  `<rect width="${L.width}" height="${H}" fill="#fbf7ef"/>`];
for (const e of R1) svg.push(`<path d="${e.d}" fill="none" stroke="${stroke[e.kind]}" stroke-width="2"${dash[e.kind] ? ` stroke-dasharray="${dash[e.kind]}"` : ""}/>`);
for (const b of L.boxes) {
  const fill = b.kind === "husband" ? "#c9a227" : "#8a6db0";
  svg.push(`<rect x="${b.x}" y="${b.y}" width="96" height="44" rx="8" fill="${fill}" opacity="0.92"/>`);
  svg.push(`<text x="${b.x + 48}" y="${b.y + 27}" fill="#fff" text-anchor="middle" font-size="15">${esc(ru[b.id] ?? b.id)}</text>`);
}
for (const g of L.groupRects) {
  const fill = g.mother === null ? "#a0453a" : "#6d4b9a";
  svg.push(`<rect x="${g.x}" y="${L.yGroupLabel - 18}" width="${g.w}" height="26" rx="6" fill="${fill}" opacity="0.85"/>`);
  svg.push(`<text x="${g.x + 8}" y="${L.yGroupLabel}" fill="#fff" font-size="14">${esc(g.label)} (${g.children.length})</text>`);
}
for (const c of Object.keys(L.childPos)) {
  const [x, y] = L.childPos[c];
  svg.push(`<rect x="${x}" y="${y}" width="96" height="44" rx="8" fill="#fff" stroke="#6d4b9a" stroke-width="1.5"/>`);
  svg.push(`<text x="${x + 48}" y="${y + 27}" text-anchor="middle" font-size="14">${esc(ru[c] ?? c)}</text>`);
}
svg.push("</svg>");
const svgText = svg.join("\n");

const allPass = Object.values(checks).every(Boolean);
const report = {
  module: "g09-h-er-edge-route",
  defect_fixed: "wave-2 fixture marriage bar 136,52→268,52 crossed Рахиль box (154..250)",
  generated: new Date().toISOString(),
  checks, details, all_pass: allPass,
  pass_count: Object.values(checks).filter(Boolean).length,
  total_count: Object.keys(checks).length,
  paths: R1.length,
};
mkdirSync(EVID, { recursive: true });
writeFileSync(join(EVID, "mating_unit_edges_report.json"), JSON.stringify(report, null, 2));
writeFileSync(join(EVID, "mating_unit_edges.svg"), svgText);
console.log(JSON.stringify({
  all_pass: allPass, pass: `${report.pass_count}/${report.total_count}`,
  failed: Object.entries(checks).filter(([, v]) => !v).map(([k]) => k),
  details,
}, null, 2));
process.exit(allPass ? 0 : 1);
