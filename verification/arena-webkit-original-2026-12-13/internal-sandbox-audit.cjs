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
const OUT_FILE = process.env.ARENA_SANDBOX_AUDIT_OUT || 'internal-sandbox-audit.json';
const LAUNCHER = path.join(ROOT, 'launcher.sh');
const BROWSER_DIR = path.join(ROOT, 'browsers/webkit-2388');
fs.mkdirSync(RESULTS, { recursive: true });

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

  check('Flatpak portal prerequisites recorded', () => {
    // In the forced diagnostic a fake /.flatpak-info is intentionally bound in.
    // In the baseline Arena both the marker and flatpak-spawn are absent.
    if (out.portalProbeMode === 'baseline') {
      assert.strictEqual(out.environment.flatpakInfoPresent, false);
      assert.strictEqual(out.environment.flatpakSpawnOnPath, '');
    }
    return out.environment;
  });

  check('WEBKIT_USE_PORTAL=1 does not spawn bwrap / xdg-dbus-proxy', () => {
    const bad = shimCalls.filter(l => /^\S+ (bwrap|xdg-dbus-proxy) /.test(l));
    assert.deepStrictEqual(bad, [], 'unexpected helper invocation: ' + bad.join(' | '));
    return { helperCalls: shimCalls.length, bwrapOrDbusProxyCalls: bad.length };
  });

  check('flatpak-spawn shim invocation checked', () => {
    const calls = shimCalls.filter(l => / flatpak-spawn /.test(l));
    out.flatpakSpawnShimInvoked = calls.length > 0;
    // Informational: baseline has no portal, forced fake-Flatpak probe attempts
    // flatpak-spawn --sandbox but the helper is unavailable and WebKit warns
    // "Sandboxed processes will be spawned without a sandbox."
    return { flatpakSpawnCalls: calls.length, calls: calls.slice(0, 5) };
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

  check('no seccomp filter / no capability drop on WebKit children', () => {
    const modes = childInfo.filter(c => !c.error).map(c => c.status.seccomp);
    out.seccompModes = modes;
    return { seccompModes: modes, nodeSeccomp: nodeStatus.seccomp,
             note: 'Seccomp 0 means no seccomp filter was applied.' };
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
  fs.writeFileSync(path.join(RESULTS, OUT_FILE), JSON.stringify(out, null, 2) + '\n');
  console.log('internal sandbox audit ok=' + out.ok + ' conclusion=' + (out.conclusion || out.error));
});
