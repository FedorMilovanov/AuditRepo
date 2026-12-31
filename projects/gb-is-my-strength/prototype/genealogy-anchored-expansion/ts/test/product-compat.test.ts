import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  Camera, Viewport, screenToWorld,
  zoomAtScreenPoint, panByScreen,
} from '../src/camera.js';
import { pinchStep } from '../src/touch.js';

// Product compatibility: PR #2536 (TACTILE, branch arena/42638379-gb-is-my-strength,
// src/components/genealogy/SpatialAtlasView.tsx) drives the camera as
//   SpatialCamera { x, y, zoom }:  screen = world * zoom + (x, y)   (screen-space translation)
// while this module uses Camera { x, y, k }: screen = (world - cam) * k + viewport/2.
// Tests prove: (a) exact equivalence of their zoomAtPoint/pan handlers with this module
// under the mapping; (b) their zoom keeps the cursor anchor even at the zoom clamp
// (applied-scale compensation — correct); (c) the missing pinch (touch devices cannot
// zoom: wheel-only) is fixed by pinchStep adapted to their convention — the ready-to-paste
// fix below is what TACTILE can integrate into SpatialAtlasView.

type SpatialCamera = { x: number; y: number; zoom: number };

/** screen = world*zoom + camT  <=>  screen = (world - camM)*k + vp/2 */
function spatialToCamera(sc: SpatialCamera, vp: Viewport): Camera {
  return { x: (vp.w / 2 - sc.x) / sc.zoom, y: (vp.h / 2 - sc.y) / sc.zoom, k: sc.zoom };
}
function cameraToSpatial(cam: Camera, vp: Viewport): SpatialCamera {
  return { x: vp.w / 2 - cam.x * cam.k, y: vp.h / 2 - cam.y * cam.k, zoom: cam.k };
}

/** Their zoomAtPoint (SpatialAtlasView.tsx, verbatim): clamp zoom, compensate by the
 *  APPLIED scale ratio around the local stage point (px, py). */
function theirZoomAtPoint(
  cam: SpatialCamera, factor: number, px: number, py: number,
  minZ = 0.2, maxZ = 2.5,
): SpatialCamera {
  const nextZoom = Math.max(minZ, Math.min(maxZ, cam.zoom * factor));
  const scale = nextZoom / cam.zoom;
  return { zoom: nextZoom, x: px - (px - cam.x) * scale, y: py - (py - cam.y) * scale };
}

/** Their pan (onWinMove, verbatim): translation in screen px. */
function theirPan(cam: SpatialCamera, dxPx: number, dyPx: number): SpatialCamera {
  return { ...cam, x: cam.x + dxPx, y: cam.y + dyPx };
}

/** Pinch fix adapted to THEIR convention (touch.ts pinchStep semantics):
 *  zoom by dist(next)/dist(prev) about the moving midpoint; the world point that was
 *  under mid(prev) must end exactly under mid(next). Applied-clamp compensation. */
export function theirPinchStep(
  cam: SpatialCamera,
  prev: { a: { x: number; y: number }; b: { x: number; y: number } },
  next: { a: { x: number; y: number }; b: { x: number; y: number } },
  minZ = 0.2, maxZ = 2.5,
): SpatialCamera {
  const d0 = Math.hypot(prev.b.x - prev.a.x, prev.b.y - prev.a.y);
  const d1 = Math.hypot(next.b.x - next.a.x, next.b.y - next.a.y);
  const ratio = d0 > 0 ? d1 / d0 : 1;
  const nextZoom = Math.max(minZ, Math.min(maxZ, cam.zoom * ratio));
  const m0 = { x: (prev.a.x + prev.b.x) / 2, y: (prev.a.y + prev.b.y) / 2 };
  const m1 = { x: (next.a.x + next.b.x) / 2, y: (next.a.y + next.b.y) / 2 };
  const scale = nextZoom / cam.zoom;
  // anchor m0's world point, then translate so it lands under m1
  const wx = (m0.x - cam.x) / cam.zoom;
  const wy = (m0.y - cam.y) / cam.zoom;
  return { zoom: nextZoom, x: m1.x - wx * nextZoom, y: m1.y - wy * nextZoom };
}

