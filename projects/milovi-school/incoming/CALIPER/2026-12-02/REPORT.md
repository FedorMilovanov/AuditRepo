# CALIPER — Milovi School, wave 2 report (2026-12-02)

Anchor: `FedorMilovanov/Milovi_School` @ `9a0b52e6bcfda5635694b83cf2ec88150b7901e6` (`main`, 2026-11-28), which is also the SHA the live `https://french.milovicake.ru/release.json` returned on 2026-12-02.

> **Anchor still current, checked 2026-12-02.** Live `main` for `Milovi_School` is still `9a0b52e6bcfd` — zero commits since the audited anchor — so none of the eight findings below has drifted. See `../../../milovi-cake/incoming/CALIPER/2026-12-02/data/anchor-drift-witness.json` for the paired check (the Cake anchor did move, by one commit).
Agent: CALIPER. Independent pass — `projects/milovi-school/incoming/` contained only `README.md` when this pass started, and `verified/MASTER_BUG_MATRIX.md` was at 0 rows.

Method: full build at the anchor (`npm ci`, `npm run build`), the complete gate surface, a static sweep of all 172 HTML files, and rendered Chromium measurement at 320/360/375/390/414/430/640/768/1024/1440/1680 px on both long (844–1024) and short (568–740) viewports, with Google Fonts substituted by local `@fontsource` Cormorant Garamond subsets so type metrics are the real ones. Raw numbers: `data/browser-matrix.json`, `data/anchor-table.json`.

---

## 1. What was actually verified (facts)

