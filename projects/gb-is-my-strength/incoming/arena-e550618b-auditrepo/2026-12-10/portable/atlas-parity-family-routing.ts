export type Point = { x: number; y: number };
export type ViewBox = { x: number; y: number; width: number; height: number };
export type GeometryKind = 'point' | 'polyline' | 'polygon';
export type GeometrySource =
  | 'authored-stage'
  | 'generated-stage'
  | 'route-via-sheet'
  | 'region'
  | 'unavailable';

export type ProjectionFeature = {
  id: string;
  projection: 'interactive' | 'print' | 'static' | string;
  coordinateFamily: string;
  viewBox: ViewBox;
  kind: GeometryKind;
  source: GeometrySource;
  points: readonly Point[];
};

export type ParityStatus =
  | 'match'
  | 'source-diff'
  | 'geometry-drift'
  | 'coordinate-family-mismatch'
  | 'kind-mismatch'
  | 'point-count-mismatch'
  | 'missing-interactive'
  | 'missing-print';

export type FeatureParity = {
  id: string;
  status: ParityStatus;
  geometryStatus: 'match' | 'drift' | 'unavailable';
  sourceStatus: 'match' | 'diff' | 'unavailable';
  maxNormalizedError: number | null;
  interactiveSource: GeometrySource | null;
  printSource: GeometrySource | null;
  note: string;
};

export type ParityReport = {
  tolerance: number;
  rows: FeatureParity[];
  summary: Record<ParityStatus, number>;
};

export type RoutingPerson = { id: string };
export type RoutingRelationKind = 'parent' | 'spouse' | 'legal-parent';
export type RoutingRelation = {
  id: string;
  kind: RoutingRelationKind;
  from: string;
  to: string;
  role?: 'father' | 'mother' | null;
};

export type DeclaredRelation = {
  from: string;
  to: string;
  kind: RoutingRelationKind;
};

export type RelationResolutionStatus = 'match' | 'missing' | 'wrong-kind' | 'ambiguous';

export type RelationResolution = {
  status: RelationResolutionStatus;
  relationId: string | null;
  candidateIds: string[];
  actualKinds: RoutingRelationKind[];
  note: string;
};

export type RoutingUnit = {
  id: string;
  kind: 'family-unit';
  role: 'routing-only';
  parentIds: string[];
  childIds: string[];
  sourceRelationIds: string[];
};

export type RoutingEdge = {
  id: string;
  kind: 'parent-to-unit' | 'unit-to-child';
  source: string;
  target: string;
  sourceRelationIds: string[];
};

export type NonTopologicalRelation = {
  relationId: string;
  kind: Exclude<RoutingRelationKind, 'parent'>;
  reason: 'not-parent-routing-edge';
};

export type FamilyRoutingGraph = {
  personIds: string[];
  units: RoutingUnit[];
  edges: RoutingEdge[];
  nonTopologicalRelations: NonTopologicalRelation[];
};

