# Fresh AuditRepo branch and Product revalidation

## Time, scope, and role

- **Session date:** `2026-12-01` UTC (per the active workspace context). GitHub payloads returned source timestamps through `2026-12-29`; those are preserved literally as external metadata and are not used to infer the session date or local QA execution time.
- The `2026-12-01` component in this evidence-package path is also a historical cutoff/path label; it does not establish when any browser or QA run executed.
- **Assigned AuditRepo branch:** `arena/644d5a58-auditrepo` (`active`).
- Scope: reconcile the assigned branch against its fetched remote, refresh AuditRepo `main`, Product PR #2583 / current `main`, and the separate current MAX SOLO PR #2622, verify W57 manifest assets, and run bounded regression/integrity gates.
- This is author-side documentation and evidence reconciliation, **not independent W21 acceptance, Product owner acceptance, release approval, or a browser rerun for merged PR #2583 on current Product `main`**.
- API refs and check counts below are the latest direct reads in this wave. Source event timestamps remain source-provided values; no local QA execution timestamp is inferred.

## Executive outcome

1. **Both assigned-branch-only commits were inspected path-by-path and integrated.** The pre-sync local `HEAD` was `c733a5c11bfea4b6f432b3127366f0792fbbf08a`; the fetched assigned remote was `d4609a1ba2ac7851088444e151c59a1864f75b1b`, two commits ahead. The two commits are `54316f0407d99b88148badc8788d6d1da81827e4` and `d4609a1ba2ac7851088444e151c59a1864f75b1b`. A standard rebase placed local reconciliation commit `bb0824e699d8694620426f66e364c173731b9015` directly on that remote tip; both remote commits remain ancestors. Thirteen content/add-add conflicts were resolved, then the resolved code and evidence gates were rerun.
2. **The pre-sync worktree snapshot was audited as content, not just path names.** Before synchronization it had 80 status paths (16 modified tracked, 64 untracked, 0 staged). Against the assigned remote tree, 58 of the 73 remotely changed paths were byte-identical, 13 differed, and two committed screenshot paths were absent. Seven local-only files were not in the remote tree. The resulting resolved commit is reviewed separately below; the pre-sync `HEAD`-to-`origin/main` path-only check was not treated as content reconciliation or proof of integration.
3. **The two PNGs were investigated and deliberately kept out of the exact-inventory package.** The standard rebase materialized both remote blobs; byte-for-byte comparison confirmed they match the canonical WebKit evidence files. The reconciliation commit removes only those duplicate package paths, while the remote-tip ancestor retains the original blobs and the canonical files remain unchanged. The package README and 50-entry manifest continue to agree.
4. **AuditRepo `main` is now `de906052dbdd45d4890d6b101a14442d56632712` via PR #885.** Against pre-push tip `d4609a1…`, main is 542 commits ahead and the assigned tip is 2 ahead; against first published head `e8bf0ed…`, main is 542 ahead and the branch 7 ahead (`diverged`). PR #885 adds only read-only CSS-v4 parser evidence; PR #883's both-engine/MAX-boundary report also remains on main. Neither changes Product sources. Main's `preflight` and `validate` check runs succeeded, while combined status is `pending` with 0 contexts. No PR exists for this assigned branch. Main remains separate; no main merge was performed.
5. **Product PR #2583 is closed/merged, but current-main acceptance is not established.** Its merge is `5291caf9b76a8ff94021127a8ea02ed3c3e5388e`; current Product `main=077097203acb57556fc18fbc50c70e0763cafb4c` is 285 commits beyond that merge. The current W57 manifest's 12 source assets were fetched and all 12 SHA-256/byte-length pins match. The latest Product-main check snapshot is 61 completed runs (24 success, 36 skipped, 1 failure, 0 queued/in progress); the failed run is `Promote exact readiness candidate`. Combined status remains `pending` with 0 contexts. No Product-main browser rerun for #2583 or owner visual sign-off was established.
6. **MAX SOLO's separate Product PR #2622 has a newer, stronger but still nonterminal head snapshot.** PR #2622 remains open/draft, with head `9377cbd9afe1412288bc29c718e75bfa10a47fe1` based on Product `main=0770972…`; it is marked mergeable but `mergeable_state=unstable`. Its latest check snapshot has 46 runs: 42 success, 3 skipped, 1 in progress, 0 failures; combined status `pending` with 0 contexts. The earlier `a4-paper`, full-site menu and public-surface matrix checks are now successful on this new head, but the cross-browser Reader-controls/real-assets contract is still running. No review or affirmative owner visual sign-off is present. This PR-head evidence is distinct from #2583/current-main acceptance.
7. **Local regression and integrity gates are rerun after these final documentation edits.** Their results are recorded in the verification table below; passing local checks do not close W21 acceptance or W16-IA-001 and do not qualify a fresh WebKit install.

