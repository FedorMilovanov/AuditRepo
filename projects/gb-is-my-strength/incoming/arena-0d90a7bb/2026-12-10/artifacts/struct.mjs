import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
const svg = fs.readFileSync(process.argv[2], 'utf8');
const r = new Resvg(svg, { font: { loadSystemFonts: true } });
const img = r.render();
const { width, height } = img;
const px = img.pixels; // RGBA
// Ink = pixels that differ from the paper background by more than a threshold.
let ink = 0, rowInk = new Array(height).fill(0);
for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
  const i = (y * width + x) * 4;
  const d = Math.abs(px[i] - 250) + Math.abs(px[i+1] - 246) + Math.abs(px[i+2] - 238);
  if (d > 26) { ink++; rowInk[y]++; }
}
// Dead bands: >=12 consecutive rows with <0.35% ink.
const thresh = Math.max(2, width * 0.0035);
const bands = []; let run = null;
for (let y = 0; y < height; y++) {
  if (rowInk[y] < thresh) { if (!run) run = [y, y]; else run[1] = y; }
  else { if (run && run[1] - run[0] >= 12) bands.push(run); run = null; }
}
if (run && run[1] - run[0] >= 12) bands.push(run);
const liveRows = height - bands.reduce((s, b) => s + (b[1] - b[0] + 1), 0);
console.log(JSON.stringify({
  canvas: `${width}x${height}`,
  inkPct: +(100 * ink / (width * height)).toFixed(2),
  deadBands: bands.map(b => `${b[0]}–${b[1]} (${b[1]-b[0]+1}px)`),
  deadBandPx: bands.reduce((s, b) => s + (b[1] - b[0] + 1), 0),
  verticalFillPct: +(100 * liveRows / height).toFixed(1),
}, null, 1));
