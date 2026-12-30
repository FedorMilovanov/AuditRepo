# Wave 16 Exact-Main Reverify (`Milovi_Cake` `main@5db70778f8d4fa2906fd7b2798c20b21bcb3a259`, 2026-12-30)

## Summary

Reconciled `projects/milovi-cake/verified/MASTER_BUG_MATRIX.md` from the superseded `2026-12-10` snapshot (`PR #227 Draft f6d1795d`) to exact Product `main@5db70778f8d4fa2906fd7b2798c20b21bcb3a259` (`PR #258`, merged `2026-12-28T00:02:54Z`).

Active matrix arithmetic remains **2 units** (**0 direct defects, 0 improvements, 0 residuals, 1 system verification lane `MC-ANALYTICS-ORIGIN-001`, 1 owner decision `MC-GSC-PRODUCT-SEMANTICS-001`**); no unverified closures or speculative admissions were introduced.

## Key Reverified Facts (`main@5db70778f8d4fa2906fd7b2798c20b21bcb3a259`)

1. **Supersession of 2026-12-10 PR queue:**
   - `PR #227` (`fix/corporate-messenger-visual-loop`) merged `2026-12-12T07:01:07Z`; subsequent PRs `#228`–`#258` merged through `2026-12-28`.
   - Open PRs on `2026-12-30`: `#260` (`deps(npm): bump the npm-safe-updates group with 3 updates`), `#259`, `#253`.
   - Latest hosted `main@5db70778` runs (`Deploy to GitHub Pages`, `Production Smoke`, `Lighthouse`, `Repository hygiene`, `IndexNow notification`) all report `success`.
2. **Local static & contract execution on exact `5db70778` source (`audit_wave16_mc_facts.mjs`):**
   - **13/13** non-browser static/security audits PASS (`audit:js`, `audit:analytics`, `audit:a11y`, `audit:release`, `audit:ip-copy`, `audit:hero-assets`, `audit:video-schema`, `audit:video-sitemap`, `audit:prigorody`, `audit:prigorody-uniqueness`, `audit:prigorody-sitemap`, `audit:sitemap-lastmod`, `audit:security` = `0 vulnerabilities`; `npm run audit` also completed cleanly).
   - **166/166** Python contract tests (`scripts/run_contract_tests.py`) + **34/34** Node SW/precache contracts (`tests/service-worker-cache.contract.cjs`, `tests/precache-namespace.contract.cjs`) PASS; `tests/pages-browser-inventory.contract.cjs` requires installed `@playwright/test` in `node_modules` and was not run in the bare checkout.
3. **Active units verified current:**
   - `MC-ANALYTICS-ORIGIN-001` (`SYSTEM`): `js/consent-analytics.js` still enforces `var productionOrigin = location.origin === 'https://milovicake.ru';` across initialization, LCP, goal transport, and `ga-disable` (`lines 14, 123, 169, 222, 535, 557`), backed by `npm run audit:analytics` and `tests/analytics-origin.spec.js`. Closed only upon settled canonical GA4 `hostName` inspection.
   - `MC-GSC-PRODUCT-SEMANTICS-001` (`OWNER DECISION`): `index.html` JSON-LD `ItemList` on `5db70778` emits `6` `Product` items (`2` with `Offer`: *Бенто-торт*, *Меренговый рулет*; `4` without `Offer`: *Бисквитный торт на заказ*, *3D Торт*, *Пирожное Павлова*, *Капкейки на заказ*; `0` `aggregateRating`). Remains an owner/GSC decision.

## Evidence & Reproducibility

- Fact extractor: [`audit_wave16_mc_facts.mjs`](audit_wave16_mc_facts.mjs)
- Evidence JSON: [`evidence/wave16-mc-facts.json`](evidence/wave16-mc-facts.json)
