import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planChoreography, ChoreographyRunner } from '../src/staged.js';
import { policy, TRUE_REDUCED } from '../src/motion.js';

const clock = (() => { let t = 0; return () => (t += 10); })();

test('plan: deletion → movement → addition order, durations proportional', () => {
  const plan = planChoreography(policy({ durationMs: 400 }));
  assert.deepEqual(plan.phases.map(p => p.kind), ['deletion', 'movement', 'addition']);
  assert.deepEqual(plan.phases.map(p => p.durationMs), [100, 200, 100]);
  assert.equal(plan.reduced, false);
});

test('plan: reduced keeps the order but zero durations (true reduced-motion)', () => {
  const plan = planChoreography(TRUE_REDUCED);
  assert.deepEqual(plan.phases.map(p => p.kind), ['deletion', 'movement', 'addition']);
  assert.ok(plan.phases.every(p => p.durationMs === 0));
});

test('runner: phases fire in order and complete', () => {
  const r = new ChoreographyRunner();
  const tok = r.begin(clock);
  assert.ok(r.fire('deletion', tok, clock));
  assert.ok(r.fire('movement', tok, clock));
  assert.ok(r.fire('addition', tok, clock));
  assert.ok(r.complete(tok, clock));
  assert.deepEqual(r.events.map(e => e.kind), ['deletion', 'movement', 'addition', 'completed']);
});

test('runner: interrupt cancels pending phases (restore contract)', () => {
  const r = new ChoreographyRunner();
  const tok = r.begin(clock);
  r.fire('deletion', tok, clock);
  r.fire('movement', tok, clock);
  assert.equal(r.interrupt(clock), true);
  assert.ok(!r.fire('addition', tok, clock), 'stale phase must not apply');
  assert.deepEqual(r.events.map(e => e.kind), ['deletion', 'movement', 'interrupted']);
});

test('runner: reentrancy — begin() interrupts the previous run', () => {
  const r = new ChoreographyRunner();
  const t1 = r.begin(clock);
  r.fire('deletion', t1, clock);
  const t2 = r.begin(clock);
  assert.ok(!r.fire('movement', t1, clock), 'old token is stale');
  assert.ok(r.fire('movement', t2, clock));
  assert.equal(r.events[0].kind, 'movement', 'log reset for the new run');
});

test('runner: interrupt on idle is a no-op, double interrupt safe', () => {
  const r = new ChoreographyRunner();
  assert.equal(r.interrupt(clock), false);
  const tok = r.begin(clock);
  r.fire('deletion', tok, clock);
  assert.equal(r.interrupt(clock), true);
  assert.equal(r.interrupt(clock), false);
});

test('runner: complete then interrupt is inert', () => {
  const r = new ChoreographyRunner();
  const tok = r.begin(clock);
  r.fire('deletion', tok, clock);
  assert.ok(r.complete(tok, clock));
  assert.equal(r.interrupt(clock), false);
  assert.ok(!r.complete(tok, clock), 'double complete rejected');
});
