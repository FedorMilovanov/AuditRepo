import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screenToWorld, panByScreen } from '../src/camera.js';
import {
  pinchStep, dist, mid, beginGesture, moveGesture, endGesture, GESTURE_REDUCED_RULE,
} from '../src/touch.js';
import type { Camera, Viewport } from '../src/camera.js';

const cam: Camera = { x: 100, y: -50, k: 1.5 };
const v: Viewport = { w: 1200, h: 800 };

test('pinch: world point under midpoint is invariant (0px drift), unclamped', () => {
  const prev = { a: { x: 400, y: 300 }, b: { x: 500, y: 380 } };
  const next = { a: { x: 380, y: 280 }, b: { x: 560, y: 420 } }; // zoom in + pan
  const w0 = screenToWorld(cam, mid(prev), v);
  const out = pinchStep(cam, prev, next, v);
  const w1 = screenToWorld(out, mid(next), v);
  assert.ok(Math.abs(w1.x - w0.x) < 1e-9 && Math.abs(w1.y - w0.y) < 1e-9);
  assert.ok(Math.abs(out.k - cam.k * (dist(next) / dist(prev))) < 1e-9);
});

test('pinch: invariant holds at the zoom clamp (anchor uses applied k)', () => {
  const prev = { a: { x: 300, y: 300 }, b: { x: 700, y: 700 } };
  const next = { a: { x: 320, y: 320 }, b: { x: 1180, y: 1180 } }; // huge ratio
  const w0 = screenToWorld(cam, mid(prev), v);
  const out = pinchStep(cam, prev, next, v, 0.05, 3);
  assert.equal(out.k, 3, 'k clamped to maxK');
  const w1 = screenToWorld(out, mid(next), v);
  assert.ok(Math.abs(w1.x - w0.x) < 1e-9 && Math.abs(w1.y - w0.y) < 1e-9);
});

test('pinch: equal distances + moving midpoint = pure pan', () => {
  const prev = { a: { x: 300, y: 300 }, b: { x: 500, y: 500 } };
  const next = { a: { x: 310, y: 290 }, b: { x: 510, y: 490 } };
  const out = pinchStep(cam, prev, next, v);
  assert.equal(out.k, cam.k);
  assert.equal(out.x, cam.x - 10 / cam.k);
  assert.equal(out.y, cam.y + 10 / cam.k);
});

test('panByScreen (camera.ts): px / zoom', () => {
  const out = panByScreen(cam, 30, -15);
  assert.equal(out.x, cam.x - 20);
  assert.equal(out.y, cam.y + 10);
});

test('gesture epoch: stale move rejected, fresh move applied, end kills the gesture', () => {
  const prev = { a: { x: 300, y: 300 }, b: { x: 500, y: 500 } };
  const next = { a: { x: 310, y: 310 }, b: { x: 510, y: 510 } };
  let st = beginGesture({ epoch: 0, active: false, last: null }, prev);
  const epoch = st.epoch;
  const stale = moveGesture(st, cam, next, epoch - 1, v);
  assert.equal(stale.applied, null);
  assert.equal(stale.reason, 'stale');
  const fresh = moveGesture(st, cam, next, epoch, v);
  assert.ok(fresh.applied);
  st = endGesture(fresh.state);
  const afterEnd = moveGesture(st, cam, next, epoch, v);
  assert.equal(afterEnd.applied, null);
  assert.equal(afterEnd.reason, 'inactive');
});

test('GESTURE_REDUCED_RULE documents direct-manipulation semantics', () => {
  assert.ok(GESTURE_REDUCED_RULE.includes('direct manipulation'));
  assert.ok(GESTURE_REDUCED_RULE.includes('not applicable'));
});
