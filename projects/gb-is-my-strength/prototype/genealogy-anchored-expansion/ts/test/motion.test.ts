import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TransitionScheduler, policy, TRUE_REDUCED, easeInOutCubic, startCameraTransition,
} from '../src/motion.js';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

test('true reduced-motion: single frame, lands exactly on target', () => {
  const sch = new TransitionScheduler();
  const tr = sch.start(0, 10, lerp, TRUE_REDUCED);
  assert.equal(tr.reduced, true);
  assert.equal(tr.frames.length, 1);
  assert.equal(tr.frames[0], 10);
});

test('interpolated policy: monotonic frames with easing bounds', () => {
  const sch = new TransitionScheduler();
  const tr = sch.start(0, 1, lerp, policy({ frames: 12 }));
  assert.equal(tr.frames.length, 12);
  assert.equal(tr.frames.at(-1), 1);
  for (let i = 1; i < tr.frames.length; i++) assert.ok(tr.frames[i] >= tr.frames[i - 1]);
});

test('reentrancy: a new transition invalidates earlier tokens', () => {
  const sch = new TransitionScheduler();
  const a = sch.start(0, 1, lerp);
  assert.ok(sch.isLive(a.token));
  const b = sch.start(1, 0, lerp);
  assert.ok(!sch.isLive(a.token), 'stale token must not be live');
  assert.ok(sch.isLive(b.token));
});

test('cancelAll invalidates everything in flight', () => {
  const sch = new TransitionScheduler();
  const a = sch.start(0, 1, lerp);
  sch.cancelAll();
  assert.ok(!sch.isLive(a.token));
});

test('rapid expand/collapse/expand ends on the newest target (ghost-free)', () => {
  const sch = new TransitionScheduler();
  const t1 = sch.start(0, 1, lerp);          // expand
  const t2 = sch.start(1, 0, lerp);          // collapse
  const t3 = sch.start(0, 1, lerp);          // expand again
  const applied: number[] = [];
  for (const tr of [t1, t2, t3]) {
    if (!sch.isLive(tr.token)) continue;     // renderer guard
    applied.push(tr.frames.at(-1)!);
  }
  assert.deepEqual(applied, [1]);
});

test('camera transition preserves endpoints', () => {
  const sch = new TransitionScheduler();
  const from = { x: 0, y: 0, k: 1 }, to = { x: 100, y: 50, k: 2 };
  const tr = startCameraTransition(sch, from, to, policy({ frames: 8 }));
  const last = tr.frames.at(-1)!;
  assert.ok(Math.abs(last.x - 100) < 1e-9 && Math.abs(last.k - 2) < 1e-9);
});

test('easing endpoints', () => {
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(1), 1);
});
