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

## Disposition

WORK_QUEUE research/owner-lane input. No MASTER row, no product change by ANVIL.
