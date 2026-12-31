// Reversible level state machine L0 <-> L1 <-> detail <-> chain.
// Interaction contract H1–H7 mapped to states; intents may cancel in-flight
// transitions (reentrancy) — the scheduler token guard makes stale frames inert.
import { TransitionScheduler } from './motion.js';

export type Level = 'l0' | 'l1' | 'detail' | 'chain';
export type Intent = 'expand' | 'collapse' | 'select' | 'deselect' | 'openChain' | 'closeChain' | 'back';

export interface DispatchResult {
  from: Level;
  to: Level;
  changed: boolean;
  /** transition identity a renderer can bind camera work to */
  transition: 'to-l1' | 'to-l0' | 'to-detail' | 'to-l0-detail' | 'to-chain' | 'to-l1-chain' | 'pop' | null;
  /** true when an in-flight transition was invalidated by this dispatch */
  cancelled: boolean;
}

const EDGES: Record<Level, Partial<Record<Intent, { to: Level; transition: DispatchResult['transition'] }>>> = {
  l0:     { expand: { to: 'l1', transition: 'to-l1' }, select: { to: 'detail', transition: 'to-detail' } },
  l1:     { collapse: { to: 'l0', transition: 'to-l0' }, select: { to: 'detail', transition: 'to-detail' }, openChain: { to: 'chain', transition: 'to-l1-chain' } },
  detail: { deselect: { to: 'l1', transition: 'to-l0-detail' }, collapse: { to: 'l0', transition: 'to-l0' }, openChain: { to: 'chain', transition: 'to-chain' } },
  chain:  { closeChain: { to: 'l1', transition: 'to-l1-chain' }, collapse: { to: 'l0', transition: 'to-l0' }, back: { to: 'l1', transition: 'to-l1-chain' } },
};

export class LevelMachine {
  private level: Level = 'l0';
  private history: Level[] = [];
  readonly scheduler = new TransitionScheduler();

  get current(): Level { return this.level; }

  dispatch(intent: Intent): DispatchResult {
    const from = this.level;
    if (intent === 'back') {
      const prev = this.history.pop();
      if (prev === undefined) return { from, to: from, changed: false, transition: null, cancelled: false };
      this.scheduler.cancelAll();
      this.level = prev;
      return { from, to: prev, changed: true, transition: 'pop', cancelled: true };
    }
    const edge = EDGES[from][intent];
    if (!edge) return { from, to: from, changed: false, transition: null, cancelled: false };
    // Reentrancy: any new level move invalidates in-flight frames.
    this.scheduler.cancelAll();
    this.history.push(from);
    this.level = edge.to;
    return { from, to: edge.to, changed: true, transition: edge.transition, cancelled: true };
  }

  /** Escape contract: chain -> detail-level context -> l1 -> l0. */
  escape(): DispatchResult {
    if (this.level === 'chain') return this.dispatch('closeChain');
    if (this.level === 'detail') return this.dispatch('deselect');
    return this.dispatch('collapse');
  }
}
