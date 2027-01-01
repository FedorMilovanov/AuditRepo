#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';

import {
  STRICT_ZERO_SUMMARY_KEYS,
  closedPrReviewPriority,
  associatedPrSnapshot,
  requiresBranchReview,
  pathsAtCommit,
  historyOptions,
  verifyRetentions,
  reviewedDisposition,
  reconcileBranch,
  strictSummaryProblems,
} from './repository_history_forensic_audit.mjs';

const workflow = historyOptions(['--strict']);
assert.equal(workflow.strict, true);
assert.equal(path.basename(workflow.reports), 'reports');
assert.equal(historyOptions([]).strict, false);
assert.deepEqual(historyOptions(['--reports-dir', '../local history', '--strict']),
  { strict: true, reports: path.resolve('../local history') });
assert.throws(() => historyOptions(['--reports-dir']));
assert.throws(() => historyOptions(['--reports-dir=']), /Empty/);
assert.throws(() => historyOptions(['--reports-dir', '--strict']));

const zeroSummary = Object.fromEntries(STRICT_ZERO_SUMMARY_KEYS.map((key) => [key, 0]));
assert.deepEqual(strictSummaryProblems(zeroSummary), []);

for (const key of STRICT_ZERO_SUMMARY_KEYS) {
  const nonzero = { ...zeroSummary, [key]: 1 };
  const failures = strictSummaryProblems(nonzero);
  assert.equal(failures.length, 1, `${key}=1 must create exactly one strict failure`);
  assert.match(failures[0], new RegExp(`${key}=0; observed 1`));
}

for (const invalid of [undefined, -1, 0.5, '0']) {
  const malformed = { ...zeroSummary, inaccessibleClosedHeads: invalid };
  const failures = strictSummaryProblems(malformed);
  assert.equal(failures.length, 1, `invalid summary value ${String(invalid)} must fail`);
  assert.match(failures[0], /must be a non-negative integer/);
}

assert.equal(closedPrReviewPriority({
  headAccessible: true,
  disposition: null,
  category: 'superseded',
  missingCount: 2,
  referenceCount: 1,
}), 14, 'heuristic superseded classification must still require durable review');
assert.equal(closedPrReviewPriority({
  headAccessible: true,
  disposition: { category: 'superseded' },
  category: 'superseded',
  missingCount: 2,
  referenceCount: 1,
}), 0, 'reviewed ledger disposition closes the manual-review queue');

const preservedSha = '1'.repeat(40);
const archiveRef = 'origin/archive/forensic-example-2026-08-13';
const archivedRefsBySha = new Map([[preservedSha, [archiveRef]]]);
const orphan = {
  name: 'origin/arena/example',
  sha: preservedSha,
  subject: 'evidence branch',
  mergedIntoMain: false,
  associatedPrs: [],
};

assert.deepEqual(reconcileBranch(orphan, archivedRefsBySha), {
  reconciliation: 'archived-source-ref',
  archiveRefs: [archiveRef],
});
assert.deepEqual(reconcileBranch({ ...orphan, name: archiveRef }, archivedRefsBySha), {
  reconciliation: 'archived-recovery-branch',
  archiveRefs: [],
});
assert.deepEqual(reconcileBranch(orphan, new Map()), {
  reconciliation: 'orphan-branch',
  archiveRefs: [],
});
assert.deepEqual(reconcileBranch({ ...orphan, sha: '2'.repeat(40) }, archivedRefsBySha), {
  reconciliation: 'orphan-branch',
  archiveRefs: [],
});


const tip = '2'.repeat(40);
const ref = 'arena/example';
const previous = { number: 746, state: 'closed', head: { ref, sha: preservedSha } };
const reviewed = new Map([[746, { ledgerDisposition: {}, category: 'diagnostic' }]]);
const merged = { ...previous, number: 693, merged_at: '2026-12-09T11:51:27Z' };
const active = { number: 961, state: 'open', head: { ref, sha: tip } };
function classify(prs, overrides = {}, archives = new Map()) {
  const branch = { ...orphan, sha: tip, subject: 'verification follow-up', ...overrides,
    associatedPrs: prs.map((pr) => associatedPrSnapshot(pr, reviewed)) };
  return reconcileBranch(branch, archives);
}

