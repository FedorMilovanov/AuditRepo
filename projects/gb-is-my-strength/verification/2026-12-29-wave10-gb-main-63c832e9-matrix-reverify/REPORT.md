# Wave 10 Matrix Drift Audit — `gb-is-my-strength` (`main@63c832e9`)

- **Date**: 2026-12-29
- **Product anchor**: `FedorMilovanov/gb-is-my-strength` `main@63c832e926de6eacf8ea929f5be7c4dacd225cb5` (`PR #2616`: `fix(release): restore service-worker promotion`)
- **Automated witness**: `audit_wave10_gb_facts.mjs` → `evidence/wave10-gb-facts.json`
- **Hosted CI & Deploy witnesses on `63c832e9`**:
  - `Deploy to GitHub Pages` run `52553050977` (`2026-12-29T15:30:50Z`): **`completed/success`** (`Build and validate immutable release candidate` = `success`, `Promote exact readiness candidate` = `success`), creating `github-pages` deployment `8935275636`.
  - `PR #2616` (`63c832e9`): all executed checks green (`Candidate Merge Gate`, `Browser contract`, `Home Chromium WebKit contract`, `Chromium + Firefox + WebKit Reader controls and real-asset contracts`, `public-surface-browser-matrix`, `exact-pins`, `head-asset-authority`, etc.).

## Verified matrix changes on `main@63c832e9`

1. **`SYS-MAIN-LIVE-PROMOTION-PIPELINE-STALLED` (NARROWED — pipeline unblocked at `63c832e9`)**:
   - The 7-head failure chain (`fcf0510df`..`6bc57ac4`) was caused by `sw.js` byte changes without advancing `CACHE_VERSION` (`gb-v264-reader-w57-candidate-20261217`), rejected fail-closed by `sw-release-generation-preflight.mjs`.
   - `PR #2616` (`63c832e9`) advanced `CACHE_VERSION` across `sw.js`, `migration/sw-cache-version-baseline.json`, and `data/offline-route-matrix.json` to `gb-v265-production-recovery-20261227`, wired `scripts/sw-generation-source-audit.mjs` into `deploy-candidate-contract.yml`, synchronized `36/36` `sw.js`↔`asset-version.js` pairs (`0` mismatches), passed `node --test scripts/release-pipeline-contract-test.mjs`, and **passed `Deploy to GitHub Pages` run `52553050977`** (including `Promote exact readiness candidate`).
   - Remaining closure boundary: direct external readback of `https://gospod-bog.ru/release/current.json == 63c832e9` (not reachable from the egress-restricted sandbox).
2. **`GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` (NARROWED — source fix landed on `main@63c832e9`)**:
   - `PR #2616` integrated the `#2575` repair into `css/floating-cluster.css`: `[data-gill-v16] .font-step { min-width: 44px; min-height: 44px; ... }`, `[data-gill-v16] .gill-settings-overlay .toc-sheet__handle { --gill-sheet-handle-height: 28px; flex: 0 0 28px; }`, and `.font-track { height: 48px }`.
   - As `audit/evidence/arena-recovery-2026-12-27/README.md` notes, Firefox/WebKit and real Gill mobile native-tap coverage (`320/390/430` on two parts) remain open for closure.
3. **`GBS-SUMMARY-MICROHEADING-READABILITY` (NARROWED on `main@63c832e9`)**:
   - `css/site.css:172,174` defines `--summary-heading-font-size: 12px`, `line-height: 1.35`, `letter-spacing: .14em` for `.summary-card__head`; `67` `.astro`/`.mdx` files in `src/` now carry `summary-card__head` (including `AntisovetovBody.astro` + 9 Pastor `.mdx` files integrated by `#2616` from `#2580`, alongside `scripts/reader-summary-first-paint-browser-contract.mjs`).
   - Only `12` `src/` files with literal `class="summary-card"` still omit `summary-card__head` (`DiotrophesDraft.astro`, `FaithfulWitnessSupplement.astro`, and `10` Baptist `.mdx` sources); full 50-route `390/1280` Light/Dark parity remains open.
4. **`SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` (re-measured on `main@63c832e9`)**:
   - `css/floating-cluster.css` `@layer` coverage increased from `10.2%` to **`10.4%`** (`24,555` layered chars, `523/524` `!important`, `3` layer blocks); `css/home.css` (`35.3%`, `52/52`) and `css/site.css` (`18.0%`, `200/200` with `--ceiling=200`) unchanged.
5. **`SYS-DEPENDENCY-ADVISORY-LIFECYCLE` (open fix candidate noted)**:
   - Open `PR #2630` (`fix(deps): close parse5 and svgo-chain advisories (parse5 8.1.1 + patched overrides)`) is awaiting merge; scheduled `52306975619` failure still stands on `main`.
