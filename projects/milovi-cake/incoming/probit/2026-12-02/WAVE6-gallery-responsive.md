# PROBIT — Milovi Cake, wave 6: the gallery's responsive layer exists everywhere except in the HTML

Anchor `Milovi_Cake@025b9b24` (= live). Evidence: `gallery-responsive-census.json`. Read-only.

### Anchor and evidence

- **Title:** `/gallery/` preloads AVIF and paints WebP for the same image at equal priority; the `<picture>` upgrade is applied only by JavaScript and never carries `srcset`
- Source commit: `025b9b24`, `gallery/index.html`, `js/gallery/main.js`, `js/gallery/data.js`
- Evidence: `gallery-responsive-census.json`; browser byte census below
- Actual: two files fetched at `fetchpriority=high` for one visual slot — `/img/gallery/gallery-01.avif` (21 KB, preload) and `/img/gallery/gallery-01.webp` (32 KB, `<img src>`); **0** `srcset` attributes on the static hero and **0** `sizes`; the runtime `wrapInPictureWithAvif()` (main.js:52–76) does build a `<picture>`, but only after JS runs, and it too never sets `srcset`
- Expected: one fetch per browser, chosen by capability and viewport, decided before first paint
- Root cause: responsive-image logic was added at runtime (JS wrapping) instead of in the template; the static markup still ships the pre-`<picture>` shape
- Source file: `gallery/index.html`, `js/gallery/main.js`
- Limitations of this method: lab measurements only (`:8081` gzip mirror); no field data. This is **not** a reopening of `MC-MOBILE-PERF-BUDGET-001` — that budget is met on the routes it names.

## 1. Where the bytes go

Median of 3 cold runs, 390 × 844 DPR2, Slow-4G, CPU ×4:

| route | LCP | bytes | image requests | image KB | font KB |
|---|---:|---:|---:|---:|---:|
| `/gallery/` | 1056 ms | **798 KB** | 16 | **706 KB** | 31 KB |
| `/` | 1640 ms | 438 KB | 2 | 78 KB | 141 KB |
| `/o-konditere/` | 1036 ms | 210 KB | 1 | 35 KB | 127 KB |

`/gallery/` is 88 % images and 1.8× the homepage payload. Its LCP is fast because the image is small
and preloaded — the cost is paid elsewhere, in 706 KB of media on a phone.

## 2. The double fetch

```html
<link rel="preload" as="image" type="image/avif" href="/img/gallery/gallery-01.avif" fetchpriority="high">
<img class="card-media" width="667" height="1000" loading="eager" decoding="async"
     fetchpriority="high" src="/img/gallery/gallery-01.webp">
```

Both are `high` priority and both are needed to satisfy the browser: the preload fetches the AVIF,
then the `<img>` (which has no `<picture>` parent in the static document) fetches the WebP. In a
non-AVIF browser the preload is wasted; in an AVIF browser both are downloaded and one is discarded.

The runtime then *adds* what the markup should have had:

```js
source.srcset = avifSrc;            // main.js:57 — a <source> with one candidate
source.srcset = newWebpSrc.replace(/\.webp(\?|$)/i, '.avif$1');   // main.js:76
```

A `<source>` with a single `srcset` entry and no `sizes` is not responsive selection — it is
format negotiation, re-done in JavaScript after the first paint has already committed the WebP.

## 3. What already exists and is not used

| asset family | count on disk |
|---|---:|
| `img/gallery/*.webp` | 73 |
| `img/gallery/*.avif` | 65 |
| `img/gallery/*-card.avif` (phone variants, `PHONE_CARD_IDS` = p05, p06, p09, p12, p18) | 6 |
| `-hd.avif` per item | present |

So the repo already contains a **phone-specific AVIF set** for five cards and an HD variant for every
item — and the HTML selects none of them. `PHONE_CARD_IDS` exists only inside `main.js`, keyed to a
`matchMedia` query (`max-width:430px and max-resolution:1.75dppx`), so on a typical phone the correct
asset is chosen by script, not by the browser's preload scanner.

## 4. The fix, in order of cost

1. **Delete one of the two `<img>`/preload paths** — either drop the AVIF preload (the WebP `<img>` is
   what actually paints) or convert the static hero to `<picture>` with `<source type="image/avif">`.
   Today the page pays for both.
2. **Put `srcset`/`sizes` in the template** — the `-card.avif` and `-hd.avif` variants are already
   built; `sizes` for a grid card is a one-liner. This removes the phone card's dependence on JS.
3. Only then reconsider `wrapInPictureWithAvif()`: with the template carrying `<picture>`, the JS
   wrapper becomes dead code rather than a correctness layer.

## 5. Boundaries

- I am **not** claiming `/gallery/` is slow: LCP 1056 ms is excellent on this profile.
- I am **not** reopening or broadening `MC-MOBILE-PERF-BUDGET-001`; I did not re-measure its named
  routes against the budget here, and nothing in this file contradicts it.
- ANVIL's wave-2 `10-css-coverage-prune-lever` covers CSS, not image selection; the only overlap
  with peers is CINNABAR's no-JS gallery observation (`CINNABAR-MC-NOJS-GALLERY-001`), which is about
  **content** availability without JS. Mine is about **media selection** with JS present — same file,
  different failure, and neither subsumes the other.
