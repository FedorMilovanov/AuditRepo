import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planAnchoredZoom, preserveCameraForSwitch, ladderTargets, anchorDriftPx } from '../src/anchored.js';

const DESKTOP = { w: 1440, h: 1000 };
const MOBILE = { w: 390, h: 844 };

test('anchored zoom keeps anchor at 0px in desktop and mobile viewports', () => {
  for (const v of [DESKTOP, MOBILE]) {
    const from = { x: 130, y: 654, k: 0.62 };
    const anchorWorld = { x: 338, y: 0 };        // Judah at L1
    const anchorScreen = { x: v.w / 2 + 40, y: v.h / 2 - 20 };
    const plan = planAnchoredZoom(from, anchorWorld, anchorScreen, 1.12, v);
    assert.equal(anchorDriftPx(plan, v), 0);
  }
});

test('family/sequence switch preserves camera context exactly', () => {
  const v = DESKTOP;
  const camera = { x: 0, y: 643, k: 1.12 };
  const anchorWorld = { x: 338, y: 0 };
  const anchorScreen = { x: 700, y: 420 };
  const plan = preserveCameraForSwitch(camera, anchorWorld, anchorScreen, v);
  assert.equal(plan.to.k, camera.k);
  assert.equal(anchorDriftPx(plan, v), 0);
});

test('mobile ladder geometry matches the measured contract', () => {
  const origin = { x: 0, y: 643 };               // Jacob world position
  const t = ladderTargets(origin, 4, 2, 200, 70);
  assert.deepEqual(t[0], { x: -100, y: 758 });
  assert.deepEqual(t[1], { x: 100, y: 758 });
  assert.deepEqual(t[2], { x: -100, y: 828 });
  assert.deepEqual(t[3], { x: 100, y: 828 });
});
