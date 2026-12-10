'use strict';

/*
 * Run the exact Product's non-browser map contract/regression suite at a pinned
 * external checkout. Browser scripts are intentionally excluded and reported
 * as outside this check's boundary.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ANCHOR = '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5';
const root = process.env.PRODUCT_ROOT || '/tmp/gb-product-current';

const scripts = [
  {
    path: 'scripts/validate-map-routes.js',
    blob: 'dea4fc582a9fbebaf913357430a4e38ab84342ab',
    expected: /Map route validation passed: 11 route file\(s\)/,
  },
  {
    path: 'scripts/map-engine-p0-regression-test.js',
    blob: '6843f717af753757ba1d0a670a3e6e1946803b39',
    expected: /map-engine regression guard passed/,
  },
  {
    path: 'scripts/map-layers-theme-regression-test.js',
    blob: '67c4d9dc92d4798e72c7e91970fd8a5c9bb9495c',
    expected: /map layer membership\/theme\/runtime\/authored-route\/projection\/geometry\/story-id regression guard passed \(11 routes\)/,
  },
  {
    path: 'scripts/map-initial-state-regression-test.js',
    blob: '7cf5926cc6a3d1b4b5bc849adfe89870660d7f43',
    expected: /map initial-state\/deep-link\/Avraam heading lifecycle regression guard passed/,
  },
  {
    path: 'scripts/map-init-source-contract-test.js',
    blob: '463c079afc595ca8594c2ac177adb94ccb4cabc2',
    expected: /Map init source contract regression: legacy direct init remains fail-closed; live routes delegate to shared fail-visible bootstrap/,
  },
  {
    path: 'scripts/check-map-publication-status.js',
    blob: 'fecabda8b31d7180042e3a5dcbba8f672bea3c2e',
    expected: /Map publication statuses are consistent/,
  },
  {
    path: 'scripts/avraam-map-audit.js',
    blob: '82a99203025ce059866728348d4bf8c1bf058a64',
    expected: /Avraam map audit: 56\/56 passed/,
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
function tailLines(value, count = 12) {
  return value.trim().split(/\r?\n/).slice(-count);
}

const blobChecks = {};
const results = [];
for (const item of scripts) {
  const data = bytes(item.path);
  const actualBlob = gitBlobSha(data);
  requireValue(actualBlob === item.blob, `blob mismatch ${item.path}: ${actualBlob} != ${item.blob}`);

  const run = spawnSync(process.execPath, [item.path], {
    cwd: root,
    encoding: 'utf8',
    timeout: 180000,
    env: { ...process.env },
  });
  const stdout = run.stdout || '';
  const stderr = run.stderr || '';
  requireValue(run.error == null, `${item.path} spawn failed: ${run.error?.message || run.error}`);
  requireValue(run.status === 0, `${item.path} exited ${run.status}: ${stderr || stdout}`);
  requireValue(item.expected.test(stdout), `${item.path} did not emit expected PASS witness`);

  blobChecks[item.path] = { expected: item.blob, actual: actualBlob, status: 'PASS' };
  results.push({
    script: item.path,
    status: 'PASS',
    exitCode: run.status,
    stdoutSha256: sha256(stdout),
    stderrSha256: sha256(stderr),
    stdoutTail: tailLines(stdout),
    stderrTail: tailLines(stderr, 4),
  });
}

process.stdout.write(JSON.stringify({
  status: 'PASS',
  project: 'gb-is-my-strength',
  productAnchor: ANCHOR,
  suite: 'non-browser map contract and regression checks',
  blobChecks,
  results,
  browserChecks: {
    status: 'not-run',
    reason: 'This checker intentionally covers source/data contracts only; browser witness remains a separate gate.',
  },
  boundary: {
    sourceContracts: 'verified',
    routeValidation: 'verified',
    browserRendering: 'unproven',
    interactiveStaticParity: 'unproven',
    ownerAcceptance: 'unproven',
    masterAdmission: 'not-requested',
  },
}, null, 2) + '\n');
