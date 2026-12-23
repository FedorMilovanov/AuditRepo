/**
 * Boundary normalizer & evidence-preserving adapter for the SVG-first render core.
 * Implements the verified GB main@43fc2d9af seam (`Map(publishableId -> v1Id)`),
 * preserves all `evidence.refs` (75/181) and `refsStatus` without silent caps,
 * and computes independent paternal/maternal status & outside-cluster reachability.
 */
import type {
  AdaptedPerson,
  AdaptedRelation,
  ClusterFanState,
  EtymologyRecord,
  GospelOccurrenceNormalized,
  GroupsClusterRaw,
  LayoutL0Raw,
  LayoutTribes12Raw,
  NormalizedGenealogySceneData,
  PublishablePersonRecord,
  ScenePerson,
} from './types.ts';

function invariant(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(message);
}

export interface SceneAdapterInput {
  adaptedPersons: AdaptedPerson[];      // output of GB adaptPublishableGenealogy()
  adaptedRelations: AdaptedRelation[];  // output of GB adaptPublishableRelationEvidence()
  publishablePersons: PublishablePersonRecord[]; // data/genealogy/v2/publishable/persons.json
  etymologyEntries?: EtymologyRecord[]; // optional data/genealogy/v2/name-etymology.json entries
  groupsClusters: GroupsClusterRaw[];   // data/genealogy/v2/groups.json clusters
  layoutL0: LayoutL0Raw;                // data/genealogy/v2/build/layout-l0.json
  layoutTribes12: LayoutTribes12Raw;    // data/genealogy/v2/build/layout-l1-tribes-12.json
  matthewOccurrences: Array<{ step?: number; name?: string; sourceForm?: string; ref?: string; personId?: string | null; sourcePersonId?: string | null }>;
  lukeOccurrences: Array<{ step?: number; name?: string; sourceForm?: string; ref?: string; personId?: string | null; sourcePersonId?: string | null }>;
  fullPersonsCount?: number;
  fullEdgesCount?: number;
}

export function buildPublishableToV1Map(publishablePersons: readonly PublishablePersonRecord[]): {
  publishableToV1Id: Map<string, string>;
  v1ToPublishableId: Map<string, string>;
  byPublishableId: Map<string, PublishablePersonRecord>;
} {
  invariant(Array.isArray(publishablePersons) && publishablePersons.length > 0,
    'publishablePersons array is required at scene-input boundary');
  const publishableToV1Id = new Map<string, string>();
  const v1ToPublishableId = new Map<string, string>();
  const byPublishableId = new Map<string, PublishablePersonRecord>();

  for (const p of publishablePersons) {
    invariant(p?.id && p?.v1Id, `Every publishable person requires id and v1Id (got ${JSON.stringify(p?.id)})`);
    invariant(!publishableToV1Id.has(p.id), `Duplicate publishable id at boundary: ${p.id}`);
    invariant(!v1ToPublishableId.has(p.v1Id), `Duplicate runtime v1Id at boundary: ${p.v1Id}`);
    publishableToV1Id.set(p.id, p.v1Id);
    v1ToPublishableId.set(p.v1Id, p.id);
    byPublishableId.set(p.id, p);
  }
  return { publishableToV1Id, v1ToPublishableId, byPublishableId };
}

export function resolveBoundaryPersonId(
  idOrPublishableId: string | null | undefined,
  publishableToV1Id: Map<string, string>,
  runtimeById: Map<string, unknown>,
): string | null {
  if (!idOrPublishableId) return null;
  if (runtimeById.has(idOrPublishableId)) return idOrPublishableId;
  const mapped = publishableToV1Id.get(idOrPublishableId);
  if (mapped && runtimeById.has(mapped)) return mapped;
  return null;
}