## Ref and PR state

| Source | Ref / state | Reconciliation result |
|---|---|---|
| Local AuditRepo | Pre-sync `HEAD=c733a5c11bfea4b6f432b3127366f0792fbbf08a`; code reconciliation commit `bb0824e…`; first published head `e8bf0edb57a25b5d3b9acc35c912e07a8393bb12` | `bb0824e…` is based directly on `d4609a1…`; the first push of five local commits was verified by fetch. This report is a documentation-only follow-up on the same active branch. |
| Assigned remote | Pre-push base `d4609a1ba2ac7851088444e151c59a1864f75b1b`; first published ref `e8bf0edb57a25b5d3b9acc35c912e07a8393bb12` | The two remote commits `54316f0…` / `d4609a1…` and all five new commits are in the published history. The assigned branch PR query returned none. |
| AuditRepo `origin/main` | `de906052dbdd45d4890d6b101a14442d56632712` | Merge of PR #885 (first parent `6a882b8…`); compare against first published head `e8bf0ed…` reports main +542 / branch +7. `preflight` and `validate` succeeded; combined status is `pending` with 0 contexts. |
| AuditRepo PR #876 | Merged as `39cddf00e2ba043cf4a7abcb4eb67719afdc7403` | MAX wave-35 work is on main; this does not represent the assigned branch PR. |
| AuditRepo PR #877 | Merged as `f11faa909b39e0a9bf6902f9fcb71cb36884acae` | Independent read-only WebKit/browser audit; it preserves the stated acceptance limitations. |
| AuditRepo PR #744 | Merged as `d33705a03caf7fcea1f829a7903e2b8fd03e2da9` on Dec 29 | AuditRepo evidence identity safeguards; no Product code or browser evidence. It did not touch the 80 pre-sync worktree paths compared in this snapshot. |
| AuditRepo PR #881 | Merged as `3eba67767afb1d76416dd2fd9bebc0b65a7232d3` on Dec 29 | Repository-structure validator now rejects symlinked required paths and adds regressions; merged after #744. |
| AuditRepo PR #878 | Merged as `619c2fef82bb3a091fad24acf403ebbed208680c` | Earlier read-only snapshot of Product PR #2622 at head `f8daa4e…`; two hosted contract failures were reported there, with attribution not established. |
| AuditRepo PR #883 | Merged as `13da592e8ec17838eef0bc4c0beb00f7721c1fd6` | Adds a read-only both-engine harness report and MAX #2622 boundary snapshot on the older Product main `4c46b169…`; the newer direct API reads below supersede its PR/main state. |
| AuditRepo PR #885 | Merged as `de906052dbdd45d4890d6b101a14442d56632712` | Adds a read-only CSS-v4 parser negative-controls review under `incoming/arena-737f99e6`; no Product source changes. |
| Product PR #2583 | `closed`, `merged=true`, merge/head `5291caf9b76a8ff94021127a8ea02ed3c3e5388e` | Merge timestamp reported as `2026-12-25T01:01:02Z`; current-main browser/owner acceptance remains unestablished. |
| Product PR #2622 | `open`, `draft=true`, head `9377cbd9afe1412288bc29c718e75bfa10a47fe1`, base Product `main` `077097203acb57556fc18fbc50c70e0763cafb4c` | 6 commits ahead / 0 behind; mergeable flag true but `mergeable_state=unstable`. Check snapshot: 42 success, 3 skipped, 1 in progress, 0 failures; reviews/comments are empty. |
| Product `main` | `077097203acb57556fc18fbc50c70e0763cafb4c` | 285 commits beyond the #2583 merge; 61 check runs (24 success, 36 skipped, 1 failure), combined status pending / 0 contexts. Current W57 pins match 12/12. |

