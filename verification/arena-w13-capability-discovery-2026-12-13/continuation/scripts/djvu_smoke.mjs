import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const WORK = process.env.WORK || '/tmp/arena-w13-cont';
const pkg = path.join(WORK, 'npm/node_modules/djvu-rs/djvu_rs.js');
const { default: init, wasmSimd128Supported, selectedWasmVariant } = await import(pathToFileURL(pkg).href);
const variant = wasmSimd128Supported() ? 'simd128' : 'scalar';
const wasm = readFileSync(path.join(WORK, 'npm/node_modules/djvu-rs', variant, 'djvu_rs_bg.wasm'));
const mod = await init(wasm);
const bytes = new Uint8Array(readFileSync(path.join(WORK, 'djvu/boy.djvu')));
const doc = mod.WasmDocument.from_bytes(bytes);
const page = doc.page(0);
const dpi = 100;
const pixels = page.render(dpi);
const width = page.width_at(dpi);
const height = page.height_at(dpi);
writeFileSync(path.join(WORK, 'djvu/boy.rgba'), Buffer.from(pixels));
console.log(JSON.stringify({status:'VERIFIED_SESSION_SPECIFIC',variant,selected:selectedWasmVariant(),pageCount:doc.page_count(),width,height,pixelBytes:pixels.length,first16:Buffer.from(pixels.subarray(0,16)).toString('hex')}));
