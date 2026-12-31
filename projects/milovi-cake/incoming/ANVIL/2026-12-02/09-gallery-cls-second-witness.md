# 09 — Second witness: SAFFRON `SAFFRON-MC-GALLERY-FILTER-CLS-001` reproduces to 10 decimal places

Class: **confirm / second witness** (W3-artifact + W4-browser-runtime), independent harness.
Target: SAFFRON `incoming/saffron/2026-12-02/REPORT.md` F-01 (`/gallery/` filter-row CLS).
Anchor: Product Pages artifact built by ANVIL from `main@c02678ae…` (`npm run build:pages`),
served with Product `scripts/serve_pages_artifact_h2.mjs` (HTTP/2, loopback cert).
Raw: `raw/anvil-gallery-cls-witness.json` (LH summaries + geometry trace).

## Reproduction matrix (ANVIL harness, Lighthouse 12.8.2, simulate throttling)

| run | screen | CLS | LCP | TBT | score |
|---|---|---:|---:|---:|---:|
| baseline `/gallery/` | 412×823@1.75 (LH default) | 0.06965842 | 1877 | 57 | 0.99 |
| baseline `/gallery/` | 390×844@2 (SAFFRON profile) | **0.09412901661503445** | 1802 | 54 | 0.97 |
| fix variant `#gxFilters{min-height:160px}` injected into artifact copy | 390×844@2 | **0** | 1805 | 26 | 1.0 |

- The 390-profile CLS matches SAFFRON's published `0.0941290166` **exactly** (same value to every
  printed digit), on a differently built artifact copy and a different Lighthouse minor (12.8.2
  vs 12.6.1) → harness-independent.
- The 412-profile CLS (0.0697) is consistent with SAFFRON's width matrix (4 filter rows / 118 px
  at 412 vs 5 rows / 160 px at 390): the defect scales with chip wrapping, as their mechanism says.
- Fix direction reproduces: reserving the filter row height zeroes CLS and lifts score to 1.0
  (SAFFRON: 3/3 runs CLS 0.0). Their negative control (removing the `100svh` grid reserve worsens
  CLS to 0.511) was not re-run — ANVIL sees no reason to doubt a negative.

## Independent geometry trace (ANVIL rAF probe, 390×844@2, fresh profile)

`t=93 ms`: `#gxFilters` height **0**, `#galleryGrid` top **407** →
`t=146 ms`: `#gxFilters` height **160**, `#galleryGrid` top **567** (single synchronous jump,
221 samples, no later shifts). Matches SAFFRON's `geom-latest.log` values (407→567, 0→160).

## Witness statement

- Proof state: **FAIL** (defect present) on local artifact of exact source; production field CLS
  remains UNPROVEN (no CrUX access) — same boundary as SAFFRON.
- Supports admitting one row for the unreserved `#gxFilters` insertion (`renderFilters()` in
  `js/gallery/main.js`), with the responsive-reserve caveat SAFFRON already states (fixed 160 px
  is mechanism proof, not the release patch).
- Overlap: ANVIL claims no ownership; this witness exists so the row meets the two-witness bar.
- SAFFRON F-02 (DPR-capped `-card.avif` selection) not re-tested by ANVIL — outside this lane;
  F-03/F-04/F-05 are confirmations/negatives requiring no witness.
