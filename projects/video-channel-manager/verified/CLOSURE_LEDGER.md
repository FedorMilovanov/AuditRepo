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

## 2026-12-09 — Catalog identity repository closure
- Scope: `VCM-CATALOG-IDENTITY`, final finding from W01 original four-defect audit; not a claim that all Product operational work is finished.
- Signal class: Product; verified-source / verified-runtime (hosted regression suite).
- Exact anchor: [Product merge 8ee76026](https://github.com/FedorMilovanov/video-channel-manager/commit/8ee76026a4485ca10460bd973428b796c240bf67), tree `3f3834ace3b0b352c3c5a10f696df866fcaa24cf` identical to certified candidate `73df6711030d9678cec140b706a2af44f5e1315e`.
- Result: closed — candidate matches no longer establish reviewed video identity, placement/text authority or confirmed coverage; catalog membership and consumer plan validation bound to reviewed mappings, fail closed on legacy/tampered evidence. Reviewed renamed positive preserved.
- Source-repo evidence: [PR #1213 merged](https://github.com/FedorMilovanov/video-channel-manager/pull/1213), [postmerge CI 48307309021](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48307309021), 7/7 jobs and all six main workflows PASS; Python 3.11: 6342 passed, 1 skipped, 13 subtests, 345 mypy files and 345 coverage floors (90.44%).
- Regression witness: [independent ASTRO baseline](https://github.com/FedorMilovanov/video-channel-manager/issues/774#issuecomment-7506496905), [independent final source acceptance W22](https://github.com/FedorMilovanov/video-channel-manager/pull/1213#issuecomment-7550063176), exact candidate CI 48285551778. Negative cases unknown/equal duration with conflicting descriptions, rehashed old membership, unreviewed operations and duplicate target; positive renamed reviewed identity. Independent review was source review plus hosted CI, not a fresh local native run.
- Live evidence: not claimed; no VK writes or release permission; actual historic 164-source catalog reconciliation remains a separate owning issue #774. Zero rows in this W01 defect matrix is not terminal PRODUCT ZERO or closure of unrelated operational issues.

## 2026-12-12 — VCM delivery consolidation

- Scope: [10 December evidence](../verification/2026-12-10-publication-delivery-wave2.md) → [ASTRO verification](../verification/2026-12-12-astro-delivery.md). Product 2da4952af8a6bb0b88e62da7e2395ba49734f61f. Earlier counts retain their original cohorts.
- VCM-HISTORICAL-CRON closed by [#1222](https://github.com/FedorMilovanov/video-channel-manager/pull/1222), historical schedule removed. VCM-BACKLOG-TAXONOMY closed for skipped / approval_missing by [#1221](https://github.com/FedorMilovanov/video-channel-manager/pull/1221). Retry classification is separate. [#1235](https://github.com/FedorMilovanov/video-channel-manager/pull/1235) handles non-pristine pending/impossible.
- VCM-CHARNOCK-READBACK original disabled-send coupling removed in the readback branch. Check a sent receipt without POST during recovery acceptance. No claim of live recovery. VCM-WINDOWS-IDENTITY removed as a global decision. [#1009](https://github.com/FedorMilovanov/video-channel-manager/issues/1009) records a bounded S04 clock only. Owner PC remains optional.
- VCM-QUOTE-SPACING-MIGRATION superseded by [#1216](https://github.com/FedorMilovanov/video-channel-manager/pull/1216) and protected rebind fcd63d8a, 23 published / 7 pending. [#1220](https://github.com/FedorMilovanov/video-channel-manager/pull/1220) scoped to QUIZ admission. Quote admission still open. No old receipts changed.

## 2026-12-12 — ASTRO W10

- [Независимая проверка](../verification/2026-12-12-astro-delivery.md#w10) по [запросу MAX](https://github.com/FedorMilovanov/video-channel-manager/issues/997#issuecomment-7647018042). MAIN f07fbff8 содержит #1239. Девять активных строк сохранены. Ожидается push CI, исправления #1240 и #1242, синхронизация #1241 и #1238. Проверки кандидатов не подтверждают публичную доставку.

## 2026-12-25 — VCM-RETRY scoped sub-defect: read-only header-only Retry-After
- Scope: только изолированный поддефект «Generic (read-only) транспорт теряет Retry-After, переданный только в HTTP-заголовке» в telegram_transport._api_call; фасеты V6 retryable-loss (429/ConnectTimeout) и классификация безопасного pending в отчёте остаются открыты — VCM-RETRY целиком НЕ закрыт.
- Signal class: Product; verified-source / verified-runtime (реальный Windows, old-vs-new регрессия).
- Exact anchor: [video-channel-manager 9f2a595ea1a85873cd3b708bc6f8e155ef90da42](https://github.com/FedorMilovanov/video-channel-manager/commit/9f2a595ea1a85873cd3b708bc6f8e155ef90da42), ветка `fix/vcm-readonly-retry-after-1798159885`, [PR #1416](https://github.com/FedorMilovanov/video-channel-manager/pull/1416), base main `7d50c9b1d980301b5c1964e8fcdae6208538f759`.
- Result: remaining — изолированный поддефект исправлен и подтверждён; координированный дефект VCM-RETRY открыт.
- Source-repo evidence: реальный push ветки `fix/vcm-readonly-retry-after-1798159885` в FedorMilovanov/video-channel-manager через Windows keyring (credential.helper=!gh auth git-credential); SHA ветки `9f2a595ea1a85873cd3b708bc6f8e155ef90da42` подтверждён ls-remote и GitHub API; PR #1416 открыт в репозитории источника.
- Regression witness: `tests/test_vcm_retry_after_header.py` на реальном Windows (Python 3.11.9): старый код OLD_EXIT=1 (1 failed, 1 passed in 0.39s; header-only Retry-After терялся, retry_after_seconds=None), новый код NEW_EXIT=0 (2 passed in 0.26s; retry_after_seconds=120). Подписанный результат моста arena-local-bridge issue #225 (ECDSA P-521, signature VALID).
- Live evidence: not claimed; no provider dispatch or publication authority.
- Detailed evidence: [incoming/arena-16c8f83f/2026-12-25](../incoming/arena-16c8f83f/2026-12-25/README.md).
