import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { compareLabelPriority, labelRank, orderLabelCandidates } from './label-priority.mjs';

const fixture = JSON.parse(await readFile(new URL('./fixtures/avraam-ishod-label-priority.json', import.meta.url), 'utf8'));

const candidate = (id, options = {}) => ({ id, area: 100, ...options });

test('rank hierarchy mirrors the existing MapEngine tiers', () => {
  assert.equal(labelRank({ kind: 'place', role: 'focus' }), 0);
  assert.equal(labelRank({ kind: 'place', role: 'overview' }), 2);
  assert.equal(labelRank({ kind: 'place', role: 'context' }), 1);
  assert.equal(labelRank({ kind: 'place', role: 'candidate' }), 2);
  assert.equal(labelRank({ kind: 'waypoint' }), 3);
  assert.equal(labelRank({ kind: 'annotation' }), 4);
  assert.throws(() => labelRank({ kind: 'corridor' }), /Unknown label kind/);
});

test('active dossier wins before story role, then measured area breaks same-tier ties', () => {
  const ordered = orderLabelCandidates([
    candidate('large-context', { role: 'context', area: 900 }),
    candidate('small-focus', { role: 'focus', area: 20 }),
    candidate('active-candidate', { role: 'candidate', active: true, area: 1 }),
    candidate('large-candidate', { role: 'candidate', area: 900 }),
    candidate('small-candidate', { role: 'candidate', area: 10 }),
  ]);
  assert.deepEqual(ordered.map(({ id }) => id), [
    'active-candidate', 'small-focus', 'large-context', 'large-candidate', 'small-candidate',
  ]);
  assert.equal(compareLabelPriority(candidate('left'), candidate('right')), 0);
  assert.deepEqual(orderLabelCandidates([
    candidate('authored-first', { role: 'context', area: 25 }),
    candidate('authored-second', { role: 'context', area: 25 }),
  ]).map(({ id }) => id), ['authored-first', 'authored-second']);
});

test('comparator accepts the existing MapEngine item shape without an adapter', () => {
  const ordered = orderLabelCandidates([
    { id: 'annotation', isActive: 1, rank: 4, area: 900 },
    { id: 'place-context', isActive: 1, rank: 1, area: 20 },
    { id: 'open-dossier', isActive: 0, rank: 2, area: 1 },
    { id: 'focus', isActive: 1, rank: 0, area: 10 },
  ]);
  assert.deepEqual(ordered.map(({ id }) => id), ['open-dossier', 'focus', 'place-context', 'annotation']);
});

test('Avraam fixture preserves focus/context/candidate ordering and authored offsets', () => {
  const avraam = fixture.cases.filter((item) => item.route === 'avraam' && item.story === 'akeda');
  const byId = Object.fromEntries(avraam.map((item) => [item.id + (item.active ? ':active' : ''), item]));
  assert.deepEqual(orderLabelCandidates([
    { ...byId.lahairoi, area: 240 },
    { ...byId.kadesh, area: 160 },
    { ...byId.salem, area: 90 },
    { ...byId['beersheba:active'], area: 70 },
  ]).map(({ id }) => id), ['beersheba', 'salem', 'kadesh', 'lahairoi']);
  assert.deepEqual(byId.salem.labelAnchor, 'w');
  assert.deepEqual(byId.salem.leader, { dx: 0, dy: -4 });
  assert.equal(byId.kadesh.position.x, 542);
});

test('Ishod corridor captions remain lowest-tier annotations, never place points', () => {
  const ishod = fixture.cases.filter((item) => item.route === 'ishod');
  const pihahiroth = ishod.find((item) => item.id === 'pihahiroth');
  const corridors = ishod.filter((item) => item.geometryType === 'SCHEMATIC_UNCERTAINTY_CORRIDOR');
  assert.equal(pihahiroth.locationStatus, 'UNRESOLVED');
  assert.equal(pihahiroth.renderSinglePoint, false);
  assert.equal(corridors.length, 3);
  assert.ok(corridors.every((item) => item.kind === 'annotation'));
  assert.ok(corridors.every((item) => labelRank(item) === 4));
  const ordered = orderLabelCandidates([
    ...corridors.map((item) => ({ ...item, area: 400 })),
    { kind: 'place', role: 'overview', area: 60, id: 'rephidim' },
  ]);
  assert.equal(ordered[0].id, 'rephidim');
  assert.deepEqual(ordered.slice(1).map(({ id }) => id), corridors.map(({ id }) => id));
});

