/**
 * Pure Genealogy Camera Framing & Semantic Evidence/Rank Ordering Helpers for TACTILE (G09).
 * Preserves L0 Messianic spine overview context when framing expanded fans or selecting nodes.
 */
import type { SceneNode, SvgScene } from './types.ts';

export type CameraTargetMode =
  | { kind: 'overview' }
  | { kind: 'focus-node'; nodeId: string; padding?: number }
  | { kind: 'cluster-fan'; clusterId: string; preserveSpineContext?: boolean };

export interface CameraTargetResult {
  viewBox: [number, number, number, number];
  preservesSpine: boolean;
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

export function computeGenealogyCameraTarget(
  scene: SvgScene,
  target: CameraTargetMode,
): CameraTargetResult {
  const [bx, by, bw, bh] = scene.viewBox;
  const aspect = bw / bh;

  if (target.kind === 'overview') {
    return { viewBox: [bx, by, bw, bh], preservesSpine: true, framedNodeIds: [] };
  }

  if (target.kind === 'cluster-fan') {
    const members = scene.nodes.filter(
      (n) => n.clusterId === target.clusterId && (n.kind === 'cluster' || n.kind === 'fan-pill' || n.kind === 'fan-more'),
    );
    if (members.length === 0) {
      return { viewBox: [bx, by, bw, bh], preservesSpine: true, framedNodeIds: [] };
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
    return {
      viewBox: clampRectToBounds([cx - finalW / 2, cy - finalH / 2, finalW, finalH], scene.viewBox),
      preservesSpine: preserveSpine && minX <= 0 && maxX >= 0,
      framedNodeIds: members.map((m) => m.id),
    };
  }

  const node = scene.nodes.find((n) => n.id === target.nodeId || n.personId === target.nodeId);
  if (!node) {
    return { viewBox: [bx, by, bw, bh], preservesSpine: scene.view === 'l0', framedNodeIds: [] };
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
    framedNodeIds: [node.id],
  };
}

export interface RankedSceneNode {
  nodeId: string;
  personId?: string;
  rankScore: number;
  tier: 'primary-anchor' | 'reviewed-lineage' | 'pending-lineage' | 'draft-context';
}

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
  const evBonus = (status?: string) =>
    status === 'editorially-reviewed' ? 20 : status === 'relation-level-review-pending' ? 8 : status === 'unadmitted' ? -10 : 12;

  return scene.nodes
    .filter((n) => Boolean(n.action) && !n.disabled)
    .map((n) => {
      const score = (kindWeight[n.kind] ?? 20) + evBonus(n.evidenceStatus) + (n.hero ? 10 : 0);
      const tier: RankedSceneNode['tier'] =
        n.kind === 'hero' || n.kind === 'spine'
          ? 'primary-anchor'
          : n.evidenceStatus === 'unadmitted'
            ? 'draft-context'
            : n.evidenceStatus === 'relation-level-review-pending'
              ? 'pending-lineage'
              : 'reviewed-lineage';
      return { nodeId: n.id, personId: n.personId, rankScore: score, tier };
    })
    .sort((a, b) => b.rankScore - a.rankScore || a.nodeId.localeCompare(b.nodeId));
}
