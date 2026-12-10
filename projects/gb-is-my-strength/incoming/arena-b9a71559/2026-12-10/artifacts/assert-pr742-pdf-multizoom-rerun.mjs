#!/usr/bin/env node
/**
 * Validate the committed PR #742 PDF/multi-zoom peer-rerun summary.
 * This checks saved JSON evidence; it does not launch Chromium or parse PDFs.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EVIDENCE_DIR = path.resolve(HERE, '../evidence');
const manifest = JSON.parse(fs.readFileSync(path.join(EVIDENCE_DIR, 'pr742-pdf-multizoom-rerun.json'), 'utf8'));
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');

assert.equal(manifest.source.pullRequest, 742);
assert.equal(manifest.source.state, 'OPEN');
assert.equal(manifest.source.headSha, '70a02c2c9655fef9ee9e6c2a83f9d1dbc92c7e18');
assert.equal(manifest.source.productAnchorSha, '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5');
assert.equal(manifest.source.productCheckoutReadOnly, true);
assert.equal(manifest.source.pr742ModifiedByThisRun, false);
assert.equal(manifest.environment.actualBrowserVersionSmokeAsserted, '153.0.8010.0');
assert.equal(manifest.environment.pypdfVersionForIndependentObjectScan, '7.3.1');

const rerunPath = path.join(EVIDENCE_DIR, manifest.rerunOutputPath);
const rerunBytes = fs.readFileSync(rerunPath);
assert.equal(sha256(rerunBytes), manifest.rerunOutputSha256, 'raw rerun JSON SHA-256');
const rerun = JSON.parse(rerunBytes.toString('utf8'));
const submitted = manifest.submittedOutput;
assert.equal(rerun.browserVersion, '153.0.8010.0');
assert.deepEqual(rerun.mapsArchCheck, submitted.mapsArchCheck, 'static Maps archaeology counts');
assert.deepEqual(rerun.multiZoomPflp, submitted.multiZoomPflp, 'multi-zoom candidate counts');

const submittedPdf = submitted.pdfComparison;
const rerunPdf = rerun.pdfComparison;
for (const mode of ['paperFxOn', 'vectorModeNoFilters']) {
  for (const field of ['imageXObjects', 'smaskCount', 'flateStreams']) {
    assert.equal(rerunPdf[mode][field], submittedPdf[mode][field], `${mode}.${field}`);
  }
}
assert.equal(rerunPdf.paperFxOn.bytes - submittedPdf.paperFxOn.bytes, manifest.comparisonToSubmitted.paperFxOnBytes.deltaBytes);
assert.equal(rerunPdf.vectorModeNoFilters.bytes - submittedPdf.vectorModeNoFilters.bytes, manifest.comparisonToSubmitted.vectorModeNoFiltersBytes.deltaBytes);
assert.equal(manifest.comparisonToSubmitted.paperFxOnBytes.deltaBytes, -25);
assert.equal(manifest.comparisonToSubmitted.vectorModeNoFiltersBytes.deltaBytes, -201);
assert.equal(manifest.comparisonToSubmitted.paperFxOnBytes.submitted, 23467047);
assert.equal(manifest.comparisonToSubmitted.paperFxOnBytes.rerun, 23467022);
assert.equal(manifest.comparisonToSubmitted.vectorModeNoFiltersBytes.submitted, 929655);
assert.equal(manifest.comparisonToSubmitted.vectorModeNoFiltersBytes.rerun, 929454);
assert.equal(Number((submittedPdf.paperFxOn.bytes / submittedPdf.vectorModeNoFilters.bytes).toFixed(2)), submittedPdf.sizeReductionRatio);
assert.equal(Number((rerunPdf.paperFxOn.bytes / rerunPdf.vectorModeNoFilters.bytes).toFixed(2)), rerunPdf.sizeReductionRatio);
assert.equal(manifest.comparisonToSubmitted.pdfByteSizesExactlyMatch, false);
assert.equal(manifest.comparisonToSubmitted.paperFxOnImageXObjects.submitted, 16);
assert.equal(manifest.comparisonToSubmitted.paperFxOnImageXObjects.rerun, 16);
assert.equal(manifest.comparisonToSubmitted.vectorModeImageXObjects.submitted, 0);
assert.equal(manifest.comparisonToSubmitted.vectorModeImageXObjects.rerun, 0);

const parsed = manifest.independentPdfObjectAudit;
assert.equal(parsed.paperFxOn.pages, 1);
assert.equal(parsed.vectorModeNoFilters.pages, 1);
assert.equal(parsed.paperFxOn.globalImageObjects, 16);
assert.equal(parsed.vectorModeNoFilters.globalImageObjects, 0);
assert.equal(parsed.paperFxOn.smaskEntries, 15);
assert.equal(parsed.vectorModeNoFilters.smaskEntries, 8);
assert.equal(parsed.paperFxOn.objectReadErrors, 0);
assert.equal(parsed.vectorModeNoFilters.objectReadErrors, 0);
assert.equal(parsed.pdfBinariesCommitted, false);
assert.equal(manifest.interpretation.multiZoomScope.includes('not a browser interaction test'), true);
assert.equal(manifest.interpretation.maskCaveat.includes('8 /SMask'), true);

console.log('PASS: PR #742 submitted/rerun Maps, multi-zoom, PDF deltas, and pypdf object-scan evidence verified.');
console.log(`Maps/multi-zoom exact; PDF Image XObjects 16→0; PDF byte deltas ${manifest.comparisonToSubmitted.paperFxOnBytes.deltaBytes} / ${manifest.comparisonToSubmitted.vectorModeNoFiltersBytes.deltaBytes}; ratio ${submittedPdf.sizeReductionRatio}× → ${rerunPdf.sizeReductionRatio}×.`);