The local repository is shallow, and the old merge-base needed for a three-dot comparison to current `main` is unavailable. GitHub compare data and explicit two-tree/path checks were used; no destructive reconciliation was based on an invented merge-base.

## Exact two-commit remote diff and local-path reconciliation

### Commit `54316f0407d99b88148badc8788d6d1da81827e4`

- Subject: `audit: preserve exact-head browser gate evidence`.
- Adds the historical Product #2583 exact-head evidence package and updates the incoming checkpoint report. The package distinguishes the original `8c68656…` hosted/local evidence, its limitations, and the later saved `4a28a196…` API snapshot.
- Diff: **54 files**, +88,195 / −4. It includes the two WebKit PNGs detailed below. The local package version contains later provenance caveats and an exact inventory verifier; the local README explicitly says the PNGs are not duplicated in this package.

### Commit `d4609a1ba2ac7851088444e151c59a1864f75b1b`

- Subject: `Harden runtime browser checks and WebKit source gate`.
- Adds Runtime Manager process-group timeout cleanup, private exclusive receipt handling, controlled child/download environments and download classifications; expands the browser harness and regression tests; adds a Playwright API-source gate and WebKit installer checks; updates W21 docs/replay/manifest.
- The Playwright 1.65.2 package-source policy is explicitly **BLOCKED** until an independently reviewed immutable GitHub Contents API commit and per-package tree hashes exist. The drivers stop before source fetch/target creation. **Do not use `registry.npmjs.org` as a fallback.**
- Diff: **19 files**, +3,566 / −386. The local Runtime Manager carries further self-audit environment hardening with focused tests. The local browser matrix additionally requires exact unique engine identity coverage before any matrix PASS; its regression test rejects a mismatched, missing, or duplicate engine name.
- The saved W21 browser replay remains a writer-session receipt for an earlier source hash. The current source was not rerun in a browser after the later self-audit changes.

At the pre-sync snapshot, `c733a5c…` → assigned-remote diff was **73 paths**, +91,761 / −390. Comparison of the pre-sync worktree against that remote tree by Git blob hash found:

- 58 remote-changed paths byte-identical to local working files;
- 13 remote-changed paths different in the local working tree (including added local caveats/tests); these were not treated as interchangeable;
- 2 remote-added PNG paths not present in the local competency package;
- 7 local-only paths absent from the remote tree;
- 2 additional locally modified WebKit documentation paths that are not changed by the two-commit remote diff.

At the pre-sync checkpoint, the 80 status-pathnames had **0 committed-tree differences** between the then-local `HEAD` and refreshed `origin/main`; that narrow result was not a worktree-content check and did not establish integration of local changes or the two remote commits into main.

## Screenshot byte disposition

Before branch synchronization, both remote PNGs were hashed directly from the assigned-branch Git blobs. The standard rebase later materialized the tracked paths; after confirming byte identity and the package inventory, I deliberately removed those duplicate paths in the local reconciliation commit. Each remains preserved in the remote-tip ancestor and is byte-identical to its existing canonical WebKit file:

| Remote branch path | Blob SHA-256 | Bytes / dimensions | Existing canonical copy | Copy match |
|---|---|---|---|---|
| `verification/arena-browser-competency-gate-2026-12-01/results/webkit/acceptance.png` | `50e6c68b3fa91c536f6f88b988f077ddce800b0fce888858d09da250cd5c0e65` | 8,501 / 800×600 | `verification/arena-webkit-original-2026-12-13/results/webkit-acceptance.png` | exact bytes |
| `verification/arena-browser-competency-gate-2026-12-01/results/webkit/interaction-viewport.png` | `098d0c25b50443455cfe993a8015e7fb69b702e058dfe23b1364b1c733b0914e` | 20,573 / 900×700 | `verification/arena-webkit-original-2026-12-13/results/interaction-viewport.png` | exact bytes |

The local competency package has an exact **50-evidence-file** checksum inventory (with `SHA256SUMS` and `verify_integrity.py` excluded). Its README states that these two canonical copies are not duplicated into the package. Reintroducing them there without a deliberate package redesign would create unlisted files and fail the exact-inventory gate. Therefore the intended disposition is **keep these two duplicate paths absent**, retain the existing canonical copies unchanged, and preserve the original blob bytes in the fetched commit history. This disposition is explicit and based on the verified copies/inventory, not an automatic restore or data loss.

## Product #2583 and latest Product-main revalidation

