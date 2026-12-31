# Closure Ledger — Milovi School

## 2026-10-29 — Search Console ownership/read-access closure

- Scope: `MS-GSC-OWNERSHIP-001`.
- Product anchor: `main@877c8f47ef54277bdb0edb4b0b9f03b888ecb170`.
- Result: closed after Product issue #32 owner receipt proved API reads, performance data and 166/166 URL inspections.
- Boundary: 39 crawled-not-indexed URLs are a separate indexing outcome, not retained as an ownership defect.
- Detailed evidence: `../reverify/REVERIFY_877c8f4_2026-10-29_gsc-ownership-closure.md`.

## 2026-12-30 — Wave 17 `main@1f6809cf` recipe parity & metadata/quote blind-spot audit (0 → 2 active)

- Scope: exact-source and pure-Python contract audit of `Milovi_School main@1f6809cf65ce300abbd76d907190cb3cb3f24cf3` alongside open `PR #94` (`b120ee08`), issue `#100`, and stalled `AuditRepo PR #811`.
- Result:
  - **ADMIT `MS-RECIPE-CONTRACT-PARITY-001` (direct):** `scripts/audit_rendered_content.py:130` checks only `1/47` `recipeData` entries (`recipe-croissant-poilane`), leaving `recipe-pain-au-chocolat` (`PT4H`, `PT18M`, `8-10`, `16` bars) and `recipe-millefeuille-inverser` (`5` summary ingredients, `PT14H`, `6` portions, unverified zero-shrinkage/gelatin prose) unguarded on `main` (`PR #94` open).
  - **ADMIT `MS-SEO-METADATA-001` (direct; recovers/re-verifies `AuditRepo PR #811`):** `'Мусс о шокола'` and `'Бригада де кухни'` / `'придуманная Эскоффером'` + uncited Escoffier quote persist on `main@1f6809cf`; independently proven why `scripts/audit_attributed_quotes.py --strict` returns `0` (`MIN_QUOTE = 45` + post-quote-only `ATTR_WINDOW`).
- Arithmetic: `0 → 2` active units (`2` direct defects).
- Evidence: `../verification/2026-12-30-wave17-ms-main-1f6809cf-audit/REPORT.md` and `evidence/wave17-ms-facts.json`.

## 2026-12-30 — Wave 19 `main@1f6809cf` blocking `npm audit` CI gate audit (2 → 3 active)

- Scope: `npm audit --audit-level=moderate` (`package.json` `audit:security`) across `ci.yml`, `deep-polish-audit.yml`, `gallery-quality.yml`, `deploy.yml`, and blocked PRs `#102`, `#99`, `#98`.
- Result: **ADMIT `MS-DEPS-AUDIT-BLOCKER-001` (`+1 direct`):** exact-head `npm audit --audit-level=moderate` fails (`exitCode: 1`) with **16 advisories (`12 moderate`, `4 high`)** (`astro`/`svgo`/`css-select`/`domutils`, `@tailwindcss/typography`/`postcss-selector-parser`, `eslint`/`typescript-eslint`/`minimatch`, `semver`), already blocking PRs `#102`, `#99`, and `#98` across `validate`, `audit`, `gallery-quality`, and `deploy`.
- Arithmetic: `2 → 3` active units (`3` direct defects).
- Evidence: `../verification/2026-12-30-wave19-ms-main-1f6809cf-deps-audit/REPORT.md` and `evidence/wave19-ms-deps.json`.

