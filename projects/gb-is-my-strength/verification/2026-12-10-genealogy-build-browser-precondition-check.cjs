'use strict';

/*
 * Record the exact Product build/browser precondition at this audit
 * environment. A successful result means the blocker was identified
 * fail-closed; it is not a Product build or browser acceptance claim.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ANCHOR = '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5';
const root = process.env.PRODUCT_ROOT || '/tmp/gb-product-current';
const expected = {
  'package.json': 'b6eb6c2733d88b1416ec7e1003763942108d04df',
  'scripts/astro7-satteri-contract.mjs': '5f49cdeb14ab39b4153f7ffd015d3d931b783a06',
  'scripts/genealogy-browser-contract.mjs': 'bffbca61af51b6dfa58964752692dcd27d7dcb16',
};

function fail(message) { throw new Error(message); }
function requireValue(condition, message) { if (!condition) fail(message); }
function bytes(relative) {
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) fail(`missing Product file: ${relative}`);
  return fs.readFileSync(file);
}
function blobSha(raw) {
  return crypto.createHash('sha1')
    .update(Buffer.concat([Buffer.from(`blob ${raw.length}\0`), raw]))
    .digest('hex');
}
function stable(value) {
  return value.replace(/\(node:\d+\)/g, '(node:<pid>)');
}
function tail(value, count = 12) {
  const trimmed = value.trim();
  return trimmed ? trimmed.split(/\r?\n/).slice(-count) : [];
}
function run(relative, args) {
  const result = spawnSync(process.execPath, [relative, ...args], {
    cwd: root,
    encoding: 'utf8',
    timeout: 180000,
    env: { ...process.env },
  });
  requireValue(result.error == null, `${relative} spawn failed: ${result.error?.message || result.error}`);
  return {
    exitCode: result.status,
    stdout: result.stdout || '',
    stderr: stable(result.stderr || ''),
  };
}

const blobChecks = {};
for (const [relative, expectedSha] of Object.entries(expected)) {
  const actual = blobSha(bytes(relative));
  requireValue(actual === expectedSha, `blob mismatch ${relative}: ${actual} != ${expectedSha}`);
  blobChecks[relative] = { expected: expectedSha, actual, status: 'PASS' };
}

const packageJson = JSON.parse(bytes('package.json').toString('utf8'));
const requiredNode = packageJson.engines?.node;
const observedNode = process.versions.node;
requireValue(requiredNode === '>=22.23.4', `Product Node engine drift: ${requiredNode}`);

const astro = run('scripts/astro7-satteri-contract.mjs', []);
requireValue(astro.exitCode === 1, `Astro toolchain contract unexpectedly exited ${astro.exitCode}`);
requireValue(/ASTRO 7 SATTERI CONTRACT: FAIL/.test(astro.stdout + astro.stderr), 'Astro toolchain contract failure witness missing');
requireValue(/requires Node >=22\.23\.4, installed 22\.22\.3/.test(astro.stdout + astro.stderr), 'expected Node engine blocker changed');

const browser = run('scripts/genealogy-browser-contract.mjs', []);
requireValue(browser.exitCode === 1, `browser contract unexpectedly exited ${browser.exitCode}`);
requireValue(/dist\/rodosloviye\/index\.html is missing; build production-like dist first/.test(browser.stderr + browser.stdout),
  'browser dist prerequisite witness missing');
requireValue(!fs.existsSync(path.join(root, 'dist', 'rodosloviye', 'index.html')), 'unexpected genealogy dist artifact present');

process.stdout.write(JSON.stringify({
  status: 'PASS',
  project: 'gb-is-my-strength',
  productAnchor: ANCHOR,
  sourceBlobs: blobChecks,
  environment: {
    observedNode: observedNode,
    productRequiredNode: requiredNode,
    buildGate: 'BLOCKED_ENVIRONMENT',
    buildBlocker: 'Product Astro 7 Satteri contract requires Node >=22.23.4; observed Node is 22.22.3',
  },
  checks: {
    astroToolchainContract: {
      status: 'EXPECTED_BLOCK',
      exitCode: astro.exitCode,
      stdoutTail: tail(astro.stdout),
      stderrTail: tail(astro.stderr, 4),
    },
    browserContract: {
      status: 'NOT_RUN',
      prerequisite: 'dist/rodosloviye/index.html',
      statusWitness: 'EXPECTED_PREREQUISITE_FAILURE',
      exitCode: browser.exitCode,
      stdoutTail: tail(browser.stdout),
      stderrTail: tail(browser.stderr),
    },
  },
  boundary: {
    sourcePrecondition: 'verified',
    productionBuild: 'not-produced',
    browserWitness: 'not-run',
    visualAcceptance: 'unproven',
    ownerAcceptance: 'unproven',
    masterAdmission: 'not-requested',
  },
}, null, 2) + '\n');
