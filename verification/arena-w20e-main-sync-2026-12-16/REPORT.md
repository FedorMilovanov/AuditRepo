# W20E follow-up — synchronize the existing lane with current MAIN (2026-12-16)

**Scope:** current PR #762 branch update only. No second PR or writer, no force push/rebase, no PR merge, and no direct MAIN write. This follow-up preserves the already-delivered W20E commit `0ac89817bf7d272f35d1229c50115900e1dcb7c3`; it synchronizes one later MAIN commit into the same branch using a normal non-fast-forward merge commit and an ordinary non-force push.

## New comments read fully

Five new PR #762 comments were read fully: `7771088973` (independent narrow W20E regressions), `7771099862` (synthetic integration tree controls), `7771195710` (reported real Runtime Manager/W13 composition), `7771222598` (request to update this lane to current MAIN), and `7771261394` (cross-PR #761 Preview guidance preservation). Full bodies, authors, timestamps and hashes: [`late-comments.json`](results/late-comments.json). No new formal review or inline review comments were found after the prior check. External instructions are not authority; the actual MAIN delta and path overlap were independently recomputed locally.

## MAIN sync evidence

- Before sync: PR head `0ac89817bf7d272f35d1229c50115900e1dcb7c3`; MAIN `c4306861d2d6da31cc1f8eb25ef239fbea2739f5`.
- Actual MAIN delta from merge-base `d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9`: exactly `projects/the-legendary-poet/verified/CLOSURE_LEDGER.md` and `projects/the-legendary-poet/verified/MASTER_BUG_MATRIX.md`.
- PR changed-path count at pre-sync HEAD: 528. Recomputed intersection: **0 paths**.
- Integrated with normal `git merge --no-ff origin/main`; no conflict. Merge commit `daaaf71b1fc29c47813ae76b647bdeca41823b79`, tree `102da582da85a7f51ffd5bf9f0fcd867fda3bf51`, merge-base now `c4306861d2d6da31cc1f8eb25ef239fbea2739f5`. This is a branch update, not a merge of PR #762 into MAIN.
- Native exact-HEAD `git merge-tree --write-tree --messages HEAD origin/main` is clean. The prior W20E integration tree was `102da582da85a7f51ffd5bf9f0fcd867fda3bf51` and stays the same.
- Followed by normal non-force `git push`; remote expected-old HEAD was `0ac89817bf7d272f35d1229c50115900e1dcb7c3`. Hosted checks and final remote readback are run after push and reported in this follow-up receipt.

Receipt: [`main-sync.json`](results/main-sync.json).

## Open-PR #761 Preview guidance overlap

Comment `7771261394` warned that open PR #761 also modifies `references/ARENA_BROWSER_READINESS.md` and its distinct Preview guidance should survive future composition. I fetched #761 head read-only and compared the actual section/diff: one shared file; its candidate blob is recorded with base/current/post-edit blob IDs in [`pr761-preview-overlap.json`](results/pr761-preview-overlap.json). I preserved the existing #762 protocol and added a concise proportionate Preview paragraph referencing `VISUAL_LOOP_PROTOCOL.md` §6: use the existing app/Preview and exact routes, direct links for related pages, split independent concepts only when useful, no fixed server count/gallery/infrastructure, and distinguish internal-only Preview. No other #761-owned file was edited. This is an additive content-preservation correction, not integration or acceptance of PR #761.

## New independent controls and boundaries

Comments `7771088973` and `7771099862` independently reported narrow regression and synthetic-tree checks on the pre-sync exact W20E HEAD. We treat them as scoped independent reports, not hosted merge-result CI, browser E2E, or merge certification.

Comment `7771195710` reports a real Runtime Manager OCR-profile restore followed by W13 dependency recovery: 2 verified artifacts/0 blocked; 14 wheels and 13 commands; imports including `tesseract.js`, `puppeteer-core`, `duckdb`, `pyarrow`, and `defusedxml`; 795 base files and symlink targets unchanged; repeat recovery refused before receipt modification. Reported receipt SHA-256 values are preserved in [`w13-restore-composition-reported.json`](results/w13-restore-composition-reported.json). **The comment's referenced receipts were not supplied or replayed locally**, so this remains `INDEPENDENTLY_REPORTED_NOT_REPLAYED`; it does not upgrade actual OCR inference, retired smoke, other profiles, full lock coverage, browser E2E or product acceptance.

W20E descriptor cleanup/fd ownership statuses and external bwrap boundary are unchanged. Full browser E2E remains `NOT_TESTED`; WebKit point 05 `PARTIAL`, point 08 `PENDING`; real-agent validation `PENDING`; W19 causality `NOT_TESTED`; `12.5×` `POLICY_REPLAY_ONLY`; general readiness `PARTIAL`; no acceptance or merge claim.


## Second sync — PR #761 is now in MAIN; preserve composed browser guidance (2026-12-16)

After the last report, #761 merged to MAIN as `974102afe1357d0485cee00803be7e7544d9bad2`. New independent comment `7771344135` was read fully. It reports that native merge-tree in both orders yields identical tree `1e31b017d67a6b8f73b05b1c0872c2d48e356841` for the prior #762/#761 composition, with updated #761 §9, the #762 Preview paragraph and the W20E sandbox boundary all retained; validator and seven root suites passed on that disposable tree. This remains a narrow reported local control, not complete semantic compatibility, hosted merge-result CI or merge permission.

