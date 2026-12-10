'use strict';

/*
 * Re-run the Product static build with the pinned Node runtime when supplied,
 * then record the remaining browser-binary gate. This is a build/witness
 * precondition check, not visual or owner acceptance.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ANCHOR = '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5';
const root = process.env.PRODUCT_ROOT || '/tmp/gb-product-current';
const nodeBin = process.env.NODE_BIN || process.execPath;
const npmBin = process.env.NPM_BIN || 'npm';
const expectedBlobs = {
  'package.json': 'b6eb6c2733d88b1416ec7e1003763942108d04df',
  'scripts/astro7-satteri-contract.mjs': '5f49cdeb14ab39b4153f7ffd015d3d931b783a06',
  'scripts/genealogy-browser-contract.mjs': 'bffbca61af51b6dfa58964752692dcd27d7dcb16',
};

function fail(message) { throw new Error(message); }
function requireValue(condition, message) { if (!condition) fail(message); }
function readBytes(relative) {
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) fail(`missing Product file: ${relative}`);
  return fs.readFileSync(file);
}
function blobSha(raw) {
  return crypto.createHash('sha1')
    .update(Buffer.concat([Buffer.from(`blob ${raw.length}\0`), raw]))
    .digest('hex');
}
function stable(value) { return value.replace(/\(node:\d+\)/g, '(node:<pid>)'); }
function stableBuild(value) {
  return stable(value)
    .replace(/\b\d{2}:\d{2}:\d{2}\b/g, '<time>')
    .replace(/\b\d+ms\b/g, '<ms>')
    .replace(/\bin \d+(?:\.\d+)?s\b/g, 'in <duration>');
}
function sha256(value) { return crypto.createHash('sha256').update(value).digest('hex'); }
function tail(value, count = 18) {
  const trimmed = value.trim();
  return trimmed ? trimmed.split(/\r?\n/).slice(-count) : [];
}
function run(executable, args, extraEnv = {}, timeout = 180000) {
  const result = spawnSync(executable, args, {
    cwd: root,
    encoding: 'utf8',
    timeout,
    env: { ...process.env, ...extraEnv },
  });
  const stdout = result.stdout || '';
  const stderr = stable(result.stderr || '');
  requireValue(result.error == null, `${executable} spawn failed: ${result.error?.message || result.error}`);
  return { exitCode: result.status, stdout, stderr };
}

const blobChecks = {};
for (const [relative, expected] of Object.entries(expectedBlobs)) {
  const actual = blobSha(readBytes(relative));
  requireValue(actual === expected, `blob mismatch ${relative}: ${actual} != ${expected}`);
  blobChecks[relative] = { expected, actual, status: 'PASS' };
}

const packageJson = JSON.parse(readBytes('package.json').toString('utf8'));
requireValue(packageJson.engines?.node === '>=22.23.4', 'Product Node engine contract drift');
const buildNode = run(nodeBin, ['--version'], {}, 30000);
requireValue(/^v22\.23\.4\s*$/.test(buildNode.stdout), `pinned build Node missing: ${buildNode.stdout.trim()}`);

const nodeDir = path.dirname(nodeBin);
const buildPath = [nodeDir, process.env.PATH || ''].filter(Boolean).join(':');
const build = run(npmBin, ['run', 'astro:build'], { PATH: buildPath }, 900000);
const stableBuildStdout = stableBuild(build.stdout);
const stableBuildStderr = stableBuild(build.stderr);
const buildOutput = stableBuildStdout + stableBuildStderr;
requireValue(build.exitCode === 0, `Product Astro build exited ${build.exitCode}: ${tail(buildOutput).join('\n')}`);
requireValue(/ASTRO 7 SATTERI CONTRACT: PASS/.test(buildOutput), 'Astro toolchain PASS missing from build');
requireValue(/0 errors/.test(buildOutput), 'Astro check did not report 0 errors');
requireValue(/113 page\(s\) built/.test(buildOutput), 'expected static page-count witness missing');

const genealogyHtmlPath = path.join(root, 'dist', 'rodosloviye', 'index.html');
requireValue(fs.existsSync(genealogyHtmlPath), 'dist/rodosloviye/index.html missing after successful build');
const genealogyHtml = fs.readFileSync(genealogyHtmlPath, 'utf8');
requireValue(genealogyHtml.includes('genealogy-tree'), 'built genealogy route marker missing');
requireValue(genealogyHtml.includes('Интерактивный атлас'), 'built genealogy landmark missing');
const distFileCount = Number(spawnSync('find', [path.join(root, 'dist'), '-type', 'f'], { encoding: 'utf8' }).stdout.trim().split(/\r?\n/).filter(Boolean).length);

const browser = run(nodeBin, ['scripts/genealogy-browser-contract.mjs'], {
  GENEALOGY_BROWSERS: 'chromium',
  GENEALOGY_VIEWPORTS: '390x844',
}, 180000);
const browserOutput = browser.stdout + browser.stderr;
requireValue(browser.exitCode === 1, `browser contract unexpectedly exited ${browser.exitCode}`);
requireValue(/Executable doesn't exist at/.test(browserOutput), 'browser executable blocker witness missing');

process.stdout.write(JSON.stringify({
  status: 'PASS',
  project: 'gb-is-my-strength',
  productAnchor: ANCHOR,
  sourceBlobs: blobChecks,
  build: {
    status: 'PASS',
    node: buildNode.stdout.trim(),
    command: 'npm run astro:build',
    stdoutSha256: sha256(stableBuildStdout),
    stderrSha256: sha256(stableBuildStderr),
    stdoutTail: tail(stableBuildStdout),
    stderrTail: tail(stableBuildStderr, 8),
    distFileCount,
    genealogyRouteBytes: Buffer.byteLength(genealogyHtml),
    genealogyRouteSha256: sha256(genealogyHtml),
  },
  browser: {
    status: 'BLOCKED_BROWSER_BINARY',
    browsers: ['chromium'],
    viewports: ['390x844'],
    exitCode: browser.exitCode,
    stdoutTail: tail(browser.stdout),
    stderrTail: tail(browser.stderr),
  },
  boundary: {
    staticBuild: 'verified',
    browserRendering: 'not-run',
    runtimeStaticParity: 'unproven',
    accessibility: 'unproven',
    mobile: 'unproven',
    ownerAcceptance: 'unproven',
    releaseApproval: 'unproven',
    masterAdmission: 'not-requested',
  },
}, null, 2) + '\n');
