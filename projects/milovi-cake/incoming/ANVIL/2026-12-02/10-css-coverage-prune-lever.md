# 10 — CSS prune-lever estimate for `MC-MOBILE-PERF-BUDGET-001` (CDP coverage, mobile union)

Class: **research candidate / lever estimate** (W4-browser-runtime coverage), directional only.
Raw: `raw/anvil-css-coverage-union.json`. Probe: playwright `coverage.startCSSCoverage()`
(CDP `CSS.startCoverage`), Chromium 153, 390×844 mobile, 5 routes
(`/`, `/gallery/`, `/svadebnye-torty/`, `/prigorody/gatchina/`, `/meringue-roll/`),
scroll to mid + bottom on each, union of used ranges per sheet.

## Result (raw bytes, union of used rules across the 5 routes)

| sheet | total KB | used KB | unused KB | used % |
|---|---:|---:|---:|---:|
| `/css/style.css` | 206.6 | 90.1 | 116.5 | 43.6 |
| `/css/final-fixes.css` | 86.8 | 32.0 | 54.8 | 36.9 |
| `/css/premium-overrides.css` | 71.8 | 29.8 | 41.9 | 41.5 |
| `/css/mc-2026.css` | 58.3 | 24.7 | 33.6 | 42.4 |
| `/css/v20-dark-and-fixes.css` | 50.1 | 10.5 | 39.6 | 21.0 |
| `/css/v20-fixes.css` | 32.8 | 19.7 | 13.0 | 60.2 |
| `/css/fonts.css` | 4.4 | 0.0 | 4.4 | ~0 (font-face semantics, see caveat) |
| `/css/fonts-italic.css` | 1.6 | 0.0 | 1.6 | ~0 (same) |
| **Σ** | **512.4** | **207.0** | **305.4** | **40.4** |

## Reading rules (must travel with these numbers)

1. **Unobserved ≠ unused.** The union covers mobile width, light theme, no hover, no opened
   modals/cart/drawer, 5 of 30 routes. Dark theme, ≥769 px layouts, `:hover`/focus states,
   cart/calc/lightbox interactions and the other 25 routes all consume rules absent from this
   union. The Product's own dev tool (`scripts/css_coverage.cjs`, 15+ scenarios with protected
   interactions) is the right instrument for a release-grade number; ANVIL's probe prices the
   *order of magnitude* of the dead-CSS pool independently.
2. `@font-face`-only sheets report ~0% because coverage matches style rules, not font loads —
   exclude `fonts*.css` from any prune conclusion.
3. Transfer impact: the chain is 116.6 KB gzip today (`02`); if the unused-raw share (~60%)
   transferred proportionally (it does not — gzip entropy differs), the optimistic ceiling is
   ≈ −60…−70 KB gzip. Treat as a **range hint**, not a saving claim.

## Why this matters for #100

