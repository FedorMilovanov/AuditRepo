# Optional Work Queue — gb-is-my-strength

This file is for **optional improvements, measurement-first work and reverify-before-promotion candidates**, not confirmed current bugs. `verified/MASTER_BUG_MATRIX.md` is the only active problem matrix.

Before starting any lane, inspect current Product `main`, open PRs/branches and the selected owner. Historical wording or a reserved branch name alone never authorizes Product mutation.

## Selected evidence-backed candidates

### Current genealogy boundary — Product main `1577c857`; AuditRepo main `a194fc2b`

- Wave 16 rechecked exact Product tree paths, mainline compare windows and PR diffs. No genealogy-to-`LEGACY` move is present; the public route remains classic React Flow with the 154/181 publishable slice. Details: [`verification/2026-12-10-genealogy-currentness-wave16/REPORT.md`](verification/2026-12-10-genealogy-currentness-wave16/REPORT.md).
- AuditRepo wave 15 (#934) already retired `GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED` as candidate-only. Wave 16 confirms that boundary; it does not re-retire the row or change genealogy dispositions. Merged #932 adds candidate-only folio evidence, not Product integration; merged #935 adds scoped Reader evidence only.
- Latest AuditRepo main `a194fc2b` includes wave 64 / #937’s separate Reader SVG-detach admission (`65 → 66`), #938/#939 Reader evidence, merged #936’s cycle-27 genealogy recheck, #940’s separate cross-lane reverify, #947’s wave-17 system reverify, #945’s validator-only worktree-pointer support, #944’s glossary recovery recheck, #950’s unrelated TTS-label witness, merged #949’s cycle-29 correction of the #942 lab print path, #951’s separate three-project audit, merged #948’s wave-43 Reader/SVG-detach witness, #952’s unrelated wave-68 Product #2634 witness, and #953’s cross-project dependency audit, plus merged AuditRepo #954’s five-path wave-69 witness of Product PR #2619’s glossary-hydration candidate, and merged #955’s wave-44 targeted Reader measurements, plus #956’s wave-70 Drive tactile-bundle / Product #2634 candidate witness and #957’s wave-71 Product #2632 new-head witness. Recount remains 66 active with no genealogy disposition change; #936’s four cycle-27 rows remain OPEN. #943 is the separate Product #2632 lab-only witness; #942 is the cycle-28 probe; #949 is cycle-29 candidate evidence now merged to AuditRepo, not Product integration, and the EDGE row remains OPEN for Product main. Merged AuditRepo #954 is now in current AuditRepo main as a witness-only record for Product PR #2619. At the captured Product snapshot, #2619 was OPEN on Product main `1577c857` with the known Shared Files Guard and a new npm-audit failure; this is not Product-main integration or genealogy evidence and does not change the 66 active count. #948/#955 are separate Reader evidence; #952/#953/#954 are separate witness lanes. #922 remains adjacent work on another branch. #955 adds no closure, genealogy disposition, or count change and is not a substitute for wave-16/#946. #956/#957 are witness-only: #956 says the #2632 bundle is not in Product main or deployed, while #957 records #2632 head `a6ceba375` as a 17-file draft/lab with zero `src/` paths; neither is Product integration or genealogy acceptance. Keep cycle-27, cycle-28, cycle-29 candidate, #943 lab-scope, #947 system-lane, #945 validator-only, #944 current-main glossary recheck, #954 Product-candidate witness, #955 Reader-witness, and #956/#957 Product-candidate witness scopes distinct.
- Preserve the promotion-lane history exactly: `52553050977` is the one Pages deploy, `52558041663` is a separate witness-ledger run, and wave 59 closed the lane. The three historical text corrections in the assigned branch do not change active counts or reopen that lane.
- Product owner rejected #2536/#2614 as foundations. Product #2632 remains an open draft limited to `research/component-lab/rodosloviye/`; latest AuditRepo #957 witnesses candidate head `a6ceba375` (17 lab files, zero `src/` paths), still not Product-main or deployed integration. It is not a route/data/generator migration. Do not promote its prototype or candidate pass without an owner-selected integration and resulting-main verification.
- Keep `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED` and the seven classic-route interaction rows OPEN. No current-main interaction acceptance is claimed by this recheck.

## 2026-12-22 G09 REF04 — historical observations at eceb7e3

The [30 December decision](https://github.com/FedorMilovanov/AuditRepo/pull/934) rejected #2536 and #2614 as foundations for the next genealogy design. Retain the measurements in this section only for comparison. [The #2632 review](../_gb-rodosloviye-original/review-astra-2632/REVIEW.md) documents a lab candidate. Current defects on the classic route remain in the [active matrix](verified/MASTER_BUG_MATRIX.md#current-state).

- **L0 fit band:** navigator fit sits at **64%** (was 62% at `3160388a`); the ADDENDUM-5 art fix-list targeted **65–75%** with detail labels at zoom ≥0.8. Labels already render at 64%, so this is a one-notch fit-default polish, not a defect. Verify against owner screenshots before changing the default.
- **Slim right rail on L0:** navigator panel narrowed 242 → **218 px** at `eceb7e3`; ADDENDUM-5 asked for a slim rail so the center gets ~70% field. Decide the target width with the owner; do not reintroduce the two-sidebar dominance.
- **Fan-leaf medallions:** L0 fan-leaf cards (`[data-g09-fan-person]`) remain text-only (rect + 2 texts, e.g. Адам 148×66) while spine persons carry small circle glyphs. Icon medallion on leaves = visual polish only; REF04 gap item, not an interaction defect.
- **Edge-knob layer hygiene:** tribes scene shows 4×73 px² corner grazes (17×17 «Основание связи» knob over the central Иаков card). Trivial hardening: knob z-priority or 2px inset — tracked inside `SYS-COMPOSED-TREE-ACCEPTANCE`, listed here only as the cheap-fix option.
- Evidence: `incoming/ce1a1eed/2026-12-10/evidence/g09-delta-eceb7e3-2026-12-17.txt`, `matrix-intake-g09-w13-2026-12-22.md`.

- **Nagornaya swipe-to-next/prev convenience gap (2026-12-16).** The global swipe navigator (`js/floating-cluster-controller.js:3264`, `resolveSeriesLink`) only acts on `a[rel=next|prev]` or a `.gbs2-next-card[href]`. On Product `7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f` Gill part 1/2 carry two next-cards each, `/articles/krajne-li-isporcheno-serdce/` one and `/baptisty-rossii/goneniya-i-sovest/` two («Назад · 4 из 9», «Дальше · 6 из 9»), while `/nagornaya/chast-1/` and `/nagornaya/chast-5/` carry none and have no `body.gbs-world`; a left/right swipe on the five-part Nagornaya series therefore does nothing on mobile. Readers still reach every part through the bottom-bar TOC (`#barSectionBtn`), so this is a convenience parity gap, not a lost-navigation defect. Evidence: `verified/CLOSURE_LEDGER.md` entry `2026-12-16 — mobile touch-target and speed-rail audit`, `../reverify/2026-12-16-mobile-touch-target-and-speed-rail-audit.md` § bounded non-defects. Verify current wiring before any change; do not assume the Nagornaya series wants the Gill next-card treatment.
  - **Additional bounded witness:** at Product `e86fac109`, Nagornaya II also lacks the consumed anchor/card selectors despite visible neighbour links and `<link rel>` metadata; its next-part link loads the real document. Pastor II likewise lacks swipe navigation in the tested gesture. Gill II and Heart I are positive controls. This remains an optional cross-family design decision, not a confirmed regression; preserve links, selection, scroll and OS gestures. [Evidence](incoming/mobile-swipe-nav-2026-12-16/README.md).

## 2026-09-30 series/editorial presentation candidates (not current defects)

- **Gill stable URLs versus visible part numbers:** `dzhon-gill-chast-3-nasledie` has a Part IV title, while `dzhon-gill-chast-4-ekzeget` has a Part III title. The source mismatch is real, but changing established permalinks without an owner decision could cause regressions. Verify canonical/redirect/navigation intent before any optional cleanup. **2026-10-22:** `GBS-GILL-PART-NUMBERING-SWAP` возвращён к этому optional пункту (`GILL-SLUG-NUMBERING-LEGACY`): текущий guard явно сохраняет legacy ids/slugs и порядок context, I, II, III (`part4`), IV (`part3`), справочник; exit 0. Перенумеровывать утверждённые заголовки по цифрам slug нельзя считать обязательным исправлением. *(2026-12-10 update: отдельный содержательно-источниковый аудит `/articles/dzhon-gill-chast-4-ekzeget/` (`GILL4-01..GILL4-07`) зафиксирован в `verification/2026-12-10-editorial-corpus-inventory-and-research-log.md` §6; не смешивать его с этим permalink-пунктом.)*
- **Catalog presentation:** `/nagornaya/` and `/nagornaya/seriya/` are distinct native pages but both appear as 89-minute series cards; decide whether the reader benefits from both. Two card titles include the SEO suffix `| Господь Бог` because catalog renders source `title`. Review title-field convention before editing either source or card renderer. Shared series art for «Диотрефы» is not independently a defect.
- **Hard-texts taxonomy clarity:** `section: "hard-texts"` for the Genesis 6 family and `series: "hard-texts"` for the heart book coexist. The Genesis 6 hub is intentionally excluded from `search-manifest.json` and included in Pagefind by route policy. Reconsider names only after a demonstrable reader navigation failure or explicit editorial decision.
- Evidence/dispositions: `incoming/arena-incompleteness-auditor/2026-09-30/REPORT.md`, Product main `d0e04a9c7ac78082f44ad70c4b1e3bbf50b5065b`.


### Search continuation fixture fail-closed hardening — moved from Product #1242

- Provenance: Product issue `#1242`, created from final audit of Search continuation lane `#1209`; historical exact candidate `882d90422e3e0f3703c9a339fbe7e21a54500e89`, Search Modal run `31246406392`.
- 2026-08-10 current-main reverify at Product `757946da67287354b819737813c0a47095f2d759`: **no current runtime regression was proved**. Current `js/search.js` still bounds Pagefind hydration with `Math.min(8, e.length)` and generation cancellation; the issue itself records existing Chromium/WebKit desktop/mobile continuation and stale-query coverage.
- Parked quality/test-health work only: make continuation success explicitly fail on unexpected `pageErrors` / `console.error`; instrument synthetic delayed `data()` calls with active/peak counters; use enough hits to exercise the worker pool; assert peak never exceeds 8 and preferably reaches 8 so a dead/serial fixture cannot false-green.
- Preserve deterministic fixture identity, `serviceWorkers: 'block'`, Chromium + WebKit, 1440×900 + 390×844.
- **Do not change `js/search.js` unless the strengthened witness first exposes an actual Product defect.** Reverify ownership/current implementation before promotion.

### Search first-result latency measurement — moved from Product #1243

- Provenance: Product issue `#1243`, derived from Search `#1209` forensic review; historical exact candidate `882d90422e3e0f3703c9a339fbe7e21a54500e89`.
- 2026-08-10 current-main reverify at Product `757946da67287354b819737813c0a47095f2d759`: the current Pagefind path still hydrates the full raw result array before grouping/rendering, with fan-out capped at 8, but **no material latency regression is currently demonstrated**.
- Measurement-first roadmap: deterministic 25 / 100 / 300-hit delayed-data fixtures; record query-dispatch→first-visible-window time, total hydration time, peak `data()` concurrency, calls started before first window, and stale-query cancellation while hydration is in flight.
- Establish Chromium/WebKit baselines on the production-like Search contract and actual corpus shape before choosing any budget. Do not invent a threshold from guesswork.
- If measurement later proves material latency, design a truthful progressive strategy that preserves complete/deduped result semantics; never restore hidden pre-hydration truncation merely for speed.

### TTS click-to-first-audible latency measurement

- Current reader/TTS browser coverage proves play/pause/resume, boundary progression, speed recreation, pagehide cancellation and mobile geometry, but it does not record a true utterance `onstart` / first-audible timestamp.
- Measurement-first roadmap: separately record click→UI state, click→`speechSynthesis.speak()` invocation, click→utterance `onstart`/first-audible, and worker/model readiness→playback for cold, warm and consent-gated paths.
- Run representative Chromium + WebKit desktop/mobile samples and report p50/p95/worst with route identity before defining any latency budget.
- Do not classify perceived slowness as a Product defect without a current measured failure.

### Reader narrow-tablet geometry witness

- 2026-08-11 surgical reverify: the Hermenevtika cross-browser chrome contract covers 390/412/899/900/1199/1200/1440; the shared standalone reader layout guard covers 768 plus 390/1199/1200/1280/1366/1440/1920 in Chromium.
- Remaining evidence gap: 761/800/820/860 do not yet have an equivalent fresh cross-browser geometry/focus/overlap witness.
- This is coverage work, **not a confirmed layout defect**. Promote only if an exact built/browser witness shows overflow, clipping, focus loss, unreadably narrow measure or fixed/sticky collision.

### Tooltip trigger↔popup accessibility-tree relation

- Current canonical article-tooltip owner still uses focusability/`role=button`/`aria-expanded` and reparents open popup content into a floating owner.
- The same canonical owner does not currently establish `aria-describedby`; glossary has legacy relationship behavior elsewhere, so footnote/scripture parity remains uncertain.
- Obtain a real Chromium accessibility-tree and, where practical, NVDA/VoiceOver-equivalent witness before promotion. Source shape alone is not enough to claim an AT failure.

### Glossary JS bundle ratchet reverify

- Exact #1584 Route Registry Validators head `9a8d71a5cbd546b8880072132f1d869d0ae2cf55` passed the route/sitemap/RSS/SEO/security surface and failed only because `js/glossary.js` measured 12,457 bytes against the audit's 12,000-byte hard cap.
- `js/glossary.js` changed again between that head and later current main, so the old number is not current authority.
- **2026-12-28 re-measurement on `main@2c0a9bb7c`:** `js/glossary.js` measures **`11,976` bytes** (`24` bytes under the `12,000`-byte cap), alongside `103/103` `llms.txt` ↔ `sitemap.xml` parity (`verification/2026-12-24-editorial-wave2-assets-and-queue-reverify/REPORT.md`). Treat any future size work only as an optional ratchet check unless a reader-visible latency/download regression is measured.

### Dependency advisory/reachability reverify

- A stale-base CI install emitted an advisory summary, but the surgical pass did not establish exact current advisory IDs, dependency paths or production reachability.
- Obtain a current dependency graph/advisory report and classify dev-only/build-only/runtime reachability before any security defect is opened.
- Do not convert an advisory count into an exploitability claim.

### Owner-approved Product golden roadmap — moved from Product #298

- Provenance: Product issue `#298`; AuditRepo historical findings `VISUAL-COMMON-MODE-BLINDNESS` and `VISUAL-ROUTE-COVERAGE-NARROW`.
- Disposition on 2026-08-10: long-term quality-system roadmap, **not a fresh Product regression blocker**. Existing current legacy↔dist pixel parity remains useful migration-equivalence evidence but must not be overclaimed as immutable owner-approved product truth.
- Future architecture keeps two distinct contracts:
  1. migration parity: current legacy projection ↔ current dist;
  2. product golden regression: immutable owner-approved artifacts keyed by route family, viewport, theme, and state.
- Minimum future state matrix: initial/top; 35–50% scroll; active ReaderState/progress; open navigation/settings/search; light/dark; narrow mobile/desktop; representative ordinary article; flat series; book series; Gill reversible-card front/back. Physical print/PDF remains a separate semantic/physical contract.
- Representative routes must be selected from the effective public-surface/capability registry, not a second hardcoded route list. Shared-capability changes should select relevant state fixtures automatically.
- Golden update mode must be explicit/manual/owner-approved, record old/new artifact digests plus exact source SHA, and normal validation must remain read-only.
- Required future mutation witnesses: common-mode removal can keep migration parity green while Product golden turns red; shared reader CSS selects article + series states; normal CI cannot rewrite goldens; reports identify captured route/state/capability.
- Reverify current visual owners and cost/benefit before promotion; do not implement this system merely to reduce historical backlog count.

### Baptist authentic provenance media roadmap — moved from Product #1360

- Provenance: Product issue `#1360`; merged provenance fail-closed guard `#1350` is a guard, not visual-corpus completion.
- This is real future content/media work, **not a current code regression lane**. Preserve it until a deliberately scheduled Baptist media/content program is owned.
- Unresolved media families carried forward from the issue:
  - **«Ночь на Куре»** — historical Tiflis/Kura; Voronin / Kalveit / Delyakov; Voronin 1889-source scans;
  - **«Южная штунда»** — south-Russian German colonies; Unger / Tsimbal / Ryaboshapka / Ratushny / Pritskau; source scans;
  - **«Петербургская линия»** — Pashkov / Prokhanov / Kargel; 19th-century Petersburg; evangelical publications;
  - **Soviet night / Initiative Group / underground press** — decrees, prayer-house/repression evidence, publication covers, samizdat/printing material when rights are clear.
- Future inventory must classify every current Baptist public media slot as authentic asset, deliberate text-only/semantic graphic, or placeholder/missing media; filenames alone are not proof of completion.
- **Provenance/rights boundary:** use the existing media ledger as authority. No hotlinks, unknown license, search-engine/Pinterest/social-only provenance, or AI-generated image presented as archival evidence. Prefer already-held project MASTER/Drive material only when provenance and rights can be established; otherwise use primary archives/Wikimedia/other rights-clear sources.
- Before publication record exact source URL, rights/license, caption attribution and evidence boundary, verification date, and MASTER/SHA-256. Store local production files under existing Baptist conventions with honest dimensions/variants and no fake duplicate-resolution aliases.
- Captions must distinguish direct evidence from contextual illustration. Fact-bearing maps/diagrams remain semantic or source-verified; generated imagery must not carry unverifiable historical facts.
- Permanent ledger guard requirement: no Baptist production evidence marker without a resolving local file + HTTPS provenance + allowed license + MASTER SHA-256 + `PUBLISHED / VERIFIED` ledger row; rendered articles must not silently fall back to an untracked placeholder.
- Final future browser requirement: Chromium + WebKit, mobile/desktop, day/dark; affected images have nonzero `naturalWidth`, correct `currentSrc/srcset`, no clipping/overflow, truthful alt/caption, and no broken placeholder.
- When eventually scheduled, claim bounded media slices one at a time and recheck current active owners first.

### Karty runtime performance measurements

- Historical `PERF-P1-01`: measure current Chromium/WebKit frame/input behavior before changing the Avraam animated water effect.
- Historical `QUAL-P2-04`: MapEngine source-level node recreation does not by itself prove material GC/jank; measure long tasks/input/frame impact first.
- Older MapScale witness work is historical/terminal under the current MASTER. Reverify current owners before opening any new map-performance lane.

### Home presentation-owner convergence

- Earlier audit found multiple presentation owners, but no current reader-visible regression was proved from ownership distribution alone.
- Keep parked until a fresh browser regression, false-green contract, recurring collision or measured failure proves convergence necessary.
- Historical Home/Search harness rows are not current MASTER authority; inspect current main and MASTER before scheduling anything here.

### Baptists 3D measured split

- Historical origin: `R-005`.
- Last recorded `_app/index.html` size was 2,245,854 bytes.
- It is an explicit built app, not a removable Strangler duplicate.
- Product #1402 is an audit/measurement owner for Baptist historical media coverage; it is **not** permission to mutate Product presentation before a current defect is confirmed.

### Runtime asset revision authority — reverify before promotion

- Historical `AR-IDX-05` observed runtime-loaded CSS using a generic `SITE_CONFIG.version` bridge while assets had their own revisions.
- Promote only after a fresh stale-cache/version witness.

### Shared JS escaping primitive — reverify before promotion

- Historical `AUDIT-JS-ESCAPER-DUP-X5` observed local equivalent escaping helpers.
- Duplication alone is not a defect. Re-count current implementations and prove semantic/security/maintenance divergence before promotion.

### Bible corpus acquisition/import proof

- Historical owner-decision provenance included `SEARCH-P2-07`; it is not a current MASTER row.
- Binding Research decision is `d52ea9d54dd2c2488223d25f5f6cefd263c23328` unless explicitly superseded by newer rights authority.
- Closed-unmerged Product #1389 remains a rights-blocked attempt, not approved corpus evidence.
- CrossWire `RusSynodal` 1.9.1 remains candidate-only pending exact archive SHA-256, licence/source/book manifest, 66-book mapping and verse-level import receipt.
- `RusSynodalLIO` and Cassian restrictions remain binding until superseded by explicit rights authority.

## Current-work boundary

Current active authority lives only in `verified/MASTER_BUG_MATRIX.md`. This queue deliberately carries no copied snapshot of MASTER IDs: a duplicated list becomes stale and can resurrect already closed work. Always read fresh MASTER and current Product ownership before starting a lane.

Do not reopen historical Strangler, Lot, Source Authority, Avraam, Home Search, MapScale, genealogy, legacy mobile-nav, speed-rail or other completed families from older prose without fresh current-main evidence.

## Parked non-defect improvement families

- Home/runtime performance: `AR-IDX-PERF-01`, `AR-IDX-PERF-02`, `AR-IDX-JS-01`.
- CSS/JS budget measurements: `NEW-CSS-BUDGET-01`, `D-3`, `AUDIT-P3-OG-LCP-MISMATCH`.
- Karty runtime measurement: `PERF-P1-01`, `QUAL-P2-04`.
- Karty dormant/optional UI: `MINI-P1-01`.
- Decorative/cartographic style ideas.
- Home polish/cleanup: `AR-IDX-07`, `AR-IDX-08`, `AR-IDX-CSS-03`.
- Generic refactor wishes: `R-001`, `R-002`, `R-003`, `R-004`.
- Measured built-app split: `R-005`.
- 2026-08-19 wave parked items (from invalid/narrowed dispositions, not current defects):
  - `/app/` literal publication date — derive `publishedTime`/`modifiedTime` from build/release time instead of a hard-coded literal, so a future release cannot ship another misaligned date. (From `METADATA-FUTURE-DATED`, invalid as future-dated on cb3681e; parked as a structural cleanliness item.)
  - ReaderPreferencesHead guard — have the dynamic search-button injector bail if any `.gb-nav-search-icon` already exists, hardening against a future regression of the now-stale `UI-DUPLICATE-SEARCH-BUTTONS` overlap (Header re-wired onto a `searchOpenerRoutes` page).
  - `ArticleLayout.astro` / `SeriesArticleLayout.astro` orphan cleanup — delete the dead layouts (or re-wire as the future unified article layout if that plan is active) so audits stop reading them as live carriers. (From `ARTICLE-LAYOUT-SERIES-HARDCODE` invalid + `ARTICLE-AUTHOR-HARDCODED` pending re-check.)
  - `TRACE-GOLDEN-PATH-PERF` — refactor `traceGoldenPath` to a Map for O(1) lookups (already listed conceptually; optional, not necessary-current until a measurable scale need).
- 2026-08-19-c arena-bugverifikator parked items:
  - `GILL-SLUG-NUMBERING-LEGACY` — Gill series URLs invert their displayed part numbers (`/articles/dzhon-gill-chast-4-ekzeget/` renders «Часть III: Экзегет», `/articles/dzhon-gill-chast-3-nasledie/` renders «Часть IV: Наследие»). Content, series data, in-series navigation and the product-side `gill-series-data-consistency-audit.js` lock are mutually consistent, so this is URL semantics only; any repair needs 301 redirects plus synchronized `sitemap.xml`, `feed.xml`, `data/search-manifest.json`, canonical/OG. Cost currently exceeds benefit. (Residual of the retired `SERIES-ORDER-INDEX-MISMATCH`.)
  - `PAGEFIND-STATIC-FRESHNESS-MEASUREMENT` — measurement-first: `sw.js` serves `/pagefind/*.js|wasm` through `pagefindStaticCacheFirst` while `CACHE_VERSION` has not moved since `gb-v197-…-20260804`. Hypothesis: a returning client can pair a cached loader with a freshly rebuilt index. **No runtime witness exists**; do not touch `sw.js` before one is produced. Distinct from the `SW-PWA-FRESHNESS` residual, which owns the bare `/js/reader-preferences.js` precache entry.

## Queue hygiene

The queue may be empty. Do not copy old audit rows here merely to retain history; history already lives in verification/Git. Promote only a current formulation backed by fresh evidence. If an item is disproved, solved, superseded or not worth doing, remove it.

## 2026-09-30 optional catalog label clarification — heart book

The `/articles/` heart-book series card shows `2 мин` for its landing page; member MDX reading-time fields sum to 719 minutes. Other series cards show aggregate values, but the current contract does not prove this book must use the aggregate. `GBS-SERIES-MANIFEST-HEART-READTIME-UNDERSTATED` was retired from MASTER as a non-established defect. If the owner selects a uniform catalog display rule, clarify whether the card indicates landing-page or full-book time before any data/SEO change. Evidence: `incoming/arena-incompleteness-auditor/2026-09-30/REPORT.md` and `reverify/2026-09-30-merge-readiness-total-triage.md`.

## 2026-10-22 — optional consistency после содержательной сверки PR #483

- **Серийные RSS:** `GBS-SERIES-RSS-SHARD-COVERAGE` снят с обязательной работы: 49/49 опубликованных частей уже в основном feed. Отдельные подписки для каждой серии — только при доказанной потребности/выборе владельца; не требуется добавлять feeds или policy-записи лишь для закрытия аудита. Дрейф уже обещанного `feed-pastor-series.xml` остаётся активным `GBS-PASTOR-SERIES-DISCOVERY-DRIFT`.
- **Gill JSON-LD:** `GBS-GILL-SERIES-NO-HUB-NO-ISPARTOF` — optional унификация `isPartOf` у 5 частей. Серия уже есть в manifest; найденный общий Article guard этого поля не требует. Не переносить сюда специальный контракт Нагорной и не заводить новый хаб без отдельной необходимости.
- **Иконки/темы «Баптистов России»:** `GBS-SERIES-TEXT-GLYPH-CONTROLS` — optional согласованность оформления, не обязательная замена рабочих именованных команд на SVG/три темы. Доказанные ошибки контраста и `#articleEndPrintBtn` остаются в `GBS-TEXT-CONTRAST-RESIDUAL-BATCH` / `GBS-CHROME-LABEL-IN-NAME-MISMATCH`.
- Обоснования на неизменившемся Product `d14da74c`: `reverify/2026-10-22-premerge-necessity-reconciliation.md`. Это не закрытия Product fixes; исходные наблюдения сохраняются, повторное повышение в MASTER требует доказать необходимость.

## 2026-12-10 — editorial research refinements (`kod-da-vinchi` @ `5427d47b`)

- `KOD-DA-VINCHI-EDITORIAL-REFINEMENTS` — по результатам полного редакционного аудита `/articles/kod-da-vinchi/` (`verification/2026-12-10-editorial-corpus-inventory-and-research-log.md`, §3): (1) перенести кумранский абзац из лицевой стороны flip-карточки `KodDaVinchiSectionLie3.astro:14–16` в `#sec-qumran`; (2) заменить спорный эскиз *Angelo Incarnato* в `KodDaVinchiSectionLie5.astro:40–44` на бесспорную работу Леонардо; (3) выровнять датировку канонических Евангелий (`44–96` в `Dates`/`Canon` vs `50–100` в `Lie3`); (4) восстановить маркеры сносок 3, 10, 22 и уточнить формулировки по Филиппу (ок. 80 г.), Эрману, статусу *Opus Dei* («персональная прелатура»), формуле *Journal Officiel* (`études et entr’aide des membres`), дате `Обн.` (май vs июль) и `[...]` в усечённых стихах. Утечки редакторских инструкций в сн. 8/16 и источниках #3/#10/#15/#17/#20 не дублируются отдельно и относятся к существующей строке `MASTER` `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`.
- `LOT-I-SODOM-EDITORIAL-REFINEMENTS` — по результатам аудита `/articles/lot-i-sodom/` (`verification/2026-12-10-editorial-corpus-inventory-and-research-log.md`, §4): статья высокого качества (все библейские и археологические факты подтверждены); optional полировка включает нейтрализацию императивов в `LotSectionSources.astro` (#7/#8/#10), добавление издателей/лет в #4/#9–#11, пояснение `Цоар (Сигор)` к Синодальному тексту, точки в сокращениях книг и правку рода при «2 Пет».
- `KRAJNE-EDITORIAL-REFINEMENTS` — по результатам полного редакционного аудита `/articles/krajne-li-isporcheno-serdce/` (`verification/2026-12-10-editorial-corpus-inventory-and-research-log.md`, §5): (1) исправить сн. 13 (`KrajneBody.astro:176`): цитата о «наиболее зрелых верующих» принадлежит *Of the Mortification of Sin in Believers*, ch. 2 (а не *Of Indwelling Sin*), а английское *«indwelling power of sin»* («живущая внутри сила греха») неверно переведено как «оскверняющей силы», на чём построена фраза «Ключевое слово — „оскверняющая сила“»; (2) исправить сн. 26 (`L292`): «Я не понимаю, как человек может быть истинно верующим...» взято из *The Grace and Duty of Being Spiritually Minded* (1681), ch. 6 (*Works*, Vol. 7, pp. 333–334), а не *Of Indwelling Sin* (*Works*, Vol. 6); (3) уточнить у Бавинка (`L311, L359`): `477–480` — номера параграфов/разделов (`#477–#480`), а не страниц издания Baker Academic 2008 Vol. 4 (где §53 занимает `pp. 227–281`, конкретно `pp. 247–253`); (4) заменить второй `<strong>Третья ошибка</strong>` на `<strong>Четвёртая ошибка</strong>` (`L218`); (5) заполнить пустой `<ul class="reading-list__items">` в группе `Римлянам 7–8` (`L366–368`) упомянутыми в статье трудами Moo, Schreiner, N. T. Wright, Lloyd-Jones и Street (*TMSJ* 30/2); (6) перенумеровать 40 сносок последовательно (`1..40`), починить усечённую Wayback-ссылку Кларксона (`L74`), убрать неиспользуемый `Spurgeon Sermon 1911` (`L317`) или процитировать его, исправить год Кейля на Иеремию (`1872`/`1873–1874` вместо `1866` в `L95, L314`) и обновить дату `Март 2025` у связанной карточки `kod-da-vinchi` (`L495`). Технические строки (`SYS-FOOTNOTE-MARKER-INTERACTIVITY`, `GBS-QUIZ-LITERAL-MARKUP`, `GBS-TEXT-CONTRAST-RESIDUAL-BATCH`, отсутствие `type="button"` на `.faq-accordion__q`, print) уже отслеживаются в `MASTER_BUG_MATRIX.md` и не дублируются.

## 2026-12-28 — Spatial-Lab Wave 1 & Editorial Wave 2 (`475e575d`, АСТРОЛЯБИЯ-SVG)

- **Wave 1 (`prototype/spatial-atlas-lab/`):** по `main@475e575d` + `PR #2536@462af36f` реализованы и проверены решения для `MAX SOLO` (`MAX_SOLO_ENGINEERING_SOLUTIONS_2026-12-28.md`, `render-core/{profileSvg.ts,cartoCamera.ts,cartoPflp.ts}`, `evidence/max-solo-defects-repro-475e575d.json`, `evidence/pflp-hybrid-benchmark.json`, `render-core.test.mjs` `ALL PASS`). Подтверждено: `SA+Leader Hybrid` размещает `144/144` точек на `11` маршрутах (`0` пересечений, `33` выноски, `-62.6%` длины выносок) и `8/8` на `D-12`; `PR #2536` устранил `artwork.onchange`, но оставил несвязанный `map` в `afterprint` (`L5603`) и не закрыл `margin: 0` на `.genealogy-split-footer`.
- **Wave 2 (`verification/2026-12-28-editorial-deep-scholarly-theological-audit/`):** содержательный научно-богословский аудит живых `Body.astro`/`.mdx` выявил: (1) `HermenevtikaBody.astro` — 7 сносок (`fn[72, 75, 76, 78, 82, 105, 106]`) поглотили последующий основной текст статьи в `<span class="tooltip">`, 13 сносок содержат лишь голую фамилию без раскрытия, нарушен заявленный перевод еп. Кассиана на Лк. 24:27 и сохраняются невычитанные кальки; (2) `50` файлов в `src/` содержат утечки внутренних промптов (`Level A`, `поисковым прогоном...`, `без сверки локатора`, `TGC не рассматривается...`) — дополняет `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`; (3) `OsvobozhdennoeBody.astro` — доктринальная оговорка `[01]` «Борьба здесь — вечная, но не бесконечная» и искажённый порядок 4 состояний воли у Августина; (4) `21/24` глав серии «Сердце» повторяют один подзаголовок «Твёрдо, но не дубинкой» при плотности антитез `4.14–5.60/1k`; (5) `otreklis-ot-hrista-istoriya-cerkvi.mdx` — калька `«историю профессии»` вместо «исповедания» и 48–54% абзацев ≤20 слов в `.mdx` серии «Отступничество»; (6) `AntisovetovBody.astro` — 3-кратная механическая вставка ссылки на «Двустороннее зеркало». Позитивный внутренний эталон: `BaptistyRossiiDvaSezda1884Body.astro`.
- **Wave 3 (`verification/2026-12-28-editorial-wave3-remaining-corpus/` + `audit_all_maps_w13_readiness.mjs`):** (1) на всех `11` картах `karty/*/route.json` (`144/144` точек, включая `0.0px` совмещённые маркеры `early-church`/`yeshua`) `SA+Leader Hybrid` даёт `0` пересечений и `0` `unresolved`, тогда как `karty/_engine/map-engine.js` (`L1873–1882`) тоже отменяет `flyTo` при `ResizeObserver` и держит 2-позиционный `mirror`, а 8 holding-карт не имеют `mobile_viewport_init`/`coord_system`; (2) `nebo-sarsekim-jeremiah-39.mdx`, `enoh-prorochestvoval-iuda-14-15-4q204.mdx`, «Нагорная проповедь» (7 модулей, кроме «керейя» в `Chast4SectionI`) и «Баптисты России» (11 модулей, кроме 2 рабочих оговорок в подвале 8–9 глав) подтверждены как эталонный уровень; (3) в `kogda-chelovek-uhodit-ot-very.mdx:391` и `petr-i-iuda-padenie-ili-otstuplenie.mdx:344` выявлена утечка с английским термином `«TGC не используется как самостоятельный doctrinal authority»`; (4) в `blagovestie-mertvym...` (`81.8%` абзацев ≤20 слов, оставлен `Hades`), `angely-pod-mrakom` (`74.1%`) и `teen-double-life` (`68.1%–79.9%`) зафиксирована телеграфно-клиповая фрагментация; (5) в `steven-lawson-samoobman-i-publichnyy-golos.mdx` (`16 928` слов в теле, `31` `<h2>`) отмечены 7-кратные повторы `факт / чтение / предел вывода` и утечка имён черновиков `74_ARTICLE_RU_REFINED_V6_2026-09-30.md`.
- **Wave 4 (`verification/2026-12-28-editorial-wave4-final-corpus-sweep/` + `spatial-atlas-lab/patches/`):** (1) геометрически подтверждено, что `atlas-w13` (`w13-engine.js:4406`) использует равнопромежуточную проекцию `27.000°E..50.000°E, 41.200°N, cos(33°N)` с погрешностью `<0.002°` (`1.131276 km/unit`), но на `L5366` оставляет `kmPerUnit: null, scaleStatus: 'uncalibrated'`; подготовлены 3 эталонных патча в `spatial-atlas-lab/patches/` (`map-engine.js` `ResizeObserver`, `PR #2536` `afterprint` + калибровка, `SplitView.css` `margin: 0` + `@media (max-height: 500px)`); (2) завершён полный редакционный охват (`65` `.mdx` + `49` `Body.astro`): `otstuplenie-ot-very-iuda-evreyam-6.mdx` (`7.3%` коротких абзацев) выявляет внутреннее противоречие в серии (5 прямых ссылок на `thegospelcoalition.org` при промпт-утечке «TGC не используется» в 3 соседних статьях); в `pastor-series` отмечен стилевой разрыв (`10.3%` у `sem-tipov` vs `66.4%` у `nesovershennyy-chelovek`), в `podrostok-za-kadrom` — контраст 1–2 частей (`6.3% / 12.6%`) и 3-й части (`68.4%`), а в диптихе `1 Еноха` — 53–59% коротких абзацев при сильной научной базе.
- **Wave 5 (`verification/2026-12-29-wave5-pr2614-pr2622-deep-audit/`):** глубокий аудит свежих PR MAX (`#2614`, `#2622`, `#2615`): (1) в `PR #2614` подтверждено исправление линии Нахора (`bethuel -> nahor_haran`, `155` персон) и точность 3D `atlasProjection.ts` (`maxInverseError = 1.705e-13 px`), но выявлены баги: `relativeStop()` отфильтровывает `legal-parent` (ломает стрелки для `jesus`/`joseph_nt` на `matthew-1`/`luke-3` и 2/10 якорей на `L0`), `milcah--gen-11-29` отсутствует в `publishable` (из-за чего путь `nahor_haran -> lot` даёт `0` шагов), `DetailPanel.tsx` показывает только `refs[0]` (теряя ссылки у 17/41 шагов на пути `abram -> jesus`), `moveCamera` clamping остаётся в 2D, а `atlas-w13` в `#2614` сохранил `kmPerUnit: null` (`L4240`) и несвязанный `map.refreshLabels()` (`L5603`); (2) в `PR #2622` доказаны точные первопричины CI-провалов: в `note-registry.mjs:326–330` два `fn-trans fn-marker--dove` в `HermenevtikaBody.astro` получают одинаковый `aria-label="Пояснение переводчика"` (`115/116` для `a4-paper`, прямой конфликт с `auditEditorNotes`), а в `ReaderRail.astro:85` global `.hrail-home { display: none }` не переопределён в `reader_argon_first.css`, давая `6` контролов вместо `7` в `sharedFrame()` (плюс `#fffdf7` vs `rgb(255, 255, 255)`).
- **Wave 6 (`verification/2026-12-29-wave6-pr2623-atlas-reliability-and-patch-verification/` + `spatial-atlas-lab/patches/04..05`):** полный прогон нового `PR #2623` (`775d5a86`) и живая проверка переносимых патчей `04`/`05`: (1) все 11 автономных контрактов `#2623` прошли (`127/127` без дрейфа, `43` кучи, `11/11` инвентарь), но `atlas-gate.js` падает (`EXIT 1`, красный `G2`) на `6/11` карт (`yeshua`: 25/19, `melachim`: 7/3, `shoftim`: 4/1, `early-church`: 3/3, `maccabim`: 3/1, `shvatim`: 1/0), `4` пары без `labelAnchor`/`leader`/`labelOffset` (`shechem_kings×samaria`, `megiddo_kings×jezreel`, `timnah×sorek`, `nazareth×nain`) помечены как `INTENTIONAL`, `1:1` `atlas-label-audit.js` даёт `6.29px`/`2.05px` шрифт и `111` пересечений при `10px` на `1280×900`, `atlas-placement-browser-contract.mjs` монтирует `9/11` фикстурами в `/karty/ishod/` без включения статических гейтов в CI (`atlas-gate.js:175`), а `karty/avraam/route.json` расходится с геодезической `atlas-w13` (`L4406`) на `118.7–233.2` SVG-единиц; (2) проверены через `git apply --check`/`git apply` Патч `04` (`PR #2614`: `L0` `6/10 -> 10/10`, `joseph_nt -> jesus`, полные `refs` в `DetailPanel`, `cameraRef.current.zoom`) и Патч `05` (`PR #2622`: `115/116 -> 116/116` уникальных `aria-label` на сносках и обратных ссылках с сохранением `visibleOrdinal: null`) + добавлен `findRelativeStopIndex` в `render-core`.
- **Wave 7 (`verification/2026-12-29-wave7-post-max-solo-reaudit-and-tlp-screening/` + `patches/05..06`):** ре-аудит пост-MAX SOLO голов (`GB main@07709720`, `PR #2622@9377cbd9`, `PR #2614@48e3e8a4`, `PR #2615@c6d742dd`) и живой скрининг `TheLegendaryPoet` (`PR #734–#736`): (1) на `GB main@07709720` (после влития `PR #2623@af73d6b0`) `atlas-gate.js` по-прежнему падает на `6/11` карт (`G2`), а `af73d6b0` монтирует все `11` маршрутов фикстурами на `/karty/ishod/`; (2) в `PR #2622@9377cbd9` MAX SOLO закрыл дублирование `aria-label` на маркерах (`116/116`), но оставил `buildEndnotes()` с одинаковым `aria-label="Вернуться к пояснению"` (`115/116`) и `.hrail-home { display: none }`, без касания `wave-36` `F1–F5` — Патч `05` перебазирован на `9377cbd9` (`115/116 -> 116/116`); (3) в `PR #2614@48e3e8a4` Патч `04` по-прежнему чисто применяется (`relativeStop` / `refs[0]` / `visitStop` / `0` `milcah` не исправлены); (4) для `PR #2615@c6d742dd` подготовлен и проверен Патч `06` (`Updates.astro`: перенос `keepPagerFocus()` + `animating` watchdog из `main@441f5ebe`); (5) в `TheLegendaryPoet` зафиксированы 8 общих файлов между `#735` и `#736`, падение `#736` в `browser-qa` (`qa/reader-journeys.spec.mjs:1319` на `iphone-safari`) и `verify`, а также `?qa-bypass-first-page-gate=1` в `src/App.tsx:72` и проглатывание ошибки `loadData` в `routeModules.ts:207`.
- **Wave 8 (`verification/2026-12-29-wave8-matrix-consolidation-and-reverify/`):** прямая сверка `verified/{MASTER_BUG_MATRIX.md,CLOSURE_LEDGER.md,MATRIX_ID_ALIASES.json}` с точным `Product main@07709720` и повторный прогон зонда на `main@6bc57ac4` (после слияния `PR #2625` — правившего только `scripts/atlas-placement-browser-contract.mjs`): (1) `SYS-READER-MAX-PR2583-EXACT-HEAD-ACCEPTANCE` снят как `retired` (PR `#2583` смержен `2026-12-25`, его границы поглощены `GBS-READER-OWNER-VISUAL-BATCH` и 9 строками `GBS-READER-*`); (2) в `CURRENT DEFECTS` принята подтверждённая находка `GBS-ATLAS-LABEL-MARKER-COLLISIONS-AND-GATE-UNWIRED` (`6/11` карт FAIL `G2`, `43` коллизии, живой `atlas-gate.js` не запущен в CI — воспроизведено 1-в-1 и на `6bc57ac4`); (3) обновлены по коду `main` строки `GBS-JOURNAL-READER-SOURCE-LOCATORS-MISSING` (`paige-patterson` уже со ссылкой `#sources`, `#2371` закрыт; остаётся browser+live проверка), `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE` (`map-copy-integrity.js` очистил `Кенyon`/`Газa`/`Элияhу`, остаток — `28` `LEGACY_ROUTE_COPY_DEBT` в `karty/avraam/route.json` при закрытом `#2445` и non-`karty` JSON), `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` (`44` файла в `src/`) и `GBS-HERMENEUTIKA-TRANSLATION-AND-COPY-QUALITY` (`5` голых `Ibid.`, `7` голых фамилий); (4) `GB PR #2624@dfbed1db` и свежие головы `#2626@e9324f5b` (`Deterministic source index and dist witness` + `guard` FAIL), `#2613@8898b936` (`guard` FAIL), `#2616@6ad0a988` (`guard` FAIL), `#2617@e9d8d78b` (`0` fails) проверены без пересечения с матричными правками.





