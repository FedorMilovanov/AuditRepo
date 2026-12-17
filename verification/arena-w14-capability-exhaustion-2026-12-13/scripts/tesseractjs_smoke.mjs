#!/usr/bin/env node
/* W14: offline Node/WASM OCR with pinned tesseract.js 5.1.1.

The Node adapter loads tesseract.js-core by module name *from the tesseract.js
package's own resolution context*; a top-level core package can be shadowed by
a nested compatible one. W14 pins 5.1.1 with core 5.1.1 for the main baseline
and also replays 7.0.0, which npm resolves to its own nested core 7.0.0. On
Node 22 relaxed SIMD is reported true, so v7 needs the relaxed-SIMD core files
present in 7.0.0 but absent from 6.1.2. All language data is read from the
local npm package @tesseract.js-data/eng.
*/
import { createRequire } from 'node:module';
import path from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';

const WORK = process.env.WORK || '/tmp/arena-w14-clean';
const NODE_PREFIX = process.env.NODE_PREFIX || path.join(WORK, 'npm');
const requireFromPrefix = createRequire(path.join(NODE_PREFIX, 'noop.js'));
const { createWorker, OEM } = requireFromPrefix('tesseract.js');
const data = requireFromPrefix('@tesseract.js-data/eng');
const tesseractEntry = requireFromPrefix.resolve('tesseract.js');
const requireFromTesseract = createRequire(tesseractEntry);
const wasmFeatures = requireFromTesseract('wasm-feature-detect');
const version = (pkg) => requireFromPrefix(pkg + '/package.json').version;
const resolvedCorePkg = requireFromTesseract.resolve('tesseract.js-core/package.json');
const corePath = path.dirname(resolvedCorePkg);
const topLevelCoreVersion = version('tesseract.js-core');
const resolvedCoreVersion = requireFromTesseract('tesseract.js-core/package.json').version;
const langPath = data.langPath;
const image = process.env.IMAGE || path.join(WORK, 'fixtures/pages/page-01.png');
const expected = process.env.EXPECTED || 'ARENA W14 OCR 2026';
const out = process.env.OUT || path.join(WORK, 'results/tesseractjs-ocr.json');

const started = performance.now();
let worker;
try {
  worker = await createWorker('eng', OEM.LSTM_ONLY, {
    langPath,
    corePath,
    cacheMethod: 'none',
    cachePath: path.join(WORK, 'cache'),
    gzip: true,
    logger: () => {},
  });
  const { data: result } = await worker.recognize(image);
  const text = result.text || '';
  const normalized = text.replace(/\s+/g, ' ').trim();
  const receipt = {
    schemaVersion: '2026-12-13-w14-tesseractjs-1',
    status: normalized.includes(expected) ? 'VERIFIED_SESSION_SPECIFIC' : 'PARTIAL',
    runtime: {
      node: process.version,
      package: `tesseract.js@${version('tesseract.js')}`,
      topLevelCore: `tesseract.js-core@${topLevelCoreVersion}`,
      resolvedCore: `tesseract.js-core@${resolvedCoreVersion}`,
      language: `@tesseract.js-data/eng@${version('@tesseract.js-data/eng')}`,
      simd: await wasmFeatures.simd(),
      relaxedSimd: await wasmFeatures.relaxedSimd(),
    },
    paths: { image, langPath, corePath, resolvedCorePkg },
    localLanguageDataBytes: readFileSync(path.join(langPath, 'eng.traineddata.gz')).length,
    expected,
    text: normalized,
    elapsedSeconds: Number(((performance.now() - started) / 1000).toFixed(3)),
    limits: 'Node worker_threads + Emscripten WASM; offline local core and traineddata; no CDN, no browser worker, no layout/table export. Core selection depends on SIMD/relaxed-SIMD feature detection; pin the matching core package for the runtime.',
  };
  writeFileSync(out, JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify(receipt));
} catch (error) {
  const receipt = { schemaVersion: '2026-12-13-w14-tesseractjs-1', status: 'BLOCKED', error: String(error && error.stack || error), image, langPath, corePath };
  writeFileSync(out, JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify(receipt));
  process.exitCode = 1;
} finally {
  if (worker) await worker.terminate();
}
