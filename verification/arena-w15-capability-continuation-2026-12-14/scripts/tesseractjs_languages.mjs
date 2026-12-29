#!/usr/bin/env node
/* W15: offline Node/WASM OCR with six pinned @tesseract.js-data packages.

All language data and the tesseract.js core are read from local npm tarballs
installed into the isolated prefix. No CDN, no browser worker, no network at
recognize time. A matching tesseract.js-core is resolved from the tesseract.js
package context, as in W14.
*/
import { createRequire } from 'node:module';
import path from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';

const PREFIX = process.env.W15_PREFIX || '/tmp/arena-w15-clean';
const NODE_MODULES = path.join(PREFIX, 'npm', 'node_modules');
const RESULTS = path.join(PREFIX, 'results');
const IMAGES = path.join(PREFIX, 'lang-images');
const requireFromPrefix = createRequire(path.join(NODE_MODULES, 'noop.js'));
const { createWorker, OEM } = requireFromPrefix('tesseract.js');
const tesseractEntry = requireFromPrefix.resolve('tesseract.js');
const requireFromTesseract = createRequire(tesseractEntry);
const corePkg = requireFromTesseract.resolve('tesseract.js-core/package.json');
const corePath = path.dirname(corePkg);
const coreVersion = requireFromTesseract('tesseract.js-core/package.json').version;
const tesseractVersion = requireFromPrefix('tesseract.js/package.json').version;
const fixtures = JSON.parse(readFileSync(path.join(RESULTS, 'language-fixtures.json'), 'utf8'));
const expected = Object.fromEntries(fixtures.rows.map(r => [r.language, r.expected]));
const langs = ['eng', 'rus', 'deu', 'fra', 'dan', 'spa'];

function stripMarks(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '');
}
function compact(text) {
  return [...stripMarks(text).toLowerCase()].filter(ch => /\p{L}|\p{N}/u.test(ch)).join('');
}

const rows = [];
const started = performance.now();
for (const lang of langs) {
  const data = requireFromPrefix(`@tesseract.js-data/${lang}`);
  const image = path.join(IMAGES, `${lang}.png`);
  const langFile = path.join(data.langPath, `${lang}.traineddata.gz`);
  let worker;
  const t0 = performance.now();
  try {
    worker = await createWorker(lang, OEM.LSTM_ONLY, {
      langPath: data.langPath,
      corePath,
      cacheMethod: 'none',
      cachePath: path.join(PREFIX, 'cache'),
      gzip: true,
      logger: () => {},
    });
    const { data: result } = await worker.recognize(image);
    const text = (result.text || '').replace(/\s+/g, ' ').trim();
    const wanted = expected[lang];
    rows.push({
      language: lang,
      expected: wanted,
      text,
      localLanguageDataBytes: readFileSync(langFile).length,
      langPath: data.langPath,
      exactDiacriticStrippedHit: stripMarks(wanted) === stripMarks(text),
      compactHit: compact(text).includes(compact(wanted)),
      elapsedSeconds: Number(((performance.now() - t0) / 1000).toFixed(3)),
    });
  } catch (error) {
    rows.push({
      language: lang,
      expected: expected[lang],
      status: 'BLOCKED',
      error: String(error && error.stack || error),
      langPath: data.langPath,
      compactHit: false,
    });
  } finally {
    if (worker) await worker.terminate();
  }
}
const hits = rows.filter(r => r.compactHit).length;
const ok = hits === langs.length;
const receipt = {
  schemaVersion: '2026-12-14-w15-language-ocr-tesseractjs-1',
  status: ok ? 'VERIFIED_SESSION_SPECIFIC' : 'PARTIAL',
  runtime: {
    node: process.version,
    tesseractJs: tesseractVersion,
    resolvedCore: coreVersion,
    resolvedCorePackage: corePkg,
  },
  rows,
  compactHits: hits,
  total: langs.length,
  elapsedSeconds: Number(((performance.now() - started) / 1000).toFixed(3)),
  limits: 'Six clean synthetic single-line images and local npm 4.0.0 models; no CDN, browser worker, noisy scan, handwriting, layout/table fidelity, redaction or general multilingual accuracy claim.',
};
writeFileSync(path.join(RESULTS, 'language-ocr-tesseractjs.json'), JSON.stringify(receipt, null, 2) + '\n');
console.log(JSON.stringify(receipt));
process.exitCode = ok ? 0 : 1;
