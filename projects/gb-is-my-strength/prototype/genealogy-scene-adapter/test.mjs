// test.mjs — executable checks for the genealogy scene-input adapter.
// Позывной HEB / arena-084415e4, волна 10 (2026-12-10). Задание MAX ATLAS:
// «4 empty clusters и 8 excluded matriarchs — executable checks, не отчёты».
//
// Usage:
//   node test.mjs <dir-with-published-json>   real-data checks (persons.json,
//        relations.json, textual-assertions.json, groups.json at anchor 850a1ca486)
//   node test.mjs --synthetic                 dependency-free fixture checks
//
// Exit 0 = all checks PASS, 1 = any FAIL. Deterministic.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { strict as assert } from 'node:assert';
import {
  adaptPublishableGenealogy,
  adaptPublishableRelationEvidence,
} from './vendor/publishableAdapter.mjs';
import {
  buildIdIndex,
  translateSceneIds,
  typeRelation,
  buildSceneInput,
  reachability,
} from './scene-input-adapter.mjs';

let failures = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`PASS  ${name}`);
  } catch (err) {
    failures += 1;
    console.log(`FAIL  ${name}: ${err.message}`);
  }
}

// Pinned seam facts (measured on Product anchor 850a1ca486, W418 seam review
// confirmed independently by HEB 2026-12-10):
const EMPTY_CLUSTERS = ['disciples-apostles', 'ishmaelites', 'lords-relatives', 'return-from-exile'];
const EXCLUDED_MATRIARCHS = ['bathsheba', 'eve', 'leah', 'rachel', 'rahab', 'rebekah', 'ruth', 'tamar'];
// Reconstructed spine/family scene list (5 L0 anchors + jacob + 12 sons +
// leah/rachel + isaac/rebekah/sarah). Authoritative list stays an input
// parameter for TACTILE #2520; the translation check is generic.
const SCENE_23 = ['adam', 'noah', 'abram', 'david', 'jesus', 'jacob',
  'reuben', 'simeon', 'levi', 'judah', 'dan', 'naphtali', 'gad', 'asher',
  'issachar', 'zebulun', 'joseph', 'benjamin', 'leah', 'rachel',
  'isaac', 'rebekah', 'sarah'];
// Research-only edges (edges.json) that must NEVER appear in publishable output.
const RAW_ONLY_KEYS = [
  'parent:bilhah--gen-29-29->dan--gen-30-6:mother',
  'parent:bilhah--gen-29-29->naphtali--gen-30-8:mother',
  'parent:zilpah--gen-29-24->gad--gen-30-11:mother',
  'parent:zilpah--gen-29-24->asher--gen-30-13:mother',
];

function runReal(dir) {
  const load = (n) => JSON.parse(readFileSync(join(dir, n), 'utf8'));
  const persons = load('persons.json');
  const relations = load('relations.json');
  const textualAssertions = load('textual-assertions.json');
  const clustersDoc = load('groups.json');

  // The EXISTING Product adapter does data/evidence adaptation (vendored bytes).
  const runtimePersons = adaptPublishableGenealogy({ persons, relations });
  const runtimeRelations = adaptPublishableRelationEvidence({ persons, relations, textualAssertions });

  check('C1 id-spaces disjoint: 0 publishable ids equal any v1Id (0/154)', () => {
    const ids = new Set(persons.map((p) => p.id));
    const overlap = persons.filter((p) => ids.has(p.v1Id));
    assert.equal(persons.length, 154);
    assert.equal(overlap.length, 0);
  });

  check('C2 canonical mapping bijective 154/154; spine/family scene 23/23 translate', () => {
    const index = buildIdIndex(persons);
    assert.equal(index.byRaw.size, 154);
    assert.equal(index.byNative.size, 154);
    // scene fixture is native-side: each must translate to a raw publishable id
    // and round-trip back (the ONLY mapping is the Product id<->v1Id pair).
    for (const native of SCENE_23) {
      const raw = index.byNative.get(native);
      assert.ok(raw, `scene id unresolved: ${native}`);
      assert.equal(index.byRaw.get(raw), native, `round-trip broken: ${native}`);
    }
  });

  check('C3 relation.evidence.refs preserved untouched (opaque pass-through)', () => {
    const byKey = new Map(runtimeRelations.map((r) => [r.id, r]));
    for (const rel of relations) {
      const id = `${rel.kind}:${rel.from}->${rel.to}:${rel.role ?? ''}`;
      const rt = byKey.get(id);
      assert.ok(rt, `relation surfaced: ${id}`);
      assert.deepEqual(rt.evidence.refs, [...(rel.evidence?.refs ?? [])], `refs preserved: ${id}`);
    }
  });

  check('C4 typed legal/pending/reviewed partition all 181 relations', () => {
    const counts = { legal: 0, pending: 0, reviewed: 0 };
    for (const r of runtimeRelations) counts[typeRelation(r)] += 1;
    assert.equal(counts.legal + counts.pending + counts.reviewed, 181);
    assert.ok(counts.legal >= 1 && counts.pending >= 1 && counts.reviewed >= 1, JSON.stringify(counts));
    console.log(`      typed: ${JSON.stringify(counts)}`);
  });

  const sceneInput = buildSceneInput({
    publishablePersons: persons,
    runtimePersons,
    runtimeRelations,
    clusters: clustersDoc.clusters,
  });

  check('C5 admitted fans nonempty; reachability 154/154 = 143 clustered + 11 outside', () => {
    for (const f of sceneInput.fans) assert.ok(f.childNativeIds.length > 0, `empty fan: ${f.parentNativeId}`);
    const r = reachability(sceneInput, runtimePersons);
    assert.equal(r.reachable, 154);
    assert.deepEqual(r.unreachable, []);
    assert.deepEqual(r.fanlessChildren, []);
    assert.equal(sceneInput.scene.clusteredNativeIds.length, 143);
    assert.equal(sceneInput.scene.outsideNativeIds.length, 11);
  });

  check('C6 matriarch coverage: 8 excluded matriarchs reachable outside clusters', () => {
    const outside = new Set(sceneInput.scene.outsideNativeIds);
    for (const m of EXCLUDED_MATRIARCHS) assert.ok(outside.has(m), `matriarch lost: ${m}`);
    assert.equal(EXCLUDED_MATRIARCHS.length, 8);
  });

  check('C7 exactly 4 empty clusters, suppressed (displayCount 0, no content nodes)', () => {
    const empty = sceneInput.groups.filter((g) => g.empty).map((g) => g.id).sort();
    assert.deepEqual(empty, EMPTY_CLUSTERS);
    for (const g of sceneInput.groups) {
      assert.equal(g.displayCount, g.memberNativeIds.length, 'display count from admitted set only');
    }
  });

  check('C8 no raw promotion: research-only mother edges absent from publishable', () => {
    const ids = new Set(runtimeRelations.map((r) => r.id));
    for (const k of RAW_ONLY_KEYS) assert.ok(!ids.has(k), `raw edge promoted: ${k}`);
  });

  check('C9 textual crosswalks 114/114 resolve via opaque relation keys', () => {
    const relKeys = new Set(runtimeRelations.map((r) => r.id));
    const xw = textualAssertions.assertions
      .map((a) => a.relationCrosswalk?.relationKey)
      .filter(Boolean);
    assert.equal(xw.length, 114);
    for (const k of xw) assert.ok(relKeys.has(k), `crosswalk unresolved: ${k}`);
  });

  check('C10 Product adapter invariants hold (v1Id uniqueness, Russian names)', () => {
    assert.equal(runtimePersons.length, 154);
    for (const p of runtimePersons) assert.ok(p.name.ru, `missing ru name: ${p.id}`);
    const uniq = new Set(runtimePersons.map((p) => p.id));
    assert.equal(uniq.size, 154);
  });
}

