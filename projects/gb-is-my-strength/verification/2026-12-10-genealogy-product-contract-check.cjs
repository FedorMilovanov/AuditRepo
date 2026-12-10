'use strict';

/*
 * Run the exact Product genealogy source/data contract suite at a pinned
 * external checkout. Browser/visual contracts are intentionally outside this
 * check and remain explicitly unproven.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ANCHOR = '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5';
const root = process.env.PRODUCT_ROOT || '/tmp/gb-product-current';

const scripts = [
  {
    script: 'scripts/genealogy-build/build.mjs',
    args: ['test'],
    blob: '2351a2e73d320d9c60d78304cc9814b21c4f73f4',
    expected: /tests done/,
    label: 'build fixture self-tests',
  },
  {
    script: 'scripts/genealogy-runtime-data-boundary.mjs',
    args: [],
    blob: '59ec1f758c206e78a50cd006f4eae8bc5b0ad3b5',
    expected: /genealogy-runtime-data-boundary-ok/,
    label: 'runtime data boundary',
  },
  {
    script: 'scripts/genealogy-publishable-runtime-contract.mjs',
    args: [],
    blob: '4f4a92edcaa98c73f2ea16722ee9a0a258ecf7db',
    expected: /genealogy-publishable-runtime-parity-ok/,
    label: 'publishable runtime parity',
  },
  {
    script: 'scripts/genealogy-v2-publishable-audit.mjs',
    args: [],
    blob: '31b0890d75fe92c3b004db826cd109f9a7f17b74',
    expected: /publishable-projection-ok/,
    label: 'publishable projection audit',
  },
  {
    script: 'scripts/genealogy-v2-l1-sons-of-israel-contract.mjs',
    args: [],
    blob: '719fb7813215bd1ae63bf6619cc18384fface56b',
    expected: /sons\s+: 12[\s\S]*without mother\s+: 4[\s\S]*absent by design/,
    label: 'L1 twelve-sons contract',
  },
  {
    script: 'scripts/genealogy-v2-cluster-coverage-contract.mjs',
    args: [],
    blob: 'b6e5272b1e8da82f757722fdd6b034bafcec63fd',
    expected: /clusters empty in atlas: 4/,
    label: 'cluster coverage contract',
  },
  {
    script: 'scripts/genealogy-v2-edge-annotation-contract.mjs',
    args: [],
    blob: 'fb0029d8fe173dd04791c53f77dcbd97eaa06211',
    expected: /genealogy-edge-annotation-contract-ok/,
    label: 'edge annotation contract',
  },
  {
    script: 'scripts/genealogy-v2-relation-type-contract.mjs',
    args: [],
    blob: 'd400d8c777109988a4de716bc096869bf2e8b052',
    expected: /genealogy-v2-relation-type-contract-ok/,
    label: 'relation type contract',
  },
  {
    script: 'scripts/genealogy-canonical-kinship-regression-contract.mjs',
    args: [],
    blob: '682ef90f65eeaf6d98530955914e2d068da5dc48',
    expected: /canonical kinship \+ provenance guard/,
    label: 'canonical kinship regression',
  },
  {
    script: 'scripts/genealogy-geometry-contract.mjs',
    args: [],
    blob: 'f5127226e5b909521d7025d3252760b614d7b992',
    expected: /Genealogy geometry contract: PASS[\s\S]*overlapPairs: 0[\s\S]*overviewAnchors: 5/,
    label: 'runtime geometry contract',
  },
  {
    script: 'scripts/genealogy-focus-contract.mjs',
    args: [],
    blob: 'a63f00161167563e7667c3114b2249b0e555ac6e',
    expected: /Genealogy focus contract: PASS/,
    label: 'focus/lineage contract',
  },
  {
    script: 'scripts/genealogy-gospel-contract.mjs',
    args: [],
    blob: 'dc489a2ba6d0dcf5cd9b5298109765c8ce607720',
    expected: /Genealogy gospel contract: PASS[\s\S]*persons: 154[\s\S]*matthew: 42[\s\S]*luke: 76/,
    label: 'Gospel occurrence contract',
  },
  {
    script: 'scripts/genealogy-v2-publication-audit.mjs',
    args: [],
    blob: '2aaff8fc0c257713825172bb876c53cc9910c0a0',
    expected: /"status": "draft-blocked"[\s\S]*"reviewQueue": 2814[\s\S]*"runtimeGuard": \{[\s\S]*"ok": true/,
    label: 'raw publication boundary audit',
  },
];

function fail(message) { throw new Error(message); }
function requireValue(condition, message) { if (!condition) fail(message); }
function bytes(relative) {
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) fail(`missing Product file: ${relative}`);
  return fs.readFileSync(file);
}
function gitBlobSha(buffer) {
  const header = Buffer.from(`blob ${buffer.length}\0`, 'utf8');
  return crypto.createHash('sha1').update(Buffer.concat([header, buffer])).digest('hex');
}
function sha256(value) { return crypto.createHash('sha256').update(value).digest('hex'); }
function stableStderr(value) {
  return value.replace(/\(node:\d+\)/g, '(node:<pid>)');
}
function tailLines(value, count = 10) {
  const trimmed = value.trim();
  return trimmed ? trimmed.split(/\r?\n/).slice(-count) : [];
}

const blobChecks = {};
const results = [];
for (const item of scripts) {
  const actualBlob = gitBlobSha(bytes(item.script));
  requireValue(actualBlob === item.blob, `blob mismatch ${item.script}: ${actualBlob} != ${item.blob}`);

  const run = spawnSync(process.execPath, [item.script, ...item.args], {
    cwd: root,
    encoding: 'utf8',
    timeout: 180000,
    env: { ...process.env },
  });
  const stdout = run.stdout || '';
  const stderr = run.stderr || '';
  const stableErr = stableStderr(stderr);
  requireValue(run.error == null, `${item.script} spawn failed: ${run.error?.message || run.error}`);
  requireValue(run.status === 0, `${item.script} exited ${run.status}: ${stableErr || stdout}`);
  requireValue(item.expected.test(stdout), `${item.script} did not emit expected PASS/boundary witness`);

  blobChecks[item.script] = { expected: item.blob, actual: actualBlob, status: 'PASS' };
  results.push({
    script: item.script,
    label: item.label,
    status: 'PASS',
    exitCode: run.status,
    stdoutSha256: sha256(stdout),
    stderrSha256: sha256(stableErr),
    stdoutTail: tailLines(stdout),
    stderrTail: tailLines(stableErr, 4),
  });
}

process.stdout.write(JSON.stringify({
  status: 'PASS',
  project: 'gb-is-my-strength',
  productAnchor: ANCHOR,
  suite: 'non-browser genealogy source/data/runtime contracts',
  blobChecks,
  results,
  publicationBoundary: {
    rawCorpus: 'draft-blocked',
    rawPersons: 3056,
    ruReviewQueue: 2814,
    runtimeGuard: 'PASS',
    publishableProjection: 'PASS',
  },
  browserChecks: {
    status: 'not-run',
    reason: 'Production dist/browser witness is a separate gate; this checker intentionally covers source/data/runtime contracts only.',
  },
  boundary: {
    sourceContracts: 'verified',
    publishableRuntime: 'verified',
    familyUnitNodes: 'not-implemented-in-current-runtime',
    staticL0L1Mount: 'absent-in-current-route',
    browserRendering: 'unproven',
    runtimeStaticParity: 'unproven',
    ownerAcceptance: 'unproven',
    masterAdmission: 'not-requested',
  },
}, null, 2) + '\n');
