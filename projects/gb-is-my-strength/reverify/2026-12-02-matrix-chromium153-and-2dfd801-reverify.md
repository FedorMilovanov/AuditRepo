# Matrix Re-Verification Wave — Chromium 153.0.8010.0 & Product `2dfd80191`

- **AuditRepo base / branch:** `arena/b70afb6c-auditrepo` (PR `#618`, extending `2026-12-02-matrix-full-39-row-reverify-09f060445.md`)
- **Product HEAD audited:** `2dfd80191f27c777f329a7507d6994ae9d978ffc` (`fix(journal): enforce mandatory authored PDF completeness floor (#2417)`)
- **Prior baseline:** `09f060445ff38fe6b335dabe5c7398fc300cb003`
- **Browser runtime:** Headless Chromium `153.0.8010.0` (`playwright@1.64.1` + `@sparticuz/chromium@153.0.0`, isolated in `/tmp/arena-browser`)
- **Node / Astro build boundary:** Sandbox Node is `v22.22.3`; `astro@7.4.12` and `scripts/astro7-satteri-contract.mjs` enforce `Node >=22.23.4`, so full `astro build` (`dist/`) cannot execute locally. Live-browser checks below ran against:
  1. Exact production-copied artifact `404.html` (copied verbatim by `scripts/copy-legacy-to-dist.js`).
  2. Real Product CSS (`css/site.css`, `css/nagornaya-mobile-toc.css`, `css/home.css`, `css/reader-preferences.css`, `src/styles/editorial-edition.css`, `src/styles/reader-responsive-tables.css`, `src/runtime/article-capabilities.css`, `src/runtime/article-tooltips.css`) and real Product JS (`src/runtime/article-faq-accordion.js`, `src/runtime/article-heading-anchors.js`, `src/runtime/article-reversible-cards.js`, `src/runtime/article-strategic-map.js`, `src/runtime/article-tooltips.js`, `src/runtime/reader-actions.js`, `js/vosk-tts-engine.js`) in `/tmp/` harnesses.
  3. GitHub Actions API verification of live-release runs on `09f060445` and `2dfd80191`.
- **Policy:** `verified/MASTER_BUG_MATRIX.md` was **not** modified.

---

## 1. Upstream Delta (`09f060445` -> `2dfd80191`) & Live CI Witnesses

- **`2dfd80191` (`#2417`)** adds `scripts/lib/journal-print-pdf.py`, `scripts/lib/journal-print-pdf-test.py`, and `.github/workflows/journal-g3-history-publication-qa.yml` (`WORD_FLOOR_SHARE = 0.985`, `JOURNAL_MIN_LAST_PAGE_WORDS = 30`). Local `python3 scripts/lib/journal-print-pdf-test.py` exited `1` because PyMuPDF (`fitz`) is not installed in sandbox Python; on GitHub Actions `2dfd80191`, **`G3/JOURNAL real PDF A4/Letter JS/noJS`**, **`production-like-contract`**, **`metadata-ssot-closure`**, **`guard`**, and **`NEWS document exhibit (chromium/firefox/webkit)`** completed with `conclusion: success`.
- **Live `gospod-bog.ru` witnesses on `09f060445`:**
  - Run `46884634022` (`Diotrophes Live Release Extension` -> `Verify Diotrophes on the exact live release`): **`success`**.
  - Run `46884633931` (`Live Mobile PDF Print Witness` -> `Exact production SHA, 73 mobile PDFs and 9 theme/motion cases`): **`success`**.
  - Run `46884633978` (`Deployment Witness Ledger`): **`success`**.

---

## 2. Direct & Runtime Verification Results (Chromium `153.0.8010.0` + Pure-Node Contracts on `2dfd80191`)

