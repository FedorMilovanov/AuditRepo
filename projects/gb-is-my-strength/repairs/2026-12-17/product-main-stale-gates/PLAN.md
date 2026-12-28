# PLAN — two pre-existing red gates on Product `main` (stale canon, orphaned fixture)

Diagnosis and evidence: [`reverify/2026-12-16-product-main-stale-gates.md`](../../reverify/2026-12-16-product-main-stale-gates.md).
Both are **pre-existing on `main`**, not regressions from the Gill touch-target work. Both
patches below are **prepared, not applied** — Product-side SYSTEM changes; this agent has no
Product write access.

## G1 — `gill:chrome:guard` enforces a canon the product superseded

`ba9552dd5` (PR #2292, 2026-11-13) removed the canonical bottom-bar theme toggle; the canon now
lives in `GillSeriesRail.astro:261-270` (`.gbs-theme-corner`, desktop-only) and settings moved to
the shared `ReaderMobileSettingsButton.astro` (sliders icon). The guard still reads
`GillSeriesMobileBar.astro` and asserts the old gear icon, so 6 checks fail.

`G1-gill-chrome-guard.patch`:

- theme assertions repointed from `bar` to `rail` (`.gb-theme-toggle`, `data-fc-action="theme"`,
  `theme-icon-sun/moon`, `r="4.5"`, moon path);
- settings assertion repointed to `settingsBtn`: requires the sliders path and `aria-controls`
  delegation, forbids the old gear `M19.4 15a1.65`;
- adds the missing invariants: no `data-fc-action="theme"` / `theme-icon-*` in the mobile bar
  (mirrors `reader-mobile-canonical-browser-contract.cjs:80`), bar delegates to
  `ReaderMobileActions` + `ReaderMobileSettingsButton`;
- keeps every genuine legacy prohibition (`data-gill-theme-cycle`, `class="theme-glyph"`,
  `enhancements.js`, `MutationObserver`, `.reader-setting-btn`, `gbLegacyReaderSettingsRetired`);
- narrows the dead selector at `GillSeriesMobileBar.astro:161`
  (`.mobile-bottom-bar .gb-theme-toggle, .gbs-theme-corner .gb-theme-toggle` →
  `.gbs-theme-corner .gb-theme-toggle`);
- **removes the dead theme-cycle code** in `syncGillThemeSegment`: `const label`, `const glyph`
  and the whole `mobGillThemeBtn` block. `#mobGillThemeBtn` no longer exists anywhere in the
  repository (`grep -rn mobGillThemeBtn` → 1 hit, this block), so the block never ran; it is a
  leftover from the pre-`ba9552dd5` canon and the reason the guard's
  `mustNot(bar, 'class="theme-glyph"')` was a false green — the file still mentioned
  `.theme-glyph`, but in dead JS, not in markup.

## G2 — `strangler:smoke` still expects a page deleted in July

`6417db952` (2026-07-14) deleted `src/pages/dev/astro-test.astro` only. Two live references
remained: the `BASE_ROUTES` entry in `scripts/dist-smoke-audit.js` (filtered out only in
`--production-like` mode) and the orphaned `data/route-profiles/dev-astro-test.json`.

`G2-dist-smoke-astro-test.patch`: removes the `BASE_ROUTES` entry and deletes the orphaned
profile. The `PRODUCTION_LIKE` guard at `dist-smoke-audit.js:202-203` is deliberately kept — it
is the safety net if the page ever returns. `scripts/cache-bust.js:362` is untouched: it is a
synthetic self-test fixture, not a reader of the profile.

## Application

```bash
git apply G1-gill-chrome-guard.patch
git apply G2-dist-smoke-astro-test.patch
node scripts/gill-canonical-chrome-guard.js   # exit 0
npm run strangler:smoke                       # needs npm run strangler:build (dist)
```

Status: patches prepared; G1 verified locally (see `VERIFICATION.md`); G2 verified for syntax
and applicability only. Product `main` tree restored clean after the checks.