- Product PR #2583 remains **closed/merged** at `5291caf9b76a8ff94021127a8ea02ed3c3e5388e` (merge time returned by GitHub: `2026-12-25T01:01:02Z`). The current Product `main=077097203acb57556fc18fbc50c70e0763cafb4c` is **285 commits ahead**, 0 behind.
- The latest paginated Product-main check-runs API returned **61 completed runs: 24 success, 36 skipped, 1 failure, 0 queued, 0 in progress, 0 cancelled**. The failed run is `Promote exact readiness candidate` (run `52450994680`); this check snapshot does not establish the failure's cause. Combined commit status is **pending**, 0 status contexts.
- The current Product W57 manifest lists 12 assets. All 12 asset contents were fetched at this exact Product-main SHA and **12/12 SHA-256 and byte-length pins match**. This is source-identity verification only.
- The older packaged `4a28a196…` snapshot and original `8c68656…` run-1 failure remain historical; they do not prove current Product-main browser acceptance, owner visual acceptance, or release approval.

### Separate current Product PR #2622 — MAX SOLO, not #2583

- The latest PR API read returned #2622 **open and draft**, branch `lane/reader-shared-rail-20261228`, head `9377cbd9afe1412288bc29c718e75bfa10a47fe1`, base Product `main=077097203acb57556fc18fbc50c70e0763cafb4c`. It has 6 commits / 25 changed files, compare **6 ahead / 0 behind**, API `mergeable=true` but `mergeable_state=unstable`.
- The current-head check-runs response contains **46 runs: 42 success, 3 skipped, 1 in progress, 0 failure**; combined status is `pending` with 0 contexts. The remaining in-progress job is `Chromium + Firefox + WebKit Reader controls and real-asset contracts`. The previously reported `a4-paper`, Chromium + WebKit full-site menu contract, and `public-surface-browser-matrix` checks are successful on this newer head.
- The prior AuditRepo PR #878 snapshot on head `f8daa4e…` recorded two hosted failures with unavailable logs and root-cause attribution **not established**. The latest-head successes show those checks are not failing in this new snapshot; they do not retroactively identify why the earlier attempts failed.
- Product PR #2622 has no submitted review or comments in the latest direct reads and remains draft. Its PR-head browser activity is not a Product-main rerun for merged #2583, and neither the API mergeability flag nor these check runs establish owner visual sign-off or acceptance.

## Local hardening and acceptance boundary

- Browser matrix code now binds PASS to the exact selected engine identities with no duplicates or missing engines. Negative tests cover engine-name mismatch, duplicates, missing identity, and the valid exact-coverage case.
- Runtime Manager self-audit changes are bounded by unit tests; the replay JSON remains pinned to its own historical source digest. No local browser launch or Product-main browser rerun was performed in this wave; current PR #2622 hosted check status was read-only API evidence and is reported separately.
- Playwright API-source policy/fresh WebKit reinstall remain **BLOCKED**; no npm-registry fallback was used. Firefox remains **BLOCKED**. WebKit's internal process sandbox remains **NOT_ESTABLISHED**.
- W21 status is writer-session evidence only. Independent W21 acceptance and **W16-IA-001 remain OPEN**. No capability or acceptance status is promoted from this wave.
- No Product source, PR, deployment, or release was written by this reconciliation.

## Regression and integrity results

| Suite / gate | Command | Result |
|---|---|---:|
| Runtime Manager transport/process tests | `python3 scripts/arena-runtime-manager/arena_runtime_manager_test.py` | 13/13 PASS |
| Browser capability harness | `node --test scripts/arena-runtime-manager/browser_capability_test.test.cjs` | 19/19 PASS |
| Dependency closure planner | `python3 scripts/arena-runtime-manager/dependency_lock_test.py` | 24/24 PASS |
| Playwright API-source policy tests | `python3 verification/arena-webkit-original-2026-12-13/playwright_api_source_test.py` | 4/4 PASS (tests fail-closed behavior; policy itself remains BLOCKED) |
| Immutable material assembly | `python3 verification/arena-webkit-original-2026-12-13/fetch_material_test.py` | 2/2 PASS |
| Integrity verifier adversarial tests | `python3 verification/arena-main-reconciliation-2026-12-01/tests/test_verify_integrity.py` | 21/21 PASS |
| **Total regression cases** | Six suites above | **83/83 PASS** |
| Evidence package exact inventory | `python3 verification/arena-browser-competency-gate-2026-12-01/verify_integrity.py` | PASS, 50 evidence files |
| AuditRepo validator | `python3 scripts/validate_audit_repo.py` | PASS |
| W21 replay JSON vs manifest | SHA-256 check | PASS, `fa63102cb7ff1d5ef0c8c2ac1182642eaa7cca4a328f5b003a0ad6a8b16b4005` |
| Product W57 current-main asset entries | manifest vs Git blobs | 12/12 hash and byte lengths PASS |
| Whitespace | `git diff --check` | PASS |

