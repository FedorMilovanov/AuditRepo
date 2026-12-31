# PROBIT r2 — working notes (Cake navigational & payload surface)

Anchor: `FedorMilovanov/Milovi_Cake@025b9b241c0d51156157f54f7f65320918dc7179` (= live `release.json` at 2026-12-02T17:52Z; wave 1 at `c02678a`).
Harness: `/tmp/mc` static clone; **/tmp/gzserver.py** on `:8081` (gzip for text types, identity for media) to imitate GitHub Pages so CSS/JS/Document bytes are median-realistic. Earlier wave measured the *uncompressed* `python -m http.server` (:8080) — those numbers are wire-upper-bounds and must not be quoted as page weight.

## Numbers measured this round

### Cart reachability, counted from the DOM
| Route | has `#cartDrawer` | elements calling `openCart()` | reachable at scrollY 0 |
|---|---|---|---|
| `/` | yes | 2 (`#cartBtn`, `#calcOpenCartBtn`) | **0** |
| `/prigorody/gatchina/` | yes | 3 (+ legacy `.bottom-nav-item--order`) | **0** |
| `/meringue-roll/`, `/gallery/`, `/dostavka-i-oplata/`, `/svadebnye-torty/`, `/otzyvy/` | no | 0 | n/a (order = WhatsApp) |

Returning buyer (real UI add, then back to top, 390×844): `cartItemCount()===1`, dock button `aria-label="Корзина"` with badge `1`, dock at `y=864` with `opacity:0`, `pointer-events:none`, `inert`, body `mc-nav-veiled`. At 300 px: unchanged. At 700 px: dock visible at `y=776`. Header `#cartBtn` stays `0×0` at every offset. Burger menu: 20 items, **0** cart entries.

### Payload (gzip mirror, cold cache, Slow-4G 1.6/0.75 Mbps, 150 ms RTT, CPU×4, 390×844 DPR2)
| Route | LCP median (3 runs) | wire |
|---|---|---|
| `/` | **1700 ms** (1696/1748/1700) | 472 KB |
| `/meringue-roll/` | **1376 ms** | 358 KB |
| `/prigorody/gatchina/` | **1428 ms** | 600 KB |

LCP element on `/` = `img` (hero `img/hero-poster-cake.webp`, 390×537 box, 790×1087 natural). FCP≈LCP on all three.
Cold-cache original (no gzip) numbers were 4188/3320/3868 ms for the same routes — do not mix.

### CSS the route cannot use
- `/`: 1478 rules never match → 33.2 KB of 80.7 KB gzip CSS (~41 %).
- `/dostavka-i-oplata/`: 1650 never match → 34.6 KB of 40.4 KB (~86 %). It ships `style.css` (39.8 KB gz) for a page that uses 5.8 KB.
- `/prigorody/gatchina/`: 1701 never match → 37.7 KB of 80.4 KB (~47 %).
- Homepage loads **9** `<link rel=stylesheet>` (fonts, style, mc-2026, premium-overrides, v20-dark-and-fixes, v20-fixes, final-fixes, fonts-italic, fonts-italic-in-noscript). 9 of 30 pages ship ≥9; 6 lean landings ship 2; the rest 1–7.
- Verifier caveat: `:hover`/`:focus` and JS-toggled states are counted as live by my matcher, so these are floors of "dead on this route", not upper bounds.

### Artefacts worth one line each
- `/css/fonts-italic.css` is linked twice by design (media="print" + onload swap, `<noscript>` twin), and measured as **1 request**, not 2: `fonts-italic.css @1616–1854 ms`. Its 2.3 KB / 1.1 KB gz arrive *after* the LCP image — deliberate, documented in the file itself.
- `<noscript>` twins on `/` and `/gallery/` (swiper) are not duplicate fetches either.
- Fonts actually used: 6 woff2 (Jost 300–700 normal; Cormorant 300–700 normal **and italic**), all self-hosted, 0 third-party requests on `/` at 390.
- LCP image `hero-poster-cake.webp` (58 KB) has `fetchpriority=high` + `width/height`; the desktop `head_desktop.avif` preload is correctly `media="(min-width:769px)"` and is **not** fetched at 390.
- `meringue-roll` hero: `<img src=meringue_roll.webp width=960 height=1080>` while the served AVIF is 820×450 (1.82:1) — the intrinsic-ratio mismatch remains at `025b9b2` (wave-1 finding 4 stands, now with the gzip-truthful LCP 1376 ms instead of the inflated 3320 ms).
- CLS on `/` = 0.0099 (2 shifts), both inside the hero, second one at 2489 ms moving `.hero-actions/.hero-features/.hero-sub-4/.hero-trust` up 25 px. `meringue-roll` CLS 0.

## Do-not-reuse list (things that looked like findings and are not)
- "Page weight 1376 KB on gatchina" — that was **uncompressed** static-server bytes. GH Pages serves gzip; real wire ≈600 KB.
- "The same stylesheet is loaded twice on 16 pages" — 15 of those are `<noscript>` twins, 1 is gallery swiper; measured requests: 1 each.
- "`/gallery/` duplicates `swiper-bundle.min.css`" — noscript twin.
- "LCP 4.3 s on `/`" — cold cache + no compression mirror; gzip mirror gives 1.7 s median on the same throttle.
- `/dostavka-i-oplata/`, `/meringue-roll/`, `/gallery/`, `/svadebnye-torty/`, `/otzyvy/`, plus the 6 lean landings, have **no** cart at all — do not extend cart findings to them.

### Dead navigation modules (new, r2)
- `#bottomNav` (legacy `.bottom-nav` bar, 2.5 KB markup, links `#home #catalog #reviews #contacts`) exists on **14** pages — exactly the 14 suburb pages + `/`; in markup it is `display:none` and `js/nav.js:94` hides it again at runtime when `buildNav()` runs (≤768 px). It is kept only as a fallback and is never visible. Not a defect, but it is 34.5 KB of the repository's indexable HTML that says "Главная / Каталог / Заказать торт / Отзывы / Контакты" with the same anchors as the live header — harmless duplication, not a finding.
- `/call/` — `noindex, nofollow`, **0** inbound links from any of the 30 pages, **absent** from `sitemap.xml`. It is reachable only by typing the URL. (Wave 1 listed it among pages sharing the entity `@id`; that part stands.)
- All CTA facts in the captured frames: `/meringue-roll/` first viewport has one visible CTA, `ЗАКАЗАТЬ → #order` (87×44, sticky header) — the **only** interactive target above the fold; its own `#mcNav` sits at `y=864`, i.e. below an 844-px viewport, consistent with the veiled-dock finding. The six lean landings (`/tort-na-den-rozhdeniya/`, `/bento-torty/`, `/detskie-torty/`, `/zakazat-tort-spb/`, `/tort-s-dostavkoy/`, +2) each show `lp-btn lp-btn-primary — «НАПИСАТЬ В WHATSAPP»` inside the first viewport; `/svadebnye-torty/` shows `«УТОЧНИТЬ ДАТУ СВАДЬБЫ ↗» → #wedDateForm` at y=420. So "no order path above the fold" is **false** on 8 of the 9 selling pages — do not generalise the dock finding into a CTA finding.
