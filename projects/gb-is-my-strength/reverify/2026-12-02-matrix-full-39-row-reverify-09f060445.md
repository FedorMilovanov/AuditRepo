# Full 39-Row MASTER Verification & Red-Team Cross-Check at Product `09f060445`

- **AuditRepo base:** `bf26b8fe` (`arena/b70afb6c-auditrepo`)
- **Product HEAD (read-only):** `09f060445ff38fe6b335dabe5c7398fc300cb003` (`FedorMilovanov/gb-is-my-strength`)
- **Scope:** Full 39-row sweep of `projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md` (9 direct + 6 improvements + 1 residual + 23 systems + 0 decisions), plus independent cross-check of PR #617 (`2026-12-02-matrix-staleness-red-team-w1.md`) where direct source/math proves a different verdict.
- **MASTER policy:** `MASTER_BUG_MATRIX.md` is not edited directly; all dispositions below are evidence-backed proposals for MAX integration.

---

## 1. Execution Environment & Hard Boundaries

- Checked out Product read-only as a sparse blobless clone in `/tmp/gbs` (`src`, `scripts`, `docs`, `css`, `js`, `data`, `.github`, `karty`, `migration`, `public/legal`, root files). `node_modules`, `fonts/`, `public/images/`, and `dist/` were not built or materialized; no browser (Chromium/WebKit), PDF rasterizer, physical Windows High Contrast Mode, or live `gospod-bog.ru` egress ran in this pass.
- Any row whose source fix landed on `09f060445` without a local browser/PDF/live witness here is strictly marked **FIXED-CANDIDATE** (naming the missing witness) or **NARROWED** / **CURRENT** where direct source or geometry still reproduces the defect.
- All 9 runnable pure-Node contracts executed cleanly on `09f060445` (`EXIT=0` each):
  - `node scripts/head-asset-authority-contract-test.js` -> `PASS (45 governed assets, 625 astro files, 2 negative witnesses)`
  - `node scripts/content-authoring-publication-contract.mjs` -> `PASS (publishable entries checked=70; series parts checked=54)`
  - `node scripts/series-membership-contract.mjs` -> `PASS (series=8, parts=54, unique slugs=54)`
  - `node scripts/tts-engine-status-contract-test.js` -> `PASS (16 + 12 adversarial mutations rejected)`
  - `node scripts/glossary-contract-audit.js` -> `PASS (137 terms, 378 aliases, 700 source files)`
  - `node scripts/check-print-geometry-contract.js` -> `PASS` (15 assertions incl. BaseLayout print skip-link exclusion)
  - `node scripts/css-layer-baselines-contract-test.js` -> `PASS (7 groups, incl. 4 negative witnesses)`
  - `node scripts/npm-security-contract-test.mjs` -> `PASS (10 cases, incl. 4 negative witnesses)`
  - `node scripts/tts-ort-worker-path-contract.js` -> `PASS (3 adversarial mutations rejected)`
  - `node scripts/faq-jsonld-text-contract-test.js` -> `PASS (Antisovetov static FAQ: 7 exact question/answer pairs, 4 negative controls)`
  - `node scripts/css-layer-validator.js css/site.css --ceiling=200` -> `EXIT=0`

---

## 2. Direct Red-Team Corrections to PR #617 (4 Divergent Rows)

