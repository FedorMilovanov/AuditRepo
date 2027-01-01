#!/usr/bin/env node
/**
 * Isolated browser runtime check for the catalog-pinned Chromium profile and
 * the original Playwright WebKit install. This script never installs packages
 * or downloads browser binaries. It verifies the selected existing runtime,
 * Linux dependency closure, real launch, DOM/JS/interactions/screenshot, and a
 * clean second launch. Firefox is reported as BLOCKED when the only configured
 * source is the disallowed Playwright CDN; no substitute is treated as Firefox.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '../..');
const DEFAULT_CONFIG = path.join(ROOT, 'verification/arena-capability-expansion-2026-12-13/browser-config.json');
const WEBKIT_AUDITOR = path.join(ROOT, 'verification/arena-webkit-original-2026-12-13/audit-dependencies.py');
const WEBKIT_LAUNCHER_SOURCE = path.join(ROOT, 'verification/arena-webkit-original-2026-12-13/launcher.sh');
const WEBKIT_PIN = {
  revision: 2388,
  browserVersion: '27.2',
  zipSha256: 'b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba',
  libsSha256: 'fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4',
  minibrowserSha256: '9dee6b7db29c45211044a850de213cb27fa4e7ba8b0f5ce7192d05a9135c3fbd',
};
const CHROMIUM_SAFE_ARGS = ['--no-sandbox', '--disable-dev-shm-usage'];
const NSS_NSPR_FILES = [
  'libnspr4.so', 'libnss3.so', 'libnssutil3.so', 'libsmime3.so',
  'libssl3.so', 'libplc4.so', 'libplds4.so',
];
const CORE_NSS_NSPR_FILES = ['libnspr4.so', 'libnss3.so'];

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const key = argv[i].slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) {
      out[key] = next;
      i++;
    } else {
      out[key] = true;
    }
  }
  if (typeof out.engines === 'string') out.engines = out.engines.split(',').map(x => x.trim()).filter(Boolean);
  return out;
}

const shaBuffer = b => crypto.createHash('sha256').update(b).digest('hex');
const shaFile = p => shaBuffer(fs.readFileSync(p));
const isInside = (parent, child) => {
  const rel = path.relative(path.resolve(parent), path.resolve(child));
  return rel === '' || (!rel.startsWith(`..${path.sep}`) && rel !== '..' && !path.isAbsolute(rel));
};

function pathExistsLstat(p) {
  try { fs.lstatSync(p); return true; }
  catch (e) { if (e.code === 'ENOENT') return false; throw e; }
}

function ensurePrivateOutputDirectory(rawPath, label) {
  const absolute = assertNoSymlinkComponents(rawPath);
  if (isInside(ROOT, absolute)) throw new Error(`${label} must be outside the repository`);
  if (!pathExistsLstat(absolute)) fs.mkdirSync(absolute, { recursive: true, mode: 0o700 });
  const stat = realDirectory(absolute, label);
  if ((stat.mode & 0o077) !== 0) throw new Error(`${label} must be private (mode 0700 or stricter): ${absolute}`);
  return absolute;
}

function assertOnlyRunOwnedEntries(directory, allowedEntries, label) {
  const allowed = new Set(allowedEntries);
  const unexpected = fs.readdirSync(directory).filter(name => !allowed.has(name));
  if (unexpected.length) throw new Error(`${label} is not fresh; unexpected entries: ${unexpected.join(', ')}`);
}

function validateOptionalOwnerMarker(directory, filename, label) {
  const marker = path.join(directory, filename);
  if (!pathExistsLstat(marker)) return false;
  const stat = realFile(marker, `${label} owner marker`);
  if ((stat.mode & 0o077) !== 0 || !/^[a-f0-9]{32}\n?$/.test(fs.readFileSync(marker, 'utf8'))) {
    throw new Error(`${label} owner marker is not private or has an invalid run id`);
  }
  return true;
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function realFile(p, label = p) {
  let st;
  try { st = fs.lstatSync(p); } catch (e) { throw new Error(`${label} is missing: ${p} (${e.code || e.message})`); }
  if (!st.isFile() || st.isSymbolicLink()) throw new Error(`${label} must be a regular, non-symlink file: ${p}`);
  return st;
}

function realDirectory(p, label = p) {
  let st;
  try { st = fs.lstatSync(p); } catch (e) { throw new Error(`${label} is missing: ${p} (${e.code || e.message})`); }
  if (!st.isDirectory() || st.isSymbolicLink()) throw new Error(`${label} must be a real, non-symlink directory: ${p}`);
  return st;
}

function assertNoSymlinkTree(rawPath, label) {
  const root = assertNoSymlinkComponents(rawPath);
  realDirectory(root, label);
  const stack = [root];
  let files = 0, directories = 0, entries = 0;
  while (stack.length) {
    const directory = stack.pop();
    realDirectory(directory, `${label} directory`);
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      entries++;
      if (entries > 100000) throw new Error(`${label} exceeds the 100000-entry audit limit`);
      const child = path.join(directory, entry.name);
      const stat = fs.lstatSync(child);
      if (stat.isSymbolicLink()) {
        const relParts = path.relative(root, child).split(path.sep);
        const npmBinLink = relParts.length === 3 && relParts[0] === 'node_modules' && relParts[1] === '.bin';
        if (!npmBinLink) throw new Error(`${label} contains a symlink: ${child}`);
        let resolvedTarget, targetStat;
        try { resolvedTarget = fs.realpathSync(child); targetStat = fs.statSync(child); }
        catch { throw new Error(`${label} contains a dangling npm .bin link: ${child}`); }
        if (!isInside(root, resolvedTarget) || !targetStat.isFile()) throw new Error(`${label} npm .bin link escapes its package tree: ${child} -> ${resolvedTarget}`);
        continue;
      }
      if (stat.isDirectory()) {
        directories++;
        stack.push(child);
      } else if (stat.isFile()) {
        files++;
      } else {
        throw new Error(`${label} contains a non-regular filesystem entry: ${child}`);
      }
    }
  }
  return { root, files, directories };
}

function assertNoSymlinkComponents(rawPath) {
  const raw = String(rawPath);
  if (raw.split(/[\\/]+/).includes('..')) throw new Error(`parent traversal in runtime path: ${raw}`);
  const absolute = path.resolve(raw);
  let current = path.parse(absolute).root;
  const relative = absolute.slice(current.length).split(path.sep).filter(Boolean);
  for (const component of relative) {
    current = path.join(current, component);
    try {
      if (fs.lstatSync(current).isSymbolicLink()) throw new Error(`symlink in runtime path: ${current}`);
    } catch (e) {
      if (e.code === 'ENOENT') continue;
      throw e;
    }
  }
  return absolute;
}

function packageExpectedVersion(spec) {
  if (typeof spec !== 'string') return null;
  const at = spec.lastIndexOf('@');
  return at >= 0 ? spec.slice(at + 1) : null;
}

function packageExpectedName(spec) {
  if (typeof spec !== 'string') return null;
  const at = spec.lastIndexOf('@');
  return at > 0 ? spec.slice(0, at) : spec;
}

function classifyBrowserError(error) {
  const text = String(error && (error.stack || error.message) || error || '');
  if (/error while loading shared libraries|cannot open shared object file|\.so(?:\.[0-9]+)*: not found/i.test(text)) return 'MISSING_LINUX_RUNTIME_LIBRARY';
  if (/certificate|\bTLS\b|\bSSL\b|ERR_CERT_|CERT_AUTHORITY_INVALID/i.test(text)) return 'TLS_OR_CERTIFICATE_FAILURE';
  if (/ERR_NAME_NOT_RESOLVED|EAI_AGAIN|ENETUNREACH|ECONNREFUSED|ERR_CONNECTION_|network is unreachable|no route to host|could not resolve|failed to connect/i.test(text)) return 'EGRESS_OR_CONNECTIVITY_FAILURE';
  if (/timed out|timeout|TimeoutError/i.test(text)) return 'TIMEOUT';
  if (/EACCES|permission denied|not executable/i.test(text)) return 'EXECUTABLE_PERMISSION_FAILURE';
  if (/ENOENT|Executable doesn't exist|No such file or directory/i.test(text)) return 'EXECUTABLE_OR_PATH_MISSING';
  return 'BROWSER_LAUNCH_OR_CONTRACT_ERROR';
}

function packageJsonAt(nodeModulesDir, name) {
  const p = path.join(nodeModulesDir, name, 'package.json');
  // lstat each ancestor before existsSync/require can follow a package-root
  // symlink into an unreviewed tree. A dangling package link is also rejected.
  assertNoSymlinkComponents(p);
  if (!fs.existsSync(p)) return null;
  realFile(p, `${name} package.json`);
  const data = readJson(p);
  if (data.name !== name) throw new Error(`${name} package name mismatch: manifest declares ${data.name || '(missing)'}`);
  return { path: p, data };
}

async function importPackageEsm(nodeModulesDir, name) {
  const pkg = packageJsonAt(nodeModulesDir, name);
  if (!pkg) throw new Error(`ESM package is absent: ${name}`);
  const root = path.dirname(pkg.path);
  assertNoSymlinkTree(root, `${name} ESM package tree`);
  const exported = pkg.data.exports && pkg.data.exports['.'];
  const entry = typeof exported === 'string'
    ? exported
    : (exported && (exported.default || exported.import)) || pkg.data.module || pkg.data.main;
  if (typeof entry !== 'string' || !entry) throw new Error(`${name} has no explicit ESM entry point`);
  const entryPath = path.resolve(root, entry);
  if (!isInside(root, entryPath)) throw new Error(`${name} ESM entry point escapes its package root`);
  assertNoSymlinkComponents(entryPath);
  realFile(entryPath, `${name} ESM entry point`);
  return import(pathToFileURL(entryPath).href);
}

function corePackageFor(nodeModulesDir, packageName, packageRoot) {
  if (packageName === 'playwright-core') return packageJsonAt(nodeModulesDir, 'playwright-core');
  const adjacent = path.join(packageRoot, 'node_modules', 'playwright-core', 'package.json');
  assertNoSymlinkComponents(adjacent);
  if (fs.existsSync(adjacent)) {
    realFile(adjacent, 'nested playwright-core package.json');
    const data = readJson(adjacent);
    if (data.name !== 'playwright-core') throw new Error(`nested playwright-core package name mismatch: ${data.name || '(missing)'}`);
    return { path: adjacent, data };
  }
  return packageJsonAt(nodeModulesDir, 'playwright-core');
}

function loadPlaywright(nodeModulesDir, expectedSpec, engine, cfg, options = {}) {
  const expectedVersion = packageExpectedVersion(expectedSpec);
  const preferredName = packageExpectedName(expectedSpec) || 'playwright';
  if (!expectedVersion) throw new Error(`no exact Playwright version pin in config: ${expectedSpec}`);
  const candidates = preferredName === 'playwright'
    ? ['playwright', 'playwright-core']
    : [preferredName];
  let selected = null;
  for (const name of candidates) {
    const pkg = packageJsonAt(nodeModulesDir, name);
    if (pkg) { selected = { ...pkg, name }; break; }
  }
  if (!selected) throw new Error(`neither pinned Playwright adapter nor exact-version playwright-core exists under ${nodeModulesDir}`);
  if (selected.data.version !== expectedVersion) {
    throw new Error(`Playwright version mismatch: expected ${expectedVersion}, found ${selected.data.version} (${selected.name})`);
  }
  const selectedRoot = path.dirname(selected.path);
  const core = corePackageFor(nodeModulesDir, selected.name, selectedRoot);
  if (!core) throw new Error(`Playwright adapter ${selected.name}@${selected.data.version} has no resolvable playwright-core dependency`);
  assertNoSymlinkTree(selectedRoot, `${selected.name} package tree`);
  const coreRoot = path.dirname(core.path);
  if (!isInside(selectedRoot, coreRoot)) assertNoSymlinkTree(coreRoot, 'playwright-core package tree');
  if (core.data.version !== expectedVersion) {
    throw new Error(`Playwright adapter/core mismatch: ${selected.name}@${selected.data.version} resolves playwright-core@${core.data.version}`);
  }
  const browsersJsonPath = path.join(path.dirname(core.path), 'browsers.json');
  assertNoSymlinkComponents(browsersJsonPath);
  realFile(browsersJsonPath, 'Playwright browser revision manifest');
  const manifest = readJson(browsersJsonPath);
  const browserEntry = (manifest.browsers || []).find(x => x.name === engine);
  if (!browserEntry) throw new Error(`Playwright ${expectedVersion} browsers.json has no ${engine} entry`);
  if (cfg.revision !== undefined && String(browserEntry.revision) !== String(cfg.revision)) {
    throw new Error(`${engine} revision mismatch: config expects ${cfg.revision}, package manifest has ${browserEntry.revision}`);
  }
  if (options.checkManifestBrowserVersion !== false && cfg.expectedVersion && String(browserEntry.browserVersion) !== String(cfg.expectedVersion)) {
    throw new Error(`${engine} browserVersion pin mismatch: config expects ${cfg.expectedVersion}, Playwright manifest has ${browserEntry.browserVersion}`);
  }
  const api = require(selectedRoot);
  if (!api[engine] || typeof api[engine].launch !== 'function') throw new Error(`${selected.name}@${selected.data.version} has no ${engine}.launch API`);
  return {
    api,
    browserType: api[engine],
    package: { name: selected.name, version: selected.data.version, path: selected.path, sha256: shaFile(selected.path) },
    core: { version: core.data.version, path: core.path, sha256: shaFile(core.path) },
    browserManifest: { name: browserEntry.name, revision: browserEntry.revision, browserVersion: browserEntry.browserVersion },
    adapterFallback: selected.name !== preferredName,
  };
}

function auditManagerRestore(prefix, catalogPath, expectedProfile) {
  const ownerMarker = path.join(prefix, '.arena-runtime-prefix-owner');
  assertNoSymlinkComponents(ownerMarker);
  if (!pathExistsLstat(ownerMarker)) return { status: 'NOT_TESTED', reason: 'prefix was not created by Runtime Manager; package/engine versions and real launch are still checked independently' };
  realFile(ownerMarker, 'Runtime Manager owner marker');
  const ownerRunId = fs.readFileSync(ownerMarker, 'utf8').trim();
  if (!/^[a-f0-9]{32}$/.test(ownerRunId)) throw new Error('Runtime Manager owner marker is invalid; prefix provenance is not accepted');
  const receiptPath = path.join(prefix, '.arena-runtime-restore.json');
  assertNoSymlinkComponents(receiptPath);
  if (!pathExistsLstat(receiptPath)) throw new Error('Runtime Manager-owned prefix has no successful restore attestation; it may be a partial/failed install. Use a fresh prefix; this path will not be treated as ready.');
  realFile(receiptPath, 'Runtime Manager restore receipt');
  const receipt = readJson(receiptPath);
  const catalog = readJson(catalogPath);
  const catalogSha = shaFile(catalogPath);
  if (receipt.status !== 'VERIFIED_SESSION_SPECIFIC' || receipt.installedClosureComparison?.match !== true) {
    throw new Error('Runtime Manager restore receipt is not a successful exact-closure result');
  }
  if (receipt.prefixOwnerRunId !== ownerRunId) throw new Error('Runtime Manager restore receipt does not match this prefix owner run');
  if (path.resolve(receipt.prefix) !== path.resolve(prefix)) throw new Error('Runtime Manager restore receipt belongs to a different prefix');
  if (receipt.catalogSha256 !== catalogSha) throw new Error('Runtime Manager restore receipt catalog SHA-256 differs from the current catalog');
  if (!(receipt.profiles || []).includes(expectedProfile)) throw new Error(`Runtime Manager receipt does not include the ${expectedProfile} profile`);
  const requiredIds = catalog.profiles?.[expectedProfile] || [];
  const selectedIds = new Set(receipt.requestedArtifactIds || []);
  const missing = requiredIds.filter(id => !selectedIds.has(id));
  if (missing.length) throw new Error(`Runtime Manager receipt omits ${expectedProfile} artifact IDs: ${missing.join(', ')}`);
  return {
    status: 'VERIFIED_SESSION_SPECIFIC',
    receiptPath,
    receiptSha256: shaFile(receiptPath),
    catalogVersion: receipt.catalogVersion,
    catalogSha256: receipt.catalogSha256,
    profile: expectedProfile,
    requiredArtifactIds: requiredIds,
    closureMatch: true,
  };
}

function runLddAudit(executable, env, libraryRoots = [], options = {}) {
  // Chromium's reviewed bundle must supply NSS/NSPR itself. Other engines
  // still get a complete ldd/missing-library check but need not link NSS.
  const st = realFile(executable, 'browser executable');
  if ((st.mode & 0o111) === 0) throw new Error(`browser executable has no execute bit: ${executable}`);
  const result = spawnSync('ldd', [executable], { encoding: 'utf8', env, timeout: 30000, maxBuffer: 2 * 1024 * 1024 });
  const stdout = result.stdout || '';
  const stderr = result.stderr || (result.error ? String(result.error) : '');
  const combined = `${stdout}\n${stderr}`;
  const missing = combined.split(/\r?\n/).filter(line => /=>\s*not found/.test(line)).map(line => line.trim());
  const mappings = {};
  for (const line of combined.split(/\r?\n/)) {
    const m = line.match(/^\s*(\S+)\s+=>\s+(\S+)/);
    if (m && m[2] !== 'not') mappings[m[1]] = m[2];
  }
  const nssMappings = Object.fromEntries(Object.entries(mappings).filter(([name]) => /^(libnspr|libnss|libplc|libplds|libsmime|libssl)/.test(name)));
  const nssFiles = {};
  for (const name of NSS_NSPR_FILES) {
    let found = null;
    for (const root of libraryRoots) {
      const candidate = path.join(root, name);
      try {
        const linkStat = fs.lstatSync(candidate);
        const resolved = fs.realpathSync(candidate);
        const resolvedStat = fs.statSync(candidate);
        if (resolvedStat.isFile() && isInside(root, resolved)) {
          found = { path: candidate, resolvedPath: resolved, symlink: linkStat.isSymbolicLink(), sha256: shaFile(candidate) };
          break;
        }
      } catch { /* try the next reviewed runtime root */ }
    }
    nssFiles[name] = found || { present: false };
  }
  const requireCoreNss = options.requireCoreNss !== false;
  const missingCoreNss = requireCoreNss ? CORE_NSS_NSPR_FILES.filter(name => !nssFiles[name].path) : [];
  const coreNssMappedOutsideReviewedRoots = requireCoreNss ? CORE_NSS_NSPR_FILES.filter(name => {
    const mappedPath = mappings[name];
    return !mappedPath || !libraryRoots.some(root => isInside(root, mappedPath));
  }) : [];
  const nonDynamic = /not a dynamic executable|statically linked/i.test(combined);
  const ok = result.status === 0 && !result.error && !nonDynamic && missing.length === 0 && missingCoreNss.length === 0 && coreNssMappedOutsideReviewedRoots.length === 0;
  return {
    executable,
    executableSha256: shaFile(executable),
    lddExitCode: result.status,
    lddSignal: result.signal || null,
    lddError: result.error ? String(result.error) : null,
    missing,
    nssNsprMappings: nssMappings,
    nssNsprFiles: nssFiles,
    missingCoreNssNsprFiles: missingCoreNss,
    coreNssMappedOutsideReviewedRoots,
    output: combined.trim().slice(0, 12000),
    status: ok ? 'VERIFIED_SESSION_SPECIFIC' : 'BLOCKED',
  };
}

