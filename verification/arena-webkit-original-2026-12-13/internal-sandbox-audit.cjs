/* Diagnostic: can the ORIGINAL WPE WebKit build enable its own process sandbox
 * without rebuilding/modifying WebKit?  Run with the logging shim root produced
 * by make-sandbox-shim-root.sh and WEBKIT_USE_PORTAL=1.
 *
 *   ARENA_WEBKIT_INSTALL=<install> \
 *   ARENA_WEBKIT_DIAG_LIBS=<diagnostic libs root> \
 *   ARENA_WEBKIT_STATE_DIR=<install>/.cache \
 *   DEBUG=pw:browser node internal-sandbox-audit.cjs
 */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');
const { webkit } = require('playwright');

const ROOT = process.env.ARENA_WEBKIT_INSTALL || __dirname;
const DIAG = process.env.ARENA_WEBKIT_DIAG_LIBS || path.join(ROOT, '.cache/diagnostic-libs');
const STATE = process.env.ARENA_WEBKIT_STATE_DIR || path.join(ROOT, '.cache');
const RESULTS = path.join(ROOT, 'results');
const OUT_FILE = process.env.ARENA_SANDBOX_AUDIT_OUT || 'internal-sandbox-audit-baseline.json';
const LAUNCHER = path.join(ROOT, 'launcher.sh');
const BROWSER_DIR = path.join(ROOT, 'browsers/webkit-2388');
if (!['internal-sandbox-audit-baseline.json', 'internal-sandbox-audit-forced-portal.json'].includes(OUT_FILE)) {
  throw new Error(`refusing unexpected sandbox audit output name: ${OUT_FILE}`);
}
const resultsStat = fs.lstatSync(RESULTS);
if (!resultsStat.isDirectory() || resultsStat.isSymbolicLink()) throw new Error(`results path must be a real directory: ${RESULTS}`);
const receiptPath = path.join(RESULTS, OUT_FILE);
try { fs.lstatSync(receiptPath); throw new Error(`refusing to overwrite existing sandbox audit receipt: ${receiptPath}`); }
catch (e) { if (e.code !== 'ENOENT') throw e; }

const shimLog = path.join(STATE, 'shim-calls.log');
try { fs.unlinkSync(shimLog); } catch {}
const launcherScript = fs.readFileSync(LAUNCHER, 'utf8');
const env = {
  ...process.env,
  NODE_PATH: path.join(ROOT, 'node/node_modules'),
  PLAYWRIGHT_BROWSERS_PATH: path.join(ROOT, 'browsers'),
  ARENA_WEBKIT_LIBS_ROOT: DIAG,
  ARENA_WEBKIT_BROWSER_DIR: BROWSER_DIR,
  ARENA_WEBKIT_STATE_DIR: STATE,
  WEBKIT_USE_PORTAL: '1',
  WEBKIT_DEBUG: 'Sandbox',
  G_MESSAGES_DEBUG: 'all',
};

const out = {
  generatedAt: new Date().toISOString(),
  engine: 'webkit',
  diagnosticLibsRoot: DIAG,
  forcedPortalEnv: env.WEBKIT_USE_PORTAL,
  launcherExportsDisableSandboxFlag:
    /^\s*export\s+WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=/m.test(launcherScript),
  portalProbeMode: process.env.ARENA_PORTAL_PROBE || 'baseline',
  environment: {
    flatpakInfoPresent: fs.existsSync('/.flatpak-info'),
    bwrapOnPath: (() => { try { return execFileSync('sh', ['-c', 'command -v bwrap || true'], { encoding: 'utf8' }).trim(); } catch { return ''; } })(),
    xdgDbusProxyOnPath: (() => { try { return execFileSync('sh', ['-c', 'command -v xdg-dbus-proxy || true'], { encoding: 'utf8' }).trim(); } catch { return ''; } })(),
    flatpakSpawnOnPath: (() => { try { return execFileSync('sh', ['-c', 'command -v flatpak-spawn || true'], { encoding: 'utf8' }).trim(); } catch { return ''; } })(),
    webkitDisableSandboxInEnv: Boolean(process.env.WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS),
  },
  binaryFindings: {
    note: 'GTK build exports WTF::shouldUseBubblewrap() compiled as xor eax,eax; ret; WPE build does not export it.',
    wpePortalEnvStringPresent: (() => {
      try {
        const f = path.join(BROWSER_DIR, 'minibrowser-wpe/lib/libWPEWebKit-2.0.so.1.12.0');
        return execFileSync('grep', ['-c', 'WEBKIT_USE_PORTAL', f], { encoding: 'utf8' }).trim() !== '0';
      } catch { return false; }
    })(),
  },
  checks: [],
  ok: false,
};

