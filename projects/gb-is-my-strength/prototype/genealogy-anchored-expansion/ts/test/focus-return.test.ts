// CE-F counterexamples — fixtures from measured G09 behaviour:
// RISMER проход 13 (#2536): L1→L2→Escape restores scene l1-tribes-12, camera
// byte-exact translate(-60,6) → translate(-60,6), focus on opener `reuben`;
// wave-15 product-compat: Back-restore 0px + focus on opener.
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkFocusReturn, type FocusReturnScenario } from '../src/focus-return.js';

const measuredGood: FocusReturnScenario = {
  openerId: 'reuben',
  focusAfterClose: 'reuben',
  cameraBefore: 'translate(-60,6)',
  cameraAfter: 'translate(-60,6)',
  sceneBefore: 'l1-tribes-12',
  sceneAfter: 'l1-tribes-12',
  escapeCloses: true,
  focusLostToBody: false,
  historyRestores: true,
};

test('CE-F1: measured L1→L2→Escape scenario passes', () => {
  assert.deepEqual(checkFocusReturn(measuredGood), { ok: true, violations: [] });
});

test('CE-F2: camera drift + lost focus + swallowed Escape are named', () => {
  const r = checkFocusReturn({
    ...measuredGood,
    cameraAfter: 'translate(-60,6.4)',
    focusAfterClose: null,
    focusLostToBody: true,
    escapeCloses: false,
    historyRestores: false,
  });
  assert.equal(r.ok, false);
  for (const v of ['focus-lost-to-body', 'camera-not-preserved', 'escape-swallowed', 'history-back-does-not-restore']) {
    assert.equal(r.violations.includes(v), true, `must name: ${v}`);
  }
});

test('CE-F3: focus landing on a different element than the opener is a violation', () => {
  const r = checkFocusReturn({ ...measuredGood, focusAfterClose: 'simeon' });
  assert.equal(r.ok, false);
  assert.deepEqual(r.violations, ['focus!=opener']);
});

test('mobile landscape variant (RISMER measured translate(0,-395)) passes too', () => {
  const r = checkFocusReturn({
    ...measuredGood,
    cameraBefore: 'translate(0,-395)',
    cameraAfter: 'translate(0,-395)',
  });
  assert.equal(r.ok, true);
});