| Matrix ID | Previous (`09f060445` / PR `#617` HOLD) | New Status (`2dfd80191` + Chromium 153) | Concrete Evidence |
|---|---|---|---|
| `SYS-MATERIAL-TYPOGRAPHY-GATE-FAILOPEN` | `STILL-FAILING` | **`STILL-FAILING` (scope expanded 6 -> 11 files)** | `npm run typograf:dry` (`--dry-run`) scans **11** legacy HTML files, reports `Would change: 11 files; scanned: 11; suggestions: {"quotes":7,"dash":0,"nbsp":2449,"ellipsis":16}`, and exits **`0`**. `node scripts/typograf.js --check --root=.` fails on `about/index.html` (`{"quotes":0,"dash":0,"nbsp":21,"ellipsis":0}`, **`EXIT=1`**) and is not wired into `package.json`/CI. |
| `SYS-FAQ-COLLAPSED-FOCUS-EXPOSURE` | PR `#617` `HOLD` (no browser) | **`FIXED-CANDIDATE` (Chromium JS/no-JS verified)** | No-JS (`javaScriptEnabled: false`): `aria-expanded="true"`, `disabled=true`, `inert=false`, `bodyHeight=67px`. JS-enabled collapsed: `aria-expanded="false"`, `disabled=false`, `inert=true`, `bodyHeight=0px`. JS-enabled click: `aria-expanded="true"`, `inert=false`, `bodyHeight=51px`. Remains `FIXED-CANDIDATE` pending built-route `astro build` verification. |
| `SYS-REVERSIBLE-CARD-DESCENDANT-ACTIVATION-COLLISION` | `STILL-FAILING` (source) / PR `#617` `HOLD` | **`STILL-FAILING` (Chromium 153 live repro)** | With `installArticleHeadingAnchors()` + `installArticleReversibleCards()`, `.flip-card` receives `role="button" tabindex="0"` while `<h4 id="card-h">` inside `.flip-card-front` receives `<a class="heading-anchor">` (`nestedAnchorInsideFlipCard: true`). |
| `SYS-STRATEGIC-MAP-DIALOG-FOCUS-ENTRY` | `FIXED-CANDIDATE` / PR `#617` `HOLD` | **`FIXED-CANDIDATE` (Chromium 153 live verified)** | `Enter` on `.map-trigger[data-tip="node1"]` opens `#gb-strategic-map-popover` (`popoverVisible: true`) and focuses `.popover-close-btn.gb-strategic-map-popover__close`; `Escape` hides it (`popoverHidden: true`) and restores focus to `#mapBtn`. |
| `SYS-TOOLTIP-INTERACTION-OWNER-EXCLUSIVITY` | `PARTIAL` / PR `#617` `HOLD` | **`STILL-FAILING` (Chromium 153 live Tab-cycle repro)** | In `article-tooltips.js`, native `Tab` from `#skip` visits `#t1` (`.gterm.is-open`) -> `.gtip-expand-btn` (portaled to `document.body`) -> **`BODY` -> `#skip` -> `#t1` -> `.gtip-expand-btn`**, never reaching `<a id="after">` in `<article>`. |
| `SYS-READING-TABLE-KEYBOARD-SCROLL` | `PARTIAL` / PR `#617` `HOLD` | **`STILL-FAILING` (Chromium 153 + source census)** | On a wide `.table-scroll` (`scrollWidth: 720, clientWidth: 338`) with `role="region" tabindex="0"`, Chromium 153 `ArrowRight` × 2 advances `scrollLeft` (`0 -> 16`), confirming keyboard pan works when configured; however `js/site.js:143` only wraps `.manuscript-table` (hard-coding unconditional `tabindex="0"`), while the **8** `<div class="table-scroll">` wrappers in `src/` (Gill Context / Nagornaya) still lack conditional `tabindex="0"` / `role="region"`. |
| `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION` | `PARTIAL` | **`PARTIAL` (Chromium 153 CSS verified)** | `src/styles/reader-responsive-tables.css` paints `table[data-responsive-layout="stacked-prose"]` as `display: table` at `1280px` and `display: block` at `390px`, but coverage remains opt-in across 3 prose owners rather than a sitewide census/rollout. |
| `SYS-READER-PRINT-ACTION-LABEL-SEMANTICS` | `PARTIAL` / PR `#617` `HOLD` | **`PARTIAL` (Chromium 153 runtime verified)** | `reader-actions.js` updates `aria-label` and `title` on `[data-action="print"]` to `'Скачать или распечатать'` and opens `#gbReaderExportMenu` (`hidden: false`) on click, **but** `GillSeriesRail.astro:240` retains `data-tip="Скачать"` (`printDataTip === "Скачать"` after JS init) and SSR HTML renders `Скачать страницу` / `Скачать PDF` pre-hydration. |
| `GBS-TEXT-CONTRAST-RESIDUAL-BATCH` | `PARTIAL` / PR `#617` `HOLD` | **`PARTIAL` (Chromium 153 rendered tokens + `404.html` fixed)** | Exact production `404.html` renders `.not-found-text` at `rgb(107, 88, 63)` on `rgb(238, 227, 200)` (**`5.32:1` PASS**) in Sepia, **`5.27:1`** in Light, **`7.45:1`** in Dark. `Baptizm3DStyles.astro:23` `.crumb` was raised from `#5e5a54` to `#a8a29a`. Shared Light/Dark/Sepia `--muted` tokens (`5.27:1` / `7.45:1` / `5.32:1`) and `editorial-edition.css` tokens (`--je-muted: #5e5b54`, `--je-gold: #896020`) pass in Chromium harness; built-route checks for `.gill-card__kicker`, `.article-byline__updated`, `.mobile-btoc-section__label` await Node `>=22.23.4`. |
| `GBS-PRINT-MEDIA-CONTRAST-COLLAPSE` | `FIXED-CANDIDATE` / PR `#617` `HOLD` | **`FIXED-CANDIDATE` (Chromium 153 `@media print` token check)** | Under `@media print`, `css/site.css` drives text elements (`artMeta`, `homeDesc`, `edMod`, `fNote`) to `rgb(0, 0, 0)` (`21:1` vs white). Built image-backed card pixel audit (`/`, `/biografii/`, `/nagornaya/chast-2/`) awaits `astro build` on Node `>=22.23.4`. |
| `SYS-READER-PRINT-EXCLUSION-POLICY-PARITY` | `STILL-FAILING` / PR `#617` `HOLD` | **`STILL-FAILING` (Chromium 153 `@media print` live repro)** | In real `css/site.css` under `@media print`, `[data-reader-exclude="1"]` computes `display: block`, and `.gbs2-hero.gbs2-noimg` computes `aspect-ratio: 21 / 7` (`heroHeight: 426.66px` at 1280px width; ~235px in article column) because `(0,2,0)` overrides `(0,1,0)`. |
| `GBS-LOT-PRINT-DIAGRAM-MICROTEXT` | `STILL-FAILING` | **`STILL-FAILING` (Chromium 153 `@media print` + A4 math)** | `LotJourneyDiagram.astro` renders `.lot-journey-reference-labels` (`16px`) at `9.16pt` and `[font-size="14"]` at `8.02pt` at `794px` viewport (`7.94pt` and `6.94pt` at `688px` / `182mm` A4 printable width). |
| `GBS-TTS-DOWNLOAD-NOTICE-LIFECYCLE` | `FIXED-CANDIDATE` | **`FIXED-CURRENT` (Chromium 153 live verified)** | In `js/vosk-tts-engine.js`, `showStatus('selected', { autoHide: 20 })` followed at `40ms` by `showStatus('error')` keeps `.gb-tts-download-notice` connected at `450ms` (`noticeSurvivedAfter450ms: true`, `noticeFinalState: "error"`). |
| `GBS-TTS-BROWSER-FALLBACK-COPY-INCORRECT` | `STILL-FAILING` | **`STILL-FAILING` (Chromium 153 live `gb:vosk-status` repro)** | `VoskTTSEngine.showStatus('preparing')` dispatches `{ phase: "preparing", title: "Проверяем улучшенный голос", message: "Системный голос уже работает" }` unconditionally (`js/vosk-tts-engine.js:225`) regardless of `speechSynthesis` voice availability. |
| `GBS-CUSTOM-FONT-MATRIX-MIXED-FAMILY-RENDERING` | `PARTIAL` | **`PARTIAL` (`verify-font-assets.mjs` + disk census)** | `node scripts/verify-font-assets.mjs` passes with **49** pinned WOFF2 files (adding `Literata`, `JetBrainsMono`, `CormorantGaramond` & `Inter` Latin weights), with `3 recorded upstream drifts`; `fonts/PlayfairDisplay/` still has only Cyrillic (zero Latin WOFF2) and `fonts/fonts.css` still omits `Lora` 700. |
| `GBS-JOURNAL-READER-SOURCE-LOCATORS-MISSING` | `PARTIAL` | **`PARTIAL` (`2dfd801` + `G3` data/component audit)** | `G3Dossier.astro:516` renders `<details class="biblio-details">` with `{reader.locator}`, yet `src/data/journal/g3SourceBibliography.ts` has `publicUrl` on only **3 / 21** source entries (supplemented by partial `readerSourceLinks` in `G3Dossier.astro`), and `G3HistoryArticle.astro:94` keeps `data-research-locator` as an unexposed DOM attribute. |
| `GBS-SERIES-READER-COMPACT-DESKTOP-CAPACITY-CONFLICT` | `PARTIAL` | **`PARTIAL` (CSS responsive owner check)** | `GillSeriesResponsiveStyles.astro` moved the desktop left rail (`> .gbs-rail`) to `@media (min-width: 85em)` (`1360px+`), using mobile bottom-bar chrome across `640px–1359px` (`40em–84.999em`). Built-page multi-route viewport overlap audit at `900–1024px` across all series pages awaits `astro build` on Node `>=22.23.4`. |
| `GBS-NAGORNAYA-SUMMARY-HEADING-MICROSCALE` | `STILL-FAILING` | **`STILL-FAILING` (Chromium 153 live repro)** | With `css/site.css` + `css/nagornaya-mobile-toc.css` loaded on `<body class="gbs-world nagornaya-page">`, `.summary-card__head` computes **`font-size: 9px`** (vs `12px` default). |

