// Shared layouts for the ASTRA controlled experiment (A=Product, B=TACTILE archive,
// C=semantic spatio-temporal, D=monumental spatial tree, E=radial/cluster, F=quality 2D).
// Pure functions, no DOM — runnable in Node and browser. Uses real GB #2614 data (gb155.mjs).
import { PERSONS, RELATIONS } from './gb155.mjs';

export const BY_ID = new Map(PERSONS.map((p) => [p.id, p]));

const LINEAGES = [...new Set(PERSONS.map((p) => p.lineage || 'other'))];
const LINEAGE_INDEX = new Map(LINEAGES.map((l, i) => [l, i]));

// Primary-parent spanning forest (first listed parent). Extra parents drawn as dashed links.
export function buildForest() {
  const primaryParent = new Map();
  for (const p of PERSONS) primaryParent.set(p.id, p.parents && p.parents.length ? p.parents[0] : null);
  const childrenOf = new Map(PERSONS.map((p) => [p.id, []]));
  const roots = [];
  for (const p of PERSONS) {
    const par = primaryParent.get(p.id);
    if (par && BY_ID.has(par)) childrenOf.get(par).push(p.id);
    else roots.push(p.id);
  }
  for (const ch of childrenOf.values())
    ch.sort((a, b) => (BY_ID.get(a).birthAM || 0) - (BY_ID.get(b).birthAM || 0));
  return { primaryParent, childrenOf, roots };
}

// Pre-order x index (siblings spaced left-to-right).
function assignOrder(childrenOf, roots) {
  const x = new Map();
  let i = 0;
  const seen = new Set();
  const dfs = (id) => {
    if (seen.has(id)) return;
    seen.add(id);
    const ch = childrenOf.get(id) || [];
    for (const c of ch) dfs(c);
    x.set(id, i++);
  };
  for (const r of roots) dfs(r);
  return x;
}

const GAP = 1.0;

export function semanticSpatioTemporal() {
  // Genuine semantic dual-mode: X = generation bucket (chronological strata), Z = birth-ordering
  // within the stratum (spread), Y = lineage cluster. Uses generation spread so nodes don't stack
  // by zero birthAM. Semantic axis for generation, not a homogeneous plane.
  const byGen = new Map();
  for (const p of PERSONS) { if (!byGen.has(p.gen)) byGen.set(p.gen, []); byGen.get(p.gen).push(p); }
  const out = [];
  const gens = [...byGen.keys()].sort((a, b) => a - b);
  for (const g of gens) {
    const gi = gens.indexOf(g);
    const bucket = byGen.get(g).slice().sort((a, b) => (a.birthAM || 0) - (b.birthAM || 0));
    bucket.forEach((p, i) => {
      const spread = (i - (bucket.length - 1) / 2) * 0.9;
      out.push({
        id: p.id, name: p.name, gen: p.gen,
        x: gi * GAP * 1.2,                                        // generation = ordered strata along X
        y: spread,                                                // sibling birth-order spread within stratum
        z: (LINEAGE_INDEX.get(p.lineage || 'other') - (LINEAGES.length - 1) / 2) * 2.5 + spread * 0.5, // lineage = Z plane
      });
    });
  }
  return out;
}

export function monumentalTree() {
  const { childrenOf, roots } = buildForest();
  const order = assignOrder(childrenOf, roots);
  const n = order.size || 1;
  return PERSONS.map((p) => {
    const ox = (order.get(p.id) ?? 0) / n;
    return {
      id: p.id, name: p.name, gen: p.gen,
      x: ox * 40 - 20,                 // horizontal sweep across the monument
      y: -p.gen * GAP * 0.5,           // vertical = generation (up = elder)
      z: ((LINEAGE_INDEX.get(p.lineage || 'other')) - (LINEAGES.length - 1) / 2) * 1.5,
    };
  });
}

export function radialCluster() {
  const { childrenOf, roots } = buildForest();
  const order = assignOrder(childrenOf, roots);
  const n = order.size || 1;
  return PERSONS.map((p) => {
    const a = ((order.get(p.id) ?? 0) / n) * Math.PI * 2;
    const r = 2 + p.gen * 0.6;
    return {
      id: p.id, name: p.name, gen: p.gen,
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      z: ((LINEAGE_INDEX.get(p.lineage || 'other')) - (LINEAGES.length - 1) / 2) * 1.5,
    };
  });
}

export function quality2DTree() {
  // Horizontal layered tree: generation = x, sibling order = y. Clean editorial 2D.
  const { childrenOf, roots } = buildForest();
  const order = assignOrder(childrenOf, roots);
  const n = order.size || 1;
  return PERSONS.map((p) => ({
    id: p.id, name: p.name, gen: p.gen,
    x: p.gen * GAP * 1.4,
    y: ((order.get(p.id) ?? 0) / n) * 60 - 30,
    z: 0,
  }));
}

export const LAYOUTS = {
  'C-semantic': semanticSpatioTemporal,
  'D-monument': monumentalTree,
  'E-radial': radialCluster,
  'F-2d-tree': quality2DTree,
};

// Extra (non-primary) parent links for dashed "marriage / legal" connectors.
export function extraParentLinks() {
  const { primaryParent } = buildForest();
  return RELATIONS.filter((r) => primaryParent.get(r.to) !== r.from).map((r) => ({ from: r.from, to: r.to }));
}