export function normalizePublishableSceneData(input: SceneAdapterInput): NormalizedGenealogySceneData {
  const { publishableToV1Id, v1ToPublishableId, byPublishableId } = buildPublishableToV1Map(input.publishablePersons);
  invariant(Array.isArray(input.adaptedPersons) && input.adaptedPersons.length === input.publishablePersons.length,
    `adaptedPersons (${input.adaptedPersons?.length}) must match publishablePersons (${input.publishablePersons.length})`);

  const etyByKey = new Map<string, EtymologyRecord>();
  for (const e of input.etymologyEntries ?? []) {
    if (e.key && !etyByKey.has(e.key)) etyByKey.set(e.key, e);
  }

  const persons: ScenePerson[] = [];
  const personById = new Map<string, ScenePerson>();

  for (const ap of input.adaptedPersons) {
    invariant(ap?.id, 'AdaptedPerson requires runtime v1Id');
    const pubId = v1ToPublishableId.get(ap.id);
    invariant(pubId, `AdaptedPerson runtime id ${ap.id} missing from publishable boundary map`);
    const pubRec = byPublishableId.get(pubId)!;
    const ety = pubRec.key ? etyByKey.get(pubRec.key) : undefined;
    const sp: ScenePerson = {
      ...ap,
      name: {
        ...ap.name,
        he: ap.name.he ?? ety?.heb ?? null,
        translit: ap.name.translit ?? ety?.translit ?? null,
      },
      publishableId: pubId,
      meaningRu: ety?.meaningRu ?? null,
      translit: ety?.translit ?? ap.name.translit ?? null,
      clusterIds: [],
    };
    persons.push(sp);
    personById.set(sp.id, sp);
  }

  // Validate and index all adapted relations preserving full evidence.refs & role
  const parentsByChild = new Map<string, AdaptedRelation[]>();
  const childrenByParent = new Map<string, AdaptedRelation[]>();
  const spousesByPerson = new Map<string, AdaptedRelation[]>();
  let referencedRelations = 0;
  let reviewedRelations = 0;
  let pendingRelations = 0;

  for (const rel of input.adaptedRelations) {
    invariant(personById.has(rel.from) && personById.has(rel.to),
      `Relation ${rel.id} endpoint outside runtime person set (${rel.from} -> ${rel.to})`);
    if ((rel.evidence?.refs?.length ?? 0) > 0) referencedRelations++;
    if (rel.evidence?.refsStatus === 'editorially-reviewed') reviewedRelations++;
    else pendingRelations++;

    if (rel.kind === 'parent' || rel.kind === 'legal-parent') {
      parentsByChild.set(rel.to, [...(parentsByChild.get(rel.to) ?? []), rel]);
      childrenByParent.set(rel.from, [...(childrenByParent.get(rel.from) ?? []), rel]);
    } else if (rel.kind === 'spouse') {
      spousesByPerson.set(rel.from, [...(spousesByPerson.get(rel.from) ?? []), rel]);
      spousesByPerson.set(rel.to, [...(spousesByPerson.get(rel.to) ?? []), rel]);
    }
  }

  // Normalize clusters via boundary map (143 clustered + outside = 154)
  const l0Counts = new Map<string, number>();
  for (const n of input.layoutL0.nodes ?? []) {
    if (n.clusterId && typeof n.count === 'number') l0Counts.set(n.clusterId, n.count);
  }

  const clusters: ClusterFanState[] = [];
  const clusterById = new Map<string, ClusterFanState>();
  const clusteredRuntimeSet = new Set<string>();

  for (const c of input.groupsClusters) {
    const admittedMemberIds: string[] = [];
    const seen = new Set<string>();
    for (const rawId of c.members ?? []) {
      const v1Id = resolveBoundaryPersonId(rawId, publishableToV1Id, personById);
      if (v1Id && !seen.has(v1Id)) {
        seen.add(v1Id);
        admittedMemberIds.push(v1Id);
        clusteredRuntimeSet.add(v1Id);
        personById.get(v1Id)!.clusterIds.push(c.id);
      }
    }
    const state: ClusterFanState = {
      id: c.id,
      titleRu: c.titleRu,
      v2Count: c.count ?? l0Counts.get(c.id) ?? admittedMemberIds.length,
      admittedMemberIds,
      admittedCount: admittedMemberIds.length,
    };
    clusters.push(state);
    clusterById.set(state.id, state);
  }

  const outsideClusterIds = persons
    .filter((p) => !clusteredRuntimeSet.has(p.id))
    .map((p) => p.id);

  // Normalize Gospel sequences to runtime v1Id + publishableId
  const normalizeOcc = (
    list: SceneAdapterInput['matthewOccurrences'],
  ): GospelOccurrenceNormalized[] =>
    list.map((o, idx) => {
      const candidatePub = o.personId ?? null;
      const resolvedV1 =
        resolveBoundaryPersonId(candidatePub, publishableToV1Id, personById) ??
        resolveBoundaryPersonId(o.sourcePersonId, publishableToV1Id, personById);
      return {
        step: o.step ?? idx + 1,
        name: o.name || o.sourceForm || o.personId || '',
        ref: o.ref || '',
        personId: resolvedV1,
        publishableId: resolvedV1 ? (v1ToPublishableId.get(resolvedV1) ?? null) : candidatePub,
      };
    });

  const matthew = normalizeOcc(input.matthewOccurrences);
  const luke = normalizeOcc(input.lukeOccurrences);

  return {
    persons,
    personById,
    publishableToV1Id,
    v1ToPublishableId,
    relations: input.adaptedRelations,
    parentsByChild,
    childrenByParent,
    spousesByPerson,
    clusters,
    clusterById,
    outsideClusterIds,
    layoutL0: input.layoutL0,
    layoutTribes12: input.layoutTribes12,
    matthew,
    luke,
    stats: {
      publishablePersons: persons.length,
      publishableRelations: input.adaptedRelations.length,
      referencedRelations,
      reviewedRelations,
      pendingRelations,
      outsideClusterCount: outsideClusterIds.length,
      fullPersonsCount: input.fullPersonsCount ?? 3056,
      fullEdgesCount: input.fullEdgesCount ?? 2053,
    },
  };
}

