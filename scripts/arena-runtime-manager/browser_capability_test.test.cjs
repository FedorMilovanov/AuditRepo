const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const {
  packageExpectedName,
  packageExpectedVersion,
  importPackageEsm,
  loadPlaywright,
  classifyBrowserError,
  summarizeMatrix,
  summarizeEngine,
  pngDimensions,
  runLddAudit,
  auditManagerRestore,
  parseArgs,
} = require('./browser_capability_test.cjs');

function shaFile(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

function pngCrc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc & 1) ? (0xedb88320 ^ (crc >>> 1)) : (crc >>> 1);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4); length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(pngCrc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

test('scoped package pins split without losing the scope', () => {
  assert.equal(packageExpectedName('@sparticuz/chromium@153.0.0'), '@sparticuz/chromium');
  assert.equal(packageExpectedVersion('@sparticuz/chromium@153.0.0'), '153.0.0');
  assert.equal(packageExpectedName('playwright@1.64.1'), 'playwright');
  assert.equal(packageExpectedVersion('playwright@1.64.1'), '1.64.1');
});

test('ESM packages load through a verified entrypoint confined to their package root', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-esm-package-test-'));
  const modules = path.join(root, 'node_modules');
  const packageRoot = path.join(modules, '@scope', 'demo');
  fs.mkdirSync(path.join(packageRoot, 'build'), { recursive: true });
  fs.writeFileSync(path.join(packageRoot, 'package.json'), JSON.stringify({
    name: '@scope/demo', version: '1.0.0', type: 'module',
    exports: { '.': { default: './build/index.js' } },
  }));
  fs.writeFileSync(path.join(packageRoot, 'build/index.js'), 'export default { loaded: true };');
  fs.mkdirSync(path.join(packageRoot, 'node_modules/.bin'), { recursive: true });
  fs.symlinkSync('../../build/index.js', path.join(packageRoot, 'node_modules/.bin/demo'));
  try {
    const loaded = await importPackageEsm(modules, '@scope/demo');
    assert.equal(loaded.default.loaded, true);
    const outsideTree = path.join(root, 'outside-tree'); fs.mkdirSync(outsideTree);
    const outsideFile = path.join(outsideTree, 'escape.js'); fs.writeFileSync(outsideFile, 'export default false;');
    const escapeLink = path.join(packageRoot, 'node_modules/.bin/escape');
    fs.symlinkSync(outsideFile, escapeLink);
    await assert.rejects(importPackageEsm(modules, '@scope/demo'), /npm \.bin link escapes/);
    fs.rmSync(escapeLink);
    fs.symlinkSync(outsideTree, path.join(packageRoot, 'redirected'), 'dir');
    await assert.rejects(importPackageEsm(modules, '@scope/demo'), /contains a symlink/);
    fs.rmSync(path.join(packageRoot, 'redirected'));
    const badRoot = path.join(modules, 'escape');
    fs.mkdirSync(badRoot, { recursive: true });
    fs.writeFileSync(path.join(badRoot, 'package.json'), JSON.stringify({
      name: 'escape', version: '1.0.0', exports: { '.': { default: '../../outside.js' } },
    }));
    await assert.rejects(importPackageEsm(modules, 'escape'), /escapes its package root/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('Playwright package roots cannot be symlinks into an unreviewed tree', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-playwright-symlink-test-'));
  const modules = path.join(root, 'node_modules');
  const outside = path.join(root, 'outside-playwright');
  fs.mkdirSync(modules);
  fs.mkdirSync(outside);
  fs.writeFileSync(path.join(outside, 'package.json'), JSON.stringify({ name: 'playwright', version: '1.0.0' }));
  fs.symlinkSync(outside, path.join(modules, 'playwright'), 'dir');
  try {
    assert.throws(() => loadPlaywright(modules, 'playwright@1.0.0', 'chromium', {}), /symlink in runtime path/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('Playwright trees reject nested symlinks and package-name impersonation before require', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-playwright-nested-symlink-test-'));
  const modules = path.join(root, 'node_modules');
  const adapter = path.join(modules, 'playwright');
  const core = path.join(adapter, 'node_modules', 'playwright-core');
  const outside = path.join(root, 'outside');
  fs.mkdirSync(core, { recursive: true }); fs.mkdirSync(outside);
  fs.writeFileSync(path.join(adapter, 'package.json'), JSON.stringify({ name: 'playwright', version: '1.0.0', main: 'index.js' }));
  fs.writeFileSync(path.join(adapter, 'index.js'), 'exports.chromium = { launch() {} };');
  fs.writeFileSync(path.join(core, 'package.json'), JSON.stringify({ name: 'playwright-core', version: '1.0.0' }));
  fs.writeFileSync(path.join(core, 'browsers.json'), JSON.stringify({ browsers: [{ name: 'chromium', revision: '10', browserVersion: '10.0.0.0' }] }));
  fs.symlinkSync(outside, path.join(adapter, 'redirected'), 'dir');
  try {
    assert.throws(() => loadPlaywright(modules, 'playwright@1.0.0', 'chromium', { expectedVersion: '10.0.0.0' }), /contains a symlink/);
    fs.rmSync(path.join(adapter, 'redirected'));
    const manifest = JSON.parse(fs.readFileSync(path.join(adapter, 'package.json'), 'utf8'));
    manifest.name = 'impostor'; fs.writeFileSync(path.join(adapter, 'package.json'), JSON.stringify(manifest));
    assert.throws(() => loadPlaywright(modules, 'playwright@1.0.0', 'chromium', { expectedVersion: '10.0.0.0' }), /package name mismatch/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('external Chromium manifest version is distinct from the executable version pin', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-playwright-manifest-test-'));
  const modules = path.join(root, 'node_modules');
  const adapter = path.join(modules, 'playwright');
  const core = path.join(adapter, 'node_modules', 'playwright-core');
  fs.mkdirSync(core, { recursive: true });
  fs.writeFileSync(path.join(adapter, 'package.json'), JSON.stringify({ name: 'playwright', version: '1.0.0', main: 'index.js' }));
  fs.writeFileSync(path.join(adapter, 'index.js'), 'exports.chromium = { launch() {} };');
  fs.writeFileSync(path.join(core, 'package.json'), JSON.stringify({ name: 'playwright-core', version: '1.0.0' }));
  fs.writeFileSync(path.join(core, 'browsers.json'), JSON.stringify({ browsers: [{ name: 'chromium', revision: '10', browserVersion: '156.0.0.0' }] }));
  const config = { expectedVersion: '153.0.0.0' };
  try {
    const loaded = loadPlaywright(modules, 'playwright@1.0.0', 'chromium', config, { checkManifestBrowserVersion: false });
    assert.equal(loaded.browserManifest.browserVersion, '156.0.0.0');
    assert.throws(() => loadPlaywright(modules, 'playwright@1.0.0', 'chromium', config), /browserVersion pin mismatch/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('browser network, TLS, and missing-library failures are distinct', () => {
  assert.equal(classifyBrowserError(new Error('net::ERR_NAME_NOT_RESOLVED')), 'EGRESS_OR_CONNECTIVITY_FAILURE');
  assert.equal(classifyBrowserError(new Error('certificate verify failed')), 'TLS_OR_CERTIFICATE_FAILURE');
  assert.equal(classifyBrowserError(new Error('error while loading shared libraries: libnss3.so: cannot open shared object file')), 'MISSING_LINUX_RUNTIME_LIBRARY');
});

test('an empty engine selection is blocked instead of passing vacuously', () => {
  assert.deepEqual(summarizeMatrix([], []), { summary: {}, ok: false, status: 'BLOCKED' });
});

test('a selected-engine PASS is not promoted to whole-matrix PASS', () => {
  const chromiumOnly = summarizeMatrix([{ name: 'chromium', status: 'VERIFIED_SESSION_SPECIFIC' }], ['chromium']);
  assert.equal(chromiumOnly.ok, true);
  assert.equal(chromiumOnly.status, 'VERIFIED_SESSION_SPECIFIC');
  const firefoxMissing = summarizeMatrix([
    { name: 'chromium', status: 'VERIFIED_SESSION_SPECIFIC' },
    { name: 'firefox', status: 'BLOCKED' },
  ], ['chromium', 'firefox']);
  assert.equal(firefoxMissing.ok, false);
  assert.equal(firefoxMissing.status, 'PARTIAL');
  const failedLaunch = summarizeMatrix([{ name: 'webkit', status: 'BLOCKED' }], ['webkit']);
  assert.equal(failedLaunch.ok, false);
  assert.equal(failedLaunch.status, 'BLOCKED');
});

test('matrix verdict requires exact unique engine identity coverage before it can pass', () => {
  const pass = status => ({ name: 'chromium', status });
  const wrongEngine = summarizeMatrix([{ name: 'webkit', status: 'VERIFIED_SESSION_SPECIFIC' }], ['chromium']);
  assert.equal(wrongEngine.ok, false);
  assert.equal(wrongEngine.status, 'BLOCKED');

  const duplicateEngine = summarizeMatrix([
    pass('VERIFIED_SESSION_SPECIFIC'),
    pass('VERIFIED_SESSION_SPECIFIC'),
  ], ['chromium', 'webkit']);
  assert.equal(duplicateEngine.ok, false);
  assert.equal(duplicateEngine.status, 'BLOCKED');

  const duplicateSelection = summarizeMatrix([pass('VERIFIED_SESSION_SPECIFIC')], ['chromium', 'chromium']);
  assert.equal(duplicateSelection.ok, false);
  assert.equal(duplicateSelection.status, 'BLOCKED');

  const missingIdentity = summarizeMatrix([{ status: 'VERIFIED_SESSION_SPECIFIC' }], ['chromium']);
  assert.equal(missingIdentity.ok, false);
  assert.equal(missingIdentity.status, 'BLOCKED');

  const exactCoverage = summarizeMatrix([
    { name: 'chromium', status: 'VERIFIED_SESSION_SPECIFIC' },
    { name: 'webkit', status: 'VERIFIED_SESSION_SPECIFIC' },
  ], ['chromium', 'webkit']);
  assert.equal(exactCoverage.ok, true);
  assert.equal(exactCoverage.status, 'VERIFIED_SESSION_SPECIFIC');
});

test('PNG evidence checks chunk CRCs, complete structure, decoded rows, and expected dimensions', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-png-validation-test-'));
  const p = path.join(root, 'valid.png');
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(1, 0); ihdr.writeUInt32BE(1, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  const idat = require('node:zlib').deflateSync(Buffer.from([0, 255, 0, 0, 255]));
  const bytes = Buffer.concat([signature, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
  try {
    fs.writeFileSync(p, bytes);
    assert.deepEqual(pngDimensions(p, { width: 1, height: 1 }), { width: 1, height: 1 });
    assert.equal(pngDimensions(p, { width: 2, height: 1 }), null);
    const badCrc = Buffer.from(bytes); badCrc[badCrc.length - 1] ^= 1;
    fs.writeFileSync(p, badCrc);
    assert.equal(pngDimensions(p), null);
    fs.writeFileSync(p, bytes.subarray(0, bytes.length - 4));
    assert.equal(pngDimensions(p), null);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('engine error after a successful launch cannot yield PASS or inconsistent counts', () => {
  const rec = summarizeEngine({
    browserLaunched: true,
    checks: [{ status: 'VERIFIED_SESSION_SPECIFIC' }],
    error: 'repeat launch failed',
  });
  assert.equal(rec.status, 'PARTIAL');
  assert.deepEqual(rec.summary, { total: 2, verified: 1, failed: 1, errors: 1 });
  const preflight = summarizeEngine({ browserLaunched: false, checks: [], error: 'dependency audit failed' });
  assert.equal(preflight.status, 'BLOCKED');
  assert.deepEqual(preflight.summary, { total: 1, verified: 0, failed: 1, errors: 1 });
});

test('core NSS and NSPR mappings must resolve from reviewed runtime roots', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-ldd-root-test-'));
  const bin = path.join(root, 'bin');
  const libs = path.join(root, 'libs');
  const browser = path.join(root, 'browser');
  fs.mkdirSync(bin);
  fs.mkdirSync(libs);
  fs.writeFileSync(browser, 'test executable');
  fs.chmodSync(browser, 0o700);
  for (const name of ['libnspr4.so', 'libnss3.so']) fs.writeFileSync(path.join(libs, name), name);
  const ldd = path.join(bin, 'ldd');
  function writeLdd(firstMapping, includeNss = true) {
    const lines = [firstMapping];
    if (includeNss) lines.push(`libnss3.so => ${path.join(libs, 'libnss3.so')} (0x2)`);
    fs.writeFileSync(ldd, `#!/bin/sh\nprintf '%s\\n' '${lines.join("' '")}'\n`);
    fs.chmodSync(ldd, 0o700);
  }
  try {
    writeLdd(`libnspr4.so => ${path.join(libs, 'libnspr4.so')} (0x1)`);
    const bundled = runLddAudit(browser, { PATH: bin }, [libs]);
    assert.equal(bundled.status, 'VERIFIED_SESSION_SPECIFIC');
    assert.deepEqual(bundled.coreNssMappedOutsideReviewedRoots, []);
    writeLdd('libnspr4.so => /usr/lib/libnspr4.so (0x1)');
    const systemFallback = runLddAudit(browser, { PATH: bin }, [libs]);
    assert.equal(systemFallback.status, 'BLOCKED');
    assert.deepEqual(systemFallback.coreNssMappedOutsideReviewedRoots, ['libnspr4.so']);
    writeLdd('libfoo.so => /usr/lib/libfoo.so (0x3)', false);
    const webkitNoNssDependency = runLddAudit(browser, { PATH: bin }, [libs], { requireCoreNss: false });
    assert.equal(webkitNoNssDependency.status, 'VERIFIED_SESSION_SPECIFIC');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('empty path override is retained so a stale config path cannot leak back in', () => {
  const args = parseArgs(['--webkit-install', '', '--engines', 'chromium,webkit']);
  assert.equal(args.webkitInstall, '');
  assert.deepEqual(args.engines, ['chromium', 'webkit']);
});

test('CLI propagates BLOCKED status as a nonzero exit without attempting browser launch', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-browser-cli-no-runtime-'));
  const work = path.join(root, 'work');
  const results = path.join(root, 'results');
  const out = path.join(results, 'browser-capability.json');
  const config = path.join(__dirname, '../../verification/arena-capability-expansion-2026-12-13/browser-config.json');
  const catalog = path.join(__dirname, 'runtime-catalog.json');
  try {
    const child = spawnSync(process.execPath, [
      path.join(__dirname, 'browser_capability_test.cjs'),
      '--config', config, '--catalog', catalog,
      '--engines', 'chromium', '--chromium-prefix', '', '--webkit-install', '',
      '--work', work, '--results', results, '--out', out,
    ], { encoding: 'utf8', timeout: 15000 });
    assert.equal(child.error, undefined, child.error && child.error.message);
    assert.equal(child.status, 1, child.stdout + child.stderr);
    const receipt = JSON.parse(fs.readFileSync(out, 'utf8'));
    assert.equal(receipt.ok, false);
    assert.equal(receipt.status, 'BLOCKED');
    assert.equal(receipt.harnessSha256, shaFile(path.join(__dirname, 'browser_capability_test.cjs')));
    assert.equal(receipt.engines[0].browserLaunched, undefined);
    assert.equal(receipt.engines[0].status, 'BLOCKED');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('CLI rejects an empty engine list and emits only a private BLOCKED receipt', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-browser-cli-empty-engines-'));
  const results = path.join(root, 'results');
  fs.mkdirSync(results, { mode: 0o700 });
  const out = path.join(results, 'browser-capability.json');
  const config = path.join(__dirname, '../../verification/arena-capability-expansion-2026-12-13/browser-config.json');
  const catalog = path.join(__dirname, 'runtime-catalog.json');
  try {
    const child = spawnSync(process.execPath, [
      path.join(__dirname, 'browser_capability_test.cjs'),
      '--config', config, '--catalog', catalog,
      '--engines', '', '--work', path.join(root, 'work'), '--results', results, '--out', out,
    ], { encoding: 'utf8', timeout: 15000 });
    assert.equal(child.error, undefined, child.error && child.error.message);
    assert.equal(child.status, 1);
    const receipt = JSON.parse(fs.readFileSync(out, 'utf8'));
    assert.equal(receipt.status, 'BLOCKED');
    assert.equal(receipt.ok, false);
    assert.equal(fs.statSync(out).mode & 0o077, 0);
    assert.deepEqual(fs.readdirSync(results), ['browser-capability.json']);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('failure fallback never mutates stale results or writes a matrix over an engine receipt name', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-browser-cli-stale-results-'));
  const stale = path.join(root, 'stale');
  const reserved = path.join(root, 'reserved');
  fs.mkdirSync(stale, { mode: 0o700 }); fs.mkdirSync(reserved, { mode: 0o700 });
  const keep = path.join(stale, 'keep.json'); fs.writeFileSync(keep, '{"keep":true}\n');
  const config = path.join(__dirname, '../../verification/arena-capability-expansion-2026-12-13/browser-config.json');
  const catalog = path.join(__dirname, 'runtime-catalog.json');
  function invoke(resultsDir, out) {
    return spawnSync(process.execPath, [
      path.join(__dirname, 'browser_capability_test.cjs'),
      '--config', config, '--catalog', catalog, '--engines', '',
      '--work', path.join(root, `work-${path.basename(resultsDir)}`), '--results', resultsDir, '--out', out,
    ], { encoding: 'utf8', timeout: 15000 });
  }
  try {
    const staleOut = path.join(stale, 'browser-capability.json');
    const staleChild = invoke(stale, staleOut);
    assert.equal(staleChild.status, 1);
    assert.equal(fs.existsSync(staleOut), false);
    assert.equal(fs.readFileSync(keep, 'utf8'), '{"keep":true}\n');
    const reservedOut = path.join(reserved, 'browser-webkit.json');
    const reservedChild = invoke(reserved, reservedOut);
    assert.equal(reservedChild.status, 1);
    assert.equal(fs.existsSync(reservedOut), false);
    assert.deepEqual(fs.readdirSync(reserved), []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('Runtime Manager-owned failed prefix is never accepted for reuse', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-browser-manager-proof-'));
  const prefix = path.join(base, 'prefix');
  fs.mkdirSync(prefix, { mode: 0o700 });
  fs.writeFileSync(path.join(prefix, '.arena-runtime-prefix-owner'), `${'a'.repeat(32)}\n`);
  const catalog = path.join(base, 'catalog.json');
  fs.writeFileSync(catalog, JSON.stringify({ catalogVersion: 'test', profiles: { chromium: ['chromium-sparticuz'] } }));
  try {
    assert.throws(() => auditManagerRestore(prefix, catalog, 'chromium'), /no successful restore attestation/);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('a dangling Runtime Manager owner marker cannot downgrade an attested prefix to unmanaged', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-browser-manager-dangling-marker-'));
  const prefix = path.join(base, 'prefix');
  fs.mkdirSync(prefix, { mode: 0o700 });
  const catalog = path.join(base, 'catalog.json');
  fs.writeFileSync(catalog, JSON.stringify({ catalogVersion: 'test', profiles: { chromium: [] } }));
  fs.symlinkSync(path.join(base, 'missing-marker-target'), path.join(prefix, '.arena-runtime-prefix-owner'));
  try {
    assert.throws(() => auditManagerRestore(prefix, catalog, 'chromium'), /symlink in runtime path/);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('Runtime Manager reuse needs matching profile, prefix, catalog digest and closure PASS', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-browser-manager-reuse-'));
  const prefix = path.join(base, 'prefix');
  fs.mkdirSync(prefix, { mode: 0o700 });
  const ownerRunId = 'a'.repeat(32);
  fs.writeFileSync(path.join(prefix, '.arena-runtime-prefix-owner'), `${ownerRunId}\n`);
  const catalog = path.join(base, 'catalog.json');
  fs.writeFileSync(catalog, JSON.stringify({ catalogVersion: 'test-catalog', profiles: { chromium: ['chromium-sparticuz'] } }));
  const receipt = {
    status: 'VERIFIED_SESSION_SPECIFIC',
    prefix,
    prefixOwnerRunId: ownerRunId,
    profiles: ['chromium'],
    requestedArtifactIds: ['chromium-sparticuz'],
    catalogVersion: 'test-catalog',
    catalogSha256: shaFile(catalog),
    installedClosureComparison: { match: true },
  };
  const receiptPath = path.join(prefix, '.arena-runtime-restore.json');
  try {
    fs.writeFileSync(receiptPath, JSON.stringify(receipt));
    const verified = auditManagerRestore(prefix, catalog, 'chromium');
    assert.equal(verified.status, 'VERIFIED_SESSION_SPECIFIC');
    assert.equal(verified.closureMatch, true);
    receipt.prefixOwnerRunId = 'different-run';
    fs.writeFileSync(receiptPath, JSON.stringify(receipt));
    assert.throws(() => auditManagerRestore(prefix, catalog, 'chromium'), /does not match this prefix owner run/);
    receipt.prefixOwnerRunId = ownerRunId;
    receipt.catalogSha256 = '0'.repeat(64);
    fs.writeFileSync(receiptPath, JSON.stringify(receipt));
    assert.throws(() => auditManagerRestore(prefix, catalog, 'chromium'), /catalog SHA-256 differs/);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});
