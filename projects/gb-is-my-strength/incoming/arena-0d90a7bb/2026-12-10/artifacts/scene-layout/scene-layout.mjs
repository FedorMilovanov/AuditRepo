/**
 * scene-layout.mjs — pure, typed scene-layout functions for the genealogy graph.
 *
 * Contract (owner assignment, 2026-12-10): input is canonical ids + statuses;
 * output is positions / bounds / paths. No DOM, no React, no xyflow, no engine,
 * no clock, no randomness. Every function is deterministic and total: it either
 * returns a finite result or throws a named invariant error. Nothing here reads
 * a file, a viewport, or the network.
 *
 * Why this exists: waves 1..10 proved a set of geometry facts by measurement
 * (75 rows, aspect 0.34, L0 covering 151/154 with 21 elements, a lineage being a
 * column of aspect 0.000, the overview cap 0.26 sitting below the 0.30 level
 * band). Those facts lived in 20 separate measuring scripts. This module turns
 * them into *functions with preconditions*, so a renderer or a motion layer can
 * consume them independently and so the invariants are testable instead of
 * merely observed once.
 *
 * Typing: JSDoc is the source of truth; scene-layout.d.ts is the hand-kept
 * declaration file for consumers that want a real type surface.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Constants — all measured, all traceable to an evidence file in this package
// ─────────────────────────────────────────────────────────────────────────────

/** Level bands. `getDetailLevel` in the Product source uses exactly these cuts. */
export const LEVEL_BANDS = Object.freeze({ L0_MAX: 0.3, L1_MAX: 0.7 });

/** The shipped overview cap. Kept as a *parameter*, not as a law. */
export const OVERVIEW_MAX_ZOOM = 0.26;

/** Card geometry at L2 (Product `theme.ts`). */
export const NODE = Object.freeze({ W: 172, H: 112 });

/** L0/L1 glyph geometry before the 1/zoom magnification factor. */
export const GLYPH = Object.freeze({ W: 144, H: 44 });

/** Breakpoints, measured in wave 10 (`measure-maps.mjs` §2). */
export const TOPOLOGY_BREAKPOINT = 1100;

/** Rank separation used by the shipped dagre pass (ranksep 88, nodesep 56). */
export const RANKSEP = 88;
export const NODESEP = 56;

// ─────────────────────────────────────────────────────────────────────────────
// Errors
// ─────────────────────────────────────────────────────────────────────────────

export class SceneInvariantError extends Error {
  /** @param {string} code @param {string} detail */
  constructor(code, detail) {
    super(`${code}: ${detail}`);
    this.name = 'SceneInvariantError';
    this.code = code;
  }
}

const fail = (code, detail) => {
  throw new SceneInvariantError(code, detail);
};

const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);

// ─────────────────────────────────────────────────────────────────────────────
// Types (JSDoc) — mirrors scene-layout.d.ts
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} CanonicalPerson
 * @property {string} id        canonical (v2) id, e.g. `jochebed--exo-6-20`
 * @property {string} key       stable key, e.g. `Jochebed@Exo.6.20`
 * @property {string} [v1Id]    curated v1 id — the documented crosswalk root
 * @property {string} ru        Russian display name; must be non-empty
 * @property {'m'|'f'} [gender]
 * @property {string} [era]
 * @property {string} [role]
 * @property {boolean} [disputed]
 *
 * @typedef {Object} CanonicalRelation
 * @property {'parent'|'legal-parent'|'spouse'|'ancestor'} kind
 * @property {string} from      canonical person id
 * @property {string} to        canonical person id
 * @property {'father'|'mother'|'legal-father'|undefined} [role]
 * @property {string} [authority]
 * @property {boolean} [editorialConfirmed]  mother edges: false => evidence only
 *
 * @typedef {Object} ClusterInput
 * @property {string} id
 * @property {string} titleRu
 * @property {string[]} members   canonical ids, or v1 ids when `memberIdSpace` is 'v1'
 * @property {'canonical'|'v1'} [memberIdSpace]
 *
 * @typedef {Object} Person
 * @property {string} id
 * @property {string} key
 * @property {string} ru
 * @property {string} [v1Id]
 * @property {'m'|'f'} [gender]
 * @property {string} [era]
 * @property {string} [role]
 * @property {boolean} disputed
 * @property {number} rank            longest-path generation index, 0 = root
 * @property {string[]} parentIds
 * @property {string[]} spouseIds
 * @property {string[]} clusterIds     clusters whose membership resolved to this person
 *
 * @typedef {Object} Scene
 * @property {Person[]} people
 * @property {Object[]} relations     admitted runtime relations, ids validated
 * @property {Object[]} clusters      with resolved `memberIds`, `certifiedCount`
 * @property {Object} stats
 *
 * @typedef {Object} Element
 * @property {'person'|'run'|'cluster'|'anchor'} kind
 * @property {string[]} ids
 * @property {string} label
 * @property {{x:number,y:number,width:number,height:number}} box
 * @property {number} rank            representative rank (min rank of members)
 *
 * @typedef {Object} Layout
 * @property {Element[]} elements
 * @property {{x:number,y:number,width:number,height:number}} bounds
 * @property {{people:number, covered:number, coverage:number, elements:number, maxPerElement:number}} coverage
 * @property {string} topology
 */

// ─────────────────────────────────────────────────────────────────────────────
// 1. buildScene — canonical input, validated, with generation rank
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Turn canonical persons/relations/clusters into a ranked Scene.
 *
 * Invariants enforced here (each one has bitten this audit at least once):
 *  - every person id is unique, `ru` is a non-empty string;
 *  - every relation endpoint exists (an edge into the void is a bug, not a style);
 *  - parentage is acyclic (a cycle makes "generation" undefined and rank infinite);
 *  - cluster membership resolves *exactly* — v1 id or canonical id, never by prefix
 *    (`Judah@` matches two different men; prefix matching drew two anchors in wave 6);
 *  - a cluster that resolves to zero certified people is marked ineligible for
 *    navigation instead of becoming a door into an empty room.
 *
 * @param {{persons: CanonicalPerson[], relations: CanonicalRelation[], clusters?: ClusterInput[], anchors?: string[]}} input
 * @returns {Scene}
 */