function packageCheck(nodeModulesDir, spec, label) {
  const name = packageExpectedName(spec);
  const expectedVersion = packageExpectedVersion(spec);
  if (!name || !expectedVersion) throw new Error(`${label} lacks an exact package/version pin: ${spec}`);
  const pkg = packageJsonAt(nodeModulesDir, name);
  if (!pkg) throw new Error(`${label} package is absent: ${name}`);
  if (pkg.data.version !== expectedVersion) throw new Error(`${label} version mismatch: expected ${expectedVersion}, found ${pkg.data.version}`);
  return { name, expectedVersion, observedVersion: pkg.data.version, path: pkg.path, packageJsonSha256: shaFile(pkg.path) };
}

function addCheck(rec, name, passed, details = {}) {
  rec.checks.push({ name, status: passed ? 'VERIFIED_SESSION_SPECIFIC' : 'PARTIAL', ...details });
  return passed;
}

async function runContract(browser, name, cfg, work, fixture, rec) {
  const context = await browser.newContext({ viewport: fixture.viewport, serviceWorkers: 'block' });
  const page = await context.newPage();
  const diagnostics = { externalRequests: [], requestFailures: [], httpErrors: [], consoleErrors: [], pageErrors: [] };
  page.on('request', req => {
    const u = req.url();
    if (!/^(about:|data:|blob:)/.test(u)) diagnostics.externalRequests.push(u);
  });
  page.on('requestfailed', req => diagnostics.requestFailures.push({ url: req.url(), failure: req.failure()?.errorText || 'unknown' }));
  page.on('response', response => {
    if (response.status() >= 400) diagnostics.httpErrors.push({ url: response.url(), status: response.status() });
  });
  page.on('console', msg => { if (msg.type() === 'error') diagnostics.consoleErrors.push(msg.text()); });
  page.on('pageerror', error => diagnostics.pageErrors.push(String(error && error.stack || error)));
  try {
    let title = null;
    let text = null;
    try {
      await page.setContent(HTML, { waitUntil: 'load' });
      title = await page.title();
      text = await page.locator('#ok').textContent();
      const js = await page.evaluate(() => 2 + 3);
      addCheck(rec, 'local-fixture-dom-and-js', title === fixture.title && text === fixture.expectedText && js === 5, { title, text, javascriptResult: js, expectedJavaScriptResult: 5 });
    } catch (e) {
      addCheck(rec, 'local-fixture-dom-and-js', false, { error: String(e && e.message || e) });
    }
    try {
      await page.click('#btn');
      const clicked = await page.locator('#out').textContent();
      addCheck(rec, 'real-button-click', clicked === fixture.expectedButtonText, { clicked, expected: fixture.expectedButtonText });
    } catch (e) { addCheck(rec, 'real-button-click', false, { error: String(e && e.message || e) }); }
    try {
      await page.fill('#field', fixture.inputValue);
      const inputValue = await page.inputValue('#field');
      addCheck(rec, 'input-fill', inputValue === fixture.inputValue, { inputValue, expected: fixture.inputValue });
    } catch (e) { addCheck(rec, 'input-fill', false, { error: String(e && e.message || e) }); }
    try {
      const ua = await page.evaluate(() => navigator.userAgent);
      rec.userAgent = ua;
      addCheck(rec, 'engine-user-agent', ua.includes(cfg.expectedUserAgentSubstring), { userAgent: ua, expectedSubstring: cfg.expectedUserAgentSubstring });
    } catch (e) { addCheck(rec, 'engine-user-agent', false, { error: String(e && e.message || e) }); }
    try {
      const canvas = await page.evaluate(() => document.getElementById('canvas').toDataURL('image/png'));
      addCheck(rec, 'canvas-2d-png', canvas.startsWith('data:image/png;base64,'), { dataUrlChars: canvas.length });
    } catch (e) { addCheck(rec, 'canvas-2d-png', false, { error: String(e && e.message || e) }); }
    try {
      const svgBox = await page.locator('#svg').boundingBox();
      addCheck(rec, 'inline-svg-layout', !!svgBox && svgBox.width === 40 && svgBox.height === 40, { box: svgBox });
    } catch (e) { addCheck(rec, 'inline-svg-layout', false, { error: String(e && e.message || e) }); }
    try {
      const color = await page.evaluate(() => getComputedStyle(document.getElementById('box')).backgroundColor);
      addCheck(rec, 'css-computed-style', /rgb\(192, 57, 43\)/.test(color), { color });
    } catch (e) { addCheck(rec, 'css-computed-style', false, { error: String(e && e.message || e) }); }
    try {
      const screenshot = path.join(work, `${name}-screenshot.png`);
      await page.screenshot({ path: screenshot });
      const dims = pngDimensions(screenshot, fixture.viewport);
      const output = artifact(screenshot);
      addCheck(rec, 'valid-png-screenshot', !!dims && dims.width === fixture.viewport.width && dims.height === fixture.viewport.height && output.bytes > 100, { output, dimensions: dims, expectedDimensions: fixture.viewport });
    } catch (e) { addCheck(rec, 'valid-png-screenshot', false, { error: String(e && e.message || e) }); }
    const version = browser.version();
    rec.browserVersion = version;
    addCheck(rec, 'exact-browser-version', version === cfg.expectedVersion, { version, expectedVersion: cfg.expectedVersion });
    addCheck(rec, 'network-and-console-diagnostics', diagnostics.externalRequests.length === 0 && diagnostics.requestFailures.length === 0 && diagnostics.httpErrors.length === 0 && diagnostics.consoleErrors.length === 0 && diagnostics.pageErrors.length === 0, { ...diagnostics });
    rec.diagnostics = diagnostics;
  } finally {
    await context.close();
  }
}

