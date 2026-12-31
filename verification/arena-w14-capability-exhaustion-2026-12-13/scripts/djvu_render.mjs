#!/usr/bin/env node
/* W14: render a DjVu page to PNG using a pinned local WASM package.

djvu-rs is a renderer / embedded-text-layer reader. It is not an OCR engine and
cannot encode, export or edit DjVu. The PNG written here is the bridge to local
OCR in djvu_ocr_pipeline.py.
*/
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { performance } from 'node:perf_hooks';

const WORK = process.env.WORK || '/tmp/arena-w14-clean';
const NODE_PREFIX = process.env.NODE_PREFIX || path.join(WORK, 'npm');
const requireFromPrefix = createRequire(path.join(NODE_PREFIX, 'noop.js'));
const { PNG } = requireFromPrefix('pngjs');
const djvuPath = path.join(NODE_PREFIX, 'node_modules/djvu-rs');
const { default: init, wasmSimd128Supported, selectedWasmVariant } = await import(pathToFileURL(path.join(djvuPath, 'djvu_rs.js')).href);
const variant = wasmSimd128Supported() ? 'simd128' : 'scalar';
const wasm = readFileSync(path.join(djvuPath, variant, 'djvu_rs_bg.wasm'));
const mod = await init(wasm);

const source = process.env.DJVU || path.join(WORK, 'djvu/DjVu3Spec_bundled.djvu');
const dpi = Number(process.env.DPI || 300);
const pageIndex = Number(process.env.PAGE || 0);
const outDir = path.join(WORK, 'djvu-render');
mkdirSync(outDir, { recursive: true });
const stem = path.basename(source, path.extname(source)) + `-p${pageIndex}-${dpi}dpi`;
const pngPath = path.join(outDir, stem + '.png');
const out = process.env.OUT || path.join(WORK, 'results/djvu-render.json');

const started = performance.now();
const bytes = new Uint8Array(readFileSync(source));
const doc = mod.WasmDocument.from_bytes(bytes);
const page = doc.page(pageIndex);
const pixels = page.render(dpi);
const width = page.width_at(dpi);
const height = page.height_at(dpi);
if (pixels.length !== width * height * 4) {
  throw new Error(`RGBA length ${pixels.length} does not match ${width}x${height}x4`);
}
const png = new PNG({ width, height });
png.data = Buffer.from(pixels);
writeFileSync(pngPath, PNG.sync.write(png));
let embeddedText = null;
let zones = null;
try { embeddedText = page.text() ?? null; } catch (e) { embeddedText = null; }
try { zones = page.text_zones_json(dpi) ?? null; } catch (e) { zones = null; }
const receipt = {
  schemaVersion: '2026-12-13-w14-djvu-render-1',
  status: 'VERIFIED_SESSION_SPECIFIC',
  source,
  sourceBytes: bytes.length,
  package: 'djvu-rs@0.46.0',
  wasmVariant: variant,
  selectedWasmVariant: selectedWasmVariant(),
  pageIndex,
  pageCount: doc.page_count(),
  dpi,
  width,
  height,
  pixelBytes: pixels.length,
  pngPath,
  pngBytes: readFileSync(pngPath).length,
  embeddedTextLength: embeddedText ? embeddedText.length : 0,
  embeddedTextPreview: embeddedText ? embeddedText.slice(0, 1200) : null,
  embeddedText: embeddedText,
  zonesLength: zones ? zones.length : 0,
  zonesPreview: zones ? zones.slice(0, 300) : null,
  elapsedSeconds: Number(((performance.now() - started) / 1000).toFixed(3)),
  limits: 'Local Rust/WASM rendering and embedded text layer only; no OCR inside djvu-rs, no DjVu encoding/export/editing, no multi-page render claim in this receipt.',
};
writeFileSync(out, JSON.stringify(receipt, null, 2) + '\n');
console.log(JSON.stringify({status: receipt.status, pngPath, width, height, pageCount: receipt.pageCount, embeddedTextLength: receipt.embeddedTextLength, wasmVariant: variant}));
