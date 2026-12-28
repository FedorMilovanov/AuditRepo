import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  Camera, Viewport, screenToWorld,
  zoomAtScreenPoint, panByScreen,
} from '../src/camera.js';
import { pinchStep } from '../src/touch.js';

// Compatibility: spatial-atlas-lab (АСТРОЛЯБИЯ-SVG, prototype/spatial-atlas-lab,
// genealogy-atlas.html / cartography-atlas.html) drives the camera via an SVG viewBox
//   vb = [x, y, w, h]   (world units visible in the viewport)
// while this module uses Camera { x, y, k } with screen = (world - cam) * k + viewport/2.
// Tests prove: (a) exact equivalence under the mapping when the rendered scale is the
// assumed linear one; (b) her zoomBy/pan formulas hold the cursor-anchor invariant in
// that model; (c) with the browser's DEFAULT preserveAspectRatio=xMidYMid meet and a
// mismatched svg-box aspect, the linear model diverges from the rendered mapping —
// the measured drift is zero at the box center and grows linearly toward the edges.

type Vb = [number, number, number, number]; // [x, y, w, h]

/** vb -> Camera mapping under LINEAR (non-letterboxed) scale: k = vpW / w. */
function vbToCamera(vb: Vb, vp: Viewport): Camera {
  return { x: vb[0] + vb[2] / 2, y: vb[1] + vb[3] / 2, k: vp.w / vb[2] };
}

/** Her zoomBy (genealogy-atlas.html, verbatim semantics): clamp width to
 *  [base*0.22, base*1.4], keep aspect, compensate origin by the APPLIED ratio. */
function herZoomBy(vb: Vb, factor: number, mx: number, my: number, baseW: number): Vb {
  const nw = Math.max(baseW * 0.22, Math.min(baseW * 1.4, vb[2] * factor));
  const nh = nw * (vb[3] / vb[2]);
  return [cx(vb, mx) - (cx(vb, mx) - vb[0]) * (nw / vb[2]), cy(vb, my) - (cy(vb, my) - vb[1]) * (nh / vb[3]), nw, nh];
}
function cx(vb: Vb, mx: number) { return mx; }
function cy(vb: Vb, my: number) { return my; }

/** Her drag-pan (world units per screen px = vb[2] / rect.width per axis). */
function herPan(vb: Vb, dxPx: number, dyPx: number, rectW: number, rectH: number): Vb {
  return [vb[0] - (dxPx / rectW) * vb[2], vb[1] - (dyPx / rectH) * vb[3], vb[2], vb[3]];
}

/** SVG default preserveAspectRatio=xMidYMid meet: uniform scale s = min(rw/w, rh/h),
 *  letterbox offsets offX/offY. Rendered: screen = off + (world - vbOrigin) * s. */
function meetMap(vb: Vb, rectW: number, rectH: number) {
  const s = Math.min(rectW / vb[2], rectH / vb[3]);
  return {
    s,
    offX: (rectW - vb[2] * s) / 2,
    offY: (rectH - vb[3] * s) / 2,
    worldFromScreen(px: number, py: number): [number, number] {
      return [vb[0] + (px - this.offX) / s, vb[1] + (py - this.offY) / s];
    },
    screenFromWorld(wx: number, wy: number): [number, number] {
      return [this.offX + (wx - vb[0]) * s, this.offY + (wy - vb[1]) * s];
    },
  };
}

const baseVb: Vb = [-790, -108, 1580, 1545]; // her L0 base viewBox