function check(name, fn) {
  try { const d = fn(); out.checks.push({ name, status: 'PASS', detail: d }); console.log('PASS', name); }
  catch (e) { out.checks.push({ name, status: 'FAIL', error: String(e && e.stack || e) }); console.log('FAIL', name); }
}

function procTable() {
  return execFileSync('ps', ['-eo', 'pid,ppid,args', '--no-headers'], { encoding: 'utf8' });
}
function nsOf(pid) {
  const r = {};
  for (const n of ['user', 'pid', 'mnt', 'net', 'ipc', 'uts', 'cgroup'])
    r[n] = fs.readlinkSync(`/proc/${pid}/ns/${n}`);
  return r;
}
function statusOf(pid) {
  const s = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
  return {
    seccomp: Number((s.match(/^Seccomp:\s*(\d+)/m) || [])[1]),
    noNewPrivs: Number((s.match(/^NoNewPrivs:\s*(\d+)/m) || [])[1]),
    capEff: (s.match(/^CapEff:\s*([0-9a-f]+)/m) || [])[1],
  };
}

(async () => {
  const browser = await webkit.launch({ executablePath: LAUNCHER, headless: true, timeout: 120000, env });
  out.browserVersion = browser.version();
  const page = await browser.newPage();
  await page.setContent('<!doctype html><title>sandbox audit</title><p>ok</p>');
  await page.waitForTimeout(400);

  const nodeNs = nsOf(process.pid);
  const nodeStatus = statusOf(process.pid);
  const ps = procTable();
  const interesting = ps.split('\n').filter(l =>
    /MiniBrowser|WPEWebProcess|WPENetworkProcess|[b]wrap|[f]latpak-spawn|[x]dg-dbus-proxy/.test(l));
  const childPids = interesting.map(l => Number(l.trim().split(/\s+/)[0])).filter(Boolean);
  const childInfo = childPids.map(pid => {
    try { return { pid, ns: nsOf(pid), status: statusOf(pid) }; } catch (e) { return { pid, error: String(e) }; }
  });
  const shimCalls = fs.existsSync(shimLog) ? fs.readFileSync(shimLog, 'utf8').trim().split('\n').filter(Boolean) : [];
  out.processes = interesting;
  out.childInfo = childInfo;
  out.shimCalls = shimCalls;
  out.nodeNamespaces = nodeNs;
  out.nodeStatus = nodeStatus;

  check('launch succeeded without WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS', () => {
    assert.strictEqual(out.browserVersion, '27.2');
    assert.strictEqual(out.launcherExportsDisableSandboxFlag, false);
    assert.strictEqual(out.environment.webkitDisableSandboxInEnv, false);
    return { version: out.browserVersion };
  });

  check('diagnostic helper shims are on PATH and portal-marker state is explicit', () => {
    const expected = {
      bwrap: path.join(DIAG, 'usr/bin/bwrap'),
      xdgDbusProxy: path.join(DIAG, 'usr/bin/xdg-dbus-proxy'),
      flatpakSpawn: path.join(DIAG, 'usr/bin/flatpak-spawn'),
    };
    assert.strictEqual(path.resolve(out.environment.bwrapOnPath), expected.bwrap);
    assert.strictEqual(path.resolve(out.environment.xdgDbusProxyOnPath), expected.xdgDbusProxy);
    assert.strictEqual(path.resolve(out.environment.flatpakSpawnOnPath), expected.flatpakSpawn);
    if (out.portalProbeMode === 'baseline') assert.strictEqual(out.environment.flatpakInfoPresent, false);
    else if (out.portalProbeMode === 'forced-flatpak-info') assert.strictEqual(out.environment.flatpakInfoPresent, true);
    else throw new Error(`unknown portal probe mode: ${out.portalProbeMode}`);
    return { ...out.environment, expectedHelperPaths: expected };
  });

  check('WEBKIT_USE_PORTAL=1 does not spawn bwrap / xdg-dbus-proxy', () => {
    const bad = shimCalls.filter(l => /^\S+ (bwrap|xdg-dbus-proxy) /.test(l));
    assert.deepStrictEqual(bad, [], 'unexpected helper invocation: ' + bad.join(' | '));
    return { helperCalls: shimCalls.length, bwrapOrDbusProxyCalls: bad.length };
  });

  check('flatpak-spawn behavior matches the selected probe mode', () => {
    const calls = shimCalls.filter(l => / flatpak-spawn /.test(l));
    const sandboxCalls = calls.filter(l => / flatpak-spawn --sandbox(?:\s|$)/.test(l));
    out.flatpakSpawnShimInvoked = calls.length > 0;
    if (out.portalProbeMode === 'baseline') assert.strictEqual(calls.length, 0, 'baseline unexpectedly requested the Flatpak helper');
    else if (out.portalProbeMode === 'forced-flatpak-info') assert.ok(sandboxCalls.length > 0, 'forced portal probe did not request flatpak-spawn --sandbox');
    else throw new Error(`unknown portal probe mode: ${out.portalProbeMode}`);
    return { flatpakSpawnCalls: calls.length, sandboxCalls: sandboxCalls.length, calls: calls.slice(0, 5) };
  });

  check('all WebKit children share the launcher namespaces', () => {
    const webkitChildren = childInfo.filter(c => !c.error && interesting.some(l =>
      l.trim().startsWith(String(c.pid) + ' ') && /MiniBrowser|WPEWebProcess|WPENetworkProcess/.test(l)));
    assert.ok(webkitChildren.length >= 2, 'no WebKit child processes found');
    const mismatches = [];
    for (const c of webkitChildren)
      for (const n of Object.keys(nodeNs))
        if (c.ns[n] !== nodeNs[n]) mismatches.push({ pid: c.pid, ns: n, own: c.ns[n], node: nodeNs[n] });
    out.namespaceMismatches = mismatches;
    assert.deepStrictEqual(mismatches, [], 'a child is in a different namespace');
    return { childCount: webkitChildren.length, namespacesIdentical: true };
  });

  check('seccomp and capability observations are present for every WebKit child', () => {
    const webkitChildren = childInfo.filter(c => !c.error && interesting.some(l =>
      l.trim().startsWith(String(c.pid) + ' ') && /MiniBrowser|WPEWebProcess|WPENetworkProcess/.test(l)));
    assert.ok(webkitChildren.length >= 2, 'no WebKit children available for security-state observation');
    for (const child of webkitChildren) {
      assert.ok(Number.isInteger(child.status.seccomp), `Seccomp state missing for PID ${child.pid}`);
      assert.ok(Number.isInteger(child.status.noNewPrivs), `NoNewPrivs state missing for PID ${child.pid}`);
      assert.match(child.status.capEff || '', /^[0-9a-f]+$/i, `CapEff state missing for PID ${child.pid}`);
    }
    const modes = webkitChildren.map(c => c.status.seccomp);
    out.childSeccompModes = modes;
    out.childCapabilityEffective = webkitChildren.map(c => ({ pid: c.pid, capEff: c.status.capEff, noNewPrivs: c.status.noNewPrivs }));
    return { seccompModes: modes, nodeSeccomp: nodeStatus.seccomp,
             note: 'This records process state only; it does not certify WebKit sandbox containment.' };
  });

  await browser.close();
  out.internalSandboxEstablished = false;
  out.conclusion = 'NOT ESTABLISHED: WPE build has no bubblewrap sandbox; Flatpak portal is unavailable; ' +
    'WEBKIT_USE_PORTAL=1 does not create an OS-level sandbox. External bwrap wrapper is separate.';
  out.ok = out.checks.every(c => c.status === 'PASS');
})().catch(e => {
  out.error = String(e && e.stack || e);
  process.exitCode = 1;
}).finally(async () => {
  fs.writeFileSync(path.join(RESULTS, OUT_FILE), JSON.stringify(out, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  console.log('internal sandbox audit ok=' + out.ok + ' conclusion=' + (out.conclusion || out.error));
});
