/**
 * Portable SVG-first Genealogy Render Core — strict scene & adapter types.
 * Zero dependency on React, ReactFlow, D3, or global state.
 * Mirrors and extends GB `src/components/genealogy/types.ts` (`43fc2d9af`).
 */

export type ThemeMode = 'light' | 'dark';
export type SceneViewId = 'l0' | 'tribes' | 'family' | 'gospels' | 'dualtree';

export type RelationKind = 'parent' | 'spouse' | 'legal-parent';
export type EvidenceStatus = 'editorially-reviewed' | 'relation-level-review-pending' | string;

export interface AdaptedPersonName {
  ru: string;
  he?: string | null;
  greek?: string | null;
  translit?: string | null;
  birthName?: string | null;
  altName?: string | null;
}

export interface AdaptedPerson {
  id: string; // canonical runtime v1Id
  name: AdaptedPersonName;
  father: string | null;
  mother?: string | null;
  spouse?: string[];
  children?: string[];
  chronology?: unknown | null;
  ref?: string;
  lineage: string;
  significance?: string;
  era?: string;
  gender?: string;
  role?: string;
  disputed?: unknown | null;
}

export interface AdaptedRelationEvidence {
  provenanceClass: string;
  assertion: string;
  directScripture: boolean | null;
  refsStatus: EvidenceStatus;
  refs: string[];
  confidence?: string;
  editorialPosition?: string;
  biology?: string;
  legal?: boolean;
  legalAssertion?: string;
  textualRelation?: string;
}

export interface AdaptedTextualAssertion {
  id: string;
  sequenceId: string;
  position: number;
  fromRef: string | null;
  toRef: string | null;
}

export interface AdaptedRelation {
  id: string; // opaque stable key e.g. `parent:abraham--gen-11-26->isaac--gen-17-19:father`
  kind: RelationKind;
  from: string; // runtime v1Id
  to: string;   // runtime v1Id
  role: string | null;
  authority: string;
  evidence: AdaptedRelationEvidence;
  note: string | null;
  textualAssertions: AdaptedTextualAssertion[];
}

export interface PublishablePersonRecord {
  id: string;
  v1Id: string;
  key?: string;
  names?: { ru?: string; he?: string | null; greek?: string | null; en?: string };
  ref?: string | null;
  era?: string | null;
  role?: string | null;
  lineage?: string;
  significance?: string | { ru?: string } | null;
}

export interface EtymologyRecord {
  key: string;
  heb?: string | null;
  translit?: string | null;
  meaningRu?: string | null;
  note?: string | null;
}

export interface GroupsClusterRaw {
  id: string;
  titleRu: string;
  kind?: string;
  count?: number;
  members: string[];
}

export interface LayoutL0NodeRaw {
  id: string;
  clusterId?: string;
  kind: 'spine' | 'mega';
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  refRu?: string;
  count?: number;
  anchorKey?: string;
  side?: 'left' | 'right' | 'center';
}

export interface LayoutL0Raw {
  nodes: LayoutL0NodeRaw[];
  edges?: Array<{ from: string; to: string; kind: string }>;
  eraBands?: Array<{ id: string; label: string; y0: number; y1: number }>;
}

export interface LayoutTribes12SonRaw {
  id: string;
  name: string;
  ref: string;
  order: number;
  mother: string;
  messianic?: boolean;
  priestly?: boolean;
  angle: number;
}

export interface LayoutTribes12Raw {
  clusterId: string;
  title: string;
  subtitle: string;
  center: { id: string; name: string; subtitle?: string };
  sons: LayoutTribes12SonRaw[];
}

export interface GospelOccurrenceNormalized {
  step: number;
  name: string;
  ref: string;
  personId: string | null; // runtime v1Id when resolved
  publishableId: string | null;
}

export interface ScenePerson extends AdaptedPerson {
  publishableId: string;
  meaningRu: string | null;
  translit: string | null;
  clusterIds: string[];
}

export interface ClusterFanState {
  id: string;
  titleRu: string;
  v2Count: number;
  admittedMemberIds: string[]; // ALL admitted runtime v1Ids, never truncated at adapter boundary
  admittedCount: number;
}

