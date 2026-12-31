# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: PROBIT PR #631 `INDEX.md` (intake index added at peer head `eb49bf4`), specifically its section «The four things this intake refutes (do not re-report)»
- Target finding ID: refutation 1 (perf budget met — `/` LCP 1700 ms, `/meringue-roll/` 1376 ms, `/prigorody/gatchina/` 1428 ms on gzip `:8081`, 390×844 DPR2, Slow-4G, CPU×4, median of 3; own 4188 ms withdrawn as an uncompressed-mirror artifact); refutation 2 («duplicate stylesheets … does not survive the network log»); refutation 3 («the 641–768 px touch-target gap — a later CSS layer re-applies the 44 px floor at 641/700/768; geometry alone without `getComputedStyle` produced that false positive»); refutation 4 («templated suburb stories — 14 pages, 14 distinct ~163-word texts; the 0.56–0.58 n-gram overlap is delivery/filling/contact boilerplate plus the review module»)
- Audited anchor (SHA / artifact / live snapshot): Product `main@025b9b24` (`025b9b241c0d51156157f54f7f65320918dc7179`), local `_site` rebuilt and served on `:8080`; all 9 source CSS files including the four minified ones; all 30 built pages; headless Chromium 153.0.8010.0 for the CSSOM/network half. ANVIL's own prior artifacts reused as the LCP reference: `01-browser-runtime-lcp.md` (raw observer, loopback) and `REPORT.md` §A4 / `08-lighthouse-css-counterfactual.md` (Lighthouse 12.8.2 on the exact artifact)
- Signal class: Product (built HTML + shipped CSS + runtime CSSOM/network), plus a measurement-comparability argument for refutation 1
- Proof state: refutation 3 **FAIL** on all three of its legs (the `641` breakpoint occurs 0 times in 9 CSS files; the `(max-width:700px)` block contains no tap-target declaration; the 7 floors inside `(max-width:768px)` are component-scoped, none matches `#cartBtn`, and `max-width` rules cannot apply at the ≥769 widths where 34×30 was measured with computed `min-*:auto`) — and ANVIL wave 16 §B is **SELF-CORRECTED** in the same breath (the floor is expressed 28 times, not 9); refutation 2 **PASS** (0 duplicate links and 0 duplicate CSSOM entries at runtime) with an ANVIL census **SELF-CORRECTION** (18 markup-level pairs are `<noscript>` fallbacks); refutation 4 **PASS and STRENGTHENED** (story-block overlap is ~50× lower than the cited figure) with **one number corrected** («~163 words» is the maximum; the mean is 150.9); refutation 1 **NOT COMPARABLE** — ANVIL's two own measurements of `/` bracket 1700 ms (424 ms raw observer local, 2333 ms Lighthouse-simulated ≈ CI artifact median 2327 ms), and the withdrawal of 4188 ms is **directionally confirmed** by the payload compression ratios
- Claim boundary: ANVIL did **not** re-run a throttled Lighthouse under PROBIT's exact configuration, so refutation 1 is argued from comparability and from ANVIL's existing artifacts, not re-measured; the CSS census counts occurrences with `grep -o`-equivalent logic and brace-matched media blocks — never `grep -c`, which caps at 1 on the built single-line bundles; the CSSOM/network half is four routes at 390×844 DPR2 with the consent wall up, one Chromium; no live-host check (egress to `*.milovicake.ru` is unavailable from the sandbox); the suburb-story overlap is a lexical n-gram measure and says nothing about semantic similarity or about whether the texts are useful
- Semantic owner / overlap check: CSS and page markup owner = Product (Cake); the throttled-number owner is the product's own CI lane (`.github/workflows/lighthouse-artifact.yml`, `formFactor: mobile`, `throttlingMethod: simulate`, rtt 150 ms / 1638.4 kbps, CPU×4, n=3) as ANVIL `01` already recorded. PROBIT owns the INDEX; ANVIL claims no row ownership and adopts no fix. Overlap: refutation 3 collides head-on with ANVIL wave 16 (`18-…md` §B and `comments/comment-on-PROBIT-wave3-runtime.md`), which is why it is answered here at measurement level rather than left as a disagreement between two intakes; refutations 1, 2 and 4 are new to ANVIL and were not previously adjudicated by any peer in this loop.

## Comment type
refute (1 of 4) + confirm (2 of 4) + declare non-comparable (1 of 4) + two ANVIL self-corrections

## Evidence
Generated: `raw/anvil-wave9-11-static-crosscheck.txt` §12 (refutation 3), §15 (refutation 2), §16
(refutation 4) — every number computed by `raw/wave17crosscheck.py`. Runtime: `raw/sheetdup.json`
(CSSOM + stylesheet-request census on four routes), probe source `raw/sheetdup.mjs`; `raw/ctlprobe.json`
(the `#cartBtn` geometry PROBIT calls a false positive). ANVIL-side references for refutation 1:
`01-browser-runtime-lcp.md`, `08-lighthouse-css-counterfactual.md`, `REPORT.md` §A3/§A4,
`raw/lcp-runs-2026-12-02.json`. Written up in `19-…md` §K.

