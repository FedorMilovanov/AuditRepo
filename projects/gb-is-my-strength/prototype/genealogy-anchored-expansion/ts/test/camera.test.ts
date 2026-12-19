import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  worldToScreen, screenToWorld, cameraKeepingAnchor, lerpCamera,
  panByScreen, zoomAtScreenPoint,
} from '../src/camera.js';

const V = { w: 1440, h: 1000 };

test('world ↔ screen round trip', () => {
  const c = { x: 30, y: -12, k: 0.62 };
  const p = { x: 338, y: 0 };
  const s = worldToScreen(c, p, V);
  const back = screenToWorld(c, s, V);
  assert.ok(Math.abs(back.x - p.x) < 1e-9 && Math.abs(back.y - p.y) < 1e-9);
});

test('cameraKeepingAnchor is exact (0px contract)', () => {
  const anchorWorld = { x: 338, y: 0 };
  const anchorScreen = { x: 720, y: 500 };
  for (const k of [0.55, 0.9, 1.12, 2]) {
    const cam = cameraKeepingAnchor(anchorWorld, anchorScreen, k, V);
    const s = worldToScreen(cam, anchorWorld, V);
    assert.equal(s.x, anchorScreen.x);
    assert.equal(s.y, anchorScreen.y);
  }
});

test('lerpCamera endpoints', () => {
  const a = { x: 0, y: 0, k: 1 }, b = { x: 10, y: -4, k: 2 };
  assert.deepEqual(lerpCamera(a, b, 0), a);
  const end = lerpCamera(a, b, 1);
  assert.ok(Math.abs(end.x - 10) < 1e-12 && Math.abs(end.k - 2) < 1e-12);
});

test('panByScreen moves by pixels/k', () => {
  const c = { x: 0, y: 0, k: 2 };
  const c2 = panByScreen(c, 100, -50);
  assert.equal(c2.x, -50);
  assert.equal(c2.y, 25);
});

test('zoomAtScreenPoint keeps the cursor world point fixed', () => {
  const Vm = { w: 390, h: 844 };
  const c = { x: 0, y: 581, k: 0.55 };
  const cursor = { x: 120, y: 300 };
  const before = screenToWorld(c, cursor, Vm);
  const c2 = zoomAtScreenPoint(c, cursor, 1.6, Vm);
  const after = screenToWorld(c2, cursor, Vm);
  assert.ok(Math.abs(after.x - before.x) < 1e-9 && Math.abs(after.y - before.y) < 1e-9);
  assert.equal(c2.k, 0.55 * 1.6);
});

test('zoom clamps to minK/maxK', () => {
  const c = { x: 0, y: 0, k: 60 };
  const c2 = zoomAtScreenPoint(c, { x: 0, y: 0 }, 2, V, 0.05, 64);
  assert.equal(c2.k, 64);
});
