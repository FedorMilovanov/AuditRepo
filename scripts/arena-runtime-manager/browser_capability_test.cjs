#!/usr/bin/env node
/**
 * P1 browser capability matrix: one common local-fixture contract on the
 * catalog-restored Chromium and the existing clean3 Playwright WebKit runtime.
 * Firefox remains BLOCKED with exact source/library evidence; no unsafe
 * browser flags and no dangerous WebKit sandbox flag are used.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { spawnSync } = require('child_process');

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  }
  return out;
}
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const artifact = p => fs.existsSync(p) ? { path: p, bytes: fs.statSync(p).size, sha256: sha(p) } : { path: p, exists: false, status: 'BLOCKED' };
const status = ok => ok ? 'VERIFIED_SESSION_SPECIFIC' : 'BLOCKED';

const HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Arena W11+ browser matrix</title>
<style>body{font:16px sans-serif;margin:2rem}#ok{color:#123}#box{width:120px;height:60px;background:#c0392b}</style>
</head><body>
<main><h1 id="ok">Arena browser matrix ready</h1>
<button id="btn" type="button">click</button>
<input id="field" type="text" value="">
<canvas id="canvas" width="32" height="32"></canvas>
<svg id="svg" width="40" height="40" xmlns="http://www.w3.org/2000/svg"><rect width="40" height="40" fill="teal"/></svg>
<div id="box"></div><output id="out"></output></main>
<script>
document.getElementById('btn').addEventListener('click', () => {
  document.getElementById('out').textContent = 'clicked';
});
const c = document.getElementById('canvas').getContext('2d');
c.fillStyle = '#123456'; c.fillRect(0, 0, 32, 32);
</script></body></html>`;

function pngDimensions(p) {
  const b = fs.readFileSync(p);
  if (b.slice(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

async function runContract(browser, name, cfg, work, fixture) {
  const rec = { name, engine: name, startedAt: new Date().toISOString(), checks: [], externalRequests: [] };
  const context = await browser.newContext({ viewport: fixture.viewport, serviceWorkers: 'block' });
  const page = await context.newPage();
  page.on('request', req => {
    const u = req.url();
    if (!/^(about:|data:|blob:)/.test(u)) rec.externalRequests.push(u);
  });
  try {
    await page.setContent(HTML, { waitUntil: 'load' });
    const title = await page.title();
    const text = await page.locator('#ok').textContent();
    rec.checks.push({ name: 'title-and-dom', status: status(title === fixture.title && text === fixture.expectedText), title, text });
    await page.click('#btn');
    const clicked = await page.locator('#out').textContent();
    rec.checks.push({ name: 'button-click', status: status(clicked === fixture.expectedButtonText), clicked });
    await page.fill('#field', fixture.inputValue);
    const inputValue = await page.inputValue('#field');
    rec.checks.push({ name: 'input-fill', status: status(inputValue === fixture.inputValue), inputValue });
    const ua = await page.evaluate(() => navigator.userAgent);
    rec.checks.push({ name: 'user-agent', status: status(ua.includes(cfg.expectedUserAgentSubstring)), userAgent: ua, expectedSubstring: cfg.expectedUserAgentSubstring });
    const canvas = await page.evaluate(() => document.getElementById('canvas').toDataURL('image/png'));
    rec.checks.push({ name: 'canvas-2d-png', status: status(canvas.startsWith('data:image/png;base64,')), dataUrlChars: canvas.length });
    const svgBox = await page.locator('#svg').boundingBox();
    rec.checks.push({ name: 'inline-svg-layout', status: status(svgBox && svgBox.width === 40 && svgBox.height === 40), box: svgBox });
    const color = await page.evaluate(() => getComputedStyle(document.getElementById('box')).backgroundColor);
    rec.checks.push({ name: 'css-computed-style', status: status(/rgb\(192, 57, 43\)/.test(color)), color });
    const screenshot = path.join(work, `${name}-screenshot.png`);
    await page.screenshot({ path: screenshot });
    const dims = pngDimensions(screenshot);
    rec.checks.push({ name: 'screenshot-png', status: status(dims && dims.width === fixture.viewport.width && dims.height === fixture.viewport.height), output: artifact(screenshot), dimensions: dims });
    const version = browser.version();
    rec.checks.push({ name: 'browser-version', status: status(version === cfg.expectedVersion), version, expectedVersion: cfg.expectedVersion });
    rec.checks.push({ name: 'no-external-requests', status: status(rec.externalRequests.length === 0), externalRequests: rec.externalRequests });
    rec.browserVersion = version;
    rec.userAgent = ua;
  } finally {
    await context.close();
  }
  const failed = rec.checks.filter(c => c.status !== 'VERIFIED_SESSION_SPECIFIC');
  rec.summary = { total: rec.checks.length, verified: rec.checks.length - failed.length, blocked: failed.length };
  rec.status = failed.length === 0 ? 'VERIFIED_SESSION_SPECIFIC' : 'PARTIAL';
  return rec;
}

async function runChromium(cfg, work, fixture, out) {
  fs.mkdirSync(cfg.tmpDir, { recursive: true });
  const priorTmp = process.env.TMPDIR;
  const priorLd = process.env.LD_LIBRARY_PATH;
  process.env.TMPDIR = cfg.tmpDir;
  const al2023Br = path.join(cfg.prefix, 'node_modules/@sparticuz/chromium/bin/al2023.tar.br');
  const al2023Tar = path.join(work, 'al2023.tar');
  const libsDir = path.join(work, 'chromium-libs');
  fs.mkdirSync(libsDir, { recursive: true });
  if (!fs.existsSync(path.join(libsDir, 'lib/libnspr4.so'))) {
    fs.writeFileSync(al2023Tar, zlib.brotliDecompressSync(fs.readFileSync(al2023Br)));
    const untar = spawnSync('tar', ['-xf', al2023Tar, '-C', libsDir, '--no-same-owner'], { encoding: 'utf8', timeout: 60000 });
    if (untar.status !== 0) throw new Error('al2023.tar extraction failed: ' + (untar.stderr || untar.stdout));
  }
  process.env.LD_LIBRARY_PATH = `${path.join(libsDir, 'lib')}${priorLd ? ':' + priorLd : ''}`;
  try {
    const playwright = require(path.join(cfg.prefix, 'node_modules/playwright'));
    const chromiumPkg = path.join(cfg.prefix, 'node_modules/@sparticuz/chromium/build/index.js');
    const Chromium = (await import('file://' + chromiumPkg)).default;
    const executablePath = await Chromium.executablePath();
    const browser = await playwright.chromium.launch({ executablePath, headless: true, args: cfg.safeArgs, timeout: 180000 });
    let rec;
    try {
      rec = await runContract(browser, 'chromium', cfg, work, fixture);
    } finally {
      await browser.close();
    }
    rec.launch = { executablePath, executableSha256: fs.existsSync(executablePath) ? sha(executablePath) : null, args: cfg.safeArgs, unsafeArgsExcluded: cfg.unsafeArgsExcluded, nssLibs: { archive: al2023Br, archiveSha256: sha(al2023Br), extractedLibDir: path.join(libsDir, 'lib'), libnspr4Sha256: sha(path.join(libsDir, 'lib/libnspr4.so')) }, ldLibraryPath: process.env.LD_LIBRARY_PATH, playwrightVersion: require(path.join(cfg.prefix, 'node_modules/playwright/package.json')).version, packageVersion: require(path.join(cfg.prefix, 'node_modules/@sparticuz/chromium/package.json')).version };
    rec.limits = ['Headless Chromium 153 from an npm tarball; no real device, GPU, headful or Safari coverage.', 'Safe launch args only; the package’s full args list was not copied because it contains --disable-web-security.'];
    fs.writeFileSync(path.join(out, 'browser-chromium.json'), JSON.stringify(rec, null, 2) + '\n');
    return rec;
  } finally {
    if (priorTmp === undefined) delete process.env.TMPDIR; else process.env.TMPDIR = priorTmp;
    if (priorLd === undefined) delete process.env.LD_LIBRARY_PATH; else process.env.LD_LIBRARY_PATH = priorLd;
  }
}

async function runWebkit(cfg, work, fixture, out) {
  const install = cfg.install;
  const state = path.join(install, '.cache');
  for (const d of ['xdg-runtime', 'xdg-cache', 'fontconfig', 'tmp']) fs.mkdirSync(path.join(state, d), { recursive: true });
  const merged = { ...process.env, ...cfg.env, PATH: `${install}/libs/usr/bin:${process.env.PATH || ''}`, NODE_PATH: path.join(install, 'node/node_modules') };
  for (const [k, v] of Object.entries(merged)) process.env[k] = v;
  const pw = require(path.join(install, 'node/node_modules/playwright'));
  const browser = await pw.webkit.launch({ executablePath: cfg.launcher, headless: true, timeout: 180000 });
  let rec;
  try {
    rec = await runContract(browser, 'webkit', cfg, work, fixture);
  } finally {
    await browser.close();
  }
  rec.launch = { executablePath: cfg.launcher, launcherSha256: sha(cfg.launcher), playwrightVersion: require(path.join(install, 'node/node_modules/playwright/package.json')).version, revision: cfg.revision, internalSandbox: cfg.internalSandbox, dangerousFlagExcluded: cfg.dangerousFlagExcluded, envOverrides: Object.keys(cfg.env) };
  rec.limits = [
    'Headless WPE WebKit 27.2 with software Mesa surfaceless; no GPU, real device or headful claim.',
    'Internal WebKit process sandbox remains NOT ESTABLISHED; point 05 of the strict re-audit remains PARTIAL.',
    'No WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1; external bwrap was not used in this matrix.',
  ];
  fs.writeFileSync(path.join(out, 'browser-webkit.json'), JSON.stringify(rec, null, 2) + '\n');
  return rec;
}

function runFirefox(cfg, out) {
  const binary = path.join(path.dirname(path.dirname(cfg.vanillaBinary.path)), 'firefox', 'firefox');
  const candidate = cfg.vanillaBinary.path;
  const ldd = fs.existsSync(candidate) ? spawnSync('ldd', [candidate], { encoding: 'utf8', timeout: 30000 }) : null;
  const missing = ldd ? ldd.stdout.split('\n').filter(l => l.includes('not found')).map(l => l.trim()) : [];
  const jugglerFiles = fs.existsSync(path.dirname(candidate)) ? fs.readdirSync(path.dirname(candidate)).filter(n => /juggler/i.test(n)) : [];
  const rec = {
    name: 'firefox',
    status: 'BLOCKED',
    expectedVersion: cfg.expectedVersion,
    revision: cfg.revision,
    officialUrl: cfg.officialUrl,
    reason: cfg.reason,
    vanillaBinary: {
      ...cfg.vanillaBinary,
      exists: fs.existsSync(candidate),
      lddExitCode: ldd ? ldd.status : null,
      lddMissing: missing,
      jugglerFiles,
      conclusion: 'Vanilla Firefox 60.7 ESR is not an original Playwright Firefox runtime; no Juggler and missing host libraries.'
    },
    limits: ['No launch attempted as original Playwright Firefox; official r1572/159.0 ZIP is on a blocked CDN.', 'Vanilla binary is retained only as a negative-control diagnostic, not a substitute.'],
    evidence: ['results/sources.json', 'results/browser-restore.json'],
  };
  fs.writeFileSync(path.join(out, 'browser-firefox.json'), JSON.stringify(rec, null, 2) + '\n');
  return rec;
}

(async () => {
  const a = parseArgs(process.argv.slice(2));
  const config = JSON.parse(fs.readFileSync(path.resolve(a.config), 'utf8'));
  const work = path.resolve(a.work);
  const out = path.resolve(a.results || path.dirname(path.resolve(a.out)));
  fs.mkdirSync(work, { recursive: true });
  fs.mkdirSync(out, { recursive: true });
  const engines = [];
  for (const [name, cfg] of Object.entries(config.runtimes)) {
    if (name === 'chromium' && cfg.enabled) engines.push(await runChromium(cfg, work, config.fixture, out));
    else if (name === 'webkit' && cfg.enabled) engines.push(await runWebkit(cfg, work, config.fixture, out));
    else if (name === 'firefox') engines.push(runFirefox(cfg, out));
  }
  const summary = {};
  for (const e of engines) summary[e.status] = (summary[e.status] || 0) + 1;
  const receipt = {
    generatedAt: new Date().toISOString(),
    configSha256: sha(path.resolve(a.config)),
    work, out, engines, summary,
    status: 'PARTIAL',
    rationale: 'Chromium and WebKit local-fixture contracts are session-specific; official Firefox is BLOCKED and no project-specific browser contract was re-run here.',
    boundaries: [
      'One common synthetic local HTML fixture per engine; not a full Web Platform Test suite.',
      'Software/headless rendering only; no GPU, real device, mobile, accessibility or print coverage.',
      'Point 05 and point 08 of the finalized strict WebKit re-audit are unchanged: PARTIAL and PENDING.',
    ],
  };
  const outPath = path.resolve(a.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify({ ok: true, out: outPath, status: receipt.status, summary, engines: engines.map(e => ({ name: e.name, status: e.status, browserVersion: e.browserVersion })) }, null, 2));
})().catch(e => { console.error(e); process.exit(1); });