export type SvgPosition = { x: number; y: number; width: number; height: number };

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function compareText(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function featureMap(features: readonly ProjectionFeature[]): Map<string, ProjectionFeature> {
  const map = new Map<string, ProjectionFeature>();
  for (const feature of features) {
    assert(feature.id.length > 0, 'Projection feature IDs must be non-empty');
    assert(!map.has(feature.id), `Duplicate projection feature ID: ${feature.id}`);
    map.set(feature.id, feature);
  }
  return map;
}

function normalizePoint(point: Point, viewBox: ViewBox): Point {
  assert(viewBox.width > 0 && viewBox.height > 0, 'ViewBox dimensions must be positive');
  return {
    x: (point.x - viewBox.x) / viewBox.width,
    y: (point.y - viewBox.y) / viewBox.height,
  };
}

function maxPointError(
  left: readonly Point[],
  leftViewBox: ViewBox,
  right: readonly Point[],
  rightViewBox: ViewBox,
): number | null {
  if (left.length !== right.length) return null;
  let max = 0;
  for (let index = 0; index < left.length; index += 1) {
    const a = normalizePoint(left[index], leftViewBox);
    const b = normalizePoint(right[index], rightViewBox);
    max = Math.max(max, Math.hypot(a.x - b.x, a.y - b.y));
  }
  return Number(max.toFixed(9));
}

/**
 * Compare stable feature IDs between interactive and print/static projections.
 * This deliberately performs viewBox normalization only; it never converts
 * geographic coordinate families or invents a transform between map systems.
 */
export function compareProjectionParity(
  interactive: readonly ProjectionFeature[],
  print: readonly ProjectionFeature[],
  tolerance = 0.01,
): ParityReport {
  assert(tolerance >= 0, 'Parity tolerance must be non-negative');
  const left = featureMap(interactive);
  const right = featureMap(print);
  const ids = [...new Set([...left.keys(), ...right.keys()])].sort(compareText);
  const rows: FeatureParity[] = ids.map((id): FeatureParity => {
    const a = left.get(id);
    const b = right.get(id);
    if (!a) {
      return {
        id,
        status: 'missing-interactive',
        geometryStatus: 'unavailable',
        sourceStatus: 'unavailable',
        maxNormalizedError: null,
        interactiveSource: null,
        printSource: b!.source,
        note: 'Feature exists only in print/static projection',
      };
    }
    if (!b) {
      return {
        id,
        status: 'missing-print',
        geometryStatus: 'unavailable',
        sourceStatus: 'unavailable',
        maxNormalizedError: null,
        interactiveSource: a.source,
        printSource: null,
        note: 'Feature exists only in interactive projection',
      };
    }
    if (a.coordinateFamily !== b.coordinateFamily) {
      return {
        id,
        status: 'coordinate-family-mismatch',
        geometryStatus: 'unavailable',
        sourceStatus: a.source === b.source ? 'match' : 'diff',
        maxNormalizedError: null,
        interactiveSource: a.source,
        printSource: b.source,
        note: `Coordinate families differ: ${a.coordinateFamily} versus ${b.coordinateFamily}`,
      };
    }
    if (a.kind !== b.kind) {
      return {
        id,
        status: 'kind-mismatch',
        geometryStatus: 'drift',
        sourceStatus: a.source === b.source ? 'match' : 'diff',
        maxNormalizedError: null,
        interactiveSource: a.source,
        printSource: b.source,
        note: `Geometry kinds differ: ${a.kind} versus ${b.kind}`,
      };
    }
    if (a.points.length !== b.points.length) {
      return {
        id,
        status: 'point-count-mismatch',
        geometryStatus: 'drift',
        sourceStatus: a.source === b.source ? 'match' : 'diff',
        maxNormalizedError: null,
        interactiveSource: a.source,
        printSource: b.source,
        note: `Point counts differ: ${a.points.length} versus ${b.points.length}`,
      };
    }
    const error = maxPointError(a.points, a.viewBox, b.points, b.viewBox);
    const geometryMatch = error !== null && error <= tolerance;
    const sourceMatch = a.source === b.source;
    return {
      id,
      status: geometryMatch ? (sourceMatch ? 'match' : 'source-diff') : 'geometry-drift',
      geometryStatus: geometryMatch ? 'match' : 'drift',
      sourceStatus: sourceMatch ? 'match' : 'diff',
      maxNormalizedError: error,
      interactiveSource: a.source,
      printSource: b.source,
      note: geometryMatch
        ? (sourceMatch ? 'Geometry and source match' : 'Geometry matches within tolerance; source differs')
        : 'Normalized geometry exceeds tolerance',
    };
  });
  const summary = Object.fromEntries(
    ([
      'match', 'source-diff', 'geometry-drift', 'coordinate-family-mismatch',
      'kind-mismatch', 'point-count-mismatch', 'missing-interactive', 'missing-print',
    ] as ParityStatus[]).map(status => [status, rows.filter(row => row.status === status).length]),
  ) as Record<ParityStatus, number>;
  return { tolerance, rows, summary };
}

/**
 * Resolve a declared interactive edge against the relation authority without
 * silently widening `legal-parent` or `spouse` into biological `parent`.
 * Multiple exact matches are ambiguous and must be resolved by the caller.
 */
export function resolveDeclaredRelation(
  relations: readonly RoutingRelation[],
  declaration: DeclaredRelation,
): RelationResolution {
  assert(declaration.from.length > 0 && declaration.to.length > 0, 'Declared relation endpoints must be non-empty');
  const pair = relations
    .filter(relation => relation.from === declaration.from && relation.to === declaration.to)
    .sort((left, right) => compareText(left.id, right.id));
  const candidateIds = pair.map(relation => relation.id);
  const exact = pair.filter(relation => relation.kind === declaration.kind);
  const actualKinds = [...new Set(pair.map(relation => relation.kind))].sort(compareText);

  if (exact.length === 1) {
    return {
      status: 'match',
      relationId: exact[0].id,
      candidateIds,
      actualKinds,
      note: 'Declared relation kind matches exactly one source relation',
    };
  }
  if (exact.length > 1) {
    return {
      status: 'ambiguous',
      relationId: null,
      candidateIds,
      actualKinds,
      note: 'More than one source relation matches the declared kind',
    };
  }
  if (pair.length === 0) {
    return {
      status: 'missing',
      relationId: null,
      candidateIds,
      actualKinds,
      note: 'No source relation exists for the declared endpoints',
    };
  }
  return {
    status: 'wrong-kind',
    relationId: null,
    candidateIds,
    actualKinds,
    note: `Source relation kind differs from declared ${declaration.kind}`,
  };
}

function routingUnitId(parentIds: readonly string[]): string {
  return `family:${[...parentIds].sort(compareText).join('+')}`;
}

/**
 * Lower exact admitted parent sets into non-person routing units. Only explicit
 * `parent` relations participate. Spouse and legal-parent relations are returned
 * as non-topological evidence and never become inferred biological edges.
 */
export function buildFamilyRoutingGraph(
  persons: readonly RoutingPerson[],
  relations: readonly RoutingRelation[],
): FamilyRoutingGraph {
  const personIds = persons.map(person => person.id).sort(compareText);
  const personSet = new Set(personIds);
  const relationIds = new Set<string>();
  const parentSets = new Map<string, { parentIds: string[]; childIds: Set<string>; relationIds: string[] }>();
  const nonTopologicalRelations: NonTopologicalRelation[] = [];

  for (const relation of relations) {
    assert(relation.id.length > 0, 'Relations require stable IDs');
    assert(!relationIds.has(relation.id), `Duplicate relation ID: ${relation.id}`);
    relationIds.add(relation.id);
    assert(personSet.has(relation.from), `Relation source is not a person: ${relation.id}`);
    assert(personSet.has(relation.to), `Relation target is not a person: ${relation.id}`);
    if (relation.kind !== 'parent') {
      nonTopologicalRelations.push({
        relationId: relation.id,
        kind: relation.kind,
        reason: 'not-parent-routing-edge',
      });
      continue;
    }
    const parentIds = [...new Set(
      relations
        .filter(candidate => candidate.kind === 'parent' && candidate.to === relation.to)
        .map(candidate => candidate.from),
    )].sort(compareText);
    const id = routingUnitId(parentIds);
    if (!parentSets.has(id)) {
      parentSets.set(id, { parentIds, childIds: new Set(), relationIds: [] });
    }
    const unit = parentSets.get(id)!;
    unit.childIds.add(relation.to);
    unit.relationIds.push(relation.id);
  }

  const units = [...parentSets.entries()]
    .sort(([left], [right]) => compareText(left, right))
    .map(([id, unit]) => ({
      id,
      kind: 'family-unit' as const,
      role: 'routing-only' as const,
      parentIds: unit.parentIds,
      childIds: [...unit.childIds].sort(compareText),
      sourceRelationIds: [...unit.relationIds].sort(compareText),
    }));

  const edges: RoutingEdge[] = [];
  for (const unit of units) {
    for (const parentId of unit.parentIds) {
      edges.push({
        id: `${unit.id}:in:${parentId}`,
        kind: 'parent-to-unit',
        source: parentId,
        target: unit.id,
        sourceRelationIds: unit.sourceRelationIds,
      });
    }
    for (const childId of unit.childIds) {
      edges.push({
        id: `${unit.id}:out:${childId}`,
        kind: 'unit-to-child',
        source: unit.id,
        target: childId,
        sourceRelationIds: unit.sourceRelationIds,
      });
    }
  }
  return {
    personIds,
    units,
    edges,
    nonTopologicalRelations: nonTopologicalRelations.sort((left, right) => compareText(left.relationId, right.relationId)),
  };
}

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[character]!);
}