export function buildScene({ persons, relations = [], clusters = [], anchors = [] }) {
  if (!Array.isArray(persons)) fail('E_PERSONS', 'persons must be an array');

  /** @type {Map<string, Person>} */
  const byId = new Map();
  for (const p of persons) {
    if (!p || typeof p.id !== 'string' || !p.id) fail('E_PERSON_ID', `person without id: ${JSON.stringify(p)}`);
    if (byId.has(p.id)) fail('E_PERSON_DUPLICATE', p.id);
    if (typeof p.ru !== 'string' || !p.ru.trim()) fail('E_PERSON_NAME', `person ${p.id} has no Russian name`);
    byId.set(p.id, {
      id: p.id,
      key: p.key ?? p.id,
      ru: p.ru,
      v1Id: p.v1Id,
      gender: p.gender,
      era: p.era,
      role: p.role,
      disputed: Boolean(p.disputed),
      rank: 0,
      parentIds: [],
      spouseIds: [],
      clusterIds: [],
    });
  }

  // v1 -> canonical crosswalk. Ambiguity is fatal: a v1 id mapping to two certified
  // people means cluster membership cannot be resolved, and guessing would be a lie.
  /** @type {Map<string, string>} */
  const byV1 = new Map();
  for (const p of byId.values()) {
    if (!p.v1Id) continue;
    if (byV1.has(p.v1Id)) fail('E_V1_AMBIGUOUS', `${p.v1Id} -> ${byV1.get(p.v1Id)} and ${p.id}`);
    byV1.set(p.v1Id, p.id);
  }

  const admitted = [];
  const rankEdges = [];
  for (const r of relations) {
    if (!r || typeof r.kind !== 'string') fail('E_RELATION', 'relation without kind');
    if (!byId.has(r.from)) fail('E_RELATION_FROM', `${r.kind} from unknown ${r.from}`);
    if (!byId.has(r.to)) fail('E_RELATION_TO', `${r.kind} to unknown ${r.to}`);
    if (r.from === r.to) fail('E_RELATION_SELF', `${r.from} relates to itself`);
    const rec = { ...r, from: r.from, to: r.to };
    admitted.push(rec);

    if (r.kind === 'parent' || r.kind === 'legal-parent') {
      rankEdges.push({ from: r.from, to: r.to });
      const child = byId.get(r.to);
      if (!child.parentIds.includes(r.from)) child.parentIds.push(r.from);
    } else if (r.kind === 'spouse') {
      byId.get(r.from).spouseIds.push(r.to);
      byId.get(r.to).spouseIds.push(r.from);
    }
  }

  const rank = assignRank([...byId.keys()], rankEdges, byId);

  // Resolve cluster membership through the declared id space, exact match only.
  const resolvedClusters = [];
  for (const c of clusters) {
    if (!c || typeof c.id !== 'string') fail('E_CLUSTER', 'cluster without id');
    const space = c.memberIdSpace ?? 'canonical';
    const resolved = [];
    const unresolved = [];
    for (const m of c.members ?? []) {
      const id = space === 'v1' ? byV1.get(m) : (byId.has(m) ? m : undefined);
      if (id) {
        if (!resolved.includes(id)) resolved.push(id);
      } else {
        unresolved.push(m);
      }
    }
    for (const id of resolved) {
      const p = byId.get(id);
      if (!p.clusterIds.includes(c.id)) p.clusterIds.push(c.id);
    }
    resolvedClusters.push({
      id: c.id,
      titleRu: c.titleRu ?? c.id,
      memberIds: resolved,
      certifiedCount: resolved.length,
      declaredCount: (c.members ?? []).length,
      unresolvedCount: unresolved.length,
      navigationEligible: resolved.length > 0,
    });
  }

  // displayRank: a person with no admitted parents is not "generation 0", they are
  // a person whose parents are outside the certified set. Placing Вирсавия, Ева,
  // Раав, Руфь and Фамарь on the same row as Adam made five unrelated women read as
  // the origin of the dynasty — visible in the first render of this module. Marital
  // attachment fixes it: a parentless spouse adopts their partner's generation.
  resolveDisplayRanks(byId);

  const people = [...byId.values()].sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id));
  const insideClusters = people.filter((p) => p.clusterIds.length > 0).length;
  const anchorIds = anchors.filter((a) => byId.has(a));

  const rowCount = people.length ? Math.max(...people.map((p) => p.rank)) + 1 : 0;
  const scene = {
    people,
    relations: admitted,
    clusters: resolvedClusters,
    anchors: anchorIds,
    stats: {
      personCount: people.length,
      relationCount: admitted.length,
      parentCount: admitted.filter((r) => r.kind === 'parent').length,
      legalCount: admitted.filter((r) => r.kind === 'legal-parent').length,
      spouseCount: admitted.filter((r) => r.kind === 'spouse').length,
      rowCount,
      rootCount: people.filter((p) => p.parentIds.length === 0).length,
      clusterCount: resolvedClusters.length,
      clusterCoverage: people.length ? insideClusters / people.length : 0,
      outsideClusters: people.length - insideClusters,
      navigationEligibleClusters: resolvedClusters.filter((c) => c.navigationEligible).length,
      emptyClusters: resolvedClusters.filter((c) => !c.navigationEligible).map((c) => c.id),
      maxRank: rowCount - 1,
    },
  };
  return scene;
}

/**
 * Give parentless-but-married people their partner's generation, to a fixpoint.
 * True `rank` is never modified: the 75-row chain proof must not move.
 * @param {Map<string, Person>} byId
 */
function resolveDisplayRanks(byId) {
  for (const p of byId.values()) p.displayRank = p.rank;
  for (let pass = 0; pass < 12; pass++) {
    let changed = false;
    for (const p of byId.values()) {
      if (p.parentIds.length) continue;
      const partners = p.spouseIds.map((id) => byId.get(id)).filter(Boolean);
      if (!partners.length) continue;
      const target = Math.min(...partners.map((q) => q.displayRank));
      if (target !== p.displayRank) {
        p.displayRank = target;
        changed = true;
      }
    }
    if (!changed) break;
  }
}

