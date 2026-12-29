/**
 * Pure Genealogy Camera Framing & Fail-Closed Semantic Evidence/Rank Ordering Helpers
 * for TACTILE (G09). Preserves L0 Messianic spine overview context when framing
 * expanded fans, enforces both-axis containment metadata, and requires explicit
 * editorial review before assigning `reviewed-lineage`.
 */
import type { SceneNode, SvgScene } from './types.ts';

export type CameraTargetMode =
  | { kind: 'overview' }
  | { kind: 'focus-node'; nodeId: string; padding?: number }
  | { kind: 'cluster-fan'; clusterId: string; preserveSpineContext?: boolean };

export interface CameraTargetResult {
  viewBox: [number, number, number, number];
  preservesSpine: boolean;
  fitsBothAxes: boolean;
  usedFallback: boolean;
  framedNodeIds: string[];
}

function clampRectToBounds(
  rect: [number, number, number, number],
  bounds: [number, number, number, number],
): [number, number, number, number] {
  const [bx, by, bw, bh] = bounds;
  const w = Math.min(bw, Math.max(bw * 0.22, rect[2]));
  const h = Math.min(bh, Math.max(bh * 0.22, rect[3]));
  const x = Math.max(bx, Math.min(bx + bw - w, rect[0]));
  const y = Math.max(by, Math.min(by + bh - h, rect[1]));
  return [x, y, w, h];
}

function rectContainsBox(
  vb: [number, number, number, number],
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
): boolean {
  return (
    vb[0] <= minX + 1e-6 &&
    vb[0] + vb[2] >= maxX - 1e-6 &&
    vb[1] <= minY + 1e-6 &&
    vb[1] + vb[3] >= maxY - 1e-6
  );
}

export function computeGenealogyCameraTarget(
  scene: SvgScene,
  target: CameraTargetMode,
): CameraTargetResult {
  const [bx, by, bw, bh] = scene.viewBox;
  const aspect = bw / bh;

  if (target.kind === 'overview') {
    return {
      viewBox: [bx, by, bw, bh],
      preservesSpine: true,
      fitsBothAxes: true,
      usedFallback: false,
      framedNodeIds: [],
    };
  }

  if (target.kind === 'cluster-fan') {
    const members = scene.nodes.filter(
      (n) => n.clusterId === target.clusterId && (n.kind === 'cluster' || n.kind === 'fan-pill' || n.kind === 'fan-more'),
    );
    if (members.length === 0) {
      return {
        viewBox: [bx, by, bw, bh],
        preservesSpine: true,
        fitsBothAxes: false,
        usedFallback: true,
        framedNodeIds: [],
      };
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const n of members) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + n.w);
      maxY = Math.max(maxY, n.y + n.h);
    }
    const contentMinX = minX;
    const contentMinY = minY;
    const contentMaxX = maxX;
    const contentMaxY = maxY;
    const preserveSpine = target.preserveSpineContext !== false;
    if (preserveSpine) {
      // Keep the central golden spine (x in [-130, 130]) visibly anchored in frame
      minX = Math.min(minX, -135);
      maxX = Math.max(maxX, 135);
    }
    const pad = 70;
    const rawW = Math.max(520, maxX - minX + pad * 2);
    const rawH = Math.max(rawW / aspect, maxY - minY + pad * 2);
    const finalW = Math.max(rawW, rawH * aspect);
    const finalH = finalW / aspect;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const clamped = clampRectToBounds([cx - finalW / 2, cy - finalH / 2, finalW, finalH], scene.viewBox);
    return {
      viewBox: clamped,
      preservesSpine: preserveSpine && clamped[0] <= 0 && clamped[0] + clamped[2] >= 0,
      fitsBothAxes: rectContainsBox(clamped, contentMinX, contentMinY, contentMaxX, contentMaxY),
      usedFallback: false,
      framedNodeIds: members.map((m) => m.id),
    };
  }

  const node = scene.nodes.find((n) => n.id === target.nodeId || n.personId === target.nodeId);
  if (!node) {
    return {
      viewBox: [bx, by, bw, bh],
      preservesSpine: scene.view === 'l0',
      fitsBothAxes: false,
      usedFallback: true,
      framedNodeIds: [],
    };
  }
  const pad = target.padding ?? 180;
  const w = Math.max(bw * 0.42, node.w + pad * 2, (node.h + pad * 2) * aspect);
  const h = w / aspect;
  const cx = node.x + node.w / 2;
  const cy = node.y + node.h / 2;
  const clamped = clampRectToBounds([cx - w / 2, cy - h / 2, w, h], scene.viewBox);
  return {
    viewBox: clamped,
    preservesSpine: scene.view === 'l0' && clamped[0] <= 0 && clamped[0] + clamped[2] >= 0,
    fitsBothAxes: rectContainsBox(clamped, node.x, node.y, node.x + node.w, node.y + node.h),
    usedFallback: false,
    framedNodeIds: [node.id],
  };
}

export type SceneRankTier =
  | 'primary-anchor'
  | 'reviewed-lineage'
  | 'pending-lineage'
  | 'unconfirmed-lineage'
  | 'draft-context';

