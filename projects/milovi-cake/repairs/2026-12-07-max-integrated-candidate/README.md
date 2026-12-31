# Combined technical repair candidate — MAX SOLO

- Exact Product baseline: `1187c37b536bfe0d93407fa91d7660fffd3f62da` (merged #217).
- AuditRepo baseline: `5fbc712b226745bccfb24d2e7577d97e3606673a`.
- Patch Git blob: `debe63fde83a120fd14433287068a8a659d8adc2`; 137120 characters, 25 distinct files.
- Source receipts: [Product #218](https://github.com/FedorMilovanov/Milovi_Cake/issues/218), B1/B2/B3/C1/C2/C3a/C3b/D1/D2a. This is a combined handoff, not a Product commit or deployed release.

## What was actually verified

Read exact stored source deltas, compose shared package.json, Cake Sanity, Deploy, SW browser test and README; use B3's strict Playwright flags once rather than B2+B3 duplicated flags. Rebase over the new setup-node v7.2.0 pin; retain #217. Read the resulting patch Git object back and reconstruct all 25 file outputs against exact current Product source in two independent batches: all old line contexts and hunk counts matched, both deleted files empty, package.json parses, strict flags unique. No full checkout git apply, full QA, real browser runs or hosted acceptance performed. Previous isolated control evidence belongs to original individual candidates, not a new combined acceptance.

Two deliberate additional integration changes: deploy concurrency group scoped by ref (rejected non-main manual runs must not cancel canonical main run); remove shared IndexNow pending slot (late old trigger must not cancel newer pending delivery). Both require real scheduling/negative control verification; no atomicity claim for remote POST. README reconciled with removal of branch cleanup and Deep Polish workflow and separate IndexNow. No new Product dependencies; protected js/main.js and package-lock.json unchanged. A1 protected cart-key repair, A2 owner capacity decision, missing exact W525 strict pair patch excluded. D2a remains legacy_unverified.

## Single authorized integration lane

1. Download integration.patch (raw). Check clean complete Product checkout, exact base SHA, git apply --check then apply. If base advanced, rebase semantically; do not overwrite new work. Do not apply old constituent patches again.
2. Run isolated B1/D1 tests, full precommit QA per AGENTS, strict Playwright negative controls, actual 30/30 exact Pages browser checks and 32 real before/after screenshots. Preserve seven required checks, artifact identity, deploy and live smoke; verify IndexNow independently, ensure no stale or lost delivery. No bypass or protection change.
3. Commit only after mandated checks. Hosted exact candidate/merge and production verification remain mandatory. If DNS/browser restriction prevents full QA, hold Product commit. Do not add more speculative candidates solely to increase progress count.
4. Restore W525 from original artifact, verify exact hash and run bounded three-route trace only after strict pairing; resolve owner commercial policy and protected edit authorization separately.

## Scope

- `scripts/production_release_smoke.py`
- `tests/test_production_release_smoke_contract.py`
- `package.json`
- `.github/workflows/deploy.yml`
- `.github/workflows/indexnow.yml`
- `docs/PRIVACY-RELEASE-CONTRACT.md`
- `.github/workflows/cake-sanity.yml`
- `.github/workflows/deep-polish-audit.yml`
- `README.md`
- `.github/workflows/branch-cleanup.yml`
- `playwright.config.js`
- `tests/cart-pricing.spec.js`
- `tests/lead-handoff.spec.js`
- `tests/landing-smoke.spec.js`
- `tests/protected-interactions.spec.js`
- `tests/video-posters.spec.js`
- `tests/service-worker.spec.js`
- `tests/a11y-catalog-nojs.spec.js`
- `tests/tablet-header.spec.js`
- `scripts/run_pages_browser_smoke.cjs`
- `sw.js`
- `tests/service-worker-cache.contract.cjs`
- `.github/workflows/lighthouse-trace.yml`
- `.github/workflows/menu-visual-proof.yml`
- `scripts/menu_visual_proof.cjs`

No new production or user impact claim. Current evidence/counters remain in existing MASTER and CLOSURE_LEDGER; this folder is an executable repair handoff, not a second registry.