| ID | PR #617 verdict | Verdict on `09f060445` | Direct proof |
|---|---|---|---|
| `SYS-FAQ-COLLAPSED-FOCUS-EXPOSURE` | `CURRENT — unchanged (0fr unconditional, no scripting:none)` | **FIXED-CANDIDATE** (pending browser JS + no-JS witness) | PR #617 missed Product commit `58b2a68ba` (`W460`, 2026-11-28). SSR markup across all 4 FAQ routes (`AntisovetovBody.astro`, `HermenevtikaBody.astro`, `KodDaVinchiSectionFaq.astro`, `KrajneBody.astro`) now renders `data-gb-faq-static`, `disabled`, `aria-expanded="true"`, `inert={false}`. `src/runtime/article-capabilities.css:124-143` explicitly expands `.faq-accordion__q[data-gb-faq-static]:disabled + .faq-accordion__body { max-height: none; grid-template-rows: 1fr; overflow: visible }` when JS fails or is disabled; `src/runtime/article-faq-accordion.js:19-33` removes `disabled`/`data-gb-faq-static` and sets `inert` on collapse when JS runs. |
| `GBS-LOT-PRINT-DIAGRAM-MICROTEXT` | `FIXED-CANDIDATE` (16px + contract) | **NARROWED / MARGINAL** (`5.93pt -> 7.94pt` & `6.94pt`) | `css/site.css:752` sets `@page { size: auto; margin: 14mm; }` on A4 (`210mm` width -> `182mm = 515.91pt` printable width). `LotJourneyDiagram.astro:2` has `viewBox="0 0 1040 390"`, giving scale `515.91 / 1040 = 0.496 pt/SVG-unit`. Therefore `#2399`'s `@media print { .lot-journey-reference-labels { font-size: 16px; } }` (`:56`) paints at **`7.94pt`** (still below an 8pt print floor), and lines `:42` & `:44` (`font-size="14"` `<text>`) remain at **`6.94pt`**. |
| `SYS-READER-PRINT-ACTION-LABEL-SEMANTICS` | `STALE / superseded -> retire or re-scope` | **NARROWED / RETIRE-CANDIDATE** (visible `data-tip="Скачать"` + SSR residual remain) | `src/runtime/reader-actions.js:303-312` (`initializeExportTriggers()`, invoked on load at `:403`) rewrites `[data-action="print"]` `aria-label` and `title` to `'Скачать или распечатать'` and opens `#gbReaderExportMenu` offering disabled `'Скачать PDF'` (unless `meta[name="gb-reader-pdf"]` exists) or `'Распечатать'`. **However:** `GillSeriesRail.astro:240` retains visible hover tooltip `data-tip="Скачать"` (not updated by `initializeExportTriggers()`), and SSR markup still emits `aria-label="Скачать PDF"` (`ReaderRail.astro:98`) and `aria-label="Скачать страницу"` (`GillSeriesRail.astro:240`) before hydration / without JS. |
| `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` | `FIXED on main -> retire` | **PARTIAL / NARROWED** (per PR #616; keep or re-scope) | `css-layer-baselines-contract-test.js` passes 7 groups (`2395b9ee8`), enforcing per-root coverage floors and negative mutations, **but** `home.css` still has no `!important` ceiling (`package.json` passes `--ceiling` for `site.css` only) and the 80% target remains informational rather than gated. |

---

## 3. Complete 39-Row Disposition Table at Product `09f060445`

### A. Current Defects (9)

| ID | Status on `09f060445` | Evidence & Exact Deltas |
|---|---|---|
| `GBS-CUSTOM-FONT-MATRIX-MIXED-FAMILY-RENDERING` | **CURRENT (unchanged; font files absent in sparse checkout)** | `css/highlights-runtime.css:1008-1044` and `GillMobileMarginalia.astro:647-655` still declare identical `unicode-range` subsets without Latin Playfair / 700 Lora or metric-override / cache-version repair; `fonts/` binary audit untouched post-wave 46. |
| `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` | **NARROWED-CURRENT** | `BaptistyRossiiSpravochnikBody.astro:13` adds an editorial framing paragraph, **but `BaptistyRossiiPodpolnayaPechatBody.astro` still ships internal backlog copy in reader prose**: `"построчная сверка с изображениями страниц ещё не завершена"`, `"нормализация географического написания и независимая проверка приведённых количеств всё ещё остаются открытыми"`, `"нужен оригинал или факсимиле документа до публикации длинной прямой цитаты"`, `"не объявляется проверенным факсимиле без визуальной проверки точного файла"`. Live family recheck also outstanding. |
| `GBS-HERMENEUTIKA-TRANSLATION-AND-COPY-QUALITY` | **CURRENT — narrowed editorial residue** | `HermenevtikaBody.astro` blob `c6bf0b3ae3ce348719ea7483357d2bebf5f2b13a` only touched after `#2318` (`e71d4ca3d`) by `6e5a0c83d`, `c274b1dd8`, `476835dc1`, `58b2a68ba` (dateline, head asset, activation, FAQ). Full paragraph-level comparison to TMSJ 27/2 pp. 113–139 remains open. |
| `GBS-JOURNAL-READER-SOURCE-LOCATORS-MISSING` | **FIXED-CANDIDATE** (live/browser witness outstanding) | Independently verified `src/components/article-pilots/diotrophes/FaithfulWitnessSupplement.astro:144-149` now links `paige-patterson` to `<a href="#sources">Три документа SWBTS о решениях попечителей находятся в основной библиографии выше</a>` plus the June 1, 2018 chairman statement. Native 390/1280 Light/Dark jump & visibility witness still required. |
| `GBS-NAGORNAYA-MENU-ICON-MISSING-FORCED-COLORS` | **FIXED-CANDIDATE** (physical Windows HCM screenshot outstanding) | `css/nagornaya-mobile-toc.css:174` maps `#menuBtn .bar` to `CanvasText` and `#menuBtn` to `border: 1px solid CanvasText` inside `@media (forced-colors: active)`; `css/site.css` maps `.bar` to `ButtonText`. Physical Windows HCM witness remains the explicit closure boundary. |
| `GBS-CHROME-LABEL-IN-NAME-MISMATCH` | **CURRENT — traversal boundary unresolved** | Permanent guard still scans settled DOM rather than full native Tab focus traversal across all 9 surfaces; mobile Nagornaya/Gill traversal parity from W28 remains unclosed. |
| `GBS-TEXT-CONTRAST-RESIDUAL-BATCH` | **PARTIAL / NARROWED** (major sub-items fixed; residual tokens remain) | **Fixed in source on `09f060445`:** (1) `src/styles/editorial-edition.css:8-29` replaces `#7a2e2e` / `#8a6b59` across `JournalLanding`, `G3Dossier`, and `articlesEditorial` with `--je-gold: #896020` (5.27:1 on `#fbf8f1`) / `#e2bb79` (10.46:1 on `#0e1116`) and `--je-muted: #5e5b54` (6.39:1) / `#bcb8af` (9.56:1); (2) `css/site.css:1528-1540` fixes dark `.author-card-icon`, `#quizLaunch` (`#0e1116`), and `.article-byline__updated` (`opacity: 1`); (3) `css/series-manuscript.css:410` fixes `.genesis6-card__state` & `.genesis6-hub__kicker` (`#d8aa6d`). **Still open in source:** `.error-flip-label` (`css/site.css` `#9f5d4b` on `#fdf0ee`), `.ctw-pin-lbl` (`#a25e24` on `#f6f5f2` = `4.63:1` on surface / `3.34:1` painted per earlier audit), `.gill-card__kicker` / `.gill-card__time` (`css/site.css:113,117` `var(--color-text-muted)`), `404.html` Sepia (`#76654d` on `#eee3c8` = `4.40:1`), `.gb-ember__glyph` dark. |
| `GBS-PRINT-MEDIA-CONTRAST-COLLAPSE` | **CURRENT — Biografii hero print untouched** | `css/home.css` `@media print` still hides only `.h-navbar,.h-reading-progress,.h-scripture-bg,.h-scroll-top`; `.h-hero-tagline` (`src/pages/biografii/index.astro:78`) has no dedicated print contrast/stacking fix on `09f060445`. |
| `GBS-GILL-HISTORY-PRINT-TRAILING-BLANK-PAGE` | **FIXED-CANDIDATE** (post-`b85ad8d20` CI green; local PDF render unverified) | `b85ad8d20` (PR #2408) repaired D9 closing spread placement; `scripts/print-pagination-contract.mjs` checks `GILL_ATLAS_ROUTE_URLS` via `print-pagination-raster-audit.py` (`non_white < 0.004` blank check), green in `print-paper-contract.yml`. |

### B. Verified Necessary Improvements (6)

| ID | Status on `09f060445` | Evidence & Exact Deltas |
|---|---|---|
| `GBS-LOT-PRINT-DIAGRAM-MICROTEXT` | **NARROWED / MARGINAL (`5.93pt -> 7.94pt` & `6.94pt`)** | See §2 above (`css/site.css:752` `@page { margin: 14mm }` + `LotJourneyDiagram.astro:2,31,42,44,56`). |
| `GBS-HERO-IMAGE-HIDPI-SOURCE-CAPACITY` | **PARTIAL / NARROWED** | `GillContextHeaderHero.astro`, `GillPart2HeaderHero.astro`, `GillPart3HeaderHero.astro`, `GillPart4HeaderHero.astro` (`:6-7`) and `LotFigure.astro:15-17` (`600w, 900w, 1200w`) now carry `srcset`/`sizes`. **However:** Heart series bodies still hardcode single-source 600w/900w `<img class="gbs2-hero">` with no `srcset` (`KrajneBody.astro:14` `600w.webp`, `Rimlyanam7Body.astro:15` `600w.webp`, `SerdceSpravochnikBody.astro:16` `600w.webp`, `ChtoBibliyaBody.astro:14` `900w.webp`). |
| `GBS-SUMMARY-MICROHEADING-READABILITY` | **PARTIAL / NARROWED** | `#2355` (`1bded0722`) updated `css/site.css:174` to `var(--summary-heading-font-size)` (`12px`), **but missed `css/nagornaya-mobile-toc.css:1`**, where `.summary-card__head { ... font-size: 9px !important; line-height: 1.1 !important; letter-spacing: .2em !important }` still overrides `site.css` across the 8 Nagornaya routes. |
| `GBS-GLOSSARY-CONCEPT-IDENTITY-CONSOLIDATION` | **CURRENT — unchanged** | `glossary-contract-audit.js` passes (137 terms, 378 aliases, 700 files), and `data/glossary.json` still contains all 6 duplicate pairs (`regula fidei`/`правило веры`, `pactum salutis`/`завет искупления`, `antinomianism`/`антиномианизм`, `well-meant offer`/`искреннее предложение`, `free offer`/`свободное предложение`, `особые баптисты`/`партикулярные баптисты`) plus both inflected headings (`Кархемише`, `козьего двора`). |
| `SYS-TTS-ORT-PATH-CONTRACT-FALSE-RED` | **CURRENT — workflow propagation unchecked/open** | `node scripts/tts-ort-worker-path-contract.js` passes and rejects 3 mutations; `.github/workflows/tts-reader-polish.yml` still needs pipefail ordering fix around the `tee` steps. |
| `SYS-NOTE-NUMBER-AUTHORITY-CONTRADICTION` | **CURRENT — unchanged** | `docs/REFERENCE-TOOLTIP-CONTRACT.md:37` still normatively specifies `"Numbered Bible or academic notes preserve their visible number"` while runtime/generator canonicalizes published sequence numbers. |

### C. Narrowed Residuals (1)

| ID | Status on `09f060445` | Evidence & Exact Deltas |
|---|---|---|
| `GBS-SERIES-READER-COMPACT-DESKTOP-CAPACITY-CONFLICT` | **CURRENT — unchanged** | `css/site.css:421` still sets `@media (min-width:85em){body.gbs-world{padding-left:304px}}`, overridden only after descendant parse by `css/floating-cluster.css:2819` `body.gbs-world:has(.gbs2-world[data-gill-v16]){padding-left:0}`. Compact 1024px edge-chrome overlap also remains open. |

### D. System Verification Lanes (23)

| ID | Status on `09f060445` | Evidence & Exact Deltas |
|---|---|---|
| `SYS-SCRIPTURE-EXACT-DESTINATION-REACHABILITY` | **CURRENT** | `9cb684a42` / `cc7425048` improved handoff for anchored routes; unanchored `data/scripture-search-index.json` records still carry `"Точное вхождение"` ahead of anchored targets without reachability ranking (confirmed in PR #617). |
| `SYS-READER-PRINT-EXCLUSION-POLICY-PARITY` | **CURRENT — unchanged** | `css/site.css:877` `@media print { .gbs2-hero { aspect-ratio: auto } }` (`0,1,0`) still loses to `:475` `.gbs2-hero.gbs2-noimg { aspect-ratio: 21/7 }` (`0,2,0`) on 20 Heart routes; `[data-reader-exclude]` still absent from `@media print` hide rules in `css/site.css` / `floating-cluster.css` while `src/runtime/reader-projection.js:20,27,51` excludes it. |
| `SYS-PRINT-LINKED-CARD-ATOMICITY` | **CURRENT — unchanged** | Neither `.context-links > a` nor `.series-card` has `@media print` `break-inside: avoid` / `avoid-page` in `css/site.css`, `css/floating-cluster.css`, or `src/runtime/print-pagination-geometry.js`. |
| `SYS-DOCUMENT-AUTHORITY-ORDER-CONTRADICTION` | **CURRENT — unchanged** | `AGENTS.md`, `docs/DOCUMENT_AUTHORITY.md`, `docs/WORK_MODES.md`, and `docs/OWNER-INVARIANTS.md` retain conflicting precedence lists; `scripts/document-authority-audit.mjs` checks lifecycle/phrases, not order equivalence. |
| `SYS-PUBLICATION-LANGUAGE-OF-PARTS-CONTRACT` | **CURRENT — unchanged** | No shared source->HTML language-of-parts gate scans prose Text nodes for untagged `grc`/`he` runs (`audit-pro.js` / `a04-contract.mjs` cover `<html lang>` and A04 data only). |
| `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE` | **NARROWED — gate gap still open** | `1c2668fac` & `d9b5d32cc` repaired sampled tokens, **but** `scripts/validate-map-routes.js:448-451` still hardcodes only 3 literal strings (`Аварон`, `Чекy`, `<em>hе</em>`), `scripts/article-qa.js:39` scans only 180 MDX/Body/Section files (skipping `karty/**/*.json` and PageHead quizzes), and `scripts/readable-audit.js:224` `mixedScriptHtml` runs only when `ROOT !== REPO_ROOT` (passed by zero callers). |
| `SYS-TOOLTIP-INTERACTION-OWNER-EXCLUSIVITY` | **CURRENT — body-portal focus topology open** | `src/runtime/article-tooltips.js:730-865` bridges first Tab from anchor -> `tipFocusables` and Shift+Tab back, **but** desktop forward Tab out of `last` does not return to the anchor/next article element (relies on `focusout` after body-portal jump, skipping subsequent article controls). |
| `SYS-MATERIAL-TYPOGRAPHY-GATE-FAILOPEN` | **NARROWED — strict flag added, not wired** | `39185cca6` added `--check` exit-1 behavior to `scripts/typograf.js`, **but** `package.json` `typograf:dry` uses `--dry-run` (exits 0) and `--check` is not wired into CI / `validate:static-publication`. |
| `SYS-READER-PROJECTION-SPEAKABLE-AUTHORITY-OVERWRITE` | **CURRENT — 5 outside-root `.summary-card` routes open** | `src/runtime/reader-projection.js:228-380` preserves authored route-specific `speakable.cssSelector`, **but** `effectiveSpeakableSelectors()` (`:263-267`) keeps any selector matching `.some(node => speakableNodeAllowed(node, root))`, leaving generic `.summary-card` matching outside-root asides on 5 routes. |
| `SYS-HEAD-ASSET-PROJECTION-PROLIFERATION` | **NARROWED** | `c274b1dd8` closed most Astro hash literals (`head-asset-authority-contract-test.js` passes 625 Astro files, 45 assets), while holdover exceptions and manifest/RSS production pins remain (cf. PR #617). |
| `SYS-TTS-RECOVERY-STATUS-OWNERSHIP` | **PARTIAL / NARROWED** | `5e50f6dee` & `513719f9d` closed load-generation/stale-channel races (`tts-engine-status-contract-test.js` passes; `js/vosk-tts-engine.js:208-210` now clears `state.noticeRemovalTimer` on `showStatus`), **but `js/vosk-tts-engine.js:225,228` still unconditionally publishes `meta = 'Системный голос уже работает'` on `preparing`/`loading` before native `start`/`error` proof**. |
| `SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS` | **PARTIAL / NARROWED** | `6e5a0c83d` added explicit `data-editorial-slot` enforcement (`editorial-metadata-v3.js:271`) and `BaptistyRossii` now separates `published` vs `modified`, **but all 5 Nagornaya chapters (`NagornayaChast[1-5]{MainShell,SectionSummary}.astro`, e.g. `Chast1MainShell.astro:36`) still tag their `"Опубликовано: <time datetime="2026-05-01">1 мая 2026</time>"` line with `data-editorial-slot="modified"`**, projecting the modified instant into an `Опубликовано:` label. |
| `SYS-SERIES-DISCOVERY-CURRENT-AUTHORITY` | **PARTIAL / NARROWED (per PR #616)** | `series-membership-contract.mjs` passes (8 series, 54 parts) for `data/series.json`, **but** Pastor surface counts still diverge by surface (9 core parts vs 10 hub cards vs 9 `hasPart` + `subjectOf` vs 2 feed items vs 3 sitemap URLs) without a unified core/companion surface policy. |
| `SYS-DEPENDENCY-ADVISORY-LIFECYCLE` | **FIXED-CANDIDATE / NARROWED** | `709c61486` added scheduled `cron` in `.github/workflows/dependency-security.yml`, `data/security-advisory-dispositions.json` holds dated dispositions, and `npm-security-contract-test.mjs` passes 10 cases. Live scheduled CI & current `npm audit` online verification remain external to sandbox. |
| `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` | **PARTIAL / NARROWED** | See §2 (`css-layer-baselines-contract-test.js` passes 7 groups; `home.css` lacks `!important` ceiling; 80% target remains informational). |
| `SYS-FAQ-STRUCTURED-DATA-ANSWER-PARITY` | **FIXED-CANDIDATE** (pending browser DOM parity rerun) | `AntisovetovBody.astro:879` and `AntisovetovPageHead.astro:196` now carry identical closing text; `node scripts/faq-jsonld-text-contract-test.js` passes (`7 exact question/answer pairs, 4 negative controls`). |
| `SYS-FAQ-COLLAPSED-FOCUS-EXPOSURE` | **FIXED-CANDIDATE** (pending browser JS + no-JS witness) | See §2 (`58b2a68ba` `W460`: `article-faq-accordion.js` + `article-capabilities.css:124-143` + static SSR `data-gb-faq-static`). |
| `SYS-CONTENT-AUTHORING-PUBLICATION-CONTRACT` | **PARTIAL / NARROWED** | `content-authoring-publication-contract.mjs` passes (70 entries, 54 series parts), **but** `BaptistyRossii` MDX vs `*Body.astro` split and broader scaffold/quiz/projection gaps in `MASTER` remain open. |
| `SYS-READING-TABLE-KEYBOARD-SCROLL` | **CURRENT — unchanged** | `js/site.js` wraps only `.manuscript-table` in `<div class="table-scroll" role="region" tabindex="0">` unconditionally (regardless of overflow), leaving static `.table-scroll` regions (e.g. Gill Context) without `tabindex="0"` and non-overflowing `.manuscript-table` regions permanently focusable. |
| `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION` | **NARROWED — 1/N routes patched** | `cc447f601` added `data-responsive-layout="stacked-prose"` + `data-label` to `GillContextSectionParticularVsGeneral.astro` (`src/styles/reader-responsive-tables.css:32`), **but** this covers only one table component (`GillContext` still has 6 other `.table-scroll` tables; sitewide table census/rollout across all route families remains incomplete). |
| `SYS-STRATEGIC-MAP-DIALOG-FOCUS-ENTRY` | **CURRENT — mobile trigger geometry boundary open** | `src/runtime/article-strategic-map.js:135` repairs dialog focus entry, **but** mobile `.map-trigger` zero-height box / native Tab reachability boundary remains unresolved in CSS. |
| `SYS-REVERSIBLE-CARD-DESCENDANT-ACTIVATION-COLLISION` | **CURRENT — structural `nested-interactive` reproduces** | `src/runtime/article-reversible-cards.js:103-122` isolates click/keydown events, **but `src/runtime/article-heading-anchors.js:186` STILL only filters `!heading.closest('.summary-card, .author-card, [data-gb-no-heading-anchor]')`** — it does **not** exclude `.flip-card, .error-flip-card, .heart-flip-card`, so Gill Part III `h4[id]` inside `[role=button][tabindex=0]` still gets `<a class="heading-anchor">`. |
| `SYS-READER-PRINT-ACTION-LABEL-SEMANTICS` | **NARROWED / RETIRE-CANDIDATE** | See §2 (`reader-actions.js:303-312` updates `aria-label`/`title` at runtime, while `GillSeriesRail.astro:240` retains `data-tip="Скачать"` and SSR markup retains `"Скачать PDF"`/`"Скачать страницу"`). |

---

## 4. Summary Tally for MAX Triage

- **Rows verified across entire MASTER:** **39 / 39** (no edits to `MASTER_BUG_MATRIX.md` in this branch).
- **Strongest `FIXED-CANDIDATE` closures on `09f060445` (awaiting named browser/PDF/live/HCM witness only):**
  1. `GBS-JOURNAL-READER-SOURCE-LOCATORS-MISSING` (`FaithfulWitnessSupplement.astro:144-149`)
  2. `GBS-NAGORNAYA-MENU-ICON-MISSING-FORCED-COLORS` (`css/nagornaya-mobile-toc.css:174`)
  3. `GBS-GILL-HISTORY-PRINT-TRAILING-BLANK-PAGE` (`b85ad8d20` / `print-pagination-contract.mjs`)
  4. `SYS-DEPENDENCY-ADVISORY-LIFECYCLE` (`709c61486` / `npm-security-contract-test.mjs`)
  5. `SYS-FAQ-STRUCTURED-DATA-ANSWER-PARITY` (`AntisovetovBody:879` & `PageHead:196` + `faq-jsonld-text-contract-test.js`)
  6. `SYS-FAQ-COLLAPSED-FOCUS-EXPOSURE` (`58b2a68ba` `W460`: `article-capabilities.css:124-143` + `article-faq-accordion.js`)
- **Note on PR #617 arithmetic (`39 -> 36`):** PR #617 proposes retiring `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING`, `SYS-DEPENDENCY-ADVISORY-LIFECYCLE`, and `SYS-READER-PRINT-ACTION-LABEL-SEMANTICS`. Direct source inspection keeps `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` **PARTIAL** (per PR #616), keeps `SYS-READER-PRINT-ACTION-LABEL-SEMANTICS` **NARROWED** until `GillSeriesRail.astro:240` `data-tip="Скачать"` and SSR labels are updated, keeps `GBS-LOT-PRINT-DIAGRAM-MICROTEXT` **NARROWED** (`7.94pt` / `6.94pt` physical A4 scale), and promotes `SYS-FAQ-COLLAPSED-FOCUS-EXPOSURE` to **FIXED-CANDIDATE**.