test('equivalence: her zoomBy === zoomAtScreenPoint (factor inversion), linear model', () => {
  const vp: Viewport = { w: 1580, h: 1545 }; // matched aspect -> linear scale is exact
  const cam0 = vbToCamera(baseVb, vp);
  const scr = { x: 900, y: 620 };
  const w = screenToWorld(cam0, scr, vp);
  for (const factor of [0.8, 1.25, 0.01, 100]) { // includes clamp hits
    const vb1 = herZoomBy(baseVb, factor, w.x, w.y, baseVb[2]);
    // her factor multiplies VIEWBOX WIDTH (zoomBy(0.8) = zoom in); ours multiplies k
    const kMin = vp.w / (baseVb[2] * 1.4), kMax = vp.w / (baseVb[2] * 0.22);
    const camM = zoomAtScreenPoint(cam0, scr, 1 / factor, vp, kMin, kMax);
    const camH = vbToCamera(vb1, vp);
    assert.ok(Math.abs(camH.k - camM.k) < 1e-9, `k equal for factor=${factor}`);
    assert.ok(Math.abs(camH.x - camM.x) < 1e-9 && Math.abs(camH.y - camM.y) < 1e-9, `anchor equal for factor=${factor}`);
    const w2 = screenToWorld(camH, scr, vp);
    const drift = Math.hypot(w2.x - w.x, w2.y - w.y) * camH.k;
    assert.ok(drift < 1e-6, `anchor drift ${drift} for factor=${factor}`);
  }
});

test('equivalence: her drag-pan === panByScreen under the mapping (matched aspect)', () => {
  const vp: Viewport = { w: 1580, h: 1545 };
  const cam0 = vbToCamera(baseVb, vp);
  const vb1 = herPan(baseVb, 137, -64, vp.w, vp.h);
  const camH = vbToCamera(vb1, vp);
  const camM = panByScreen(cam0, 137, -64);
  assert.ok(Math.abs(camH.x - camM.x) < 1e-9 && Math.abs(camH.y - camM.y) < 1e-9);
  assert.equal(camH.k, camM.k);
});

test('pinchStep invariant: world point under moving midpoint is preserved (0px)', () => {
  const vp: Viewport = { w: 1440, h: 1000 };
  const cam0: Camera = { x: 100, y: -50, k: 1.5 };
  const prev = { a: { x: 400, y: 300 }, b: { x: 640, y: 520 } };
  const next = { a: { x: 360, y: 270 }, b: { x: 720, y: 570 } };
  const m0 = { x: (prev.a.x + prev.b.x) / 2, y: (prev.a.y + prev.b.y) / 2 };
  const m1 = { x: (next.a.x + next.b.x) / 2, y: (next.a.y + next.b.y) / 2 };
  const w0 = screenToWorld(cam0, m0, vp);
  const cam1 = pinchStep(cam0, prev, next, vp);
  const w1 = screenToWorld(cam1, m1, vp);
  const drift = Math.hypot(w1.x - w0.x, w1.y - w0.y) * cam0.k;
  assert.ok(drift < 1e-6, `pinch drift ${drift}`);
});

test('meet-mismatch finding: linear model diverges from rendered mapping away from center', () => {
  // verify_lab case: svg box 1440x1000 (aspect 1.44) vs vb 1580x1545 (aspect 1.023) -> height binds
  const rectW = 1440, rectH = 1000;
  const meet = meetMap(baseVb, rectW, rectH);
  assert.ok(meet.offX > 0, 'letterboxed horizontally (linear model assumption broken)');
  // her wheel handler maps clientX linearly: mx = vb.x + (px/rw)*vb.w
  const herMx = (px: number) => baseVb[0] + (px / rectW) * baseVb[2];
  // TRUE world under the cursor uses the meet mapping
  const trueWx = (px: number) => meet.worldFromScreen(px, 500)[0];
  // exact at box center-X...
  const c = rectW / 2;
  assert.ok(Math.abs(herMx(c) - trueWx(c)) < 1e-6, 'anchor model exact at center');
  // ...but diverges linearly toward the edges (rendered drift = |model error| * s)
  const edge = rectW - 50;
  const modelErr = Math.abs(herMx(edge) - trueWx(edge));
  const renderedDriftPx = modelErr * meet.s;
  assert.ok(renderedDriftPx > 100, `edge drift is substantial (got ${renderedDriftPx.toFixed(1)}px)`);
  // Y axis is exact under meet when height binds (no vertical letterbox)
  assert.equal(meet.offY, 0);
});
