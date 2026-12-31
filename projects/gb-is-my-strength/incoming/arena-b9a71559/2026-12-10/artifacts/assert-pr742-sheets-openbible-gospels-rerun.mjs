#!/usr/bin/env node
/**
 * Verify saved PR #742 sheet/OpenBible/Gospels source-audit evidence.
 * This checks saved JSON only; it does not access Product or rerun the audit.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EVIDENCE_DIR = path.resolve(HERE, '../evidence');
const manifest = JSON.parse(fs.readFileSync(path.join(EVIDENCE_DIR, 'pr742-sheets-openbible-gospels-rerun.json'), 'utf8'));
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(EVIDENCE_DIR, name), 'utf8'));

assert.equal(manifest.source.pullRequest, 742);
assert.equal(manifest.source.state, 'OPEN');
assert.equal(manifest.source.headSha, '70cc80e464c41ecf95ce7672936bba0f412ef1ee');
assert.equal(manifest.source.productAnchorSha, '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5');
assert.equal(manifest.source.productCheckoutReadOnly, true);
assert.equal(manifest.source.productCheckoutCleanAtEnd, true);
assert.equal(manifest.source.pr742ModifiedByThisRun, false);
assert.equal(manifest.source.currentHeadChecks.preflight.result, 'PASS');
assert.equal(manifest.source.currentHeadChecks.validate.result, 'PASS');
assert.equal(manifest.comparisonToSubmitted.stableFieldsMatch, true);
assert.equal(manifest.comparisonToSubmitted.onlyMeasuredAtChanged, true);

const submittedBytes = fs.readFileSync(path.join(EVIDENCE_DIR, manifest.submittedOutputPath));
const rerunBytes = fs.readFileSync(path.join(EVIDENCE_DIR, manifest.rerunOutputPath));
assert.equal(sha256(submittedBytes), manifest.submittedOutputSha256, 'submitted audit SHA-256');
assert.equal(sha256(rerunBytes), manifest.rerunOutputSha256, 'rerun audit SHA-256');
const submitted = JSON.parse(submittedBytes.toString('utf8'));
const rerun = JSON.parse(rerunBytes.toString('utf8'));
assert.equal(submitted.measuredAt, manifest.comparisonToSubmitted.submittedMeasuredAt);
assert.equal(rerun.measuredAt, manifest.comparisonToSubmitted.rerunMeasuredAt);
delete submitted.measuredAt;
delete rerun.measuredAt;
assert.deepEqual(rerun, submitted, 'all non-timestamp audit fields match the current PR submission');

const sheets = rerun.sheetsAudit;
assert.equal(sheets.sheetCount, 11);
assert.equal(sheets.totalHtmlBytes, 1598016);
assert.equal(sheets.totalSvgBytes, 752658);
assert.equal(sheets.sheetsWithFilters, 11);
assert.equal(rerun.atlasSupportingData.openbibleOverridesCount, 49);
assert.equal(rerun.atlasSupportingData.openbibleNoMatchCount, 18);
assert.equal(rerun.atlasSupportingData.placesDraftCount, 115);
assert.equal(rerun.gospelsAndAssertions.matthewCount, 42);
assert.equal(rerun.gospelsAndAssertions.lukeCount, 76);
assert.equal(rerun.gospelsAndAssertions.sharedPersonIdsCount, 16);
assert.equal(rerun.gospelsAndAssertions.assertionsTotal, 116);
assert.equal(rerun.gospelsAndAssertions.unmatchedAssertionsCount, 2);
assert.deepEqual(
  rerun.gospelsAndAssertions.unmatchedAssertions.map((item) => item.id),
  ['luke:luke-3-23-2->luke-3-23-3', 'luke:luke-3-35-5->luke-3-36-1'],
);
assert.ok(rerun.gospelsAndAssertions.unmatchedAssertions.every((item) => item.relationCrosswalk?.status === 'no-publishable-relation'));

console.log('PASS: current-head sheet/OpenBible/Gospels audit stable fields match the submitted JSON; measuredAt is the only difference.');
console.log(`11 sheet files; OpenBible ${rerun.atlasSupportingData.openbibleOverridesCount} overrides/${rerun.atlasSupportingData.openbibleNoMatchCount} no-match; Matthew/Luke ${rerun.gospelsAndAssertions.matthewCount}/${rerun.gospelsAndAssertions.lukeCount}; ${rerun.gospelsAndAssertions.unmatchedAssertionsCount}/116 assertions lack a publishable relation crosswalk.`);