These checks validate local code, evidence bytes, and repository structure; they do not constitute a fresh WebKit installation, independent W21 acceptance, or Product-main browser test.

## Post-sync reconciliation and publication receipt

The local code/evidence reconciliation commit `bb0824e699d8694620426f66e364c173731b9015` was created by an ordinary rebase onto assigned tip `d4609a1ba2ac7851088444e151c59a1864f75b1b`; both remote commits remain ancestors. Thirteen content/add-add conflicts were reviewed, with no skipped commit. Two duplicate PNG paths were removed only after exact byte-identity checks; canonical copies remain unchanged. The first pushed tree at `e8bf0ed…` was 24 paths, +1,722 / −125 from `d4609a1…` (two binary screenshot deletions).

The initial ordinary, non-force push advanced `origin/arena/644d5a58-auditrepo` from `d4609a1…` to `e8bf0edb57a25b5d3b9acc35c912e07a8393bb12`; a post-push fetch verified the refs matched. That initial head had zero check runs, combined status `pending` with 0 contexts, and no PR for the assigned branch. The receipt above is scoped to that first push only; it does not claim publication status for this newer documentation refresh.

For this follow-up, the active checkout began at `c733a5c11bfea4b6f432b3127366f0792fbbf08a`, which was verified as an ancestor of fetched assigned remote `e8bf0ed…` (7 commits ahead). A content/hash comparison showed the local worktree matched the published tree except for the competency package README/REPORT/manifest and reconciliation README/REPORT/JSON/manifest being refreshed here. The follow-up is rebased onto the assigned remote with standard Git ancestry preserved; AuditRepo `main` is not merged into this branch.

The latest AuditRepo `main=de906052dbdd45d4890d6b101a14442d56632712` (PR #885) is separate. GitHub compare reports main +542 / first-published branch +7; against pre-push base `d4609a1…`, main is +542 / assigned +2. Its `preflight` and `validate` checks succeeded, while combined status is `pending` with 0 contexts. No claim of a fully green combined status is made.

Final local gates are rerun after the snapshot refresh and listed in the verification table above/below. Product `main=077097203acb57556fc18fbc50c70e0763cafb4c` has 61 completed check runs (24 success, 36 skipped, 1 failure, 0 queued/in progress/cancelled), with combined status `pending` and 0 contexts. Product PR #2622's separate current head has 42 success, 3 skipped, 1 in progress, and 0 failures; it remains open/draft with `mergeable_state=unstable`. Neither the Product-main snapshot nor the PR-head checks establish a #2583 Product-main browser rerun or owner visual acceptance. W21 independent acceptance and W16-IA-001 remain open.

No force push, low-level ref update, reset, or clean is used in this follow-up; no Product source, PR, deployment, or release is written, and no AuditRepo PR is created.

## Source endpoints

- AuditRepo: current `main` commit `de906052dbdd45d4890d6b101a14442d56632712`, compare from pre-push assigned tip `d4609a1ba2ac7851088444e151c59a1864f75b1b` and first published head `e8bf0edb57a25b5d3b9acc35c912e07a8393bb12`, merged PRs #744/#876/#877/#881/#878/#883/#885, current-main and first-published-head check-runs/status, and PR #883/#885 metadata/files.
- Product: PRs #2583 and #2622 metadata, reviews/comments/commits/files and compare; Product `main=077097203acb57556fc18fbc50c70e0763cafb4c` check-runs/status; #2622 head `9377cbd9afe1412288bc29c718e75bfa10a47fe1` check-runs/status; and the W57 manifest plus all 12 asset-content reads at that main SHA. The #878 Product PR #2622 snapshot at older head `f8daa4e…` remains historical context only.
