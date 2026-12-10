#!/usr/bin/env node
/**
 * Validate the committed, read-only PR #742 Chromium recheck evidence.
 * This checks saved reports/screenshots; it does not launch a browser.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EVIDENCE_DIR = path.resolve(HERE, '../evidence');
const manifestPath = path.join(EVIDENCE_DIR, 'pr742-chromium-rerun.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');

assert.equal(manifest.source.pullRequest, 742);
assert.equal(manifest.source.state, 'OPEN');
assert.equal(manifest.source.headSha, '70a02c2c9655fef9ee9e6c2a83f9d1dbc92c7e18');
assert.equal(manifest.source.productAnchorSha, '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5');
assert.equal(manifest.source.productCheckoutReadOnly, true);
assert.equal(manifest.source.pr742ModifiedByThisRun, false);
assert.equal(manifest.environment.playwrightVersion, '1.64.1');
assert.equal(manifest.environment.chromiumPackageVersion, '153.0.0');
assert.equal(manifest.environment.browserVersion, '153.0.8010.0');
assert.equal(manifest.environment.bootstrap.freshJobOwnedTmpdirExportedBeforeExecutablePath, true);
assert.equal(manifest.environment.smokeTest.result, 'PASS');
assert.equal(manifest.environment.smokeTest.observedBrowserVersion, '153.0.8010.0');

const reportPath = path.resolve(EVIDENCE_DIR, manifest.verification.rawReportPath);
const reportBytes = fs.readFileSync(reportPath);
assert.equal(sha256(reportBytes), manifest.verification.rawReportSha256, 'raw browser report SHA-256');
const report = JSON.parse(reportBytes.toString('utf8'));
const genealogy = report.checks.find((check) => check.surface === 'genealogy-desktop');
const cartography = report.checks.find((check) => check.surface === 'cartography-desktop');
assert.ok(genealogy, 'genealogy-desktop report exists');
assert.ok(cartography, 'cartography-desktop report exists');

const namedAnchors = new Map((genealogy.vtSvgProbeAtTribes?.svgComputedNames || []).map((entry) => [entry.pid, entry.computed]));
const actualAssertions = {
  browserVersionMatchesExpected: report.browserVersion === manifest.environment.browserVersion,
  verifierReportOk: report.ok === true,
  consolePageAndFailedRequestArraysEmpty:
    report.consoleErrors.length === 0 && report.pageErrors.length === 0 && report.failedRequests.length === 0,
  allGenealogyViewsAtOrBelow1500SvgMarks:
    genealogy.allUnder1500Cap === true &&
    Math.max(genealogy.l0Marks, genealogy.tribesMarks, genealogy.familyMarks, genealogy.gospelsMarks, genealogy.dualMarks) <= 1500,
  genealogyMarks: {
    l0: genealogy.l0Marks,
    tribes: genealogy.tribesMarks,
    family: genealogy.familyMarks,
    gospels: genealogy.gospelsMarks,
    dualTree: genealogy.dualMarks,
    cap: 1500,
  },
  svgViewTransition: {
    supported: genealogy.vtSvgProbeAtTribes?.supported === true,
    tribesCallCount: genealogy.vtSvgProbeAtTribes?.calls,
    tribesReadyCount: genealogy.vtSvgProbeAtTribes?.readyOk,
    tribesSkippedOrErrors: genealogy.vtSvgProbeAtTribes?.skippedOrErr,
    jacobAnchor: namedAnchors.get('israel--gen-25-26') || null,
    judahAnchor: namedAnchors.get('judah--gen-29-35') || null,
    reducedMotionBypassed: genealogy.vtReducedMotionBypassed === true,
    finalCallCount: genealogy.vtProbeFinal?.calls,
    finalReadyCount: genealogy.vtProbeFinal?.readyOk,
    finalSkippedOrErrors: genealogy.vtProbeFinal?.skippedOrErr,
  },
  cartography: {
    renderedSaLabels: cartography.saCount,
    renderedGreedyLabels: cartography.greedyCount,
    saScreenLabelOverlaps: cartography.renderedScreenLabelOverlapsAtSa,
    pihahirothPointPins: cartography.pihahirothPointCount,
    uncertaintyCorridors: cartography.corridorCount,
    corridorDossierOpened: cartography.dossierOpenedOnCorridorClick,
    paperFxToggleHidesFilter: cartography.paperFxToggleHidesFilter,
    shvatimTerritoryRegions: cartography.shvatimRegionCount,
    shvatimCrossLinkPresent: cartography.shvatimCrossLinkPresent === true,
  },
  mobileScreenshotsCaptured: ['04-genealogy-dualtree-mobile.png', '07-carto-mobile.png'].every((name) =>
    manifest.screenshots.some((entry) => entry.path.endsWith(name))),
  shvatimScreenshotCaptured: manifest.screenshots.some((entry) => entry.path.endsWith('08-carto-shvatim-desktop.png')),
  mobileSpecificAssertionsPerformed: false,
};
assert.deepEqual(actualAssertions, manifest.verification.independentAssertions, 'strict assertions vs saved verifier report');

assert.equal(manifest.screenshots.length, 9, 'smoke plus eight latest-head page screenshots');
for (const entry of manifest.screenshots) {
  const imagePath = path.resolve(EVIDENCE_DIR, entry.path);
  const bytes = fs.readFileSync(imagePath);
  assert.equal(sha256(bytes), entry.sha256, `SHA-256 for ${entry.path}`);
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `PNG signature for ${entry.path}`);
  assert.equal(bytes.readUInt32BE(16), entry.width, `width for ${entry.path}`);
  assert.equal(bytes.readUInt32BE(20), entry.height, `height for ${entry.path}`);
}
assert.equal(manifest.environment.smokeTest.screenshot, 'pr742-chromium/smoke.png');
assert.equal(
  manifest.environment.smokeTest.screenshotSha256,
  manifest.screenshots.find((entry) => entry.path === manifest.environment.smokeTest.screenshot)?.sha256,
  'smoke screenshot manifest link',
);

console.log('PASS: saved PR #742 Chromium report, independent assertions, and 9 screenshot hashes/dimensions verified.');
console.log(`PR #742 head ${manifest.source.headSha}; Chromium ${report.browserVersion}; SA labels ${cartography.saCount} vs greedy ${cartography.greedyCount}; Shvatim regions ${cartography.shvatimRegionCount}, cross-link ${cartography.shvatimCrossLinkPresent}; mobile-specific assertions: NOT PERFORMED.`);
