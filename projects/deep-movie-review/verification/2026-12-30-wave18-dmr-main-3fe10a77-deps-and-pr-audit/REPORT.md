# Wave 18 Audit — `DeepMovieReview` (`main@3fe10a77`) Dependencies & PR Blocking Gates

- **Date:** 2026-12-30
- **Product repo:** `FedorMilovanov/DeepMovieReview`
- **Verified Product `main` SHA:** `3fe10a77fac158440652f0cd7a3960dca8fb4a06`
- **Automated witness:** `audit_wave18_dmr_facts.mjs` → `evidence/wave18-dmr-facts.json`

## Key Findings on `main@3fe10a77`

1. **`MOVIE-DEPS-AUDIT` (ADMITTED — `+1 direct`):**
   - `.github/workflows/ci.yml:67,70` runs `npm audit --audit-level=info` and `npm audit --omit=dev --audit-level=info` inside the required `app-shell` job.
   - Executing both commands directly against `main@3fe10a77` `package-lock.json` fails (`exitCode: 1`):
     - **`npm audit --audit-level=info`**: **11 moderate** advisories:
       - `semver` (`GHSA-rfgr-cjwv-66j6`, CVSS 6.2, `>=6.0.0 <6.3.2 || >=7.0.0 <7.8.6`): root `node_modules/semver@6.3.1` (`dev`), `node_modules/@guidepup/setup/node_modules/semver@7.8.5` (`dev`), and `node_modules/sharp/node_modules/semver@7.8.5` (`prod`, `optional`).
       - `minimatch` (`GHSA-p9q2-3w37-w9wr`, CVSS 5.9, `>=11.0.0 <11.0.25`): `package.json` explicitly pins `"overrides": { "minimatch": "11.0.10" }`, holding `node_modules/minimatch@11.0.10` and propagating 10 moderate entries (`minimatch`, `eslint`, `@eslint/config-array`, `eslint-plugin-jsx-a11y-x`, `typescript-eslint`, `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, `@typescript-eslint/type-utils`, `@typescript-eslint/typescript-estree`, `@typescript-eslint/utils`).
     - **`npm audit --omit=dev --audit-level=info`**: **1 moderate** advisory (`sharp/node_modules/semver@7.8.5`).
   - **Real PR impact:** `app-shell` (`Audit all locked dependencies`) already blocks `PR #186` (`MOVIE-PDF` fix candidate, run `51703002889`), `PR #188` (`production-dependencies`), and `PR #177` (`development-dependencies`). Meanwhile open `PR #187` (`05c7d3cb`, draft) and `PR #189` (`100976dc`) patch only `semver` (`6.3.1 → 6.3.2`, `7.8.5 → 7.8.6`), leaving `overrides.minimatch: "11.0.10"` intact (and both PRs also fail `Native iOS Safari` in CI).

2. **Reconciliation of existing active rows (`main@3fe10a77`):**
   - Pure-Node lock/workflow contracts (`tests/lock-libc.test.mjs`, `tests/package-lock-root-contract.test.mjs`, `tests/workflow-security-contract.test.mjs`) pass (`12/12`).
   - `MOVIE-EVIDENCE` (`evidence-reliability.ts`), `MOVIE-READER` (`film-registry.ts`, `article-view.tsx`), and `MOVIE-PDF` (`inspect-reading-pdf.py`) remain present on `3fe10a77`.
   - `MOVIE-INTEGRATION` refreshed for open PRs `#186`, `#187`, `#188`, `#189` (`Native iOS Safari` failing on `#186`/`#187`/`#188`/`#189`; `Actual AT (windows-2022)` also failing on `#189`).

## Matrix Disposition

- **Admitted:** `MOVIE-DEPS-AUDIT` (`+1 direct`).
- **Active work units:** `4 → 5` (`4` direct + `0` improvements + `0` residual + `1` system).
