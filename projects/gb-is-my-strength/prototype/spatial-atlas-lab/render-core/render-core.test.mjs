#!/usr/bin/env node
/**
 * Runnable unit & integration tests for `render-core/` against live GB product data.
 * Run: `node --experimental-strip-types render-core/render-core.test.mjs --repo /tmp/gb-product`
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import {
  getSceneThemeTokens,
  normalizePublishableSceneData,
  getClusterFanSlice,
  getIndependentParentalEvidence,
  buildGenealogyScene,
  renderFullSvgDocument,
  placeAtlasLabelsSA,
  verifyLabelNoOverlap,
  filterLabelsForZoomWidth,
  extractSvgPathBounds,
  clampCartoViewBox,
  resizePreservingCenter,
  evaluateStageFocusViewBox,
  computeStageFocusViewBox,
  formatPhysicalDistance,
  computeGenealogyCameraTarget,
  rankSceneNodesByEvidence,
  findRelativeStopIndex,
  beginCameraAnimation,
  stepCameraAnimation,
  retargetCameraAnimationOnResize,
  isWorldPointVisible,
  createInitialPhotoTriggerState,
  advancePhotoTriggerState,
  measureLegacyProfileSquash,
  buildAdaptiveTerrainProfile,
  renderAdaptiveTerrainProfileSvg,
} from './index.ts';

const repoIdx = process.argv.indexOf('--repo');
const PRODUCT_ROOT = repoIdx !== -1 ? process.argv[repoIdx + 1] : '/tmp/gb-product';
if (!fs.existsSync(path.join(PRODUCT_ROOT, 'src/components/genealogy/publishableAdapter.mjs'))) {
  console.error(`GB product checkout not found at ${PRODUCT_ROOT}`);
  process.exit(1);
}

const adapterMod = await import(
  pathToFileURL(path.join(PRODUCT_ROOT, 'src/components/genealogy/publishableAdapter.mjs')).href
);
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(PRODUCT_ROOT, rel), 'utf8'));

const pubPersons = readJson('data/genealogy/v2/publishable/persons.json');
const pubRelations = readJson('data/genealogy/v2/publishable/relations.json');
const textualAssertions = readJson('data/genealogy/v2/publishable/textual-assertions.json');
const gospelSeq = readJson('data/genealogy/v2/publishable/gospel-sequences.json');
const groupsJson = readJson('data/genealogy/v2/groups.json');
const layoutL0 = readJson('data/genealogy/v2/build/layout-l0.json');
const layoutTribes12 = readJson('data/genealogy/v2/build/layout-l1-tribes-12.json');
const etymologyRaw = readJson('data/genealogy/v2/name-etymology.json');
const v2Meta = readJson('data/genealogy/v2/meta.json');

const adaptedPersons = adapterMod.adaptPublishableGenealogy({ persons: pubPersons, relations: pubRelations });
const adaptedRelations = adapterMod.adaptPublishableRelationEvidence({
  persons: pubPersons,
  relations: pubRelations,
  textualAssertions,
});

const mtOcc = (gospelSeq.sequences || []).find((s) => s.id === 'matthew')?.occurrences || [];
const lkOcc = (gospelSeq.sequences || []).find((s) => s.id === 'luke')?.occurrences || [];

const sceneData = normalizePublishableSceneData({
  adaptedPersons,
  adaptedRelations,
  publishablePersons: pubPersons,
  etymologyEntries: etymologyRaw.entries || [],
  groupsClusters: groupsJson.clusters || [],
  layoutL0,
  layoutTribes12,
  matthewOccurrences: mtOcc,
  lukeOccurrences: lkOcc,
  fullPersonsCount: v2Meta.counts?.persons,
  fullEdgesCount: v2Meta.counts?.edges,
});

// 1. MAX ATLAS boundary seam checks (43fc2d9af)
assert.equal(sceneData.publishableToV1Id.size, pubPersons.length, '154/154 unique publishable->v1Id map');
assert.equal(sceneData.v1ToPublishableId.size, pubPersons.length, '154/154 unique v1Id->publishable map');
assert.equal(sceneData.outsideClusterIds.length, 11, '11 outside-cluster persons dynamically discovered');
assert.equal(sceneData.outsideClusterIds.includes('eve'), true);
assert.equal(sceneData.outsideClusterIds.includes('rebekah'), true);

// 2. Finding #1: ALL 75/181 nonempty evidence.refs preserved (not lost via r.refs!)
assert.equal(sceneData.relations.length, 181);
assert.equal(sceneData.stats.referencedRelations, 75, '75/181 relations carry nonempty evidence.refs');
assert.equal(sceneData.stats.reviewedRelations, 75, '75 reviewed relations');
assert.equal(sceneData.stats.pendingRelations, 106, '106 pending relations');

// 3. Finding #2: NO 8-child cap on Jacob (12/12 sons) + parent-aware L2 grandparent paths!
const jacobDual = buildGenealogyScene(
  sceneData,
  { view: 'dualtree', focusPersonId: 'jacob', mode: 'light' },
  getSceneThemeTokens('light'),
);
assert.equal(jacobDual.meta.childTotalCount, 12, 'Jacob has all 12 children');
assert.equal(jacobDual.meta.truncatedCount, 0, '0 children truncated');
const dualChildIds = new Set(
  jacobDual.nodes.filter((n) => n.id.startsWith('l2-ch:')).map((n) => n.personId),
);
for (const expectedSon of ['reuben', 'simeon', 'levi', 'judah', 'dan', 'naphtali', 'gad', 'asher', 'issachar', 'zebulun', 'joseph', 'benjamin']) {
  assert.equal(dualChildIds.has(expectedSon), true, `Missing Jacob child in L2 Dual-Tree: ${expectedSon}`);
}
const gpEdges = jacobDual.edges.filter((e) => e.kind === 'grandparent-link');
assert.ok(gpEdges.length >= 2, 'Jacob has grandparent links (Abraham -> Isaac -> Jacob, Bethuel -> Rebekah -> Jacob)');
for (const e of gpEdges) {
  assert.ok(e.parentId, `Grandparent edge ${e.id} must retain parentId`);
  assert.ok(e.toId === `l2-p:${e.parentId}`, `Grandparent edge ${e.id} must terminate at its parent node`);
}

// 4. Finding #3: Progressive cluster fan reveal without false completeness (Abraham 102)
const abrSliceDefault = getClusterFanSlice(sceneData, 'abraham-descendants', 10);
assert.equal(abrSliceDefault.totalAdmitted, 102);
assert.equal(abrSliceDefault.shownIds.length, 10);
assert.equal(abrSliceDefault.hasMore, true);
assert.equal(abrSliceDefault.remainingCount, 92);
const abrSliceFull = getClusterFanSlice(sceneData, 'abraham-descendants', 999);
assert.equal(abrSliceFull.shownIds.length, 102);
assert.equal(abrSliceFull.hasMore, false);

// 5. Finding #4: Father relation status independent of maternal admission on Jacob's 12 sons (1 reviewed, 11 pending vs 8 admitted mothers)
let fatherRev = 0;
let fatherPend = 0;
let motherAdm = 0;
for (const son of layoutTribes12.sons) {
  const v1 = sceneData.publishableToV1Id.get(son.id);
  assert.ok(v1, `Son ${son.id} resolves via boundary map`);
  const ev = getIndependentParentalEvidence(sceneData, v1);
  if (ev.fatherStatus === 'editorially-reviewed') fatherRev++;
  else fatherPend++;
  if (ev.motherAdmitted) motherAdm++;
}
assert.equal(fatherRev, 1, 'Exactly 1 father relation reviewed among Jacob sons (Levi)');
assert.equal(fatherPend, 11, 'Exactly 11 father relations pending among Jacob sons');
assert.equal(motherAdm, 8, '8 mothers admitted independently (Leah + Rachel)');

// 6. Pure deterministic SVG output in light & dark modes across all 5 views + REF09 Rachel guard + L0 legal-parent final segment
const l0Check = buildGenealogyScene(sceneData, { view: 'l0', mode: 'light' }, getSceneThemeTokens('light'));
const l0LegalSeg = l0Check.edges.find((e) => e.kind === 'legal-parent');
assert.ok(l0LegalSeg && l0LegalSeg.dashed && l0LegalSeg.role === 'legal', 'L0 final Solomon->Jesus segment must carry explicit legal-parent distinction');
assert.equal(l0Check.edges.filter((e) => e.id.startsWith('fan-stub:')).length, 0, 'Collapsed L0 must emit 0 decorative count-only fan stubs');
assert.equal(l0Check.decorations.filter((d) => d.markup.includes('<circle')).length, 0, 'Collapsed L0 must emit 0 decorative dot previews');

const l0Expanded = buildGenealogyScene(
  sceneData,
  { view: 'l0', expandedFans: new Set(['abraham-descendants']), mode: 'light' },
  getSceneThemeTokens('light'),
);
const expandedPills = l0Expanded.nodes.filter((n) => n.id.startsWith('fan-pill:abraham-descendants:'));
assert.equal(expandedPills.length, 10, 'Expanded fan slice starts with 10 real personId-backed pills');
assert.ok(expandedPills.every((n) => n.kind === 'fan-pill' && n.personId && n.action === 'select-person'), 'Every fan pill carries personId + select-person');
assert.ok(l0Expanded.nodes.some((n) => n.action === 'fan-more'), 'Expanded fan renders truthful +N remaining toggle');

const familyCheck = buildGenealogyScene(sceneData, { view: 'family', mode: 'light' }, getSceneThemeTokens('light'));
const motherGroupTitles = familyCheck.nodes.filter((n) => n.kind === 'group-box').map((n) => n.title);
assert.equal(motherGroupTitles.includes('Лия') && motherGroupTitles.includes('Рахиль'), true, 'REF09 maternal boxes must resolve Leah & Rachel (never fallback to Adam)');

for (const mode of ['light', 'dark']) {
  const tokens = getSceneThemeTokens(mode);
  for (const view of ['l0', 'tribes', 'family', 'gospels', 'dualtree']) {
    const sc = buildGenealogyScene(
      sceneData,
      { view, focusPersonId: view === 'dualtree' ? 'jacob' : 'david', expandedFans: new Set(['abraham-descendants']), mode },
      tokens,
    );
    const svg = renderFullSvgDocument(sc, tokens);
    assert.ok(svg.startsWith('<svg ') && svg.includes('</svg>'), `Valid SVG output for ${view}/${mode}`);
    assert.equal(sc.meta.truncatedCount, 0, `Zero truncation in ${view}/${mode}`);
  }
}

console.log('RENDER_CORE_TESTS: ALL PASS', {
  publishablePersons: sceneData.stats.publishablePersons,
  referencedRelations: sceneData.stats.referencedRelations,
  outsideClusters: sceneData.stats.outsideClusterCount,
  jacobChildrenInL2: jacobDual.meta.childTotalCount,
  jacobFatherReviewedVsPending: `${fatherRev}/${fatherPend}`,
});

// 7. Genealogy Camera & Semantic Evidence/Rank Helpers (TACTILE G09 toolkit)
const fanCam = computeGenealogyCameraTarget(l0Expanded, {
  kind: 'cluster-fan',
  clusterId: 'abraham-descendants',
  preserveSpineContext: true,
});
assert.equal(fanCam.preservesSpine, true, 'Cluster fan framing must keep central Messianic spine visible');
assert.ok(fanCam.framedNodeIds.length >= 11, 'Cluster fan camera frames cluster + expanded fan members');
assert.ok(fanCam.viewBox[0] <= 0 && fanCam.viewBox[0] + fanCam.viewBox[2] >= 0, 'Spine x=0 remains in viewport');

const rankedL0 = rankSceneNodesByEvidence(l0Check);
assert.equal(rankedL0[0].tier, 'primary-anchor', 'Top ranked node is primary anchor (hero)');
assert.ok(rankedL0[0].rankScore >= rankedL0[rankedL0.length - 1].rankScore, 'Descending rank order');

// W23 Genealogy Camera & Fail-Closed Evidence Ranking controls
const synthGeneScene = {
  view: 'l0',
  mode: 'light',
  viewBox: [-1000, 0, 2000, 1000],
  nodes: [
    { id: 'tall', kind: 'person', x: 200, y: 100, w: 100, h: 800, action: 'select-person', evidenceStatus: 'editorially-reviewed' },
    { id: 'rev', kind: 'person', x: 200, y: 200, w: 100, h: 80, action: 'select-person', evidenceStatus: 'editorially-reviewed' },
    { id: 'pend', kind: 'person', x: 200, y: 200, w: 100, h: 80, action: 'select-person', evidenceStatus: 'relation-level-review-pending' },
    { id: 'unadm', kind: 'person', x: 200, y: 200, w: 100, h: 80, action: 'select-person', evidenceStatus: 'unadmitted' },
    { id: 'mix', kind: 'person', x: 200, y: 200, w: 100, h: 80, action: 'select-person', evidenceStatus: 'mixed' },
    { id: 'undef', kind: 'person', x: 200, y: 200, w: 100, h: 80, action: 'select-person' },
    { id: 'future', kind: 'person', x: 200, y: 200, w: 100, h: 80, action: 'select-person', evidenceStatus: 'future-state' },
    { id: 'dis', kind: 'person', x: 200, y: 200, w: 100, h: 80, action: 'select-person', disabled: true, evidenceStatus: 'editorially-reviewed' },
    { id: 'noact', kind: 'person', x: 200, y: 200, w: 100, h: 80, evidenceStatus: 'editorially-reviewed' },
  ],
  edges: [],
  decorations: [],
  meta: { totalPersons: 9, visiblePersons: 9, truncatedCount: 0, markCount: 9 },
};
const tallCam = computeGenealogyCameraTarget(synthGeneScene, { kind: 'focus-node', nodeId: 'tall' });
assert.equal(tallCam.fitsBothAxes, true, 'Tall genealogy node fits vertically inside viewBox');
assert.ok(tallCam.viewBox[1] <= 100 && tallCam.viewBox[1] + tallCam.viewBox[3] >= 900, 'Tall node [100..900] not clipped');
const missCam = computeGenealogyCameraTarget(synthGeneScene, { kind: 'focus-node', nodeId: 'does-not-exist' });
assert.equal(missCam.usedFallback && !missCam.fitsBothAxes, true, 'Missing node uses fallback without claiming verified fit');

const synthRanked = Object.fromEntries(rankSceneNodesByEvidence(synthGeneScene).map((r) => [r.nodeId, r]));
assert.equal(synthRanked.rev.tier, 'reviewed-lineage');
assert.equal(synthRanked.rev.editorialApproved, true);
assert.equal(synthRanked.pend.tier, 'pending-lineage');
assert.equal(synthRanked.unadm.tier, 'draft-context');
for (const nonReviewedId of ['mix', 'undef', 'future']) {
  assert.notEqual(synthRanked[nonReviewedId].tier, 'reviewed-lineage', `${nonReviewedId} must never gain reviewed-lineage`);
  assert.equal(synthRanked[nonReviewedId].editorialApproved, false, `${nonReviewedId} must not be editorialApproved`);
  assert.ok(synthRanked[nonReviewedId].rankScore < synthRanked.pend.rankScore, `${nonReviewedId} must not outrank explicit pending`);
}
assert.equal(synthRanked.dis, undefined, 'Disabled node excluded');

// 8. Transitive legal-parent + L0 keyboard kinship navigation (Wave 6 regression guard)
const synthKinRelations = [
  { from: 'adam', to: 'seth', kind: 'parent' },
  { from: 'seth', to: 'abram', kind: 'parent' },
  { from: 'abram', to: 'isaac', kind: 'parent' },
  { from: 'isaac', to: 'jacob', kind: 'parent' },
  { from: 'jacob', to: 'judah', kind: 'parent' },
  { from: 'jacob', to: 'levi', kind: 'parent' },
  { from: 'judah', to: 'david', kind: 'parent' },
  { from: 'david', to: 'joseph_nt', kind: 'parent' },
  { from: 'joseph_nt', to: 'jesus', kind: 'legal-parent' },
  { from: 'mary', to: 'jesus', kind: 'parent' },
  { from: 'joseph_nt', to: 'mary', kind: 'spouse' },
];
const l0Stops = ['adam', 'abram', 'david', 'jesus'];
assert.equal(findRelativeStopIndex(l0Stops, synthKinRelations, 'adam', 'ArrowDown'), 1, 'L0 adam -> abram across skipped Seth');
assert.equal(findRelativeStopIndex(l0Stops, synthKinRelations, 'jesus', 'ArrowUp'), 2, 'L0 jesus -> david across legal-parent Joseph_NT');
assert.equal(findRelativeStopIndex(['joseph_nt', 'jesus'], synthKinRelations, 'joseph_nt', 'ArrowDown'), 1, 'Direct legal-parent downward navigation works');
assert.equal(findRelativeStopIndex(['judah', 'levi'], synthKinRelations, 'judah', 'ArrowRight'), 1, 'Sibling horizontal navigation works');
assert.equal(findRelativeStopIndex(['joseph_nt', 'mary'], synthKinRelations, 'joseph_nt', 'ArrowRight'), -1, 'Spouse edge never treated as sibling');
assert.equal(synthRanked.noact, undefined, 'Actionless node excluded');

const failClosedSvg = renderFullSvgDocument(synthGeneScene, getSceneThemeTokens('light'));
assert.equal(failClosedSvg.includes('>mixed</text>'), true, 'Mixed status pill renders as mixed (not pending)');
assert.equal(failClosedSvg.includes('>unconfirmed</text>'), true, 'Unknown future-state pill renders as unconfirmed (not pending)');

// 8. Cartography SA PFLP & Coordinate-Space Camera Helpers (MAX ATLAS toolkit)
const { createRequire } = await import('node:module');
const requireCjs = createRequire(import.meta.url);
const atlasLabels = requireCjs(path.join(PRODUCT_ROOT, 'scripts/atlas-labels.js'));
const loadDir = (rel) => fs.readdirSync(path.join(PRODUCT_ROOT, rel))
  .filter((f) => f.endsWith('.json') && f !== '_index.json')
  .sort((a, b) => a.localeCompare(b))
  .map((f) => readJson(`${rel}/${f}`));
const placesAll = loadDir('data/atlas/places');
const routesAll = loadDir('data/atlas/routes');
const greedyPayload = atlasLabels.buildLabelsPayload(placesAll, routesAll).payload;
const saCorridor = placeAtlasLabelsSA(
  placesAll.filter((p) => !atlasLabels.classifyPlaceExclusion(p)),
  routesAll,
  { excludeIds: ['pihahiroth'], greedySeed: greedyPayload.labels },
);
assert.equal(saCorridor.overlaps.length, 0, 'SA PFLP must guarantee 0 screen-space overlaps');
assert.equal(verifyLabelNoOverlap(saCorridor.labels, 0).length, 0);
assert.equal(saCorridor.unresolved.length, 0, 'Real GB catalog has 0 unresolved mandatory labels');
assert.ok(
  saCorridor.labels.length >= greedyPayload.labels.length && saCorridor.labels.length >= 50,
  `SA corridor places >= greedy (${greedyPayload.labels.length}) and >=50 labels (got ${saCorridor.labels.length})`,
);
assert.equal(
  saCorridor.accounting.placedCount + saCorridor.accounting.hiddenCount + saCorridor.accounting.unresolvedCount,
  saCorridor.accounting.activeCount,
  'PFLP active inventory conservation',
);
assert.ok(
  filterLabelsForZoomWidth(saCorridor.labels, 1200).length >= filterLabelsForZoomWidth(saCorridor.labels, 2400).length,
  'Narrower zoom viewBox unlocks at least as many labels as wide overview',
);

// W26 PFLP boundary controls (12 synthetic edge/crash/accounting controls)
const mkPlace = (id, x, y, rank = 3, ru = 'Тест') => ({
  id,
  rank,
  names: { ru },
  placements: x === null ? {} : { levant: { x, y } },
});
const synthA = mkPlace('a', 300, 300, 1);
const synthB = mkPlace('b', 900, 700, 2);
const synthC = mkPlace('c', 1500, 1100, 3);
const w26Three = placeAtlasLabelsSA([synthA, synthB, synthC], [], { iterations: 1200, seed: 42 });
assert.equal(w26Three.labels.length, 3);
assert.equal(w26Three.overlaps.length, 0);
assert.deepEqual(
  filterLabelsForZoomWidth(w26Three.labels, 2600).map((l) => l.id).sort(),
  ['a'],
);
assert.deepEqual(
  filterLabelsForZoomWidth(w26Three.labels, 1950).map((l) => l.id).sort(),
  ['a', 'b'],
);
assert.deepEqual(
  filterLabelsForZoomWidth(w26Three.labels, 820).map((l) => l.id).sort(),
  ['a', 'b', 'c'],
);
const w26Same = placeAtlasLabelsSA([synthA, synthB, synthC], [], { iterations: 1200, seed: 42 });
assert.deepEqual(w26Same, w26Three, 'Identical seed/input produces identical PFLP output');
const w26Perm = placeAtlasLabelsSA([synthC, synthA, synthB], [], { iterations: 1200, seed: 42 });
assert.deepEqual(w26Perm, w26Three, 'Input permutation preserves identical deterministic output');

const w26Empty = placeAtlasLabelsSA([], [], { iterations: 1200, seed: 42 });
assert.deepEqual(w26Empty.labels, []);
assert.equal(w26Empty.stats.activeCount, 0);
const w26Excl = placeAtlasLabelsSA([synthA], [], { excludeIds: ['a'], iterations: 1200, seed: 42 });
assert.equal(w26Excl.stats.activeCount, 0);
assert.deepEqual(w26Excl.accounting.excludedIds, ['a']);
const w26NoPt = placeAtlasLabelsSA([mkPlace('nop', null, null, 1)], [], { iterations: 1200, seed: 42 });
assert.equal(w26NoPt.stats.activeCount, 0);
assert.deepEqual(w26NoPt.accounting.missingPlacementIds, ['nop']);

const longName = 'А'.repeat(300);
for (const rk of [1, 2]) {
  const imp = placeAtlasLabelsSA([mkPlace('long', 300, 300, rk, longName)], [], { iterations: 1200, seed: 42 });
  assert.equal(imp.labels.length, 0);
  assert.deepEqual(imp.hidden, [], `Impossible mandatory rank ${rk} must not silently hide`);
  assert.deepEqual(imp.unresolved, ['long'], `Impossible mandatory rank ${rk} reports unresolved`);
  assert.equal(imp.stats.unresolvedCount, 1);
}
const impR3 = placeAtlasLabelsSA([mkPlace('long', 300, 300, 3, longName)], [], { iterations: 1200, seed: 42 });
assert.equal(impR3.labels.length, 0);
assert.deepEqual(impR3.hidden, ['long'], 'Impossible rank 3 preserves truthful hidden disposition');
assert.deepEqual(impR3.unresolved, []);

assert.throws(
  () => placeAtlasLabelsSA([mkPlace('a', 300, 300, 1), mkPlace('a', 900, 700, 2)], []),
  /duplicate place id/i,
  'Duplicate place IDs must be rejected explicitly',
);

const jerSup = placeAtlasLabelsSA(
  [mkPlace('jerusalem', 600, 600, 1, 'Иерусалим'), mkPlace('near', 610, 610, 2, 'Рядом')],
  [],
  { iterations: 1200, seed: 42 },
);
assert.deepEqual(jerSup.labels.map((l) => l.id), ['jerusalem']);
assert.deepEqual(jerSup.accounting.suppressedClusterIds, ['near'], 'Cluster-suppressed ID exposed in accounting');
assert.equal(jerSup.accounting.inputCount, 2);
assert.equal(jerSup.accounting.activeCount, 1);

const spacesJson = readJson('data/atlas/coordinate-spaces.json').spaces;
const levantSpace = { id: 'levant', ...spacesJson.levant };
const medSpace = { id: 'mediterranean', ...spacesJson.mediterranean };
const aneStudySpace = { id: 'ane-core-study', W0: 1900, H0: 1430, pad: { x: 0, y: 0 }, zoom: { minW: 72, maxW: 2600 }, kmPerUnit: null, scaleStatus: 'uncalibrated' };
const synthSpace = { id: 'synthetic', W0: 1900, H0: 1430, pad: { x: 0, y: 0 }, zoom: { minW: 72, maxW: 2600 }, kmPerUnit: 0.92, scaleStatus: 'approximate' };

const pointInVb = (vb, x, y, eps = 1e-6) =>
  x >= vb[0] - eps && x <= vb[0] + vb[2] + eps && y >= vb[1] - eps && y <= vb[1] + vb[3] + eps;

// W22 fail-closed physical scale regression suite
assert.equal(formatPhysicalDistance(200, levantSpace), '~184 км', 'Levant approximate scale formats km');
assert.equal(formatPhysicalDistance(200, { ...synthSpace, scaleStatus: 'calibrated' }), '184 км', 'Calibrated status formats without tilde');
assert.equal(formatPhysicalDistance(200, medSpace), null, 'Mediterranean uncalibrated returns null (never fake km)');
assert.equal(formatPhysicalDistance(200, aneStudySpace), null, 'W13 ane-core-study uncalibrated returns null');
assert.equal(formatPhysicalDistance(200, { ...synthSpace, scaleStatus: 'draft-unknown' }), null, 'Unknown scaleStatus must fail closed to null');
assert.equal(formatPhysicalDistance(200, { ...synthSpace, scaleStatus: '' }), null, 'Empty scaleStatus must fail closed to null');
assert.equal(formatPhysicalDistance(200, { ...synthSpace, kmPerUnit: 0 }), null, 'Zero kmPerUnit must fail closed to null');
assert.equal(formatPhysicalDistance(200, { ...synthSpace, kmPerUnit: -0.92 }), null, 'Negative kmPerUnit must fail closed to null');
assert.equal(formatPhysicalDistance(200, { ...synthSpace, kmPerUnit: Number.NaN }), null, 'NaN kmPerUnit must fail closed to null');
assert.equal(formatPhysicalDistance(0, synthSpace), null, 'Zero units must fail closed to null');
assert.equal(formatPhysicalDistance(-50, synthSpace), null, 'Negative units must fail closed to null');

// W22 framing & SVG path grammar regression suite
const synthFallback = [0, 0, 1900, 1430];
const horizVb = computeStageFocusViewBox({ paths: [{ d: 'M300 700 L1200 700' }] }, synthFallback, synthSpace, 16 / 9);
assert.equal(pointInVb(horizVb, 300, 700) && pointInVb(horizVb, 1200, 700), true, 'Horizontal segment frames both endpoints at 16:9');

for (const aspect of [16 / 9, 844 / 390, 390 / 844]) {
  const vertVb = computeStageFocusViewBox({ paths: [{ d: 'M950 200 L950 1200' }] }, synthFallback, synthSpace, aspect);
  assert.equal(
    pointInVb(vertVb, 950, 200) && pointInVb(vertVb, 950, 1200),
    true,
    `Vertical segment frames both endpoints at aspect=${aspect.toFixed(4)}`,
  );
}

for (const d of ['M600 500 v700 h100', 'M600 500 V1200 H700']) {
  const vbHV = computeStageFocusViewBox({ paths: [{ d }] }, synthFallback, synthSpace, 16 / 9);
  assert.equal(
    pointInVb(vbHV, 600, 500) && pointInVb(vbHV, 600, 1200) && pointInVb(vbHV, 700, 1200),
    true,
    `H/V command path "${d}" frames all vertices`,
  );
}

const preBoundsEval = evaluateStageFocusViewBox({ bounds: [600, 500, 700, 1200] }, synthFallback, synthSpace, 16 / 9);
assert.equal(preBoundsEval.fitsBothAxes && !preBoundsEval.usedFallback && preBoundsEval.reason === 'ok', true, 'Typed precomputed bounds bypass path parsing');

const tightZoomEval = evaluateStageFocusViewBox(
  { paths: [{ d: 'M950 100 L950 1400' }] },
  synthFallback,
  { ...synthSpace, zoom: { minW: 72, maxW: 1200 } },
  16 / 9,
);
assert.equal(tightZoomEval.fitsBothAxes, false, 'Tight maxW honestly reports when vertical span exceeds zoom bounds');
assert.equal(tightZoomEval.reason, 'clamped-by-zoom-bounds');

const badPathParsed = extractSvgPathBounds('M100 100 X200 200');
assert.equal(badPathParsed.supported, false, 'Unsupported SVG command X must fail closed');
assert.deepEqual(badPathParsed.unsupportedCommands, ['X']);
const badPathEval = evaluateStageFocusViewBox({ paths: [{ d: 'M100 100 X200 200' }] }, synthFallback, synthSpace, 16 / 9);
assert.equal(badPathEval.usedFallback && !badPathEval.fitsBothAxes && badPathEval.reason === 'empty-or-unsupported-geometry', true, 'Unsupported path grammar falls back safely without claiming fit');

// W24 bounded counterexamples: elliptical arcs, mandatory initial moveto, mixed invalid bounds
const arcParsed = extractSvgPathBounds('M900 700 A100 500 0 0 1 1100 700');
assert.equal(arcParsed.supported, true, 'Elliptical arc command A supported');
assert.deepEqual(arcParsed.bounds, [900, 200, 1100, 700], 'Analytic SVG arc bounds capture interior y=200 extremum');
const arcFocus = evaluateStageFocusViewBox({ paths: [{ d: 'M900 700 A100 500 0 0 1 1100 700' }] }, synthFallback, synthSpace, 16 / 9);
assert.equal(arcFocus.fitsBothAxes && !arcFocus.usedFallback && arcFocus.reason === 'ok', true);
assert.equal(pointInVb(arcFocus.viewBox, 1000, 200) && pointInVb(arcFocus.viewBox, 900, 700) && pointInVb(arcFocus.viewBox, 1100, 700), true, 'Arc top extremum (1000,200) stays visible in 16:9 viewBox');

const packedFlagArc = extractSvgPathBounds('M900 700 A100 500 0 011100 700');
assert.equal(packedFlagArc.supported, true);
assert.deepEqual(packedFlagArc.bounds, [900, 200, 1100, 700], 'Packed SVG arc flags parsed per SVG grammar');

const noMovetoParsed = extractSvgPathBounds('L100 100');
assert.equal(noMovetoParsed.supported, false, 'SVG path missing initial M/m must fail closed');
assert.equal(noMovetoParsed.bounds, null);

const mixedInvalidEval = evaluateStageFocusViewBox(
  { paths: [{ d: 'M100 100 L200 200' }, { bounds: [0, 0, Number.NaN, 20] }] },
  synthFallback,
  synthSpace,
  16 / 9,
);
assert.equal(mixedInvalidEval.usedFallback, true, 'Mixed path with NaN bounds must reject and fall back');
assert.equal(mixedInvalidEval.fitsBothAxes, false, 'Fallback with unknown geometry must not report fitsBothAxes=true');
assert.equal(mixedInvalidEval.reason, 'empty-or-unsupported-geometry');

const resized = resizePreservingCenter([450, 300, 1000, 750], levantSpace, 16 / 9);
assert.ok(Math.abs((resized[0] + resized[2] / 2) - 950) < 1e-6, 'Horizontal center retained on 16:9 resize');
const resizedPortrait = resizePreservingCenter([350, 300, 1200, 600], synthSpace, 390 / 844);
assert.ok(Math.abs((resizedPortrait[0] + resizedPortrait[2] / 2) - 950) < 1e-6, 'Horizontal center retained on 390:844 resize');
const clampedZoom = clampCartoViewBox([0, 0, 50, 40], aneStudySpace, 1900 / 1430);
assert.equal(clampedZoom[2], 72, 'Respects coordinate-space zoom.minW');
const pendingEval = evaluateStageFocusViewBox({ geometryPending: true, paths: [] }, [0, 0, 1900, 1430], aneStudySpace);
assert.deepEqual(pendingEval.viewBox, [0, 0, 1900, 1430], 'geometryPending stage preserves fallback overview');
assert.equal(pendingEval.fitsBothAxes, false, 'geometryPending fallback does not imply verified geometric containment');

// MAX SOLO W13/G09 engineering contracts (2026-12-28)
// 1. Adaptive Terrain Profile (`GBS-AVRAAM-PROFILE-SHORT-VIEWPORT-AXIS-SQUASH`)
const legacySquash = measureLegacyProfileSquash(106, 199, 12);
assert.equal(legacySquash.squashed, true, 'Legacy W13 106/199 profile squashes typography');
assert.ok(legacySquash.visualFontHeightPx < 7, 'Legacy visual font height drops under 7px at vh<=500');
const shortProfile = buildAdaptiveTerrainProfile(
  [
    { km: 0, elevationM: 12 },
    { km: 980, elevationM: 390 },
    { km: 1940, elevationM: 920 },
  ],
  { containerWidth: 340, containerHeight: 106, fontSizePx: 12, activeKm: 0 },
);
assert.equal(shortProfile.axisAspectRatio, 1.0, 'Adaptive profile eliminates Y-axis squash');
assert.equal(shortProfile.effectiveLabelHeightPx, 12, '12px axis labels stay crisp 12px');
assert.equal(shortProfile.ticks.length, 3, 'Short viewport adapts to 3 clean ticks');
const shortProfileSvg = renderAdaptiveTerrainProfileSvg(
  [
    { km: 0, elevationM: 12 },
    { km: 1940, elevationM: 920 },
  ],
  { containerWidth: 340, containerHeight: 106, fontSizePx: 12 },
);
assert.equal(shortProfileSvg.includes('preserveAspectRatio="xMidYMid meet"'), true);
assert.equal(shortProfileSvg.includes('vector-effect="non-scaling-stroke"'), true);

// 2. Resize-safe Mobile Journey flyTo (`GBS-AVRAAM-MOBILE-JOURNEY-CAMERA-CANCELLED`)
let mobFly = beginCameraAnimation([460, 560, 420, 630], 1710, 897, 480, { width: 320, height: 480 }, levantSpace, {
  durationMs: 500,
  startedAtMs: 0,
});
mobFly = retargetCameraAnimationOnResize(mobFly, { width: 320, height: 270 }, levantSpace, 16);
assert.equal(mobFly.cancelled, false, 'ResizeObserver mid-flight must NOT cancel flyTo');
const mobSettled = stepCameraAnimation(mobFly, 600);
assert.equal(isWorldPointVisible(1710, 897, mobSettled.currentViewBox, 20), true, 'Ur remains visible after resize retarget');

// 3. Keyboard-safe Photo Gallery Focus (`GBS-AVRAAM-PHOTO-KEYBOARD-FOCUS-LOSS`)
let pState = createInitialPhotoTriggerState(0, 'Ур', 'Зиккурат');
pState = advancePhotoTriggerState(pState, { type: 'load-start', placeName: 'Ур' });
pState = advancePhotoTriggerState(pState, { type: 'load-success', placeName: 'Ур', photoLabel: 'Зиккурат' });
assert.equal(pState.focusedElementId, 'me-photo-trigger-0', 'Loaded photo keeps focus on trigger button, not body');
pState = advancePhotoTriggerState(pState, { type: 'activate' });
assert.equal(pState.focusedElementId, 'me-photo-modal-close');
pState = advancePhotoTriggerState(pState, { type: 'close-modal' });
assert.equal(pState.focusedElementId, 'me-photo-trigger-0', 'Closing modal restores focus to trigger');

// 4. SA + Leader Rings Hybrid on D-12 Jerusalem Cluster (`0` overlaps, `8/8` unpacked)
const d12Places = [
  { id: 'jerusalem', names: { ru: 'Иерусалим' }, rank: 1, placements: { levant: { x: 623, y: 800 } } },
  { id: 'silwan', names: { ru: 'Силоам' }, rank: 2, placements: { levant: { x: 623, y: 800 } } },
  { id: 'gethsemane', names: { ru: 'Гефсимания' }, rank: 2, placements: { levant: { x: 623, y: 800 } } },
  { id: 'golgotha', names: { ru: 'Голгофа' }, rank: 2, placements: { levant: { x: 623, y: 800 } } },
  { id: 'kidron', names: { ru: 'Кедрон' }, rank: 2, placements: { levant: { x: 625, y: 799 } } },
  { id: 'olives', names: { ru: 'Елеон' }, rank: 2, placements: { levant: { x: 626, y: 800 } } },
  { id: 'bethphage', names: { ru: 'Виффагия' }, rank: 2, placements: { levant: { x: 627, y: 801 } } },
  { id: 'bethany', names: { ru: 'Вифания' }, rank: 2, placements: { levant: { x: 627, y: 800 } } },
];
const d12SaHybrid = placeAtlasLabelsSA(d12Places, [], {
  clusterRadius: 0,
  iterations: 8000,
  seed: 42,
  leaderRings: [18, 34, 52, 74, 98],
});
assert.equal(d12SaHybrid.labels.length, 8, 'All 8 D-12 dense Jerusalem labels unpacked cleanly');
assert.equal(d12SaHybrid.overlaps.length, 0, 'Zero overlaps on D-12 dense Jerusalem cluster');

console.log('CARTO_AND_CAMERA_TESTS: ALL PASS', {
  saCorridorPlaced: saCorridor.labels.length,
  saHidden: saCorridor.hidden.length,
  overlaps: saCorridor.overlaps.length,
  d12Unpacked: d12SaHybrid.labels.length,
  fanCamPreservesSpine: fanCam.preservesSpine,
  w22W23W24AndMaxSoloAssertions: 'ALL_PASS',
});