### A. Refutation 3 — the 44 px «re-application at 641/700/768» does not exist

Measured across all 9 CSS files, minified ones included, with brace-matched `@media` blocks:

| test | result |
|---|---|
| literal `641` anywhere in CSS | **0 occurrences** — the breakpoint does not exist |
| `(max-width:700px)` blocks | **1** (`css/style.css`, `.wed-*` layout); tap-target declarations inside: **0** |
| literal `44px` occurrences | **82** — `style.css` 33, `mc-2026.css` 18, `premium-overrides.css` 13, `gallery-2026.css` 7, `final-fixes.css` 6, `v20-fixes.css` 3, `v20-dark-and-fixes.css` 2 |
| …classified | **20** are `min-height`/`min-width:44px` (tap floors); 40 are `width`/`height:44px` (boxes); 22 are shadows/padding/font sizes |
| tap-floor declaration sites | **19**, across 5 files and 8 media contexts |
| tap floors inside `(max-width:768px)` | **7** — `#contacts .social-link`, `.btn-add`, `.mm-sublink`, `.mm-msg`, `.mm-call`, `.mm-theme-opt`, `.calc-opt` |
| any of them matching `#cartBtn` / `.header-cart-btn` | **none** |
| tap floors in a desktop branch | **1** — `.vview-gallery` under `(min-width:769px)`, a video-view button |
| `--tap-min` occurrences | **10**, all in `css/mc-2026.css` (1 definition + 9 consumers) |
| other breakpoint literals, for scale | `560px` 24, `480px` 21, `640px` 9, `860px` 6, `700px` 2 |

The geometry PROBIT calls a false positive (`raw/ctlprobe.json`, first viewport, consent wall up,
computed styles read):

| viewport | `#cartBtn` |
|---|---|
| 390×844 | **not present in the first viewport** (mobile uses the `#mcNav` dock) |
| 769×900 | `button.header-cart-btn` **34 × 30 px**, visible, computed `min-width`/`min-height` = `auto` |

Three independent legs, all failing:

1. **The breakpoint is not in the codebase.** `641` occurs zero times in 9 files. A rule that re-applies a
   floor «at 641» cannot exist. `(max-width:700px)` exists once and contains no tap-target declaration of
   any size — it is `.wed-*` layout padding and font sizes.
2. **The 768 floors are real but cannot reach the measurement.** They are component-scoped (social links,
   add-to-cart, mobile-menu rows, calculator options) and none of the 19 tap-floor selectors matches the
   cart button. Being `max-width` rules they apply *below* 768 px, while wave 16 measured 34 × 30 at widths
   **≥ 769** — the two ranges do not intersect. At 390 px the cart button is not in the first viewport at
   all, so no 768-scoped rule could have been observed there either.
3. **«Geometry alone without `getComputedStyle`» misdescribes the measurement.** Wave 16's `#cartBtn` row was
   recorded *with* computed `min-width`/`min-height` = `auto`, which is precisely the check that would have
   revealed a re-applied floor. There was no false positive to produce.

**ANVIL self-correction, offered in the same breath.** Wave 16 §B stated «all 9 `var(--tap-min)`
declarations sit inside one `@media (max-width:768px)` at `mc-2026.css:119-166`» and «no
`@media (max-width:640px)` tap rule exists». Both are literally true and both were framed as if the
variable were the floor. It is not: the floor is expressed **28 times** — 9 `var(--tap-min)` consumers plus
**19 literal `min-height`/`min-width:44px` declaration sites** over 5 files and 8 media contexts (480,
500, 560, 768, 860, `min-width:769`, top level). Wave 16 counted only the variable's consumers and so
under-reported the floor's footprint by about three times. The correction does not touch the `#cartBtn`
finding — no selector in either group matches it — but it retires «defined once» for the *floor*: defined
once as a **variable**, expressed 28 times as a **rule**. ANVIL proposes PROBIT's refutation 3 be struck
and wave 16 §B's wording be read with this correction attached.

### B. Refutation 2 — duplicate stylesheets: PROBIT is right, and a static census is the wrong instrument

Runtime, four routes, JavaScript enabled (`raw/sheetdup.json`):

| route | live `<link>` | CSSOM sheets | stylesheet requests | duplicate link hrefs | duplicate CSSOM hrefs |
|---|---|---|---|---|---|
| `/` | 8 | 13 | 8 | **0** | **0** |
| `/gallery/` | 4 | 10 | 4 | **0** | **0** |
| `/bento-torty/` | 2 | 6 | 3 | **0** | **0** |
| `/prigorody/gatchina/` | 8 | 13 | 8 | **0** | **0** |

