import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InteractionBarrier } from '../src/barrier.js';

test('choreography defers pan/zoom/pinch; settle flushes current-epoch ops in order', () => {
  const b = new InteractionBarrier();
  const log: string[] = [];
  const e = b.begin('choreography');
  assert.equal(b.offer('pan', e, () => log.push('pan')), 'deferred');
  assert.equal(b.offer('zoom', e, () => log.push('zoom')), 'deferred');
  assert.deepEqual(log, [], 'nothing applied mid-choreography');
  b.settle();
  assert.deepEqual(log, ['pan', 'zoom'], 'flushed in offer order at settle');
  assert.equal(b.snapshot().deferredCount, 0);
});

test('invalidateAll (Back/level change) bumps epoch and drops deferred ops', () => {
  const b = new InteractionBarrier();
  const log: string[] = [];
  const e = b.begin('choreography');
  b.offer('pan', e, () => log.push('pan'));
  const e2 = b.invalidateAll();
  assert.ok(e2 > e, 'epoch is monotonic');
  b.settle();
  assert.deepEqual(log, [], 'deferred op dropped by invalidate');
});

test('stale-epoch moves rejected across modalities (ghost drag/finger)', () => {
  const b = new InteractionBarrier();
  const log: string[] = [];
  const gestureEpoch = b.currentEpoch; // gesture begun before navigation
  b.invalidateAll();                    // Back pressed
  assert.equal(b.offer('pinch', gestureEpoch, () => log.push('pinch')), 'stale');
  assert.deepEqual(log, []);
});

test('cancel (ESC) is never deferred — interrupts immediately', () => {
  const b = new InteractionBarrier();
  const log: string[] = [];
  const e = b.begin('choreography');
  b.offer('pan', e, () => log.push('pan'));
  b.cancel();                            // ESC mid-choreography
  b.settle();
  assert.deepEqual(log, [], 'cancel drops deferred; no late application');
  assert.equal(b.snapshot().mode, 'idle');
});

test('idle ops apply immediately; double-settle is idempotent', () => {
  const b = new InteractionBarrier();
  const log: string[] = [];
  const e = b.currentEpoch;
  assert.equal(b.offer('pan', e, () => log.push('pan')), 'applied');
  b.settle();
  b.settle();
  assert.deepEqual(log, ['pan']);
});

test('transition mode: ops apply immediately (direct manipulation is user-driven)', () => {
  const b = new InteractionBarrier();
  const log: string[] = [];
  const e = b.begin('transition');
  assert.equal(b.offer('pan', e, () => log.push('pan')), 'applied');
  b.invalidateAll();
  assert.equal(b.offer('pan', e, () => log.push('late')), 'stale');
  assert.deepEqual(log, ['pan']);
});

test('Y14e counterexamples (CONTOUR-08): stale-before-second-choreography + double begin -> single flush', () => {
  const b = new InteractionBarrier();
  const log: string[] = [];
  // stale epoch captured before a SECOND choreography
  const old = b.begin('choreography');
  b.invalidateAll();
  b.begin('choreography');
  assert.equal(b.offer('pan', old, () => log.push('stale-run')), 'stale', 'old epoch is stale even inside the new choreography');
  // double begin without settle -> exactly one flush, no double apply
  const e = b.currentEpoch;
  b.settle(); // implicit first choreography settles here (mode idle)
  b.begin('choreography');
  b.offer('pan', e, () => log.push('a'));
  b.begin('choreography'); // second begin WITHOUT settle
  b.offer('pan', e, () => log.push('b'));
  b.settle();
  assert.deepEqual(log, ['a', 'b'], 'one flush only — each op applied exactly once');
});