/**
 * Longest-path layering (Mirsky is minimum-layer, so this is the floor, not a taste).
 * Cycle => explicit error, never Infinity coordinates.
 * @param {string[]} ids
 * @param {{from:string,to:string}[]} edges
 * @param {Map<string, Person>} byId
 * @returns {Record<string, number>}
 */
function assignRank(ids, edges, byId) {
  /** @type {Map<string, string[]>} */
  const parents = new Map(ids.map((id) => [id, []]));
  for (const e of edges) parents.get(e.to)?.push(e.from);

  /** @type {Map<string, number>} */
  const memo = new Map();
  /** @type {Set<string>} */
  const onPath = new Set();

  const depth = (id) => {
    const known = memo.get(id);
    if (known !== undefined) return known;
    if (onPath.has(id)) fail('E_PARENT_CYCLE', `cycle through ${id}`);
    onPath.add(id);
    const ps = parents.get(id) ?? [];
    const d = ps.length ? 1 + Math.max(...ps.map(depth)) : 0;
    onPath.delete(id);
    memo.set(id, d);
    return d;
  };

  const rank = {};
  for (const id of ids) rank[id] = depth(id);
  for (const id of ids) byId.get(id).rank = rank[id];
  return rank;
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Level algebra — the corrected contract
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Which semantic level a zoom shows.
 * @param {number} zoom
 * @returns {0|1|2}
 */
export function levelFor(zoom) {
  if (!isFiniteNumber(zoom)) fail('E_ZOOM', String(zoom));
  return zoom < LEVEL_BANDS.L0_MAX ? 0 : zoom < LEVEL_BANDS.L1_MAX ? 1 : 2;
}

/**
 * Fit a set of world boxes into a viewport, *without* letting the cap contradict
 * the level bands.
 *
 * This is the wave-7 defect turned into arithmetic. The shipped code does
 * `min(OVERVIEW_MAX_ZOOM = 0.26, fit)` while `levelFor` cuts at 0.30, so the
 * fitted "overview" is guaranteed to be L0 and the cap is guaranteed to sit
 * inside a band it does not name. Here the cap is derived from the level that
 * is being fitted: fitting L0 clamps to `[MIN, 0.30)`, fitting L1 to
 * `[0.30, 0.70)`, fitting L2 to `[0.70, MAX]`. The result is always consistent
 * with `levelFor(zoom) === requestedLevel`, which is checkable and is checked
 * in the tests.
 *
 * @param {{x:number,y:number,width:number,height:number}} world
 * @param {{width:number,height:number,paddingX?:number,paddingY?:number}} viewport
 * @param {{level?:0|1|2, minZoom?:number, maxZoom?:number}} [opts]
 * @returns {{zoom:number,x:number,y:number,level:0|1|2,clamped:'band'|'fit'}}
 */
export function fitToLevel(world, viewport, opts = {}) {
  const level = opts.level ?? 0;
  const minZoom = opts.minZoom ?? 0.01;
  const maxZoom = opts.maxZoom ?? 3;
  const padX = opts.paddingX ?? 96;
  const padY = opts.paddingY ?? 32;

  for (const v of [world.x, world.y, world.width, world.height, viewport.width, viewport.height]) {
    if (!isFiniteNumber(v)) fail('E_FIT_INPUT', 'non-finite geometry');
  }
  if (viewport.width <= 0 || viewport.height <= 0) fail('E_VIEWPORT', 'empty viewport');

  const band =
    level === 0
      ? [minZoom, LEVEL_BANDS.L0_MAX]
      : level === 1
        ? [LEVEL_BANDS.L0_MAX, LEVEL_BANDS.L1_MAX]
        : [LEVEL_BANDS.L1_MAX, maxZoom];

  const availW = Math.max(1, viewport.width - 2 * padX);
  const availH = Math.max(1, viewport.height - 2 * padY);
  const w = Math.max(world.width, 1);
  const h = Math.max(world.height, 1);
  const raw = Math.min(availW / w, availH / h);

  // Half-open bands: L0 is [MIN, 0.30), L1 [0.30, 0.70), L2 [0.70, MAX].
  const eps = 1e-9;
  const hi = level === 2 ? band[1] : band[1] - eps;
  const lo = band[0];
  const clamped = Math.min(Math.max(raw, lo), hi);
  const zoom = Math.min(Math.max(clamped, minZoom), maxZoom);

  const cx = world.x + world.width / 2;
  const cy = world.y + world.height / 2;
  return {
    zoom,
    x: viewport.width / 2 - cx * zoom,
    y: viewport.height / 2 - cy * zoom,
    level: levelFor(zoom),
    clamped: Math.abs(clamped - raw) > 1e-12 ? 'band' : 'fit',
  };
}

/**
 * Topology choice is a function of the viewport, not a global constant — the
 * single transferable mechanic from MapEngine (wave 10 §4). A lineage whose
 * bbox is 0 px wide (wave 8: Matthew, aspect 0.000) cannot be "fitted"; it is a
 * column, and a column is laid out by cadence, not by scale.
 *
 * @param {{width:number,height:number}} viewport
 * @returns {'wide'|'column'}
 */
export function topologyFor(viewport) {
  if (!isFiniteNumber(viewport.width)) fail('E_VIEWPORT', 'width');
  return viewport.width < TOPOLOGY_BREAKPOINT ? 'column' : 'wide';
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Visibility — the monotonicity property, as a function
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Which people a camera at `zoom` can show, given where they are.
 *
 * The shipped engine decides visibility by a collision box of `144/zoom` around
 * each member centroid, which is why the visible count is a step function with
 * an accidental shape. Here the rule is stated positively: a person is visible
 * if the glyph at its rank position is inside the viewport and its rank has been
 * admitted by the level. Visibility is therefore *monotone in zoom by
 * construction*, which is the property `VISIBLE-CONTENT-MONOTONE` asks for — and
 * a property that can be asserted against sampled zooms rather than eyeballed.
 *
 * @param {{people:Person[]}} scene
 * @param {Record<string,{x:number,y:number}>} positions  canonical id -> world centre
 * @param {number} zoom
 * @param {{x:number,y:number,width:number,height:number}} viewport  in world units
 * @param {{glyphScale?:number}} [opts]
 * @returns {{id:string,rank:number}[]}
 */
export function visibleAt(scene, positions, zoom, viewport, opts = {}) {
  if (!isFiniteNumber(zoom)) fail('E_ZOOM', String(zoom));
  if (zoom <= 0) fail('E_ZOOM', `zoom must be positive, got ${zoom}`);

  // A glyph keeps a constant footprint ON SCREEN; in world units that footprint is
  // `GLYPH.W / zoom`. This is the one honest way to model semantic zoom, and it is
  // what makes visibility monotone: zooming out enlarges the world-space footprint,
  // so strictly fewer ranked glyphs can fit — never more.
  const gw = GLYPH.W / zoom;
  const gh = GLYPH.H / zoom;
  const level = levelFor(zoom);
  // Which people the level admits. L0 shows anchors only, L1 anchors + spine,
  // L2 everything — the same three tiers the Product engine names, expressed as
  // id sets passed in rather than inferred from an internal policy table.
  const anchorIds = new Set(opts.anchorIds ?? []);
  const spineIds = new Set(opts.spineIds ?? []);
  const admitted = level === 2 ? null : level === 1
    ? (p) => anchorIds.has(p.id) || spineIds.has(p.id)
    : (p) => anchorIds.has(p.id);

  const out = [];
  for (const p of scene.people) {
    const pos = positions[p.id];
    if (!pos) continue;
    if (admitted && !admitted(p)) continue;
    const box = { x: pos.x - gw / 2, y: pos.y - gh / 2, width: gw, height: gh };
    if (box.x >= viewport.x && box.y >= viewport.y &&
        box.x + box.width <= viewport.x + viewport.width &&
        box.y + box.height <= viewport.y + viewport.height) {
      out.push({ id: p.id, rank: p.rank });
    }
  }
  return out;
}

/**
 * Sample the camera curve for a *fixed world viewport* and assert that revealed
 * content grows monotonically as the camera zooms IN. Sampling the same world
 * window at rising zoom is the only comparison that means anything about
 * monotonicity; comparing viewports that themselves grow with zoom would compare
 * different questions and always "pass".
 *
 * @param {{people:Person[]}} scene
 * @param {Record<string,{x:number,y:number}>} positions
 * @param {number[]} zooms  ascending
 * @param {{x:number,y:number,width:number,height:number}} viewport  fixed, in world units
 * @param {{admittedRanks?:number[]}} [opts]
 * @returns {{samples:{zoom:number,visible:number}[], monotone:boolean, violation:{at:number,from:number,to:number}|null}}
 */
export function cameraCurve(scene, positions, zooms, viewport, opts = {}) {
  const samples = [];
  let violation = null;
  let prev = -1;
  for (const z of zooms) {
    const visible = visibleAt(scene, positions, z, viewport, opts).length;
    samples.push({ zoom: z, visible });
    if (prev >= 0 && visible < prev && !violation) violation = { at: z, from: prev, to: visible };
    prev = visible;
  }
  return { samples, monotone: violation === null, violation };
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Rank geometry — one person per generation is a column, and that is a fact
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Column coordinates for a ranked scene: rank -> y, slot -> x.
 * A lineage of width 1 is the degenerate case that broke every "fit the bbox"
 * attempt in waves 3–8; here it falls out of the same function with width 0 and
 * `aspect: 0`, which is exactly what wave 8 measured and what the tests assert.
 *
 * @param {{people:Person[]}} scene
 * @param {{ranksep?:number,nodesep?:number}} [opts]
 * @returns {{positions:Record<string,{x:number,y:number}>, bounds:{x:number,y:number,width:number,height:number}, rows:{rank:number,count:number}[], aspect:number}}
 */
export function rankColumns(scene, opts = {}) {
  const ranksep = opts.ranksep ?? RANKSEP;
  const nodesep = opts.nodesep ?? NODESEP;
  /** @type {Map<number, Person[]>} */
  const rows = new Map();
  for (const p of scene.people) {
    if (!rows.has(p.rank)) rows.set(p.rank, []);
    rows.get(p.rank).push(p);
  }
  const positions = {};
  const rowsOut = [];
  let maxWidth = 0;
  const sortedRanks = [...rows.keys()].sort((a, b) => a - b);
  for (const rank of sortedRanks) {
    const row = rows.get(rank).sort((a, b) => a.id.localeCompare(b.id));
    const width = (row.length - 1) * nodesep;
    maxWidth = Math.max(maxWidth, width);
    row.forEach((p, i) => {
      positions[p.id] = { x: i * nodesep, y: rank * ranksep };
    });
    rowsOut.push({ rank, count: row.length });
  }
  const height = sortedRanks.length ? (sortedRanks[sortedRanks.length - 1] * ranksep) : 0;
  const bounds = { x: 0, y: 0, width: maxWidth, height };
  const aspect = height > 0 ? bounds.width / height : 0;
  for (const p of scene.people) {
    const pos = positions[p.id];
    if (!pos || !isFiniteNumber(pos.x) || !isFiniteNumber(pos.y)) {
      fail('E_NON_FINITE', `coordinate for ${p.id}`);
    }
  }
  return { positions, bounds, rows: rowsOut, aspect };
}

/**
 * A focused lineage: the spine path plus each member's anchored family.
 * Returns ranks compacted to 0..n-1 so the focus view never inherits the 76-row
 * world height when the lineage itself is 12 generations long.
 *
 * @param {{people:Person[],relations:Object[]}} scene
 * @param {string[]} focusIds  ordered or unordered canonical ids
 * @returns {{members:string[],positions:Record<string,{x:number,y:number}>,bounds:Object,compactedFrom:number}}
 */
export function layoutLineage(scene, focusIds) {
  const byId = new Map(scene.people.map((p) => [p.id, p]));
  const focus = [];
  for (const id of focusIds) {
    if (!byId.has(id)) fail('E_FOCUS_UNKNOWN', id);
    if (!focus.includes(id)) focus.push(id);
  }
  if (!focus.length) fail('E_FOCUS_EMPTY', 'a lineage needs at least one person');

  const ranks = [...new Set(focus.map((id) => byId.get(id).rank))].sort((a, b) => a - b);
  const compact = new Map(ranks.map((r, i) => [r, i]));
  const positions = {};
  const perRow = new Map();
  for (const id of focus) {
    const r = compact.get(byId.get(id).rank);
    const n = perRow.get(r) ?? 0;
    perRow.set(r, n + 1);
    positions[id] = { x: n * NODESEP, y: r * RANKSEP };
  }
  const width = (Math.max(0, ...[...perRow.values()].map((n) => (n - 1) * NODESEP)));
  const bounds = { x: 0, y: 0, width, height: (ranks.length - 1) * RANKSEP };
  return { members: focus, positions, bounds, compactedFrom: scene.stats.rowCount };
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. L0 composition — anchors, runs, cluster glyphs, disjoint claim
// ─────────────────────────────────────────────────────────────────────────────

const boxesOverlap = (a, b, gap = 0) =>
  a.x < b.x + b.width + gap && a.x + a.width + gap > b.x &&
  a.y < b.y + b.height + gap && a.y + a.height + gap > b.y;

/**
 * Compose the overview (L0) from three primitives, with a *disjoint* claim on
 * every person: anchors first, then maximal runs between consecutive anchors,
 * then cluster glyphs for the remainder. The result is certified by counting
 * each id exactly once, so `coverage.covered` cannot be inflated by overlap —
 * the failure mode wave 5 found in cluster-only compositions (121 of 143 people
 * sit in >=2 clusters, so a naive union over-counts).
 *
 * Empty clusters are excluded here, not dimmed: `navigationEligible === false`
 * means there is no certified member, so there is nothing to navigate to.
 *
 * @param {Scene} scene
 * @param {{anchorOrder?:string[], viewport?:{width:number,height:number}, maxGlyphs?:number}} [opts]
 * @returns {Layout}
 */
export function layoutOverview(scene, opts = {}) {
  const topology = topologyFor(opts.viewport ?? { width: 1600, height: 1000 });
  const byId = new Map(scene.people.map((p) => [p.id, p]));
  const claimed = new Set();
  /** @type {Element[]} */
  const elements = [];

  const anchorOrder = (opts.anchorOrder ?? scene.anchors ?? []).filter((id) => byId.has(id));

  const push = (kind, ids, label) => {
    const fresh = ids.filter((id) => !claimed.has(id));
    if (!fresh.length) return;
    for (const id of fresh) claimed.add(id);
    const rank = Math.min(...fresh.map((id) => byId.get(id).displayRank ?? byId.get(id).rank));
    elements.push({
      kind,
      ids: fresh,
      label,
      box: { x: 0, y: 0, width: 0, height: 0 },
      rank,
    });
  };

  // 1. anchors — one element each, the semantic gold path
  for (const id of anchorOrder) push('anchor', [id], byId.get(id).ru);

  // 2. runs — consecutive unclaimed ranks between two anchors, telescoped into one run.
  // Anchors are visited in RANK order, not in the caller's array order: wave 10's run
  // labels came out reversed ("Ной — Адам") because the spine array is not sorted.
  if (anchorOrder.length >= 2) {
    const ordered = [...anchorOrder].sort((a, b) => byId.get(a).rank - byId.get(b).rank);
    for (let i = 0; i < ordered.length - 1; i++) {
      const lo = byId.get(ordered[i]).rank;
      const hi = byId.get(ordered[i + 1]).rank;
      const between = scene.people
        .filter((p) => p.rank > lo && p.rank < hi && !claimed.has(p.id))
        .map((p) => p.id);
      if (between.length) {
        const a = byId.get(ordered[i]).ru;
        const b = byId.get(ordered[i + 1]).ru;
        push('run', between, `${a} → ${b}`);
      }
    }
  }

  // 3. clusters — the remainder, by specificity (smallest certified count first)
  const eligible = scene.clusters
    .filter((c) => c.navigationEligible)
    .sort((a, b) => a.certifiedCount - b.certifiedCount || a.id.localeCompare(b.id));
  for (const c of eligible) {
    const ids = c.memberIds.filter((id) => !claimed.has(id));
    if (ids.length) {
      // A partially claimed cluster would otherwise read "12 колен (10)" while the
      // click navigates to 12 people. The glyph states both numbers so the door and
      // the room agree.
      const label = ids.length === c.certifiedCount
        ? c.titleRu
        : `${c.titleRu} ${ids.length}/${c.certifiedCount}`;
      push('cluster', ids, label);
      const el = elements[elements.length - 1];
      el.navigationCount = c.certifiedCount;
      el.shownCount = ids.length;
    }
  }

  // 4. orphans — anything left, as single-person elements (never silently dropped).
  // They go to a dedicated sidecar column, not alternately left/right: alternating
  // put four unrelated women on a diagonal staircase that read as a flow.
  for (const p of scene.people) {
    if (!claimed.has(p.id)) push('person', [p.id], p.ru);
  }
  for (const e of elements) {
    if (e.kind === 'person') e.side = 'sidecar';
    else if (e.kind === 'cluster') e.side = 'right';
  }

  // Geometry: rank on y (the one dimension that carries meaning), and a SPINE on x.
  // Anchors and runs sit on the spine column; clusters and orphans fan out to
  // alternating sides. A left-packed row (the first version of this function) put
  // every element at x = 0..n and produced a ragged list that wasted 80 % of the
  // canvas width — it was legible as a document and not as a map.
  const GAP = 28;
  const colW = GLYPH.W;
  const spineX = colW * 2 + GAP * 2;
  const rowsUsed = [...new Set(elements.map((e) => e.rank))].sort((a, b) => a - b);
  const rowIndex = new Map(rowsUsed.map((r, i) => [r, i]));
  const rowH = GLYPH.H + 30;

  // Bucket per row, keeping the semantic order: anchors/runs first (they own the
  // spine), then clusters by descending certified size so the biggest block is
  // nearest the spine.
  const perRow = new Map();
  for (const e of elements) {
    const r = rowIndex.get(e.rank);
    if (!perRow.has(r)) perRow.set(r, { spine: [], left: [], right: [] });
    const bucket = perRow.get(r);
    if (e.kind === 'anchor' || e.kind === 'run') bucket.spine.push(e);
    else bucket[e.side === 'sidecar' ? 'left' : 'right'].push(e);
  }

  let maxLeft = 0;
  let maxRight = 0;
  for (const [r, bucket] of perRow) {
    const y = r * rowH;
    // Spine: stack vertically inside the row band if there is more than one.
    bucket.spine
      .sort((a, b) => (a.kind === 'anchor' ? -1 : 1) - (b.kind === 'anchor' ? -1 : 1))
      .forEach((e, i) => {
        e.box = { x: spineX, y: y + i * (GLYPH.H + 10), width: colW, height: GLYPH.H };
      });
    const spineBottom = y + Math.max(bucket.spine.length, 1) * (GLYPH.H + 10);

    // Straight edges: the first off-spine element in every row sits in the same
    // column, whether that row has one cluster or three.
    bucket.left.sort((a, b) => b.ids.length - a.ids.length).forEach((e, i) => {
      const x = spineX - GAP - colW - i * (colW + GAP);
      e.box = { x, y: y + i * (GLYPH.H + 10), width: colW, height: GLYPH.H };
      maxLeft = Math.max(maxLeft, spineX - x);
    });
    bucket.right.sort((a, b) => b.ids.length - a.ids.length).forEach((e, i) => {
      const x = spineX + colW + GAP + i * (colW + GAP);
      e.box = { x, y: y + i * (GLYPH.H + 10), width: colW, height: GLYPH.H };
      maxRight = Math.max(maxRight, x + colW - (spineX + colW));
    });
    void spineBottom;
  }

  // Overlap is a hard error, not a warning: two glyphs on one pixel means one is invisible.
  for (let i = 0; i < elements.length; i++) {
    for (let j = i + 1; j < elements.length; j++) {
      if (boxesOverlap(elements[i].box, elements[j].box)) {
        fail('E_OVERLAP', `${elements[i].kind}:${elements[i].ids[0]} / ${elements[j].kind}:${elements[j].ids[0]}`);
      }
    }
  }

  const minX = Math.min(0, ...elements.map((e) => e.box.x));
  for (const e of elements) e.box = { ...e.box, x: e.box.x - minX };
  const width = Math.max(0, ...elements.map((e) => e.box.x + e.box.width));
  const height = Math.max(0, ...elements.map((e) => e.box.y + e.box.height));

  return {
    elements,
    bounds: { x: 0, y: 0, width, height },
    coverage: {
      people: scene.people.length,
      covered: claimed.size,
      coverage: scene.people.length ? claimed.size / scene.people.length : 0,
      elements: elements.length,
      maxPerElement: Math.max(0, ...elements.map((e) => e.ids.length)),
    },
    topology,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. L1 focus — spine path plus anchored family, finite and reversible
// ─────────────────────────────────────────────────────────────────────────────

/**
 * L1: expand one group into its members, placed relative to its anchor rank,
 * with the spine preserved as a path. Returns the path as an ordered id list so
 * a motion layer can animate along it without re-deriving geometry.
 *
 * @param {Scene} scene
 * @param {{focus: string[], spine?: string[], viewport?:{width:number,height:number}}} opts
 * @returns {{positions:Record<string,{x:number,y:number}>, path:string[], bounds:Object, topology:string}}
 */
export function layoutGroup(scene, opts) {
  const byId = new Map(scene.people.map((p) => [p.id, p]));
  const focus = (opts.focus ?? []).filter((id) => byId.has(id));
  if (!focus.length) fail('E_FOCUS_EMPTY', 'L1 needs at least one member');
  const clip = layoutLineage(scene, focus);
  const path = (opts.spine ?? []).filter((id) => byId.has(id) && focus.includes(id))
    .sort((a, b) => byId.get(a).rank - byId.get(b).rank);
  return {
    positions: clip.positions,
    path,
    bounds: clip.bounds,
    topology: topologyFor(opts.viewport ?? { width: 1600, height: 1000 }),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 6b. Relation-pair edges — one edge per PAIR, never one per half-edge
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Edge geometry for a laid-out set of people.
 *
 * The certified data stores two rows for a conjugal relation (`a->b` and `b->a`)
 * and, for 12 mothers, a `parent` row whose authority is the children index rather
 * than an explicit curated field. Drawing rows produces a doubled stroke and a
 * doubled arrow head; counting rows double-counts conjugal pairs (10 spouse rows =
 * 5 pairs, wave 3 §2). This function therefore:
 *
 *  - **deduplicates spouse rows** into one undirected pair. Checked, not assumed: at
 *    the pinned source all 10 published spouse relations are already single rows
 *    (raw `edges.json` has 144 rows, all distinct), so on today's data this merges 0.
 *    The guard stays because the raw graph *can* carry reciprocals and a doubled
 *    stroke is invisible in an assertion but obvious in a render; the count is
 *    returned instead of trusted;
 *  - keeps `legal-parent` distinct from `parent` — Joseph is Jesus' legal father and
 *    must not become a biological one by sharing a colour with father edges;
 *  - marks children-index mothers as `evidenceOnly` unless the caller passes an
 *    editorial confirmation for that specific relation, so the renderer can draw
 *    them dashed instead of pretending they are certified parentage;
 *  - returns paths as quadratic beziers, because two parallel straight lines
 *    between a mother and a father are indistinguishable at any zoom;
 *  - **counts relation pairs, not rows.** 181 rows = 170 parent pairs + 1 legal-parent
 *    pair + 10 spouse pairs: zero duplicates, so 181 is the honest pair count. An
 *    earlier version of this docstring argued the opposite from wave 3's "10 spouse
 *    rows = 5 pairs"; the data says otherwise and the docstring was wrong.
 *
 * Layout frame: pass the **display** positions (rankColumns' `positions` carry the
 * true rank; `displayPositions` carries `displayRank`). Drawing the display frame
 * against true-rank geometry produces exactly the false long chords that wave 2
 * measured — a mother placed beside her husband will be drawn 23 rows from her son.
 *
 * @param {{people:Person[], relations:CanonicalRelation[]}} scene
 * @param {Record<string,{x:number,y:number}>} positions  world centres
 * @param {{confirmedRelationKeys?:string[], curve?:number, nodeRadius?:number}} [opts]
 * @returns {{edges:Object[], byKind:Record<string,number>, mergedSpouseRows:number, evidenceOnly:number}}
 */
export function layoutEdges(scene, positions, opts = {}) {
  const byId = new Map(scene.people.map((p) => [p.id, p]));
  const curve = opts.curve ?? 0.18;
  const r = opts.nodeRadius ?? GLYPH.H / 2;
  const confirmed = new Set(opts.confirmedRelationKeys ?? []);

  const seenSpouse = new Map();
  const edges = [];
  let mergedSpouseRows = 0;
  let evidenceOnly = 0;

  const anchorFor = (id) => {
    const pos = positions[id];
    if (!pos) fail('E_EDGE_POSITION', `no position for ${id}`);
    if (!isFiniteNumber(pos.x) || !isFiniteNumber(pos.y)) fail('E_EDGE_POSITION', id);
    return pos;
  };

  for (const rel of scene.relations) {
    if (!byId.has(rel.from) || !byId.has(rel.to)) fail('E_RELATION_TO', `${rel.from}->${rel.to}`);

    let a = rel.from;
    let b = rel.to;
    if (rel.kind === 'spouse') {
      // Undirected pair, canonical order, so a->b and b->a collapse to one edge.
      const pairKey = [a, b].sort().join('|');
      if (seenSpouse.has(pairKey)) {
        mergedSpouseRows++;
        continue;
      }
      seenSpouse.set(pairKey, true);
      const sorted = [a, b].sort();
      a = sorted[0];
      b = sorted[1];
    }

    const from = anchorFor(a);
    const to = anchorFor(b);
    const key = `${rel.kind}:${rel.from}->${rel.to}:${rel.role ?? ''}`;
    const isEvidenceOnly = rel.kind === 'parent' && rel.role === 'mother' &&
      rel.authority === 'curated-v1-children-index' && !confirmed.has(key);
    if (isEvidenceOnly) evidenceOnly++;

    // Shorten both ends by the glyph radius so a stroke does not enter a label box.
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const x1 = from.x + ux * r;
    const y1 = from.y + uy * r;
    const x2 = to.x - ux * r;
    const y2 = to.y - uy * r;
    // Control point offset perpendicular to the chord: parallel relations separate.
    const mx = (x1 + x2) / 2 - uy * len * curve * (rel.kind === 'spouse' ? 1 : 0.4);
    const my = (y1 + y2) / 2 + ux * len * curve * (rel.kind === 'spouse' ? 1 : 0.4);

    edges.push({
      id: `${rel.kind}:${a}->${b}`,
      kind: rel.kind,
      role: rel.role ?? null,
      from: a,
      to: b,
      evidenceOnly: isEvidenceOnly,
      length: len,
      path: {
        x1, y1, cx: mx, cy: my, x2, y2,
        d: `M ${x1.toFixed(2)} ${y1.toFixed(2)} Q ${mx.toFixed(2)} ${my.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`,
      },
    });
  }

  const byKind = edges.reduce((acc, e) => (acc[e.kind] = (acc[e.kind] ?? 0) + 1, acc), {});
  for (const e of edges) {
    if (!isFiniteNumber(e.length) || e.length <= 0) fail('E_EDGE_DEGENERATE', e.id);
  }
  return { edges, byKind, mergedSpouseRows, evidenceOnly };
}

/**
 * Positions in the DISPLAY frame: same ranks as `rankColumns`, but parentless
 * spouses use `displayRank`. Edge rendering must use this, not the true-rank frame.
 * @param {Scene} scene
 * @param {{ranksep?:number,nodesep?:number}} [opts]
 * @returns {{positions:Record<string,{x:number,y:number}>, bounds:Box}}
 */
export function displayPositions(scene, opts = {}) {
  const ranksep = opts.ranksep ?? RANKSEP;
  const nodesep = opts.nodesep ?? NODESEP;
  const usedRanks = [...new Set(scene.people.map((p) => p.displayRank ?? p.rank))].sort((a, b) => a - b);
  const rowOf = new Map(usedRanks.map((r, i) => [r, i]));
  /** @type {Map<number, Person[]>} */
  const rows = new Map();
  for (const p of scene.people) {
    const r = rowOf.get(p.displayRank ?? p.rank);
    if (!rows.has(r)) rows.set(r, []);
    rows.get(r).push(p);
  }
  const positions = {};
  let maxWidth = 0;
  for (const [r, row] of rows) {
    row.sort((a, b) => a.id.localeCompare(b.id));
    maxWidth = Math.max(maxWidth, (row.length - 1) * nodesep);
    row.forEach((p, i) => { positions[p.id] = { x: i * nodesep, y: r * ranksep }; });
  }
  return {
    positions,
    bounds: { x: 0, y: 0, width: maxWidth, height: Math.max(0, usedRanks.length - 1) * ranksep },
  };
}

/**
 * How far each relation has to travel, measured in display rows. This is the
 * number that decides whether a chord is a readout of the data's honesty or a
 * defect of the drawing: a mother on her husband's row whose son is 23 rows down
 * produces a long line no layout can avoid — the long line is the *point*.
 *
 * @param {Scene} scene
 * @param {Record<string,{x:number,y:number}>} positions  display-frame positions
 * @param {{minRows?:number}} [opts]
 * @returns {{rows:number, spans:Object[], counts:Record<string,number>}}
 */
export function rowSpans(scene, positions, opts = {}) {
  const minRows = opts.minRows ?? 1;
  const byId = new Map(scene.people.map((p) => [p.id, p]));
  const spans = [];
  for (const rel of scene.relations) {
    const a = byId.get(rel.from);
    const b = byId.get(rel.to);
    if (!a || !b) continue;
    const pa = positions[rel.from];
    const pb = positions[rel.to];
    if (!pa || !pb) continue;
    const rowsApart = Math.abs(pa.y - pb.y) / RANKSEP;
    if (rowsApart < minRows) continue;
    spans.push({
      kind: rel.kind,
      role: rel.role ?? null,
      from: rel.from,
      to: rel.to,
      rowsApart,
      evidenceOnly: rel.authority === 'curated-v1-children-index',
      length: Math.hypot(pb.x - pa.x, pb.y - pa.y),
    });
  }
  spans.sort((a, b) => b.rowsApart - a.rowsApart || b.length - a.length);
  const counts = spans.reduce((acc, s) => {
    const k = `${s.kind}/${s.role ?? '-'}`;
    acc[k] = (acc[k] ?? 0) + 1;
    return acc;
  }, {});
  return { rows: spans.length, spans, counts };
}

// ─────────────────────────────────────────────────────────────────────────────
// 6c. Mobile cadence — a column is panned, never scaled
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Geometry for a lineage column on a phone.
 *
 * Wave 9 measured four models on 390×844 and rejected scaling the whole world
 * (8.7 px per generation — unreadable). The surviving model is a *card that pans*:
 * one generation per card slot, a rail, header and footer furniture, and a tap
 * target that clears 44 px. Those numbers live here as parameters with their
 * derivation, so a renderer needs no wave document to reproduce them.
 *
 * @param {{people:Person[]}} scene
 * @param {{viewport:{width:number,height:number}, memberIds?:string[], generationsPerScreen?:number}} opts
 * @returns {Object}
 */
export function mobileColumn(scene, opts) {
  const viewport = opts.viewport ?? { width: 390, height: 844 };
  if (topologyFor(viewport) !== 'column') fail('E_TOPOLOGY', `mobileColumn needs a column viewport, got ${viewport.width}px`);
  const RAIL = 30;
  const PAD = 18;
  const HEADER = 104;
  const FOOTER = 54;
  const CARD_H = 82;
  const CARD_GAP = 14;
  const TAP_MIN = 44;

  const members = (opts.memberIds ?? scene.people.map((p) => p.id))
    .map((id) => scene.people.find((p) => p.id === id))
    .filter(Boolean)
    .sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id));
  if (!members.length) fail('E_FOCUS_EMPTY', 'mobileColumn needs members');

  const cardW = viewport.width - RAIL - PAD * 2;
  const usableH = viewport.height - HEADER - FOOTER;
  const stride = CARD_H + CARD_GAP;
  const perScreen = Math.max(1, Math.floor(usableH / stride));
  const screens = Math.ceil(members.length / perScreen);

  // The tap target is the card, and it must clear the 44 px minimum with room for
  // the rank label, otherwise the design is a 6-of-9 target the wave-9 §2 flagged.
  const tapTarget = Math.min(CARD_H, stride);
  if (tapTarget < TAP_MIN) fail('E_TAP_TARGET', `${tapTarget}px < ${TAP_MIN}px`);

  const cards = members.map((p, i) => ({
    id: p.id,
    ru: p.ru,
    rank: p.rank,
    displayRank: p.displayRank ?? p.rank,
    index: i,
    screen: Math.floor(i / perScreen),
    box: {
      x: RAIL + PAD,
      y: HEADER + (i % perScreen) * stride,
      width: cardW,
      height: CARD_H,
    },
  }));

  // Generations absent from the visited span: a column that silently closes the gap
  // between rank 3 and rank 40 is lying about distance.
  const span = new Set(members.map((p) => p.displayRank));
  const gaps = [];
  const lo = Math.min(...span);
  const hi = Math.max(...span);
  for (let r = lo; r <= hi; r++) if (!span.has(r)) gaps.push(r);

  return {
    viewport,
    furniture: { RAIL, PAD, HEADER, FOOTER },
    card: { width: cardW, height: CARD_H, gap: CARD_GAP, tapTarget },
    stride,
    perScreen,
    screens,
    cards,
    gaps: { ranks: gaps, count: gaps.length },
    // Pan, not scale: the world is exactly as tall as the content needs.
    world: { width: viewport.width, height: HEADER + members.length * stride + FOOTER },
    scaleNote: `one generation = ${stride} px on screen; zoom is not used to fit ${members.length} generations`,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. SVG serialisation — the only output format, so a renderer is optional
// ─────────────────────────────────────────────────────────────────────────────

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Serialise a Layout to standalone SVG. Deliberately dumb: it draws boxes and
 * text, so what is measured is what is seen. No CSS, no font loading.
 *
 * @param {Layout} layout
 * @param {{width?:number,height?:number,padding?:number,title?:string,palette?:Record<string,string>}} [opts]
 * @returns {string}
 */
export function layoutToSvg(layout, opts = {}) {
  const padding = opts.padding ?? 40;
  const width = opts.width ?? Math.round(layout.bounds.width + padding * 2);
  const height = opts.height ?? Math.round(layout.bounds.height + padding * 2 + 48);
  const palette = opts.palette ?? {
    background: '#0f1113',
    anchor: '#d4af37',
    run: '#4d7ea8',
    cluster: '#6b5b95',
    person: '#3b4048',
    text: '#e8e6e1',
    muted: '#9a958c',
  };
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);
  parts.push(`<rect width="100%" height="100%" fill="${palette.background}"/>`);
  if (opts.title) {
    parts.push(`<text x="${padding}" y="30" fill="${palette.text}" font-family="Georgia,serif" font-size="18">${esc(opts.title)}</text>`);
  }
  for (const e of layout.elements) {
    const fill = palette[e.kind] ?? palette.person;
    const x = e.box.x + padding;
    const y = e.box.y + padding + 24;
    parts.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${e.box.width}" height="${e.box.height}" rx="8" fill="${fill}" fill-opacity="0.9" stroke="${palette.text}" stroke-opacity="0.25"/>`);
    const count = e.ids.length > 1 ? ` (${e.ids.length})` : '';
    const label = e.label.length > 16 ? `${e.label.slice(0, 15)}…` : e.label;
    parts.push(`<text x="${(x + 8).toFixed(1)}" y="${(y + 27).toFixed(1)}" fill="${palette.text}" font-family="Georgia,serif" font-size="13">${esc(label)}${count}</text>`);
  }
  parts.push('</svg>');
  return parts.join('\n');
}