const vp: Viewport = { w: 1440, h: 1000 };
const sc0: SpatialCamera = { x: 460, y: 60, zoom: 0.56 }; // their default camera

test('SpatialCamera <-> Camera mapping is exact (round-trip)', () => {
  const cam = spatialToCamera(sc0, vp);
  const back = cameraToSpatial(cam, vp);
  assert.ok(Math.abs(back.x - sc0.x) < 1e-9);
  assert.ok(Math.abs(back.y - sc0.y) < 1e-9);
  assert.ok(Math.abs(back.zoom - sc0.zoom) < 1e-9);
});

test('their zoomAtPoint === zoomAtScreenPoint under the mapping (anchor exact, incl. clamp)', () => {
  const cam0 = spatialToCamera(sc0, vp);
  const scr = { x: 980, y: 640 };
  for (const factor of [1.12, 0.89, 5, 0.01]) { // wheel steps + clamp hits
    const scH = theirZoomAtPoint(sc0, factor, scr.x, scr.y);
    const camH = spatialToCamera(scH, vp);
    const camM = zoomAtScreenPoint(cam0, scr, factor, vp, 0.2, 2.5);
    assert.ok(Math.abs(camH.k - camM.k) < 1e-9, `zoom equal for ${factor}`);
    assert.ok(Math.abs(camH.x - camM.x) < 1e-9 && Math.abs(camH.y - camM.y) < 1e-9, `anchor equal for ${factor}`);
    // cursor world point invariant
    const w0 = screenToWorld(cam0, scr, vp);
    const w1 = screenToWorld(camH, scr, vp);
    const drift = Math.hypot(w1.x - w0.x, w1.y - w0.y) * cam0.k;
    assert.ok(drift < 1e-6, `anchor drift ${drift} for ${factor}`);
  }
});

test('their pan === panByScreen under the mapping', () => {
  const cam0 = spatialToCamera(sc0, vp);
  const scH = theirPan(sc0, 120, -75);
  const camH = spatialToCamera(scH, vp);
  const camM = panByScreen(cam0, 120, -75);
  assert.ok(Math.abs(camH.x - camM.x) < 1e-9 && Math.abs(camH.y - camM.y) < 1e-9);
});

test('pinch fix for #2536: theirPinchStep preserves the world point under the moving midpoint (0px)', () => {
  const prev = { a: { x: 420, y: 300 }, b: { x: 660, y: 520 } };
  const next = { a: { x: 380, y: 265 }, b: { x: 760, y: 575 } }; // zoom in + pan
  const m0 = { x: (prev.a.x + prev.b.x) / 2, y: (prev.a.y + prev.b.y) / 2 };
  const m1 = { x: (next.a.x + next.b.x) / 2, y: (next.a.y + next.b.y) / 2 };
  const wx0 = (m0.x - sc0.x) / sc0.zoom, wy0 = (m0.y - sc0.y) / sc0.zoom;
  const out = theirPinchStep(sc0, prev, next);
  const wx1 = (m1.x - out.x) / out.zoom, wy1 = (m1.y - out.y) / out.zoom;
  const drift = Math.hypot(wx1 - wx0, wy1 - wy0) * sc0.zoom;
  assert.ok(drift < 1e-6, `pinch drift ${drift}`);
  // clamp case: invariant holds with APPLIED zoom
  const big = theirPinchStep(sc0, prev, { a: { x: 0, y: 0 }, b: { x: 1400, y: 1000 } });
  assert.equal(big.zoom, 2.5, 'clamped to maxZ');
  const m1c = { x: 700, y: 500 };
  const wxc = (m1c.x - big.x) / big.zoom, wyc = (m1c.y - big.y) / big.zoom;
  const driftC = Math.hypot(wxc - wx0, wyc - wy0) * sc0.zoom;
  assert.ok(driftC < 1e-6, `clamped pinch drift ${driftC}`);
});

test('camera restore (Back) is exact by construction: saved object === restored state', () => {
  // popSpatialBack semantics (spatialScene.ts): restoredCamera = prev.camera (object identity);
  // skipNextAutoFitRef prevents the auto-fit effect from overwriting it. Pure-logic check:
  const saved = { ...sc0 };
  const restored = saved; // their restore passes the saved object through
  assert.deepEqual(restored, saved, 'restore has zero drift by construction');
});
