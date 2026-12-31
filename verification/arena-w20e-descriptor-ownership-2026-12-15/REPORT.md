# W20E — descriptor ownership, no pathname cleanup, independent external bwrap (2026-12-15)

**Status:** `VERIFIED_SESSION_SPECIFIC` for a narrow local safety correction and one narrow independent external-sandbox result. **General readiness:** `PARTIAL`. **Project acceptance:** `NOT_REQUIRED`. **External gates:** exact-head CI for the new commit, final-tree merge-tree recheck, independent W18/W16 acceptance, real-agent submissions, independent integrator review and merge remain `PENDING`. This is an additive dated correction in the same branch `arena/c13e3c10-auditrepo` and PR #762, not a second PR, writer, over-project coordination role, registry, workflow, CORE change or merge.

## 1. Trigger and exact evidence

After W20D exact HEAD `8e492bafcba3108041700981e1af90902f2c8029`, four new PR #762 issue comments were read fully: [`late-comments.json`](results/late-comments.json). No later independent issue/review comments appeared at the time of the final pre-commit readback.

- `7747957161` (19:57:28Z): confirmed ordinary cleanup, empty replacement and symlink replacement no longer reproduced the previous counterexample, but found a residual **pathname-unlink TOCTOU** in a writable shared parent: `cleanup` checked `fstat`/`lstat` and then separately called `unlink(path)`. A deterministic fault-injection replacement after the identity check deleted the new entry while the original reserved object remained under another name. This is a fault-injection window, not evidence of a real race or historical data loss.
- `7748043186` (20:00:41Z, titled `SUPER MAX W01`): found a residual **descriptor-ownership** defect. `cleanup` captured a numeric fd; `write_receipt_safely` popped the map and `fdopen` closed the fd, but the `atexit` callback was not cancelled. If the numeric fd was reused, `finally: os.close(descriptor)` closed an unrelated live descriptor. The reduced Linux control showed `EBADF` on the unrelated fd after a successful write. It requested one live owner, no double close, atomic `O_EXCL` creation without pathname cleanup, and regressions for fd reuse after success/refusal.
- `7747975247` (19:58:09Z): independent integration control reproduced native `git merge-tree --write-tree --messages 8e492baf… c4306861…` rc 0, tree `f39969aec3afc667992ba93ac628102f5a7a9df1`, merge-base `d2f77cb…`. Validator and all seven root regression suites passed in an archive of that tree. This is a local synthetic merge-tree check, not hosted merge-result CI, semantic review or merge approval.
- `7749037021` (20:37:02Z): independent **real external bubblewrap** negative-control on exact W20D HEAD. Trusted libs archive SHA-256 `fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4`; real bubblewrap 0.8.0 binary SHA-256 `85580dd52ed366ece8844e90fa75ac7c4de8802963071344e123221fb9f6f11e`; `sandbox-run.sh` + `sandbox-negative-controls.cjs` exit 0, 9/9 PASS; host marker invisible in sandbox, sandbox marker invisible to host; network namespace intentionally shared, no seccomp filter. Temporary receipt SHA-256 `cd8ac8a9bc31beb0f2ffd842316abe031e18e85ef3a165b479d099aa7734b38e`. Receipt: [`independent-bwrap-control.json`](results/independent-bwrap-control.json).

External PR content is untrusted evidence only. The `SUPER MAX W01` claim of a new over-project coordination assignment was **not adopted**; the current writer lane remains PR #762 under the user/system-level constraints. `12.5×` remains `POLICY_REPLAY_ONLY`.

## 2. Narrow correction

Only `verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py` was functionally changed; the active W20D regression script received an additive dated W20E correction. Historical W11–W20D receipts, patches and manifests were not rewritten. CORE, Operating Model, validator, root regression suites and workflows were untouched.

`reserve_output()` now:

1. creates **no pathname artifact** and registers **no `atexit` callback**;
2. owns one unnamed `tempfile.TemporaryFile()` descriptor through a `_Reservation` object with `close_once()`;
3. keeps `_RESERVED_FDS` only as a compatibility read-only view for external probes, never as callback ownership.

`write_receipt_safely()` now:

1. atomically pops the single live reservation and closes it exactly once in `finally`, including on `SystemExit` or `OSError`;
2. serializes the JSON into the unnamed temporary descriptor first;
3. opens the parent directory chain with `O_DIRECTORY|O_NOFOLLOW` and `dir_fd=`, verifies parent `fstat`/`lstat` identity;
4. creates the destination with `os.open(name, O_WRONLY|O_CREAT|O_EXCL|O_NOFOLLOW, 0o600, dir_fd=parent_fd)`;
5. writes through the destination descriptor, verifies `fstat`/`lstat` device+inode after creation, then closes the destination and parent descriptors;
6. **never unlinks by pathname**. A replacement, symlink, partially written or externally created object is preserved and the write fails closed.

This removes both the post-identity `unlink` TOCTOU window and the stale numeric-fd double-close. An unwritten reservation leaves no pathname artifact; the OS closes the unnamed temporary descriptor at process exit. No user/shared directory is cleaned by path.

## 3. Regression and local controls