- `08` falsified the load-strategy lever (deferring CSS regresses LCP: the blocking chain defines
  the mobile LCP element's geometry). The remaining structural lever is **byte removal at source**:
  dead rules, superseded "fix layer" declarations (`v20-*`, `final-fixes`, `premium-overrides`
  together carry ≈130 KB raw unused union) and per-route sheet splitting (gallery sheet loads
  site-wide? no — but the six core sheets load on all 30 routes while coverage shows route-family
  specificity, e.g. `v20-dark-and-fixes` 21% used).
- Any prune must keep: the poster geometry rules (mobile LCP), the consent/a11y/SEO contracts,
  `scripts/lighthouse_regressions.py` guards and the n=3 artifact gate. One shared head contract
  (`02`) means one coordinated owner PR, not per-page hacks.

## Wave-5 upgrade: 8 routes × 4 states matrix (32 loads)

States: mobile 390 + desktop 1440, each in light and dark (`localStorage mc_theme`), same scroll
protocol; routes add `/zakazat-tort-spb/`, `/otzyvy/`, `/dostavka-i-oplata/` and pull
`gallery/gallery-2026.css` into the set. Raw: `raw/anvil-css-coverage-matrix-8x4.json`.

| sheet | total KB | used KB | unused KB | used % |
|---|---:|---:|---:|---:|
| `/css/style.css` | 206.6 | 91.7 | 114.9 | 44.4 |
| `/css/final-fixes.css` | 86.8 | 34.9 | 52.0 | 40.2 |
| `/css/premium-overrides.css` | 71.8 | 36.9 | 34.9 | 51.4 |
| `/css/mc-2026.css` | 58.3 | 24.1 | 34.2 | 41.4 |
| `/css/v20-dark-and-fixes.css` | 50.1 | 25.1 | 25.0 | 50.1 |
| `/css/gallery/gallery-2026.css` | 33.5 | 12.2 | 21.3 | 36.4 |
| `/css/v20-fixes.css` | 32.8 | 16.9 | 15.8 | 51.6 |
| `/css/fonts.css` / `fonts-italic.css` | 6.0 | ~0 | 6.0 | font-face semantics, excluded |
| **Σ** | **545.9** | **241.8** | **304.1** | **44.3** |

**Reading:** adding desktop widths, the full dark theme and three more routes moved the unused
union by **−1.3 KB** versus the 5-route mobile union (305.4 → 304.1). Dark-theme sheets behave as
expected (v20-dark used 10.5 → 25.1 KB), which validates the method's sensitivity: the ~304 KB pool
is **robust dead weight**, not narrow-sampling artifact. Still outside the union: hover/focus
states, opened modal/cart/lightbox/nav drawers, the other 22 routes, print and reduced-motion —
so treat 304 KB as a conservative-stable pool with a further-unknown tail, and the product's own
`scripts/css_coverage.cjs` interaction scenarios as the final arbiter before any deletion.

**Corollary for route-splitting:** the matrix does **not** support per-route sheet splitting as a
lever (every core sheet stays ~40–52% used on every route family; the only route-specific sheet,
gallery's 33.5 KB, is already isolated and small). The lever is dead-rule pruning inside the six
core sheets, in one coordinated head-contract PR.

## Wave-6 upgrade: interaction tail (38 loads, 0 errors)

Added six interaction states on top of the 8×4 matrix: mobile menu open (`#burgerBtn`),
cart drawer with a real added item (`.calc-add-btn` → `#cartBtn`), fresh-profile consent dialog,
fill popup (`#fillSheetHandle`), gallery lightbox (`#galleryGrid button.card`), and a hover set
(header logo, product card, primary button, footer link). Raw:
`raw/anvil-css-coverage-interaction-tail.json`.

| sheet | unused KB (8×4) | unused KB (+interactions) | used % final |
|---|---:|---:|---:|
| `/css/style.css` | 114.9 | 114.2 | 44.7 |
| `/css/final-fixes.css` | 52.0 | 52.0 | 40.2 |
| `/css/premium-overrides.css` | 34.9 | 34.9 | 51.4 |
| `/css/mc-2026.css` | 34.2 | 33.1 | 43.2 |
| `/css/v20-dark-and-fixes.css` | 25.0 | 25.0 | 50.1 |
| `/css/gallery/gallery-2026.css` | 21.3 | 12.1 | 63.7 |
| `/css/v20-fixes.css` | 15.8 | 13.0 | 60.2 |
| **Σ** | **304.1** | **290.3** | **46.9** |

**Reading:** overlays/drawers/lightbox/hover consume only ~14 KB more; the gallery sheet jumps to
63.7% used once the lightbox runs (validating sensitivity again). The residual **≈290 KB raw
(53%)** is dead across 38 loads × states × interactions. Remaining unobserved tail: the other 22
routes, print, reduced-motion, focus-visible rings, WebKit/Firefox-only prefixes — expected to be
small and prefix-heavy. For an owner-lane prune sprint this matrix is release-grade input: delete
candidates = rules unobserved in `raw/anvil-css-coverage-interaction-tail.json` **and** unobserved
in the product's own `scripts/css_coverage.cjs` interaction scenarios (both instruments must agree
before deletion; keep every rule touched by protected contracts: poster geometry, consent, a11y,
SEO, `lighthouse_regressions.py`).

**Environment limitation (wave 6):** the product's own instrument could not be completed in the
ANVIL sandbox: `scripts/css_coverage.cjs` (playwright `@playwright/test`, no executablePath hook)
was run against a faked browser registry (symlinked Chromium 153 headless shell) and dies
deterministically inside `collectFor` (`cdpSession.send: Target page, context or browser has been
closed`, css_coverage.cjs:299) within the first scenarios. Therefore the two-instrument agreement
must be executed in an owner/CI environment with real playwright browsers; ANVIL's matrix stands
alone as the independent input until then.

## Disposition

WORK_QUEUE research/owner-lane input. No MASTER row, no product change by ANVIL.