test('current W13 route facts retain authored story-role inputs, anchors and order', () => {
  const facts = fixture.w13RouteFacts;
  const roleInputs = fixture.w13AkedaRoleInputs;
  assert.equal(roleInputs.productMain, fixture.sourceReadbackAtW13);
  assert.equal(roleInputs.routeGitBlob, fixture.w13MergedRelease.routeGitBlob);
  assert.deepEqual(roleInputs.focusPlaceIds, facts.filter(({ storyRole }) => storyRole === 'focus').map(({ id }) => id).sort());
  assert.deepEqual(roleInputs.contextPlaceIds, facts.filter(({ storyRole }) => storyRole === 'context').map(({ id }) => id));
  assert.deepEqual(roleInputs.candidatePlaceIds, facts.filter(({ storyRole }) => storyRole === 'candidate').map(({ id }) => id));
  assert.equal(facts.length, 4);
  const byId = Object.fromEntries(facts.map((item) => [item.id, item]));
  assert.deepEqual(orderLabelCandidates([
    { ...byId.lahairoi, area: 900 },
    { ...byId.kadesh, area: 700 },
    { ...byId.beersheba, area: 500 },
    { ...byId.salem, active: true, area: 10 },
  ]).map(({ id }) => id), ['salem', 'beersheba', 'kadesh', 'lahairoi']);
  assert.deepEqual(byId.salem.labelAnchor, 'e');
  assert.deepEqual(byId.beersheba.labelAnchor, 'w');
  assert.deepEqual(byId.kadesh.position, { x: 613.1400782608694, y: 1039.3347294414768 });
  assert.equal(byId.lahairoi.locationStatus, 'approximate; exact locality unknown');
});

test('current W13 Akeda browser witness preserves roles and authored anchors', () => {
  const witness = fixture.w13AkedaBrowserWitness;
  assert.equal(witness.productMain, fixture.sourceReadbackAtW13);
  assert.equal(witness.routeGitBlob, fixture.w13MergedRelease.routeGitBlob);
  assert.equal(witness.harnessGitBlob, fixture.sourceProvenanceAtW13Readback.avraamBrowserHarnessGitBlob);
  assert.equal(witness.verificationFailures, 0);
  assert.equal(witness.offscreenLabels, 0);
  assert.equal(witness.labelOverlapPairs, 2);
  assert.deepEqual(witness.markers.map((item) => labelRank(item)), witness.markers.map((item) => item.helperTier));
  assert.deepEqual(orderLabelCandidates(witness.markers.map((item) => ({ ...item, area: 100 }))).map(({ id }) => id), [
    'salem', 'beersheba', 'kadesh', 'lahairoi',
  ]);
  assert.deepEqual(witness.markers.map(({ labelAnchor }) => labelAnchor), ['e', 'w', 'e', 'w']);
  assert.ok(witness.markers[0].labelOpacity > witness.markers[2].labelOpacity);
});

test('current Ishod browser witness preserves unresolved corridor-only semantics', () => {
  const witness = fixture.ishodBrowserWitness;
  assert.equal(witness.productMain, fixture.sourceReadbackAtW13);
  assert.equal(witness.routeGitBlob, fixture.sourceProvenanceAtW13Readback.ishodRouteGitBlob);
  assert.equal(witness.authorityGitBlob, fixture.sourceProvenanceAtW13Readback.ishodAuthorityGitBlob);
  assert.equal(witness.harnessGitBlob, fixture.sourceProvenanceAtW13Readback.ishodBrowserHarnessGitBlob);
  assert.equal(witness.contractChecksPassed, 13);
  assert.equal(witness.mapState, 'ready');
  assert.equal(witness.exactCoordinateStatus, 'UNRESOLVED');
  assert.equal(witness.renderSinglePoint, false);
  assert.equal(witness.authoritativePoints, 0);
  assert.equal(witness.corridors, 3);
  assert.equal(witness.svgTextOverlapPairsAtLeast8CssPx2, 0);
  assert.deepEqual(witness.visuallyObservedCorridorCaptions, ['Баллах', 'Тимсах / Горькие']);
});

