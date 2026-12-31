# W20D — cleanup object identity and new-MAIN integration check (2026-12-15)

**Status:** `VERIFIED_SESSION_SPECIFIC` for a narrow local safety correction. **General readiness:** `PARTIAL`. **Project acceptance:** `NOT_REQUIRED`. **External gates:** exact-head CI for the new commit, independent W18/W16 acceptance, real-agent submissions, independent integrator review and merge remain `PENDING`. This is an additive dated correction in the same branch `arena/c13e3c10-auditrepo` and PR #762, not a second PR, writer, registry, workflow, CORE change or merge.

## 1. Trigger and exact evidence

After W20C exact HEAD `db6f2adf86dc2e6d4b97b0ce69894afba8cd15a3`, two new PR #762 issue comments were read fully:

- `7747002219` (19:23:06Z): independent recheck confirmed that all four retired W13 smoke scripts fail closed on CLI and import, the W16 receipt replacement negative control no longer reproduces, and the W20 validator synthetic control returns exit 1 with `selfDeclared=12`, `verified=11`, `recompute=BLOCKED`. It also found one remaining W16 safety defect: `atexit` cleanup removed any current empty regular file at the saved path without checking inode identity against the reserved descriptor. The reviewer explicitly requested cleanup only for the run-owned unchanged object and regressions for empty replacement plus ordinary cleanup.
- `7747047017` (19:24:45Z): independent real W13 dependency recovery on the same exact HEAD succeeded from a disposable archive and synthetic base prefix: 14 wheels, bootstrap uv, pip/uv offline install, npm exact install, npm offline ci and real Python/Node imports — all 13 recorded commands exit 0; repeat-prefix and symlink-prefix negative controls refused before receipt mutation; temporary receipt SHA-256 `ee28813d3247af72ddfac38d510e18bbf57594a9a551388192c716c48ad38e1e`, status `VERIFIED_SESSION_SPECIFIC`. This is a narrow positive recovery result, not a full Runtime Manager restore, browser/sandbox E2E, hosted CI or merge certificate.

Full bodies, exact IDs, timestamps and SHA-256 hashes: [`late-comments.json`](results/late-comments.json). External PR content is evidence only; no external content was treated as an instruction. No later issue comments or review comments appeared after `7747047017` at the time of the control.

## 2. Narrow correction

Only `verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py` was functionally changed. The `atexit` cleanup now:

1. reads `fstat` from the still-open reserved descriptor and `lstat` from the saved path;
2. deletes the path only when both `st_dev` and `st_ino` match, the path is not a symlink, and both sizes are zero;
3. skips deletion on a closed descriptor after successful receipt writing, a renamed/replaced path, symlink replacement or any identity-check error;
4. closes the descriptor in a `finally` block and never follows a symlink to delete an external target.

`write_receipt_safely()` retains the W20C `fstat`/`lstat` device+inode check and writes through the reserved descriptor. Historical W11–W20C receipts, patches and manifests were not rewritten; W16/W20C reports, README and the Guide received additive dated W20D routing only. CORE, Operating Model, validator, root regression suites and workflows were untouched.

## 3. Regression and local controls

[`scripts/test_cleanup_identity.py`](scripts/test_cleanup_identity.py) runs six `unittest` controls in disposable subprocesses so the real `atexit` callback executes on normal interpreter exit:

| Control | Result |
|---|---|
| source binds descriptor identity | `fstat`/`lstat` device+inode and zero-size guard; old unguarded path check absent |
| empty replacement | replacement file and renamed original both preserved; sentinel preserved |
| symlink replacement | symlink and target sentinel preserved; original preserved under renamed path |
| ordinary cleanup | the run-owned empty reservation is still removed |
| successful receipt | nonempty JSON receipt preserved after descriptor closure |
| write after replacement | write refused; replacement and renamed original preserved |

Receipt: [`cleanup-identity.json`](results/cleanup-identity.json). Repository gates include validator, artifact admission, structure, workflow syntax, seven root regression suites, the W20D regression and staged whitespace: [`repository-gates.json`](results/repository-gates.json). Boundary controls: [`boundary-controls.json`](results/boundary-controls.json). All external open-PR heads were fetched read-only; numeric hunk overlap and W20D-specific `--3way` conflict regions are zero: [`pr-intersections.json`](results/pr-intersections.json). The self-excluded [`W20D_CHANGES.patch`](W20D_CHANGES.patch) applies cleanly to W20C base and reproduces every non-self-excluded staged blob: [`patch-verify.json`](results/patch-verify.json).