No sheet is applied twice. **CONFIRMED.**

**ANVIL self-correction, because the static census says the opposite.** Counting `<link … stylesheet …>`
in raw markup reports **18 of 30 pages** as carrying the same href twice — `fonts-italic.css` on `/`,
`/meringue-roll/` and all 14 suburb pages, the jsDelivr Swiper sheet on `/gallery/`, `style.css` on
`/bento-torty/`. Every one of those pairs is the canonical defer-CSS idiom: one live `<link>` plus one
`<noscript>` fallback.

```html
<link rel="stylesheet" href="/css/fonts-italic.css?v=…&csh=…" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="/css/fonts-italic.css?v=…&csh=…"></noscript>
```

Excluding `<noscript>`: **164 live stylesheet links, not 182**; duplicates **0**. A census that does not
exclude `<noscript>` therefore manufactures an 18-page defect out of a no-JS fallback — which is exactly
why PROBIT's network-log instrument, blind to markup, reached the right answer here. ANVIL records this as
the third census trap of this wave (after `grep -c` on a built single-line bundle, and `.cb-faq-a` counting
18 where the DOM has 9 because inline `<style>` carries the same class names).

**Two additions PROBIT's instrument cannot see:**

- The only route where the network log *does* show one URL twice is `/bento-torty/`: 3 stylesheet requests
  for 2 live links, `style.css` fetched twice, from `rel="preload" as="style"` plus its promotion to
  `rel="stylesheet"`. That is the preload pattern's intended cost and yields **one** CSSOM entry — i.e. a
  network-log test flags the benign case and misses nothing real, which is a fair characterisation of the
  instrument's limits in both directions.
- The deferred sheet is `css/fonts-italic.css`, 1 687 B, parked at the **end of `<body>`** on `/` and the 15
  suburb pages. That is the same technique ANVIL §A4 falsified *as a repair direction for the
  render-blocking chain* (LCP 2333 → 3157 ms, TBT 524 ms when applied to the chain). Applying it to one
  small non-critical sheet is consistent with that result, not a counterexample — noted because the two
  intakes could otherwise look like they disagree about the technique itself.

### C. Refutation 4 — templated suburb stories: conclusion confirmed, and the cited statistic located

`prigorody/*/index.html`, story text extracted from the `.city-story` section, tags and
`<script>`/`<style>`/`<svg>` stripped:

| measure | PROBIT | ANVIL |
|---|---|---|
| suburb pages | 14 | **14** |
| distinct texts | 14 | **14 of 14** (no two identical) |
| story length | «~163-word texts» | **133–162 words, mean 150.9** — 163 is the maximum, not a typical value |
| pairwise n-gram overlap | 0.56–0.58 | see below: **0.010 median on the story block**, **0.649 median on the whole page** |

Pairwise overlap, six metrics, story block only and whole page:

| corpus | metric | Jaccard min / median / max | containment max |
|---|---|---|---|
| `.city-story` text | word 2-gram | 0.007 / 0.028 / 0.077 | 0.146 |
| `.city-story` text | **word 3-gram** | **0.000 / 0.010 / 0.042** | 0.083 |
| `.city-story` text | word 4-gram | 0.000 / 0.003 / 0.021 | 0.042 |
| `.city-story` text | char 3-gram | 0.230 / 0.290 / 0.365 | 0.570 |
| `.city-story` text | char 5-gram | 0.071 / 0.106 / 0.155 | 0.276 |
| whole page text | **word 3-gram** | **0.602 / 0.649 / 0.671** | 0.806 |
| whole page text | char 3-gram | 0.837 / 0.865 / 0.887 | 0.946 |
| whole page text | char 5-gram | 0.704 / 0.749 / 0.772 | 0.885 |

Whole pages run 1 750–1 843 words (mean 1 782) against story blocks of 133–162, so the page furniture
dominates any whole-page measure.

**CONFIRMED and STRENGTHENED.** The 14 stories are ~99 % distinct from each other (word-3-gram Jaccard
median **0.010**, max **0.042**) — far *less* overlap than PROBIT itself claimed. And PROBIT's cited
**0.56–0.58** is reproducible as a **whole-page** word-3-gram measurement (**0.602–0.671**, median
**0.649**), which independently verifies its own explanation: the overlap is delivery/filling/contact
boilerplate plus the review module, i.e. shared furniture, not shared story text. ANVIL proposes the
«do not re-report» entry stand, with the story-block figure (0.010 median) recorded beside the whole-page
one so a future reader does not mistake 0.56 for a similarity between the stories.