/** Progressive reveal slice for cluster fans — never hides total vs shown. */
export function getClusterFanSlice(
  data: NormalizedGenealogySceneData,
  clusterId: string,
  limit = 10,
): {
  clusterId: string;
  totalAdmitted: number;
  v2Count: number;
  shownIds: string[];
  hasMore: boolean;
  remainingCount: number;
} {
  const c = data.clusterById.get(clusterId);
  if (!c) {
    return { clusterId, totalAdmitted: 0, v2Count: 0, shownIds: [], hasMore: false, remainingCount: 0 };
  }
  const safeLimit = Math.max(1, limit);
  const shownIds = c.admittedMemberIds.slice(0, safeLimit);
  const remainingCount = Math.max(0, c.admittedCount - shownIds.length);
  return {
    clusterId,
    totalAdmitted: c.admittedCount,
    v2Count: c.v2Count,
    shownIds,
    hasMore: remainingCount > 0,
    remainingCount,
  };
}

/**
 * Separate father-relation evidence from maternal-admission evidence for any child.
 * Fixes MAX ATLAS Finding #4: Jacob's 12 father edges (1 reviewed, 11 pending) are
 * independent of mother admission (8 admitted Leah/Rachel vs 4 Bilhah/Zilpah).
 */
export function getIndependentParentalEvidence(
  data: NormalizedGenealogySceneData,
  childRuntimeId: string,
): {
  fatherRel: AdaptedRelation | null;
  fatherStatus: string;
  fatherRefs: string[];
  motherRel: AdaptedRelation | null;
  motherPerson: ScenePerson | null;
  motherAdmitted: boolean;
  motherStatus: string;
  legalParentRels: AdaptedRelation[];
} {
  const rels = data.parentsByChild.get(childRuntimeId) ?? [];
  const fatherRel = rels.find((r) => r.kind === 'parent' && r.role === 'father') ?? null;
  const motherRel = rels.find((r) => r.kind === 'parent' && r.role === 'mother') ?? null;
  const legalParentRels = rels.filter((r) => r.kind === 'legal-parent');
  const motherPerson = motherRel ? (data.personById.get(motherRel.from) ?? null) : null;

  return {
    fatherRel,
    fatherStatus: fatherRel?.evidence?.refsStatus ?? 'missing',
    fatherRefs: fatherRel?.evidence?.refs ?? [],
    motherRel,
    motherPerson,
    motherAdmitted: Boolean(motherPerson),
    motherStatus: motherRel?.evidence?.refsStatus ?? 'unadmitted',
    legalParentRels,
  };
}