export interface NormalizedGenealogySceneData {
  persons: ScenePerson[];
  personById: Map<string, ScenePerson>;
  publishableToV1Id: Map<string, string>;
  v1ToPublishableId: Map<string, string>;
  relations: AdaptedRelation[];
  parentsByChild: Map<string, AdaptedRelation[]>;
  childrenByParent: Map<string, AdaptedRelation[]>;
  spousesByPerson: Map<string, AdaptedRelation[]>;
  clusters: ClusterFanState[];
  clusterById: Map<string, ClusterFanState>;
  outsideClusterIds: string[]; // dynamically computed runtime v1Ids not in any admitted cluster
  layoutL0: LayoutL0Raw;
  layoutTribes12: LayoutTribes12Raw;
  matthew: GospelOccurrenceNormalized[];
  luke: GospelOccurrenceNormalized[];
  stats: {
    publishablePersons: number;
    publishableRelations: number;
    referencedRelations: number;
    reviewedRelations: number;
    pendingRelations: number;
    outsideClusterCount: number;
    fullPersonsCount: number;
    fullEdgesCount: number;
  };
}

export interface SceneThemeTokens {
  mode: ThemeMode;
  bgCanvas: string;
  bgCanvasCenter: string;
  bgPanel: string;
  bgCard: string;
  bgCardAlt: string;
  bgSubtle: string;
  ink: string;
  inkSoft: string;
  inkMuted: string;
  gold: string;
  goldBright: string;
  goldSoft: string;
  border: string;
  borderStrong: string;
  accent: string;   // covenant / emerald
  priest: string;   // levitical / royal indigo
  mt: string;       // Matthew blue-violet
  lk: string;       // Luke teal-slate
  cain: string;     // disputed / draft / fork terracotta
  reviewed: string; // verified evidence badge
  pending: string;  // pending evidence badge
  heroTextOnGold: string;
  shadowColor: string;
}

export interface SceneRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SceneNode {
  id: string;
  kind: 'spine' | 'cluster' | 'person' | 'hero' | 'tribe' | 'gospel-step' | 'fan-pill' | 'fan-toggle' | 'fan-more' | 'group-box' | 'callout';
  personId?: string;
  clusterId?: string;
  jumpView?: SceneViewId;
  action?: 'select-person' | 'toggle-fan' | 'fan-more' | 'jump-view' | 'navigate-outside';
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  subtitle?: string;
  hebrew?: string | null;
  ref?: string;
  badge?: string;
  orderNumber?: number;
  crest?: string;
  stroke: string;
  fill?: string;
  dashed?: boolean;
  hero?: boolean;
  disabled?: boolean;
  evidenceStatus?: EvidenceStatus | 'unadmitted' | 'mixed';
  relationId?: string;
  vtName?: string;
  ariaLabel: string;
  subChips?: Array<{
    personId: string;
    label: string;
    refsStatus: EvidenceStatus;
    x: number;
    y: number;
    w: number;
    h: number;
  }>;
}

export interface SceneEdge {
  id: string;
  relationId?: string;
  kind: 'golden-spine' | 'cluster-link' | 'parent' | 'spouse' | 'legal-parent' | 'grandparent-link' | 'fan-branch' | 'gospel-bridge' | 'tribe-spoke' | 'callout-link';
  fromId: string;
  toId: string;
  path: string;
  stroke: string;
  strokeWidth: number;
  dashed?: boolean;
  opacity?: number;
  evidenceStatus?: EvidenceStatus | 'unadmitted';
  role?: string | null;
  parentId?: string; // explicit intermediate parent identity for L2 grandparent paths
  label?: string;
}

export interface SceneDecoration {
  kind: 'era-band' | 'title' | 'subtitle' | 'spine-rail' | 'ring' | 'marriage-glyph' | 'legend-pill' | 'banner' | 'outside-tray';
  markup: string;
}

export interface SvgScene {
  view: SceneViewId;
  title: string;
  subtitle: string;
  viewBox: [number, number, number, number];
  decorations: SceneDecoration[];
  edges: SceneEdge[];
  nodes: SceneNode[];
  footerLinks?: Array<{ label: string; href: string }>;
  meta: {
    focusPersonId: string;
    childTotalCount?: number;
    truncatedCount: number; // MUST remain 0 for core relations
    expandedClusters: string[];
  };
}

export interface SceneRenderOptions {
  view: SceneViewId;
  focusPersonId?: string;
  expandedFans?: Set<string> | string[];
  fanLimits?: Record<string, number>; // progressive reveal cap per clusterId
  mode?: ThemeMode;
  compactMobile?: boolean;
}
