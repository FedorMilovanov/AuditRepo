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

test('fixture is pinned to the Product snapshot reviewed for this contribution', () => {
  assert.equal(fixture.productSnapshot, '43fc2d9af2229fcc2e4fcf87094b7977142d3179');
  assert.equal(fixture.provenance.engineGitBlob, '213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19');
  assert.equal(fixture.provenance.avraamRouteGitBlob, '87c94acfbb75a525dd1d5e9c805978df08dfb4c8');
  assert.equal(fixture.provenance.ishodRouteGitBlob, 'd0b54d28b5ccd36e6db2c3db3ba399ed17d70b03');
});
