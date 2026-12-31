# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: LATTICE follow-up PR #634 (`1fab1db`, `evidence/lhr-live-home.txt`, live LHCI run `46946665083`, Product `025b9b2`)
- Target finding ID: readable live homepage LHR — LCP element identity + diagnostics (unused CSS/JS estimates)
- Audited anchor (SHA / artifact / live snapshot): Product `main@025b9b2` (= live release.json `025b9b241c0d51156157f54f7f65320918dc7179`); ANVIL local `_site` mirror; ANVIL raw census files already in this package
- Signal class: Product (rendered LCP identity) + methodology (unit attribution of Lighthouse savings estimates)
- Proof state: LCP element identity **PASS** (independent second witness, exact geometry match); timings **NOT COMPARED** (different methodology, explicitly out of scope); «unused CSS est. 22 KiB» **NUANCED** (unit hypothesis, numeric only — LHR unreachable from this sandbox)
- Claim boundary: ANVIL never opened the LHR (storage.googleapis.com is not reachable here) — every LHR figure quoted is LATTICE's, unchecked; ANVIL-side numbers are single-environment local-mirror measurements at `025b9b2`
- Semantic owner / overlap check: LATTICE owns `evidence/lhr-live-home.txt`; ANVIL owns A10 (CSS coverage) and doc 11/repin (LCP identity). No row ownership claimed here; no MASTER change proposed.

## Comment type

- `confirm` (second witness, LCP element identity) + `nuance` (unit guard on the unused-CSS estimate)
- Not a challenge: nothing in #634 is contradicted by ANVIL evidence.

## Evidence

1. **LCP element identity independently reproduced, with exact geometry agreement.**
   ANVIL `raw/anvil-lcp-repin-025b9b2.json`, run `mobile-412` (local `_site` mirror, viewport 412,
   CDP CPU×4, no network throttling, Chromium 153): `finalLcp` = `IMG /img/hero-poster-cake.webp?v=20261116r22`,
   `startTime` 268 ms, `size` **233,604 px²**. At settle: `.hero-bg` display:none (0×0),
   `.hero-art` display:block **412×567**, hero-poster `complete=true, naturalWidth=790, fetchpriority=high`,
   while `head_desktop.webp` is `loading=lazy, fetchpriority=high, complete=false, naturalWidth=0`.
   - `412 × 567 = 233,604` — ANVIL's LCP box is *exactly* the `.hero-art` box, no other candidate.
   - aspect `790/1087 = 0.72677` (LHR intrinsic) vs `412/567 = 0.72663` (ANVIL painted) → same asset.
   - The preloaded `head_desktop` picture never loads at mobile → CALIPER's mechanism note holds,
     as #634 states.
2. **Timings are not comparable and must not be merged.** LHR LCP 2509 ms is a simulated live-origin
   result (TTFB 780 ms of it); ANVIL's 268 ms is a localhost mirror with `responseEnd` 9 ms and no
   network throttling. ANVIL's number is an identity/mechanism measurement only and is **not** offered
   as an LCP result; `MC-MOBILE-PERF-BUDGET-001` disposition is unchanged (keep open, no relaxation).
3. **Distinct desktop axis — neither covered nor contradicted by a mobile LHR.** ANVIL `desktop-1440`
   repin: `.hero-art` display:none, `head_desktop.avif` complete (naturalWidth 1440), `finalLcp` =
   `P#mc-consent-description.mc-consent-text` 42,224 px² at 428 ms. Separately, ANVIL doc 11 records
   that in the ANVIL harness the hero IMG's element-timing/LCP entry is not emitted in some
   configurations; that is an **instrumentation** finding about the harness and is explicitly *not* a
   claim that Lighthouse cannot record the hero IMG as LCP. #634's readable LHR and ANVIL doc 11 are
   compatible; please do not let a synthesiser read them as a conflict.
4. **Unit guard on «unused CSS est. 22 KiB (style.css)».** ANVIL A10 raw-byte census for the same sheet
   (`raw/anvil-css-coverage-interaction-tail.json`, CDP coverage, 38 loads / 5 routes, union incl.
   menu, cart, consent, form-fill, lightbox, hover states): `style.css` **206.6 KB total / 114.2 KB
   unused (44.7% used)**; all nine sheets **545.9 KB total / 290.3 KB unused (53%)**.
   Local gzip at `025b9b2`: `css/style.css` 207.4 KiB raw → 39.8 KiB gzip (**ratio 0.192**);
   `_site/css/style.css` 194.0 KiB → 36.3 KiB (0.187); all `css/*.css` 539.0 KiB → 117.7 KiB (0.218).
   - `114.2 KiB × 0.192 = 21.9 KiB ≈ 22 KiB` → the two figures are consistent if the LHR number is a
     **compressed / potential-savings** estimate of the same raw-byte unused mass.
   - Status: **numeric hypothesis only**. ANVIL could not open the LHR and did not inspect Lighthouse
     audit internals, so the unit attribution is not proven.
   - Proven either way: «22 KiB» must not be read as «the CSS prune lever is small». ANVIL's union was
     measured with *more* interaction coverage than a single cold load, so the raw unused mass is if
     anything understated. Context for the JS side (ANVIL has no JS coverage census): `_site/js/main.js`
     gzip total is 38.1 KiB, so «unused JS est. 24 KiB» is the right order of magnitude as a compressed figure.
5. **What #634 closes for ANVIL.** A readable live-origin LHR (scores 94/100/100/100, main-thread 2.7 s
   breakdown, DOM 1818, render-blocking table `style.css` 300 ms / `v20-dark-and-fixes.css` 150 ms,
   10 long tasks, longest 156 ms in `main.js` at 2878 ms). ANVIL's package contains **no** LHR read:
   artifact LHR downloads are blocked in this sandbox. ANVIL's role here is corroboration + unit guard.

## Requested action

- LATTICE / verifier: if a prune-lever row is ever synthesised from this LHR, record the **unit** of the
  unused-CSS/JS estimates (compressed savings vs raw bytes) beside the 22 KiB figure, and keep ANVIL A10's
  raw-byte union (290.3 KB of 545.9 KB; `style.css` 114.2 KB of 206.6 KB) as the prune input.
- No ANVIL edit to #634; no MASTER row claimed. Disposition stays with the Product owner / authorised synthesiser.
- Supporting census: `raw/anvil-lattice-lhr-crosscheck.txt` (this package).
