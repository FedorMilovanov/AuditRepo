// Reproducible layout metrics for the Phase II controlled experiment (A–F).
// Usage: node layout_metrics.mjs
// Requires Node ESM. Reads the same real-data layouts rendered by experiment-gallery.html.
import { LAYOUTS } from './layouts.mjs';

function bbox(pts) {
  let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9, mnz = 1e9, mxz = -1e9;
  for (const p of pts) {
    mnx = Math.min(mnx, p.x); mxx = Math.max(mxx, p.x);
    mny = Math.min(mny, p.y); mxy = Math.max(mxy, p.y);
    mnz = Math.min(mnz, p.z); mxz = Math.max(mxz, p.z);
  }
  return { dx: +(mxx - mnx).toFixed(1), dy: +(mxy - mny).toFixed(1), dz: +(mxz - mnz).toFixed(1) };
}
function minDist2D(pts) {
  let m = 1e9, c = 0;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
    if (d < m) m = d; if (d < 0.35) c++;
  }
  return { min: +m.toFixed(3), pairsUnder0_35: c };
}
function minDist3D(pts) {
  let m = 1e9, c = 0;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y, pts[i].z - pts[j].z);
    if (d < m) m = d; if (d < 0.5) c++;
  }
  return { min: +m.toFixed(3), pairsUnder0_5: c };
}
for (const [name, fn] of Object.entries(LAYOUTS)) {
  const pts = fn();
  console.log(name, 'n=' + pts.length, 'bbox', JSON.stringify(bbox(pts)),
    'min2D', JSON.stringify(minDist2D(pts)), 'min3D', JSON.stringify(minDist3D(pts)));
}
