// CE-R counterexamples — independent measurements by A03 RISMER, проход 12
// (#2536, 2026-12-17, heads 90c1e9731 vs 3160388aa), used as fixture numbers.
// The tests exercise the fit-floor RULE against those measurements; they do
// not re-measure the product build (attribution: RISMER).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fitScale,
  fitOrSection,
  scaleCoherence,
  type FitRequest,
} from '../src/fit-policy.js';

// --- CE-R1: 1024×768 desktop L0 (fan composition on 3160388aa) -------------
// Measured: fit scale 0.4151, name render 8px, anchor card 27.4px height,
// 28/28 fan leaves under 36px. Derived design sizes at scale 1:
//   name 8 / 0.4151 ≈ 19.27px, card 27.4 / 0.4151 ≈ 66px.
test('CE-R1: 1024x768 whole-L0 fit below floors must switch to section, not shrink', () => {
  const req: FitRequest = {
    viewport: { w: 1022, h: 766 },
    // world sized so the measured fit scale 0.4151 is reproduced (width-bound)
    world: { w: 1022 / 0.4151, h: 800 },
    floor: { designTextPx: 19.27, minTextPx: 12, designCardPx: 66, minCardPx: 36 },
  };
  assert.equal(Math.abs(fitScale(req.viewport, req.world) - 0.4151) < 1e-3, true);
  const d = fitOrSection(req);
  assert.equal(d.mode, 'section', 'fit at 8px names must not be accepted');
  if (d.mode === 'section') {
    assert.equal(d.reason, 'text-floor');
    assert.equal(Math.round(d.textPx), 12, 'section scale must restore the floor');
    assert.equal(d.cardPx != null && d.cardPx >= 36, true);
    assert.equal(d.scale > 0.4151, true);
  }
});

// --- CE-R2: 844×390 landscape L1 (REF09) -----------------------------------
// Measured: matrix(0.28), name 5px, card 23.5px height («уменьшенная копия»);
// scene height inside the viewport ≈ 233px. Derived design sizes at scale 1:
//   name 5 / 0.28 ≈ 17.86px, card 23.5 / 0.28 ≈ 83.9px.
test('CE-R2: landscape L1 matrix(0.28) copy must switch to section with bands', () => {
  const req: FitRequest = {
    viewport: { w: 844, h: 233 },
    world: { w: 844 / 0.28, h: 800 },
    floor: { designTextPx: 17.86, minTextPx: 12, designCardPx: 83.9, minCardPx: 36 },
  };
  assert.equal(Math.abs(fitScale(req.viewport, req.world) - 0.28) < 1e-3, true);
  const d = fitOrSection(req);
  assert.equal(d.mode, 'section');
  if (d.mode === 'section') {
    assert.equal(Math.round(d.textPx), 12);
    assert.equal(d.bands.x >= 2, true, 'sectioning must cover the world with bands');
  }
});

// --- positive: readable fit passes unchanged -------------------------------
test('a fit scale that keeps text and card above floors stays fit', () => {
  const d = fitOrSection({
    viewport: { w: 1438, h: 998 },
    world: { w: 1360, h: 940 },
    floor: { designTextPx: 17, minTextPx: 12, designCardPx: 66, minCardPx: 36 },
  });
  assert.equal(d.mode, 'fit');
  assert.equal(d.textPx >= 12, true);
});

// --- boundary: exactly at the floor is fit (rule is strict <) --------------
test('text exactly at the floor is still fit', () => {
  const d = fitOrSection({
    viewport: { w: 1200, h: 600 },
    world: { w: 1200, h: 600 },
    floor: { designTextPx: 12, minTextPx: 12 },
  });
  assert.equal(d.mode, 'fit');
  assert.equal(d.textPx, 12);
  assert.equal(d.cardPx, null);
});

// --- coherence: RISMER's L0↔L1 jump in one viewport ------------------------
test('CE-R3: L0 1.08 vs L1 0.28 in the same viewport is a 3.86x discontinuity', () => {
  const c = scaleCoherence(1.08, 0.28);
  assert.equal(Math.abs(c.ratio - 1.08 / 0.28) < 1e-9, true);
  assert.equal(c.coherent, false, '3.9x jump must fail the <=2x coherence bound');
  assert.equal(scaleCoherence(1.06, 0.75).coherent, true);
});

// --- CE-R4: REF06 (RISMER проход 13, #2536) ---------------------------------
// Measured: 12/12 son cards in frame at 134x55.5 (claimed 178x72), name CSS
// 10.5px rendered 11px desktop / 12px mobile; REF09 floor precedent is 14.5px.
// A DESIGN already below the floor at scene scale ~1 cannot be saved by fit:
// fitOrSection must demand section/upscale (scale = minTextPx/designTextPx).
test('CE-R4: REF06 design name 10.5px at scale 1 fails the 12px floor -> section', () => {
  const d = fitOrSection({
    viewport: { w: 1438, h: 998 },
    world: { w: 1438, h: 998 }, // scene already fills the viewport: fitScale = 1
    floor: { designTextPx: 10.5, minTextPx: 12, designCardPx: 55.5, minCardPx: 36 },
  });
  assert.equal(d.mode, 'section', 'design text below floor must not pass as fit');
  if (d.mode === 'section') {
    assert.equal(d.reason, 'text-floor');
    assert.equal(Math.abs(d.scale - 12 / 10.5) < 1e-9, true, 'must upscale 1.143x');
  }
});

// mobile REF06 render 12px sits exactly at the floor -> fit (strict < rule)
test('CE-R5: REF06 mobile name 12px exactly at the floor passes', () => {
  const d = fitOrSection({
    viewport: { w: 390, h: 844 },
    world: { w: 390, h: 844 },
    floor: { designTextPx: 12, minTextPx: 12, designCardPx: 62.6, minCardPx: 36 },
  });
  assert.equal(d.mode, 'fit');
});

// --- determinism -----------------------------------------------------------
test('fitOrSection is deterministic', () => {
  const req: FitRequest = {
    viewport: { w: 1022, h: 766 },
    world: { w: 1022 / 0.4151, h: 800 },
    floor: { designTextPx: 19.27, minTextPx: 12, designCardPx: 66, minCardPx: 36 },
  };
  assert.deepEqual(fitOrSection(req), fitOrSection(req));
});
