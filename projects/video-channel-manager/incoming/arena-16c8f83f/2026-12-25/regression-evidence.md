# VCM-RETRY scoped sub-defect - real Windows regression evidence (2026-12-25)

## What was fixed (and what was NOT)

Fixed (isolated sub-defect only): in `telegram_transport._api_call` the read-only (non-mutation) path read `retry_after` solely from the JSON body `parameters`; a `Retry-After` delivered only in the HTTP response header of a 429 was silently dropped (`retry_after_seconds=None`). The fix parses a non-negative whole-second header value when the body carries none; mutation responses keep the stricter body-only rule.

NOT fixed here (VCM-RETRY remains OPEN): V6 retryable-loss after 429/ConnectTimeout; the report treating safe pending as undefined.

## Execution environment

- Real Windows host (Arena local bridge executor, FullUser mode), date 2026-12-25, Python 3.11.9.
- Source base: video-channel-manager main `7d50c9b1d980301b5c1964e8fcdae6208538f759` (blobless fetch + git read-tree; only the 8 import-closure module files materialized via GitHub contents API - no sparse-clone bug).

## Regression: old code vs fixed code

Test file: `tests/test_vcm_retry_after_header.py` (2 tests: header-only 429 -> retryable + 120s; 503 without Retry-After -> retryable + None).

### Old code (unpatched base): OLD_EXIT=1

```
FAILED tests/test_vcm_retry_after_header.py::test_read_only_429_honors_header_retry_after - AssertionError: assert None == 120 (retry_after_seconds lost)
1 failed, 1 passed in 0.39s
```

### Fixed code (patch applied): NEW_EXIT=0

```
..                                                                       [100%]
2 passed in 0.26s
```

## Commit, push, PR (real push via Windows keyring)

- Branch: `fix/vcm-readonly-retry-after-1798159885` @ `9f2a595ea1a85873cd3b708bc6f8e155ef90da42`
- Push mechanism: `git -c credential.helper=!gh auth git-credential push` (Windows gh keyring; GH_TOKEN/GITHUB_TOKEN env absent, refused if present; account FedorMilovanov).
- Remote SHA verified independently: `git ls-remote` = `9f2a595ea1a85873cd3b708bc6f8e155ef90da42`; GitHub API ref = `9f2a595ea1a85873cd3b708bc6f8e155ef90da42`.
- PR: https://github.com/FedorMilovanov/video-channel-manager/pull/1416 (against main; supersedes closed junk PR #1415 whose branch was an empty tree; the junk remote branch fix/vcm-readonly-retry-after-1798156864 was deleted during this run).
- Diff: src/video_channel_manager/telegram_transport.py | 12 ++++ ; tests/test_vcm_retry_after_header.py | 65 +++++ ; 2 files changed, 77 insertions(+)

## Signed result

- Bridge task: FedorMilovanov/arena-local-bridge issue #225, nonce arena-accept-96d-vcm-source-fix-ff7f1ff76021492e6e41ab92, Status COMPLETED, exit 0, ECDSA P-521 signature VALID.

## Boundary statements

- No provider dispatch, no publication authority, no live-send claim.
- VCM-RETRY whole-defect status: OPEN (scoped sub-defect fixed only).
