# Wave 16 Matrix Reverify (`gb-is-my-strength` `main@1577c857191c0ca705576b20959d66cd4a7c59e0`, 2026-12-30)

## Summary

Executed targeted exact-source and pure-Node contract verification across legacy and recently narrowed rows of `projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md` against Product `main@1577c857191c0ca705576b20959d66cd4a7c59e0` (`PR #2631`) and current GitHub PR states.

Active arithmetic remains **66 active units** (**42 direct + 3 improvements + 1 residual + 20 system verification lanes + 0 owner decisions**): several major multi-part rows have substantially narrowed at source on `1577c857`, while each retains an explicitly proven remaining source/runtime boundary.

## Reverified Findings at `main@1577c857`

1. **`SYS-READING-TIME-PROGRESS-AUTHORITY` — substantially narrowed (4/5 matrix drifts fixed at source):**
   - All **6** core heart-book wrappers (`chto-bibliya-nazyvaet-serdcem`, `krajne-li-isporcheno-serdce`, `rimlyanam-7-veruyushchiy-ili-neveruyushchiy`, `novoe-serdce`, `serdce-i-duh`, `serdce-spravochnik`) now use `HARD_TEXTS_SERIES` (`0` external callers of `heartProgress` anywhere in `src/`; `heartProgress` remains only as an export in `src/components/article-pilots/_shared/heartSeriesData.ts`).
   - All **18** `hardTextsSeriesConfig.ts` slugs match their MDX `readingTime` (`0` drifts; `tma-na-serdce.mdx` = `34` == config `34`).
   - `GillSpravochnikHeaderHero.astro` renders `15 мин`, matching series metadata (`node scripts/gill-reading-time-canonical-audit.js` PASS; `node scripts/gill-series-data-consistency-audit.js` PASS).
   - `DiotrophesDraft.astro` renders `35 мин`, matching `DiotrophesPageHead.astro` `readingTime: 35`.
   - **Remaining proven residual:** `/baptisty-rossii/` (`BaptistyRossiiBookLanding.astro` and `BaptistyRossiiBody.astro`) still loads **both** `js/enhancements.js` (writes `seriesPc` to `#gbs2Pct`/`#gbs2MobPct`) and `ReaderFloatingControlsRuntime` → `js/floating-cluster-controller.js` (`pctSidebar.textContent = seriesPc + '%'`, `mobPctEl`).
2. **`SYS-SCRIPTURE-EXACT-DESTINATION-REACHABILITY` — UI label fixed, index reachability residual updated:**
   - `js/search.js` no longer labels unanchored entries `«Точное вхождение»`; it renders `«Переход к разделу»` / `«К разделу · …»` for anchored occurrences and `«Упоминание в материале»` / `«Без точного перехода · …»` for route-only occurrences (`node scripts/search-scripture-occurrence-card-contract.mjs` PASS).
   - `data/scripture-search-index.json` now holds **`1,398` references / `3,573` occurrences**, of which **`1,630` (`45.6%`)** lack `anchor` and **`810` (`57.9%`)** references begin with an unanchored occurrence.
3. **`SYS-CONTENT-AUTHORING-PUBLICATION-CONTRACT` — source admission gates landed, `/baptisty-rossii/` Astro↔MDX divergence remains:**
   - `.github/workflows/content-authoring-publication.yml` now wires `scripts/content-authoring-publication-contract.mjs` (PASS on `1577c857`: `71` publishable MDX entries, `54` published series parts — closing orphan-MDX and config-only series item drift at source).
   - All `9` `/baptisty-rossii/` article routes still render `BaptistyRossii*Body.astro` components decoupled from `src/content/articles/*.mdx` (`updatedAt: 2026-06-13`), and a single transactional scaffold/quiz/discovery admission owner remains absent.
4. **`SYS-SERIES-DISCOVERY-CURRENT-AUTHORITY` — membership contract landed, `pastor-series` discovery drift remains:**
   - `scripts/series-membership-contract.mjs` (PASS: `8` series, `54` unique parts in `data/series.json`), `scripts/series-membership-contract-test.mjs` (PASS), and `scripts/series-landing-discovery-seed-test.mjs` (PASS) are wired in `.github/workflows/content-authoring-publication.yml`.
   - `pastor-series` discovery projection still diverges across surfaces on `1577c857`: hub `PastorSeriesCardsSection.astro` (`10` cards incl. companion `diotrefy-nashego-vremeni`) vs `data/series.json['pastor-series']` (`9` parts) vs `feed-pastor-series.xml` (`2` `<item>`) vs `sitemap-pastor-series.xml` (`3` `<url>`).
5. **`SYS-READER-PRINT-ACTION-LABEL-SEMANTICS` — source inventory updated:**
   - `src/runtime/reader-actions.js` and `GillPartTocOverlay.astro` carry menu/print semantics (`«Скачать или распечатать»` / `«Распечатать страницу и сохранить в PDF»` + gated `«Скачать PDF»`); remaining direct `data-action="print"` labels requiring alignment are `GillSeriesRail.astro:240` (`aria-label="Скачать страницу"`) and `ReaderRail.astro:98` (`aria-label="Скачать PDF"`).
6. **Stale PR/source references refreshed without premature closure:**
   - `GBS-CHROME-LABEL-IN-NAME-MISMATCH`: `js/site.js:269` still emits `<button class="gbx-tts-speed" type="button" aria-label="Скорость">${rate}×</button>` on `1577c857`, while **`PR #2633`** (`fix(a11y): TTS speed button accessible name must contain its visible rate (WCAG 2.5.3)`) is `OPEN` with the targeted fix.
   - `GBS-LIBRARY-DAILY-QUOTE-SAME-PAGE-HANDOFF`: `PR #2525` (`MERGED 2026-12-26`) no longer leaves a pending draft excuse; `js/reader-library-v3.js:595-596` on `1577c857` still creates a plain `<a class="gb-hl-mini" href=quote.url>Открыть источник</a>`.
   - `GBS-BAPTIST-NARROW-READER-FONT-SCALE-OVERRIDDEN` & `GBS-BAPTIST-LANDING-SHEET-CHAPTER-CARD-COLLAPSE`: both confirmed still present at source (`css/site.css` `@media (max-width:360px){... .article-body p,.article-main p{font-size:16px;line-height:1.6}...}`, `js/site.js:687` + `.gbs2-sheet-part` in `SeriesArticleLayout.astro`/`BaptistyRossiiBookLanding.astro`).
   - `SYS-REVERSIBLE-CARD-DESCENDANT-ACTIVATION-COLLISION`: `src/runtime/article-heading-anchors.js:196` still does not exclude `.flip-card, .error-flip-card, .heart-flip-card` hosts on `1577c857`.
   - `GBS-READER-OWNER-VISUAL-BATCH`: PR state references updated (`#2583` `MERGED 2026-12-25`, `#2525` `MERGED 2026-12-26`, `#2575` `CLOSED`, open Reader `#2622`).

## Evidence & Reproducibility

- Fact extractor: [`audit_wave16_gb_facts.mjs`](audit_wave16_gb_facts.mjs)
- Evidence JSON: [`evidence/wave16-gb-facts.json`](evidence/wave16-gb-facts.json)