function runSynthetic() {
  const persons = [
    { id: 'a--x', v1Id: 'a', names: { ru: 'А' }, gender: 'm', lineage: 'other' },
    { id: 'b--x', v1Id: 'b', names: { ru: 'Б' }, gender: 'f', lineage: 'other' },
    { id: 'c--x', v1Id: 'c', names: { ru: 'В' }, gender: 'm', lineage: 'other' },
  ];
  const relations = [
    { kind: 'parent', from: 'a--x', to: 'c--x', role: 'father', authority: 'curated-v1-explicit-field',
      evidence: { provenanceClass: 'curated-source-derived', refsStatus: 'relation-level-review-pending', refs: [] } },
    { kind: 'parent', from: 'b--x', to: 'c--x', role: 'mother', authority: 'curated-v1-explicit-field',
      evidence: { provenanceClass: 'direct-scripture-qualified', refsStatus: 'editorially-reviewed', refs: ['Быт 1:1'] } },
  ];
  const textualAssertions = { assertions: [] };
  const clusters = [
    { id: 'full', titleRu: 'Полный', count: 99, members: ['a--x', 'b--x'] },
    { id: 'ghost', titleRu: 'Пустой', count: 5, members: ['zz--nope'] },
  ];
  const runtimePersons = adaptPublishableGenealogy({ persons, relations });
  const runtimeRelations = adaptPublishableRelationEvidence({ persons, relations, textualAssertions });
  const sceneInput = buildSceneInput({ publishablePersons: persons, runtimePersons, runtimeRelations, clusters });

  check('S1 id index bijective + translation', () => {
    const idx = buildIdIndex(persons);
    assert.equal(idx.byRaw.get('a--x'), 'a');
    assert.equal(translateSceneIds(['a--x'], idx)[0].native, 'a');
  });
  check('S2 empty cluster flagged; displayCount from admitted set', () => {
    const ghost = sceneInput.groups.find((g) => g.id === 'ghost');
    assert.equal(ghost.empty, true);
    assert.equal(ghost.displayCount, 0);
    const full = sceneInput.groups.find((g) => g.id === 'full');
    assert.equal(full.displayCount, 2);
    assert.equal(full.rawCount, 99, 'raw count preserved as non-display field');
  });
  check('S3 typed states', () => {
    const states = runtimeRelations.map(typeRelation).sort();
    assert.deepEqual(states, ['pending', 'reviewed']);
  });
  check('S4 evidence.refs untouched', () => {
    const withRefs = runtimeRelations.find((r) => r.evidence.refs.length);
    assert.deepEqual(withRefs.evidence.refs, ['Быт 1:1']);
  });
  check('S5 reachability complete (root outside clusters stays reachable)', () => {
    const r = reachability(sceneInput, runtimePersons);
    assert.equal(r.reachable, 3);
    assert.deepEqual(r.unreachable, []);
    assert.ok(sceneInput.scene.outsideNativeIds.includes('c'));
  });
}

const arg = process.argv[2];
if (arg === '--synthetic') {
  runSynthetic();
} else if (arg) {
  runReal(arg.replace(/\/$/, ''));
} else {
  console.log('usage: node test.mjs <dir-with-published-json> | --synthetic');
  process.exit(2);
}
console.log(failures ? `RESULT: FAIL (${failures})` : 'RESULT: PASS');
process.exit(failures ? 1 : 0);