export interface RankedSceneNode {
  nodeId: string;
  personId?: string;
  rankScore: number;
  tier: SceneRankTier;
  editorialApproved: boolean;
}

/**
 * Fail-closed semantic evidence ranker:
 * - Only explicit `'editorially-reviewed'` earns `reviewed-lineage` (+20) and `editorialApproved: true`.
 * - `'relation-level-review-pending'` earns +8 and `pending-lineage`.
 * - `'mixed'`, `undefined`, or unknown/future statuses NEVER earn `reviewed-lineage` and
 *   NEVER outrank explicit `relation-level-review-pending` (+4 for `'mixed'`, 0 for absent/unknown).
 * - Layout prominence (`hero`/`spine` -> `primary-anchor`) is tracked separately from `editorialApproved`.
 */
export function rankSceneNodesByEvidence(scene: SvgScene): RankedSceneNode[] {
  const kindWeight: Record<SceneNode['kind'], number> = {
    hero: 100,
    spine: 85,
    tribe: 72,
    person: 65,
    cluster: 55,
    'gospel-step': 52,
    'group-box': 50,
    'fan-pill': 42,
    'fan-toggle': 38,
    'fan-more': 35,
    callout: 30,
  };
  const evBonus = (status?: string): number => {
    if (status === 'editorially-reviewed') return 20;
    if (status === 'relation-level-review-pending') return 8;
    if (status === 'mixed') return 4;
    if (status === 'unadmitted') return -10;
    return 0;
  };

  return scene.nodes
    .filter((n) => Boolean(n.action) && !n.disabled)
    .map((n) => {
      const editorialApproved = n.evidenceStatus === 'editorially-reviewed';
      const score = (kindWeight[n.kind] ?? 20) + evBonus(n.evidenceStatus) + (n.hero ? 10 : 0);
      const tier: SceneRankTier =
        n.kind === 'hero' || n.kind === 'spine'
          ? 'primary-anchor'
          : editorialApproved
            ? 'reviewed-lineage'
            : n.evidenceStatus === 'relation-level-review-pending'
              ? 'pending-lineage'
              : n.evidenceStatus === 'unadmitted'
                ? 'draft-context'
                : 'unconfirmed-lineage';
      return {
        nodeId: n.id,
        personId: n.personId,
        rankScore: score,
        tier,
        editorialApproved,
      };
    })
    .sort((a, b) => b.rankScore - a.rankScore || a.nodeId.localeCompare(b.nodeId));
}

export interface KinshipRelationLite {
  from: string;
  to: string;
  kind: string;
}

/**
 * Arrow-key kinship stop navigator for multi-level genealogy views:
 * - Includes both biological `'parent'` and explicit `'legal-parent'` edges (excluding `'spouse'`).
 * - Traverses transitively along the kinship DAG until reaching the nearest visible ancestor/descendant
 *   in `stops` so sparse overview levels (e.g. L0) remain 100% keyboard-navigable without flattening kinship rules.
 */
export function findRelativeStopIndex(
  stopPersonIds: readonly string[],
  relations: readonly KinshipRelationLite[],
  id: string,
  key: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | string,
): number {
  const stopIndexById = new Map<string, number>();
  stopPersonIds.forEach((pid, idx) => {
    if (!stopIndexById.has(pid)) stopIndexById.set(pid, idx);
  });

  const edges = relations.filter((r) => r.kind === 'parent' || r.kind === 'legal-parent');
  const parentsOf = new Map<string, string[]>();
  const childrenOf = new Map<string, string[]>();
  for (const e of edges) {
    if (!parentsOf.has(e.to)) parentsOf.set(e.to, []);
    parentsOf.get(e.to)!.push(e.from);
    if (!childrenOf.has(e.from)) childrenOf.set(e.from, []);
    childrenOf.get(e.from)!.push(e.to);
  }

  const nearestVisible = (adj: Map<string, string[]>): number => {
    const visited = new Set<string>([id]);
    let frontier = adj.get(id) ?? [];
    while (frontier.length > 0) {
      let bestIdx = -1;
      const nextFrontier: string[] = [];
      for (const cand of frontier) {
        if (visited.has(cand)) continue;
        visited.add(cand);
        const idx = stopIndexById.get(cand);
        if (idx !== undefined && (bestIdx < 0 || idx < bestIdx)) bestIdx = idx;
        for (const step of adj.get(cand) ?? []) {
          if (!visited.has(step)) nextFrontier.push(step);
        }
      }
      if (bestIdx >= 0) return bestIdx;
      frontier = nextFrontier;
    }
    return -1;
  };

  if (key === 'ArrowUp') return nearestVisible(parentsOf);
  if (key === 'ArrowDown') return nearestVisible(childrenOf);
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return -1;

  const parents = new Set(parentsOf.get(id) ?? []);
  const siblings = new Set<string>();
  for (const p of parents) {
    for (const c of childrenOf.get(p) ?? []) siblings.add(c);
  }
  const start = stopPersonIds.indexOf(id);
  if (start < 0) return -1;
  const step = key === 'ArrowLeft' ? -1 : 1;
  for (let i = start + step; i >= 0 && i < stopPersonIds.length; i += step) {
    if (siblings.has(stopPersonIds[i])) return i;
  }
  return -1;
}
