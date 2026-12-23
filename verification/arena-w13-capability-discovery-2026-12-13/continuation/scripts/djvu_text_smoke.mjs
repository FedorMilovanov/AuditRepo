import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const WORK = process.env.WORK || '/tmp/arena-w13-cont';
const pkg = path.join(WORK, 'npm/node_modules/djvu-rs/djvu_rs.js');
const { default: init } = await import(pathToFileURL(pkg).href);
const wasm = readFileSync(path.join(WORK, 'npm/node_modules/djvu-rs/simd128/djvu_rs_bg.wasm'));
const mod = await init(wasm);
for (const name of ['boy.djvu','czech.djvu','history.djvu','DjVu3Spec_bundled.djvu']) {
  const bytes = new Uint8Array(readFileSync(path.join(WORK, 'djvu', name)));
  const doc = mod.WasmDocument.from_bytes(bytes);
  const page = doc.page(0);
  const text = page.text();
  const zones = page.text_zones_json(100);
  console.log(JSON.stringify({name,status:'VERIFIED_SESSION_SPECIFIC',pages:doc.page_count(),textLength:text?.length ?? null,textPreview:text?.slice(0,80) ?? null,zonesLength:zones?.length ?? null,zonesPreview:zones?.slice(0,160) ?? null}));
}
