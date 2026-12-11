/**
 * Hand-kept declarations for scene-layout.mjs.
 * Consumers (#742 renderer, #739 motion) can import these types without pulling
 * in the implementation's JSDoc.
 */

export type Level = 0 | 1 | 2;

export interface CanonicalPerson {
  id: string;
  key: string;
  v1Id?: string;
  ru: string;
  gender?: 'm' | 'f';
  era?: string;
  role?: string;
  disputed?: boolean;
}

export interface CanonicalRelation {
  kind: 'parent' | 'legal-parent' | 'spouse' | 'ancestor';
  from: string;
  to: string;
  role?: 'father' | 'mother' | 'legal-father';
  authority?: string;
  editorialConfirmed?: boolean;
}

export interface ClusterInput {
  id: string;
  titleRu: string;
  members: string[];
  memberIdSpace?: 'canonical' | 'v1';
}

export interface Person extends Required<Pick<CanonicalPerson, 'id' | 'key' | 'ru'>> {
  v1Id?: string;
  gender?: 'm' | 'f';
  era?: string;
  role?: string;
  disputed: boolean;
  /** Longest-path generation index. Never mutated by display fixes. */
  rank: number;
  /** rank, or the partner's rank when the person has no admitted parents. */
  displayRank: number;
  parentIds: string[];
  spouseIds: string[];
  clusterIds: string[];
}

export interface ResolvedCluster {
  id: string;
  titleRu: string;
  memberIds: string[];
  certifiedCount: number;
  declaredCount: number;
  unresolvedCount: number;
  navigationEligible: boolean;
}

export interface SceneStats {
  personCount: number;
  relationCount: number;
  parentCount: number;
  legalCount: number;
  spouseCount: number;
  rowCount: number;
  rootCount: number;
  clusterCount: number;
  clusterCoverage: number;
  outsideClusters: number;
  navigationEligibleClusters: number;
  emptyClusters: string[];
  maxRank: number;
}

export interface Scene {
  people: Person[];
  relations: CanonicalRelation[];
  clusters: ResolvedCluster[];
  anchors: string[];
  stats: SceneStats;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Element {
  kind: 'person' | 'run' | 'cluster' | 'anchor';
  ids: string[];
  label: string;
  box: Box;
  rank: number;
  side?: 'sidecar' | 'right';
  navigationCount?: number;
  shownCount?: number;
}

export interface Layout {
  elements: Element[];
  bounds: Box;
  coverage: {
    people: number;
    covered: number;
    coverage: number;
    elements: number;
    maxPerElement: number;
  };
  topology: 'wide' | 'column';
}

export class SceneInvariantError extends Error {
  code: string;
}

export const LEVEL_BANDS: Readonly<{ L0_MAX: number; L1_MAX: number }>;
export const OVERVIEW_MAX_ZOOM: number;
export const NODE: Readonly<{ W: number; H: number }>;
export const GLYPH: Readonly<{ W: number; H: number }>;
export const TOPOLOGY_BREAKPOINT: number;
export const RANKSEP: number;
export const NODESEP: number;

export function buildScene(input: {
  persons: CanonicalPerson[];
  relations?: CanonicalRelation[];
  clusters?: ClusterInput[];
  anchors?: string[];
}): Scene;

export function levelFor(zoom: number): Level;

export function fitToLevel(
  world: Box,
  viewport: { width: number; height: number; paddingX?: number; paddingY?: number },
  opts?: { level?: Level; minZoom?: number; maxZoom?: number },
): { zoom: number; x: number; y: number; level: Level; clamped: 'band' | 'fit' };

export function topologyFor(viewport: { width: number; height: number }): 'wide' | 'column';

export function rankColumns(
  scene: Scene,
  opts?: { ranksep?: number; nodesep?: number },
): {
  positions: Record<string, { x: number; y: number }>;
  bounds: Box;
  rows: { rank: number; count: number }[];
  aspect: number;
};

export function layoutLineage(
  scene: Scene,
  focusIds: string[],
): { members: string[]; positions: Record<string, { x: number; y: number }>; bounds: Box; compactedFrom: number };

export function layoutOverview(
  scene: Scene,
  opts?: { anchorOrder?: string[]; viewport?: { width: number; height: number }; maxGlyphs?: number },
): Layout;

export function layoutGroup(
  scene: Scene,
  opts: { focus: string[]; spine?: string[]; viewport?: { width: number; height: number } },
): { positions: Record<string, { x: number; y: number }>; path: string[]; bounds: Box; topology: 'wide' | 'column' };

export function visibleAt(
  scene: Scene,
  positions: Record<string, { x: number; y: number }>,
  zoom: number,
  viewport: Box,
  opts?: { anchorIds?: string[]; spineIds?: string[] },
): { id: string; rank: number }[];

export function cameraCurve(
  scene: Scene,
  positions: Record<string, { x: number; y: number }>,
  zooms: number[],
  viewport: Box,
  opts?: { anchorIds?: string[]; spineIds?: string[] },
): {
  samples: { zoom: number; visible: number }[];
  monotone: boolean;
  violation: { at: number; from: number; to: number } | null;
};

export interface LayoutEdge {
  id: string;
  kind: CanonicalRelation['kind'];
  role: CanonicalRelation['role'] | null;
  from: string;
  to: string;
  evidenceOnly: boolean;
  length: number;
  path: { x1: number; y1: number; cx: number; cy: number; x2: number; y2: number; d: string };
}

export function displayPositions(
  scene: Scene,
  opts?: { ranksep?: number; nodesep?: number },
): { positions: Record<string, { x: number; y: number }>; bounds: Box };

export interface RowSpan {
  kind: CanonicalRelation['kind'];
  role: CanonicalRelation['role'] | null;
  from: string;
  to: string;
  rowsApart: number;
  evidenceOnly: boolean;
  length: number;
}

export function rowSpans(
  scene: Scene,
  positions: Record<string, { x: number; y: number }>,
  opts?: { minRows?: number },
): { rows: number; spans: RowSpan[]; counts: Record<string, number> };

export function layoutEdges(
  scene: Scene,
  positions: Record<string, { x: number; y: number }>,
  opts?: { confirmedRelationKeys?: string[]; curve?: number; nodeRadius?: number },
): { edges: LayoutEdge[]; byKind: Record<string, number>; mergedSpouseRows: number; evidenceOnly: number };

export interface MobileColumn {
  viewport: { width: number; height: number };
  furniture: { RAIL: number; PAD: number; HEADER: number; FOOTER: number };
  card: { width: number; height: number; gap: number; tapTarget: number };
  stride: number;
  perScreen: number;
  screens: number;
  cards: { id: string; ru: string; rank: number; displayRank: number; index: number; screen: number; box: Box }[];
  gaps: { ranks: number[]; count: number };
  world: { width: number; height: number };
  scaleNote: string;
}

export function mobileColumn(
  scene: Scene,
  opts: { viewport?: { width: number; height: number }; memberIds?: string[]; generationsPerScreen?: number },
): MobileColumn;

export function layoutToSvg(
  layout: Layout,
  opts?: { width?: number; height?: number; padding?: number; title?: string; palette?: Record<string, string> },
): string;
