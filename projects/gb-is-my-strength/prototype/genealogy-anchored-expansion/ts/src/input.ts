// Keyboard / pointer / touch mapping + focus return contract.
// Touch and mouse share the same anchored math — only the delta source differs.
import type { Camera, Vec2, Viewport } from './camera.js';
import { panByScreen, zoomAtScreenPoint } from './camera.js';

export type KeyAction = 'back' | 'toggle' | 'confirm' | 'zoomIn' | 'zoomOut' | 'none';

export function keyAction(key: string): KeyAction {
  switch (key) {
    case 'Escape': return 'back';
    case 'Enter':
    case ' ': return 'toggle';
    case '+':
    case '=': return 'zoomIn';
    case '-':
    case '_': return 'zoomOut';
    default: return 'none';
  }
}

export interface PanGesture { kind: 'pan'; dx: number; dy: number }
export interface ZoomGesture { kind: 'zoom'; at: Vec2; factor: number }
export interface TapGesture { kind: 'tap'; at: Vec2 }
export type Gesture = PanGesture | ZoomGesture | TapGesture;

/** Apply a pointer/touch gesture to a camera (mouse, pen and touch identical). */
export function applyGesture(camera: Camera, g: Gesture, v: Viewport, minK?: number, maxK?: number): Camera {
  if (g.kind === 'pan') return panByScreen(camera, g.dx, g.dy);
  if (g.kind === 'zoom') return zoomAtScreenPoint(camera, g.at, g.factor, v, minK, maxK);
  return camera;
}

/**
 * Focus return contract: capture focus ids before a transition; afterwards the
 * caller restores the topmost surviving id (anchor keeps keyboard context).
 */
export interface FocusState { activeId: string | null; stack: (string | null)[] }

export function captureFocus(activeId: string | null, stack: (string | null)[] = []): FocusState {
  return { activeId, stack: stack.filter((s): s is string => s !== null) };
}

export function focusReturnPlan(before: FocusState, survives: (id: string) => boolean): { restore: string | null } {
  const candidates = [before.activeId, ...before.stack].filter((s): s is string => s !== null);
  for (const id of candidates) if (survives(id)) return { restore: id };
  return { restore: null };
}
