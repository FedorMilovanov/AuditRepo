# Closure Ledger — video-channel-manager

Append compact verification/repair wave outcomes here.

## Entry format

```md
## YYYY-MM-DD — title
- Scope:
- Signal class: Product / harness / control-plane / environment / historical
- Exact anchor:
- Result: closed / absorbed / stale-invalid / parked-risk / remaining
- Source-repo evidence:
- Regression witness:
- Live evidence: required+obtained / not required / not claimed
- Detailed evidence: optional
```

## 2026-12-09 — Charnock recovery and public-readback repository closure
- Scope: `VCM-SENT-RECOVERY`, `VCM-PUBLIC-READBACK` only; remaining BACKLOG and CATALOG unchanged.
- Signal class: Product; verified-source / verified-runtime (isolated regression and hosted CI).
- Exact anchor: [Product merge b6904f16](https://github.com/FedorMilovanov/video-channel-manager/commit/b6904f1610d8e0996d3701be8748a37522f77c41), tree `bc5a40f4d4a7368ff64b20906153935695cdf4bb`; current Product main `58fb106c99a3bcf25930839e7393e4fd70eb20cc` differs only in the unrelated YouTube viewer-replies runbook. All six current main push workflows successful.
- Result: closed — scoped repository implementation, not provider rollout. Reconcile exact saved receipt across runner/day under the existing approved recovery contract; GET-only reconciliation, pre/post receipt integrity and duplicate replacement identity guard. Public evidence requires exact parsed target-widget href and unambiguous owner-deletion proof, rejecting inert/hidden markup and arbitrary HTTP 200 placeholders.
- Source-repo evidence: [PR #1212 merged](https://github.com/FedorMilovanov/video-channel-manager/pull/1212); [post-merge CI 48220570573](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48220570573), 7/7 jobs, 6320 Python 3.11 tests passed, 1 skipped, 13 subtests, all 345 coverage floors and mypy files; [current main CI 48231258430](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48231258430) successful.
- Regression witness: `tests/test_lordchrist_charnock_reschedule.py` next-day new runner without resend, exact receipt mutation and cross-receipt identity negatives, exact href/owner-deletion/inert widget cases. [Independent SUPER MAX GLOBAL W30](https://github.com/FedorMilovanov/video-channel-manager/pull/1212#issuecomment-7538029338): 17/17 structural fixtures with Chromium, all six original false-positive cases rejected. This witness is bounded to structural HTML, not computed CSS or live provider.
- Live evidence: not claimed; provider rollout separately gated, current ledger has no outstanding sent receipt, existing disabled recovery/release approvals preserved; no send authorization, no protected state mutation. No terminal PRODUCT ZERO claim.
- Detailed evidence: [W01 original reproduction](../verification/2026-12-08-publication-reliability.md) and [closure handoff](https://github.com/FedorMilovanov/AuditRepo/pull/686#issuecomment-7540139110).

## 2026-12-09 — Backlog coverage repository closure
- Scope: `VCM-BACKLOG-COVERAGE` only; CATALOG remains active.
- Signal class: Product; verified-source / verified-runtime.
- Exact anchor: [Product merge 8170c3ba](https://github.com/FedorMilovanov/video-channel-manager/commit/8170c3bac9ebb8eef258ff08f2c37f94d823d1ee), tree `651455b25008a17de43167bfeaa6e407cec0960d` identical to certified candidate `2173612f9bbfea428ac85c5a52834221b1deebac`.
- Result: closed — scoped read-only reporting implementation. Expired calendar slots counted separately; adjacent lane ledgers retain ambiguous/blocked/retired records and diagnose malformed input; strict JSON duplicate identity and schema checks. No send or scheduling authority.
- Source-repo evidence: [PR #1211 merged](https://github.com/FedorMilovanov/video-channel-manager/pull/1211), [post-merge CI 48283626496](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48283626496), 7/7 jobs and all six main workflows PASS; Python 3.11: 6334 passed, 1 skipped, 13 subtests, mypy 345 files, 345 coverage floors met (90.42%).
- Regression witness: `tests/test_lordchrist_telegraph_backlog.py` covers malformed records, duplicate JSON keys, absent ledgers and calendar expiry/HOLD. [Independent ASTRO baseline](https://github.com/FedorMilovanov/video-channel-manager/issues/997#issuecomment-7506459910); [native candidate runtime](https://github.com/FedorMilovanov/video-channel-manager/pull/1211#issuecomment-7541495069), author-side exact Windows run with 462 verified source blobs and three pinned state refs: 14/14 complete adjacent sources, 185/185 entries conserved (61 published, 105 pending, 16 blocked, 2 ambiguous, 1 retired), primary 11 published / 7 calendar-owned, four expired slots without approval, zero proposals. Independent baseline and distinct verification methods, not a separate final agent approval. [Proportionate admission decision](https://github.com/FedorMilovanov/video-channel-manager/pull/1211#issuecomment-7547931830).
- Live evidence: not claimed; no provider dispatch, state change, or release approval. No terminal PRODUCT ZERO claim.
