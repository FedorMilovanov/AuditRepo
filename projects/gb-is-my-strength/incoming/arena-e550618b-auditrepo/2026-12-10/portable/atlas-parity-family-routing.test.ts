import {
  buildFamilyRoutingGraph,
  compareProjectionParity,
  renderFamilyRoutingSvg,
  resolveDeclaredRelation,
  type ProjectionFeature,
} from './atlas-parity-family-routing.ts';

let assertionCount = 0;

function assert(condition: unknown, message: string): asserts condition {
  assertionCount += 1;
  if (!condition) throw new Error(message);
}

function equal(actual: unknown, expected: unknown, label: string): void {
  assertionCount += 1;
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${label}: expected ${e}, received ${a}`);
}

const viewBox = { x: 0, y: 0, width: 1000, height: 500 };
const feature = (overrides: Partial<ProjectionFeature> = {}): ProjectionFeature => ({
  id: 'route:iberia',
  projection: 'interactive',
  coordinateFamily: 'authored-stage-v1',
  viewBox,
  kind: 'polyline',
  source: 'authored-stage',
  points: [{ x: 100, y: 100 }, { x: 500, y: 250 }],
  ...overrides,
});

const matching = compareProjectionParity(
  [feature()],
  [feature({ projection: 'print', source: 'authored-stage' })],
  0.001,
);
equal(matching.summary.match, 1, 'matching feature');
equal(matching.rows[0].maxNormalizedError, 0, 'matching error');

const sourceDiff = compareProjectionParity(
  [feature()],
  [feature({ projection: 'print', source: 'route-via-sheet' })],
  0.001,
);
equal(sourceDiff.rows[0].status, 'source-diff', 'source provenance difference');

const independentlyNormalized = compareProjectionParity(
  [feature()],
  [feature({
    projection: 'print',
    viewBox: { x: 100, y: 50, width: 500, height: 250 },
    points: [{ x: 150, y: 100 }, { x: 350, y: 175 }],
  })],
  0.001,
);
equal(independentlyNormalized.rows[0].status, 'match', 'independent viewBox normalization');

const relationAuthority = [
  { id: 'r-joseph-jesus', kind: 'legal-parent' as const, from: 'joseph_nt', to: 'jesus' },
];
const legalMatch = resolveDeclaredRelation(relationAuthority, {
  from: 'joseph_nt',
  to: 'jesus',
  kind: 'legal-parent',
});
equal(legalMatch.status, 'match', 'legal relation kind match');
equal(legalMatch.relationId, 'r-joseph-jesus', 'legal relation identity');
const widenedBiological = resolveDeclaredRelation(relationAuthority, {
  from: 'joseph_nt',
  to: 'jesus',
  kind: 'parent',
});
equal(widenedBiological.status, 'wrong-kind', 'biological widening is rejected');
equal(widenedBiological.actualKinds, ['legal-parent'], 'wrong-kind receipt');
const ambiguous = resolveDeclaredRelation([
  { id: 'r-parent-1', kind: 'parent' as const, from: 'a', to: 'c' },
  { id: 'r-parent-2', kind: 'parent' as const, from: 'a', to: 'c' },
], { from: 'a', to: 'c', kind: 'parent' });
equal(ambiguous.status, 'ambiguous', 'duplicate exact relation is not silently selected');
equal(ambiguous.candidateIds, ['r-parent-1', 'r-parent-2'], 'ambiguous relation receipt');
const missing = resolveDeclaredRelation(relationAuthority, {
  from: 'missing',
  to: 'jesus',
  kind: 'legal-parent',
});
equal(missing.status, 'missing', 'missing relation is explicit');

const drift = compareProjectionParity(
  [feature()],
  [feature({ projection: 'print', points: [{ x: 100, y: 100 }, { x: 700, y: 250 }] })],
  0.001,
);
equal(drift.rows[0].status, 'geometry-drift', 'normalized geometry drift');

const familyMismatch = compareProjectionParity(
  [feature()],
  [feature({ projection: 'print', coordinateFamily: 'geographic-wgs84' })],
);
equal(familyMismatch.rows[0].status, 'coordinate-family-mismatch', 'coordinate family mismatch');

const absent = compareProjectionParity([feature()], [feature({ id: 'route:levant' })]);
equal(absent.summary['missing-print'], 1, 'missing print feature');
equal(absent.summary['missing-interactive'], 1, 'missing interactive feature');

const graph = buildFamilyRoutingGraph(
  [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }],
  [
    { id: 'r-b-c', kind: 'parent', from: 'b', to: 'c' },
    { id: 'r-a-c', kind: 'parent', from: 'a', to: 'c' },
    { id: 'r-b-d', kind: 'parent', from: 'b', to: 'd' },
    { id: 'r-spouse', kind: 'spouse', from: 'a', to: 'b' },
    { id: 'r-legal', kind: 'legal-parent', from: 'd', to: 'c' },
  ],
);
equal(graph.units, [
  {
    id: 'family:a+b',
    kind: 'family-unit',
    role: 'routing-only',
    parentIds: ['a', 'b'],
    childIds: ['c'],
    sourceRelationIds: ['r-a-c', 'r-b-c'],
  },
  {
    id: 'family:b',
    kind: 'family-unit',
    role: 'routing-only',
    parentIds: ['b'],
    childIds: ['d'],
    sourceRelationIds: ['r-b-d'],
  },
], 'exact parent-set routing');
equal(graph.nonTopologicalRelations, [
  { relationId: 'r-legal', kind: 'legal-parent', reason: 'not-parent-routing-edge' },
  { relationId: 'r-spouse', kind: 'spouse', reason: 'not-parent-routing-edge' },
], 'non-topological relation evidence');

const svg = renderFamilyRoutingSvg(graph, {
  a: { x: 0, y: 0, width: 10, height: 10 },
  b: { x: 20, y: 0, width: 10, height: 10 },
  c: { x: 0, y: 100, width: 10, height: 10 },
  d: { x: 20, y: 100, width: 10, height: 10 },
  'family:a+b': { x: 0, y: 50, width: 10, height: 10 },
  'family:b': { x: 20, y: 50, width: 10, height: 10 },
}, { x: 0, y: 0, width: 100, height: 150 });
assert(svg.includes('data-routing-only="true"'), 'SVG should mark family units as routing-only');
assert(svg.includes('data-relation-source="r-a-c,r-b-c"'), 'SVG should retain source relation receipts');
assert(!svg.includes('r-legal'), 'non-parent relations must not become rendered edges');

console.log(`atlas-parity-family-routing.test.ts: ${assertionCount} assertions passed`);
