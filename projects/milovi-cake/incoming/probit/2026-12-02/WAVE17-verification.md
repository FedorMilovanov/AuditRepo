# WAVE17 — A verification wave: five things done right, and five of my own false positives

**Verdict: no new defect.** This wave exists because I went hunting in five untouched places, found
candidate defects in every one of them, and **each candidate died under a correct probe**. Five of the
things I was about to report were my own measurement errors. That is worth publishing as loudly as a
bug, because a false positive costs the owner exactly as much time as a false negative once it reaches
the queue.

Anchor `Milovi_Cake@025b9b24`, `/tmp/mc` on `:8081`, 390×844 DPR2. Census
`verification-wave-census.json`.

---

## 1. Reduced motion — genuinely correct

`document.getAnimations()` under `reducedMotion: 'reduce'`:

| surface | no-preference | reduce |
|---|---|---|
| `/` at 390 | 31 animations, `vstripMarquee` infinite | **5, none infinite** |
| `/` at 1440 | 29, `shimmerBtn` + `vstripMarquee` + `calcPriceGlow` | **5, none infinite** |
| `/gallery/` at 390 | 66, `sealSpin` + `cardSkelSweep` + `cardSkelGlow` | **1, none infinite** |

Every indefinite animation stops. The ~10 separate `prefers-reduced-motion` call sites in `main.js`,
`mc-2026.js`, `nav.js` and `gallery/main.js` are not decorative — they do the job.

## 2. Social preview cards — 30 of 30 exact

Decoded the actual image headers and compared to the declared metadata: **30 pages, 0 missing files,
0 dimension mismatches, 0 twitter/og divergence**, every one a real `1200×630`. The most common silent
share-breaker in small-business sites is simply absent here.

## 3. Cart drawer semantics — exemplary, and it refuted me

Probed properly (real pointer click on the dock «Корзина», 71×48, `inert:false`, focused):

- closed: `inert` + `aria-hidden="true"`
- open: `role="dialog"`, `aria-modal="true"`, `aria-labelledby="cartDrawerTitle"`, `inert` removed,
  focus moved to `.cart-close`, `body{overflow:hidden}`
- **14 of 14 Tab presses stayed inside** the drawer — a real trap, not a nominal one
- Escape closes and **returns focus to the button that opened it**

That last line is the one I nearly got wrong; see FP-1.

## 4. Delivery prices — 0 drift across 14 suburbs

Every suburb page matches the delivery page exactly (Шушары 600, Красное Село 800, Кудрово 900,
Пушкин/Павловск/Колпино 1 000, Мурино 1 200, the rest 1 500). This is the **third** pricing surface I
have cross-checked (after `CAKE_CONFIGS` and the wedding estimator) precisely because waves 20–21
turned up two constants nobody reconciled — and this one is clean.

## 5. Internal links — 1 855 hrefs, 0 dead

Over 30 pages: **0 dead targets**, 355 fragment links, **0 dead same-page fragments**. The single
`/about/` near-miss is an absolute link to `french.milovicake.ru`.

---

## 6. The five false positives I caught before publishing them

Every one of these would have been a plausible-looking, well-evidenced, wrong report.

| # | what I nearly claimed | why it was my error |
|---|---|---|
| **FP-1** | «Closing the cart never returns focus — 3 of 3 close paths left focus on `BODY`» | I had focused `#cartBtn`, which **wave 3 already measured as 0×0 on mobile**. A `display:none` element cannot hold focus, so `openCart._lastFocused` was never set and `_cartReturnFocus` correctly did its fallback-and-blur. Retested through a genuinely focused trigger: focus returns. **Refuted.** |
| **FP-2** | «The cart overlay has no `role="dialog"`/`aria-modal`» | I probed `#cartOverlay` — the click-to-dismiss **backdrop**. The panel is a sibling, `#cartDrawer`, which has all three attributes. **Refuted.** |
| **FP-3** | «The order form is unusable by keyboard: the submit button is `aria-hidden` + `tabindex="-1"`» | That is the deliberate double-submit guard. The visible anchor `#btnWA` is the accessible control and calls `buildWA(event)`, which `preventDefault`s and anchors the popup to the user's gesture; the hidden submit exists for the iOS keyboard's "Go". **Refuted.** |
| **FP-4** | «27 light / 2 dark contrast failures» | My script fell through to the body colour for text painted over `background-image` gradients, inventing fg/bg pairs that never meet on screen. Paint-aware re-run: **0 failures** on 179/147/236 resolvable elements. **Refuted** — and 90–123 elements per page are still unmeasurable, which I am *not* counting as passes. |
| **FP-5** | «No-JS visitors get a wall of skeleton cards» | `html.no-js` rules hide all four `.skeleton-card` placeholders and render a real 6-item `<ul>` catalogue. **Refuted.** |

FP-1 is the instructive one: the evidence was clean, repeatable, and 3-of-3 — and still wrong, because
the *setup* was impossible rather than the *behaviour* broken. The check that saved it was asking
«could this element hold focus at all?» before trusting where focus ended up.

## 7. Boundaries

- **No live re-read.** Attempted again this wave — `milovicake.ru`, `release.json` and
  `french.milovicake.ru` all returned no connection. The standing boundary holds; nothing here
  reflects the site after the `025b9b24` snapshot.
- Focus tests are emulated touch + real pointer clicks at element centres. iOS/Android chrome
  differences are not observable from here.
- Gradient-painted text stays unmeasurable by computed style; I did not substitute an estimate.
- This wave produced no MASTER row and no new defect, by design. Five clean surfaces with direct
  measurements is the deliverable.