test('API-reported source snapshot is separated from historical browser captures', () => {
  const refresh = fixture.apiReportedMainSnapshot;
  assert.equal(refresh.productMain, '1a9b1ecc492639e521ecacff04434e5443861110');
  assert.equal(refresh.reportedCommitDate, '2026-12-23T23:52:50Z');
  assert.match(refresh.chronologyNote, /postdates the Arena session date 2026-12-10/);
  assert.deepEqual(refresh.sourceBlobs, {
    'karty/_engine/map-engine.js': '328ff380d622e9617250365fa817911069a5b6cc',
    'karty/avraam/route.json': '5f1abddb90f5781188eb0bfd6d30ac260f50fc23',
    'karty/ishod/route.json': '003dc13674dfa472fae707bad2a065f07f221f66',
    'karty/ishod/pihahiroth-authority.json': '23d659fb0769cbd0bf97da77af697536e36ad3ab',
    'scripts/avraam-reference-baseline.mjs': '203299f8f5c31d75e2b074bf4f53fe3e4978c1e0',
    'scripts/ishod-basemap-browser-test.mjs': '1ed892996df7612b9d4ba2752f8427843e3893bf',
  });
  assert.equal(fixture.sourceReadbackAtW13, 'e86fac109c7d6888d60c0e4c47925e387daf42ca');
  assert.equal(fixture.w13AkedaBrowserWitness.productMain, fixture.sourceReadbackAtW13);
  assert.equal(fixture.ishodBrowserWitness.productMain, fixture.sourceReadbackAtW13);
});

test('historical fixture and merged W13 release are explicitly distinguished', () => {
  assert.equal(fixture.productSnapshot, '43fc2d9af2229fcc2e4fcf87094b7977142d3179');
  assert.equal(fixture.fixtureStatus, 'historical-43fc2d9-main-baseline-cases; not current rendered captures');
  assert.equal(fixture.sourceReadbackAtW13, 'e86fac109c7d6888d60c0e4c47925e387daf42ca');
  assert.equal(fixture.sourceProvenanceAtW13Readback.engineGitBlob, '328ff380d622e9617250365fa817911069a5b6cc');
  assert.equal(fixture.sourceProvenanceAtW13Readback.avraamRouteGitBlob, '5f1abddb90f5781188eb0bfd6d30ac260f50fc23');
  assert.equal(fixture.sourceProvenanceAtW13Readback.ishodRouteGitBlob, '003dc13674dfa472fae707bad2a065f07f221f66');
  assert.equal(fixture.sourceProvenanceAtW13Readback.ishodAuthorityGitBlob, '23d659fb0769cbd0bf97da77af697536e36ad3ab');
  assert.equal(fixture.w13MergedRelease.pullRequest, 2570);
  assert.equal(fixture.w13MergedRelease.productHead, '3af87ddb60026d361c4bca0a11a2fcca09e1b616');
  assert.equal(fixture.w13MergedRelease.mergeCommit, '7de3dfafc06a7b47a8902dd52b565997db2fbcff');
  assert.equal(fixture.w13MergedRelease.productMainAtReadback, 'e86fac109c7d6888d60c0e4c47925e387daf42ca');
  assert.equal(fixture.w13MergedRelease.routeGitBlob, '94ff91e9b73f72c5ff4532588baaa11eafbe4389');
  assert.equal(fixture.w13MergedRelease.engineGitBlob, '09b63f4371d4ea382d364c3bbc928979f6734209');
  assert.equal(fixture.w13MergedRelease.integrityGitBlob, 'ce70eb3e7e9b1fd859819b57340490b90f4dadf0');
  assert.equal(fixture.provenance.engineGitBlob, '213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19');
  assert.equal(fixture.provenance.avraamRouteGitBlob, '87c94acfbb75a525dd1d5e9c805978df08dfb4c8');
  assert.equal(fixture.provenance.ishodRouteGitBlob, 'd0b54d28b5ccd36e6db2c3db3ba399ed17d70b03');
});
