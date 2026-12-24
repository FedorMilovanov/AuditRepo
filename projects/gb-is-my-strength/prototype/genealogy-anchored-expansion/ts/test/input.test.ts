import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keyAction, applyGesture, captureFocus, focusReturnPlan } from '../src/input.js';

const V = { w: 390, h: 844 };

test('keyboard map: Escape returns, Enter/Space toggle', () => {
  assert.equal(keyAction('Escape'), 'back');
  assert.equal(keyAction('Enter'), 'toggle');
  assert.equal(keyAction(' '), 'toggle');
  assert.equal(keyAction('a'), 'none');
});

test('touch and mouse share gesture math (pan + cursor zoom)', () => {
  const cam = { x: 0, y: 0, k: 1 };
  const panned = applyGesture(cam, { kind: 'pan', dx: 40, dy: -10 }, V);
  assert.deepEqual(panned, { x: -40, y: 10, k: 1 });
  const zoomed = applyGesture(cam, { kind: 'zoom', at: { x: 100, y: 100 }, factor: 2 }, V);
  assert.equal(zoomed.k, 2);
  const tapped = applyGesture(cam, { kind: 'tap', at: { x: 5, y: 5 } }, V);
  assert.deepEqual(tapped, cam);
});

test('focus returns to the topmost surviving id', () => {
  const before = captureFocus('judah-card', ['some-node', null, 'other']);
  const plan = focusReturnPlan(before, id => id === 'some-node' || id === 'judah-card');
  assert.equal(plan.restore, 'judah-card');
  const plan2 = focusReturnPlan(before, id => id === 'other');
  assert.equal(plan2.restore, 'other');
  const plan3 = focusReturnPlan(before, () => false);
  assert.equal(plan3.restore, null);
});