function summarizeEngine(rec) {
  const checks = rec.checks || [];
  const failedChecks = checks.filter(c => c.status !== 'VERIFIED_SESSION_SPECIFIC');
  const errorCount = rec.error ? 1 : 0;
  const failureCount = failedChecks.length + errorCount;
  rec.summary = {
    total: checks.length + errorCount,
    verified: checks.length - failedChecks.length,
    failed: failureCount,
    errors: errorCount,
  };
  if (rec.browserLaunched) rec.status = failureCount === 0 ? 'VERIFIED_SESSION_SPECIFIC' : 'PARTIAL';
  else rec.status = 'BLOCKED';
  return rec;
}

function writeEngineReceipt(resultsDir, rec) {
  const p = path.join(resultsDir, `browser-${rec.name}.json`);
  fs.writeFileSync(p, JSON.stringify(rec, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  return p;
}

async function runChromium(cfg, work, fixture, resultsDir, catalogPath) {
  const rec = { name: 'chromium', engine: 'chromium', startedAt: new Date().toISOString(), checks: [], status: 'BLOCKED' };
  let browser = null;
  let runWork = null;
  let priorTmp;
  let priorLd;
  const prefix = cfg.prefix ? assertNoSymlinkComponents(cfg.prefix) : null;
  rec.prefix = prefix;
  try {
    if (!prefix || !fs.existsSync(prefix)) throw new Error('Chromium runtime prefix is missing; restore the chromium profile to a fresh prefix, then rerun browser-smoke');
    if (isInside(ROOT, prefix)) throw new Error('Chromium runtime prefix must be outside the repository');
    realDirectory(prefix, 'Chromium runtime prefix');
    const provenance = auditManagerRestore(prefix, catalogPath, 'chromium');
    rec.restoreProvenance = provenance;
    const nodeModulesDir = path.join(prefix, 'node_modules');
    realDirectory(nodeModulesDir, 'Chromium node_modules');
    // The Playwright manifest pins its CDN browser build, but this profile
    // supplies an independently pinned @sparticuz/chromium executable. Keep
    // checking Playwright/core version and the live browser version separately.
    const playwright = loadPlaywright(nodeModulesDir, cfg.playwright, 'chromium', cfg, { checkManifestBrowserVersion: false });
    const chromiumPkg = packageCheck(nodeModulesDir, cfg.package, 'Chromium package');
    rec.playwright = playwright.package;
    rec.playwrightCore = playwright.core;
    rec.playwrightAdapterFallback = playwright.adapterFallback;
    rec.playwrightManifest = playwright.browserManifest;
    rec.chromiumPackage = chromiumPkg;
    addCheck(rec, 'playwright-package-and-core-version', true, { playwrightVersion: playwright.package.version, playwrightCoreVersion: playwright.core.version, expectedVersion: packageExpectedVersion(cfg.playwright), adapter: playwright.package.name });
    addCheck(rec, 'chromium-package-version', true, chromiumPkg);

    const argsOk = JSON.stringify(cfg.safeArgs) === JSON.stringify(CHROMIUM_SAFE_ARGS);
    const unsafeArgMatches = (cfg.safeArgs || []).filter(x => /--disable-web-security|--allow-running-insecure-content|--disable-site-isolation-trials|--no-sandbox.*disable-web-security/i.test(x));
    addCheck(rec, 'safe-chromium-launch-arguments', argsOk && unsafeArgMatches.length === 0, { args: cfg.safeArgs, requiredArgs: CHROMIUM_SAFE_ARGS, unsafeArgsExcluded: cfg.unsafeArgsExcluded || [], unsafeArgsPresent: unsafeArgMatches });
    if (!argsOk || unsafeArgMatches.length) throw new Error('Chromium launch arguments do not match the reviewed safe argument set');

    runWork = fs.mkdtempSync(path.join(work, 'chromium-run-'));
    const runTmp = path.join(runWork, 'tmp');
    const libsRoot = path.join(runWork, 'al2023-libs');
    fs.mkdirSync(runTmp, { mode: 0o700 });
    fs.mkdirSync(libsRoot, { mode: 0o700 });
    const al2023Br = path.join(nodeModulesDir, '@sparticuz/chromium/bin/al2023.tar.br');
    realFile(al2023Br, 'Chromium AL2023/NSS-NSPR runtime archive');
    rec.al2023Archive = { path: al2023Br, bytes: fs.statSync(al2023Br).size, sha256: shaFile(al2023Br) };
    const al2023Tar = path.join(runWork, 'al2023.tar');
    fs.writeFileSync(al2023Tar, zlib.brotliDecompressSync(fs.readFileSync(al2023Br)), { flag: 'wx' });
    const untar = spawnSync('tar', ['-xf', al2023Tar, '-C', libsRoot, '--no-same-owner'], { encoding: 'utf8', timeout: 60000, maxBuffer: 2 * 1024 * 1024 });
    if (untar.status !== 0 || untar.error) throw new Error(`Chromium AL2023 library extraction failed: ${untar.error || untar.stderr || untar.stdout || untar.status}`);
    const libDir = path.join(libsRoot, 'lib');
    realDirectory(libDir, 'extracted Chromium runtime library directory');
    priorTmp = process.env.TMPDIR;
    priorLd = process.env.LD_LIBRARY_PATH;
    process.env.TMPDIR = runTmp;
    process.env.LD_LIBRARY_PATH = `${libDir}${priorLd ? path.delimiter + priorLd : ''}`;
    const ChromiumModule = await importPackageEsm(nodeModulesDir, '@sparticuz/chromium');
    const Chromium = ChromiumModule.default || ChromiumModule;
    const executablePath = await Chromium.executablePath();
    realFile(executablePath, 'resolved Chromium executable');
    rec.executablePath = executablePath;
    rec.libraryPath = process.env.LD_LIBRARY_PATH;
    rec.linuxDependencies = runLddAudit(executablePath, { ...process.env, LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH }, [libDir]);
    addCheck(rec, 'chromium-linux-elf-and-nss-nspr-dependencies', rec.linuxDependencies.status === 'VERIFIED_SESSION_SPECIFIC', rec.linuxDependencies);
    if (rec.linuxDependencies.status !== 'VERIFIED_SESSION_SPECIFIC') throw new Error('Chromium ELF dependency/NSS-NSPR preflight failed');

    const launchOptions = { executablePath, headless: true, args: CHROMIUM_SAFE_ARGS, timeout: 180000, env: { ...process.env, TMPDIR: runTmp, LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH } };
    browser = await playwright.browserType.launch(launchOptions);
    rec.browserLaunched = true;
    rec.launch = { executablePath, executableSha256: shaFile(executablePath), args: CHROMIUM_SAFE_ARGS, playwrightVersion: playwright.package.version, playwrightCoreVersion: playwright.core.version, packageVersion: chromiumPkg.observedVersion, userDataAndTmpRoot: runWork };
    rec.limits = [
      'Headless Chromium from the exact npm package; the local fixture establishes only the listed DOM/JS/screenshot behavior.',
      'Chromium uses --no-sandbox in this container; no Chromium browser-process sandbox/security certification is claimed.',
      'Software/headless only; no GPU, physical-device, headful, mobile-Safari, or arbitrary-web coverage.',
    ];
    await runContract(browser, 'chromium', cfg, runWork, fixture, rec);
    await browser.close();
    browser = null;

    try {
      browser = await playwright.browserType.launch(launchOptions);
      const secondPage = await browser.newPage({ viewport: fixture.viewport });
      const secondVersion = browser.version();
      const secondResult = await secondPage.evaluate(() => ({ value: 2 + 3, title: document.title }));
      const secondHtml = `<!doctype html><title>${fixture.title}</title><main>${fixture.expectedText}</main>`;
      await secondPage.setContent(secondHtml, { waitUntil: 'load' });
      const secondText = await secondPage.locator('main').textContent();
      const secondOk = secondVersion === cfg.expectedVersion && secondResult.value === 5 && secondText === fixture.expectedText;
      addCheck(rec, 'clean-close-and-repeat-launch', secondOk, { secondBrowserVersion: secondVersion, expectedVersion: cfg.expectedVersion, javascriptResult: secondResult.value, domText: secondText, staleTmpReused: false });
    } finally {
      if (browser) { await browser.close(); browser = null; }
    }
    summarizeEngine(rec);
  } catch (e) {
    rec.error = String(e && e.stack || e);
    rec.failureClass = classifyBrowserError(e);
    summarizeEngine(rec);
    rec.errorStatus = rec.status;
  } finally {
    if (browser) { try { await browser.close(); } catch {} }
    if (priorTmp === undefined) delete process.env.TMPDIR; else process.env.TMPDIR = priorTmp;
    if (priorLd === undefined) delete process.env.LD_LIBRARY_PATH; else process.env.LD_LIBRARY_PATH = priorLd;
  }
  rec.receiptPath = writeEngineReceipt(resultsDir, rec);
  return rec;
}

function buildWebkitEnv(install, work, nodeModulesDir, browsersDir, stateDir, libsDir, browserDir) {
  const xdgRuntime = path.join(stateDir, 'xdg-runtime');
  const xdgCache = path.join(stateDir, 'xdg-cache');
  const tmp = path.join(stateDir, 'tmp');
  for (const d of [xdgRuntime, xdgCache, tmp, path.join(stateDir, 'fontconfig')]) {
    if (fs.existsSync(d)) realDirectory(d, 'WebKit state directory');
    else fs.mkdirSync(d, { recursive: true, mode: 0o700 });
  }
  fs.chmodSync(xdgRuntime, 0o700);
  fs.chmodSync(tmp, 0o700);
  const env = {
    PATH: `${path.join(libsDir, 'usr/bin')}${path.delimiter}${process.env.PATH || '/usr/local/bin:/usr/bin:/bin'}`,
    HOME: path.join(work, 'home'),
    LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8', TZ: 'UTC',
    TMPDIR: tmp,
    NODE_PATH: nodeModulesDir,
    PLAYWRIGHT_BROWSERS_PATH: browsersDir,
    ARENA_WEBKIT_LIBS_ROOT: libsDir,
    ARENA_WEBKIT_BROWSER_DIR: browserDir,
    ARENA_WEBKIT_STATE_DIR: stateDir,
    XDG_RUNTIME_DIR: xdgRuntime,
    XDG_CACHE_HOME: xdgCache,
  };
  fs.mkdirSync(env.HOME, { recursive: true, mode: 0o700 });
  delete env.WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS;
  return env;
}

function webkitDependencyAudit(install, work, env) {
  realFile(WEBKIT_AUDITOR, 'WebKit dependency auditor');
  const libsDir = path.join(install, 'libs');
  const browserDir = path.join(install, 'browsers/webkit-2388');
  const out = path.join(work, 'webkit-dependency-audit.json');
  const run = spawnSync('python3', [WEBKIT_AUDITOR, '--libs', libsDir, '--browser-dir', browserDir, '--out', out], {
    cwd: ROOT, env, encoding: 'utf8', timeout: 180000, maxBuffer: 4 * 1024 * 1024,
  });
  let report = null;
  if (fs.existsSync(out)) {
    try { report = readJson(out); } catch (e) { return { status: 'BLOCKED', error: `invalid WebKit dependency audit receipt: ${e.message}`, stdout: run.stdout, stderr: run.stderr }; }
  }
  const ok = run.status === 0 && !run.error && report?.ok === true && (report.missingLddLibraries || []).length === 0 && (report.elfsRequiringNewerGlibc || []).length === 0;
  return {
    status: ok ? 'VERIFIED_SESSION_SPECIFIC' : 'BLOCKED',
    commandExitCode: run.status,
    signal: run.signal || null,
    error: run.error ? String(run.error) : null,
    report,
    stdout: (run.stdout || '').slice(0, 3000),
    stderr: (run.stderr || '').slice(0, 3000),
    receiptPath: out,
  };
}

async function runWebkit(cfg, work, fixture, resultsDir, catalogPath) {
  const rec = { name: 'webkit', engine: 'webkit', startedAt: new Date().toISOString(), checks: [], status: 'BLOCKED' };
  let browser = null;
  try {
    const install = cfg.install ? assertNoSymlinkComponents(cfg.install) : null;
    rec.installRoot = install;
    if (!install || !fs.existsSync(install)) throw new Error('original Playwright WebKit install is absent; use the approved GitHub-API installer to a fresh target; do not substitute Chromium or system WebKit');
    if (isInside(ROOT, install)) throw new Error('WebKit runtime must be outside the repository');
    realDirectory(install, 'WebKit install root');
    const nodeModulesDir = path.join(install, 'node/node_modules');
    const browsersDir = path.join(install, 'browsers');
    const libsDir = path.join(install, 'libs');
    const browserDir = path.join(browsersDir, 'webkit-2388');
    // Browser-smoke must not alter the installed WebKit runtime. Keep all
    // writable profile/cache/tmp state in this fresh run-owned work directory.
    const stateDir = path.join(work, 'webkit-state');
    const launcher = path.join(install, 'launcher.sh');
    const executable = path.join(browserDir, 'minibrowser-wpe/bin/MiniBrowser');
    for (const [p, label] of [[nodeModulesDir, 'WebKit node_modules'], [browsersDir, 'WebKit browsers directory'], [libsDir, 'WebKit runtime libraries'], [browserDir, 'official WebKit revision directory']]) realDirectory(p, label);
    realFile(launcher, 'WebKit launcher');
    if ((fs.statSync(launcher).mode & 0o111) === 0) throw new Error('WebKit launcher is not executable');
    realFile(executable, 'original WebKit MiniBrowser executable');
    if ((fs.statSync(executable).mode & 0o111) === 0) throw new Error('original WebKit MiniBrowser is not executable');
    const actualMiniBrowserSha = shaFile(executable);
    const sourceLauncherSha = shaFile(WEBKIT_LAUNCHER_SOURCE);
    const installedLauncherSha = shaFile(launcher);
    addCheck(rec, 'original-webkit-binary-and-launcher-identity', actualMiniBrowserSha === WEBKIT_PIN.minibrowserSha256 && installedLauncherSha === sourceLauncherSha, {
      minibrowserSha256: actualMiniBrowserSha, expectedMinibrowserSha256: WEBKIT_PIN.minibrowserSha256,
      launcherSha256: installedLauncherSha, currentLauncherSourceSha256: sourceLauncherSha,
    });
    if (actualMiniBrowserSha !== WEBKIT_PIN.minibrowserSha256 || installedLauncherSha !== sourceLauncherSha) throw new Error('WebKit binary or launcher does not match the pinned original runtime/current reviewed launcher');
    const playwright = loadPlaywright(nodeModulesDir, cfg.playwright, 'webkit', { ...cfg, revision: WEBKIT_PIN.revision, expectedVersion: WEBKIT_PIN.browserVersion });
    rec.playwright = playwright.package;
    rec.playwrightCore = playwright.core;
    rec.playwrightAdapterFallback = playwright.adapterFallback;
    rec.playwrightManifest = playwright.browserManifest;
    addCheck(rec, 'playwright-version-and-webkit-revision', playwright.package.version === packageExpectedVersion(cfg.playwright) && String(playwright.browserManifest.revision) === String(WEBKIT_PIN.revision) && String(playwright.browserManifest.browserVersion) === WEBKIT_PIN.browserVersion, {
      playwrightVersion: playwright.package.version, playwrightCoreVersion: playwright.core.version,
      revision: playwright.browserManifest.revision, expectedRevision: WEBKIT_PIN.revision,
      browserVersion: playwright.browserManifest.browserVersion, expectedBrowserVersion: WEBKIT_PIN.browserVersion,
      adapter: playwright.package.name,
    });

    const markerPath = path.join(install, '.arena-webkit-ready.json');
    if (fs.existsSync(markerPath)) {
      realFile(markerPath, 'WebKit post-smoke ready receipt');
      const marker = readJson(markerPath);
      const markerOk = marker.status === 'VERIFIED_SESSION_SPECIFIC' && marker.browserVersion === WEBKIT_PIN.browserVersion && marker.playwrightVersion === packageExpectedVersion(cfg.playwright) && marker.zipSha256 === WEBKIT_PIN.zipSha256 && marker.libsSha256 === WEBKIT_PIN.libsSha256 && marker.minibrowserSha256 === WEBKIT_PIN.minibrowserSha256;
      rec.installReceipt = { path: markerPath, sha256: shaFile(markerPath), status: marker.status, matchesPinnedIdentity: markerOk };
      if (!markerOk) throw new Error('WebKit install receipt exists but does not match the pinned successful-install identity');
    } else {
      rec.installReceipt = { status: 'NOT_TESTED', reason: 'no post-smoke readiness receipt; live dependency audit and launch are required' };
    }

    const stateEnv = buildWebkitEnv(install, work, nodeModulesDir, browsersDir, stateDir, libsDir, browserDir);
    const dangerousInherited = Object.prototype.hasOwnProperty.call(process.env, 'WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS');
    const ldPath = [
      path.join(libsDir, 'usr/lib/x86_64-linux-gnu'), path.join(libsDir, 'lib/x86_64-linux-gnu'),
      path.join(browserDir, 'minibrowser-wpe/lib'), path.join(browserDir, 'minibrowser-wpe/sys/lib'),
    ].join(path.delimiter);
    const lddEnv = { ...stateEnv, LD_LIBRARY_PATH: ldPath };
    rec.linuxDependencies = webkitDependencyAudit(install, work, lddEnv);
    addCheck(rec, 'complete-webkit-elf-dependency-and-abi-audit', rec.linuxDependencies.status === 'VERIFIED_SESSION_SPECIFIC', {
      status: rec.linuxDependencies.status,
      bundleElfFiles: rec.linuxDependencies.report?.bundleElfFiles,
      browserElfFiles: rec.linuxDependencies.report?.originalBrowserElfFiles,
      missingLddLibraries: rec.linuxDependencies.report?.missingLddLibraries,
      elfsRequiringNewerGlibc: rec.linuxDependencies.report?.elfsRequiringNewerGlibc,
      auditReceipt: rec.linuxDependencies.receiptPath,
      stderr: rec.linuxDependencies.stderr,
    });
    if (rec.linuxDependencies.status !== 'VERIFIED_SESSION_SPECIFIC') throw new Error('full WebKit dependency/ABI audit did not pass');
    // WebKit's full ELF closure is checked above; do not require NSS/NSPR
    // mappings when this engine does not link those libraries.
    rec.browserElfDependencies = runLddAudit(executable, lddEnv, [path.join(libsDir, 'usr/lib/x86_64-linux-gnu'), path.join(libsDir, 'lib/x86_64-linux-gnu')], { requireCoreNss: false });
    addCheck(rec, 'webkit-launcher-elf-runtime-and-nss-nspr', rec.browserElfDependencies.status === 'VERIFIED_SESSION_SPECIFIC', rec.browserElfDependencies);
    if (rec.browserElfDependencies.status !== 'VERIFIED_SESSION_SPECIFIC') throw new Error('WebKit MiniBrowser ldd/NSS-NSPR preflight failed');
    addCheck(rec, 'dangerous-webkit-sandbox-override-absent', !dangerousInherited, { inheritedDangerousFlagWasPresent: dangerousInherited, flagPassedToBrowser: false });
    if (dangerousInherited) throw new Error('dangerous inherited WebKit sandbox override detected; browser launch refused');

    const launchOptions = { executablePath: launcher, headless: true, timeout: 180000, env: stateEnv };
    browser = await playwright.browserType.launch(launchOptions);
    rec.browserLaunched = true;
    rec.launch = {
      executablePath: launcher, launcherSha256: installedLauncherSha,
      minibrowserPath: executable, minibrowserSha256: actualMiniBrowserSha,
      playwrightVersion: playwright.package.version, playwrightCoreVersion: playwright.core.version,
      revision: WEBKIT_PIN.revision, browserVersion: browser.version(),
      internalSandbox: 'NOT_ESTABLISHED', dangerousFlagPassed: false,
      environmentKeys: Object.keys(stateEnv).sort(),
    };
    rec.limits = [
      'Headless original Playwright WPE WebKit with software Mesa/surfaceless; no GPU, physical-device, headful, or mobile-Safari claim.',
      'WebKit internal process sandbox remains NOT_ESTABLISHED. This browser-smoke did not run external bubblewrap containment.',
      'No CDN, apt, browser download, or system WebKit substitute was used.',
    ];
    await runContract(browser, 'webkit', cfg, work, fixture, rec);
    await browser.close();
    browser = null;
    try {
      browser = await playwright.browserType.launch(launchOptions);
      const secondPage = await browser.newPage({ viewport: fixture.viewport });
      const secondVersion = browser.version();
      await secondPage.setContent(`<!doctype html><title>${fixture.title}</title><main>${fixture.expectedText}</main>`, { waitUntil: 'load' });
      const secondValue = await secondPage.evaluate(() => 2 + 3);
      const secondText = await secondPage.locator('main').textContent();
      const secondOk = secondVersion === WEBKIT_PIN.browserVersion && secondValue === 5 && secondText === fixture.expectedText;
      addCheck(rec, 'clean-close-and-repeat-launch', secondOk, { secondBrowserVersion: secondVersion, expectedVersion: WEBKIT_PIN.browserVersion, javascriptResult: secondValue, domText: secondText });
    } finally {
      if (browser) { await browser.close(); browser = null; }
    }
    summarizeEngine(rec);
  } catch (e) {
    rec.error = String(e && e.stack || e);
    rec.failureClass = classifyBrowserError(e);
    summarizeEngine(rec);
    rec.errorStatus = rec.status;
  } finally {
    if (browser) { try { await browser.close(); } catch {} }
  }
  rec.receiptPath = writeEngineReceipt(resultsDir, rec);
  return rec;
}

function runFirefox(cfg, resultsDir, catalog) {
  const officialUrl = cfg.officialUrl || catalog?.artifacts?.find(x => x.id === 'firefox-1572-official')?.sourceUrl || null;
  const host = officialUrl ? new URL(officialUrl).hostname : null;
  const allowed = new Set(catalog?.policy?.allowedHosts || []);
  const rec = {
    name: 'firefox', engine: 'firefox', status: 'BLOCKED', expectedVersion: cfg.expectedVersion || null,
    revision: cfg.revision || null, officialUrl, sourceHost: host,
    failureClass: host && !allowed.has(host) ? 'HOST_NOT_APPROVED' : 'NO_VERIFIED_PLAYWRIGHT_FIREFOX_ROUTE',
    networkAttempted: false, installAttempted: false,
    reason: cfg.reason || 'No approved immutable Playwright Firefox browser archive is available in this runtime catalog.',
    fallbackUsed: false,
    limits: ['No browser download or CDN request was attempted.', 'Vanilla Firefox packages are not treated as Playwright/Juggler-compatible Firefox.'],
  };
  rec.receiptPath = writeEngineReceipt(resultsDir, rec);
  return rec;
}

function summarizeMatrix(engines, selectedEngines) {
  const summary = {};
  for (const e of engines) summary[e.status] = (summary[e.status] || 0) + 1;
  if (!Array.isArray(selectedEngines) || selectedEngines.length === 0 || engines.length === 0) {
    return { summary, ok: false, status: 'BLOCKED' };
  }
  const selectedNames = new Set(selectedEngines);
  const reportedNames = engines.map(engine => typeof engine?.name === 'string' ? engine.name : '');
  const identityCoverageIsExact = selectedNames.size === selectedEngines.length &&
    engines.length === selectedEngines.length &&
    reportedNames.every(name => name && selectedNames.has(name)) &&
    new Set(reportedNames).size === reportedNames.length &&
    selectedEngines.every(name => reportedNames.includes(name));
  if (!identityCoverageIsExact) return { summary, ok: false, status: 'BLOCKED' };
  const allPassed = engines.every(e => e.status === 'VERIFIED_SESSION_SPECIFIC');
  const anyPassed = engines.some(e => e.status === 'VERIFIED_SESSION_SPECIFIC');
  const status = allPassed ? 'VERIFIED_SESSION_SPECIFIC' : (anyPassed ? 'PARTIAL' : (engines.every(e => e.status === 'BLOCKED') ? 'BLOCKED' : 'PARTIAL'));
  return { summary, ok: allPassed, status };
}

const PNG_CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function pngCrc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = PNG_CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function pngDimensions(p, expectedDimensions = null) {
  let b;
  try { b = fs.readFileSync(p); } catch { return null; }
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (b.length < 45 || b.length > 128 * 1024 * 1024 || !b.subarray(0, 8).equals(signature)) return null;
  let offset = 8;
  let width = 0, height = 0, bitDepth = 0, colorType = -1;
  let sawIhdr = false, sawIdat = false, idatEnded = false, sawIend = false, sawPalette = false;
  const idat = [];
  while (offset + 12 <= b.length) {
    const length = b.readUInt32BE(offset);
    if (length > b.length - offset - 12) return null;
    const typeBuffer = b.subarray(offset + 4, offset + 8);
    const type = typeBuffer.toString('ascii');
    if (!/^[A-Za-z]{4}$/.test(type)) return null;
    const data = b.subarray(offset + 8, offset + 8 + length);
    const expectedCrc = b.readUInt32BE(offset + 8 + length);
    if (pngCrc32(Buffer.concat([typeBuffer, data])) !== expectedCrc) return null;

    if (!sawIhdr) {
      if (type !== 'IHDR' || length !== 13) return null;
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      const compression = data[10], filter = data[11], interlace = data[12];
      const validDepths = { 0: [1, 2, 4, 8, 16], 2: [8, 16], 3: [1, 2, 4, 8], 4: [8, 16], 6: [8, 16] };
      if (!width || !height || width > 8192 || height > 8192 || width * height > 32 * 1024 * 1024) return null;
      if (!validDepths[colorType]?.includes(bitDepth) || compression !== 0 || filter !== 0 || interlace !== 0) return null;
      if (expectedDimensions && (width !== expectedDimensions.width || height !== expectedDimensions.height)) return null;
      sawIhdr = true;
    } else if (type === 'IHDR') {
      return null;
    } else if (type === 'PLTE') {
      if (sawIdat || sawPalette || length < 3 || length > 768 || length % 3 !== 0) return null;
      sawPalette = true;
    } else if (type === 'IDAT') {
      if (idatEnded) return null;
      sawIdat = true;
      idat.push(data);
    } else if (type === 'IEND') {
      if (length !== 0 || !sawIdat) return null;
      sawIend = true;
      offset += length + 12;
      if (offset !== b.length) return null;
      break;
    } else {
      if (sawIdat) idatEnded = true;
      // Unknown critical chunks are not safe to silently ignore.
      if (type[0] === type[0].toUpperCase()) return null;
    }
    if (sawIdat && type !== 'IDAT') idatEnded = true;
    offset += length + 12;
  }
  if (!sawIhdr || !sawIdat || !sawIend || (colorType === 3 && !sawPalette)) return null;
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
  const bytesPerRow = 1 + Math.ceil((width * channels * bitDepth) / 8);
  const expectedBytes = bytesPerRow * height;
  if (!Number.isSafeInteger(expectedBytes) || expectedBytes > 128 * 1024 * 1024) return null;
  try {
    const pixels = zlib.inflateSync(Buffer.concat(idat), { maxOutputLength: expectedBytes });
    if (pixels.length !== expectedBytes) return null;
    for (let y = 0; y < height; y++) if (pixels[y * bytesPerRow] > 4) return null;
  } catch { return null; }
  return { width, height };
}

function artifact(p) {
  realFile(p, 'screenshot artifact');
  return { path: p, bytes: fs.statSync(p).size, sha256: shaFile(p) };
}

function loadConfigAndOverrides(args) {
  const configPath = path.resolve(args.config || DEFAULT_CONFIG);
  const config = readJson(configPath);
  if (args.chromiumPrefix !== undefined) config.runtimes.chromium.prefix = args.chromiumPrefix || null;
  if (args.webkitInstall !== undefined) {
    config.runtimes.webkit.install = args.webkitInstall || null;
    config.runtimes.webkit.launcher = args.webkitInstall ? path.join(args.webkitInstall, 'launcher.sh') : null;
    config.runtimes.webkit.env = {};
  }
  return { config, configPath };
}

async function runCli(args = parseArgs(process.argv.slice(2))) {
  const { config, configPath } = loadConfigAndOverrides(args);
  const catalogPath = path.resolve(args.catalog || path.join(ROOT, 'scripts/arena-runtime-manager/runtime-catalog.json'));
  const catalog = readJson(catalogPath);
  const selectedEngines = args.engines || Object.keys(config.runtimes);
  if (!Array.isArray(selectedEngines) || selectedEngines.length === 0) throw new Error('at least one browser engine must be selected');
  const invalid = selectedEngines.filter(x => !Object.prototype.hasOwnProperty.call(config.runtimes, x));
  if (invalid.length) throw new Error(`unknown configured browser engine(s): ${invalid.join(', ')}`);
  if (new Set(selectedEngines).size !== selectedEngines.length) throw new Error('selected browser engines must be unique');

  const work = path.resolve(args.work || fs.mkdtempSync(path.join(os.tmpdir(), 'arena-browser-capability-work-')));
  const resultsDir = path.resolve(args.results || (args.out
    ? path.dirname(path.resolve(args.out))
    : fs.mkdtempSync(path.join(os.tmpdir(), 'arena-browser-capability-results-'))));
  const outPath = path.resolve(args.out || path.join(resultsDir, 'browser-capability.json'));
  ensurePrivateOutputDirectory(work, 'browser work directory');
  ensurePrivateOutputDirectory(resultsDir, 'browser results directory');
  if (isInside(work, resultsDir) || isInside(resultsDir, work)) throw new Error('browser work and results directories must be separate, non-nested paths');
  if (path.dirname(outPath) !== resultsDir) throw new Error('browser matrix receipt must be a direct child of the private results directory');
  if (!isInside(resultsDir, outPath) || isInside(ROOT, outPath)) throw new Error('browser matrix receipt must be inside results and outside the repository');
  assertNoSymlinkComponents(outPath);
  if (path.basename(outPath) === 'browser-chromium.json' || path.basename(outPath) === 'browser-webkit.json' || path.basename(outPath) === 'browser-firefox.json') {
    throw new Error('matrix receipt path conflicts with a per-engine receipt');
  }
  const workMarkers = ['.arena-browser-work-owner', 'home', 'tmp'];
  const resultsMarkers = ['.arena-browser-results-owner'];
  assertOnlyRunOwnedEntries(work, workMarkers, 'browser work directory');
  assertOnlyRunOwnedEntries(resultsDir, resultsMarkers, 'browser results directory');
  validateOptionalOwnerMarker(work, '.arena-browser-work-owner', 'browser work directory');
  validateOptionalOwnerMarker(resultsDir, '.arena-browser-results-owner', 'browser results directory');
  for (const name of ['home', 'tmp']) {
    const privatePath = path.join(work, name);
    if (pathExistsLstat(privatePath)) {
      const stat = realDirectory(privatePath, `browser work ${name}`);
      if ((stat.mode & 0o077) !== 0) throw new Error(`browser work ${name} directory must be private`);
    }
  }
  if (pathExistsLstat(outPath) || ['chromium', 'webkit', 'firefox'].some(name => pathExistsLstat(path.join(resultsDir, `browser-${name}.json`)))) {
    throw new Error(`refusing stale/overwritten browser receipts under ${resultsDir}; choose a fresh results directory`);
  }
  const runRoot = fs.mkdtempSync(path.join(work, 'browser-run-'));
  const fixture = config.fixture;
  const engines = [];
  for (const name of selectedEngines) {
    const cfg = config.runtimes[name];
    if (name === 'chromium') engines.push(await runChromium(cfg, runRoot, fixture, resultsDir, catalogPath));
    else if (name === 'webkit') engines.push(await runWebkit(cfg, runRoot, fixture, resultsDir, catalogPath));
    else if (name === 'firefox') engines.push(runFirefox(cfg, resultsDir, catalog));
  }
  const result = summarizeMatrix(engines, selectedEngines);
  const receipt = {
    generatedAt: new Date().toISOString(),
    runId: crypto.randomBytes(12).toString('hex'),
    harnessPath: __filename,
    harnessSha256: shaFile(__filename),
    configPath, configSha256: shaFile(configPath),
    catalogPath, catalogSha256: shaFile(catalogPath), catalogVersion: catalog.catalogVersion,
    work: runRoot, resultsDir, selectedEngines,
    engines, summary: result.summary,
    status: result.status, ok: result.ok,
    rationale: result.ok ? 'Every explicitly selected engine passed the exact package/revision, runtime dependency, real-launch, local DOM/JS, interaction, screenshot, diagnostics, and repeat-launch checks.' : 'At least one selected engine is blocked, not tested, or has a failed runtime assertion; a harness exit alone is not a browser PASS.',
    boundaries: [
      'Synthetic local HTML only; not a full Web Platform Test suite or a project-specific contract.',
      'Headless/software rendering only; no GPU, physical-device, headful, mobile, accessibility, print/PDF, or arbitrary-web coverage.',
      'A selected Chromium pass does not establish WebKit/Firefox support; a selected WebKit pass does not establish Chromium/Firefox support.',
      'Chromium uses --no-sandbox in this container; WebKit internal process sandbox is NOT_ESTABLISHED.',
      'Firefox is not substituted with vanilla Firefox and is not downloaded from a disallowed CDN.',
    ],
  };
  fs.writeFileSync(outPath, JSON.stringify(receipt, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  console.log(JSON.stringify({ ok: receipt.ok, out: outPath, status: receipt.status, summary: receipt.summary, engines: engines.map(e => ({ name: e.name, status: e.status, browserVersion: e.browserVersion || e.expectedVersion || null })) }, null, 2));
  return receipt.ok ? 0 : 1;
}

if (require.main === module) {
  runCli().then(code => {
    process.exitCode = Number.isInteger(code) ? code : 1;
  }).catch(e => {
    const args = parseArgs(process.argv.slice(2));
    const failure = { generatedAt: new Date().toISOString(), status: 'BLOCKED', ok: false, failureClass: classifyBrowserError(e), error: String(e && e.stack || e) };
    if (args.out) {
      try {
        const out = assertNoSymlinkComponents(args.out);
        const resultsDir = args.results ? assertNoSymlinkComponents(args.results) : path.dirname(out);
        const resultsStat = realDirectory(resultsDir, 'browser results directory');
        const allowed = new Set(['.arena-browser-results-owner']);
        const entries = fs.readdirSync(resultsDir);
        const onlyFreshMarker = entries.every(name => allowed.has(name));
        validateOptionalOwnerMarker(resultsDir, '.arena-browser-results-owner', 'browser results directory');
        const reservedName = ['browser-chromium.json', 'browser-webkit.json', 'browser-firefox.json'].includes(path.basename(out));
        const safeReceipt = path.dirname(out) === resultsDir && isInside(resultsDir, out) && !isInside(ROOT, out) &&
          (resultsStat.mode & 0o077) === 0 && onlyFreshMarker && !reservedName && !pathExistsLstat(out);
        if (safeReceipt) fs.writeFileSync(out, JSON.stringify(failure, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
      } catch {}
    }
    console.error(JSON.stringify(failure, null, 2));
    process.exitCode = 1;
  });
}

module.exports = {
  packageExpectedVersion,
  packageExpectedName,
  importPackageEsm,
  loadPlaywright,
  classifyBrowserError,
  summarizeMatrix,
  summarizeEngine,
  pngDimensions,
  auditManagerRestore,
  runLddAudit,
  parseArgs,
};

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
