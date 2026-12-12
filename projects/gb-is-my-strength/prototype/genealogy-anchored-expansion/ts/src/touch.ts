// Touch gestures — direct manipulation over the SAME camera invariants as the
// explicit driver (screen = (world - camera) * k + viewport/2). Gestures are
// 1:1 with the finger: there is NO interpolation, so the reduced-motion policy
// does not apply (contrast with command animations — GESTURE_REDUCED_RULE).
// All functions are pure; the host wires real touch events. Reentrancy uses
// epoch tokens — the same token-guard family as ChoreographyRunner and
// TransitionScheduler. Pan lives in camera.ts (panByScreen); this module adds
// the two-finger pinch and the gesture state machine.

import {
  Camera, Vec2, Viewport, screenToWorld, cameraKeepingAnchor,
} from './camera.js';

/** Direct manipulation runs 1:1 with the finger; nothing is animated. */
export const GESTURE_REDUCED_RULE =
  'gestures are direct manipulation: no interpolation frames, reduced-motion gate not applicable (probe-free, by construction)';

export interface TouchPair { a: Vec2; b: Vec2 }

export function dist(p: TouchPair): number {
  return Math.hypot(p.b.x - p.a.x, p.b.y - p.a.y);
}

export function mid(p: TouchPair): Vec2 {
  return { x: (p.a.x + p.b.x) / 2, y: (p.a.y + p.b.y) / 2 };
}

/**
 * One pinch step: zoom by dist(next)/dist(prev) about the moving midpoint and
 * pan so the world point that was under `mid(prev)` ends exactly under
 * `mid(next)`. Zoom is clamped (minK..maxK); cameraKeepingAnchor uses the
 * APPLIED k, so the invariant holds even at the clamp (same semantics as
 * zoomAtScreenPoint). Invariant measured by tests: 0px.
 */
export function pinchStep(
  cam: Camera, prev: TouchPair, next: TouchPair,
  v: Viewport, minK = 0.05, maxK = 64,
): Camera {
  const d0 = dist(prev);
  const d1 = dist(next);
  const ratio = d0 > 0 ? d1 / d0 : 1;
  const k = Math.min(maxK, Math.max(minK, cam.k * ratio));
  const anchorWorld = screenToWorld(cam, mid(prev), v);
  return cameraKeepingAnchor(anchorWorld, mid(next), k, v);
}

export interface GestureState {
  epoch: number;
  active: boolean;
  last: TouchPair | null;
}

export function beginGesture(state: GestureState, pair: TouchPair): GestureState {
  return { epoch: state.epoch + 1, active: true, last: pair };
}

export interface GestureMove { applied: Camera | null; reason?: 'stale' | 'inactive'; state: GestureState }

/**
 * Apply a pinch step guarded by the gesture epoch: a move that belongs to a
 * finished/older gesture is rejected (`applied: null, reason: 'stale'`), so
 * ghost fingers cannot move the camera after endGesture — the touch analogue
 * of stale-fire rejection in ChoreographyRunner.
 */
export function moveGesture(
  state: GestureState,
  cam: Camera,
  pair: TouchPair,
  epoch: number,
  v: Viewport,
): GestureMove {
  if (!state.active || state.last === null) return { applied: null, reason: 'inactive', state };
  if (epoch !== state.epoch) return { applied: null, reason: 'stale', state };
  const nextCam = pinchStep(cam, state.last, pair, v);
  return { applied: nextCam, state: { ...state, last: pair } };
}

export function endGesture(state: GestureState): GestureState {
  return { ...state, active: false, last: null };
}
