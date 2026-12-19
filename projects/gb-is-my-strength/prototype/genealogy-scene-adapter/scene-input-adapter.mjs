// scene-input-adapter.mjs — reusable geometry/group INPUT mapping for the
// genealogy scene, built ON TOP of the existing Product adapter
// (vendor/publishableAdapter.mjs = exact bytes of
//  src/components/genealogy/publishableAdapter.mjs @ 850a1ca486,
//  sha256 0d41cd7165f7e8261d7753fbd7743ab9014acbca7cbfe87ff2c1f0b070b3f93e).
//
// Позывной HEB / arena-084415e4, волна 10 (2026-12-10), задание MAX ATLAS.
// This module does NOT replace the data/evidence adapter and does NOT
// reconstruct evidence: it consumes the exact outputs of
// adaptPublishableGenealogy (Person[], native id = v1Id) and
// adaptPublishableRelationEvidence (RuntimeGenealogyRelation[], opaque
// relation.id = publishableRelationKey) and maps raw scene/group/layout IDs
// (publishable ID space) to the native runtime IDs.
//
// API aligned with GB publishableAdapter.mjs / types.ts naming
// (RelationKind 'parent'|'spouse'|'legal-parent', evidence.refsStatus,
//  personIdAuthority 'curated-v1-id'). No alternative canon.

/**
 * Canonical id index. The ONLY mapping is the Product person record's
 * own id <-> v1Id pair (personIdAuthority 'curated-v1-id'); nothing
 * else is synthesized.
 */
export function buildIdIndex(publishablePersons) {
  const byRaw = new Map();     // publishable id -> v1Id (native)
  const byNative = new Map();  // v1Id -> publishable id
  for (const p of publishablePersons) {
    if (!p?.id || !p?.v1Id) throw new Error('person record requires id and v1Id');
    if (byRaw.has(p.id)) throw new Error(`duplicate publishable id: ${p.id}`);
    if (byNative.has(p.v1Id)) throw new Error(`duplicate v1Id: ${p.v1Id}`);
    byRaw.set(p.id, p.v1Id);
    byNative.set(p.v1Id, p.id);
  }
  return { byRaw, byNative };
}

/** Translate raw scene/group/layout IDs (publishable space) to native v1Ids. */
export function translateSceneIds(rawIds, index) {
  return rawIds.map((raw) => ({ raw, native: index.byRaw.get(raw) ?? null }));
}

/** Translate native v1Ids back to raw publishable IDs (reverse seam). */
export function translateNativeIds(nativeIds, index) {
  return nativeIds.map((native) => ({ native, raw: index.byNative.get(native) ?? null }));
}

/**
 * Typed relation state for scene rendering: 'legal' | 'pending' | 'reviewed'.
 * Mirrors types.ts RelationKind + RelationEvidence.refsStatus; purely a
 * view classification of the already-adapted relation, never a re-adjudication.
 */
export function typeRelation(relation) {
  if (relation.kind === 'legal-parent') return 'legal';
  const st = relation.evidence?.refsStatus;
  if (st === 'relation-level-review-pending') return 'pending';
  if (st === 'editorially-reviewed') return 'reviewed';
  throw new Error(`untyped relation evidence: ${relation.id}`);
}

/**
 * Build scene/group INPUT from adapted outputs + raw group draft
 * (groups.json clusters carry publishable-space members and raw counts).
 * Group display counts come from the admitted set ONLY (members ∩ publishable);
 * empty clusters are flagged and must not render as content nodes (W418).
 */
export function buildSceneInput({ publishablePersons, runtimePersons, runtimeRelations, clusters }) {
  const index = buildIdIndex(publishablePersons);
  const nativeSet = new Set(runtimePersons.map((p) => p.id));

  const groups = [];
  const clusteredNative = new Set();
  for (const c of clusters) {
    const memberNativeIds = (c.members ?? [])
      .map((m) => index.byRaw.get(m))
      .filter((x) => x != null && nativeSet.has(x));
    for (const n of memberNativeIds) clusteredNative.add(n);
    groups.push({
      id: c.id,
      titleRu: c.titleRu,
      rawCount: c.count,                       // draft/raw corpus — never reader-visible
      displayCount: memberNativeIds.length,    // admitted set only
      empty: memberNativeIds.length === 0,
      memberNativeIds,
    });
  }

  const outsideNativeIds = [...nativeSet].filter((n) => !clusteredNative.has(n)).sort();

  // admitted parent fans (from adapted topology only — no raw promotion)
  const fans = [];
  for (const p of runtimePersons) {
    if (p.children?.length) fans.push({ parentNativeId: p.id, childNativeIds: [...p.children] });
  }

  const relationStates = {};
  for (const r of runtimeRelations) {
    relationStates[r.id] = typeRelation(r);
  }

  return {
    idIndex: index,
    groups,
    scene: {
      clusteredNativeIds: [...clusteredNative].sort(),
      outsideNativeIds,
      total: nativeSet.size,
    },
    fans,
    relationStates,
  };
}

/**
 * Reachability accounting: every admitted person must be reachable in the
 * scene input (clustered or explicitly outside), and every admitted child
 * must appear in some admitted parent fan or be a declared root.
 */
export function reachability(sceneInput, runtimePersons) {
  const seen = new Set([
    ...sceneInput.scene.clusteredNativeIds,
    ...sceneInput.scene.outsideNativeIds,
  ]);
  const fanned = new Set();
  for (const f of sceneInput.fans) for (const c of f.childNativeIds) fanned.add(c);
  const unreachable = runtimePersons
    .map((p) => p.id)
    .filter((id) => !seen.has(id));
  const fanlessChildren = runtimePersons
    .filter((p) => (p.father || p.mother) && !fanned.has(p.id))
    .map((p) => p.id);
  return {
    total: runtimePersons.length,
    reachable: runtimePersons.length - unreachable.length,
    unreachable,
    fanlessChildren,
  };
}
