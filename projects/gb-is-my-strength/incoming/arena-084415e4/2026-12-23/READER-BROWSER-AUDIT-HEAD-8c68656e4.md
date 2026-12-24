# Reader real-browser audit at PR #2583 head `8c68656e4` (HEB, 2026-12-23)

- Title: Reader candidate real-browser audit at head `8c68656e4` — Chromium 153.0.8010.0 and WebKit 27.2, both themes, seven viewports
- Date: 2026-12-23
- Agent: HEB, Arena session `arena-084415e4`, branch `arena/084415e4-auditrepo`
- Source commits: `8c68656e4efcbb16e6cd952d4260f930e7a84f3d` (PR #2583 head, verified current during this audit), `b9f10dd8ce787dfea1adcc1eb8e48e0a6ac7b6c0`, `5695c98b55e9135238b72a8b04366b366a58f5ff`
- Observed on anchor: local production-like build (`npm run strangler:build:production-like`, exit 0: 115 pages, 74 registered Reader routes, dist/js 29 files, dist guards G-1…G-8 PASS) of exact Product `8c68656e4`, served on `127.0.0.1:8788`, `?reader-pilot=1`; Chromium 153.0.8010.0 (playwright 1.64.1 + @sparticuz/chromium 153.0.0, Runtime Manager restore) and WebKit 27.2 (playwright 1.65.2 rev 2388, install per `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md`)
- Evidence anchor: this file + `WEBKIT-27.2-RESTORE-AND-READER-AUDIT.md` + `evidence/*.json` + `screenshots/`
- Artifact: `incoming/arena-084415e4/2026-12-23/`


> **2026-12-23 wave-27 correction notice (HEB `arena-084415e4`):** two mechanism claims in §2 below were corrected after source-level forensics — see `FORENSICS-W27.md` §3 and the dated in-place corrections in `verified/MASTER_BUG_MATRIX.md`. **D1:** the rate taps and `elementFromPoint` measurements stand, but the rates are not «intercepted by z-order» — the six chips live in a horizontally scrollable clipped rail (`overflow-x:auto`, 274px content in a 126px box at 390), so three rates are scrolled out of view inside their own container and their layout coordinates sit on Play/Поиск/Настройки; all six ARE selectable by dragging the rail (proven both engines). **D5:** keyboard speed selection does work (full ARIA radiogroup adapter, `Shift+Tab` → arrows/End → Enter applies the rate) — the wave-26 arrow test had run with focus still on the badge; the real defects are focus not entering the group on open and keyboard focus landing on clipped invisible chips (`focus({preventScroll:true})`). **2026-12-23 wave-28 second correction of this notice (`FORENSICS-W28-OWNER-QUOTES.md` §1):** the «invisible `.gterm`/`.heading-anchor` focus rings» claim is itself WITHDRAWN — settled real-Tab measurement and viewport screenshots show both controls have deliberate VISIBLE focus indicators by design (`css/site.css` soft glow/tint blocks); the wave-26 probe had read `outline-style` only and caught an opacity transition mid-flight. All other sections unchanged and re-confirmed at the same head in the wave-27 reproduction run (26/26 legs).

## 0. Method and scope

Routes: series article `/articles/dzhon-gill-chast-1-chelovek/` and registered standalone article `/articles/kod-da-vinchi/` (both are among the 74 routes that receive `data-gb-reader-desktop-bootstrap`; registry authority `scripts/lib/reader-desktop-contract.js`). Activation `?reader-pilot=1`. Viewports: mobile 375×800, 390×844, 401×844, 430×932 (all four widths, both themes, Chromium), 390×600 (short screen); desktop 1121×800, 1188×800, 1366×768 plus 1366×500 short height; themes `light`/`dark` via `localStorage gb:reader-preferences:v1`. All interactions were real (`page.mouse.click` at measured coordinates, `page.keyboard.press`, `elementFromPoint` hit-testing), not synthetic `dispatchEvent`. No Product repository file was modified; the candidate was a local clone.

Environment artifact excluded from defects: every page load logs exactly one `net::ERR_CONNECTION_CLOSED` from `https://mc.yandex.ru/metrika/tag.js?id=108353327` — sandbox egress cannot reach Yandex; not a product defect.

## 1. Confirmed fixed / working at head `8c68656e4` (real browser)

| Check | Chromium 153 | WebKit 27.2 |
|---|---|---|
| Analytics label fully inside its button; real taps at label right-end and centre hit the trigger button (`inTrigger:true`, `inSpeed:false`) at 375/390/401/430, both themes | **PASS** (label rect @390 x127 y21.8 59×14.4; trigger 98×44) | **PASS** @390 both themes |
| Label readability (effective ancestor background) | light **16.47:1**, dark **14.24:1** @375/390/401/430 (10.5–12px/600) | light 16.47:1, dark 14.24:1 |
| Analytics/speed overlap in the bar | none at any of 4 widths | none |
| `.mobile-top-bar` fixed at top (y0) | yes | yes |
| Desktop `.gbs-rail-spdbadge` «1×» on the Gill series route: one badge, perfectly centred, lining figures | 9px/700, `lining-nums tabular-nums`, `"lnum","onum" 0,"tnum"`, **dx=0 dy=0**, 21.8×15 @1121/1188/1366 both themes | same (dark measured; light transient — §4) |
| Desktop rate selection changes badge and re-centres it (Gill route) | 1×→1.25×→2×→0.75×→1× all select; Gill centre x **1300.70 constant for every rate** | 1.25× selects, badge updates |
| Desktop speed panel reveal | hover on the Play wrap (32×32) reveals 6 options 0.75/1/1.25/1.5/1.75/2× (`opacity 0→1`, 49.7×26, `pointer-events auto`); clicking Play also reveals (aria «Озвучка»→«Повторить озвучку», real TTS start) | same |
| Mobile rate 0.75×/1×/1.25× selection | chip updates «1.25×», aria-label «Выбрать скорость, сейчас 1.25×», **zero shift of Analytics/Play/Search/Settings/Bookmark rects** (identical x/y before/after) | same |
| Speed panel Escape (mobile) | closes (0 visible options) | not re-probed |
| Quiz in article flow does not overlay content | `position:static`, `box-shadow:none`, **0 overlaps against 113 content blocks** at 1366×768, 1366×500, 390×600 both themes | — |
| Quiz placement in article | `#gbAnalyticsStudy` inside `#quizPlaceholder` in `article.article-body` at docY 25265 (1366) / 35470 (390), i.e. **at the end of the article text**, followed only by the series next-card (26326) and `footer.atlas-foot` (27352) | same DOM |
| «Внизу и открывается вверх» quiz behaviour | works **when the right «Аналитика» column is expanded** (toggle «Развернуть «Аналитика»» 44×44 in the right rail): `np-u-hide-right` removed, `#npUResearch` appears (300.5×768), quiz moves into `ASIDE#npUResearch`, `flex-direction:column-reverse`, summary pinned y702..750 (bottom), click → inner y410.2..702 **entirely above the summary and fully in view** (`innerAboveSummary:true, innerInView:true`) — both themes, both engines | **PASS** both themes |
| Desktop keyboard operation of speed | Tab from Play reaches the (rest-state invisible) rate buttons; focusing reveals them (`opacity→1`, solid 2px outline); Enter on «0.75×» **selects the rate** (badge becomes «0.75×») — correct keyboard operation | not re-probed |
| Universal reader shell engages on registered standalone route | `/articles/kod-da-vinchi/` @1366: `#npUniversalDemo` mounted, 6 reader CSS active, `#npUResearch` present (Chromium) | — |

Screenshots: `screenshots/chromium/m390-light-01-default.png`, `m390-dark-01-default.png`, `d1366-light-01-default.png`, `m390-light-02-speed-panel.png`, `d1366-light-rightcol-quiz-opens-upward.png`, `d1366-dark-rightcol-quiz-opens-upward.png`, `m390-light-02-speed-panel.png`, `d1366-gill-light-rate-125-selected.png`; `screenshots/webkit/wk-m390-light-header.png`, `wk-m390-dark-header.png`, `d1366-light-rightcol-quiz-opens-upward.png`, `d1366-dark-rightcol-quiz-opens-upward.png`.

## 2. New defects measured in the real browser at this head

### D1. Mobile speed rates 1.5× / 1.75× / 2× are intercepted by Play / Search / Settings — the speed cannot be selected (Chromium + WebKit)

Opening the speed badge (`.reader-mobile-speed-badge`, `<button>`, aria «Выбрать скорость, сейчас 1×») morphs the top-bar row into six `role=radio` rate buttons 44×44 each starting x83. Hit-tests (`elementFromPoint` at each option centre) at 375 and 390, both themes, Chromium **and** WebKit 27.2:

- `0.75×`, `1×`, `1.25×` — hit the rate button itself → real tap selects (chip + aria update, no neighbour shift).
- `1.5×` — centre hit is the **Play** control (`.gb-ember.mobile-top-ember.reader-mobile-play` at 375; overlapping SVG at 390). Real tap: **Play got activated** (`aria-pressed` set) and the rate stayed 1×.
- `1.75×` — centre hit is the **Search** control. Real tap: **search palette opened** (`cp-backdrop is-open`), rate stayed 1×.
- `2×` — centre hit is the **Settings** control (`.reader-mobile-action--top-setti`). Real tap: **reading-settings overlay opened** (`toc-overlay gill-settings-overlay is-open`), rate stayed 1×.

So a user who wants 1.5×/1.75×/2× on mobile gets playback, search or settings instead. Reproduced in 10 clean runs (fresh load per rate, both widths, Chromium both themes) and independently on WebKit 390 both themes. Visual: `screenshots/chromium/m390-light-tap-2x-opens-settings.png` (settings sheet open; the rate row shows only 0.75×/1×/1.25× — the other three sit visibly underneath Play/Search/Settings), `m390-light-tap-175-opens-search.png`. Raw data `evidence/audit2c.json` (`mobilePerRate`), `webkit-audit.json` (`mobile[].rateOptionsHit/tap2x`).

### D2. The fixed bottom bar `.mobile-btoc-section` covers the «Проверь себя» summary at the bottom screen edge — taps do not open the quiz (Chromium + WebKit)

When the quiz summary is scrolled to the bottom edge of the viewport (its natural reading position at the article end), `elementFromPoint` at the summary centre resolves to `BUTTON.mobile-btoc-section` (rect x48 y782 190×54 @390×844; the same bar with the «СЕЙЧАС ЧИТАЕТЕ» label sits at the bottom). A real tap there **scrolls the page to the top and the quiz stays closed** — reproduced at 390×600 and 390×844 (Chromium, twice each) and at 390×844 (WebKit, both themes). On a 600px-tall screen the same bar also visibly **rides over the content of the already-open quiz card** (`screenshots/chromium/m390x600-quiz-open-btoc-bar-over-content.png` — answer text «…станет епископом» covered by the bar). This is the owner's «ПРОВЕРЬ себя заезжает на все блоки» / «если экран уменьшен, баг» class, measured at the current head. **[wave-32 in-place correction, 2026-12-23 (HEB): the «ПРОВЕРЬ себя заезжает на все блоки» attribution is superseded by the wave-31 re-reading — the quote names the study-quiz block «Проверь себя» literally, and its «заезжание» is reproduced in the expanded right column (`FORENSICS-W31-…`); «если экран уменьшен, баг» remains correctly attributed here.]** Raw: `evidence/audit2e.json` (`quizAnomaly`), `audit2f.json` (`btoc844`), `webkit-audit.json` (`mobile[].quizBottomEdge`).

### D3. The quiz «открывается вверх» logic exists but is dead code in the default desktop state (Chromium + WebKit, source-anchored)

Owner: «должно быть внизу и открываться вверх (логика в нем уже такая есть)». Verified in source (`src/components/article-pilots/gill-series/GillAnalyticsStudy.astro:80-120`): `flex-direction:column-reverse`, the `gb-study-desktop-rise` animation and the «Keep the quiz dock pinned at the foot on desktop, but cap its upward drawer…» comment exist — **but every one of those rules is scoped to `#npUniversalDemo.np-u-argon #npUResearch > #gbAnalyticsStudy` at `min-width:1121px`**. In the shipped default state the body carries `np-u-hide-right`: `#npUResearch` is `display:none` (0×0) and the quiz lives in `#quizPlaceholder` inside the article, where `flex-direction:row` — it opens **downward** (measured: summary y722..766, inner y766..1137 — entirely below the fold when opened at the bottom edge; no auto-scroll into view; `screenshots/chromium/d1366x768-quiz-opens-downward-at-bottom-edge.png`). After the user manually presses «Развернуть «Аналитика»» the quiz moves into `#npUResearch` and the upward behaviour works perfectly (§1 table). So the owner's expected default behaviour is present only behind a manual toggle that is off by default; the in-article fallback has no upward opening at all.

### D4. Standalone (paper) registered routes keep the legacy crooked 1× badge (Chromium + WebKit)

On registered route `/articles/kod-da-vinchi/` (body class `gbs-paper`, universal shell active at 1366): `.gbs-rail-spdbadge` remains **8px/800, `font-variant-numeric:normal`, `font-feature-settings:normal`, 18.3×14 at x1284.9 y218.2** in both themes and both engines, while the Gill series route at the same head shows the fixed 9px/700 `lining-nums` badge 21.8×15 at x1289.8 y214. Worse, on the paper route the badge centre **shifts by 2.8–2.9px when the rate string widens** (1× centre x1294.05 → 1.25×/0.75× centre x1291.25; WebKit 1293.96 → 1291.08), i.e. the owner's «1X криво указан» geometry persists verbatim on articles outside the Gill series. Root cause anchored in dist CSS: the fixed rules are scoped `[data-gill-v16] .gbs-rail-spdbadge` and `body.np-u-preview.np-u-native-product-actions > .gbs-theme-corner…gbs-rail-spdbadge`, while `css/floating-cluster.css:4972 .gb-floater .gbs-rail-spdbadge` («БЕЗ [data-gill-v16]-скоупа») retains the old `font:800 8px/8px`-era geometry. This is exactly the owner's «статья вне серии» + «1X криво» intersection. Raw: `evidence/audit2.json` (`paperChrome`, `desktopRates[].badgeBefore`), `webkit-audit.json` (`desktop[].badge/afterRate125`).

### D5. Keyboard operation: mobile speed selection is impossible; several controls have invisible keyboard focus (Chromium) **[wave-32 in-place correction, 2026-12-23 (HEB): both sub-claims in this heading were corrected — mobile keyboard speed selection WORKS (full ARIA radiogroup adapter; the real defects are focus not entering the group on open and clipped-chip focus, wave-27) and the «invisible keyboard focus» claim is WITHDRAWN (both controls have visible by-design indicators, wave-28). Heading kept for provenance; see the correction notice at the top.]**

- **Mobile speed, keyboard (390×844):** focus the badge and press Enter → the 6-option rate row opens (good). But `ArrowRight`×3 drops focus to `document.body` — the `role=radio` group never receives focus (roving `tabindex=-1` without arrow handling); the following Enter changes nothing (chip «1×», aria «сейчас 1×»). A keyboard-only user **cannot change the reading speed on mobile**. The badge itself shows `outline-style:none` under programmatic focus (real-Tab state not reached within a 12-stop walk — noted as indicative, not decisive).
- **Invisible keyboard focus, confirmed with real Tab:** `SPAN.gterm` (glossary term, `tabindex`) — `outlineStyle:"none"` under real keyboard focus (mobile walk); desktop `.heading-anchor` «Скопировать ссылку на раздел» — `outlineStyle:"none"` (audit-1 desktop walk). Contrast: desktop speed buttons are handled **correctly** (rest-state `opacity:0` but Tab-focusable, focus reveals them with a solid 2px outline and Enter selects — measured).
- Escape does not close the open quiz `<details>` (native behaviour; speed panel does close on Escape). Not filed as a defect, recorded as measured fact.

### D6. Measured facts and contract observations (not filed as new defects)

- Mobile speed badge hit target is **28×44** (@375–430, both engines) — below the classic 44px guideline, but **within the product's own amended contract**: `b9f10dd8c` explicitly changed the accepted rate width from 43.5–44.5 to 28–44.5 and `8c68656e4` relaxed the rail-foot action floor from 40 to 31.5 («its real share/print targets are 32px»). The pattern of amending test floors to match shipped geometry is recorded here for the owner's acceptance decision; other header controls measure 44×44.
- Hovering the visible «1×» badge alone does nothing (badge is `aria-hidden`, `pointer-events:none`, decorative); the desktop speed panel reveals only from the Play wrap hover/click.
- Mobile chrome (Gill bar) exists only on Gill-series articles — on `/articles/kod-da-vinchi/` @390 there is no `.mobile-top-bar` at all (by design of the current architecture; the universal pilot engages there only ≥1121px).
- PR #2583 CI at head `8c68656e4`: 20 pass / 2 skipping / **1 FAIL — «Chromium + WebKit full-site menu contract»** (run 51309712469, job 158505454784), `mergeStateStatus: UNSTABLE` at audit time.

## 3. What this means for the four 2026-12-22 admitted rows

- `GBS-READER-MOBILE-HEADER-LABEL-HIT-ZONE-OVERFLOW` — **fix confirmed in the real browser** (Chromium 4 widths × 2 themes + WebKit 390 × 2 themes; real taps at label edges hit the trigger). Remaining: final-head CI (one check currently red) and owner visual acceptance — not mine to declare.
- `GBS-READER-ANALYTICS-QUIZ-DRAWER-SCROLLPORT-OCCLUSION` — the **overlay/occlusion form is gone** (in-flow, 0 overlaps at 6 geometries incl. 1366×500 and 390×600). But the owner's «внизу и открывается вверх» is satisfied only inside the manually expanded right column (D3), and the fixed bottom bar covers the summary at the screen bottom edge (D2). Row text updated accordingly; the two new manifestations are separate rows.
- `GBS-READER-W57-SERIES-PANEL-DESKTOP-SYNC` — unified series panel visually present at 1121/1188/1366 both themes, both engines (`screenshots/chromium/d1121-light-01-default.png`, `d1366-light-01-default.png`); full ReaderState-sync matrix (highlight+anchor+scroll, 1359/1360 boundary, outside-series) remains the closure boundary.
- `GBS-READER-SPEED-BADGE-DARK-GEOMETRY` — Gill/series badge geometry **fixed and perfectly centred for all rates** in the real browser (Chromium all rates; WebKit dark). Mobile change-of-rate produces zero layout shift for the selectable rates. **Not fixed on paper routes (D4)** and rates 1.5×/1.75×/2× are not selectable on mobile (D1). Bordeaux hue / frameless dark Play remain the owner's look decision.

## 4. Non-reproduced transient (recorded, not admitted)

One WebKit run measured the Gill **light** desktop badge once with legacy geometry (8px/800/normal, y166.2, x1284.8) at `networkidle+2s`. A dedicated timing re-probe (400/1200/2500/4000ms, both themes, `evidence/webkit-probe2.json`) shows the fixed badge (`id=gbsRailSpdBadge`, 9px/700/lining-nums) from 400ms onward, y settling 198→214 by ~1.2s in **both** themes. The one-off is recorded as a non-reproduced transient (possible pre-hydration duplicate badge element), **not** claimed as a defect.

## 5. Boundaries and ownership

- Headless WPE/software Mesa (WebKit) and headless Chromium; no GPU/headful/physical-device/mobile-Safari claim. Sepia theme was not part of this pass (owner asked both themes: light/dark were covered).
- **Owner visual acceptance is not declared here and cannot be** — every «looks right» statement above is a measured geometry/DOM fact, not art sign-off. The owner's quotes in play: «ПРОВЕРЬ себя заезжает на все блоки, должно быть внизу и открываться вверх (логика в нем уже такая есть)», «1X криво указан», «при перемене не было багов каких-то кривых смещений», «статья вне серии», «если экран уменьшен, баг».
- Product and other agents' branches were treated read-only; this report changes no Product file.

## 6. Screenshot and receipt inventory

`screenshots/chromium/` (20): default headers at 375/390/401/430 both themes (5), speed panel open both themes (2), desktop defaults 1121/1366 (3), tap-2×-opens-settings, tap-1.75×-opens-search, rate-row-open, gill rate-1.25×-selected, paper-legacy-badge, m390×600 quiz+btoc bar, d1366×500 quiz no-overlap, d1366×768 quiz-downward-at-bottom-edge, rightcol-quiz-upward light+dark, Chromium smoke proof (1).
`screenshots/webkit/` (7): m390 header light+dark, rightcol-quiz-upward light+dark, gill badge timing crop, WebKit smoke proofs (2).
`evidence/` (14 JSON): reader-audit.json (full 7-viewport matrix), audit2.json…audit2f.json (targeted probes incl. per-rate, hit-tests, keyboard, right-column toggle, btoc), webkit-audit.json, webkit-probe2.json, chromium smoke + restore receipts, webkit reinstall/acceptance/interactions receipts.
