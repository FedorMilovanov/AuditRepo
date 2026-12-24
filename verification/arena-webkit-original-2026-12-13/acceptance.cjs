/* 10-part acceptance for a clean, documented, portable WebKit install.
 * Generic: all paths come from ARENA_WEBKIT_INSTALL / ARENA_WEBKIT_MATERIAL.
 *
 *   NODE_PATH=<install>/node/node_modules \
 *   ARENA_WEBKIT_INSTALL=<install> ARENA_WEBKIT_MATERIAL=<material> \
 *   ARENA_AUDIT_REPO=<repo checkout> node acceptance.cjs
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync, spawnSync } = require('child_process');
const { webkit } = require('playwright');

const ROOT = process.env.ARENA_WEBKIT_INSTALL || __dirname;
const MATERIAL = process.env.ARENA_WEBKIT_MATERIAL || path.join(ROOT, 'material');
const REPO = process.env.ARENA_AUDIT_REPO || '/home/user/AuditRepo';
const NODE = path.join(ROOT, 'node');
const NODE_MODULES = path.join(NODE, 'node_modules');
const BROWSERS = path.join(ROOT, 'browsers');
const BROWSER_DIR = path.join(BROWSERS, 'webkit-2388');
const LIBS = path.join(ROOT, 'libs');
const LAUNCHER = path.join(ROOT, 'launcher.sh');
const RESULTS = path.join(ROOT, 'results');
const STATE = path.join(ROOT, '.cache');

const PIN = {
  zipSha256: 'b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba',
  libsSha256: 'fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4',
  playwright: '1.65.2', revision: 2388, browserVersion: '27.2',
};
fs.mkdirSync(RESULTS, { recursive: true });

const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const shaFile = p => sha(fs.readFileSync(p));
const out = { generatedAt: new Date().toISOString(), parts: [], ok: false };
let browser = null;
async function part(n, name, fn) {
  try { const d = await fn(); out.parts.push({ part: n, name, status: 'PASS', detail: d }); console.log(`PART ${n} PASS ${name}`); }
  catch (e) { out.parts.push({ part: n, name, status: 'FAIL', error: String(e && e.stack || e) }); console.error(`PART ${n} FAIL ${name}: ${e}`); throw e; }
}

(async () => {
  await part(1, 'Official archive provenance and byte-identical original binaries', () => {
    const zip = path.join(MATERIAL, 'webkit-debian-12.zip');
    const libs = path.join(MATERIAL, 'webkit-debian12-libs.tar.gz');
    const h = shaFile(zip);
    const hl = shaFile(libs);
    if (h !== PIN.zipSha256) throw new Error('ZIP sha256 ' + h);
    if (hl !== PIN.libsSha256) throw new Error('LIBS sha256 ' + hl);
    execFileSync('unzip', ['-tqq', zip], { stdio: 'pipe' });
    const entries = execFileSync('unzip', ['-Z1', zip], { encoding: 'utf8' }).split('\n').filter(Boolean);
    for (const n of ['protocol.json', 'pw_run.sh', 'minibrowser-gtk/', 'minibrowser-wpe/'])
      if (!entries.some(e => e === n || e.startsWith(n))) throw new Error('missing ' + n);
    if (entries.some(e => /chrome|chromium/i.test(e))) throw new Error('Chromium artifact in ZIP');
    const hashes = {};
    for (const rel of ['pw_run.sh', 'minibrowser-wpe/MiniBrowser', 'minibrowser-wpe/bin/MiniBrowser']) {
      const a = execFileSync('unzip', ['-p', zip, rel], { maxBuffer: 32 * 1024 * 1024 });
      const b = fs.readFileSync(path.join(BROWSER_DIR, rel));
      if (!a.equals(b)) throw new Error('modified original: ' + rel);
      hashes[rel] = sha(a);
    }
    return { zipSha256: h, zipEntries: entries.length, originalFileSha256: hashes };
  });

  await part(2, 'Pinned Playwright / WebKit revision and version', () => {
    const pw = JSON.parse(fs.readFileSync(path.join(NODE_MODULES, 'playwright/package.json'), 'utf8'));
    const core = JSON.parse(fs.readFileSync(path.join(NODE_MODULES, 'playwright-core/package.json'), 'utf8'));
    const bj = JSON.parse(fs.readFileSync(path.join(NODE_MODULES, 'playwright-core/browsers.json'), 'utf8'));
    const wk = bj.browsers.find(b => b.name === 'webkit');
    if (pw.version !== PIN.playwright || core.version !== PIN.playwright) throw new Error('version mismatch');
    if (Number(wk.revision) !== PIN.revision || String(wk.browserVersion) !== PIN.browserVersion) throw new Error('revision mismatch');
    return { playwright: pw.version, playwrightCore: core.version, revision: Number(wk.revision), browserVersion: wk.browserVersion };
  });

  await part(3, 'Non-root portable install confined to one directory', () => {
    if (process.getuid() === 0) throw new Error('running as root');
    const realRoot = fs.realpathSync(ROOT);
    for (const p of [NODE, BROWSER_DIR, LIBS, LAUNCHER, STATE]) {
      if (!fs.realpathSync(p).startsWith(realRoot + path.sep)) throw new Error('path escapes install: ' + p);
    }
    if (!fs.existsSync(path.join(BROWSER_DIR, 'INSTALLATION_COMPLETE'))) throw new Error('missing marker');
    return { uid: process.getuid(), installRoot: ROOT, confined: true };
  });

  await part(4, 'All declared libraries, ELF closure, ABI and prepared configs', () => {
    const audit = JSON.parse(fs.readFileSync(path.join(RESULTS, 'dependency-audit.json'), 'utf8'));
    if (!audit.ok) throw new Error('dependency audit failed: ' + JSON.stringify(audit).slice(0, 400));
    return { declaredSonames: audit.declaredSonames, bundleElfFiles: audit.bundleElfFiles,
             browserElfFiles: audit.originalBrowserElfFiles,
             missingLddLibraries: audit.missingLddLibraries.length,
             elfsRequiringNewerGlibc: audit.elfsRequiringNewerGlibc.length,
             absoluteHostPathsInConfigs: audit.absoluteHostPathsInConfigs };
  });

  await part(5, 'Launch, clean close, relaunch, no dangerous sandbox flag', async () => {
    const script = fs.readFileSync(LAUNCHER, 'utf8');
    if (/^\s*export\s+WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=/m.test(script)) throw new Error('dangerous sandbox flag is exported');
    const env = { ...process.env, NODE_PATH: NODE_MODULES, PLAYWRIGHT_BROWSERS_PATH: BROWSERS,
      ARENA_WEBKIT_LIBS_ROOT: LIBS, ARENA_WEBKIT_BROWSER_DIR: BROWSER_DIR, ARENA_WEBKIT_STATE_DIR: STATE };
    const b1 = await webkit.launch({ executablePath: LAUNCHER, headless: true, timeout: 120000, env });
    const v = b1.version();
    if (v !== PIN.browserVersion) throw new Error('version ' + v);
    await b1.close();
    const orphans = execFileSync('bash', ['-c', "ps -eo args= | grep -c '[M]iniBrowser' || true"], { encoding: 'utf8' }).trim();
    if (orphans !== '0') throw new Error('orphans ' + orphans);
    const b2 = await webkit.launch({ executablePath: LAUNCHER, headless: true, timeout: 120000, env });
    const rv = b2.version();
    await b2.close();
    browser = await webkit.launch({ executablePath: LAUNCHER, headless: true, timeout: 120000, env });
    return { version: v, relaunchVersion: rv, orphanProcesses: Number(orphans), sandboxFlagAbsent: true };
  });

  const context = await browser.newContext({ viewport: { width: 800, height: 600 } });
  const page = await context.newPage();
  await page.setContent('<!doctype html><title>Original WebKit acceptance</title><body><h1 id="result">not executed</h1><script>document.getElementById("result").textContent="JS executed "+(2+3)</script></body>');

  await part(6, 'WebKit/Safari user agent, not Chromium', async () => {
    const ua = await page.evaluate(() => navigator.userAgent);
    if (!/AppleWebKit\/605\.1\.15/.test(ua) || !/Version\/27\.2 Safari/.test(ua)) throw new Error(ua);
    if (/Chrome|Chromium/i.test(ua)) throw new Error('Chromium UA');
    return { userAgent: ua };
  });
  await part(7, 'JavaScript execution and DOM mutation', async () => {
    const v = await page.evaluate(() => 2 + 3);
    const t = await page.locator('#result').textContent();
    if (v !== 5 || t !== 'JS executed 5') throw new Error(`${v}/${t}`);
    return { evaluated: v, domText: t };
  });
  await part(8, 'Page title and viewport', async () => {
    const t = await page.title(), vp = page.viewportSize();
    if (t !== 'Original WebKit acceptance' || vp.width !== 800 || vp.height !== 600) throw new Error(t + JSON.stringify(vp));
    return { title: t, viewport: vp };
  });
  await part(9, 'Screenshot is a valid 800x600 PNG', async () => {
    const f = path.join(RESULTS, 'webkit-acceptance.png');
    await page.screenshot({ path: f });
    const b = fs.readFileSync(f);
    if (!b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) throw new Error('not PNG');
    const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
    if (w !== 800 || h !== 600) throw new Error(`${w}x${h}`);
    return { path: f, bytes: b.length, width: w, height: h };
  });
  await browser.close(); browser = null;

  await part(10, 'No hidden dependency on original-session files', () => {
    const forbidden = ['/tmp/arena-webkit-audit', '/home/user/arena-webkit-proof',
                       '/home/user/.arena-webkit-proof.hidden',
                       '/tmp/.arena-webkit-audit.hidden',
                       '/home/user/arena-webkit-clean2'];
    const hits = [];
    const textish = /\.(conf|cache|json|xml|txt|js|cjs|mjs|sh|md|properties|desktop|policy)$/;
    const walk = d => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) { walk(p); continue; }
        if (!e.isFile()) continue;
        if (!textish.test(p)) continue;
        let s; try { s = fs.readFileSync(p, 'utf8'); } catch { continue; }
        for (const f of forbidden) if (s.includes(f)) hits.push(path.relative(ROOT, p) + ' -> ' + f);
      }
    };
    walk(ROOT);
    // Config files must contain only install-local absolute paths.
    const audit = JSON.parse(fs.readFileSync(path.join(RESULTS, 'dependency-audit.json'), 'utf8'));
    for (const [f, bad] of Object.entries(audit.absoluteHostPathsInConfigs))
      if (bad.length) hits.push(f + ' -> ' + bad.join(','));
    if (hits.length) throw new Error('hidden session references: ' + hits.slice(0, 8).join(' | '));
    return { forbiddenPatterns: forbidden, hits: 0,
             sessionDirsPresent: forbidden.filter(f => fs.existsSync(f)) };
  });

  out.ok = true;
})().catch(e => { out.error = String(e && e.stack || e); process.exitCode = 1; })
  .finally(async () => {
    if (browser) { try { await browser.close(); } catch {} }
    fs.writeFileSync(path.join(RESULTS, 'acceptance.json'), JSON.stringify(out, null, 2) + '\n');
    console.log('acceptance ok=' + out.ok + ' parts=' + out.parts.length);
  });
