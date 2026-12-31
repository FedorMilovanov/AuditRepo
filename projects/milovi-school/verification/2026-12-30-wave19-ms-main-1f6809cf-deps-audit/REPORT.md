# Wave 19 Audit — `Milovi_School` (`main@1f6809cf`) Blocking `npm audit` CI Gate

- **Date:** 2026-12-30
- **Product repo:** `FedorMilovanov/Milovi_School`
- **Verified Product `main` SHA:** `1f6809cf65ce300abbd76d907190cb3cb3f24cf3`
- **Automated witness:** `audit_wave19_ms_deps.mjs` → `evidence/wave19-ms-deps.json`

## Key Findings on `main@1f6809cf`

1. **`MS-DEPS-AUDIT-BLOCKER-001` (ADMITTED — `+1 direct`):**
   - `package.json` defines `"audit:security": "npm audit --audit-level=moderate"`, which is enforced as a blocking step across **4** workflows: `.github/workflows/ci.yml:68` (`validate`), `.github/workflows/deep-polish-audit.yml:48` (`audit`), `.github/workflows/gallery-quality.yml:110` (`Source, build and browser contracts`), and `.github/workflows/deploy.yml:49`, plus guarded by `repository-hygiene.yml:62`.
   - Running `npm audit --audit-level=moderate` directly on `main@1f6809cf` fails (`exitCode: 1`) with **16 vulnerabilities (`12 moderate`, `4 high`)** across 4 root chains:
     - `domutils <=4.0.2` (`GHSA-42h4-gpjh-8xhf`, `GHSA-67qx-9g9r-35qr` + 4 moderate) → `css-select` → `svgo` → **`astro`** (`high`),
     - `postcss-selector-parser <6.1.6` (`GHSA-67xj-gfww-g738`, `moderate`) → `@tailwindcss/typography`,
     - `minimatch <11.0.25` (`GHSA-p9q2-3w37-w9wr`, `moderate`) → `eslint` / `@eslint/config-array` / `eslint-plugin-jsx-a11y`? (`typescript-eslint` stack),
     - `semver <6.3.2` (`GHSA-rfgr-cjwv-66j6`, `moderate`).
   - **Real PR blockage observed on GitHub:** ALL recent PRs fail on this gate:
     - `PR #102` (`fix(ci): remove unavailable Dependabot labels`): `validate` fails at `Audit dependencies at moderate severity` (`51603784884`), `audit` fails at `Run focused source guards` (`51603785058`).
     - `PR #99` (`deps(actions): upload-pages-artifact`): `validate` (`50739452562`) and `audit` (`50739452714`) fail on the same steps.
     - `PR #98` (`deps(npm)` 7 updates): fails `validate`, `audit`, `Source, build and browser contracts`, and `Publish gallery quality status` (`50734073560`, `50734073585`, `50734073618`), as the 7-package Dependabot batch leaves `astro`/`svgo`/`domutils`/`minimatch`/`semver` vulnerable.

## Matrix Disposition

- **Admitted:** `MS-DEPS-AUDIT-BLOCKER-001` (`+1 direct`).
- **Active work units:** `2 → 3` (`3` direct defects: `MS-RECIPE-CONTRACT-PARITY-001`, `MS-SEO-METADATA-001`, `MS-DEPS-AUDIT-BLOCKER-001`).