---

## 3. Summary Across All 39 Active Matrix Units at `2dfd80191`

- **Browser-verified / live-CI-proven upgrades since `09f060445`:**
  - `GBS-TTS-DOWNLOAD-NOTICE-LIFECYCLE` upgraded `FIXED-CANDIDATE` -> **`FIXED-CURRENT`** (live Chromium 153 timer survival verified).
  - `SYS-FAQ-COLLAPSED-FOCUS-EXPOSURE` & `SYS-STRATEGIC-MAP-DIALOG-FOCUS-ENTRY` confirmed **`FIXED-CANDIDATE`** in Chromium 153 runtime harnesses (previously browser-HOLD in PR `#617`).
  - `SYS-REVERSIBLE-CARD-DESCENDANT-ACTIVATION-COLLISION`, `SYS-TOOLTIP-INTERACTION-OWNER-EXCLUSIVITY` (portal Tab cycle), `SYS-READER-PRINT-EXCLUSION-POLICY-PARITY`, `GBS-NAGORNAYA-SUMMARY-HEADING-MICROSCALE`, `GBS-LOT-PRINT-DIAGRAM-MICROTEXT`, and `GBS-TTS-BROWSER-FALLBACK-COPY-INCORRECT` reproduced **live in Chromium 153** as **`STILL-FAILING`**.
  - `404.html` Sepia contrast verified **`5.32:1` PASS** in Chromium 153 on the exact production file.
  - `09f060445` live `gospod-bog.ru` witnesses (`46884634022` Diotrophes & `46884633931` 73-route mobile PDF) and `2dfd80191` CI checks (`G3/JOURNAL real PDF A4/Letter JS/noJS`, `production-like-contract`) confirmed `success`.
