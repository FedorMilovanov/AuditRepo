// Staged animation choreography: deletion → movement → addition (H2 contract;
// Bach et al., Staged Animation arXiv:2009.02005 — preserve the mental map by
// ordering: decorative fan disappears → camera moves → nodes/edges appear).
// Transferable planner + interruption/reentrancy semantics. The host drives
// timing (renderer: setTimeout; tests: direct calls) — the module stays pure.
import { TransitionScheduler } from './motion.js';
import type { MotionPolicy } from './motion.js';

export type PhaseKind = 'deletion' | 'movement' | 'addition';
export interface Phase { kind: PhaseKind; durationMs: number }
export interface ChoreographyPlan { phases: Phase[]; reduced: boolean }

/**
 * Phase durations as fractions of the policy duration. True reduced-motion is
 * still three zero-length phases — the ORDER is preserved, the tween is not.
 */
export function planChoreography(p: MotionPolicy): ChoreographyPlan {
  const d = p.reduced ? 0 : p.durationMs;
  return {
    phases: [
      { kind: 'deletion', durationMs: Math.round(d * 0.25) },
      { kind: 'movement', durationMs: Math.round(d * 0.5) },
      { kind: 'addition', durationMs: Math.round(d * 0.25) },
    ],
    reduced: p.reduced,
  };
}

export interface ChoreographyEvent { kind: PhaseKind | 'interrupted' | 'completed'; at: number }

/**
 * Runs a staged plan with a monotonic epoch. `fire` calls from a stale run are
 * rejected (reentrancy); `interrupt` cancels the pending phases and marks the
 * log — the host then restores the pre-run state (restore contract).
 */
export class ChoreographyRunner {
  private epoch = 0;
  private log: ChoreographyEvent[] = [];
  private finished = false;

  constructor(readonly scheduler: TransitionScheduler = new TransitionScheduler()) {}

  /** Begin a run; any previous run is interrupted first. Returns the run token. */
  begin(clock: () => number): number {
    this.interrupt(clock);
    this.epoch += 1;
    this.log = [];
    this.finished = false;
    return this.epoch;
  }

  /** Host calls when a phase executes. False = stale run, must not apply. */
  fire(kind: PhaseKind, token: number, clock: () => number): boolean {
    if (token !== this.epoch || this.finished) return false;
    this.log.push({ kind, at: clock() });
    return true;
  }

  complete(token: number, clock: () => number): boolean {
    if (token !== this.epoch || this.finished) return false;
    this.finished = true;
    this.log.push({ kind: 'completed', at: clock() });
    return true;
  }

  /** Cancel pending phases. True when an unfinished run was cancelled. */
  interrupt(clock: () => number): boolean {
    this.epoch += 1;
    this.scheduler.cancelAll();
    if (this.finished || this.log.length === 0) return false;
    this.log.push({ kind: 'interrupted', at: clock() });
    this.finished = true;
    return true;
  }

  get events(): readonly ChoreographyEvent[] { return this.log; }
}
