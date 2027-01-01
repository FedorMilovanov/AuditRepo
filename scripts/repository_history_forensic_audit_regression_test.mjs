#!/usr/bin/env node
import assert from 'node:assert/strict';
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
  reviewedDisposition,
  reconcileBranch,
  strictSummaryProblems,
} from './repository_history_forensic_audit.mjs';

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