- **Sole remaining local build gap:** Sandbox Node is `v22.22.3` while `astro@7.4.12` requires `Node >=22.23.4` (`astro build` for built-HTML routes). Everything else (39-row source + contract + live Chromium `153.0.8010.0` CSS/JS/static-HTML + GitHub Actions check-run witnesses) is closed at `2dfd80191`.

---

## 4. Peer Cross-Check vs PR #617 Wave 4 (`6374fda`) on `2dfd80191`

1. **`SYS-FAQ-COLLAPSED-FOCUS-EXPOSURE` (Refutes PR #617 Wave 4 #14 no-JS claim by Chromium 153 execution):**
   - PR #617 Wave 4 #14 inspected `css/site.css:388` (`.faq-accordion__item:not(.open):not(.is-open) .faq-accordion__body { max-height:0; grid-template-rows:0fr }`) and concluded that without JS every answer stays `0fr`.
   - **Verified on actual Antisovetov cascade (`AntisovetovBody.astro:2,6` -> `SeriesReaderChrome.astro:69` -> `ReaderActionsRuntime.astro:37` static import of `src/runtime/article-capabilities.css`):** `article-capabilities.css:125–137` (`0,5,0` `.faq-accordion .faq-accordion__item > .faq-accordion__q[data-gb-faq-static]:disabled + .faq-accordion__body`) overrides `css/site.css:388` (`0,3,0`).
   - **Chromium `153.0.8010.0` (`javaScriptEnabled: false`, both `css/site.css` + `article-capabilities.css` loaded on the exact 7-item `AntisovetovBody.astro:868` DOM):** `a1Height = 986.09px`, `maxHeight = "none"`, `gridTemplateRows = "986.094px"`, `pointerEvents = "auto"`. With `javaScriptEnabled: true`, `installArticleFaqAccordions()` collapses to `0px` with `inert: true` (`aria-expanded="false"`) and opens on click (`825.02px`, `inert: false`). Verdict stays **`FIXED-CANDIDATE`** (no no-JS collapse regression; full built-route verification awaits Node `>=22.23.4`).
2. **`SYS-READER-PRINT-ACTION-LABEL-SEMANTICS` (Nuance on PR #617 Wave 4 #3):**
   - `reader-actions.js` (`readPdfArtifact`, `exportCommands`, `initializeExportTriggers`) does implement the `Скачать PDF` / `Распечатать` menu and rewrites `aria-label`/`title` to `'Скачать или распечатать'`, **however**:
     - `prepareReaderPdfProjection` / `injectReaderPdfMetadata` is invoked **only** in `scripts/reader-pdf-projection-contract.mjs`, **not** in `package.json`, `scripts/build*`, `scripts/strangler*`, or `.github/workflows/deploy.yml` (`meta[name="gb-reader-pdf"]` is not emitted in production build), leaving the `"Скачать PDF"` item disabled (`"Файл пока не опубликован"`).
     - `GillSeriesRail.astro:240` retains `data-tip="Скачать"` at runtime (`printDataTip: "Скачать"` in Chromium 153), and SSR markup retains `"Скачать страницу"` / `"Скачать PDF"` before JS hydration.
3. **`SYS-SCRIPTURE-EXACT-DESTINATION-REACHABILITY` (Independently confirmed PR #617 Wave 4 #7 by execution):**
   - Recount of `data/scripture-search-index.json`: `1,389` references, `3,550` occurrences, `1,620` `anchor: null` (`45.6%`), `803` first-record unanchored, `519` all-unanchored, `375` mixed.
   - `evreyam:6` («Евреям 6»): `21` occurrences, indices `0–5` are `{ url: "/", anchor: null }`, first anchored is index `10`; `js/search.js` (`__gbScriptureOccurrenceItem` / `__gbRenderExactScripture`) tags all entries `["Точное вхождение"]` in source order.
4. **`SYS-READER-PROJECTION-SPEAKABLE-AUTHORITY-OVERWRITE` (Confirmed PR #617 Wave 4 #16):**
   - `GillPart[1-4]PageHead.astro` (`:138–140`) still emit `".summary-card"` and `"[data-speakable]"`, alongside `HermenevtikaBody.astro:80`, `KodDaVinchiSectionSummaryTitleAuto.astro:7`, and `KrajneBody.astro:16`.

