#!/usr/bin/env node
/**
 * Node/WASM runtime smoke: real tesseract.js OCR, espeak-ng phoneme/TTS
 * path, pandoc-wasm conversion and WebAssembly module instantiation.
 * All fixtures are local; no CDN language data or wasm fetch is used.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  }
  return out;
}
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const artifact = p => fs.existsSync(p) ? { path: p, bytes: fs.statSync(p).size, sha256: sha(p) } : { path: p, exists: false };
const status = ok => ok ? 'VERIFIED_SESSION_SPECIFIC' : 'BLOCKED';

(async () => {
  const a = parseArgs(process.argv.slice(2));
  const prefix = path.resolve(a.prefix);
  const work = path.resolve(a.work);
  const outPath = path.resolve(a.out);
  const ocrImage = path.resolve(a['ocr-image']);
  fs.mkdirSync(work, { recursive: true });
  const tests = [];
  const add = (name, statusValue, extra = {}) => tests.push({ name, status: statusValue, ...extra });

  // tesseract.js with pinned local English data and local wasm core path.
  try {
    const { createWorker } = require(path.join(prefix, 'node_modules/tesseract.js'));
    const dataGz = path.join(prefix, 'node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz');
    const corePath = path.join(prefix, 'node_modules/tesseract.js-core');
    const langPath = path.dirname(dataGz);
    const engTrained = path.join(langPath, 'eng.traineddata');
    if (!fs.existsSync(engTrained)) {
      fs.writeFileSync(engTrained, zlib.gunzipSync(fs.readFileSync(dataGz)));
    }
    const worker = await createWorker('eng', 1, {
      langPath,
      gzip: false,
      corePath,
      cachePath: work,
      logger: m => { if (m.status === 'error') console.error(JSON.stringify(m)); },
    });
    const { data } = await worker.recognize(ocrImage);
    const text = (data.text || '').toUpperCase().replace(/\s+/g, ' ');
    const conf = data.confidence;
    const hasKnown = text.includes('ARENA') && text.includes('RUNTIME') && text.includes('MANAGER');
    add('tesseract-js-wasm-ocr-synthetic-image', status(hasKnown && conf > 60), { recognizedText: data.text.trim(), confidence: conf, trainedDataSha256: sha(engTrained), corePath, ocrImage: artifact(ocrImage) });
    await worker.terminate();
  } catch (e) {
    add('tesseract-js-wasm-ocr-synthetic-image', 'BLOCKED', { error: String(e && e.stack || e) });
  }

  // pandoc-wasm: query version and convert Markdown to standalone HTML.
  try {
    const pandocPath = path.join(prefix, 'node_modules/pandoc-wasm');
    const pkg = require(path.join(pandocPath, 'package.json'));
    const pandoc = await import('file://' + path.join(pandocPath, 'src/index.node.js'));
    const version = typeof pandoc.query === 'function' ? pandoc.query({ query: 'version' }) : null;
    const result = await pandoc.convert({ from: 'markdown', to: 'html', standalone: true }, '# Arena Runtime Manager\n\n**WASM conversion** with a [link](https://example.invalid).\n', {});
    const html = result.stdout || '';
    const ok = typeof version === 'string' && html.includes('<h1') && html.includes('Arena Runtime Manager') && html.includes('<strong>');
    add('pandoc-wasm-markdown-to-html', status(ok), { packageVersion: pkg.version, pandocVersion: version, outputChars: html.length, outputSha256: crypto.createHash('sha256').update(html).digest('hex'), warnings: result.warnings, stderrHead: (result.stderr || '').slice(0, 500) });
  } catch (e) {
    add('pandoc-wasm-markdown-to-html', 'BLOCKED', { error: String(e && e.stack || e) });
  }

  // espeak-ng WASM: use the documented CLI factory and exercise phoneme output.
  try {
    const espeakPath = path.join(prefix, 'node_modules/espeak-ng/dist/espeak-ng.js');
    const { default: ESpeakNg } = await import('file://' + espeakPath);
    const espeak = await ESpeakNg({ arguments: ['--phonout', 'generated', '--sep=""', '-q', '-b=1', '--ipa=3', '-v', 'en-us', '"Arena runtime manager"'] });
    let phon = '';
    try { phon = espeak.FS.readFile('generated', { encoding: 'utf8' }); } catch (e) {}
    const phonOk = typeof phon === 'string' && phon.trim().length > 0;
    add('espeak-ng-wasm-phoneme-output', status(phonOk), { phonemeChars: phon.length, phonemeHead: phon.slice(0, 300), moduleKeys: Object.keys(espeak).slice(0, 15), wasmSha256: sha(path.join(prefix, 'node_modules/espeak-ng/dist/espeak-ng.wasm')) });
    // espeak-ng WASM can emit a WAV when the CLI is invoked with -w; this build
    // is documented as stripped of the speech player, so a failed WAV is a real
    // limitation rather than a fabricated success.
    let wavPath = path.join(work, 'tts.wav');
    try {
      const wavInstance = await ESpeakNg({ arguments: ['-b=1', '-v', 'en-us', '-w', 'tts.wav', '"Arena runtime manager"'] });
      const wavBytes = wavInstance.FS.readFile('tts.wav');
      fs.writeFileSync(wavPath, Buffer.from(wavBytes));
      const header = Buffer.from(wavBytes.slice(0, 12)).toString('latin1');
      const okWav = wavBytes.length > 44 && header.startsWith('RIFF') && header.slice(8, 12) === 'WAVE';
      add('espeak-ng-wasm-wav-synthesis', status(okWav), { output: artifact(wavPath), header });
    } catch (e) {
      add('espeak-ng-wasm-wav-synthesis', 'BLOCKED', { error: String(e && e.stack || e), reason: 'This stripped espeak-ng WASM build does not provide playable WAV output.' });
    }
  } catch (e) {
    add('espeak-ng-wasm-phoneme-output', 'BLOCKED', { error: String(e && e.stack || e) });
    add('espeak-ng-wasm-wav-synthesis', 'NOT_TESTED', { reason: 'phoneme factory failed' });
  }

  // WebAssembly: instantiate an empty module and confirm API availability.
  try {
    const bytes = Buffer.from('AGFzbQEAAAA=', 'base64');
    const module = new WebAssembly.Module(bytes);
    new WebAssembly.Instance(module);
    add('webassembly-empty-module-instantiation', 'VERIFIED_SESSION_SPECIFIC', { wasmBytes: bytes.length, wasmSha256: crypto.createHash('sha256').update(bytes).digest('hex'), nodeVersion: process.version, modules: process.versions.modules });
  } catch (e) {
    add('webassembly-empty-module-instantiation', 'BLOCKED', { error: String(e && e.stack || e) });
  }

  const summary = {};
  for (const t of tests) summary[t.status] = (summary[t.status] || 0) + 1;
  const receipt = {
    generatedAt: new Date().toISOString(),
    prefix, work, tests, summary,
    status: summary.BLOCKED ? 'PARTIAL' : 'VERIFIED_SESSION_SPECIFIC',
    limits: [
      'Local fixtures and pinned npm WASM packages only; no CDN language/core download.',
      'espeak-ng is a stripped JS/WASM build; phoneme output is proven, playable WAV is not claimed.',
      'OCR confidence is for clean synthetic English text, not arbitrary scans or handwriting.',
    ],
  };
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify({ ok: true, out: outPath, status: receipt.status, summary, sha256: sha(outPath) }, null, 2));
})().catch(e => { console.error(e); process.exit(1); });
