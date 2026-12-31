// ASTRA research — Prototype C core (Node-verifiable, zero dependencies).
// Demonstrates a GENUNELY DIFFERENT spatial concept from the GB flat-graph relief:
//   X = geographic east-west of the person's associated place (normalised -1..1)
//   Y = geographic north-south (normalised -1..1)
//   Z = GENERATION depth (semantic 3rd axis: how many generations from the root)
// The 3rd dimension here carries meaning (time/generation), unlike atlasProjection.ts
// where z=0 for all nodes and depth is only cosmetic relief.
//
// This is a CONCEPT DEMO with a small public dataset (patriarchal genealogy).
// It is NOT the GB product and does NOT use publishableAdapter.mjs data.

export const GAP_Z = 1.0;          // world units between generations
export const MIN_SPACING = 0.18;  // minimum XY distance within a generation

// id, label, generation (int >=0), x, y (normalised geo), note
// Within a generation, nodes are fanned out (>= MIN_SPACING) — see the
// spatial-atlas-lab multi-column fan technique for the production version.
export const PERSONS = [
  { id: 'adam',     label: 'Adam',        gen: 0,  x:  0.80, y:  0.40, note: 'Eden (mythic east)' },
  { id: 'noah',     label: 'Noah',        gen: 10, x:  0.55, y:  0.20, note: 'pre-Flood' },
  { id: 'shem',     label: 'Shem',        gen: 11, x:  0.58, y:  0.18, note: 'Ararat' },
  { id: 'terah',    label: 'Terah',       gen: 19, x:  0.62, y: -0.50, note: 'Ur' },
  { id: 'abraham',  label: 'Abraham',     gen: 20, x: -0.25, y:  0.00, note: 'Canaan (from Ur/Haran)' },
  { id: 'sarah',    label: 'Sarah',       gen: 20, x: -0.05, y:  0.10, note: 'Canaan' },
  { id: 'hagar',    label: 'Hagar',       gen: 20, x: -0.40, y: -0.12, note: 'Egyptian' },
  { id: 'ishmael',  label: 'Ishmael',     gen: 21, x:  0.30, y: -0.40, note: 'Edom/Paran' },
  { id: 'isaac',    label: 'Isaac',       gen: 21, x: -0.25, y:  0.02, note: 'Canaan' },
  { id: 'rebekah',  label: 'Rebekah',     gen: 21, x:  0.50, y:  0.22, note: 'Haran' },
  { id: 'esau',     label: 'Esau',        gen: 22, x:  0.33, y: -0.38, note: 'Edom' },
  { id: 'jacob',    label: 'Jacob',       gen: 22, x: -0.22, y:  0.04, note: 'Canaan' },
  { id: 'leah',     label: 'Leah',        gen: 22, x: -0.45, y:  0.12, note: 'Haran/Canaan' },
  { id: 'rachel',   label: 'Rachel',      gen: 22, x: -0.05, y:  0.16, note: 'Haran/Canaan' },
  { id: 'bilhah',   label: 'Bilhah',      gen: 22, x: -0.60, y: -0.05, note: 'Handmaid' },
  { id: 'zilpah',   label: 'Zilpah',      gen: 22, x: -0.35, y: -0.20, note: 'Handmaid' },
  // 12 tribes (gen 23) on a fanned grid; x step 0.20, y step 0.18 (>= MIN_SPACING).
  { id: 'reuben',   label: 'Reuben',      gen: 23, x: -0.55, y: -0.18, note: '12 tribes' },
  { id: 'simon',    label: 'Simeon',      gen: 23, x: -0.35, y: -0.18, note: '12 tribes' },
  { id: 'levi',     label: 'Levi',        gen: 23, x: -0.15, y: -0.18, note: '12 tribes' },
  { id: 'judah',    label: 'Judah',       gen: 23, x:  0.05, y: -0.18, note: '12 tribes' },
  { id: 'dan',      label: 'Dan',         gen: 23, x: -0.55, y:  0.00, note: '12 tribes' },
  { id: 'naphtali', label: 'Naphtali',    gen: 23, x: -0.35, y:  0.00, note: '12 tribes' },
  { id: 'gad',      label: 'Gad',         gen: 23, x: -0.15, y:  0.00, note: '12 tribes' },
  { id: 'asher',    label: 'Asher',       gen: 23, x:  0.05, y:  0.00, note: '12 tribes' },
  { id: 'issachar', label: 'Issachar',    gen: 23, x: -0.55, y:  0.18, note: '12 tribes' },
  { id: 'zebulun',  label: 'Zebulun',     gen: 23, x: -0.35, y:  0.18, note: '12 tribes' },
  { id: 'joseph',   label: 'Joseph',      gen: 23, x: -0.15, y:  0.18, note: '12 tribes' },
  { id: 'benjamin', label: 'Benjamin',    gen: 23, x:  0.05, y:  0.18, note: '12 tribes' },
];

export function position(p) {
  return { x: p.x, y: p.y, z: p.gen * GAP_Z };
}

// Per-generation XY spacing check (2D collapses generations; 3D separates them).
export function checkSpacing(persons, min = MIN_SPACING) {
  const byGen = new Map();
  for (const p of persons) {
    if (!byGen.has(p.gen)) byGen.set(p.gen, []);
    byGen.get(p.gen).push(p);
  }
  const failures = [];
  for (const [gen, group] of byGen) {
    for (let i = 0; i < group.length; i++)
      for (let j = i + 1; j < group.length; j++) {
        const d = Math.hypot(group[i].x - group[j].x, group[i].y - group[j].y);
        if (d < min) failures.push({ gen, a: group[i].id, b: group[j].id, d });
      }
  }
  return failures;
}

// Compactness: how much does 3D reduce 2D overlap vs a flat layout?
export function overlapSummary(persons, min = MIN_SPACING) {
  const failures = checkSpacing(persons, min);
  const gens = new Set(persons.map((p) => p.gen)).size;
  return {
    persons: persons.length,
    generations: gens,
    minSpacing: min,
    sameGenCollisions: failures.length,
    zRange: [Math.min(...persons.map((p) => p.gen)), Math.max(...persons.map((p) => p.gen))],
  };
}

// Run when executed directly under Node.
if (import.meta.url === `file://${process.argv[1]}`) {
  const s = overlapSummary(PERSONS);
  console.log(JSON.stringify(s, null, 2));
  const f = checkSpacing(PERSONS);
  console.log('spacing failures:', f.length);
  console.log('3D Z axis is semantic (generation):', s.zRange[0], '->', s.zRange[1]);
  console.log('OK');
}
