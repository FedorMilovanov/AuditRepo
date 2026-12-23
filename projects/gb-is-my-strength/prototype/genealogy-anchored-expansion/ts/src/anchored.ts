// Anchored camera planning: every level/sequence change keeps an anchor world
// point fixed at a screen point — the measured 0px contract (H1–H7 receipts).
import type { Camera, Vec2, Viewport } from './camera.js';
import { cameraKeepingAnchor, worldToScreen } from './camera.js';

export interface AnchorPlan {
  from: Camera;
  to: Camera;
  anchorWorld: Vec2;
  anchorScreen: Vec2;
}

/**
 * Plan a zoom that keeps anchorWorld at anchorScreen (the camera context is
 * preserved across family/sequence changes: same anchor, only k changes).
 */
export function planAnchoredZoom(
  from: Camera, anchorWorld: Vec2, anchorScreen: Vec2, kTo: number, v: Viewport,
): AnchorPlan {
  return { from, to: cameraKeepingAnchor(anchorWorld, anchorScreen, kTo, v), anchorWorld, anchorScreen };
}

/** Camera after a family/sequence switch: same zoom, same anchor — zero drift. */
export function preserveCameraForSwitch(camera: Camera, anchorWorld: Vec2, anchorScreen: Vec2, v: Viewport): AnchorPlan {
  return planAnchoredZoom(camera, anchorWorld, anchorScreen, camera.k, v);
}

/**
 * Radial ladder targets used by the mobile L1 layout (measured contract:
 * x = cx - 100 + col*200, y = cy + 115 + row*70 in world units).
 */
export function ladderTargets(origin: Vec2, count: number, cols = 2, dx = 200, dy = 70): Vec2[] {
  const out: Vec2[] = [];
  for (let i = 0; i < count; i++) {
    const col = i % cols, row = Math.floor(i / cols);
    out.push({ x: origin.x - 100 + col * dx, y: origin.y + 115 + row * dy });
  }
  return out;
}

/** Invariant helper used by tests: residual drift of an anchor after applying a plan. */
export function anchorDriftPx(plan: AnchorPlan, v: Viewport): number {
  const s = worldToScreen(plan.to, plan.anchorWorld, v);
  return Math.hypot(s.x - plan.anchorScreen.x, s.y - plan.anchorScreen.y);
}
