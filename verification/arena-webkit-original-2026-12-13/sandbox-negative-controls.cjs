/* Negative controls for the EXTERNAL bubblewrap sandbox.
 * Run INSIDE sandbox-run.sh; writes results/sandbox-negative-controls.json.
 * These tests deliberately try to see or touch the host.  Every attempt must
 * fail (except the intentionally shared network namespace).
 */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

const ROOT = process.env.ARENA_WEBKIT_INSTALL || process.cwd();
const RESULTS = path.join(ROOT, 'results');
fs.mkdirSync(RESULTS, { recursive: true });
const out = { generatedAt: new Date().toISOString(), mode: 'external-bwrap', checks: [], ok: false };

function check(name, fn) {
  try { const d = fn(); out.checks.push({ name, status: 'PASS', detail: d }); console.log('PASS', name); }
  catch (e) { out.checks.push({ name, status: 'FAIL', error: String(e && e.stack || e) }); console.log('FAIL', name); }
}

const parent = JSON.parse(process.env.ARENA_PARENT_NS || 'null');
const hostPid = Number(process.env.ARENA_HOST_PID || 0);
const ns = {};
for (const n of ['user', 'pid', 'mnt', 'net', 'ipc', 'uts', 'cgroup'])
  ns[n] = fs.readlinkSync('/proc/self/ns/' + n);

check('parent namespace ids and host pid supplied', () => {
  assert.ok(parent && parent.user, 'ARENA_PARENT_NS missing');
  assert.ok(hostPid > 0, 'ARENA_HOST_PID missing');
  return { parent, hostPid };
});

check('namespaces isolated: user/pid/mnt/ipc/uts differ from parent', () => {
  const isolated = {};
  for (const n of ['user', 'pid', 'mnt', 'ipc', 'uts']) {
    isolated[n] = ns[n] !== parent[n];
    assert.ok(isolated[n], n + ' namespace identical to parent');
  }
  return { parent, own: ns, isolated };
});

check('network namespace intentionally shared for localhost fixtures', () => {
  assert.strictEqual(ns.net, parent.net);
  return { net: ns.net, shared: true };
});

check('original-session trees are absent from the sandbox filesystem', () => {
  const hidden = [
    '/home/user/.arena-webkit-proof.hidden',
    '/tmp/.arena-webkit-audit.hidden',
    '/home/user/arena-webkit-proof',
    '/tmp/arena-webkit-audit',
    '/home/user/arena-webkit-clean2',
    '/home/user/arena-webkit-material',
    '/home/user/arena-webkit-material-github',
  ];
  const visible = hidden.filter(p => fs.existsSync(p));
  assert.deepStrictEqual(visible, [], 'visible: ' + visible.join(', '));
  return { hidden, visible };
});

check('host /tmp marker is invisible; sandbox /tmp is private', () => {
  // W16-AUDIT-20: the host runner must create a unique marker and pass its
  // path in. A fixed absent path is not evidence of a private /tmp.
  const hostMarker = process.env.ARENA_HOST_MARKER;
  assert.ok(hostMarker, 'ARENA_HOST_MARKER required; parent must pre-create a unique host marker');
  assert.ok(!fs.existsSync(hostMarker), 'host marker leaked into sandbox');
  const internal = process.env.ARENA_INTERNAL_MARKER || '/tmp/arena-sandbox-internal-marker';
  fs.writeFileSync(internal, 'sandbox-private\n');
  assert.ok(fs.existsSync(internal));
  return { hostMarkerVisible: false, hostMarker, internalMarker: internal };
});

check('/home/user and /run are fresh empty tmpfs mounts', () => {
  const home = fs.readdirSync('/home/user');
  const run = fs.readdirSync('/run');
  assert.deepStrictEqual(home, []);
  assert.deepStrictEqual(run, []);
  return { homeEntries: home, runEntries: run };
});

check('base OS bind mounts are read-only', () => {
  const attempts = {};
  const mountinfo = fs.readFileSync('/proc/self/mountinfo', 'utf8');
  for (const dir of ['/usr', '/usr/local', '/etc', '/sys']) {
    const p = path.join(dir, '.arena-webkit-write-probe');
    let failed = false, err = '';
    try { fs.writeFileSync(p, 'x', { flag: 'wx' }); }
    catch (e) { failed = true; err = e.code; }
    if (!failed) { try { fs.unlinkSync(p); } catch {} }
    // EACCES can come from ordinary Unix permissions on a rw mount; require
    // EROFS or an explicit read-only mountinfo entry for the mount point.
    const roMount = mountinfo.split('\n').some(line => {
      const parts = line.split(' ');
      const mountPoint = parts[4];
      const opts = (parts[5] || '').split(',');
      return (dir === mountPoint || dir.startsWith(mountPoint + '/')) && opts.includes('ro');
    });
    const proof = err === 'EROFS' || roMount;
    attempts[dir] = { writeBlocked: failed, errno: err, readOnlyMountObserved: roMount, proof };
    assert.ok(failed, 'write unexpectedly succeeded in ' + dir);
    assert.ok(proof, 'write blocked by ' + err + ' without EROFS or ro mount; not proof of read-only bind');
  }
  return attempts;
});

check('host process is neither visible nor signalable', () => {
  const procPath = '/proc/' + hostPid;
  assert.ok(!fs.existsSync(procPath), 'host pid visible in sandbox /proc');
  let signalFailed = false, errno = '';
  try { process.kill(hostPid, 0); }
  catch (e) { signalFailed = true; errno = e.code; }
  assert.ok(signalFailed, 'host pid signalable from sandbox');
  const ps = execFileSync('ps', ['-eo', 'pid,ppid,args'], { encoding: 'utf8' });
  // Match the PID column only.  The bwrap command line itself contains the
  // literal ARENA_HOST_PID argument and must not be counted as a leaked process.
  const pids = ps.split('\n').map(l => l.match(/^\s*(\d+)\s/)).filter(Boolean).map(m => Number(m[1]));
  assert.ok(!pids.includes(hostPid), 'host pid present as a process in ps');
  return { hostPid, procPathVisible: false, signalFailed, errno,
           psLines: ps.trim().split('\n').length, sandboxPids: pids.slice(0, 20) };
});

check('process credentials: no capabilities, NoNewPrivs set', () => {
  const status = fs.readFileSync('/proc/self/status', 'utf8');
  const cap = (status.match(/^CapEff:\s*([0-9a-f]+)/m) || [])[1];
  const nnp = (status.match(/^NoNewPrivs:\s*(\d+)/m) || [])[1];
  const seccomp = (status.match(/^Seccomp:\s*(\d+)/m) || [])[1];
  assert.strictEqual(cap, '0000000000000000');
  assert.strictEqual(nnp, '1');
  return { uid: process.getuid(), capEff: cap, noNewPrivs: Number(nnp),
           seccompMode: Number(seccomp),
           note: 'Seccomp mode 0 = no seccomp filter; namespace isolation is the containment here.' };
});

out.namespaces = { parent, own: ns };
out.ok = out.checks.every(c => c.status === 'PASS');
fs.writeFileSync(path.join(RESULTS, 'sandbox-negative-controls.json'), JSON.stringify(out, null, 2) + '\n');
console.log('sandbox negative controls ok=' + out.ok + ' checks=' + out.checks.length);
if (!out.ok) process.exitCode = 1;
