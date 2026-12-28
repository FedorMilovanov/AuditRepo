# Reader/W57 evidence package — Product `b9f10dd8`

This is a **historical local production-like build/browser snapshot**, not a current-main test, deployment witness, or owner approval. Product source anchor: `b9f10dd8ce787dfea1adcc1eb8e48e0a6ac7b6c0`; runtime: Node 22.23.4, Playwright 1.62.1, Headless Chromium 143.0.7499.0. Firefox/WebKit were not run locally. Product source and tests were not changed by this evidence run.

## Current status and scope

The current API/readback and evidence-quality classification are in [WITNESS’s reconciliation report](../../2026-12-10-w57-evidence-quality-reconciliation.md); that report supersedes the volatile Product status and acceptance claims below older snapshots in the historical candidate audit. Product `main` returned `475e575d387399f5a846abfe44b98f1610378f2d`. The owner-approved comparison image is available there at [`gill-owner-accepted-comparison-2026-12-20.png`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/475e575d387399f5a846abfe44b98f1610378f2d/research/reader-w57-pilot/references/gill-owner-accepted-comparison-2026-12-20.png); its SHA-256 matches the owner’s exact-head comment. This reference/approval is for the accepted candidate head; it is **not** proof of visual parity on later Product `main` or of current live bytes. The Pages promotion for this main SHA failed before deploy, so no live release acceptance is claimed; run and deployment details are in the reconciliation report.

## Primary exact-b9 results

- `reader-controls-a11y-browser-contract.json/.md`: 82 cases, 597 checks, 597 pass, 0 failures.
- `series-layout-browser-summary.json`: 98/98 Chromium checks across seven series families and two landings, including 1121/1359/1360 px.
- `targeted-breakpoint-quiz-audit.json`: 47 checks, 0 failures, 34 screenshots; real rightmost-label touch probes at 375/390/414/430 px, ReaderState/anchor checks, and final-article-tail checks.
- `series-quiz-handoff-chromium.json`: 42/42 Chromium checks, including the final Analytics card above the open quiz dock at 900 px and 500 px desktop heights.
- `w57-chromium-visual-qa-report.json`: 20 scenes, 22 original capture labels, 21 retained screenshots, 0 findings and 0 failures. The second 1440×900 alias was byte-identical and is intentionally omitted; see `screenshot-canonicalization.md`.
- `screenshots/`: 34 targeted + 21 W57 JPEGs. All 55 are distinct by SHA-256 and decode successfully. `evidence-manifest.json` binds the 87 package files other than the manifest by relative path, size and SHA-256.

## Historical claims that are not raw-log-auditable here

The earlier 28/28 Play/rate result and 29/41 share/print reproduction have no raw `.log` in this package. Keep them as prior-audit summaries, not independently inspectable per-case results. The share result is historical b9 evidence, not a current Product failure. Do not infer current owner disposition from either count.

The seven files in `harness/` are source snapshots/wrappers, **not a self-contained runner**: they assume the exact Product checkout layout, local `dist`, Product helper scripts, Node/Playwright dependencies and expected script names. `node --check` establishes syntax only. Re-running Product browser scenarios requires the exact Product source/build and a supported browser environment; this AuditRepo package alone cannot replay them.

## Reproduce the package-integrity audit

This offline command verifies the immutable AuditRepo `main`/#786 snapshots, all manifest rows, JSON parsing, JPEG signatures/uniqueness, result summaries and the predicted merge tree. It does not run the Product browser suite or contact the Product site:

```bash
python3 projects/gb-is-my-strength/reverify/tools/verify_w57_evidence.py \
  --main 951e8c590e468d401fd2b0b128e3b997e92968ba \
  --candidate 3ffbe1c6d7ba200e278faf5678b2474b225f485d
```

The older `product-pr-*-rollup.json`, `product-live-status-refresh.json`, checkpoint and workflow snapshots are **time-bound historical API records**. Query current GitHub state before making a current-status, owner-acceptance, or release claim.