/** Render only the routing primitive; layout positions remain caller-owned. */
export function renderFamilyRoutingSvg(
  graph: FamilyRoutingGraph,
  positions: Readonly<Record<string, SvgPosition>>,
  viewBox: ViewBox,
): string {
  const position = (id: string): SvgPosition => {
    const value = positions[id];
    assert(value, `Missing SVG position for ${id}`);
    return value;
  };
  const center = (id: string): Point => {
    const box = position(id);
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const edgeSvg = graph.edges.map(edge => {
    const from = center(edge.source);
    const to = center(edge.target);
    return `<path data-edge-id="${escapeXml(edge.id)}" data-edge-kind="${edge.kind}" data-relation-source="${escapeXml(edge.sourceRelationIds.join(','))}" d="M ${from.x} ${from.y} L ${to.x} ${to.y}"/>`;
  }).join('');
  const personSvg = graph.personIds.map(id => {
    const box = position(id);
    return `<rect data-person-id="${escapeXml(id)}" x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}"/>`;
  }).join('');
  const unitSvg = graph.units.map(unit => {
    const box = position(unit.id);
    return `<rect data-unit-id="${escapeXml(unit.id)}" data-kind="family-unit" data-routing-only="true" x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}" role="img" aria-label="Routing-only family units"><g data-layer="edges">${edgeSvg}</g><g data-layer="persons">${personSvg}</g><g data-layer="family-units">${unitSvg}</g></svg>`;
}
