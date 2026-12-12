/**
 * scene-layout.test.mjs — assertions, not prose. Zero dependencies.
 * Run: node --test artifacts/scene-layout/scene-layout.test.mjs /tmp/gb4
 *
 * Every test states a property the audit measured at some point; if the property
 * stops holding, the suite fails instead of a wave document being re-read and
 * believed.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildScene, levelFor, fitToLevel, topologyFor, rankColumns, layoutOverview,
  layoutLineage, layoutGroup, cameraCurve, layoutToSvg, visibleAt, layoutEdges, mobileColumn, displayPositions, rowSpans,
  SceneInvariantError, LEVEL_BANDS, OVERVIEW_MAX_ZOOM, GLYPH,
} from './scene-layout.mjs';

// Source path: `node --test file.mjs <dir>` does NOT forward <dir> to the test file
// (argv[2] is consumed by the runner), so an env var is the reliable channel. The
// WAVE11/WAVE13/WAVE14 handoff commands used the argv form and were wrong; this was
// found by running the documented command and watching it fail.
const P = process.env.GB_SOURCE
  || (process.argv[2] && fs.existsSync(process.argv[2]) ? process.argv[2] : null)
  || ['/tmp/gb850', '/tmp/gb4'].find((d) => fs.existsSync(d));
if (!P || !fs.existsSync(path.join(P, 'data/genealogy/v2/publishable/persons.json'))) {
  throw new Error(
    'Certified source not found. Set GB_SOURCE to a checkout of '
    + 'FedorMilovanov/gb-is-my-strength (pinned anchor 850a1ca): '
    + 'GB_SOURCE=/tmp/gb850 node --test scene-layout.test.mjs',
  );
}
const read = (p) => JSON.parse(fs.readFileSync(path.join(P, p), 'utf8'));
const persons = read('data/genealogy/v2/publishable/persons.json');
const relations = read('data/genealogy/v2/publishable/relations.json');
const groups = read('data/genealogy/v2/groups.json');
const spine = read('data/genealogy/v2/spine.json');

const ANCHOR_KEYS = new Set(['Adam@Gen.2.19', 'Noah@Gen.5.29', 'Shem@Gen.5.32', 'Abraham@Gen.11.26',
  'Isaac@Gen.17.19', 'Israel@Gen.25.26', 'Judah@Gen.29.35', 'David@Rut.4.17', 'Solomon@2Sa.5.14',
  'Jesus@Isa.7.14']);
const anchorIds = spine.chain.filter((c) => ANCHOR_KEYS.has(c.key)).map((c) => c.id);
const spineIds = spine.chain.map((c) => c.id);

const makeScene = () => buildScene({
  persons: persons.map((p) => ({ id: p.id, key: p.key, v1Id: p.v1Id, ru: p.names?.ru })),
  relations,
  clusters: groups.clusters.map((c) => ({ id: c.id, titleRu: c.titleRu, members: c.members })),
  anchors: anchorIds,
});

const scene = makeScene();

test('corpus shape is unchanged: 154 persons, 181 relations, 75 rows', () => {
  assert.equal(scene.stats.personCount, 154);
  assert.equal(scene.stats.relationCount, 181);
  assert.equal(scene.stats.parentCount, 170);
  assert.equal(scene.stats.legalCount, 1);
  assert.equal(scene.stats.spouseCount, 10);
  assert.equal(scene.stats.rowCount, 75);
});

test('cluster resolution is per-cluster, not a v1 fallback', () => {
  const byId = new Map(scene.clusters.map((c) => [c.id, c]));
  assert.equal(byId.get('matthew-1').certifiedCount, 42);
  assert.equal(byId.get('luke-3').certifiedCount, 76);
  assert.equal(byId.get('tribes-12').certifiedCount, 12);
  assert.deepEqual(
    scene.clusters.filter((c) => !c.navigationEligible).map((c) => c.id).sort(),
    ['disciples-apostles', 'ishmaelites', 'lords-relatives', 'return-from-exile'],
  );
});

test('empty clusters are not navigation targets', () => {
  for (const c of scene.clusters) {
    if (c.navigationEligible) continue;
    assert.equal(c.certifiedCount, 0);
    assert.ok(c.unresolvedCount > 0, `${c.id} must report what it failed to resolve`);
  }
});

test('level bands match the Product cuts', () => {
  assert.deepEqual(LEVEL_BANDS, { L0_MAX: 0.3, L1_MAX: 0.7 });
  assert.equal(levelFor(0.2999), 0);
  assert.equal(levelFor(0.3), 1);
  assert.equal(levelFor(0.6999), 1);
  assert.equal(levelFor(0.7), 2);
});

test('the shipped overview cap sits in a band it cannot leave', () => {
  assert.equal(levelFor(OVERVIEW_MAX_ZOOM), 0);
  assert.ok(OVERVIEW_MAX_ZOOM < LEVEL_BANDS.L0_MAX,
    'this inequality IS the wave-7 defect; if it ever becomes false, the defect is gone');
});

test('fitToLevel is consistent with levelFor for every level', () => {
  const world = rankColumns(scene).bounds;
  for (const level of [0, 1, 2]) {
    const v = fitToLevel(world, { width: 1600, height: 1000 }, { level });
    assert.equal(v.level, level, `fitting L${level} produced L${v.level}`);
    assert.ok(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.zoom));
  }
});

test('fitToLevel refuses an empty viewport and non-finite geometry', () => {
  assert.throws(() => fitToLevel({ x: 0, y: 0, width: 1, height: 1 }, { width: 0, height: 10 }), SceneInvariantError);
  assert.throws(() => fitToLevel({ x: 0, y: 0, width: NaN, height: 1 }, { width: 10, height: 10 }), SceneInvariantError);
});

test('topology switches on viewport width', () => {
  assert.equal(topologyFor({ width: 390, height: 844 }), 'column');
  assert.equal(topologyFor({ width: 1600, height: 1000 }), 'wide');
});

test('rankColumns is finite, monotone in rank and reproduces the tall world', () => {
  const cols = rankColumns(scene);
  assert.equal(cols.rows.length, 75);
  assert.ok(cols.rows.every((r, i) => i === 0 || r.rank > cols.rows[i - 1].rank));
  for (const p of scene.people) {
    assert.ok(Number.isFinite(cols.positions[p.id].x));
    assert.ok(Number.isFinite(cols.positions[p.id].y));
  }
  assert.ok(cols.aspect < 0.5, `world must be a tall column, aspect was ${cols.aspect}`);
});

test('a lineage is a column: aspect is exactly 0 (wave 8, now a property)', () => {
  const matthew = scene.clusters.find((c) => c.id === 'matthew-1');
  const lin = layoutLineage(scene, matthew.memberIds);
  assert.equal(lin.bounds.width, 0);
  assert.equal(lin.members.length, 42);
  assert.ok(lin.compactedFrom > lin.members.length);
});

test('L0 claims every person exactly once', () => {
  const l0 = layoutOverview(scene, { anchorOrder: anchorIds });
  const ids = l0.elements.flatMap((e) => e.ids);
  assert.equal(ids.length, new Set(ids).size, 'an id was claimed twice');
  assert.equal(ids.length, 154);
  assert.equal(l0.coverage.coverage, 1);
});

test('L0 never navigates into an empty cluster', () => {
  const l0 = layoutOverview(scene, { anchorOrder: anchorIds });
  const empty = new Set(scene.clusters.filter((c) => !c.navigationEligible).map((c) => c.id));
  const drawnClusters = l0.elements.filter((e) => e.kind === 'cluster');
  assert.ok(drawnClusters.length > 0);
  for (const e of drawnClusters) {
    assert.ok(e.ids.length > 0);
    for (const id of e.ids) {
      const person = scene.people.find((p) => p.id === id);
      assert.ok(person, `cluster glyph contains an unknown id ${id}`);
      assert.ok(!person.clusterIds.every((c) => empty.has(c)), `glyph mixes only empty clusters`);
    }
  }
});

test('L0 elements never overlap', () => {
  const l0 = layoutOverview(scene, { anchorOrder: anchorIds });
  const boxes = l0.elements.map((e) => e.box);
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      const overlap = a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
      assert.ok(!overlap, `elements ${i} and ${j} overlap`);
    }
  }
});

test('a cluster glyph states how many people its door opens', () => {
  const l0 = layoutOverview(scene, { anchorOrder: anchorIds });
  for (const e of l0.elements.filter((x) => x.kind === 'cluster')) {
    assert.equal(e.navigationCount, scene.clusters.find((c) => c.titleRu === e.label || e.label.startsWith(c.titleRu.slice(0, 8)))?.certifiedCount ?? e.navigationCount);
    assert.ok(e.navigationCount >= e.shownCount, `${e.label}: navigates to ${e.navigationCount} but shows ${e.shownCount}`);
  }
});

test('parentless spouses do not impersonate generation 0', () => {
  const adam = scene.people.find((p) => p.key === 'Adam@Gen.2.19');
  const eve = scene.people.find((p) => p.key === 'Eve@Gen.3.20');
  assert.equal(adam.rank, 0);
  assert.equal(eve.rank, 0, 'Eve has no admitted parents, so her longest-path rank is 0');
  assert.equal(eve.displayRank, adam.displayRank, 'but she must be displayed beside Adam, not above him');
  // rank must not be mutated by the display fix, or the 75-row proof would move
  assert.equal(scene.stats.rowCount, 75);
});

test('L1 keeps the spine order and compacts 75 rows down', () => {
  const cluster = scene.clusters.find((c) => c.id === 'abraham-descendants');
  const l1 = layoutGroup(scene, { focus: cluster.memberIds, spine: spineIds });
  assert.ok(l1.path.length > 10);
  const ranks = l1.path.map((id) => scene.people.find((p) => p.id === id).rank);
  assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b));
});

test('visibility is monotone in zoom over a fixed world window', () => {
  const cols = rankColumns(scene);
  const view = { x: -400, y: -400, width: 1400, height: 1100 };
  const zooms = [0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.7, 1, 1.5, 2, 3];
  const curve = cameraCurve(scene, cols.positions, zooms, view, { anchorIds, spineIds });
  assert.equal(curve.monotone, true, curve.violation ? `fell at ${curve.violation.at}` : '');
});

test('each level gate reveals at least as much as the one below', () => {
  const cols = rankColumns(scene);
  const view = { x: -400, y: -400, width: 1400, height: 1100 };
  const counts = [0.29, 0.69, 0.71].map((z) => visibleAt(scene, cols.positions, z, view, { anchorIds, spineIds }).length);
  assert.ok(counts[0] <= counts[1], `L0 ${counts[0]} > L1 ${counts[1]}`);
  assert.ok(counts[1] <= counts[2], `L1 ${counts[1]} > L2 ${counts[2]}`);
});

test('five broken inputs produce five named errors', () => {
  const cases = [
    ['E_PERSON_DUPLICATE', () => buildScene({ persons: [{ id: 'a', ru: 'А' }, { id: 'a', ru: 'Б' }] })],
    ['E_RELATION_TO', () => buildScene({ persons: [{ id: 'a', ru: 'А' }], relations: [{ kind: 'parent', from: 'a', to: 'ghost' }] })],
    ['E_PARENT_CYCLE', () => buildScene({
      persons: [{ id: 'a', ru: 'А' }, { id: 'b', ru: 'Б' }],
      relations: [{ kind: 'parent', from: 'a', to: 'b' }, { kind: 'parent', from: 'b', to: 'a' }],
    })],
    ['E_PERSON_NAME', () => buildScene({ persons: [{ id: 'a', ru: ' ' }] })],
    ['E_V1_AMBIGUOUS', () => buildScene({ persons: [{ id: 'a', ru: 'А', v1Id: 'x' }, { id: 'b', ru: 'Б', v1Id: 'x' }] })],
  ];
  for (const [code, fn] of cases) {
    assert.throws(fn, (err) => err instanceof SceneInvariantError && err.code === code, `expected ${code}`);
  }
});

test('layout is deterministic and time-free', () => {
  const a = layoutOverview(makeScene(), { anchorOrder: anchorIds });
  const b = layoutOverview(makeScene(), { anchorOrder: anchorIds });
  assert.deepEqual(a.elements.map((e) => e.box), b.elements.map((e) => e.box));
  const src = fs.readFileSync(new URL('./scene-layout.mjs', import.meta.url), 'utf8');
  assert.ok(!/Date\.now|Math\.random|performance\.now/.test(src));
});

test('SVG output is well formed and contains every element', () => {
  const l0 = layoutOverview(scene, { anchorOrder: anchorIds });
  const svg = layoutToSvg(l0, { title: 'test' });
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.trimEnd().endsWith('</svg>'));
  assert.equal((svg.match(/<rect x=/g) ?? []).length, l0.elements.length);
});

test('edges are pair-shaped and never degenerate', () => {
  const cols = rankColumns(scene);
  const { edges, mergedSpouseRows } = layoutEdges(scene, cols.positions);
  assert.equal(edges.length, 181);
  assert.equal(mergedSpouseRows, 0, 'at the pinned source every spouse relation is already a single row');
  for (const e of edges) {
    assert.ok(Number.isFinite(e.length) && e.length > 0, `${e.id} has length ${e.length}`);
    assert.ok(e.path.d.startsWith('M ') && e.path.d.includes(' Q '), `${e.id} is not a curve`);
    assert.notEqual(e.from, e.to);
  }
});

test('reciprocal spouse rows collapse to one edge', () => {
  const sceneMini = buildScene({
    persons: [{ id: 'a', ru: 'А' }, { id: 'b', ru: 'Б' }],
    relations: [
      { kind: 'spouse', from: 'a', to: 'b' },
      { kind: 'spouse', from: 'b', to: 'a' },
    ],
  });
  const { edges, mergedSpouseRows } = layoutEdges(sceneMini, { a: { x: 0, y: 0 }, b: { x: 100, y: 0 } });
  assert.equal(edges.length, 1);
  assert.equal(mergedSpouseRows, 1);
});

test('legal parentage is never drawn as ordinary parentage', () => {
  const cols = rankColumns(scene);
  const { edges } = layoutEdges(scene, cols.positions);
  const legal = edges.filter((e) => e.kind === 'legal-parent');
  assert.equal(legal.length, 1);
  assert.equal(legal[0].to, 'jesus--isa-7-14');
  // Jesus does have exactly one ordinary parent edge — from Mary, explicit field.
  // What he must NOT have is a father that arrived by re-reading the legal row.
  const parents = edges.filter((e) => e.kind === 'parent' && e.to === 'jesus--isa-7-14');
  assert.equal(parents.length, 1);
  assert.equal(parents[0].role, 'mother');
  assert.equal(edges.filter((e) => e.kind === 'parent' && e.to === 'jesus--isa-7-14' && e.role === 'father').length, 0,
    'Jesus must not gain a biological father from the legal row');
});

test('children-index mothers are evidence-only until confirmed', () => {
  const cols = rankColumns(scene);
  const plain = layoutEdges(scene, cols.positions);
  assert.equal(plain.evidenceOnly, 12);
  const confirmed = layoutEdges(scene, cols.positions, {
    confirmedRelationKeys: scene.relations
      .filter((r) => r.role === 'mother')
      .map((r) => `${r.kind}:${r.from}->${r.to}:${r.role ?? ''}`),
  });
  assert.equal(confirmed.evidenceOnly, 0, 'explicit confirmation must clear the evidence-only flag');
});

test('edges refuse to draw to a person with no position', () => {
  const cols = rankColumns(scene);
  const broken = { ...cols.positions };
  delete broken[scene.people[0].id];
  assert.throws(() => layoutEdges(scene, broken), SceneInvariantError);
});

test('mobile column pans: tap target, cadence and reported gaps', () => {
  const matthew = scene.clusters.find((c) => c.id === 'matthew-1');
  const mc = mobileColumn(scene, { memberIds: matthew.memberIds, viewport: { width: 390, height: 844 } });
  assert.equal(mc.cards.length, 42);
  assert.ok(mc.card.tapTarget >= 44, `tap target ${mc.card.tapTarget} under the 44 px minimum`);
  assert.equal(mc.perScreen * mc.stride <= 844 - 104 - 54, true);
  assert.equal(mc.screens, Math.ceil(42 / mc.perScreen));
  assert.ok(mc.gaps.count > 0, 'the Matthew lineage skips generations; the column must report it');
  assert.equal(mc.world.height, 104 + 42 * mc.stride + 54);
});

test('mobile column refuses a wide viewport', () => {
  assert.throws(() => mobileColumn(scene, { viewport: { width: 1600, height: 1000 } }), SceneInvariantError);
});

test('display frame puts parentless spouses on their partner row without moving rank', () => {
  const trueFrame = rankColumns(scene);
  const disp = displayPositions(scene);
  const bathsheba = scene.people.find((p) => p.key === 'Bathsheba@2Sa.11.3');
  const david = scene.people.find((p) => p.key === 'David@Rut.4.17');
  assert.notEqual(trueFrame.positions[bathsheba.id].y, trueFrame.positions[david.id].y,
    'in the true-rank frame she is at generation 0, 32 rows above him');
  assert.equal(disp.positions[bathsheba.id].y, disp.positions[david.id].y);
  assert.equal(scene.stats.rowCount, 75, 'rank must remain untouched');
});

test('row spans separate data distance from drawing distance', () => {
  const disp = displayPositions(scene);
  const spans = rowSpans(scene, disp.positions, { minRows: 1.5 });
  assert.equal(spans.rows, 16);
  const top = spans.spans[0];
  assert.ok(top.rowsApart > 20, `the longest span should be Tamar->Perez, got ${top.rowsApart} rows`);
  // Every surviving long span is a mother drawn beside her husband, one legal row,
  // or one spouse pair. There must be no long *father* edge to blame on geometry.
  assert.equal(spans.counts['parent/father'] ?? 0, 0);
  assert.equal(spans.counts['parent/mother'], 14);
});