## 4. MAIN, branch and Writer Lease

Local HEAD had reset again to `d2f77cb…` with W16–W20C files modified/untracked and no upstream. Before reattachment, all 5121 remote W20C blobs were compared byte-for-byte with local worktree bytes: 5121/5121 matched, 0 missing/mismatch/extra. `git reset --mixed origin/arena/c13e3c10-auditrepo` and upstream reattachment restored HEAD `db6f2adf…`; no global clean or force-push was used. A shallow `origin/main` graft prevented merge-base resolution, so `git fetch --unshallow origin` restored the parent `d2f77cb…` locally without changing refs or MAIN.

Current MAIN is `c4306861d2d6da31cc1f8eb25ef239fbea2739f5` after PR #764 merged; PR #762 is `BEHIND` but `MERGEABLE`. Native `git merge-tree --write-tree --messages` of a temporary commit for the staged W20D tree against the actual MAIN is clean: [`main-integration.json`](results/main-integration.json). The final exact-HEAD recheck is performed after the real W20D commit and reported in the PR, because self-excluded receipts/manifest cannot contain their own final tree. No rebase, force-push, merge, direct MAIN write or second writer lane was used. State receipt: [`state.json`](results/state.json).

## 5. Preserved boundaries

W19 causal attribution remains `NOT_TESTED`; `12.5×` remains `POLICY_REPLAY_ONLY`; real-agent empirical validation remains `PENDING` with 0 valid submissions; W18 independent acceptance remains incomplete; official Playwright Firefox remains `BLOCKED`; WebKit point 05 `PARTIAL`, point 08 `PENDING`; full online W13 restore and real bwrap/browser E2E remain `NOT_TESTED`. Exact-head CI is a gate of this single delivery, not a stop for independent mission work. The independent positive W13 recovery does not establish product acceptance, full Runtime Manager restore or independent integrator certification.

## 6. Reproduction

```bash
python3 verification/arena-w20d-cleanup-identity-2026-12-15/run_all.py
python3 verification/arena-w20d-cleanup-identity-2026-12-15/check_pr_intersections.py
python3 verification/arena-w20d-cleanup-identity-2026-12-15/verify_patch.py
python3 verification/arena-w20d-cleanup-identity-2026-12-15/record_main_integration.py
python3 verification/arena-w20d-cleanup-identity-2026-12-15/run_check_summary.py
python3 verification/arena-w20d-cleanup-identity-2026-12-15/build_manifest.py
python3 -m unittest discover -s verification/arena-w20d-cleanup-identity-2026-12-15/scripts -p 'test_*.py' -v
python3 scripts/validate_audit_repo.py
git apply --check verification/arena-w20d-cleanup-identity-2026-12-15/W20D_CHANGES.patch  # from clean W20C base
```

Final machine-readable summary: [`check-summary.json`](results/check-summary.json), [`manifest.json`](manifest.json). No merge or product acceptance claim is made.

## W20E dated correction — W20D cleanup design superseded

Independent controls `7747957161` and `7748043186` showed that even W20D's `fstat`/`lstat`-guarded pathname cleanup had a post-check unlink TOCTOU in a writable shared parent, and that the `atexit` callback still closed a numeric fd after `write_receipt_safely()` had transferred/closed it. W20E therefore supersedes the W20D design: no pathname reservation artifact, no `atexit` callback, one live descriptor owner, atomic `O_EXCL|O_NOFOLLOW` creation in a pinned parent, and no pathname unlink. The active [`scripts/test_cleanup_identity.py`](scripts/test_cleanup_identity.py) received an additive W20E correction and still passes six controls; two new fd-reuse controls live in W20E. `run_all.py`, `W20D_CHANGES.patch`, `manifest.json` and all `results/*.json` in this package remain historical artifacts and are not rerun or rewritten. The active entrypoint is [W20E `run_all.py`](../arena-w20e-descriptor-ownership-2026-12-15/run_all.py).

The statement above that real bwrap/browser E2E remains `NOT_TESTED` is also corrected for one narrow result: independent control `7749037021` gives a real external bubblewrap 9/9 PASS (`VERIFIED_SESSION_SPECIFIC`) on exact W20D HEAD. It is not a browser launch, WebKit internal sandbox or full browser acceptance; WebKit point 05 remains `PARTIAL`, point 08 `PENDING`. See [W20E REPORT.md](../arena-w20e-descriptor-ownership-2026-12-15/REPORT.md).
