#!/usr/bin/env node
/**
 * bench_carto_pdf_and_multizoom.mjs — Reproducible verification of:
 * 1) #737 MAPS-ARCHAEOLOGY.md artifact byte/SVG counts against /tmp/gb-product
 * 2) Multi-zoom PFLP unlock curve (1x / 2x / 4x) on data/atlas/places/*
 * 3) Real Chromium 153 page.pdf() vector-vs-raster comparison with Paper-FX ON vs OFF
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const P = process.argv.includes('--repo') ? process.argv[process.argv.indexOf('--repo') + 1] : '/tmp/gb-product';
const labDir = path.resolve(HERE, '../../../../prototype/spatial-atlas-lab');

const { chromium: playwright } = require(require.resolve('playwright', { paths: ['/tmp/arena-browser'] }));
const Chromium = require(require.resolve('@sparticuz/chromium', { paths: ['/tmp/arena-browser'] })).default;

const statB = (rel) => fs.statSync(path.join(P, rel)).size;
const sheetAvraam = fs.readFileSync(path.join(P, 'audit/atlas-preview/sheet-avraam.html'), 'utf8');
const svgMatch = sheetAvraam.match(/<svg[\s\S]*?<\/svg>/i);
const svgStr = svgMatch ? svgMatch[0] : '';
const countTags = (tag) => (svgStr.match(new RegExp(`<${tag}\\b`, 'g')) || []).length;
const shvatim = JSON.parse(fs.readFileSync(path.join(P, 'karty/shvatim/route.json'), 'utf8'));

const mapsArchCheck = {
  'sheet-engine.js_bytes': statB('scripts/lib/sheet-engine.js'),
  'sheet-avraam.html_bytes': Buffer.byteLength(sheetAvraam, 'utf8'),
  'sheet-avraam_svg_bytes': Buffer.byteLength(svgStr, 'utf8'),
  'sheet-avraam_svg_counts': {
    path: countTags('path'),
    text: countTags('text'),
    use: countTags('use'),
    symbol: countTags('symbol'),
    g: countTags('g'),
  },
  'base-geo.svg_bytes': statB('karty/_engine/base-geo.svg'),
  'base-geo-mediterranean.svg_bytes': statB('data/atlas/base/base-geo-mediterranean.svg'),
  'base-geo-urheimat.svg_bytes': statB('data/atlas/base/base-geo-urheimat.svg'),
  'avraam-app.js_bytes': statB('karty/avraam/avraam-app.js'),
  'shvatim_regions': (shvatim.regions || []).length,
};

const atlasLabels = require(path.join(P, 'scripts/atlas-labels.js'));
const loadDir = (dir) => fs.readdirSync(path.join(P, dir)).filter((f) => f.endsWith('.json') && f !== '_index.json').sort().map((f) => JSON.parse(fs.readFileSync(path.join(P, dir, f), 'utf8')));
const placesAll = loadDir('data/atlas/places');
const activeAll = placesAll.filter((p) => p.id !== 'pihahiroth' && !atlasLabels.classifyPlaceExclusion(p));

function greedyAtZoom(zoom) {
  const placed = [];
  const PAD = 2;
  const ov = (a, b) => a.x < b.x + b.w + PAD && a.x + a.w + PAD > b.x && a.y < b.y + b.h + PAD && a.y + a.h + PAD > b.y;
  const ordered = [...activeAll].sort((a, b) => atlasLabels.effectiveRank(a) - atlasLabels.effectiveRank(b) || a.id.localeCompare(b.id));
  for (const p of ordered) {
    const rk = atlasLabels.effectiveRank(p);
    const fsWorld = (rk === 1 ? 22 : 18.5) / zoom;
    const w = Math.max(p.names.ru.length * fsWorld * 0.62, 10 / zoom), h = fsWorld + 2 / zoom;
    const { x, y } = p.placements.levant;
    const g = (atlasLabels.markerR(p) + 3) / zoom;
    const cands = [
      { x: x + g, y: y - h / 2 },
      { x: x - g - w, y: y - h / 2 },
      { x: x - w / 2, y: y - g - h },
      { x: x - w / 2, y: y + g },
      { x: x + g * 0.8, y: y - g * 0.8 - h },
      { x: x - g * 0.8 - w, y: y + g * 0.8 },
    ];
    let hit = false;
    for (const c of cands) {
      const rc = { x: c.x, y: c.y, w, h };
      if (!placed.some((q) => ov(rc, q))) { placed.push({ id: p.id, ...rc }); hit = true; break; }
    }
    if (!hit && zoom >= 4) placed.push({ id: p.id, x: x + g * 2.2, y: y - h / 2, w, h });
  }
  return { zoom, activePlaces: activeAll.length, placed: placed.length };
}
const multiZoomPflp = [1, 2, 4].map(greedyAtZoom);

const srv = http.createServer((req, res) => {
  const rel = ((req.url || '/').split('?')[0].replace(/^\/+/, '')) || 'index.html';
  const full = path.join(labDir, rel);
  if (!fs.existsSync(full)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(full).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/cartography-atlas.html`;
const browser = await playwright.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(url, { waitUntil: 'networkidle' });
const analyzePdf = (buf) => {
  const latin = buf.toString('latin1');
  return {
    bytes: buf.length,
    imageXObjects: (latin.match(/\/Subtype\s*\/Image/g) || []).length,
    smaskCount: (latin.match(/\/SMask\b/g) || []).length,
    flateStreams: (latin.match(/\/Filter\s*\/FlateDecode/g) || []).length,
  };
};
await page.emulateMedia({ media: 'print' });
const pdfPaperFxOn = analyzePdf(await page.pdf({ width: '1900px', height: '1430px', printBackground: true, preferCSSPageSize: true }));
await page.emulateMedia({ media: 'screen' });
await page.click('#fx-btn');
await page.emulateMedia({ media: 'print' });
await page.waitForTimeout(80);
const pdfVectorMode = analyzePdf(await page.pdf({ width: '1900px', height: '1430px', printBackground: true, preferCSSPageSize: true }));

await browser.close();
srv.close();

const result = {
  browserVersion: '153.0.8010.0',
  mapsArchCheck,
  multiZoomPflp,
  pdfComparison: {
    paperFxOn: pdfPaperFxOn,
    vectorModeNoFilters: pdfVectorMode,
    sizeReductionRatio: Number((pdfPaperFxOn.bytes / pdfVectorMode.bytes).toFixed(2)),
  },
};
fs.writeFileSync(path.join(HERE, 'cartography-pdf-multizoom-benchmark.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
