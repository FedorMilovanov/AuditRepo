# MASTER BUG MATRIX — Milovi School

> SSOT for current verified necessary work only.

## Current state

> **2026-12-30 wave-19 `npm audit` CI-gate audit (`Milovi_School main@1f6809cf65ce300abbd76d907190cb3cb3f24cf3`):** admitted **`MS-DEPS-AUDIT-BLOCKER-001`** (`2 → 3` active direct defects) — `npm audit --audit-level=moderate` (`package.json` `audit:security`) fails on `main@1f6809cf` with **16 advisories (`12 moderate`, `4 high`)** across `astro`/`svgo`/`css-select`/`domutils`, `@tailwindcss/typography`/`postcss-selector-parser`, `eslint`/`typescript-eslint`/`minimatch`, and `semver`, blocking all recent PRs (`#102`, `#99`, `#98`) across 4 CI workflows (`ci.yml`, `deep-polish-audit.yml`, `gallery-quality.yml`, `deploy.yml`). (`audit_wave19_ms_deps.mjs`, `evidence/wave19-ms-deps.json`).

> **2026-12-30 wave-17 exact-main audit (`Milovi_School main@1f6809cf65ce300abbd76d907190cb3cb3f24cf3`):** admitted **2** confirmed direct defects (`MS-RECIPE-CONTRACT-PARITY-001`, `MS-SEO-METADATA-001`) backed by source inspection and pure-Python contract execution (`audit_wave17_ms_facts.mjs`, `evidence/wave17-ms-facts.json`).

| Field | Value |
|---|---:|
| Active work units | **3** |
| Direct current defects | **3** |
| Verified necessary improvements | **0** |
| Narrowed residuals | **0** |
| System verification lanes | **0** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 3

| ID | Current problem | Boundary |
|---|---|---|
| `MS-RECIPE-CONTRACT-PARITY-001` | **OPEN — verified on Product `main@1f6809cf` (2026-12-30 wave-17; fix open in [`Milovi_School PR #94`](https://github.com/FedorMilovanov/Milovi_School/pull/94) `b120ee08`).** `src/data/articles.ts` defines `47` `recipeData` entries, yet `scripts/audit_rendered_content.py:130` checks visible-formula ↔ `Recipe` JSON-LD parity only for `recipe-croissant-poilane` (`1/47`). Consequently, `recipe-pain-au-chocolat` emits contradictory `recipeData` (`PT4H`, `PT18M`, `8-10 пан о шокола`, `12` ingredients with `16` bars at `2` bars/pastry) and `recipe-millefeuille-inverser` emits only `5` summary ingredients (`PT14H`, `6 порций`) plus unverified zero-shrinkage (`«Тесто не деформируется и не сжимается»`) and premature gelatin-setting prose (`src/data/deepContents.ts`). | Integrate/verify `PR #94` (or aligned formula fix) on `main`, expand `scripts/audit_rendered_content.py` rendered `Recipe` JSON-LD parity across all corrected formulas, and pass full exact-head CI (`validate` / `audit:site`). Evidence: `../verification/2026-12-30-wave17-ms-main-1f6809cf-audit/REPORT.md`. |
| `MS-SEO-METADATA-001` | **OPEN — verified on Product `main@1f6809cf` (2026-12-30 wave-17; [`Milovi_School#100`](https://github.com/FedorMilovanov/Milovi_School/issues/100) open; recovers findings from open `AuditRepo PR #811`).** Two live routes carry malformed Russian title/H1/metadata (`recipe-mousse-au-chocolat`: `'Мусс о шокола...'`; `cuisine-brigade`: `'Бригада де кухни: иерархия французского ресторана'` and `'придуманная Эскоффером'`), and `src/data/deepContents.ts` contains the uncited direct quote `«Кухня — это армия», — писал Эскоффер. — «Шеф-повар — это генерал...»`. Independently confirmed false PASS: `python3 scripts/audit_attributed_quotes.py --strict` exits `0` on `main@1f6809cf` because `MIN_QUOTE = 45` drops the `17`-char opening clause and `ATTR_RES` only matches *after* the closing guillemet. | Fix wording/attribution on both existing routes (preserving URLs, categories, images, and `Article` JSON-LD parity) and harden `scripts/audit_attributed_quotes.py` against interpositive/split attributions (`«...», — писал X. — «...»`), then verify build/audit and live metadata parity after owner release. Evidence: `../verification/2026-12-30-wave17-ms-main-1f6809cf-audit/REPORT.md`. |
| `MS-DEPS-AUDIT-BLOCKER-001` | **OPEN — verified on Product `main@1f6809cf` (2026-12-30 wave-19; blocks all recent PRs `#102`, `#99`, `#98`).** `package.json` `"audit:security": "npm audit --audit-level=moderate"` is wired as a blocking step in `ci.yml:68`, `deep-polish-audit.yml:48`, `gallery-quality.yml:110`, and `deploy.yml:49`. Running `npm audit --audit-level=moderate` on `main@1f6809cf` exits `1` with **16 advisories (`12 moderate`, `4 high`)** across 4 root chains (`domutils <=4.0.2` → `css-select` → `svgo` → `astro` [HIGH], `postcss-selector-parser <6.1.6` → `@tailwindcss/typography`, `minimatch <11.0.25` → `eslint`/`typescript-eslint`, `semver <6.3.2`). Already breaks unrelated PRs `#102` (`51603784884`, `51603785058`) and `#99` (`50739452562`, `50739452714`), while `PR #98` (7-package Dependabot bump) also fails all 4 checks (`50734073560`, `50734073585`, `50734073618`). | Update the vulnerable dependency chains (`astro`/`svgo`/`css-select`/`domutils`, `postcss-selector-parser`, `minimatch`/`eslint`, `semver`) in `package.json` / `package-lock.json` so `npm audit --audit-level=moderate` exits `0` and restores green `validate`, `audit`, `gallery-quality`, and `deploy` CI on resulting `main`. Evidence: `../verification/2026-12-30-wave19-ms-main-1f6809cf-deps-audit/REPORT.md`. |

## VERIFIED NECESSARY IMPROVEMENTS — 0

| ID | Needed implementation | Why |
|---|---|---|

## NARROWED RESIDUALS — 0

| ID | Current residual |
|---|---|

## SYSTEM VERIFICATION LANES — 0

| ID | Verified work package | Next boundary |
|---|---|---|

## OWNER DECISIONS — 0

| ID | Missing decision / action | Closure boundary |
|---|---|---|

## Current disposition

`MS-GSC-OWNERSHIP-001` remains closed on 2026-10-28 after Search Console reads and full 166-URL inspection succeeded; robots-based sitemap discovery is live. See [`REVERIFY_877c8f4_2026-10-29_gsc-ownership-closure.md`](../reverify/REVERIFY_877c8f4_2026-10-29_gsc-ownership-closure.md). Active backlog (`2026-12-30 wave-19` on `main@1f6809cf`): **3** confirmed direct defects (`MS-RECIPE-CONTRACT-PARITY-001`, `MS-SEO-METADATA-001`, `MS-DEPS-AUDIT-BLOCKER-001`).
