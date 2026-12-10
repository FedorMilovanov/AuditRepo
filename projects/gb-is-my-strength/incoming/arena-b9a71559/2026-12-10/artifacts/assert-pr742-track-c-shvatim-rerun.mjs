#!/usr/bin/env node
/**
 * Validate the saved PR #742 Track C / Shvatim peer-rerun evidence.
 * This checks JSON evidence only; it does not access Product or run the audit.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EVIDENCE_DIR = path.resolve(HERE, '../evidence');
const manifest = JSON.parse(fs.readFileSync(path.join(EVIDENCE_DIR, 'pr742-track-c-shvatim-rerun.json'), 'utf8'));
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');

assert.equal(manifest.source.pullRequest, 742);
assert.equal(manifest.source.state, 'OPEN');
assert.equal(manifest.source.headSha, '70cc80e464c41ecf95ce7672936bba0f412ef1ee');
assert.equal(manifest.source.productAnchorSha, '850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5');
assert.equal(manifest.source.productCheckoutReadOnly, true);
assert.equal(manifest.source.pr742ModifiedByThisRun, false);
assert.equal(manifest.source.currentHeadChecks.preflight.result, 'PASS');
assert.equal(manifest.source.currentHeadChecks.validate.result, 'PASS');
assert.equal(manifest.comparisonToSubmitted.trackCStableFieldsMatch, true);
assert.equal(manifest.comparisonToSubmitted.shvatimRouteFieldsMatch, true);
assert.equal(manifest.comparisonToSubmitted.compileMs.timingIsReproducibilityClaim, false);

const outputPath = path.join(EVIDENCE_DIR, manifest.rerunOutputPath);
const outputBytes = fs.readFileSync(outputPath);
assert.equal(sha256(outputBytes), manifest.rerunOutputSha256, 'raw Track C / Shvatim output SHA-256');
const output = JSON.parse(outputBytes.toString('utf8'));
const track = output.trackC;
const shvatim = output.shvatimRouteAudit;

assert.equal(track.schemaVersion, 1);
assert.equal(track.engineVersion, '1.2.0');
assert.equal(track.nodeCount, 61);
assert.equal(track.edgeCount, 85);
assert.equal(track.groupCount, 8);
assert.equal(track.articlePanelCount, 24);
assert.equal(track.orphanCount, 0);
assert.equal(track.errorCount, 0);
assert.equal(track.mapOfEdges, 0);
assert.equal(track.totalKartyRoutesInRepo, 11);
assert.equal(track.unwiredKartySlugsCount, 10);
assert.deepEqual(track.kartyNodes, [
  { id: 'karty', url: '/karty/', group: 'landing' },
  { id: 'karty-avraam', url: '/karty/avraam/', group: 'karty' },
]);
assert.equal(track.compileMs, manifest.comparisonToSubmitted.compileMs.rerun);
assert.equal(manifest.rerunSummary.trackC.compileMsObserved, track.compileMs);

assert.equal(shvatim.byteSize, 66843);
assert.equal(shvatim.publicationStatus, 'temporary-placeholder');
assert.equal(shvatim.regionCount, 13);
assert.equal(shvatim.placeCount, 18);
assert.equal(shvatim.stageCount, 3);
assert.deepEqual(shvatim.manassehSplitIds, ['manasseh_w', 'manasseh_e']);
assert.equal(shvatim.naphtaliRegionLabel, 'Наффтали');
assert.equal(shvatim.naphtaliPlaceName, 'Неффалим');

console.log('PASS: saved current-head PR #742 Track C and Shvatim rerun evidence verified.');
console.log(`Compiler: ${track.nodeCount} nodes / ${track.edgeCount} edges, ${track.mapOfEdges} map-of edges, ${track.unwiredKartySlugsCount}/${track.totalKartyRoutesInRepo} routes unlinked; Shvatim ${shvatim.regionCount} regions, publication status ${shvatim.publicationStatus}.`);
console.log(`Compile sample ${track.compileMs} ms is not a repeatability or performance claim.`);