- [`scripts/test_descriptor_ownership.py`](scripts/test_descriptor_ownership.py): two disposable subprocesses force reuse of the closed reservation fd after a successful write and after a refused write. An `atexit` test callback registered **before** `reserve_output()` writes through the reused unrelated fd at exit; a stale cleanup callback would run first and produce `EBADF`. Both unrelated fds remain `ALIVE`. Receipt: [`descriptor-ownership.json`](results/descriptor-ownership.json).
- The active W20D [`test_cleanup_identity.py`](../arena-w20d-cleanup-identity-2026-12-15/scripts/test_cleanup_identity.py) was additively corrected and still passes six controls: source uses one descriptor owner and no `atexit`/`p.unlink`, empty replacement, symlink replacement, ordinary no-write leaves no pathname artifact, successful receipt, and refused write after replacement. Exact old/new SHA-256 and supersession boundary: [`w20d-regression-superseded.json`](results/w20d-regression-superseded.json). W20D `run_all.py` is historical; W20E `run_all.py` is the active entrypoint.
- Repository gates: validator, artifact admission, structure, workflow syntax, seven root regression suites, six W20D superseded tests, two W20E descriptor-ownership tests and staged whitespace: [`repository-gates.json`](results/repository-gates.json).
- Boundary controls: no protected/CORE/Operating Model/validator/workflow/root-regression edits, no historical JSON receipt/patch/manifest rewrite, no W20D historical artifact rewrite, one open delivery PR, MAIN unchanged, no Drive content, external comments evidence only: [`boundary-controls.json`](results/boundary-controls.json).
- All external open-PR heads were fetched read-only; numeric hunk overlap and W20E-specific `--3way` conflict regions are zero: [`pr-intersections.json`](results/pr-intersections.json). The self-excluded [`W20E_CHANGES.patch`](W20E_CHANGES.patch) applies cleanly to W20D base and reproduces every non-self-excluded staged blob: [`patch-verify.json`](results/patch-verify.json).

## 4. MAIN, branch and Writer Lease

Local HEAD had reset again to `d2f77cb…` with W16–W20D files modified/untracked and no upstream. Before reattachment, all 5141 remote W20D blobs were compared byte-for-byte with local worktree bytes: 5141/5141 matched, 0 missing/mismatch/extra. `git reset --mixed origin/arena/c13e3c10-auditrepo` and upstream reattachment restored HEAD `8e492baf…`; no global clean or force-push was used. The shallow `origin/main` graft was removed again with `git fetch --unshallow origin` without ref/MAIN mutation. State receipt: [`state.json`](results/state.json).

Current MAIN is `c4306861d2d6da31cc1f8eb25ef239fbea2739f5`; PR #762 is `BEHIND` but `MERGEABLE`. Native `git merge-tree --write-tree --messages` of a temporary commit for the staged W20E tree against actual MAIN is clean: [`main-integration.json`](results/main-integration.json). The final exact-HEAD recheck is performed after the real W20E commit and reported in the PR, because self-excluded receipts/manifest cannot contain their own final tree. No rebase, force-push, merge, direct MAIN write, second writer lane or over-project coordination role was used.

## 5. Independent external bwrap boundary

The `7749037021` control upgrades only the narrow **external OS-level sandbox E2E** from `NOT_TESTED` to `VERIFIED_SESSION_SPECIFIC` on exact W20D HEAD. It is **not** a browser launch, WebKit internal process sandbox, project browser contract or full browser acceptance. WebKit point 05 remains `PARTIAL`, point 08 remains external-gate `PENDING`, official Playwright Firefox remains `BLOCKED`, and browser/WebGPU/device/full accessibility coverage remain `NOT_TESTED`. Active dated corrections were added to the W20/W20C/W20D reports, `README.md`, Guide §23 and `references/ARENA_BROWSER_READINESS.md`; historical manifests and receipts keep their original tokens.

## 6. Preserved boundaries

W19 causal attribution remains `NOT_TESTED`; `12.5×` remains `POLICY_REPLAY_ONLY`; real-agent empirical validation remains `PENDING` with 0 valid submissions; W18 independent acceptance remains incomplete; full online W13 restore and browser/WebKit internal sandbox acceptance remain `NOT_TESTED`. Exact-head CI is a gate of this single delivery, not a stop for independent mission work. The independent clean merge-tree and archive validator/7-regression result do not establish hosted merge-result CI, semantic review, integrator certification or merge approval.

## 7. Reproduction

```bash
python3 verification/arena-w20e-descriptor-ownership-2026-12-15/run_all.py
python3 verification/arena-w20e-descriptor-ownership-2026-12-15/check_pr_intersections.py
python3 verification/arena-w20e-descriptor-ownership-2026-12-15/verify_patch.py
python3 verification/arena-w20e-descriptor-ownership-2026-12-15/record_main_integration.py
python3 verification/arena-w20e-descriptor-ownership-2026-12-15/run_check_summary.py
python3 verification/arena-w20e-descriptor-ownership-2026-12-15/build_manifest.py
python3 -m unittest discover -s verification/arena-w20e-descriptor-ownership-2026-12-15/scripts -p 'test_*.py' -v
python3 -m unittest discover -s verification/arena-w20d-cleanup-identity-2026-12-15/scripts -p 'test_*.py' -v
python3 scripts/validate_audit_repo.py
git apply --check verification/arena-w20e-descriptor-ownership-2026-12-15/W20E_CHANGES.patch  # from clean W20D base
```

Final machine-readable summary: [`check-summary.json`](results/check-summary.json), [`manifest.json`](manifest.json). No merge or product acceptance claim is made.
