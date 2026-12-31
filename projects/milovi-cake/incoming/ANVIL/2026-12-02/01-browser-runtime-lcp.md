# 01 — Browser-runtime LCP evidence at `main@c02678ae` (local isolated execution)

Class: **verified local runtime evidence** (witness type W4-browser-runtime).
Toolchain: headless Chromium 153.0.8010.0, playwright 1.64.1, `PerformanceObserver({type:'largest-contentful-paint', buffered:true})`.
Served: local static server (`python3 -m http.server 8080`) over an exact clone of `main@c02678ae`.
Raw data: `raw/lcp-runs-2026-12-02.json`. Screenshots: `shots/`.

**Boundary (must be quoted with every number):** HTTP/1.1 loopback, no TLS, no CDN,
~0 ms RTT → absolute ms values are local-only. Element identity, request set, attribute
behavior, console/failed-request counts and visual state are the transferable parts.
CI remains the owner of throttled numbers (`.github/workflows/lighthouse-artifact.yml`,
`formFactor: mobile`, `throttlingMethod: simulate`, rtt 150 ms / 1638.4 kbps / CPU×4, n=3,
9 URLs, asserts on `total-byte-weight`).

## Runs

| run | viewport | CPU | page | LCP entries | final LCP element | local t | console errors | failed requests |
|---|---|---|---|---|---|---|---|---|
| R1 | 412×915 DPR2.625 Android UA | ×4 | `/` | 1 | `IMG img/hero-poster-cake.webp` (233 604 px²) | 424 ms | 0 | 0 |
| R2 | 1440×900 DPR1 | ×1 | `/` | 2 | `P#mc-consent-description` (42 224 px²) | 428–436 ms | 0 | 0 |
| R3 | 412×915 DPR2.625 Android UA | ×4 | `/meringue-roll/` | 1 | `IMG img/meringue_roll-hero-m2x.avif` (131 840 px²) | 464 ms | 0 | 0 |

## R1 — mobile home

- `.hero-photo-bg` computed `display:none` (rule `body.mc-home .hero-photo-bg{display:none}`
  inside `@media (max-width:768px)` of `css/final-fixes.css`, confirmed at runtime).
- Its `<img>` (`img/head_desktop.webp`, `loading="lazy"`, `fetchpriority="high"`) stayed
  `complete:false, naturalWidth:0` → **zero wasted bytes on mobile**.
- Mobile LCP image is `.hero-art img` = `img/hero-poster-cake.webp?v=20261116r22`,
  eager + `fetchpriority="high"`, 58 894 B on disk / 58 932 B gzip (incompressible),
  declared `width="790" height="1087"` → no CLS source.
- The `index.html` r38 comment (“мобильный preload убран… LCP 2.56 s без него против 2.93 s”)
  is **consistent with measured behavior**: the poster is in-HTML eager and nothing else
  competes for the mobile LCP slot.
- Navigation timings (local): DCL 1014 ms, load 1327 ms, responseEnd 7 ms.

## R2 — desktop home (first visit)

- Two LCP entries only: `HEADER#siteHeader` (7 440 px², t≈172–192 ms) then
  `P#mc-consent-description` (42 224 px², t≈428–436 ms).
- The consent dialog (`.mc-consent-overlay`, `position:fixed; inset:0; z-index:2147483000;
  backdrop-filter:blur(10px)`) is open on a fresh profile and covers the hero;
  screenshot `shots/anvil-home-desktop-1440-first-visit.png`.
- Hero `<img>` (`img/head_desktop.avif`, `loading="lazy"` + `fetchpriority="high"`,
  `complete:true, naturalWidth:1440`, computed `opacity:1`, `animation:none`) is **not**
  among LCP entries — see `03` for the isolated experiment.
- Navigation timings (local): DCL 289 ms, load 382 ms.

## R3 — mobile meringue roll

- LCP = `img/meringue_roll-hero-m2x.avif`, preloaded via
  `<link rel="preload" as="image" type="image/avif" media="(max-width:1024px)" imagesrcset=…>`
  (index.html:162-166), eager + `fetchpriority="high"`, 52 KB on disk.
- Single LCP entry; no console errors; no failed requests.

## Conclusion for `MC-MOBILE-PERF-BUDGET-001`

The mobile hero strategy at `c02678ae` is **correct by construction** (eager poster,
high priority, hidden desktop variant unloaded, dimensions declared). The remaining local
serial cost before hero paint is the render-blocking CSS chain → quantified in `02`.
ANVIL makes **no claim** about production/CI LCP values this wave and proposes **no new
MASTER row**; the evidence narrows where the residual budget is actually spent.
