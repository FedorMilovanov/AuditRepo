import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LevelMachine } from '../src/machine.js';

test('expand → select → openChain walk', () => {
  const m = new LevelMachine();
  assert.equal(m.current, 'l0');
  assert.equal(m.dispatch('expand').to, 'l1');
  assert.equal(m.dispatch('select').to, 'detail');
  assert.equal(m.dispatch('openChain').to, 'chain');
});

test('history is reversible via back()', () => {
  const m = new LevelMachine();
  m.dispatch('expand'); m.dispatch('select');
  assert.equal(m.dispatch('back').to, 'l1');
  assert.equal(m.dispatch('back').to, 'l0');
  assert.equal(m.dispatch('back').changed, false);   // bottom of history
});

test('escape ladder: chain → detail context → l1 → l0', () => {
  const m = new LevelMachine();
  m.dispatch('expand'); m.dispatch('select'); m.dispatch('openChain');
  assert.equal(m.escape().to, 'l1');
  m.dispatch('select');
  assert.equal(m.escape().to, 'l1');
  assert.equal(m.escape().to, 'l0');
});

test('invalid intents are no-ops', () => {
  const m = new LevelMachine();
  const r = m.dispatch('closeChain');
  assert.equal(r.changed, false);
  assert.equal(r.transition, null);
});

test('level moves cancel in-flight frames (reentrancy)', () => {
  const m = new LevelMachine();
  const a = m.dispatch('expand');
  assert.equal(a.cancelled, true);          // first move still reports scheduler reset
  const tok = m.scheduler.start(0, 1, (x: number, y: number, t: number) => x + (y - x) * t);
  const b = m.dispatch('collapse');
  assert.equal(b.cancelled, true);
  assert.ok(!m.scheduler.isLive(tok.token), 'stale transition must be inert');
});

test('rapid expand/collapse/expand lands in l1 consistently', () => {
  const m = new LevelMachine();
  m.dispatch('expand'); m.dispatch('collapse'); m.dispatch('expand');
  assert.equal(m.current, 'l1');
});
