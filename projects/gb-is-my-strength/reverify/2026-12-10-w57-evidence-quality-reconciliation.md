# WITNESS — AuditRepo PR #786 evidence-quality reconciliation

**Record date:** 2026-12-10, the workspace’s controlling date. **Scope:** PR #786 versus the fetched AuditRepo `main`, evidence provenance/reproducibility, Product status boundaries, and the preserved local untracked set. This is a read-only audit: no Product file, Product branch, Product PR, deployment, or release was changed.

> **Clock/provenance warning.** GitHub API payloads returned during this audit carry timestamps through 2026-12-28, later than the controlling workspace date. I record exact SHAs and returned state fields, but do not present those timestamps as a reconciled chronology or an “as of 2026-12-10” claim.

## Executive result

- The **pre-publication GitHub snapshot recorded here** returned AuditRepo PR [#786](https://github.com/FedorMilovanov/AuditRepo/pull/786) as **open, non-Draft, unmerged**. Remote PR head was `3ffbe1c6d7ba200e278faf5678b2474b225f485d`; fetched `origin/main` was `951e8c590e468d401fd2b0b128e3b997e92968ba`. GitHub reported `mergeable=true`, `mergeable_state=behind`; the PR object’s returned `base.sha` still read `e92471276351961cb58ef6341bc8b0f8414561fe`. Main is protected. No formal reviews were returned. The two `validate`/`preflight` check-runs succeeded on **old remote head `3ffbe1c` only**; the aggregate status endpoint had no commit statuses and returned `pending`.
- I locally merged fetched `origin/main` into the assigned branch: merge commit `308a7cdd3a37943bdfd33a21cc3da325ae6d3ee0`, parents `[3ffbe1c6…, 951e8c59…]`. `git merge-tree --write-tree` predicted tree `3ab7a7d5e75f57867becceeca527c2e2e4e928fc`, exactly equal to the real merge tree; no conflicts. At the recorded pre-publication snapshot the remote branch still described `3ffbe1c`, not local `308a7c`; local ancestry/merge is not hosted PR validation.
- The original remote PR head had **92 additions** relative to its merge base: 89 under `projects/gb-is-my-strength` (one report plus the 88-entry evidence directory including its manifest) and three G09 research paths. The committed local refresh adds two new AuditRepo files; its exact tree against fetched `main@951e8c59` has **94 additions, zero modifications/deletions, 34 commits ahead / 0 behind**, no path overlap, and no exact candidate blob reused anywhere in main. The final local snapshot was checked with the offline validator; its predicted merge tree equals that commit’s tree. Main contains adjacent genealogy research, so “no exact duplicate” is not a claim that the research subjects are semantically unrelated.
- The original PR-ref W57 package is internally consistent: **87 manifest records / 5,835,591 declared bytes; 87/87 present and size/SHA-256 correct; 20 JSON documents parse; 55 JPEGs have 55 unique SHA-256 values and decode.** After the README refresh, the committed local package still has 87/87 records, now totaling **5,823,481 bytes**; the exact local snapshot also passed manifest verification. Its primary reports agree on their bounded Chromium results. The contents are valuable and unique to this AuditRepo tree, but remain **historical Product-b9 evidence**, not a current-main replay, hosted full-suite result, live witness, or Product release acceptance.
- The 611 pre-existing untracked files remain preserved in `stash@{0}` and were not applied. The old local W57 manifest was not the PR package: it declared 88 records but only 86 existed, including two absent raw logs. Its extra screenshot and play-size alias are redundant copies; no unexamined archive was bulk-imported.
- The earlier camera/projection replay had a real provenance weakness: it printed a pinned Product SHA without checking the checkout’s actual Git HEAD. I reproduced that false-positive with a synthetic wrong-head checkout, then hardened the script. A fresh, exact Product checkout and lockfile-pinned Dagre dependency reproduced the old geometry exactly; explicit wrong-HEAD and dirty-tracked-tree negative controls now fail closed. This is source-level geometry only, not a browser witness.
- The Product API snapshot for this report returned `main@475e575d387399f5a846abfe44b98f1610378f2d`. Owner-approved comparison evidence exists for exact Reader PR #2525 head `ec9202c5…` and its canonical image SHA, but that acceptance does not upgrade the older b9 evidence bundle to current live acceptance. The deployment run for Product main `475e575d` failed at “Verify live service worker generation transition”; the Pages deploy step was skipped and the deployment status is `failure`. Its log fetch returned EOF. **No live deployment acceptance is claimed.**

### Subsequent AuditRepo main sync — PR #868

After the first branch push at local commit `11dabbf5`, a fresh fetch advanced AuditRepo `main` from `951e8c590e468d401fd2b0b128e3b997e92968ba` to `f2ae9e645ed62630dc9a84b34f8484b3611b6032` (merge PR #868). At that read, GitHub still reported PR #786’s head as `11dabbf5` and its base field as `951e8c59`, with `mergeable_state=behind`; no exact-head checks had started yet. From common ancestor `951e8c59`, the new main-side delta was three paths: an additive touch-target repair diff, a modified revalidation report, and an additive geometry JSON. The PR #786 path set had zero overlap. `git merge-tree --write-tree` predicted `3b9584a1009e19c5b49cc2058110d8f27202695a`, and ordinary merge commit `b20c3fffc340e07e06e68c7d48726d72048dcbcd` (parents `11dabbf5`, `f2ae9e64`) has that exact tree. Against fetched `main@f2ae9e64`, the local tree remains 94 additions, 0 modifications, 0 deletions; the offline verifier reports 35 ahead / 0 behind, no overlap, 87/87 manifest records, 5,823,481 bytes, 20 JSON files, 55 unique JPEGs, and a predicted tree equal to the commit tree. This is a local integration snapshot, **not** a substitute for pushing the merge and reading new hosted checks on the resulting exact PR head.

### Later AuditRepo main sync — PR #873

After the #868 sync, fetched `origin/main` advanced from `f2ae9e645ed62630dc9a84b34f8484b3611b6032` to `cd9c182656139342b9fe78cda10656d1e9176424` via PR #873. From common ancestor `f2ae9e64`, main had four commits / 15 changed paths and the PR branch had 36 commits; their path intersection was empty. The main-only change includes W34 source/browser evidence and a matrix edit, none of which overlaps this PR’s 94 paths. `git merge-tree --write-tree` predicted `5395feee1eec0397e19eca1059d79266bc2062b2`; ordinary merge `30792dde9fe7546d70304236ad48f821214eb2e1` (parents `97e232d7`, `cd9c1826`) produced the identical tree. After this sync, the local candidate is 37 commits ahead / 0 behind, with 94 additions and no modifications/deletions; the W57 offline integrity verifier, repository validator, structure check, artifact-admission check, project matrix coverage, and diff check all pass. This merge is local until pushed; it does not validate the eventual remote PR head or hosted runs.

### Latest AuditRepo main sync — PR #871

A further fetch advanced `main` from `cd9c182656139342b9fe78cda10656d1e9176424` to `fb8ca32ef308d628a992e310852f102db470c8fa` via PR #871. From merge-base `cd9c1826`, main was six commits / eight changed paths ahead of the prior PR head; those paths (four W34 evidence images, W34 report/evidence, `CLOSURE_LEDGER.md`, `MASTER_BUG_MATRIX.md`, and `MATRIX_ID_ALIASES.json`) did not intersect this PR’s 94 paths. The conflict-free `git merge-tree` prediction `c3944fb530c8c31b33bee8216570428d319cde49` equals actual ordinary merge `f5ea11447f224db4d5bfc3fc37cdaf046bfa6b43` (parents `24c18369`, `fb8ca32e`). Against latest `main@fb8ca32`, the local candidate is 39 commits ahead / 0 behind and remains 94 additions, with no overlap; the evidence verifier and repository, structure, artifact-admission, matrix-coverage, and diff checks pass. The upstream matrix count is now 62 active IDs after PR #871; this task made no matrix edit. This sync is still local until pushed, and exact-head hosted checks must run again after that push.

## Evidence disposition: preserve, reproduce, qualify, do not bulk-import

| Material | Classification | Disposition |
|---|---|---|
| PR-ref W57 browser reports and 55 screenshots | Unique to the PR tree relative to current main; manifest-bound and internally consistent | Preserve all; do not describe as current Product-main acceptance. |
| Exact-b9 build and primary Reader contracts | Valuable historical run reports; machine summaries are reproducible as file integrity, not as a Product rebuild | Preserve; attach source/browser/head caveats. Full Product browser suite was not rerun in this AuditRepo checkout. |
| Seven packaged harness scripts and wrappers | Source snapshots/adaptations, not a standalone runner; depend on Product checkout layout, `dist`, helper scripts, Node/Playwright and original paths | Preserve; seven scripts pass syntax checks. `HARNESS-MODIFICATIONS.md` now names prerequisites, modifications, and limitations. Syntax is not scenario reproduction. |
| Historical 28/28 Play geometry and 29/41 share/print summaries | Two raw `.log` files are named by prior prose but are physically absent from both the old stash package and PR package | Keep explicitly labeled as prior-audit summaries; do not imply per-case/raw-log re-audit or rerun. Do not fabricate replacement logs. |
| W57 desktop capture alias | Original `desktop-folded.jpg` and retained `desktop-1440.jpg` were identical: 70,326 bytes, SHA-256 `dedc7c81fef44375f07507e1e9810846b3600db1fcd8d64efbb7064cbd32f9c4` | Keep the canonical `desktop-1440.jpg`; omission of only the alias loses no unique pixels. Canonicalization report retains the mapping. |
| `reader-play-size-chromium-only.cjs` in old stash package | Unreferenced alias, byte-identical to canonical `play-size-chromium-only.cjs` | Do not re-add; canonical script remains. |
| Product rollups, checkpoint/status, workflow snapshots, `product-remote-refs.txt` | Immutable API/checkpoint captures tied to older heads and clock-skewed timestamps | Preserve for historical provenance; current API reads below supersede them for current state. |
| G09 Product camera/projection source-port + JSON output | Unique paths relative to main; exact source-level replay now tied to verified Product Git SHA | Preserve; not W57 evidence, browser evidence, or Product acceptance. |
| 611-file local untracked set | Prior local archive, not part of the PR tree | Preserve in `stash@{0}`; no bulk application. Only compare the W57 subpackage and named checkpoint/replay files. |

### Integration state: do not confuse source evidence with its subject

- **AuditRepo:** none of the 92 PR-head additions was present at the fetched `main@951e8c59` by path or exact blob. Related genealogy research exists, but the three exact G09 checkpoint/replay artifacts and the W57 package were not already integrated. The clean local merge only combines current `main` with the branch; it did not publish or merge PR #786.
- **Product:** the canonical owner-approved reference image and visual-source documentation are integrated in returned Product `main@475e575d`; PR #2525’s accepted head is merged. That establishes a current reference/owner decision on that accepted candidate, **not** that this AuditRepo b9 package or its test harness was copied into Product, rerun on current main, or deployed. The b9 evidence package remains a historical record outside Product source.
- **G09:** AuditRepo main has adjacent camera/projection research, but no exact path/blob for this source-port/output. Their uniqueness does not turn them into W57 Reader evidence.

### Manifest and stash reconciliation

The PR-ref manifest has 87 unique paths and 87 actual non-manifest files. It covers the README and every evidence artifact except the manifest itself. The old W57 package in `stash@{0}^3` had 88 manifest records but 86 actual non-manifest files; its missing rows are exactly `play-size-consistency-chromium.log` and `reader-share-outcome-chromium-reproduction.log`. The stash-only manifest paths are those two absent logs, `desktop-folded.jpg`, and the duplicate `reader-play-size-chromium-only.cjs` alias. The latter two duplicate retained artifacts. The three PR-only records relative to the stash manifest are `auditrepo-pr786-live-verification.json`, `product-live-status-refresh.json`, and `screenshot-canonicalization.md`. Of 85 paths physically shared by the two Git trees, 79 have the same blob; all 55 shared screenshot files are byte-identical. The six changed shared blobs are README, manifest, harness-modification note, share harness, W57 harness, and visual-QA JSON—updated documentation/runner/report content, not new screenshot pixels.

This reconciliation refutes the tempting “88-record local package is more complete” conclusion: its count was higher but it was missing two promised logs, carried a duplicate frame and alias, and used superseded README/harness/report versions. The PR’s 87 records are the complete materialized package, but still cannot supply the absent raw logs.

### What the results actually establish

From the exact PR-ref JSON reports:

- Reader Controls: 82 cases, 597 checks, 597 pass, 0 failures.
- Series layout: 98/98 checks.
- Targeted breakpoints/quiz: 47 checks, 0 failures, 34 screenshots.
- Quiz handoff: 42 checks, 0 failures.
- W57 visual QA: 20 scenes, 22 original capture labels, 21 retained screenshots, 0 findings, 0 failures.
- The W57-only retained 21 frames plus 34 targeted frames give 55 unique packaged JPEGs. The original 22 W57 labels include one documented byte-identical alias, not a missing distinct visual state.

All package claims remain pinned to Product b9 (`b9f10dd8ce787dfea1adcc1eb8e48e0a6ac7b6c0`), Headless Chromium 143 / Playwright 1.62.1 as recorded in the package. Firefox/WebKit were not run locally for this package; its Chromium-only harness adaptations do not turn it into cross-engine evidence. The separate old play-size/share totals lack raw logs. None of these counts establishes current Product `main`, a deployment, or owner approval by itself.

## Source replay: a falsified claim repaired with negative controls

The existing `replay-product-camera-projection.mjs` initially asserted constants/data shapes but did not verify `git rev-parse HEAD`. A controlled checkout with an unrelated synthetic commit still emitted the hard-coded anchor `850a1ca…`. That **falsified** the first interpretation that the script itself proved its claimed exact Product input.

The script now fails closed unless `PRODUCT_ROOT` is the root of a Git checkout at Product commit `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`, the tracked worktree is clean, and all six source/data inputs are tracked. It emits `verifiedProductHead` and `trackedProductWorktreeClean`. I fetched that exact Product commit into a temporary sparse checkout and installed `@dagrejs/dagre@3.1.3`, the lockfile-pinned version (`package-lock.json` resolves it from the npm registry). The fresh run matched the previous geometry/output exactly after excluding only the two new provenance fields: 154 people, 170 parent edges, 75-person golden path, five canonical anchors, same six viewport fits and same full zoom curve. A wrong-HEAD negative control and a dirty tracked-file negative control both now exit nonzero with the expected guard message. Temporary checkout and dependency directories were deleted; no Product repo files were changed.

**Boundary:** this is a source-port using Product’s adapter/data plus copied layout/semantic rules. It is not a rendered page, browser interaction, live-site capture, deploy witness, or acceptance test. See `verification/gb-atlas-research/agent-checkpoint-2026-12-10.md` and the script/output for the compact record.

Reproduce with a temporary sparse Product checkout and isolated dependency directory (run from AuditRepo):

```bash
PRODUCT=/tmp/witness-product-850a1ca
DEPS=/tmp/witness-product-deps
mkdir -p "$PRODUCT" "$DEPS"
git -C "$PRODUCT" init -q
git -C "$PRODUCT" remote add origin https://github.com/FedorMilovanov/gb-is-my-strength.git
git -C "$PRODUCT" sparse-checkout init --cone
git -C "$PRODUCT" sparse-checkout set data/genealogy/v2/publishable src/components/genealogy
git -C "$PRODUCT" fetch --depth=1 origin 850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5
git -C "$PRODUCT" checkout --detach FETCH_HEAD
npm install --prefix "$DEPS" --no-save --no-package-lock --ignore-scripts @dagrejs/dagre@3.1.3
PRODUCT_ROOT="$PRODUCT" DAGRE_NODE_MODULES="$DEPS/node_modules" \
  node verification/gb-atlas-research/replay-product-camera-projection.mjs
```

For an offline audit of the PR-ref evidence and historical graph comparison:

```bash
python3 projects/gb-is-my-strength/reverify/tools/verify_w57_evidence.py \
  --main 951e8c590e468d401fd2b0b128e3b997e92968ba \
  --candidate 3ffbe1c6d7ba200e278faf5678b2474b225f485d
```

That validator reads immutable Git blobs only; it makes no network calls, runs no Product browser test, writes nothing, and exits zero only if the manifest, JSON/JPEG integrity, expected result summaries, and conflict-free predicted tree all match. It checks JPEG signatures/unique hashes; full ImageMagick decoding was separately performed on the 55 PR-ref frames.

## Product authority and release boundary (read-only API refresh)

- Product `main` returned `475e575d387399f5a846abfe44b98f1610378f2d`. Product #2525 is merged from exact owner-reviewed head `ec9202c5d135af91f5be4508de53130d78e6c2b9` via merge commit `67426ef82a6058baed056f3bee00da08af93f7d5`. Owner comment [#8100735947](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2525#issuecomment-8100735947) states the accepted head, records a visual comparison to the approved mobile/desktop panels, and links the approved PNG whose SHA-256 is `d905adde6aebc3550b64f8d211178001f060d8cfeff0337a32d6b427b493d999`. The current Product docs/PNG contents were previously read back and match that image SHA.
- Product #2583 is returned as merged at head/merge commit `5291caf9b76a8ff94021127a8ea02ed3c3e5388e` into the Reader lane; #2610 is merged into main at `475e575d…`; #2536 remains open. These are Product state facts, not changes by this AuditRepo task.
- The owner-approved image/PR comparison is authoritative for that accepted candidate and current visual reference; it does **not** retroactively convert the older b9 screenshots into same-head evidence or prove live deployed bytes.
- Product Actions run [52339319830](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/52339319830) for `main@475e575d…` ended in **failure**. Build/candidate-generation steps succeeded, but the “Verify live service worker generation transition” step failed; “Deploy exact candidate to GitHub Pages” and subsequent live checks were skipped. GitHub deployment record `8909395206` has status `failure`. The failed-log request ended EOF, so no cause is inferred from inaccessible logs. This audit did not contact the live site; no live-witness or Product release-acceptance claim is made.

## Practical audit wave: 42 checks, including attempted falsification

The work was not just a summary pass. The following concrete checks were performed across the current/immutable refs, package, stash, harness, replay and API state. Several initially plausible conclusions were rejected when a negative test or exact ref disagreed.

1. Confirmed assigned branch name/status context and current local branch without switching branches.
2. Refreshed `origin/main` and the assigned remote branch rather than relying on older compare results.
3. Queried PR #786’s current state, head, base field, mergeability and draft/merged fields.
4. Queried protected-main state and the PR-head formal-review endpoint.
5. Read the remote PR-head check-runs and separate commit-status endpoints; kept their different scopes distinct.
6. Resolved the merge-base of current `main@951e8c59` and PR head `3ffbe1c6`.
7. Recomputed two-sided commit ancestry as 78 main-only / 32 candidate-only from that merge-base.
8. Enumerated all 92 candidate-side changed paths, not only the PR headline or file list.
9. Partitioned paths into the W57 report, 88-entry evidence directory and three G09 research files.
10. Compared candidate paths against the current-main delta; pathname overlap was empty.
11. Compared candidate Git blob IDs against every main-tree blob; exact duplicate blobs were absent.
12. Ran `git merge-tree --write-tree` against fetched main and recorded its predicted tree.
13. Performed a real local merge and compared its tree ID with the prediction; they matched exactly, with no conflict.
14. Re-read GitHub after local merge to catch the crucial remote/local difference: remote PR still pointed at `3ffbe1c`, so the local merge did not update PR state.
15. Recounted PR-ref manifest records and actual evidence-directory files independently.
16. Recomputed every manifest size and SHA-256 from Git blobs; all 87 rows matched.
17. Recomputed manifest-path uniqueness and checked for missing or unlisted files.
18. Parsed all 20 JSON documents, including the manifest.
19. Recomputed hashes of all 55 JPEGs; all were distinct.
20. Checked JPEG signatures and separately relied on the prior full ImageMagick decode of all 55 frames.
21. Parsed the five primary machine reports and reconciled their counts with the README.
22. Cross-checked 20 visual scenes against 22 capture labels and 21 retained files.
23. Re-read the canonicalization note and verified the exact duplicate-frame hash mapping.
24. Counted the local stash third-parent tree and confirmed the 611-file preservation boundary.
25. Parsed the stash W57 manifest separately instead of treating it as the PR manifest.
26. Compared stash manifest rows to actual stash files and found two absent raw logs.
27. Compared stash-only and PR-only paths; disproved “larger local manifest means more complete evidence.”
28. Confirmed the omitted folded screenshot duplicates a retained canonical screenshot; no unique frame is lost.
29. Compared old harness alias to the retained canonical script (prior byte-identity check); did not import it.
30. Read harness provenance and wrappers to identify Product-layout, `dist`, helper-script and Playwright dependencies.
31. Syntax-checked the seven packaged harness scripts; did not mislabel syntax success as browser reproduction.
32. Inspected the packaged share harness default/origin guard; it defaults to loopback and rejects non-loopback origins.
33. Queried the Product pinned package lock for the exact Dagre version/resolution.
34. Re-read Product source commit/tree/adapter availability and confirmed the input anchor exists.
35. Tested local `require.resolve`; this first failed because AuditRepo itself has no Dagre package.
36. Challenged the old replay’s claimed anchor with a synthetic wrong-HEAD checkout; the old script incorrectly printed the hard-coded SHA.
37. Added exact Git-root/HEAD/worktree/input guards and explicit provenance fields to the replay.
38. Fetched a fresh sparse Product checkout at exact `850a1ca` and installed only lockfile-pinned Dagre in a temporary external dependency directory.
39. Re-ran the replay and compared the entire geometry result to the saved historical output; all geometry values matched.
40. Repeated the wrong-HEAD test after the fix; it failed with the intended “Wrong Product revision” guard.
41. Repeated a tracked-file mutation test; it failed with the intended dirty-worktree guard.
42. Refreshed Product PR/main owner-acceptance and deploy APIs; discovered the live Pages promotion had failed and deployment step was skipped, then recorded that the failed-log fetch itself returned EOF.

## Reproducible deliverables and remaining limits

This refresh adds a compact offline validator at `projects/gb-is-my-strength/reverify/tools/verify_w57_evidence.py`, hardens the unique G09 source replay, refreshes its provenance output, updates the W57 evidence README and historical-report pointer, and adds this reconciliation. It does **not** import the 611-file stash, modify Product, regenerate browser evidence, or treat inaccessible logs as facts.

The immutable old PR-head validator command above returned zero with: 87/87 manifest entries; 20 parseable JSON files; 55/55 unique JPEGs; no duplicate JPEG group; no manifest errors; 92 changed paths with no overlap; and conflict-free predicted tree `3ab7a7d5…`. That result is scoped to candidate `3ffbe1c` only; it does not validate the later replay/report updates or local main-sync merge `308a7c…`. The publication and current-head check state must be read from the live PR #786 rather than inferred from this older check-run snapshot or from a local merge. No Product release acceptance is implied by an AuditRepo merge.

No unique evidence was deleted. The only package reductions already present in the PR are byte-identical screenshot/script aliases; the 611-file local archive remains safely stashed. Product live release acceptance remains unproven, independent of whether AuditRepo documentation is merged.
