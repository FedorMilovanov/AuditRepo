// InteractionBarrier — cross-modal interruption & continuity contract.
// Hole this closes: reentrancy was covered WITHIN each modality (gesture epochs,
// choreography epochs, transition tokens) but not ACROSS them — e.g. a pan begun
// during a staged expansion, or a stale pinch-move after Back/level-change.
// Contract (pure, host-agnostic):
//   1. ONE global epoch; every level change / cancel bumps it (invalidateAll).
//   2. While a choreography is active, direct-manipulation ops (pan/zoom/pinch)
//      are DEFERRED, not dropped and not applied mid-phase — the measured
//      "0px anchor drift" contract assumes a frozen camera during the choreography.
//   3. Settle flushes deferred ops ONLY if their epoch is still current.
//   4. Cancel (ESC) is never deferred — it interrupts immediately.
//   5. Stale-epoch moves are rejected across modalities (ghost fingers, ghost drags).

export type OpKind = 'pan' | 'zoom' | 'pinch';
export type BarrierMode = 'idle' | 'choreography' | 'transition';

export interface DeferredOp { op: OpKind; epoch: number; apply: () => void }

export interface BarrierSnapshot {
  mode: BarrierMode;
  epoch: number;
  deferredCount: number;
}

export class InteractionBarrier {
  private mode: BarrierMode = 'idle';
  private epoch = 0;
  private deferred: DeferredOp[] = [];

  get currentEpoch(): number { return this.epoch; }
  snapshot(): BarrierSnapshot {
    return { mode: this.mode, epoch: this.epoch, deferredCount: this.deferred.length };
  }

  /** Level change / Back / any navigation: bump epoch, drop deferred, force idle. */
  invalidateAll(): number {
    this.epoch += 1;
    this.deferred = [];
    this.mode = 'idle';
    return this.epoch;
  }

  /** Begin a choreography (staged expand) or transition; returns its epoch.
   *  Does NOT bump the navigation epoch: in-flight direct manipulation DEFERS
   *  across a choreography (it dies only across navigation — invalidateAll). */
  begin(mode: Exclude<BarrierMode, 'idle'>): number {
    this.mode = mode;
    return this.epoch;
  }

  /** Choreography finished naturally: flush deferred ops of the CURRENT epoch.
   *  The `d.epoch === this.epoch` filter is defensive: `invalidateAll`/`cancel`
   *  clear deferred first, so no public path currently leaves a stale op here —
   *  kept as the guarantee if future paths defer across epochs (observed by
   *  CONTOUR-08 Y14 review; belt-and-braces by design, not dead behaviour). */
  settle(): void {
    this.mode = 'idle';
    const ops = this.deferred;
    this.deferred = [];
    for (const d of ops) if (d.epoch === this.epoch) d.apply();
  }

  /** Cancel (ESC) — never deferred: drops deferred, back to idle, epoch bumped. */
  cancel(): number {
    return this.invalidateAll();
  }

  /**
   * Offer a direct-manipulation op. The barrier owns execution:
   *   'applied'  — barrier idle and epoch current → op has been run now;
   *   'deferred' — choreography active → op will run at settle if still current;
   *   'stale'    — caller's epoch is not current → ghost input, rejected, not run.
   */
  offer(op: OpKind, epoch: number, apply: () => void): 'applied' | 'deferred' | 'stale' {
    if (epoch !== this.epoch) return 'stale';
    if (this.mode === 'choreography') {
      this.deferred.push({ op, epoch, apply });
      return 'deferred';
    }
    apply();
    return 'applied';
  }
}
