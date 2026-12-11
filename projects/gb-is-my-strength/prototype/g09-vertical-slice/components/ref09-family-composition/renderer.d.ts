export type RelationState = 'reviewed' | 'pending';

export interface RelationEvidenceView {
  /** Opaque Product relation key; pass through unchanged when supplied by the canonical adapter. */
  relationId?: string;
  personId?: string;
  parentPersonId?: string;
  childId: string;
  state: RelationState;
  statusLabel: string;
  refs: readonly string[];
  note?: string;
  authority?: string;
  provenanceClass?: string;
  source?: Readonly<Record<string, string | number | boolean>> | null;
}

export interface FamilyPersonView {
  id: string;
  order: number;
  name: string;
  firstRef: string;
  mother: RelationEvidenceView | null;
  father: RelationEvidenceView;
}

export interface FamilyCompositionModel {
  anchor: {
    id: string;
    v1Id: string;
    name: string;
    altName: string;
    caveat: string;
  };
  spouses: Array<{
    person: { id: string; name: string };
    relationId?: string;
    state: RelationState;
    refs: readonly string[];
    note?: string;
    authority?: string;
    provenanceClass?: string;
  }>;
  families: Array<{
    key: string;
    mother: { id: string; name: string };
    children: FamilyPersonView[];
    referenceSummary: string;
  }>;
  status: { children: FamilyPersonView[] };
  metrics: {
    personRecords: number;
    motherReviewed: number;
    motherAbsent: number;
    fatherReviewed: number;
    fatherPending: number;
    spouseReviewed: number;
  };
  scopeNote: string;
  sourceAnchor: string;
}

/**
 * Render one bounded, accessible HTML/SVG family-composition fragment.
 * Input IDs must already share one namespace. The pinned AuditRepo fixture uses publishable
 * IDs; Product callers must use the existing adapter and normalize at the scene boundary.
 * This is a visual handoff API, not a replacement for Product identity/evidence adapters.
 */
export function renderFamilyComposition(model: FamilyCompositionModel): string;