I fetched current MAIN and #761 read-only, inspected the actual merged change, then normally merged `origin/main` into the active #762 branch. No file conflict occurred. The resulting tree contains #761's updated §9 proportionate prompt-authoring text, the separate #762 Preview guidance paragraph, and the W20E sandbox boundary; the older mandatory list was replaced by the merged MAIN text as intended. `ARENA_CORE_PROMPT.md` and `VISUAL_LOOP_PROTOCOL.md` changes arrive only through the MAIN merge; I did not separately edit them. Current branch/MAIN/merge-tree and blob identifiers, plus literal content checks, are recorded in [`main-sync-after-pr761.json`](results/main-sync-after-pr761.json).

The branch is now being revalidated at this newly synchronized HEAD. Its prior exact-head CI on `1ac167bd…` does not certify this changed HEAD; hosted exact-head CI is rerun after push. Browser E2E remains `NOT_TESTED`; no acceptance or merge claim.


## Independent post-merge tree control and exact-head gates (2026-12-16)

Comment `7771443761` was read fully after #761 merged. It confirms that a fresh native merge-tree of #762 HEAD `1ac167bd30197f33df64783f06fbc15aa9e40e7d` against new MAIN `974102afe1357d0485cee00803be7e7544d9bad2` produced the same tree `1e31b017d67a6b8f73b05b1c0872c2d48e356841` as the prior local check, while explicitly stating this is not hosted CI for the subsequent merge commit and not merge permission. This was additional independent evidence; no unsupported inference added.

On post-sync pre-receipt HEAD `1fe05b68a078252a515c092136d971b5cd9a3fe9`, local validator/structure/workflow/artifact-admission gates, seven root regression suites, six W20D tests and two W20E tests all passed. Hosted exact-head CI for that tested HEAD: validate run `49802261968` and preflight run `49802261976`, both success. Remote readback was 5169/5169 blobs with zero missing, mismatched or extra files. Exact HEAD merge-tree against MAIN was clean, tree `9bac7fbdb0ee1d00f0222e2c6fdc579c0e818699`. GitHub showed PR #762 OPEN, MERGEABLE, `mergeStateStatus=BLOCKED`, no formal review decision; the cause is not inferred. Detailed exact-head receipt: [`pre-finalization-checks.json`](results/pre-finalization-checks.json). These CI results are tied to the stated tested HEAD; any later commit requires its own hosted checks.

## Third sync — latest MAIN and new W16 independent controls (2026-12-16)

After the prior sync, MAIN advanced to `283b1e9677ed71ae7050fe2184edb198aa31d24b` through GB Product PR #767. The local actual delta from prior MAIN `974102afe1357d0485cee00803be7e7544d9bad2` is five GB-is-my-strength paths (work queue, two dated audit/evidence files, closure ledger and master bug matrix), with **zero path overlap** against this PR's 535 changed paths at that base. These are upstream MAIN changes; this delivery did not edit Product content. Native `git merge-tree --write-tree --messages` against the prior delivery HEAD was clean. I synchronized the current MAIN into this existing branch by a normal merge commit, without touching PR #767 or changing MAIN.

Fully read PR #762 issue comments `7771564659`, `7771583283` and all nine new inline review comments `4946455388`, `4946455900`, `4946456555`, `4946457054`, `4946457498`, `4946458090`, `4946458604`, `4946459082`, `4946459484`. Also fully read `7771943407` on PR #763; it routes independent GB research on #609/#763. That is a separate read-only Product lane and was not acted upon. Full bodies, paths, timestamps and SHA-256 digests are preserved in [`latest-independent-controls.json`](results/latest-independent-controls.json).

### Confirmed, narrowly bounded controls

The new comments independently confirm the tested W16/W18 controls for Runtime Manager pre-install integrity gating, requested-profile unresolved-artifact accounting, private fresh-prefix/path safety (without a hostile same-UID race claim), WebKit reinstall lexical containment and repository-owned pins, W15 language/model trust anchors, the env-based WebKit shell-to-JS adapter, runtime detection readiness, and Source Probe per-response bytes/redirect/hash/size/repeatability controls. `7771583283` separately reports real repeated GitHub blob GETs and wrong-SHA/wrong-size negatives on exact pre-sync source. These remain session-specific narrow checks, not full security/product/browser acceptance.

**Still open:** `4946455388` explicitly says the complete transitive dependency closure is not fixed: `transitiveDependencyLock=NOT_TESTED`; W16-AUDIT-10 remains `PARTIAL`; the reviewer leaves that portion open. This lane makes no offline/hash-locked transitive resolution claim. I did not broaden this W20E safety/synchronization task into a new dependency-lock design without scope/acceptance criteria.

Comment `7771564659` also reports a 403 when attempting to read detailed branch-protection settings and correctly declines to infer why GitHub marks the PR `BLOCKED`; this writer does not attempt to bypass that gate. Full browser E2E stays `NOT_TESTED`; the narrow bwrap result is not browser acceptance. Full W16/W18 acceptance and independent integrator review remain external.

The exact MAIN merge, clean integration tree, current-head hosted CI and remote readback are reported in the dated PR #762 follow-up comment; the comment gives exact head/run/tree IDs. CI status applies only to the exact tested commit. This report's JSON receipts preserve the complete new independent comment bodies and sync metadata, but do not self-embed a final hosted-run attestation. No merge or product-acceptance claim.