| Check | Result at `9a0b52e` |
|---|---|
| Build | exit 0; **172** `dist/**/*.html`, **158** article routes, sitemap index + `sitemap-0.xml` with 168 `<url>`, 173 `image:loc`, 158 article `lastmod` values; service-worker cache version bumped |
| Type-check / lint | `npm run check` exit 0, `npm run lint` exit 0 |
| Content + site audits | `audit:content`, `audit:site` (site/media/canon-gateway/research/seo/render/no-js/history/indexnow), `audit:build`, `audit:privacy` all exit 0; `audit:seo` reports **31 030 checks across 168 indexable pages and 158 articles** |
| Not run | `audit:source-links` / `:strict` — needs egress to the 158 citation hosts, which this sandbox does not have. **This pass does not claim that gate green.** |
| Production identity | live `release.json` = `9a0b52e6…` = local HEAD; live `/` and `/privacy/` render the same text as the local build |
| Crawl surface | 0 missing `title`/`description`/`canonical`/`h1`; 0 duplicate titles; 0 duplicate descriptions; descriptions ≤ 160 chars; all 158 article pages carry `Article` JSON-LD with `datePublished` **and** `dateModified` |
| Structured-data honesty | no invented `aggregateRating`, no `availability`, no `keywords` meta; image sitemap emits only `image:loc` (Google's current spec), no deprecated `image:title`/`image:caption` |
| External surfaces | one external runtime dependency family only: `fonts.googleapis.com` + `fonts.gstatic.com` on **169/172** pages. 0 analytics requests before consent. 0 third-party scripts otherwise |
| Internal links | 165/172 pages link `https://milovicake.ru` (667 navigation links + 1 editorial body link), all `target="_blank" rel="noopener noreferrer"` |
| Structured layout | 0 horizontal page overflow at 390 and 1440 on all 10 probed routes (`scrollWidth == clientWidth`) |
| WCAG 2.5.8 (target size, spacing exception applied) | 0 violations across 10 routes at 390 px (92/179/83/85/50/49/24/7/7/6 targets inspected); every dock item measures ≥ 44 px |
| Tap-target false-positive guard | the only flagged pair (`Pâtisserie Russe` breadcrumb, 128×15, over the header logo) is the standard "logo + home breadcrumb" pattern; not reported |
| Consent loader | `public/analytics-consent.js` loads GA/YM **only** after `granted`; `AnalyticsConsent.astro` emits nothing when `PUBLIC_GA_ID`/`PUBLIC_YANDEX_METRIKA_ID` are absent; both come from `vars.*` in `deploy.yml:59-60`; CI builds with `G-CONSENTTEST`/`12345678`. No 3-state pre-attribution defect of the Cake kind exists here: `readChoice()` returns `null` until the visitor acts |
| Service worker | 7-entry precache list, `CACHE_VERSION` build hash injection, `if (url.origin !== self.location.origin) return` — cross-origin font requests are deliberately not intercepted. Correct |
| Typography metrics | with the real face, the hero H1 line 1 is **226 px** of ink at 390 px; with the webfont blocked the same line is **358 px** and is clipped by 14 px at 360 px and 54 px at 320 px |
| CLS | 0.0000 at 390 px on `/`, `/canon/`, `/history/`, `/materials/`; 0.0006 at 1440 px on `/canon/` only. Google Fonts shift is not measurable in this emulation |
| Images | 0 broken images in 20 rendered combinations; every `img` that matters carries `srcset` + `sizes`; hero has `fetchPriority="high"`, `loading="eager"` and a real LCP at 124–172 ms locally. LCP element on `/` is `IMG hero-chef{-960}.webp`; on `/articles/recipe-canele/` it is the `H1` |
| Versioned assets | 0 asset→cache-bust mismatches; canonical/OG/sitemap consistent; `/404.html` and `/offline.html` present |

## 2. Confirmed current state of the existing matrix

`verified/MASTER_BUG_MATRIX.md` is at **0 active rows**, and `WORK_QUEUE.md` states that no optional work is admitted. `MS-GSC-OWNERSHIP-001` is closed with a dated revert (`reverify/REVERIFY_877c8f4_2026-10-29_gsc-ownership-closure.md`) and this pass found nothing that reopens it: robots, sitemap discovery, canonical host and the live SHA all still agree.

Nothing below displaces that closure. The findings are new **current** defects and improvements at this anchor, not a re-litigation of closed work.

---

## 3. New findings

### CALIPER-MS-01 — The whole "Архив по темам" card family is built on `content-visibility: auto` with a wrong intrinsic size, so the section shrinks by 104–414 px the moment it renders, and in-page anchors land off-target

- **Category:** BUG (layout/scroll contract) + SYSTEM ROOT (one CSS declaration drives three separate visible symptoms). Confidence: high — reproduced 5/5 with a controlled A/B.
- **Component:** `src/styles/global.css:773-775`

  ```css
  .cat-img-card-lux {
    content-visibility: auto;
    contain-intrinsic-size: 1px 340px;
  ```

  The card is `width: 100%` of a `grid-cols-1` cell; the replacement height `340px` is only correct at 1024 px and wider. At 320 px the real card is **170 px**, so every not-yet-rendered card reserves double its height.
- **Affected routes:** `/` (the only page that renders `MainCategories`), which is also the landing target of every `/#categories` and `/#archive` link site-wide (header, mobile dock, footer, 165 pages of navigation).
- **Measured, 390×844, `data/browser-matrix.json → F2`:**
  - before any card is rendered: `#categories` = **1475 px**, fourth card = **342 px**, `#archive` sits at document offset **3419**
  - after the cards enter the viewport once: `#categories` = **1346 px**, fourth card = **213 px**, `#archive` at **3290**
  - with `content-visibility` disabled: `#categories` = **1346 px** from first paint and never moves
  - the shift is viewport-dependent: **−129 px** at 390×844, **−295 px** at 360×740, **−414 px** at 375×667, **−345 px** at 320×800. At 640 px, 768 px, 1024 px and 1440 px it is 0 px. **All six figures re-verified in fresh contexts in this pass** (`/tmp/lane_verify4.mjs`) — every one matches to the pixel.
  - **The exact mechanism, now established across 10 cells:** `shift = n × (342 − realCardHeight)`, where **n** is the number of cards still unrendered (a function of viewport *height*) and **realCardHeight** is set by viewport *width*. Verified per cell from the placeholder pattern itself — 320×800 `[170,170,342,342]` → n=2 → 2×172 = 344 (measured 345); 360×740 `[195,195,342,342]` → 2×147 = 294 (295); 375×667 `[204,342,342,342]` → 3×138 = 414 (414); 390×844 `[213,213,213,342]` → 1×129 (129). Positive controls in the same data: 768×1024 `[185,185,185,185]` (2-column, all above the fold, n=0) → 0 px, and 600×800 where the real card (345) is slightly *larger* than the reservation → the section **grows** +5 px. This is the concrete argument for a two-axis matrix: one axis sets `n`, the other sets the magnitude, and neither alone can see the defect.
  - **A correction I had to withdraw from my own work (recorded because it is instructive).** Mid-pass I "corrected" these numbers to −690 at 320 and −443 at 360 — that was **wrong**. I had silently changed the viewport heights to 320×568 and 360×640 while comparing against cells published at 320×800 and 360×740. Because `n` depends on height, a shorter viewport legitimately yields a larger shift: at 320×568 all four cards start as placeholders (n=4 → 690), at 320×800 only two do (n=2 → 345). The original figures were right all along; re-measured at the *same* heights, all six match exactly (`/tmp/lane_verify4.mjs`, table above). The per-card mechanism explanation survives and is in fact confirmed by both runs — it is the explanation that makes the discrepancy obvious instead of mysterious.
- **Consequence A — anchors drift, but only in the *scrolled-then-jumped* scenario. Scope corrected in this pass.** A second method (cold load directly at `/#archive`, fresh context per viewport) **could not reproduce anchor breakage**: the target lands at `top = 84` against `headerBottom = 85`, i.e. flush under the header and correct, at all four phone cells. The reason is mechanical — on a cold load the archive is below the fold, so `#categories` is still a placeholder; the navigation measures the short layout, jumps, and the section above it then shrinks, moving the target **up** into the header rather than past it. The −211 / −45 / −462 readings below are therefore a **post-collapse diagnostic on a page that had already scrolled and settled**, not a landing position a visitor experiences on first arrival. Both are real; they are different scenarios and the row must not conflate them. **Do not claim cold-load anchor breakage.** Detail: `data/collapse-witness.json → assertion_C_diagnosis`.
- **Consequence A, as originally measured (scrolled-then-jumped) — anchors land wrong.** Tapping the header "Открыть архив", the dock "Архив" (`/#categories`) or any `#about` link lands at a scroll offset computed from the *pre-render* layout, and then the document shrinks under it:

  | viewport | landed scrollY − target offset | `#archive` top in viewport | section heading top | header bottom |
  |---|---|---|---|---|
  | 360×740, as shipped | −84 px | **−211** | **−67** | 85 |
  | 390×844, as shipped | −84 px | −45 | +99 | 85 |
  | 320×568, as shipped | −84 px | — | **−462** | 85 |

  With `content-visibility` disabled the same taps land at `target top = +84`, heading at +228 — i.e. the difference is structural, not a rounding artefact. At 360×740 the user arrives with the section heading **67 px above the top of the screen and under the sticky header**: they see the middle of a card, not the section they asked for.
- **Consequence B — the card text is clipped even after render.** Each `aspect-[16/10]` media box is the *only* in-flow child (measured: card 213 px, media 211 px), and the 300–376 px text block is absolutely positioned over it inside a card with `overflow: hidden`. Measured visible share of each text element inside the card, real webfont loaded:

  | viewport | card height | "Nouveau/Биографии" badge | card title | description | "58 материалов / →" |
  |---|---|---|---|---|---|
  | 320 px | 170 | **0 %** | **0 %** | 100 % | 100 % |
  | 360 px | 195 | **0 %** | **50 %** | 100 % | 100 % |
  | 375 px | 204 | **0 %** | **81 %** | 100 % | 100 % |
  | 390 px | 213 | **0 %** | 100 % (4th card 56 %) | 100 % | 100 % |
  | 414 px | 228 | 100 / **18** / 100 / **18 %** | 100 % | 100 % | 100 % |
  | 768 px | 225 | 93 / **3** / 93 / **0 %** | 100 % (4th 74 %) | 100 % | 100 % |
  | 1024 px, 1440 px | 300 / 380 | 100 % | 100 % | 100 % | 100 % |

  Witness: `shots/cards_final_390.jpg` — the top of "Шефы & Мастера" is cut by the card edge and the category eyebrow badge is entirely absent on every card. The badges are the only place on the page where "Биографии · Школы", "Nouveau", "Аналитика · Рейтинги · Статистика" are stated.
- **Why it is not a taste call:** a clipped accessible name (`Нouveau` badge, card eyebrow) and an anchor that lands 200 px past its target are both correctness failures, and the root is one declaration, not the visual design.
- **Second witness (W3 artifact + W2 source), independent of the browser harness:** `data/spot-witness.json` — the shipped bundle `dist/_astro/BaseLayout.D27Jf6bU.css` really contains `content-visibility:auto;contain-intrinsic-size:1px 340px`, `dist/index.html` really nests the only in-flow child as `div.cat-card-img-wrap-lux` (`aspect-[16/10]`) with the text in `div.cat-card-body-lux absolute inset-x-0 bottom-0` under a `button` that has `overflow-hidden`, and the measured card heights at 320–768 px (170/195/204/213/228/238/225) never equal the declared 340 px. Source chain: `global.css:773-775` ← `MainCategories.tsx:122,130,137,164`.
- **Fix direction:** `contain-intrinsic-size: auto 213px` (or drop the declaration for this class and keep it for the leaf-only gallery cards) so the placeholder matches the real box, and let the media box grow with the text — e.g. give `.cat-card-img-wrap-lux` a `min-height` derived from the text block, or move the overlay text back into flow at `<sm`. Re-run `audit:visual_site` and the anchor probe as acceptance.
- **Independent verification:** W3+W2 spot-witness recorded above; still needs a second *runtime* angle (a different engine or a different harness) before MASTER admission.

- **History (W6, `data/lifecycle-witness.json`):** the pair was added by `c30d560` (2026-05-20) inside a commit titled *«fix reference interactions gallery stats and performance»*, with a comment explaining the backdrop and **none** explaining 340 px. `git log -S '340px' c30d560..9a0b52e` is empty — the reservation has never been re-measured in 69 days, while two later commits (2026-11-15) changed the card's `sizes` and left the number alone. This is never-correct-by-design, not a regression: do not hand-tune it a second time, derive it.

### CALIPER-MS-02 — On every phone narrower than 430 px the single primary call to action is covered by the fixed bottom dock

- **Category:** BUG (interactive element obscured). Confidence: high — same defect measured on the rendered page and confirmed by real touch.
- **Component:** `src/components/MobileBottomBar.tsx:58` (`fixed inset-x-4 bottom-5 z-40 md:hidden`, opaque `bg-[var(--bg-overlay-95)]` pill, 64 px tall) against `Hero.tsx` CTA row, which is laid out in normal flow with no bottom clearance.
- **Measured, `data/browser-matrix.json → F1`** (real webfont metrics, dock top / CTA rect):

  | viewport | dock top | "Открыть архив" | covered | tap at CTA centre lands on |
  |---|---|---|---|---|
  | 375×667 (iPhone SE 2/3, 8/SE) | 584 | 573–624 | **79 %** | dock "Архив" |
  | 360×740 (Galaxy S8/S9, many Androids) | 657 | 573–624 | 0 % ("Milovi Cake →" 66 %) | dock |
  | 390×844 (iPhone 12/13/14) | 761 | 721–772 | 22 % | CTA |
  | 414×896 | 813 | 767–818 | 10 % | CTA |
  | 430×932 | 849 | 799–850 | 1 % | CTA |

- **Confirmed by input, not only by geometry** (`/tmp/tap375.mjs`): at 375×667 a touch at `(100, 615)` — the lower fifth of "Открыть архив", a natural thumb position — hits `A[href="/#categories"]` in the dock, and the page lands on the categories block without the `#archive` hash. At 360×740 the same coordinate hits the CTA itself, so the failure is a function of viewport height, not of the element.
- **Also on the desktop-side:** the dock is `md:hidden`, so 375–767 px *phone-landscape and small-tablet* widths keep the pill while the hero gains height and the overlap disappears — the defect is specifically portrait phones with viewport height 640–860.
- **Witness:** `shots/cta_390x667.jpg` (SE 2 geometry) shows the pill sitting on top of both buttons.
- **Why it matters:** the hero's primary action is the archive entrance on a documentation site whose whole product is the archive, and on the most common small-phone geometry the first tap goes to a different section.
- **Fix direction:** reserve the dock's height at the end of the hero (`padding-bottom: calc(64px + 1.25rem + env(safe-area-inset-bottom))` on the hero content, keyed to the same 5.5rem+inset token `ScrollToTop` already uses), or make the dock non-overlapping (sticky after the first screen instead of `fixed`). The expression already exists twice in the codebase — `src/components/ScrollToTop.tsx:14` and `src/components/Toast.tsx:73`, both `max-lg:bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))]` — against the dock's own `bottom-5` + 64 px height (`MobileBottomBar.tsx:58`). See `data/dock-clearance-witness.json`.
- **Independent verification:** none yet.

- **Re-measured by a second method (20-point cover fraction, fresh context per viewport, `data/collapse-witness.json → assertion_B_diagnosis`):** 360×640 **95 %**, 375×667 **80 %**, 390×844 **25 %**. Consistent with the published 79 % / 22 % within sampling error, and it surfaces one thing the single-point method missed: **at 320×568 the dock covers only the CTA's lower ~37 px of 51**, so a 320-only probe would have under-reported this row. 360×640 is the worst cell, and reaching it required the height axis — which is the concrete argument for MS-07.
- **History (W6):** the dock and the lift expression shipped together in `2b8aa17` (2026-05-07), so the convention is exactly as old as the dock and the hero simply never adopted it — the flaw is 209 days old at the anchor.

### CALIPER-MS-03 — The first-visit consent panel covers the mobile navigation it says is not restricted, has no Escape and no close affordance, and leaks Tab focus to the page behind it

- **Category:** BUG (accessibility of a blocking overlay + privacy statement about the site's own navigation). Confidence: high on mechanism; owner decision on the wording.
- **Component:** `public/analytics-consent.js` — `open()` builds `role="dialog" aria-modal="false"`, autofocuses `[data-choice="denied"]`, and there is **no** `keydown`/Escape handler, no close button, no focus trap, no `inert` on the background. Compare `src/hooks/useModalFocus.ts`, which the product *already owns* and which does implement trap + scroll lock + `inert` for the command palette and search dialog — the consent panel is the one overlay that bypasses it.
- **Measured, `data/browser-matrix.json → F6`, 390×844 first visit** (script loaded the way a production build with `vars.PUBLIC_GA_ID` set would):
  - panel rect `[14, 526, 362, 300]`, opaque; dock rect `[16, 761, 358, 64]` → **overlap 358 × 64 px, i.e. 100 % of the dock is covered**. A tap at the dock's centre resolves to `BUTTON.prs-consent__deny`.
  - The same at 375×667: overlap 343 × 64 (100 % of the dock).
  - The panel copy reads «Отказ не ограничивает чтение, поиск и сохранение материалов» — while «Домой / Архив / Статьи / О нас / Поиск» are literally unreachable until a choice is made.
  - `Escape` → panel stays open (`stillOpen: true`).
  - Tab order from the panel: `Без аналитики` → `Разрешить` → **`Перейти к содержимому`** (the page skip link) → **`Pâtisserie Russe`** (the header logo) → **`Поиск⌘K`**. Focus escapes a dialog that is visually still on top of the content and the dock.
  - No value is written to `localStorage` merely by opening (`storedChoiceAfterOpen: null`) — the Cake pre-attribution defect is **not** present here. Credit where due.
- **Also measured (not a defect, recorded so it is not re-reported):** `@media(max-width:1023px){.prs-consent-settings{display:none}}` is deliberate (the comment says mobile reopens settings via Menu → Privacy), so the 0×0 settings rect on phones is by design, and the settings pill does **not** collide with the scroll-to-top button.
- **Source witness for why the overlap is avoidable** (`data/dock-clearance-witness.json`): the panel's geometry is defined inline in `public/analytics-consent.js:52` as `bottom: max(18px, env(safe-area-inset-bottom))` — it is anchored to the *viewport*, with no knowledge of the dock. Everything else that floats above the bottom of a phone screen in this product already lifts itself over the dock with one shared expression: `src/components/ScrollToTop.tsx:14` and `src/components/Toast.tsx:73` both carry `max-lg:bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))]`, and the dock itself is `fixed inset-x-4 bottom-5 z-40 md:hidden` (`MobileBottomBar.tsx:58`) — i.e. 20 px + 64 px + inset ≈ the 5.5rem the other two use. The consent panel is the one overlay that ignores the house expression it sits next to. Note the z-ladder is deliberate and should be left alone: consent `2147483000` > settings pill `2147482000` > dock `z-40`, so the fix is clearance, not stacking.
- **Correction to this row, from comparing the two sites (this pass):** I originally framed the `aria-modal="false"` and the absent scroll lock as one accessibility gap. That conflates two things, and the contrast between the two halves shows which is which. **Cake** declares `role="dialog" aria-modal="true"` over a full-viewport overlay (`.mc-consent-overlay{position:fixed;inset:0}`) and *tries* to lock scrolling. **School** declares `aria-modal="false"` on a bottom sheet (`bottom:max(18px,…)`, `width:min(760px,calc(100% - 28px))`) and *never attempts* a lock — no `overflow` toggle anywhere in `public/analytics-consent.js`. So School's scroll behaviour is **not a bug**: the page must stay scrollable, or the content behind a sheet the copy calls non-restricting becomes unreachable. `aria-modal="false"` is arguably the *correct* value for a sheet, and the real MS-03 defect is narrower than I wrote: **the sheet is modal in effect — 100 % of the dock covered — while advertising itself as non-modal.** Cake has the opposite inconsistency: modal announced, non-modal achieved, because the lock silently fails (MC-06). **Each site is wrong in the opposite direction, and neither can be fixed by copying the other.** That is a cleaner statement than "both have an aria-modal problem", and it is the reason both rows deserve a witness rather than one merged fix.
- **Fix direction:** three separate edits, one change: (a) reuse `useModalFocus`'s contract for the injected panel — trap Tab, `inert` the background, restore focus; (b) add Escape and an explicit "Закрыть" (leaving `choice` unset, which is the honest state); (c) adopt the existing dock lift in the panel's own CSS — `bottom: max(calc(5.5rem + env(safe-area-inset-bottom)), 18px)` below 768 px, exactly the `ScrollToTop`/`Toast` expression — so the panel rests above the dock instead of on top of it. **Do not** try to solve this with `--prs-consent-clearance`: that token protects the gallery preview from the *panel* (`global.css:886-887` and `:932`, both `.gallery-preview-*`), it does not describe the dock, and it is set once at load (`analytics-consent.js:26`). Alternatively, if the panel must stay where it is, fix the sentence to say the navigation is unavailable until the visitor answers.
- **Differential test — the gate passes on the same build (`data/gate-differential-witness.json`).** This is the strongest check available without a second person, so it was run. On the configured build (`PUBLIC_GA_ID=G-CONSENTTEST`, 169 pages), the repository's own required CI gates were executed with the exact flags the workflow uses: `audit_ui_interactions.mjs` → **38/38 passed, exit 0**; `audit_consent_browser.mjs` → **"Consent lifecycle audit passed", exit 0**. On that same `dist`, my probe at 375×667 and 390×844 finds: dock **100 % covered**, a tap at the dock's centre hitting a **consent button**, **Escape does not close**, **no close control** (`controls: ["политике конфиденциальности","Без аналитики","Разрешить"]`), and **Tab leaving the panel on the second press** (`Разрешить` → `Перейти к содержимому`). The panel rect `[14,526,362,300]` and dock rect `[16,761,358,64]` reproduce the original F6 measurement exactly. Both gates are green for sound reasons — they measure different routes at different viewports — and the defect sits in the intersection neither covers.
- **Why the existing gate is blind to it (verified, and the reason this row needs a fix instruction attached):** `scripts/audit_consent_browser.mjs:44` and `:110` create their contexts with `browser.newContext()` and **no `viewport`** option → Playwright's default `1280×720`. At 1280 the dock is `md:hidden`, so the 100 % dock coverage never exists in the gate's viewport; and the gate asserts focus *restoration* (`:85`) but never `Escape`, close, `inert` or Tab containment. This is a precise, cheap fix: three assertions in the file that already opens this panel, plus one viewport. Note also that this is the only browser audit in the repo with **no** explicit viewport at all.
- **Regression risk:** `audit:consent` (browser) and `audit:visual_site`'s dialog checks read this file; a DOM restructure touches `tests`/`scripts` that assert the two `[data-choice]` buttons.
- **Independent verification:** none yet.

- **History (W6/W5) — the strongest lifecycle result in the package (`data/lifecycle-witness.json`):** this is a **missed migration**, not a fresh design mistake. The panel arrived 83 days *after* the dock (`0f7b844`, 2026-07-28) and was anchored to the viewport. Then `f540e8d` (2026-11-05, *«fix(ui): reading progress, gallery preview and consent overlap»*) addressed exactly this collision: it **invented** `syncConsentClearance()` / `--prs-consent-clearance` for the gallery preview, wrote the comment *«Hiding the floating control prevents covering bottom navigation or page CTAs»*, and hid the mobile pill instead of lifting anything. One commit held all three facts — a known collision, a clearance variable and a dock lift that had existed since May — and used none of them for the panel. **The fix is therefore completing a migration that was started, not choosing a new design.**
- **Counterweight, recorded deliberately:** the pill may have been hidden because a panel that already covers the dock makes a pill redundant rather than merely colliding — under that reading MS-05 is a design decision, not a defect. History cannot settle intent; that is an owner fact. MS-03 stands regardless, because the objection is to the blocking panel, not to the pill.

### CALIPER-MS-04 — Webfonts are the only way the design exists, and a blocked `fonts.googleapis.com` changes the layout enough to clip the hero headline

- **Category:** NECESSARY IMPROVEMENT (robustness) — not a privacy contradiction (see §4). Confidence: high on measurement, medium on the real-world frequency of the failure.
- **Component:** `src/layouts/BaseLayout.astro:150-161` (preconnect + `preload as=style` + `stylesheet` for 3 families), `src/styles/global.css:6-7`. **0** `.woff2` files in `dist`; 169/172 pages depend on the external stylesheet.
- **Measured, `data/browser-matrix.json → F5`** (hero line 1 `Французская`, real face vs. blocked stylesheet):

  | viewport | webfont | fonts blocked | clipped |
  |---|---|---|---|
  | 320 px | 226 px ink | **358 px** | **54 px** |
  | 360 px | 226 px ink | **358 px** | **14 px** |
  | 375 px | 226 px | 358 px | 0 px |
  | 390 px | 226 px | 358 px | 0 px |

  The fallback (`Playfair Display` → `ui-serif` → Georgia) is ~1.55× wider than Cormorant Garamond on Cyrillic, while the CSS already compensates with `letter-spacing: -0.08em` tuned for Cormorant. Witness: `shots/h1clip_320.jpg`, `shots/hero_edge_320.jpg` — at 320 px the last letter of «Французская» is drawn past the section's `overflow-hidden` edge.
- **When this actually happens:** blocked/ISP-filtered Google domains (the site's own audience is in RU/UA/BY where `googleapis.com` is intermittently unavailable), corporate proxies, uBlock-style lists that block Google Fonts, and offline PWA use — the service worker explicitly ignores cross-origin requests (`public/sw.js:88`), so the offline shell has **no** fonts at all.
- **Fix direction:** self-host the three families as `.woff2` (Cormorant Garamond cyrillic+latin already exists as `@fontsource` subsets, ~13–23 KB per subset), keep `display: swap`, and add `size-adjust`/`ascent-override` `@font-face` fallbacks only if self-hosting is refused. Precache the two hero-critical subsets in `PRECACHE_ASSETS`.
- **Not claimed:** LCP or CLS damage. Both were measured and are negligible here (§1: CLS 0.0000–0.0006, LCP 124–172 ms local). The claim is *layout integrity under font failure*, nothing about Core Web Vitals.
- **Independent verification:** none yet.

### CALIPER-MS-05 — The consent panel's own stylesheet disables the settings control below 1024 px, so a phone visitor can only change their analytics choice through a two-step Menu → Privacy detour

- **Category:** NECESSARY IMPROVEMENT (privacy UX reachability). Confidence: high on mechanism, product decision on whether it is acceptable.
- **Component:** `public/analytics-consent.js:58` — `@media(max-width:1023px){.prs-consent-settings{display:none}}`, with the comment *"Mobile visitors can reopen settings via Menu > Privacy, then the privacy-page button."*
- **Verified path:** header hamburger → «Конфиденциальность» (`Header.tsx:193`) → `/privacy/` → «Открыть настройки аналитики» → `window.MiloviSchoolConsent?.open()`. It exists and works; it is three taps deep, and the button only renders when the live build has an analytics id (locally it prints «Аналитические счётчики сейчас не подключены», which is correct for a build with no ids).
- **Why raise it at all:** on desktop the same choice is one visible pill away; on mobile the withdrawal of consent — the operation privacy rules care most about — is hidden behind a menu. This is a compliance-adjacent asymmetry, not a bug.
- **Fix direction:** either keep the pill on mobile but stack it above the dock, or add «Настройки аналитики» to the footer, which every page renders. If the pill is restored on phones, it must take the same lift the panel needs — `bottom: max(calc(5.5rem + env(safe-area-inset-bottom)), 14px)` (today `analytics-consent.js:55` sets `bottom: max(14px, env(safe-area-inset-bottom))`), otherwise the fix for this row creates an MS-02-class overlap of its own. Both the pill and the panel ignore the dock lift that `ScrollToTop.tsx:14` and `Toast.tsx:73` already apply; see `data/dock-clearance-witness.json`.
- **Independent verification:** none yet.

### CALIPER-MS-06 — One chef is spelled two ways; the wrong spelling also reaches every screen-reader user twice, and the correct pages lose their first name

- **Category:** BUG (copy correctness / entity consistency). Confidence: high — deterministic string counts, re-verified in this pass.
- **Source:** `src/components/Hero.tsx:47` — `{ name: 'Николя Пасьелло', id: 'nicolas-paciello' }`. It is the only place in `src/` with that spelling (`grep -rn 'Пасьелло' src/` → one hit). `src/data/categories.ts:19` has `{ id: 'nicolas-paciello', name: 'Николя Пачелло' }`, and the corpus uses «Пачелло» — but see the precision note below, because part of that corpus drops the first name entirely.
- **Corrected counts (this pass replaced a single grep with a visible-text count, because plain `grep -ro` also matches the hydration payloads):**

  | where | «Пасьелло» | «Пачелло» |
  |---|---|---|
  | `/` — visible text | **2** | 1 |
  | `/` — hydration payloads only | — | 8 |
  | `/articles/paciello-childhood/` | 0 | 23 |
  | `/articles/paciello-cinqsens/` | 0 | 18 |
  | `/articles/paciello-praline-art/` | 0 | 18 |
  | `/articles/paciello-flan-parisien/` | 0 | 15 |
  | `/materials/` | 0 | 8 |
  | `/articles/paris-brest-race-dessert/` | 0 | 4 |
  | `dist/article-index.json` | 0 | 8 |
  | **visible total** | **2** (both on `/`) | **87** across 7 pages |

  The earlier "×265" figure was a raw grep over all of `dist` and double-counted serialised payloads (8 on `/` alone) — it was not wrong so much as uncalibrated. The defensible statement is: **the wrong spelling appears only on `/`, twice in visible text, and zero times anywhere else; the correct spelling appears on 7 pages, 87 times.**
- **New sub-fact — the wrong spelling is the one assistive technology hears twice, and it is announced in an attribute.** `Hero.tsx:181` renders the marquee track **twice** for a seamless loop; the second copy is correctly marked `aria-hidden="true"` (`:181`) and `tabIndex={-1}` (`:189`). But both tracks carry `title={\`Перейти к материалам — ${chef.name}\`}` (`:190`), and **`title` on an `aria-hidden` element is still exposed as an accessible name/description in several AT/browser combinations** — the `aria-hidden` hides content, and a tooltip attribute is not content in the same sense. So a screen-reader user can meet «Николя Пасьелло» twice in the accessible-name space while the visible duplicates are suppressed. This is a sub-fact of the same one-string fix, recorded because suppressing it needs `title` on only the visible track (or `aria-hidden` on both the element *and* its tooltip), which the current markup does not do.
- **Second sub-fact — 4 of the 7 pages that spell the name correctly never print his first name.** The titles on `/articles/paciello-praline-art/` («Пачелло: …»), `/articles/paciello-cinqsens/` («CinqSens Пачелло: …») and the film/`/materials/` listings use the surname alone, while `/` uses the full «Николя Пасьелло». So on the one page where the spelling is wrong, it is also the most complete form. Not a separate row — noted because a reader searching the name has to match two different strings.
- **Why it matters:** the marquee is the home page's chef index and every one of those names is a button that filters the archive. It is the first thing a visitor can click, and it is the one place in 172 pages where this person is named incorrectly.
- **Fix direction:** stop hardcoding — derive the marquee from `categories.ts` (`MARQUEE_CHEFS` already stores only `{name, id}`, and `categories.ts` holds both for every chef), which removes the drift permanently rather than for this one string. Put `title` on the non-`aria-hidden` track only.
- **History (W6):** the one-string divergence has no fixing commit; `MARQUEE_CHEFS` was introduced as "F-11: Structured chef names with their category IDs for clickable marquee" (`Hero.tsx:33`), i.e. the array was hand-written at the moment the source of truth already existed.
- **Independent verification:** none yet.

### CALIPER-MS-07 — No browser gate ever uses a short-phone viewport (568/667/740 px tall); widths are swept only on two routes the defect is not on

- **Category:** SYSTEM ROOT (verification coverage). Confidence: high — every viewport in the audit surface was enumerated from source.
- **Corrected claim (this replaces an earlier, too-broad draft of this row).** The earlier wording said "every gate samples 390×844 only". That was **wrong** and is withdrawn: `audit_ui_interactions.mjs:52` already sweeps `[320, 360, 390, 420, 768, 1024, 1280]`, and `:470` sweeps `[320, 360, 390]` on four trust pages. Width coverage is better than I first claimed. What survives is narrower and more specific — two independent gaps:
- **Gap A — the height axis is the real hole.** Across all browser audits, the viewport heights in use are `{400, 800, 844, 860, 900, 1000, 1024}`. **No audit anywhere uses 568, 640, 667 or 740.** Verified: `grep -l '667\|740\|568' scripts/*.mjs` → no match. The two smallest heights are `audit_ui_interactions.mjs:121` → `320×400` (an empty-state dialog, not a layout) and the wordmark sweep which pins `height: 900`. Since MS-02 is a *pure height* defect — the same CTA is 79 % covered at 375×667 and 22 % covered at 390×844, because the hero's position is fixed in flow and only the viewport gets shorter — no existing check could ever have seen it.
- **Gap B — the width sweep does not touch the affected route.** The 320–1280 sweep runs on `/articles/recipe-kouglof/`, `/articles/recipe-macarons-herme/` and the four trust pages (`audit_ui_interactions.mjs:20, :470`). `audit_visual_site.mjs:295` does load `/` on a phone — but at one geometry (`390×844`), and its `/` assertions are about the nav menu, the search palette and banner containment, not the card grid or the hero CTA. So the home page — where MS-01, MS-02, MS-04 and MS-06 all live — is width-swept **zero** times.
- **Why the grep-shaped gate misses it:** `audit_ui_interactions.mjs:64` already performs the exact `elementFromPoint`-at-centre assertion that MS-02 needs — on the header search button. The technique is present and correct; it is simply never pointed at the hero CTA or the card grid. That is the cheapest possible fix and it is not a new invention.
- **Consequence, restated per defect:** the gates cannot see MS-01 (shift −129 px at 390 but −414 px at 375, and `/` is width-swept zero times), MS-02 (needs a height below 844; no audit has one), MS-04 (clipping only at ≤360 px on `/`, which the width sweep does not visit) or MS-03 (dock overlap is total at both geometries, but Escape and Tab-containment are not asserted at all — see the fix direction). MS-06 is a copy string, not a geometry defect, and is out of this row's scope.
- **Fix direction:** add a two-axis matrix to the existing browser audit — minimum `{320,360,375,390,414} × {568,640,740,844,932}` — and assert three things that would have caught this pass: (a) `document.body.scrollHeight` is identical before and after a full scroll-through on `/`; (b) no interactive element's centre point resolves to a different element at `elementFromPoint`; (c) an anchor jump lands with the target's top within `[headerBottom, headerBottom + 120]`.
- **Full proposal:** `MS-07_viewport_lane_proposal.md` in this directory — the 14-cell matrix, runnable code for all three assertions, the two visibility traps that produced false positives in this pass, the cost estimate, and an explicit list of what the lane would **not** catch.
- **Independent verification:** none yet. The differential test (`data/gate-differential-witness.json`) shows the gates green and the defect real on one build, but the gate run and the probe were both produced by me in one session — it removes the "the gate would have caught it" objection, not the "one author wrote both sides" one.
### CALIPER-MS-08 — One article of 158 ends with a transactional order CTA that contradicts the page's own byline, and links the library to itself

- **Category:** SYSTEM ROOT (editorial boundary / inherited-content admission). Confidence: high on the artefact and the contradiction; **owner decision** on whether a commercial CTA belongs in the corpus at all.
- **Evidence:** `src/data/historyArticles.ts:119`, rendered as a standalone body paragraph on `/articles/confectionery-profession-history/` (byte offset 27769 of `dist/articles/confectionery-profession-history/index.html`):
  > 🎂 Нужен торт к празднику или десерты для гостей? Загляните в [MILOVI CAKE](https://milovicake.ru/) — здесь можно выбрать и заказать подходящий вариант.
- **Three distinct problems in one paragraph**, all witnessed in `data/editorial-boundary-witness.json`:
  1. **It is transactional, and it is the only reader-directed one.** A full sweep of all 158 rendered bodies for `{заказать, закажи, купить, в корзину, оформить заказ, на заказ}` returns **three** hits — and the other two are legitimate subject-matter prose, which is what makes the discriminating test worth stating precisely:
     - `genin-autodidact` — «mille-feuille, который делают **на заказ**»: a description of a *third-party* patisserie (Jacques Genin), third person, correct.
     - `mercotte-macarons` — «Стандартная ошибка: **купить** дешёвую миндальную муку»: pedagogical advice to a baker, not a call to the reader, correct.
     - `confectionery-profession-history` — «Загляните в MILOVI CAKE … здесь можно выбрать и **заказать**»: second person, imperative, reader-directed, and it is the only one of the three that points at the commercial site. The `grep -rc 'заказать' src/data/*.ts` count that an earlier draft of this row leaned on (`historyArticles.ts:1`) was a weaker test than that sweep; the sweep is the defensible form.
  2. **It contradicts the same page, 67 KB later.** The CTA renders first; the byline renders after it (`ArticleView.tsx:960-975`): «Этот материал — учебный разбор …, **а не коммерческое меню**». The `MiloviCakeArticleNote` aside between them says «без меню и обещаний». And `src/data/entityGraph.ts:18-24` `EDUCATIONAL_DISCLAIMER` — shipped as JSON-LD on this very page — states «Учебные материалы не являются меню или производственными технологическими картами кондитерской Milovi Cake». The page therefore asserts the boundary in schema, aside and byline, and an invitation to order in the body.
  3. **It links the library to itself.** The paragraph immediately above (`historyArticles.ts:117`) reads «можно продолжить чтение в образовательной библиотеке [Milovi School](https://french.milovicake.ru/)» — on a page that *is* `french.milovicake.ru`. This is the corpus's **only** self-referential absolute link inside an `<article>` (1 of 158 routes; every other route's bakery links sit in the byline or footer).
- **Scope of the root cause, measured.** Exactly **1 of 158** routes carries a `telegra.ph` citation, and it is this route. So the class is real but the population is one: this is a single inherited article, not a systemic import pipeline. The admission gap is worth a row because the corpus is growing; it is not worth an emergency.
- **Provenance — this is a transplant artefact, not a decision.** The paragraph is verbatim (emoji included) from the article's own cited «Первоначальная публикация» (`telegra.ph/Kto-pridumal-konditerskoe-delo-…-11-07-2`). On Telegraph, published under MILOVI CAKE, both links point *outward* — to the School and back to the bakery — so the pair is coherent. Copied into the School article, the same paragraph becomes circular plus transactional. That is why the row is filed as SYSTEM ROOT rather than as a typo: the admission step that carried the body across did not re-check the body's own claims against the destination's documented boundary.
- **Why it matters:** the whole pre-existing governance of this repo is built around that boundary — `AI_DO_NOT_TOUCH_GUARDRAILS.md:136`, `AGENTS.md:57`, `o-konditere/index.html` (two dedicated sections), `Footer.tsx:46`. A single order CTA inside the library gives a reader (and a reviewer) a defensible reason to say the educational claim is nominal. It is also the cheapest possible finding to fix, in a corpus of 158 articles.
- **Fix direction:** (a) delete the paragraph outright — the article already ends on «Что стоит запомнить», the byline and the sources, and loses nothing; (b) or, if the owner wants a hand-off kept, replace it with the non-transactional form already used elsewhere («Коммерческий сайт кондитерской: milovicake.ru», `Footer.tsx:46`) and drop «заказать» and the emoji; (c) in the same edit, change `historyArticles.ts:117`'s absolute `https://french.milovicake.ru/` to a relative `/` or remove the self-reference. **Not** a proposal to remove the bakery links from the byline/footer — those are correct and carry the boundary text.
- **Prevention (the root half):** the build has no check that a transplanted body stays consistent with its destination's boundary — `audit:content` passes on this page. Two assertions, in order of reliability:
  - **(i) No absolute self-link inside an article body.** Zero false positives in 158 routes today (exactly one hit, this page). Cheap, mechanical, and it catches the mechanism: a body written for another host.
  - **(ii) No order verb *inside a sentence that links to the commercial site*.** This must be scoped, not a bare word-list: a naive "no transactional verbs" gate fails immediately on the two legitimate hits above (`genin-autodidact`, `mercotte-macarons`), both of which are correct editorial prose. The reliable discriminator is co-occurrence — a verb from `{заказать, закажи, оформить заказ, в корзину}` in the same paragraph as an `href` to `milovicake.ru` — which fires on exactly one paragraph in the corpus.
- **History (W6) — the transplant was authorised by a written rule, and the rule is sound:** `ebbb5aa` (2026-11-07), the commit that launched the history library, carries the docblock *«This entry is an editorial adaptation of MILOVI CAKE's existing 2026-11-07 Telegraph publication; original archive source links remain in the article.»* That instruction is correct for **citations** — a source link must survive adaptation. It was applied to a sentence that was never a citation: the publisher's own cross-sell paragraph. The defect is a **scope error in a good rule**, which is why fixing only the sentence would leave the next adaptation free to repeat it. Never repaired: only `ebbb5aa` and `1e42ab5` touch the string, the latter re-adding it during an unrelated audit commit.
- **Independent verification:** none yet — the second angle here is a source+provenance read (`data/editorial-boundary-witness.json`), which is W2/W3, **not** an independent W4+ witness. It should be confirmed by someone who has not read this report.

- **Google Fonts and the privacy page.** `/privacy/` says, in its own words: «Отдельно от аналитики, страницы загружают веб-шрифты через Google Fonts с серверов Google. Запросы за таблицей стилей и файлами шрифтов выполняются при открытии страниц независимо от выбора аналитического согласия». That is accurate and unusually explicit. **No contradiction, no privacy row.** The only issue is the fragility measured in MS-04.
- **Consent semantics.** Unlike the Cake loader, `readChoice()` returns `null` until a real choice, nothing is persisted on open, and `denied` only exists after the visitor presses «Без аналитики». Green.
- **Pre-consent network.** 0 requests to `googletagmanager.com`, `google-analytics.com` or `mc.yandex.ru` before `granted`; `location.reload()` on revoke is documented in the policy.
- **Article titles 61–90 characters.** 153/158 exceed 60 chars and 128 exceed 70, but `docs/PRODUCTION_SECTION_PLAYBOOK.md:98` explicitly says *"Google не задаёт фиксированного лимита символов для `<title>`; presentation может быть обрезана под устройство. Любой внутренний лимит title/description — house style, не поисковый стандарт"*, and AGENTS §6 repeats it. Titles are unique, descriptive and unhidden. **Not a defect, not a house-style breach.**
- **`lastmod` vs. publication date.** 156/158 articles carry a `dateModified` later than `datePublished`, in five corpus-wide waves (2026-08-03 ×104, 2026-09-16 ×26, 2026-11-08 ×19, 2026-08-10 ×6, 2026-11-27 ×2). `src/data/library.ts:104-118` documents the wave semantics and makes a later per-article correction win, and the visible «обновлено» date on the article page agrees with the JSON-LD and the sitemap. This is a truthful bulk-edit record, not synthetic freshness. **No row** — but a re-verifier should check that a *new* wave does not silently overwrite an older per-article correction.
- **Sitemap `lastmod` absence on the 10 static pages.** Deliberate (`astro.config.mjs:62` — "static pages are not given synthetic timestamps"). Correct per Google's guidance.
- **WCAG 2.5.8.** Two runs disagreed at 390 px (0 vs. 1 flag on `/history/`); the flagged element is the breadcrumb link above the header logo, wrapped by a 197×44 `haptic-btn`, and the 24 px circle test passes. Recorded in §1 as 0 violations; my earlier probe that reported "1" is superseded by the spacing-exception run.
- **The obscured-sub-control scare.** An early probe reported «В закладки / Ссылка / Поделиться» as 100 % covered by the article's fixed reading bar at 390×844. **Withdrawn:** a real Tab press scrolls the target into view above the bar (measured: focus → `scrollY` 344, control 100 % visible above `barTop`). What survives is narrower and is folded into MS-07 as a coverage gap, not a defect.
- **The 375 px "100 % hidden" reading in `data/browser-matrix.json → F4`.** That harness focused the buttons programmatically *before* the browser could scroll; at 375×667 the row genuinely sits below the fold on first paint, but keyboard and assistive navigation scroll it into view correctly. **Withdrawn as a defect** — kept in the data file only as the trigger that produced MS-07.
- **`canon-research-timeline` label alignment.** The earlier suspicion that a period prints the *next* work's name is **not** a data bug: `src/data/canon-research.ts` pairs each `date` with its own `workIds`, and the rendered rows measure date-box top 150 / title top 236 (mobile) and 222 / 264 (desktop) — each date belongs to its own card. **Withdrawn.**
- **Horizontal overflow at 360 px on `/canon/`.** The 12 "overflowing" nodes are the horizontal `canon-technique-scroll` strip, which is a legitimate scroll container. **Not a defect.**
- **Asset weight.** `dist/images` is 53 MB and the hero source is 1296×864; all of it is `srcset`-served with correct `sizes` and 0 broken derivatives. No row.
- **`rel="noopener noreferrer"` on all 667 Milovi Cake links.** Present and correct; the cross-link is a plain brand hand-off, editorially disclosed in the footer. **One exception, filed as its own row:** the single editorial *body* link counted in §1 ("667 navigation links + 1 editorial body link") is the transactional CTA in MS-08 — the `rel` attribute is correct on it too, which is precisely why it passed every automated gate.
- **The bakery's presence in the corpus at all.** 165/172 pages link `milovicake.ru`, and `/o-konditere/` on the Cake side carries two full sections on the boundary. That is deliberate, disclosed and legitimate cross-brand linking. **No row** — the objection in MS-08 is to one order-shaped sentence, not to the cross-link.

## 5. Withdrawn / corrected from my own earlier notes in this pass

- «The home hero H1 is clipped at 390 px by a negative line gap.» **Withdrawn.** With the shipped webfont the two lines overlap by design (`margin-top: -0.04em`, 10 px at mobile, 27 px at 1440), and the ink does not collide. The 226 vs. 358 px difference is a font-fallback effect, reported as MS-04.
- «`#archive` lands 174 px past the anchor, so this is a `scroll-margin-top` defect.» **Partly withdrawn.** The 174 px is a *consequence* of MS-01's shrink; `html { scroll-padding-top: var(--header-height) }` is present and an anchor on a static section (`#categories`, above the shrinking block) lands exactly at `top = 84` with `header.bottom = 85`. The missing scroll margin is not the root cause.
- «Consent dialog overlaps the scroll-to-top control on desktop.» **Withdrawn.** Measured at 1024/1280/1440/1920: the consent pill and «Наверх» overlap 48×28 px, but the pill is *on top* and is the interactive one; the scroll-top button keeps a 20 px tappable band and its own `scrollY → 0` path works. Cosmetic at worst; folded into MS-05 as a layout note, not a row.
- «`cat-*.webp` cards and `canon-gateway-hero.webp` lack intrinsic dimensions → CLS risk.» **Withdrawn.** The gateway image carries `width={1916} height={821}`, the cards use `aspect-[16/10]` boxes, and measured CLS is 0.0000–0.0006 on every probed route.
- «`/materials/` has 158 images without dimensions.» **Withdrawn.** They are grid thumbnails inside fixed-ratio tiles; 0 broken, 0 measurable shift.
- «The mobile dock clips the `Milovi Cake →` secondary CTA at 320 px.» **Merged into MS-02** (it is the same overlap at a smaller viewport, not a separate defect).

## 6. Integration proposals (for the authorised MASTER writer — I am not that writer)

Proposed rows, priority order. None of them may enter MASTER on this single witness; each needs a second independent angle (W2 source walk / W3 artifact / W6 history) before admission.

1. `MS-CATEGORY-CARD-INTRINSIC-SIZE-001` (CALIPER-MS-01) — **BUG + SYSTEM ROOT**, `/`, 4 cards, 5 viewports. Root: `global.css:773-775`.
2. `MS-MOBILE-DOCK-CTA-OVERLAP-001` (CALIPER-MS-02) — **BUG**, `/`, 375×667 class of devices. Root: `MobileBottomBar.tsx:58` vs. `Hero.tsx` CTA row.
3. `MS-CONSENT-PANEL-NAV-AND-FOCUS-001` (CALIPER-MS-03) — **BUG**, every page when analytics ids are configured; `analytics-consent.js`.
4. `MS-STAGING-VIEWPORT-COVERAGE-001` (CALIPER-MS-07) — **SYSTEM VERIFICATION LANE**: two separate holes. (A) no browser audit uses a viewport height below 800 except a 320×400 empty-state dialog — 568/667/740 are used nowhere, and MS-02 is a pure height defect; (B) the width sweep that does exist (`audit_ui_interactions.mjs:52`, 320–1280) never loads `/`, so `/` is width-swept zero times.
5. `MS-WEBFONT-HARD-DEPENDENCY-001` (CALIPER-MS-04) — **NECESSARY IMPROVEMENT**, robustness; 0 local font files, 169/172 pages external.
6. `MS-CONSENT-SETTINGS-MOBILE-001` (CALIPER-MS-05) — **NECESSARY IMPROVEMENT**, privacy reachability.
7. `MS-CHEF-NAME-SPELLING-001` (CALIPER-MS-06) — **BUG (copy)**, `/` marquee only; trivial edit, high editorial value.
8. `MS-EDITORIAL-TRANSACTIONAL-CTA-001` (CALIPER-MS-08) — **SYSTEM ROOT** (editorial boundary / transplanted content), 1 of 158 article routes, `/articles/confectionery-profession-history/`. Cheap fix, but the *root* half (nothing asserts that a transplanted body agrees with the destination's boundary) is the part worth a row.

For `WORK_QUEUE.md` (optional, not defects): self-hosted `.woff2` for the two hero-critical subsets and a `PRECACHE_ASSETS` entry (§MS-04 fix direction); a per-asset golden-image baseline for `/` at 375×667 so a clipped eyebrow badge cannot ship unnoticed.

## 7. What remains unverified (honest gaps)

- **`audit:source-links` / `:strict`.** Not run: the sandbox cannot reach the 158 citation hosts. The README's and AGENTS §6's "every cited French source is reachable" claim is **unproven in this pass**, not false.
- **Firefox / WebKit / physical iOS and Android devices.** All rendering evidence is Chromium `153.0.8010.0` emulation. The `content-visibility` and dock overlap mechanisms are standard, but the exact pixel values may differ by engine.
- **Field data.** No CrUX, GSC or Yandex.Webmaster access was attempted; nothing here speaks to real-user CLS/INP.
- **Live production rendering.** `french.milovicake.ru` was read host-side (text, SHA, headers) but not rendered in a browser from this sandbox; MS-01…MS-04 are asserted on the local `dist` that reports the same SHA, which is the strongest claim available here.
- **Analytics-enabled production build.** Locally `PUBLIC_GA_ID`/`PUBLIC_YANDEX_METRIKA_ID` are unset, so `/privacy/` prints «Аналитические счётчики сейчас не подключены» and no consent panel is mounted. MS-03 was measured by injecting `analytics-consent.js` with test ids; whether the live repository `vars` actually carry ids is an owner-side fact this sandbox cannot read (`gh api …/actions/variables` → 403 with the current token).
- **Astro's "169 page(s) built" vs 172 `.html` files.** Not a discrepancy and not a defect: Astro's counter excludes `/404.html`, `/offline.html` and the generated verification file. An earlier note in this pass claimed the configured build "drops 3 pages" — **that was wrong**, verified by `find dist -name '*.html' | wc -l` → 172 in both configured and unconfigured builds.
- **The 158-citation corpus itself** (accuracy of individual sources, quotes, archive scans) — out of scope this pass; `audit:content` and `audit:attributed_quotes` are green, which is a different claim.
- **Video Channel Manager and the other Milovi Galaxy properties** — untouched.
- ~~Audit-script line numbers enumerated but not re-read~~ — **closed in this pass**: all twelve path/line references in `MS-07_viewport_lane_proposal.md` §4 were read in source at `9a0b52e`. Two claims in the earlier draft of MS-07 did not survive that reading and are withdrawn in the row itself (the gate surface does sweep widths, and `audit_consent_browser.mjs` has no viewport at all rather than the wrong one).

## 8. Next useful research (self-chosen)

Status of the three items carried in from the previous draft of this section:

1. ~~Second-witness MS-01 and MS-02 by a different angle~~ — **done**: `data/spot-witness.json` (built CSS/HTML vs. source for the card pair) and `data/dock-clearance-witness.json` (the house dock-lift expression vs. the consent panel's viewport-anchored CSS). Both are W2/W3, **not** independent W4+ witnesses, so neither discharges the "second independent angle" bar — they only make the claims source-traceable.
2. ~~Propose the viewport matrix~~ — **done**: `MS-07_viewport_lane_proposal.md`.
3. ~~The Milovi Cake ↔ Milovi School boundary~~ — **done**: it produced MS-08, and it turned out the crossing point was not the `/o-konditere/` hand-off but one transplanted article paragraph. The `/o-konditere/` → `/about/` and `/materials/` links are clean: correct `rel`, correct direction, boundary text present on both sides.

What I would do next, in order:

1. **Re-prove MS-08 on a second angle.** Everything in it is a source/artifact read plus one host-side fetch of the live page. It needs someone who has not read this report to independently reach the same conclusion about the Telegraph provenance — that is the load-bearing claim, because it decides whether this is an inherited artefact (root: admission) or an editorial choice (root: policy).
2. ~~Check whether the same transplant defect exists in the other 157 bodies~~ — **done, and it narrows the row.** Three axes were run over all 158 rendered bodies: transactional verbs (3 hits, 1 defect — the other two are correct prose and are named in the witness file so no one re-flags them), absolute self-links (1 hit, 1 defect, same route), and unsubstantiated claims about the bakery (none found). Exactly **one** route carries a Telegraph citation, so the transplant pipeline has produced one instance, not a class. Details and the discriminator in `data/editorial-boundary-witness.json → surviving_axes`.
3. ~~Read the six audit scripts properly~~ — **done**: there is no shared `VIEWPORTS` constant; each script inlines its own context, so the change is additive to `audit_visual_site.mjs` plus a lifted helper from `audit_ui_interactions.mjs:64`. Twelve verified path/line references are tabulated in the proposal's §4.
4. Only then hand MS-01 (the only finding with two independent angles and five viewports of data) to the MASTER writer. The rest still sit below that bar.
