// Explicit interpolation with epoch-based cancellation/reentrancy.
// Decision (see README: View Transition vs explicit interpolation): explicit
// interpolation is the base driver — it keeps the 0px anchor contract measurable,
// runs without a DOM, and gives true reduced-motion (zero-step, no tween).
// A View Transition driver can be slotted in later behind the same token guard.
import type { Camera } from './camera.js';
import { lerpCamera } from './camera.js';

export type Easing = (t: number) => number;
export const easeInOutCubic: Easing = t =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export interface MotionPolicy {
  reduced: boolean;      // true reduced-motion: single step, no interpolation
  durationMs: number;    // nominal duration; ignored when reduced
  frames: number;        // planned frame count; 1 when reduced
  easing: Easing;
}

export const TRUE_REDUCED: MotionPolicy = { reduced: true, durationMs: 0, frames: 1, easing: t => t };

export function policy(opts: Partial<MotionPolicy> & { reduced?: boolean } = {}): MotionPolicy {
  if (opts.reduced) return TRUE_REDUCED;
  return {
    reduced: false,
    durationMs: opts.durationMs ?? 420,
    frames: opts.frames ?? 24,
    easing: opts.easing ?? easeInOutCubic,
  };
}

export interface Transition<T> {
  token: number;
  frames: T[];        // precomputed; [to] when reduced
  reduced: boolean;
}

/**
 * Drives transitions with a monotonic epoch. Starting a new transition
 * invalidates all earlier tokens (reentrancy: rapid expand/collapse/expand
 * ends in the latest state, stale frames can never be applied).
 */
export class TransitionScheduler {
  private epoch = 0;
  private live = 0;

  start<T>(from: T, to: T, lerp: (a: T, b: T, t: number) => T, p: MotionPolicy = policy()): Transition<T> {
    this.epoch += 1;
    this.live = this.epoch;
    const n = p.reduced ? 1 : Math.max(2, p.frames);
    const frames: T[] = [];
    for (let i = 1; i <= n; i++) {
      const t = p.reduced ? 1 : p.easing(i / n);
      frames.push(lerp(from, to, t));
    }
    return { token: this.epoch, frames, reduced: p.reduced };
  }

  /** True only for the newest transition. */
  isLive(token: number): boolean { return token === this.live; }

  /** Cancel in-flight work: every issued token becomes stale. */
  cancelAll(): void { this.epoch += 1; this.live = this.epoch; }
}

export function startCameraTransition(
  scheduler: TransitionScheduler, from: Camera, to: Camera, p?: MotionPolicy,
): Transition<Camera> {
  return scheduler.start(from, to, lerpCamera, p);
}
