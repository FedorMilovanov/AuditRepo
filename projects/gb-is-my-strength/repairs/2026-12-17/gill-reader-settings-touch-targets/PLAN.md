# PLAN — Gill reader settings sheet: sub-minimum touch targets

Defect: `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` (Product, OPEN).
Mobile Gill settings sheet (`/articles/dzhon-gill-chast-1-…/` and parts 2–5, and the
part-TOC sheet on mobile) carries targets below the 24×24 minimum:

| element | measured (320/390/430, light/dark) |
|---|---|
| `.font-step--sm` (A−) | 20.98×13 |
| `.font-step--lg` (A+) | 33.89×21 |
| `.toc-sheet__handle` (settings sheet) | 48×5, no visible pill (`::before` absent) |

The part-TOC handle is the same 48×5 pill and is left as is — it is the existing design for
that sheet; the defect covers the settings sheet and the font steps.

## Why the first repair was not integrable

The recorded repair (`63d531b`, 3 files, browser-verified) added three real `!important`
declarations and one unlayered rule. On current `main` (`e86fac109`, unchanged CSS since
`b17c05666`) that:

- raises `css/floating-cluster.css` from **523 to 528 `!important` against a hard ceiling of 524**
  (two of the five are literals inside the explanatory comment, which the validator counts);
- drops layered coverage **10.1% → 10.0%**, below the 10.1% ratchet floor.

Both fail `scripts/css-layer-baselines-contract-test.js` (CI step `CSS layer baselines contract`
in `.github/workflows/source-authority-contract.yml`). Details and reproduction:
[`reverify/2026-12-17-gill-repair-css-layer-blocker.md`](../../reverify/2026-12-17-gill-repair-css-layer-blocker.md).

## Chosen remedy: option B′ (governance-clean)

B′ removes the need for any `!important` by scoping the two existing handle rules away from the
settings sheet — the file already uses that exact `:not(.gill-settings-overlay)` pattern at
line 1540 — and placing the new settings-sheet rule **inside `@layer components`**:

- base rule `:1543` → `[data-gill-v16] .toc-overlay:not(.gill-settings-overlay) .toc-sheet__handle{…}`;
- `@media (max-width:960px)` pill `:3612` → same `:not(...)` scoping;
- new `.gill-settings-overlay .toc-sheet__handle{…}` + `::before` inside `@layer components`, no `!important`;
- `.font-track` height 40 → 48 (both blocks) and `.font-step` `min-width/min-height:44px` +
  inline-flex (both blocks), unchanged from the recorded repair;
- asset revision regenerated with `node scripts/cache-bust.js --write`.

Result: `!important` **523 → 523** (net-zero), layered **10.1% → 10.2%** (improves), so neither
governed number moves and no ceiling/floor/baseline edit is needed.

## Application

```bash
git apply B-PRIME.patch          # 3 files: css/floating-cluster.css, src/lib/asset-version.js, sw.js
node scripts/css-layer-validator.js css/floating-cluster.css --single
node scripts/css-layer-baselines-contract-test.js
node scripts/cache-bust.js       # read-only: must report synchronized
```

Evidence: [`VERIFICATION.md`](VERIFICATION.md), [`PATCH_SUMMARY.md`](PATCH_SUMMARY.md).

Status: candidate ready for Product writer adoption; **not integrated**, defect OPEN.