// Both the reviewed #746 case and the merged #693 case acquired new work.
for (const stale of [previous, merged, { ...previous, head: { ref } }]) {
  const result = classify([stale]);
  assert.equal(result.reconciliation, 'pr-head-mismatch');
  assert.equal(requiresBranchReview(result), true);
  assert.equal(classify([stale, active]).reconciliation, 'open-pr-head');
  assert.equal(classify([stale], { mergedIntoMain: true }).reconciliation, 'git-ancestor-of-main');
  assert.equal(classify([stale], {}, new Map([[tip, [archiveRef]]])).reconciliation, 'archived-source-ref');
}
assert.equal(classify([previous], { sha: preservedSha }).reconciliation, 'closed-diagnostic-pr-head');
assert.equal(classify([merged], { sha: preservedSha }).reconciliation, 'merged-pr-head-squash-or-rebase');
assert.equal(classify([active], { sha: preservedSha }).reconciliation, 'pr-head-mismatch');
assert.equal(classify([active, { ...merged, head: active.head }]).reconciliation, 'open-pr-head');
assert.equal(classify([active], { name: 'origin/arena/twin', subject: '' }).reconciliation, 'orphan-branch');
assert.equal(requiresBranchReview(classify([active])), false);
assert.equal(requiresBranchReview(classify([])), true, 'verification in subject cannot clear an orphan');



// A retained source is still unmerged. It has a live obligation with a
// reviewed tip and delta. The next commit must receive a fresh review.
const retained = { ref, head: tip, reason: 'post-closure correction', tipPaths: 4 };
const drift = { ...orphan, sha: tip, ...classify([previous]) };
const checked = { ...drift };
assert.deepEqual(verifyRetentions([checked], [retained], () => 4), []);
assert.equal(checked.reconciliation, 'reviewed-retained-ref');
assert.equal(checked.observedReconciliation, 'pr-head-mismatch');
assert.equal(checked.mergedIntoMain, false);
for (const [sources, records, files] of [
  [[], [retained], 4],
  [[{ ...drift, sha: preservedSha }], [retained], 4],
  [[{ ...drift, name: 'origin/arena/twin' }], [retained], 4],
  [[{ ...drift }], [retained], 5],
  [[{ ...drift }], [retained, retained], 4],
]) assert.equal(verifyRetentions(sources, records, () => files).length, 1);
assert.throws(() => verifyRetentions([], [{ ...retained, reason: '' }]), /Incomplete/);
const race = { ...drift, associatedPrs: [associatedPrSnapshot({ ...active, head: { ref, sha: preservedSha } }, new Map())] };
verifyRetentions([race], [retained], () => 4);
assert.ok(requiresBranchReview(race));
const undecided = { ...drift, reconciliation: 'closed-unclassified-pr-head' };
verifyRetentions([undecided], [retained], () => 4);
assert.ok(requiresBranchReview(undecided));
const snapshot = 'preserve/dirty-example';
const pin = { head: tip, reason: 'independent snapshot', tipPaths: 1,
  snapshotRefSha256: createHash('sha256').update(snapshot).digest('hex') };
const saved = { ...drift, name: `origin/${snapshot}`, reconciliation: 'orphan-branch' };
assert.deepEqual(verifyRetentions([saved], [pin], () => 1), []);
assert.equal(saved.reconciliation, 'reviewed-retained-ref');
assert.equal(verifyRetentions([saved], [{ ...pin, snapshotRefSha256: '0'.repeat(64) }], () => 1).length, 1);

const pinned = { category: 'diagnostic', reviewedHead: preservedSha };
assert.equal(reviewedDisposition(pinned, preservedSha), pinned);
assert.equal(reviewedDisposition(pinned, tip), null);
assert.equal(reviewedDisposition(pinned, null), null);
assert.equal(reviewedDisposition({ reviewedHead: null }, null), null);
assert.equal(reviewedDisposition(undefined, tip), null);
assert.equal(reviewedDisposition({ category: 'diagnostic' }, tip).category, 'diagnostic');

const scratch = fs.mkdtempSync(path.join(tmpdir(), 'audit-history-'));
try {
  const env = { ...process.env };
  for (const key of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR']) delete env[key];
  const run = (...args) => execFileSync('git', args, { cwd: scratch, encoding: 'utf8', env }).trim();
  run('init', '-q');
  const tracked = 'досье карты.md';
  fs.writeFileSync(path.join(scratch, tracked), 'committed');
  run('add', '-f', '--', tracked);
  const tree = run('write-tree');
  fs.unlinkSync(path.join(scratch, tracked));
  fs.writeFileSync(path.join(scratch, 'worktree-only.md'), 'not in the tree');
  assert.deepEqual(pathsAtCommit(tree, scratch), new Set([tracked]));
  assert.throws(() => pathsAtCommit('0'.repeat(40), scratch), /ls-tree/);
} finally {
  fs.rmSync(scratch, { recursive: true, force: true });
}

console.log('AUDITREPO HISTORY FORENSIC REGRESSION: PASS');