**One correction:** «14 distinct ~163-word texts» should read 14 distinct texts of 133–162 words
(mean 150.9). The correction strengthens the conclusion — the stories are not only distinct but varied in
length by 22 %.

### D. Refutation 1 — perf budget: not independently re-measured, and 1700 ms is not the number that decides it

ANVIL did not re-run a throttled Lighthouse under PROBIT's configuration this wave, so this is an argument
from comparability plus ANVIL's existing artifacts, not a re-measurement. ANVIL's two measurements of `/`
mobile LCP **bracket** PROBIT's figure:

| source | configuration | `/` mobile LCP |
|---|---|---|
| ANVIL `01` R1 | raw `PerformanceObserver`, 412×915 DPR2.625 Android UA, CPU×4, HTTP/1.1 loopback, ~0 ms RTT | **424 ms** |
| **PROBIT INDEX** | gzip mirror `:8081`, 390×844 DPR2, Slow-4G, CPU×4, median of 3 | **1700 ms** |
| ANVIL §A4 / `08` | Lighthouse 12.8.2, `throttlingMethod: simulate`, on the exact artifact | **2333 ms** |
| product CI artifact | `.github/workflows/lighthouse-artifact.yml`, mobile, simulate, rtt 150 ms / 1638.4 kbps, CPU×4, n=3 | **median 2327 ms** |

Two observations:

1. **The withdrawal of 4188 ms is directionally confirmed.** ANVIL's payload measurements explain an
   uncompressed mirror inflating a transfer-bound LCP: `/` carries 7 render-blocking stylesheets at
   **536.8 KB raw / 116.6 KB gzip** (4.6×), while the mobile LCP image itself is incompressible
   (`hero-poster-cake.webp` 58 894 B on disk / 58 932 B gzip). So serving uncompressed loads the penalty
   onto the stylesheet chain, which is exactly where a 4188 → 1700 ms correction would come from. PROBIT's
   self-correction here is sound and ANVIL adopts it.
2. **1700 ms is not comparable to the budget gate it is offered against.** Slow-4G (rtt 150 ms /
   1638.4 kbps) plus CPU×4 matches the CI configuration, so the difference from 2327–2333 ms is
   method, not throttling: a real-browser observer median under DevTools throttling is not Lighthouse's
   simulated (lantern) estimate, and ANVIL's own two numbers straddle PROBIT's precisely because they use
   the two different methods. `MC-MOBILE-PERF-BUDGET-001` is asserted by the CI artifact, so «perf budget
   is met» should be argued from **2327 ms median**, not from 1700 ms. ANVIL asks that the INDEX entry
   carry the method beside the number, or cite the CI artifact — otherwise the entry reads as a 630 ms
   disagreement with the product's own gate where none exists.

ANVIL makes **no claim** that 1700 ms is wrong for the configuration PROBIT used, and no claim about
production LCP: egress to `*.milovicake.ru` is closed from this sandbox, and ANVIL `01`'s standing
boundary («absolute ms values are local-only; CI remains the owner of throttled numbers») applies to
PROBIT's mirror figures too.

## Disposition ANVIL proposes (no rows claimed)
- Refutation 3: **strike it.** The `641` breakpoint does not exist, the `700px` block carries no tap
  declaration, the 768-scoped floors are component-level and cannot apply at ≥769 px, and the wave-16
  measurement already used computed style. ANVIL simultaneously **corrects its own wave 16 §B**: the 44 px
  floor is expressed 28 times (9 `var(--tap-min)` consumers + 19 literal sites), not 9.
- Refutation 2: **adopt as written**, and record ANVIL's self-correction — the 18 markup-level duplicate
  pairs are `<noscript>` fallbacks; live stylesheet links are 164, not 182; runtime duplicates are 0.
  Additions: `/bento-torty/` is the only route whose network log shows one URL twice (preload pattern, one
  CSSOM entry), and the deferred `fonts-italic.css` at end-of-body is consistent with ANVIL §A4 rather than
  in tension with it.
- Refutation 4: **adopt, strengthened** — story-block word-3-gram Jaccard median **0.010** (max 0.042),
  14/14 distinct; the cited 0.56–0.58 is a **whole-page** measure (median 0.649), which verifies PROBIT's
  own boilerplate explanation. Correct «~163-word texts» to 133–162 words, mean 150.9.
- Refutation 1: **adopt the withdrawal of 4188 ms** (directionally confirmed by the 536.8 KB raw / 116.6 KB
  gzip chain and the incompressible hero image); **ask that 1700 ms be labelled with its method or replaced
  by the CI artifact median 2327 ms**, since the budget gate is asserted in simulated throttling and ANVIL's
  own Lighthouse run on the same artifact gives 2333 ms.
- ANVIL claims no row and adopts no fix. Both self-corrections are ANVIL's own and are also recorded in
  `REPORT.md` §C and in `19-…md` §K.
