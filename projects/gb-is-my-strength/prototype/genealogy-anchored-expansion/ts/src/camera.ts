// Camera + world/screen transform. Pure functions — renderer-agnostic.
// Convention (matches the measured lab contract H1–H7):
//   screen = (world - camera) * k + viewport/2
// so a world point anchored at a screen point yields camera.x = p.x - (s.x - v.w/2)/k.
export interface Vec2 { x: number; y: number }
export interface Camera { x: number; y: number; k: number }
export interface Viewport { w: number; h: number }

export function worldToScreen(c: Camera, p: Vec2, v: Viewport): Vec2 {
  return { x: (p.x - c.x) * c.k + v.w / 2, y: (p.y - c.y) * c.k + v.h / 2 };
}

export function screenToWorld(c: Camera, p: Vec2, v: Viewport): Vec2 {
  return { x: (p.x - v.w / 2) / c.k + c.x, y: (p.y - v.h / 2) / c.k + c.y };
}

/** Camera at zoom k that keeps anchorWorld exactly at anchorScreen. */
export function cameraKeepingAnchor(
  anchorWorld: Vec2, anchorScreen: Vec2, k: number, v: Viewport,
): Camera {
  return {
    x: anchorWorld.x - (anchorScreen.x - v.w / 2) / k,
    y: anchorWorld.y - (anchorScreen.y - v.h / 2) / k,
    k,
  };
}

export function lerpCamera(a: Camera, b: Camera, t: number): Camera {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    k: a.k + (b.k - a.k) * t,
  };
}

/** Pan expressed in screen pixels, applied to a camera. */
export function panByScreen(camera: Camera, dxScreen: number, dyScreen: number): Camera {
  return { ...camera, x: camera.x - dxScreen / camera.k, y: camera.y - dyScreen / camera.k };
}

/** Zoom keeping the world point under screen point p fixed (cursor-true zoom). */
export function zoomAtScreenPoint(
  camera: Camera, p: Vec2, factor: number, v: Viewport,
  minK = 0.05, maxK = 64,
): Camera {
  const k = Math.min(maxK, Math.max(minK, camera.k * factor));
  const world = screenToWorld(camera, p, v);
  return cameraKeepingAnchor(world, p, k, v);
}
