# Optional Work Queue — gb-is-my-strength

This file is for **optional improvements, measurement-first work and reverify-before-promotion candidates**, not confirmed current bugs. `verified/MASTER_BUG_MATRIX.md` is the only active problem matrix.

Before starting any lane, inspect current Product `main`, open PRs/branches and the selected owner. Historical wording or a reserved branch name alone never authorizes Product mutation.

## Selected evidence-backed candidates

## 2026-09-30 series/editorial presentation candidates (not current defects)

- **Gill stable URLs versus visible part numbers:** `dzhon-gill-chast-3-nasledie` has a Part IV title, while `dzhon-gill-chast-4-ekzeget` has a Part III title. The source mismatch is real, but changing established permalinks without an owner decision could cause regressions. Verify canonical/redirect/navigation intent before any optional cleanup. **2026-10-22:** `GBS-GILL-PART-NUMBERING-SWAP` возвращён к этому optional пункту (`GILL-SLUG-NUMBERING-LEGACY`): текущий guard явно сохраняет legacy ids/slugs и порядок context, I, II, III (`part4`), IV (`part3`), справочник; exit 0. Перенумеровывать утверждённые заголовки по цифрам slug нельзя считать обязательным исправлением.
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
- Re-run the same size audit on settled current main before promotion. Treat this as quality/performance ratchet work unless a reader-visible latency/download regression is measured.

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

## 2026-12-01 — slot 04 (Veritas Tua), waves §AJ–§AM

Evidence for every line below: `incoming/slot-04-veritas-tua/2026-12-01/` (REPORT.md, `evidence/`, `verify-all.sh` — 16/16 PASS, 0 skipped), measured read-only on Product `b3b054c3126a1f15f3a4107764127584c44932c0`, corpus `759c5380ced6c54c`. Nothing here was fixed: every repair is a Product change and Product was read-only for this audit.

### A. Gates that cannot report — measured, not assumed

- **`tts-reader-polish.yml:87` — a step that cannot fail.** The step «Check syntax and architecture» pipes two contracts into `tee` with no `set -o pipefail` and no `shell: bash`. GitHub's default shell returns `tee`'s status, so both contracts can fail and the step stays green. Reproduced on a proven copy of the whole tree (`evidence/workflow-pipefail-swallow.txt`): a deliberately corrupted worker makes the ORT contract fail, the step exits **0**; the same lines with `pipefail` exit **1**. Its own contract source already carries the sentence «CI masked it through tee without pipefail». Narrow scope, stated exactly: that workflow runs on a `paths:` filter and is not in `ci:check` — the defect is that two contracts **cannot fail the build there**, not that Product ships broken. One-line fix; the next block in the same file already has `pipefail`.
- **`workflows:check` cannot see it.** The policy guard that reads `.github/workflows/` on every push contains **zero** occurrences of `pipefail`. Scope fact, not a bypass — but it is the reason the block could sit for months. If shell semantics are meant to be guarded at all, that guard is the place.
- **64 checks in `scripts/` are invoked by nothing** (§AJ), of which 1 is red on content (`teen-series-foundation-contract.mjs`, 22 FAIL, 82 days) and 35 can write to the tree (not executed). A census that runs them is a mutation, not an observation.
- **`check-public-content-baseline.js` manufactures its own reference** (§AD/§AK): `WRITE || !existsSync(BASELINE)` means a deleted baseline is recreated from the tree under test and reported green. Requires an absent or removed tracked file to fire; severity stated as such, not inflated.

### B. My own instruments, corrected (§AL, §AM)

- **A committed symlink is a file.** `images/articles/genesis6` is git mode `120000` pointing at a directory. The first fidelity manifest dropped it silently, so a copy missing that path certified as FAITHFUL and the published count was 3 929 against 3 930 tracked. `copy-fidelity.py` now records `path -> target` and prunes links from the walk; `verify-all.sh` check 13 asserts the link is counted and that removing or retargeting it reads as DIFFERS.
- Rule, fifteenth form: **a verdict the shell discards is not a verdict** — and when three of my own tools disagreed about what a file is, the two that agreed were the two that were wrong.

### C. Checked this wave and clean — recorded so it is not re-litigated

- ~~`ci:check` **is** what CI runs: all 52 leaf commands reach an auto-triggered workflow.~~ **CORRECTED in §AR-E — the second half was false.** The chain does run automatically (`deploy.yml` on push, `deploy-candidate-contract.yml` on pull_request, both via `validate:static-publication`), but `ci:check` itself is invoked by one workflow, `dist-dry-run.yml`, whose only trigger is `workflow_dispatch`. Two of the four `workflows:check` scripts — `github-actions-global-pin-contract-test.mjs` and `ci-browser-print-stability-contract-test.mjs` — are reachable only through that button. Both are real contracts (each proven to exit 1 on a real violation: unpinning `actions/checkout@v4`; removing the `domcontentloaded` reload anchor), and both subjects ship via workflows that do run on pull_request. The original line also claimed the four files `deploy.yml` omits are «exactly what `dist-dry-run.yml` runs», which cannot be true of a manual-only workflow.
- The release verifier (`release-candidate-lib.mjs`) hashes **contents**, not sizes — it does not share the shape-blindness fixed in B.
- 570 workflows are registered with GitHub against 86 in the tree; every extra name is a branch-scoped file deleted since. Registry residue, not executable code.
- `notify-on-failure.yml` watches 13 workflow names; all 13 exist.

### D. Live product findings, not gate findings (§AT)

- **The publication baseline cannot see 58% of the site.** `check-public-content-baseline.js` builds its corpus by walking for `*.html`; an Astro page has no file in the tree. 60 of the 104 URLs in `sitemap.xml` are therefore outside the guard's reach. It also counts `scripts/genealogy-build/*-template.html` — build templates — as public pages, so a future `--write` will publish them into the baseline.
- **Two live Gill parts carry a URL number that contradicts their own heading.** `/articles/dzhon-gill-chast-4-ekzeget/` is «Часть III», `/articles/dzhon-gill-chast-3-nasledie/` is «Часть IV». Introduced by `7e76cb44b` (2026-07-09), which swapped the two and renumbered headings but not URLs. `scripts/gill-series-data-consistency-audit.js` encodes the swap in `expectedOrder` and prints ✅ ALL CHECKS PASSED; `check-public-content-baseline.js` routes the H1 change to «ℹ️ Non-blocking». Fix is an owner decision: either rewrite the slugs and redirect, or renumber the headings back.
- **My own retraction:** my first reading was «parts numbered out of order». A control refuted it — labels are monotonic; the defect is URL-vs-heading, a different claim.

- **Five of six Gill reading times are honest; one is 3× wrong, and the fix is unmerged.** `articles/dzhon-gill-chast-4-ekzeget/` declares **71 minutes** for **4 186 words** (≈23 min at 180 wpm) and shows «71 мин» twice to the reader. `gill-reading-time-canonical-audit.js` never counts words — it cross-checks frontmatter, `series.json`, `links-graph`, `search-manifest` and the six pages against each other, so it prints ✅ with exit 0. Commit **`20f1d8b73`** (2026-11-13, «align the Gill series with the body actually on the page») sets 71 → 23 and fixes the audit's stale expectation too; it lives on `arena/4786e4e2-gb-is-my-strength`, is **not** an ancestor of main, and `main` moved 105 commits in the five days around it. The branch still exists on origin. Merging it (or reading `timeRequired` off the rendered body) closes this.

### E. Stranded code and a stranded policy (§AV)

- **48 of 69 unmerged branches touch product code; one of them is the reading-time policy.** 72 remote branches, 69 not merged into `origin/main`, 48 carrying changes to `src/ scripts/ data/ js/ css/`. The largest (`4786e4e2`, 201 files, 97 commits ahead) contains five reading-time scripts that exist **nowhere in main** (`git cat-file -e` → no for all five), including a documented «решение владельца, ноябрь 2026» policy: 180 words/min, round up, minimum 1, with an explicit definition of reader text and a stated reason to measure `dist` rather than sources. A count of branches is normal; a finished owner policy that main cannot see is not.
- **Measured with the branch's own functions, 5 of 9 series parts are outside 20%.** `ekzeget 71/26` (173%), `rimlyanam 45/18` (150%), `krajne 41/56` (27%), `spravochnik 15/12` (25%), `20-antisovetov 67/84` (20%); inside: `uchenyi 39/47`, `nasledie 54/64`, `kontekst 28/25`, `chelovek 32/36`. Control holds (both kinds present), so the criterion discriminates.
- **§AU under-reported: one finding was a floor, not a total.** §AU used a naive whole-document 180-wpm count and named one part. The stricter policy (reader-visible `<main>` only) adds a second 2.5× case (`rimlyanam`) and three moderate ones. The better instrument is the unmerged one.
- **All three gates stay green on that tree** — `gill:reading-time:audit`, `readable-audit`, `article:qa` (0 errors). None of them measures reading time arithmetically.
- Not claimed: why branches were left unmerged, whether `4786e4e2` still applies cleanly, whether 180 wpm is the current owner policy. All three need write access to Product.

### F. The page the reader gets is not the file the audit measured (§AW)

- **52 of 85 tracked HTML files are never delivered.** `migration/page-ownership.json` marks them `owner: astro, status: production-dist`; `copy-legacy-to-dist.js` skips exactly those routes. All five pages §AU and §AV measured are in that set — the words were counted in a build artefact that is never copied into `dist`. The finding survived (§AW4), the measurement was of the wrong object for two waves.
- **The delivered number is `window.SITE_CONFIG.page.readingTime`, not the MDX frontmatter the gate treats as canonical.** The route profiles say so explicitly: `hasMDX: false`, `mdxStatus: reference-only`, `legacyStatus: reference-only`. The gate's own canonical is a file the route has demoted to a reference.
- **`readingTime` and `wordCount` sit in one object literal, ten lines apart, and nothing compares them.** Nine page heads declare both; eight agree with themselves, one contradicts itself by 3.09× (`GillPart4PageHead.astro`, 71 vs 4060/180 = 23). Fourteen scripts mention `wordCount`; none divides it by the tree's own 180 wpm constant. The check is one line and the operands are already adjacent.
- **Three of §AV's five findings were artefacts** of measuring the non-delivered file: `krajne` (41/56 → 41/46), `20-antisovetov` (67/84 → 67/75) and `spravochnik`'s 15-vs-12 are within 20 % on the delivered page. What survives is sharper: `ekzeget` 3.09×, `rimlyanam` 2.05× with no `wordCount` at all, and `spravochnik` **declaring 8 and 15 on the same rendered page**. Correction published rather than quietly dropped.
- **`article-native-contract-audit.js` counts words, is not in `package.json` or `deploy.yml`, and is not arithmetical** — it compares to an immutable baseline floor, which is propagation again.
- Fix, if the owner wants one: one line comparing `page.readingTime` to `Math.ceil(page.wordCount / 180)` in the page-head contract, and a decision on which file is canonical for these routes.

### G. A published word count that nothing checks (§AX)

- **Five Nagornaya pages publish `"wordCount"` inside their JSON-LD article object; one is 55 % too high.** `NagornayaChast4PageHead.astro` claims **8094** words against **5223** actually assembled (1.55×). The other four land at 0.97–1.01, so the criterion is discriminating, not noisy. This is the surface a search engine reads as fact.
- **The number is not reachable from any part of the page.** Body 5223, `MainShell` 5275, sum 10498 — 8094 is none of these.
- **Provenance:** carried verbatim out of the legacy document by `975e6be43` (2026-06-23, «100% native — all 9 routes visual diff 0.000%»). A migration certified by pixel parity verified no arithmetic.
- **The visible number on the same page is right:** `readingTime: 25` against 5223/180 ≈ 30 min (0.83×, low not high). One of the two published numbers is wrong, and it is the invisible one — which is why nobody looking at the page would find it.
- **No gate reads JSON-LD `wordCount`:** `dist-jsonld-audit.js` and `schema-rich-results-audit.js` do not mention the field. It is the only number on the page with no witness.
- **Second finding, same wave:** every Nagornaya part orphans **exactly seven** section components (35 files total) while its `MainShell` inlines the prose. Six of the seven names are the same across parts; `chast-4` differs by one (`SectionXIII` vs `SectionX`). Names like `SectionIII`–`SectionX` are exactly the files a maintainer would edit believing they are the page.
- **Correction inside the wave:** my first formulation was «the same seven in all five parts». My own control refuted it; the claim above is the corrected one.
- Fix: compare the JSON-LD `wordCount` to the assembled prose in `dist-jsonld-audit.js`, and delete or wire the 35 orphaned section components.

### H. Approvals that cannot be applied (§AY)

- **48 owner-approved editorial date decisions exist; the registry holds the state before all of them.** Nine ledgers in `data/editorial-metadata-review-decisions/` contain 48 route decisions, every one ending in `reviewStatus: approved`, with `from`/`to` snapshots and provenance naming an owner approval dated 2026-09-08. The registry: **1 approved, 42 `inconsistent-needs-review`**.
- **They are not merely unapplied — they are unappliable.** `writeRegistry()` reverses decisions before writing, so disk deliberately holds the pre-decision state. Of the 48, **42 apply cleanly, 0 are stale, and 6 name routes the registry does not contain**. The contract is hard (`if (!record) throw ... has no registry record`), so the first orphan aborts the run before any valid decision is reached. Actual invocation throws on `/articles/diotrefy-nashego-vremeni/`.
- **The check that runs says fine.** `editorial-metadata-registry.js --check`: «78 eligible · 78 records · ✅ structurally and semantically complete», exit 0. It asks completeness, not history.
- **The check that would report the split cannot run read-only.** `editorial-metadata-freeze-audit.js` needs a production-like `dist/`; without one it prints `❌ dist/ missing` and **exits 0**.
- **Consequence for readers and crawlers:** the `dateModified` served is the one from 2026-06-12. Eight routes across three unrelated series share the identical string `2026-07-09T02:34:58+03:00` — the timestamp of chore commit `23a52b36b`, despite the registry's own policy field `technicalCommitsMayChangeEditorialDates: false`.
- **Checked and clean in the same sweep** (so it is not re-litigated): 28/28 JSON-LD image dimensions match their files; 60 breadcrumb lists with 172 positions all in order; 0 date inversions; 32 routes with no `datePublished`/MDX disagreement.
- Fix: reconcile the six orphaned routes into the registry (or drop their ledgers), then re-run the applier at registry-write time and let `--check` compare decision membership, not only shape.

### I. The served dates are bot clock (§AZ)

- **14 of 48 pages publish a `dateModified` that is, to the second, the committer timestamp of a service commit.** Test: express each published value in UTC and ask git for a commit stamped at exactly that instant. A curated date does not land there; a value lifted from `git log` does by construction. 34 pages carry dates matching no commit, so the criterion separates provenance rather than asserting it.
- **Nine pages across three unrelated series** (Gill, hard-texts, pastor-series) share `2026-07-09T02:34:58+03:00`, whose origin is `27ab9a544`, author `github-actions[bot]`, «chore: auto-update meta, cache-bust [skip ci]».
- **The loop is visible in the diff:** the same commit changes `article:modified_time` from `00:50:48` to `02:34:58`, and is itself stamped `02:34:58`. Each automation run writes the previous run's clock into the article's date, so the value depends on when the bot fired, not on when anything was edited.
- **Five more** pages carry `2026-06-22T16:21:02+03:00` → `1af174a18 fix(audit): close current recheck bugs and harden guards` — same shape, maintenance commit instead of editorial.
- **It violates the registry's own stated policy** `technicalCommitsMayChangeEditorialDates: false`, in the same file §AY read. §AY showed the approved dates are inert; §AZ shows what fills the vacuum — not an older editorial date, but a build clock.
- **Correction to §AY published in place:** §AY named `23a52b36b` and said eight pages. The commit is `27ab9a544` and the count is nine; `23a52b36b` is the *next* bot run, and I had matched the subject instead of the instant.
- Not claimed: that the other 34 dates are correct. «No commit at that instant» only rules out lift-from-committer-time; matching the publication event needs the owner's record, which is what the inert ledgers were meant to provide.

### J. The six reading-time waves are one mechanism (§BA)

Read in order, §AU–§AZ describe a single system rather than six findings. Gate 33 (`reading-time-chain.py`) asserts the chain link by link against the tree and names the arrow when one is falsified — because the summary of this defect, written as prose, would have been the seventh instance of it.

- **The mechanism, named once:** a value is copied, propagated, frozen or published, and the only check attached to it compares it to **another copy of itself**. Five copies of a reading time (§AU); five clock sources against one another (§AY); a date field written by the process whose clock it records (§AZ). Nothing asks the independent question — *is this number true of the thing it describes?*
- **Why the defects cluster:** the repository is thorough about consistency and silent about correspondence. A consistent copy of a wrong number passes every gate it has.
- **Six decisions the audit cannot make, listed in REPORT §BA5:** merge the 180-wpm policy; which file is canonical; how `readingTime`/`wordCount` are kept in agreement; the 35 orphaned section components; the six orphaned decision routes; stopping the bot writing editorial dates.
- **Corrections kept where they were made:** §AW retracted three of §AV's five counts; §AZ corrected §AY's commit and count. A summary that absorbed them silently would be worse than no summary.

### K. Stale asset revisions, frozen by a correct guard (§BB)

- **22 of 34 asset references in tracked pages name a revision the file no longer has.** Compared against `md5(bytes)[:8]`: 22 stale, 12 current, 0 assets missing from the tree. `css/site.css` is referenced as `?v=e3f745d1` while the file's digest is `a0716ec7`.
- **Three sources of a revision; two agree.** `src/lib/asset-version.js` matches the bytes in **43 of 43** entries; `sw.js`'s `PRECACHE_ASSETS` agrees with it (guard G61 in `audit-pro.js` compares exactly those two). The shipped pages are the third, and where they overlap, **11 of 23 disagree**. The declaration is right; the pages are stale.
- **Nothing fixes them, and the guard is correct.** `cache-bust.js` refuses to rewrite files whose authority is `reference-only` — exactly the astro-owned routes §AW showed are never delivered. Per file: 1 fully current, 0 fully stale, 20 mixed, with **18 stale of 19 references** on each article. The one unprotected file, `404.html`, is fully current — which shows the rewrite works and protection is what freezes the set.
- **The run reports success:** `↪ preserved protected HTML artifacts: 53` … `✅ Asset revisions are synchronized`, exit 0. True of the set it rewrote, false of the set it protected, and the summary does not distinguish them.
- **Not a live-cache defect.** These pages are not delivered, so no returning visitor gets a stale asset from them. They matter as *evidence* — what an auditor or migration script reads as current, and what the next faithful port copies forward.
- Fix: make `cache-bust.js` report the protected set's drift separately (two counts, not one ✅), or have the porting step recompute revisions when it materialises a page from a head component.

### L. One reading time, five carriers, no canon (§BC)

- **`/articles/dzhon-gill-spravochnik/` declares 8 minutes; four other carriers say 15.** The delivered `PageHead` says 8; the series rail card, `data/series.json`, `data/search-manifest.json` (what search actually shows) and the MDX frontmatter all say 15. Four-to-one, and the majority is the stale hand estimate.
- **The page's own arithmetic backs the page.** `wordCount: 1597` sits in the same object literal: 1597/180 = 8.9 → 9 min. That is one minute from 8 and six from 15.
- **Genesis is not a typo.** `6a2430d54` (2026-06-23, strict-native closeout) *added* `readingTime: 8, wordCount: 1597` — a freshly computed value, correctly computed. Nothing propagated it. `data/series.json` has said 15 since at least 2026-07-24; the disagreement is five months old.
- **Nothing catches it.** `check-data-consistency.js` verifies that fields exist and are non-empty, not that they agree across carriers. There is no declared canonical carrier for `readingTime`, so every subsystem treats its own as canonical — and search shows a number the article contradicts.
- **Everything else in the index is clean (this was measured, not assumed).** 105 items; `readTime`/`section`/`image`/`modifiedTime` on 105/105; sitemap 104 `<loc>` with 0 only-in-sitemap and 1 only-in-index (an in-page anchor, `/biografii/#dzhon-gill-series`); **0 of 105 images missing** once `public/` is counted; 0 `modifiedTime` in the future; `check-data-consistency.js` exit 0.
- **One premise was falsified before publication:** a root-relative image scan reported 18 missing. The images are under `public/images/`, and `static-public-asset.js` checks both roots. Recorded so the false claim is not re-derived.
- Fix (a product decision, not taken here): name a canonical carrier for `readingTime` and derive the others — or make `check-data-consistency.js` compare the carriers instead of merely checking they are populated.

### M. llms.txt lists 56 of 104 pages, and three whole series are among the missing (§BD)

- **The file the site publishes for machines omits half of it.** `llms.txt`: 56 URLs. `sitemap.xml`: 104 `<loc>`. Nothing in llms.txt is absent from the sitemap, so the file does not invent — it only omits. **49 pages** missing: 37 articles, 8 hard-texts, 3 journal digests, `/updates/`.
- **Three entire series are never named.** Of 54 parts across 8 series in `data/series.json`, 31 are listed. `genesis-6` 0/6, `teen-double-life` 0/7, `apostasy-series` 0/5 — 18 pages, all of them present in `sitemap.xml`. Plus `dzhon-gill` 1 missing and `hard-texts` 4.
- **The John Gill line counts itself wrong.** «5 текстов (…Часть III — Наследие…)» — five carriers say six parts (series.json, sitemap, each page's own h1, the search manifest), and the enumeration omits the existing `/articles/dzhon-gill-chast-4-ekzeget/` while labelling `chast-3-nasledie` as «Часть III» when its own h1 says «Часть IV».
- **Swapped part numbers in the slugs (fact, not defect).** `dzhon-gill-chast-4-ekzeget` calls itself «Часть III»; `dzhon-gill-chast-3-nasledie` calls itself «Часть IV». `series.json` keeps the swapped slugs with the correct titles, so every rendered page is right and only code that derives a URL from a part number can be wrong. Renaming would break external links — owner's call.
- **The apostasy series was added as a count, not as pages.** `d19c4c781` (2026-10-29) added one line: «серия из 5 частей…». Zero of the five part URLs appear, though the pages existed since 2026-10-03 — and the teen series since 2026-09-09, genesis-6 since 2026-07-24.
- **The file dates itself older than its own last edit.** Header says `Updated: 2026-10-24`; the last commit is 2026-10-29.
- **One article has three different last-modified dates.** `/articles/20-antisovetov-pastoru/`: `sitemap.xml` 2026-05-21T20:09:05Z · `sitemap-pastor-series.xml` 2026-08-02T00:00:00+03:00 · the page's own JSON-LD 2026-07-09T02:34:58+03:00 — 72 days apart. (The other two shared URLs between the two sitemaps are the *same instant* in different timezones; that premise was retracted before publication.)
- **The existing guard checks only what is listed.** `audit-pro.js` G88 resolves each llms.txt URL and checks `noindex`, then prints «all N referenced URLs exist and are indexable» — true at N = 56 of 104, with the question «how many should there be» never asked. Thirty-first form.
- Fix (owner's decision): generate llms.txt from `sitemap.xml` + `series.json` instead of maintaining it by hand, and have G88 compare counts against the sitemap rather than validating only the listed subset.

### N. RSS publishes dates from the search index, and 16 of 26 pages disagree (§BE)

- **feed.xml is well-formed and its dates come from somewhere else.** 82 items, all with `pubDate`, sorted newest-first (2026-11-23 → 2016-08-31), none in the future, all 82 links in `sitemap.xml`. And every `pubDate` is a copy: `rss-feed-normalizer.js:78` reads `item.publishedTime` from `data/search-manifest.json`. The page publishes its own date separately in JSON-LD `datePublished`.
- **26 measurable pages: 10 identical, 16 different.** In groups, not randomly: `−5.0d × 9` (Baptisty Rossii — feed says 17 June, the page says 12 June), `−4.0d × 1` (its `spravochnik`), `+5.0d × 3` (Gill I–III — 25 May vs 30 May), `+0.8d × 2`, `+0.5d × 1`.
- **Not a timezone.** A first pass compared dates only and looked like a one-day UTC/+03:00 offset. Compared as instants in UTC: 10 of 26 are identical and the deltas are exactly 0.5, 0.8, 4 and 5 days. A timezone shifts at most 0.125 days; the smallest divergence here is 0.50. The «timezones» claim was retracted before publication.
- **The check is green and cannot be otherwise.** `node scripts/rss-feed-normalizer.js --check` → exit 0, «✅ feed.xml exactly matches route policy and search manifest». True: it differs from the manifest on 0 of 82 items, because the `pubDate` was read from the manifest. The check compares the output to its own input and never opens the page.
- **No registry catches it — measured, not assumed.** A first pass said all 16 were outside the policy; that was my URL-key bug (`//articles/…`). Fixed: **16 of 16** are in `data/route-search-policy.json` (113 routes, «explicit search and index policy for every production route») and **16 of 16** in the search manifest. The divergence lives inside what both registries call normal.
- **`spravochnik` is the same file twice.** §BC found it disagreeing on `readTime` (8 vs 15); here it disagrees on the publication date (2026-06-12 vs 2026-06-18).
- **Thirty-second form:** a guard that compares its output to its own input cannot fail, and its green means «the copying happened», not «the values are right».
- Fix (owner's decision): decide which date is the publication date — the page's or the index's — and derive the other; then have `--check` read the pages, not just the manifest.

### O. 19 pages promise a breadcrumb trail they never show (§BF)

- **The markup layer is otherwise clean — measured first.** 55 tracked pages, 64 `ld+json` blocks, 223 `@graph` nodes, 0 invalid JSON; 0 page-scoped nodes pointing at another route; 0 of 42 breadcrumb trails with bad positions or a last crumb that is not the page; 0 of 20 `speakable` selectors pointing at a class the page lacks.
- **19 of 42 pages with a `BreadcrumbList` render no visible breadcrumb.** `/articles/`, `/biografii/`, `/hard-texts/`, `/karty/` and its two maps, `/konfessii/` and `/konfessii/russkij-baptizm/`, `/map/`, `/nagornaya/` and its five parts plus `istochniki`, `nakhodki`, `seriya`, and `/pastor-series/`. Google's breadcrumb feature requires the trail to be on the page; markup without a visible path describes a hierarchy that does not exist.
- **The rule written for exactly this tests a string.** `audit-pro.js:3385` explains that Google uses BreadcrumbList for SERP rendering; the code (3388–3405) picks files with two path regexes and checks `/"BreadcrumbList"/.test(html)`. It cannot see that the breadcrumb is invisible, and it sees only **15 of the 42** pages carrying breadcrumbs — the other 27 (maps, konfessii, about, map, rodosloviye, nagornaya parts) are outside both patterns.
- **Form 33:** a gate that tests for the presence of a *name* instead of the presence of the *thing*. Same spring as §BD (validates what is listed) and §BE (compares output to input): the check picks what is easy, and «easy» coincides with what it never checks.
- **Measurement trap, recorded:** reading only the first `ld+json` block per page gives 32 pages with crumbs; reading every block gives 42. The gap is exactly the 10 pages that keep their breadcrumb in a second block.
- Fix (owner's decision): render a visible breadcrumb wherever a `BreadcrumbList` is emitted, or stop emitting the markup; and widen G78 to every route carrying breadcrumbs instead of two regexes.

### P. Offline, the site tells the reader the page does not exist (§BG)

- **The mechanism works and leads somewhere wrong.** `sw.js:18` sets `OFFLINE_FALLBACK = '/404.html'`, precaches it, and serves it (line 289) when the network fails and nothing is cached for the route. The file exists and is shipped as-is. Nothing in the chain is broken.
- **What the reader is told:** «Страница не найдена. Возможно, ссылка устарела, материал был перемещён или адрес введён с ошибкой». Four claims, all false here — the page exists, the link is current, nothing moved, the address is right — and the true cause is never named: офлайн/offline/нет соединения appears **0 times**, `navigator.onLine` is never consulted. The three offered exits need the network; the Ctrl/⌘+K search hint reaches `js/search.js`, which lazy-loads Pagefind on demand.
- **Not an edge case.** `CONTENT_CACHE_LIMIT = 30` routes. The book series alone total **36 parts** (nagornaya 5 + baptists 10 + hard-texts 6 + genesis-6 6 + pastor 9) — one series exceeds the entire offline cache, so serial reading reaches the fallback by design.
- **The offline test never reads the page.** `sw-offline-browser-test.mjs` sets `context.setOffline(true)` and asserts `h1 === 'A07_OFFLINE_FALLBACK'` — the h1 of its own fixture, which replaces `/404.html`. `audit-pro.js` excludes `404.html` from eight rules as «always noindex».
- **Form 34:** a check that verifies the mechanism delivered a page and never asks what the page says. §BD validated what is listed, §BE compared output to input, §BF tested a name instead of the thing — same spring, four faces.
- Fix (owner's decision): give the service worker a dedicated offline page that says «вы офлайн, эта глава откроется при подключении», or branch the copy in `404.html` on `navigator.onLine`; and raise `CONTENT_CACHE_LIMIT` above the largest series, or cache whole series on entry.

### Q. Every map declares its own publication policy and nothing executes it (§BH)

- **`karty/*/route.json` carries a `publication` block** — `status`, `indexable`, `sitemap`, `llms`, `pagefind`, `hub` — a machine-readable claim about where the route belongs. It can be tested against the site, and it was.
- **Two of ten built routes contradict it:** `/karty/avraam/` and `/karty/ishod/` both say `llms: false` and both are listed in `llms.txt`.
- **One document contradicts itself.** `karty/ishod/route.json`: `{"status":"ready","indexable":true,"sitemap":true,"llms":false,"pagefind":true,"hub":"withheld"}`. `withheld` is the key `KartyHoldingPage.astro` throws on and hard-codes `noindex` for. ishod does not use that template — it renders a full, indexable map that is in the sitemap, `llms.txt` and the search manifest, with no `noindex`. «Withdrawn from the showcase» and «indexable, in sitemap, in pagefind» are asserted in the same object.
- **The other eight are flawless:** `early-church`, `maccabim`, `melachim`, `pavel`, `revelation`, `shoftim`, `shvatim`, `yeshua` — all four flags false, all genuinely absent everywhere, all carrying `noindex`. The system keeps its word 8 times out of 10; the defect is that the two exceptions are invisible because nothing reads the file.
- **Either answer is a decision the owner must make:** is `/karty/ishod/` ready (then fix `hub` and `status`) or not (then remove it from the sitemap, `llms.txt`, the search manifest and add `noindex`)? It cannot be both, and today it is both.
- **Form 35:** the first case in this slot where the defect is not a check that misses something, but a **direct claim about itself** that is false.
- Fix: make `check-data-consistency.js` compare each `publication` flag with the site (sitemap membership, `llms.txt`, search manifest, `noindex`), and derive the sitemap/`llms.txt`/manifest from the flags rather than maintaining all four by hand.

### R. The consistency gate has a rule that runs on zero of 104 pages (§BI)

- **The policy layer is entirely true — the only one so far.** `route-search-policy.json` declares `indexPolicy`, `sitemapPolicy`, `searchManifestPolicy`, `pagefindPolicy`, `rssPolicy` per route. Measured: 104 include → 104 manifest items, 104 include → 104 `<loc>`, 82 rss include → 82 feed items, 9 exclude → 9 absent. **Zero violations.**
- **And the rule that would check the layer runs on nobody.** `check-data-consistency.js` holds `search-title-h1-drift` (line 169) and `search-manifest-read-time-drift` (line 177), both gated (line 158) by `legacyIsAuthoritative(profile)`. Asking the repo's own classifier: **authoritative 0, not authoritative 104**. Both rules run on the empty set while the file prints `✅ Data consistency passed`.
- **The condition is defensible; its consequence is not.** Legacy HTML was the source of truth once; strict-native routes take titles from the built `PageHead`, so comparing to root HTML would compare a copy to a copy (§BE again). The defect is that when the condition stopped holding for everyone, the comparison never moved to the new source — it stayed, counted as part of the check, and stopped checking.
- **What it would have found:** of 42 pages with both a title and an `<h1>`, ten fail; five are a multi-column `<h1>` of spans (layout), five are genuine — `/articles/kod-da-vinchi/`, `/nagornaya/chast-2/`, `/nagornaya/chast-3/`, `/nagornaya/istochniki/`, `/nagornaya/nakhodki/`.
- **And they diverge three ways.** On all five, the manifest title is byte-equal to the page's `og:title`. One page, three names: `<h1>` («Как это записывалось»), `og:title`/manifest («Нагорная проповедь II: синоптическая проблема и богодухновенность»), `<title>`. Search and social show the second; the reader sees the first.
- **Form 36, the quietest of the six:** correct code whose subject moved away and which still sits at the old address — because «the condition is false for everyone» is indistinguishable from «everything is fine».
- Fix (owner's decision): decide which of the three names is canonical per page, then move the comparison to that source (built `PageHead` for native routes) instead of leaving it gated off; or delete the two rules so the gate stops implying it checks them.

### S. The only alt-text rule accepts the value it should be checking (§BJ)

- **The tree is complete on alt — measured first.** 55 tracked pages, 431 `<img>`, **0** without an `alt` attribute. That is rare and real.
- **The rule trusts what it should police.** G74 in `audit-pro.js` is the only alt-text rule; its comment promises «not empty», its code does `if (!alt) continue; // empty alt = decorative, that's OK`. That holds only when the image *is* decorative, and HTML cannot distinguish that from a forgotten alt — which is why WCAG 1.1.1 requires the author to say so with `aria-hidden="true"` or `role="presentation"`. The rule reads the value it was meant to check and prints «Image alt text: no "image of…" / filename / too-short patterns».
- **What is underneath:** `alt=""` on 51 tags; 29 are the 1×1 Yandex counter; of the 22 remaining, **0** carry a decorative marker. Two are empty-`src` placeholders filled at runtime, and all 40 photo records on `/karty/avraam/` carry real alt in `route.json` — so those are correct and counted apart.
- **Result: 20 content images with no alt and no marker, 10 of them on delivered pages** (`/articles/krajne-li-isporcheno-serdce/` 5, `/articles/rimlyanam-7-veruyushchiy-ili-neveruyushchiy/` 5), plus 10 on the internal `/audit/atlas-preview/`.
- **The text already exists two lines away.** Behind five of them the caption reads «I · Испорчено ли сердце верующего? Иеремия 17 · 41 мин». The description is printed on the page; it never went into the `alt`.
- **Form 37, the sharpest yet:** §BI ran a correct rule whose condition went false; §BJ runs the rule and it performs the wrong operation — it does not check an empty alt for decoration, it declares the empty alt to be the decoration.
- Fix: require `aria-hidden="true"` or `role="presentation"` whenever `alt=""`, and fill the 10 delivered cases from the caption that already exists beside them.

### T. The skip link lives in one layout, and 14 delivered pages do not use it (§BK)

- **The mechanism works — measured first.** `BaseLayout.astro:188` renders `<a class="astro-skip-link" href="#main-content">`; **38** tracked pages carry a skip link and **all 38** resolve to an id that exists. 47 of 55 pages have `<main>`.
- **The defect is architectural.** `/map/`, `/karty/*` and `/konfessii/*` hand-write their own `<html>` and never import `BaseLayout`, so **14 delivered pages have no skip link**: `/karty/` and its nine maps, `/konfessii/`, `/konfessii/russkij-baptizm/`, `/map/`.
- **Five are worse than «no link».** `/karty/`, `/karty/avraam/`, `/karty/ishod/`, `/konfessii/russkij-baptizm/` and `/map/` have neither a skip link **nor a `<main>`** — there is no landmark to skip to, and a screen reader reads them as an unstructured flow.
- **The only assertion covers one page.** `articles-editorial-contract.mjs` asserts exactly one skip link, computed over `/articles/` alone. `audit-pro.js` never mentions `skip-link`. The 38 working links are not the product of a check but of those pages happening to use the shared layout.
- **Form 38, the first wholly architectural one:** shared behaviour lives in a shared component, and pages that do not import it inherit nothing — not a cut-down version, nothing. Everything the shell gives for free (skip link, `<main>`, `tabindex`) is absent on the hand-built branch, and no gate asks «do all pages go through the shell?».
- **Where it hurts most:** `/map/` (interactive atlas) and `/karty/` (map catalogue) are the pages with the densest navigation, where Tab is pressed most.
- Fix: render the skip link and `<main>` in the shared page head used by the hand-built routes (or make those routes use the shell), and add a global rule that every delivered page has exactly one skip link resolving to an existing id.

### U. Every HTML check reads a file the reader never receives (§BL)

- **The delivery mechanism, measured before any claim.** `migration/page-ownership.json` declares 114 routes, **113 `owner: astro`**. `copy-legacy-to-dist.js` skips every astro-owned route (`shouldSkipLegacyFile`, line 151); `deploy.yml:444` publishes `path: dist`. **No hand-written root `index.html` (52 of them) reaches the site.** The only copied shadow is `/konfessii/russkij-baptizm/_app/` (`built-app` / `copy-as-built-asset` — a compiled app, not a page).
- **The product states the split itself, in gates it runs on every push.** `check-mdx-html-parity.js`: «root legacy HTML are **reference representations** … comparing two reference copies cannot prove production parity». `audit-pro.js` walks the ROOT, keeps `'dist'` in `skipDirs` (line 125), and calls its subject **«source-shadow contracts»**.
- **Consequence for my own §BJ — the ten «delivered» empty-alt images were not delivered.** Delivered layer (113 pages + 3 218 transitively imported `.astro` files): 309 `<img>`, **0 without alt**; 56 Yandex counters; 21 content images with `alt=""`. `/articles/krajne-li-isporcheno-serdce/` — **5 in the shadow, 0 in the source**; `/articles/rimlyanam-7-veruyushchiy-ili-neveruyushchiy/` — **5 shadow, 0 source**. `KrajneBody.astro` has 19 images, all 19 with alt. The other 10 sit on `/audit/atlas-preview/`, which is not a registered route.
- **Consequence for §BK — 5 «no `<main>`» becomes 0, but the skip link defect stands and one count was wrong.** All five now have `<main>` (`KartyMain` inside `<main>`, `<main class="map-document">`, `<main id="main-content" class="stage">`, `<main class="atlas-main">`); **0 of 113** delivered routes lack `<main>`. Skip link: **99 have, 14 do not** — and `/karty/avraam/` **does** have one (`AvraamMap.astro:14`, `<a class="map-skip-link" data-map-skip-link href="#stage">`), which §BK missed by looking only for `skip-link`. A fifteenth address appeared: `/app/`.
- **The defect, stated narrowly.** The instrument and its subject drifted apart and **neither is wrong** — the gates check a copy, the reader gets the original, and both are honest. Nothing compares them; `content:parity` refuses on purpose, and the reasoning lives in a comment rather than in scope.
- **A contradiction that does ship:** `ChtoBibliyaBody.astro:117–118` — two siblings in one «Читайте также» block, one with a full alt, one with `alt=""`; both carry link text, neither is decorative.
- **Form 39:** §BD checked a list instead of the thing · §BE compared output to input · §BF tested a name · §BG did not read what it served · §BH asserted a falsehood about itself · §BI kept a rule whose condition went false · §BJ read the policed value as proof · §BK showed the shell does not inherit · **§BL: two honest things stopped being the same thing, silently.**
- Fix (owner's decision): move the tree-wide HTML rules onto the delivered layer (`dist`, or source + transitive imports), so «0 without alt» and «0 without `<main>`» are statements about pages rather than copies; either retire the 52 shadows or add a check that keeps them from drifting; and unify the three skip-link class names (`skip-link`, `astro-skip-link`, `map-skip-link`) behind one rule that every delivered page is asserted against.
### V. The rules run on 52 of 113 routes, and the one universal rule reads the CSP (§BM)

- **Where a route drops out — one line.** `scripts/lib/audit-pro-source-corpus.js:91`: a registered route without a root shadow is pushed into `distOnly` and `continue`d, so it never enters `sourcePages`. All **140** per-page guard functions in `audit-pro.js` iterate `sourcePages`.
- **How many.** Of **113** astro routes, **52** still have a shadow (covered) and **61** have none: 44 `/articles/…`, 9 `/hard-texts/…`, `/journal/`, `/journal/dossiers/g3/`, `/journal/dossiers/g3/history/`, `/otstupniki/`, `/podrostok-za-kadrom/`, `/updates/`, `/izbrannoe/`, `/app/`. Not stubs — median visible text **806 words**, max **6 723**, zero pages under 100 words.
- **How the gap is presented.** `audit-pro.js:182` prints: «114 routes = 52 committed source shadows + 61 dist-only routes **delegated to mandatory production contracts**». Literally true; measured to whom.
- **To whom.** `dist-publication-audit.js` names **17 files** explicitly (11 article slugs + 6 surface rows). **96 of 113** routes are unnamed. Exactly **one** of its rules walks every HTML in dist — `checkCspCoverage` — and it checks the CSP meta tag and `form-action 'self'`. Nothing else.
- **What it means for defects.** `alt` is checked nowhere on the dist side (`grep` in `dist-publication-audit.js` / `dist-smoke-audit.js` → 0). On the 96 unnamed routes no rule checks alt at all: the shadow does not cover them and the dist contract does not name them. The layer §BJ found broken is unchecked across most of the site.
- **Why it is not §BL.** §BL: the rules read the wrong file. §BM: they read a **smaller** corpus, and the narrowing landed with a reassuring sentence. `distOnly` is not a second pass — it is a `continue`. The name promises handling, the `continue` cancels it, `R.note` reports it as delegation.
- **Form 40:** §BD list instead of thing · §BE output vs input · §BF name instead of thing · §BG did not read what it served · §BH falsehood about itself · §BI rule whose condition went false · §BJ policed value as proof · §BK shell does not inherit · §BL instrument and subject drifted apart · **§BM: narrowing of scope written as coverage.**
- Fix (owner's decision): make the tree-wide per-page rules iterate the delivered corpus (`dist`, or registry routes resolved to their Astro sources) instead of `sourcePages`; or, if `distOnly` routes are genuinely delegated, name the contract that covers each of the 96 and make it fail when a route has none — the note must not be the only place the gap is mentioned.
### W. Three series keep alt as data; two have a contract and the third has none (§BN)

- **Where `alt` lives.** Three series store it as data, not markup: `apostasySeriesMedia.ts` 6 records, `teenSeriesMedia.ts` 8, `genesis6SeriesData.ts` 6 — **20 total, 0 empty**. Their tags carry `alt={media.alt}` / `alt={item.coverAlt}` / `alt={cover.alt}` / `alt={entry.coverAlt}` / `alt={meta.alt}` — **7 distinct forms** on the delivered tree. The data is correct: 5 apostasy pages, 5 images, 5 different descriptions.
- **Two contracts read it and fail on drift.** `genesis6-research-provenance-contract.mjs` (`if (item.coverAlt !== asset.alt) fail(…)`) and `teen-series-release-contract.mjs` (`if (!expectedMediaAlt) fail(…)`), both wired to workflows.
- **The third has nothing.** `apostasy-series`: 5 published parts, 6 alt records, all 5 routes registered and delivered. Outside `src/`, **no file names its media module** — no script, no workflow (`apostasy` matches 0 workflow files). Verified by walking `scripts/`, `.github/workflows/` and `src/`.
- **And the source rule is blind for an independent reason.** G74 matches alt only when quoted — `/\balt\s*=\s*["']([^"']*)["']/i`. Proven: `alt={media.alt}` does **not** match; `alt="…"` does. Even with a complete corpus (§BM), the rule would not read these values — they are data references, not tag literals.
- **Form 41:** the mechanism exists and is applied selectively, and the selection is recorded nowhere. There is no rule «every series with data-alt has a contract»; there are three cases, two of which happened to match. To a reader that is indistinguishable from «checked everywhere», because the working half is real.
- **What this is not.** Not a claim that apostasy's alt is wrong — it is correct. The defect is coverage. Also not a claim that genesis-6/teen are fully covered: their contracts compare alt to a **manifest**, not to the image.
- Fix (owner's decision): either extend one shared contract across every series media module (the teen/genesis pattern generalised, so a new series cannot ship without one), or record in `data/series.json` which contract owns each series and fail when a series with `alt` records has no owner. Separately, widen G74 to read `alt={…}` against its module, or state in the rule that expression alt is out of its scope.
### X. G57 asks whether width/height are present, never whether they are true (§BO)

- **The rule.** `scripts/audit-pro.js:2741` `imageDimensionsCLSGuard`. Title: «explicit width AND height (CLS prevention)». Body: `if (hasW && hasH) continue;`. The file is never opened — no `naturalWidth`, no asset read. «Explicit» is satisfied by any two integers.
- **Measured** on the 52 delivered astro pages: **128** `<img>` carry both attributes and resolve to a local file. **51** state the real pixel size; **77** do not (60 %), across **16** routes. G57 reports **0 offenders either way**.
- **Worst:** `hermenevtika-preview.webp` declared `400×136` (2.94:1), file `400×400` (1:1) — aspect off **194 %**. `ieremia-cover.jpg` `400×136` vs `1360×768` (66 %).
- **The honest limit, measured.** All 77 sit in a box whose CSS owns the geometry (`.related-articles__img-wrap{height:136px}`, `.gbs2-hero`, `.article-img img{height:auto}`, `.h-featured-img-wrap img{height:100%;object-fit:cover}`). No visible shift today. Counted as three states: truthful 51 / unrenderable 77 / **naked 0**. `naked` is a measured zero — control D fails the gate the moment one appears.
- **Form 42:** the predicate answers a different question than the title claims. Not a weakened rule but a rule about another property wearing the name of the needed one. Siblings: §BI (condition gone false), §BJ (policed value as proof).
- **Independent second result:** all **205** `-NNNw.webp` files really are `NNN` px wide. The convention is exact; what is wrong is the hand-typed number in the tag.
- **What this is not.** The images render correctly; CSS saves them. There is no CLS problem. The defect is that the check cannot tell truth from fiction.
- Fix (owner's decision): make G57 read the target file's header and compare when the pair is declared — or, if CSS owns geometry everywhere by design, drop the attribute contract and stop implying a check that does not exist. Either way do not leave a rule named «CLS prevention» whose predicate is «two numbers are present».
### Y. Withdrawn: 15 «search-policy violations» are stale shadows (§BP)

- **What looked broken.** `data/route-search-policy.json` declares `pagefindPolicy: include` for **104** of 113 routes; the contract (`scripts/lib/search-index-policy-contract.js:80-82`) requires `data-pagefind-body`. On the committed shadows **15 of 44** measurable include-routes lack it, all 15 also in `sitemap.xml` — discoverable but unsearchable.
- **Why it is not a defect.** All 15 are `owner: astro`. Judged by the Astro source with transitive import traversal, **15 of 15 carry `data-pagefind-body`**. The shadow is older than its source — §BM's «shadow newer than source ≠ drift», reversed.
- **Second false premise, withdrawn.** I assumed the contract was orphaned. It is not: it runs from `.github/workflows/search-manifest-policy.yml` with `--strict` on `src/pages/**` and `src/content/**`. Run against a dist-like tree of the shadows it exits 1 with 75 problems, including the exact error line.
- **Form 43 — not about the product.** I reproduced §BM's form (narrowing as coverage) on my own material, taking a stale shadow for the delivered layer after establishing that distinction in §BL. Published as a **withdrawal**, not as a product defect.
- **What remains true.** The 15 shadows are stale — grepping the repo shows routes that look unsearchable while the shipped pages are searchable. That is the two-copies artefact from §BL/§BM, not a search-policy defect.
- **Gate 48 asserts both halves**, so the false version cannot return and the true one cannot be overstated: refresh the shadows → fail and re-measure; a real source violation → fail too.
- Fix (owner's decision): refresh or retire the 15 root shadows so one copy remains; until then every audit must state which layer it read.
### Z. The page publishes its publication date twice, and the copies disagree (§BQ)

- **Two writers, no reconciliation.** On the delivered layer the date is written by `…PageHead.astro` into JSON-LD `datePublished` and by `…Body.astro` into the visible byline `<time datetime=… data-editorial-slot="published">`. Neither component knows about the other.
- **Measured** on the astro sources with transitive import traversal: **16** routes carry both markers, **10** agree, **6** disagree.
- **The six.** `/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/` — JSON-LD `2016-09-01` vs byline `2026-04-13`, **ten years apart**. `/baptisty-rossii/{iniciativnaya-gruppa, podpolnaya-pechat, sovetskaya-noch, spravochnik, vsehib-1944}/` — off by 4–7 days.
- **Who is told what.** A crawler is told the article appeared in September 2016; the reader is told 13 April 2026. `datePublished` feeds the snippet; for a 2026 article that is a claim of ten-year age. The `.mdx` frontmatter of the same article says `publishedAt: 2016-09-01` too — a third copy that neither component reads.
- **Why nothing catches it.** The only editorial-date assertions check the projection of frontmatter onto four metadata surfaces **against a synthetic fixture**; they never read a real page's JSON-LD together with its real byline.
- **Form 44:** two copies of one fact maintained independently, with no place where they meet. The product can verify each surface alone and cannot verify that they agree.
- **What this is not.** Not a claim that either date is wrong — which one is the true publication date is the owner's call. Hermenevtika looks like an inherited `publishedAt` of 2016 against a 2026 body; baptisty look like batch-vs-material dates. The defect is that nobody reconciles.
- Fix (owner's decision): derive both surfaces from one field so a second copy cannot exist, or add the reconciliation as a gate. Until then, decide for hermenevtika whether the article is 2016 or 2026 — the two surfaces currently disagree by a decade in public.
### AA. Headline in four copies; og/twitter disagree on 17 pages, contract covers 1 (§BR)

- **Four copies.** Every delivered page carries the headline as `<title>`, `<h1>`, `og:title`, `twitter:title`. The last two are two literal strings side by side in one head component, read by link previews and X cards separately.
- **Measured** on the astro sources (literals only): **64** pages carry both og and twitter titles; **47** agree, **17** disagree — **7** by brand suffix alone, **10** in the text itself. Descriptions: **63** pairs, **22** disagree.
- **Text-level examples.** `/nagornaya/istochniki/`: og «Источники Нагорной проповеди», twitter «Источники серии | Нагорная проповедь». `/nagornaya/nakhodki/`: og «Находки…», twitter «Верифицированные находки серии…». `/articles/dzhon-gill-spravochnik/`: og with subtitle, twitter without.
- **The contract.** `scripts/article-headline-contract.js` compares `ogTitle` to `twitterTitle` against a `canonicalHeadline` — correctly. It runs from `indexnow.yml` on `paths: ['**']`, i.e. on everything. But `const ARTICLES = [...]` holds **one** entry (`20-antisovetov-pastoru`). The workflow looks total; the script is a single page.
- **Form 45** — §BN's form in another layer: a sound mechanism with a narrow scope recorded where nobody looks. §BN had the scope written nowhere; here it is in the script and invisible from the workflow.
- **What this is not.** Seven of the 17 are a legitimate pattern (short card title, full preview title). But a deliberate pattern must be a decision, not an accumulation — nothing distinguishes a planned shortening from an accident today. And the Gill «Часть III/IV» labels are consistent between h1, page and slug; the open question is the numbering order in `series.json`, which is narrower and not settled here.
- Fix (owner's decision): either make the two surfaces render from one field, or add a per-route allow-list so intentional short titles are declared and everything else must match — then widen `ARTICLES` beyond one entry.
### AB. The «updated» slot carries the publication date on five pages (§BS)

- **The markup.** The byline renders `data-editorial-slot="published"` and `data-editorial-slot="modified"` so dates can be projected. JSON-LD declares `datePublished` and `dateModified` separately. The slot named `modified` must carry the latter.
- **Measured** on 13 routes that render it: **5** carry `dateModified` and label it «Обновлено»; **5** carry `datePublished` and label it «Опубликовано»; 3 do not resolve (parser limit, counted separately).
- **The five are the whole `/nagornaya/` series.** JSON-LD says published `2026-05-01`, modified `2026-06-22`; the `modified` slot renders `2026-05-01` under the word «Опубликовано». The page's real `dateModified` appears nowhere on it.
- **The correct shape already exists** — five baptisty pages carry `dateModified` in that slot and label it «Обновлено». This is not «the product cannot», it is one series doing it differently.
- **Why nothing catches it.** The editorial metadata contract asserts a slot exists and is well-formed; it never asserts that `modified` differs from `published`, and never compares the visible word to the slot name.
- **Form 46** — §BQ on the other half of the pair. §BQ: two numbers disagree. §BS: a **name** and a **value** disagree — the slot is called «updated», the value is «published», and the word beside it was chosen from the value, so the reader sees a coherent picture the machine-readable one contradicts.
- **What this is not.** Neither date is wrong: 2026-05-01 is the publication date, 2026-06-22 the last edit. The defect is the layout across slots, with nothing requiring uniformity.
- Fix (owner's decision): render both slots from the two JSON-LD values and derive each visible word from the slot name, so a `modified` slot can only say «Обновлено»; nothing else needs deciding.
### AC. One URL, two breadcrumb names; 17 routes declare a trail they never show (§BT)

- **The claim made twice.** A breadcrumb states a page's place in the hierarchy — once to machines (`BreadcrumbList` in `*PageHead.astro`) and once to the reader (a visible trail in Body/Chrome). Both hand-written, nothing compares them.
- **One URL, two names.** The crumb standing for `/articles/` is «Публикации» in **23** `PageHead` files and «Статьи» in **3**. Same URL, no rule choosing.
- **Declared vs shown.** 97 routes declare, 82 render, 80 do both — **17 declare a trail they never show** (all of `/nagornaya/` chast-1…5, `/karty/`, `/karty/avraam/`, `/karty/ishod/`, `/journal/`, `/journal/dossiers/g3/`, `/journal/dossiers/g3/history/`, `/konfessii/`, `/konfessii/russkij-baptizm/`, `/map/`, `/articles/`, `/articles/steven-lawson-…/`, `/hard-texts/otstuplenie-ot-very-iuda-evreyam-6/`), and **2 show one they never declare** (`/hard-texts/genesis-6/`, `/updates/`).
- **Where both are static they disagree** — 11 comparable, 9 disagree: `/about/` declares «О проекте» and shows «Об авторе»; hermenevtika and kod-da-vinchi declare «Статьи» and show «Публикации»/«Разбор заблуждений»; `/nagornaya/seriya/` declares three levels and shows «← Главная».
- **Measurement trap, recorded.** The visible trail has no single identifying mark: 81 pages use `aria-label="Хлебные крошки"`, 1 (`/baptisty-rossii/`) uses `class="breadcrumb"` alone. A detector knowing one form reports the other as trailless — my first run said 18 instead of 17.
- **Form 47** — §BQ was a date in two copies, §BS a slot name against its value, §BT is declaration against what a person sees; in 17 cases the reader sees nothing while the machine describes a hierarchy the page never displays.
- **What this is not.** «Публикации»/«Статьи» is not an error by itself — the defect is no choice fixed in one place. Varying labels on the link to `/articles/` («Каталог», «Все статьи», «Статьи и ответы») are **not** a defect: those are invitations to one action, not the name of a hierarchy step.
- Fix (owner's decision): derive the `BreadcrumbList` and the visible trail from one array per page, so a step cannot be named twice; and either render the trail wherever a list is declared, or stop declaring it.
### AD. Four places state «when this page was updated»; they disagree on 24 of 48 routes (§BU)

- **Four copies.** `dateModified` in JSON-LD (48 routes, hand-written per `*PageHead.astro`), `<meta property="article:modified_time">` in the same head (39), the visible `data-editorial-slot="modified"` (10, §BS), and `data/search-manifest.json` → `modifiedTime` (105), which `scripts/sitemap-policy-normalizer.js` turns into `<lastmod>`.
- **Seams, each measured separately.** Two copies in the **same `<head>`**: 38/38 agree. **Page vs manifest: 24 of 48 disagree. Visible vs manifest: 0 of 10 agree.**
- **Direction.** 15 of the 24 have the manifest *older* than the page (median 31 days, worst 63). `generatedAt` is **2026-11-23T21:01:57Z** — the pages already carried their later dates then, so the manifest was generated and did not pick them up.
- **Why it matters.** `<lastmod>` is the only freshness statement to a crawler. `node scripts/sitemap-policy-normalizer.js --check` **exits 0**, so the sitemap is provably in step with the manifest while the manifest is not in step with the page — a clean seam beside a broken one hides the broken one.
- **Form 48** — a fact with no owner. §BQ: two copies of a date. §BS: a slot name against its value. §BT: declaration against what a person sees. §BU: **one date in four places, each behaving as the source**, which is why checking any single seam passes.
- **Measured and excluded.** sitemap↔manifest looked like 67 mismatches but is a **timezone artefact** (`2026-04-17T21:00Z` = `2026-04-18` MSK); normalised, 103 of 104 are identical instants. 48 pages use 7 distinct dates and 14 share `2026-07-12`, but those 14 are the one «сердце» series — legitimate.
- **What this is not.** Not a claim the page date is the true one — the manifest may be right and the pages batch-stamped (10 files share `2026-07-09`). The defect is the **absence of a single source**, not the choice.
- Fix (owner's decision): make `search-manifest.json` derive `modifiedTime` from the page head at generation time (so seams 1↔2 and 1↔4 cannot diverge), and have the normalizer refuse a manifest whose `modifiedTime` predates the page's own `dateModified`.
### AE. Eleven links name a part number their URL contradicts (§BV)

- **The tail from §BR, now measured.** Gill's `/articles/dzhon-gill-chast-4-ekzeget/` carries «Часть III» and `/articles/dzhon-gill-chast-3-nasledie/` carries «Часть IV» — transposed.
- **A historical slug is not the defect.** The product contradicting itself is: **22** anchors print «Часть N» beside a `dzhon-gill-chast-N` link; 11 match, **11 name the other number**, and all 11 are that same swap.
- **The product sides with the label.** `series.json` `n=4` → `chast-4-ekzeget` titled «Часть III», `n=5` → `chast-3-nasledie` titled «Часть IV»; both `h1`s agree. `n`, title, `h1` and visible label say III — **the slug is the only dissenter**.
- **The reading order is split too.** `…chast-4-ekzeget → …chast-3-nasledie` in `data/series.json`, `gillSeriesData.ts`, `BiografiiRecentSection.astro`, `src/data/site.ts`; `…chast-3-nasledie → …chast-4-ekzeget` in `mobileChromeRegistry.ts` and `data/search-manifest.json`. A reader from search and a reader on a phone get opposite orders.
- **Why nothing catches it.** No rule compares an `href` to the number printed inside it, and none compares part order across the files carrying it. `h1` and slug were never required to agree — so the contract cannot be violated; there is none.
- **Form 49** — agreement nobody is obliged to keep. §BQ two copies of a date; §BS a slot name against its value; §BT declaration against what a person sees; §BU one fact in four places with no owner; §BV two names of one object that agree in **11 of 22 cases by accident**. The defect is not the 11 disagreements but the 11 agreements with no mechanism.
- **What this is not.** Not a call to rename the slug (breaks 11 external links and the history); not a claim «Часть III» is right and the slug wrong — the slug may be correct and the numbering shifted.
- Fix (owner's decision): pick one authority (slug or number), record it once, and derive every label, `n`, and reading order from it; add a rule that an anchor's printed number must equal the number in its href.
### AF. Teen series prints two numberings on one line; the contract locks the split (§BW)

- **What a reader sees.** All seven teen pages render `Подросток за кадром · {partLabel} · {coreStep}`. `coreStep` is «Шаг N из 7» everywhere; `partLabel` comes from `mark.kind` — pages 1–3 `roman` → «Часть I/II/III», pages 4–7 `label` → «Раздел A/B/C/D».
- **Live strings.** «Подросток за кадром · Часть II · Шаг 2 из 7» and «Подросток за кадром · Раздел B · Шаг 5 из 7».
- **Why it is a defect.** A reader on page 3 is told «Часть III» with no IV–VII to look for; a reader on page 4 is told «Раздел A» after three «Часть» pages, which reads as a different document. One line says «three parts» and «seven steps».
- **Why it holds.** `scripts/teen-series-release-contract.mjs` fails if A–D stop being `mark.kind: 'label'` — turning them into IV–VII **breaks the build**. The same contract asserts «Шаг N из 7» on every page and forbids the legacy «Часть N из 3»: it guards the count while holding the label that contradicts it.
- **The decision is deliberate.** `teenSeriesConfig.ts` comments that I–III/A–D are kept «без перенумерации». The defect is not that choice — it is that the mark is printed beside the step with nothing telling the reader «Часть I–III is not a series of three».
- **Form 50** — position and its designation on one line, not matching. §BQ date in two copies; §BS slot name vs value; §BT declaration vs visible; §BU fact with no owner; §BV agreement with no mechanism; §BW position vs its name.
- **What this is not.** Not a claim A–D is wrong (the letters may mark a practical block after three introductory parts), and not a claim the step count is surplus — it is the consistent part.
- Fix (owner's decision): either derive `partLabel` from the step («Шаг 4» → drop the mark from the byline, keep it as a section badge), or state the block change in words the reader sees («Часть III из трёх вводных · далее практика»). Whichever is chosen, add a check that the label cannot contradict the step.
### AG. Genesis 6 hub states its size twice on one screen; the numbers disagree (§BX)

- **Three statements of size, one page.** Kicker (hand-typed literal): «девять частей и два экскурса». Counter (computed): `{GENESIS6_SERIES_ITEMS.length}` → **6** published разборов. Counter: `{GENESIS6_TOTAL_MIN}` from the same 6.
- **What the data is**, measured by `tier` not by names: **4** items are `tier: 'part'` («Часть VI/VII/VIII/IX») and **2** are `tier: 'satellite'` («Экскурс VI-A/VI-B»), total 6. So «частей» is wrong twice — four parts, not nine; excursions two, which matches. A reader who trusts the kicker looks for five parts that do not exist.
- **The fourth copy.** `data/series.json` holds the same six with `n` = `6`, `"6A"`, `"6B"`, `7`, `8`, `9` — **mixed int and str in one field**; the page data uses roman `VI/VI-A/VI-B/VII/VIII/IX`; the MDX titles use neither.
- **Why nothing catches it.** No contract reads the kicker string (grep «девять» over `scripts/*genesis6*` is empty), and the counters are computed so they are always self-consistent — beside a literal that contradicts them they read as the authority.
- **Form 51** — literal against computation. §BW was two hand-written copies and so equal; here one side is computed and provably right, the other a literal nobody recomputes. The page contradicts itself inside one block, with no external source needed.
- **What this is not.** «Девять частей» may be the series *plan* rather than a typo — but a third counter already renders `{planned.length}` future parts, so the plan has its own line and the kicker disagrees with that too. And starting at part VI is legitimate if this is a fragment of a larger corpus.
- Fix (owner's decision): derive the kicker from the same array (`{parts.length} частей и {sats.length} экскурса`), so no hand-typed total can survive; and give `series.json` one `n` type.
### AH. Nagornaya promises «120+ источников» on 20 surfaces; the page lists 9, the registry holds 3 (§BY)

- **The claim.** «120+ источников» renders on the series hub, all five parts, the sources page, the findings page and the hub's `<head>` — **20 occurrences in 10 files**, all nagornaya. Not decoration.
- **What backs it.** `/nagornaya/istochniki/` («Источники серии») enumerates **9** distinct external works (2 TMSJ PDFs, Spurgeon's *Beatitudes*, 4 GTY sermons, 2 Ligonier guides). `data/nagornaya/source-registry.json` — scope `nagornaya`, lastReviewed 2026-07-22 — holds **3** sources and 6 claims.
- **The number 120 exists nowhere as data** — not in the registry, not in the page's links. Only as a string typed 20 times.
- **Why it is a defect.** A count is checkable, and the product already keeps a registry whose declared job is exactly this. **Three numbers for one fact, and the reader sees the largest.**
- **Why nothing catches it.** No contract greps for «источников», and the page and the registry are never compared. The registry is *maintained* (lastReviewed) and still is not the source of the rendered number.
- **Form 52** — a claim of completeness against what is actually listed. Different from §BX (§BX-1 literal vs computed, both on one page and diverging): here the page and the registry agree with each other and diverge only from prose living in a third place.
- **What this is not.** Not a claim «120+» is false — the series may rest on 120 works of which 9 reach the page. But then the number has **no carrier** in the product and neither reader nor build can check it. And a 3-source registry is not bad per se; it may cover only load-bearing claims.
- **Two errors in my own measurement, fixed before publication.** `t.me/fedormilovanov` (the author's channel) was counted as a source and is excluded; «148» came from the unpublished `DiotrophesDraft.astro`, which is not a route, so the measurement is scoped to nagornaya files and the draft printed separately.
- Fix (owner's decision): either derive the badge from the registry (`{registry.sources.length}+`) so the number cannot outrun the data, or state what the 120 counts (all works consulted, including those not linked) and add a `sourcesTotal` field the build can check.
### AI. 30 progress values typed by hand in 10 pages; the guard pins 1 of 30 (§BZ)

- **The consumer.** `floating-cluster-controller.js` computes `seriesPc` — the percentage the reader sees — from `data-gbs2-done-min`, `-part-min`, `-total-min` on `<body>`. A wrong `doneMin` on any page shows the wrong place in the series.
- **The config's arithmetic is perfect:** `baptistFlatSeriesConfig.ts` has all ten `DoneMin` equal to the running sum and the parts summing to 229 = `TotalMin`; pastor core 146 + 11 = 157 = `CORE_TOTAL_MIN`. 19 blocks, 0 discrepancies.
- **But the pages do not read those fields from it.** Each of the ten `src/pages/baptisty-rossii/<slug>/index.astro` carries its own triple — 30 values in the config, 30 in the pages, independent.
- **The guard.** `baptisty-rossii-visual-parity-audit.js` pins `data-gbs2-total-min="229"` on the **landing only**. It never reads `done-min` or `part-min`, never asserts a progress attribute on any of the ten part routes (it reads `sovetskaya-noch` for its evidence component only), and never compares a page attribute to the config. **Of 30 values it pins 1, on a page that is not one of the parts.**
- **Today the two sources agree** — 10 of 10 `(done, part)` pairs match. So this is a **latent split, not a live error**, and it is not reported as one.
- **Form 53** — a guard narrower than its data. §BV was agreement nobody requires; here a check *exists*, looks convincing, and covers 1/30. **The presence of a guard makes the absence of coverage invisible.**
- **An error in my own measurement, fixed before publication.** The first control D counted a slug being *named* in the audit as coverage — and failed, because all ten names appear in `STALE_*` lists. Naming is not checking; the criterion became «asserts a progress attribute on a part route».
- Fix (owner's decision): render the three attributes from `baptistFlatSeriesConfig` in the ten pages (so only one source exists), or extend the audit to recompute the running sum per part and compare it to every page's attributes.
### AJ. The /baptisty-rossii/ landing renders a progress ring that cannot move (§CA)

- **The element.** `BaptistyRossiiBookLanding.astro:89` renders `<b id="gbs2Pct">0%</b>` plus `#gbs2Ring`. `floating-cluster-controller.js` updates them from `seriesPc = round(((done + pct·part/100) / total) · 100)`.
- **The values on that route.** `done-min="0" part-min="0" total-min="229"` — so `seriesPc = 0` for **every** `pct` in 0..100. Computed across the range: `distinct = [0]`.
- **It is not a cover.** The route carries `data-pagefind-body`, one `<article>` and 18 paragraphs.
- **Why a defect.** A landing may honestly read 0% ("not started") — but then it should not render the ring. It renders the ring *and* the number and feeds them a zero-length part: present, looks live, can never respond. Nine part pages beside it carry `part-min` 17…28 and do move, which teaches the reader the widget tracks them.
- **Why nothing catches it.** G57 in `audit-pro.js` asserts only presence (`data-gbs2-part-min="\d+"`); `"0"` matches. No rule divides by anything or asks whether a page rendering `#gbs2Pct` carries a non-zero part.
- **Form 54** — a widget obliged to respond that structurally cannot. §BQ…§BZ were about two numbers disagreeing; this is a function whose argument is pinned to zero: it returns a constant and can return nothing else.
- **An error in my own measurement, fixed before publication.** Control E failed three times to locate the guard regex because of triple escaping in the heredoc (the file holds a literal `\d`). Replaced with plain substring checks.
- Fix (owner's decision): either give the landing the real part length (the overview text is a section of the series, so it has one), or omit `#gbs2Pct`/`#gbs2Ring` from `BookLanding` so no ring is promised where no progress exists.
### AK. The a11y report is computed from a hand-copied table, not the writer (§CB)

- **The governed quantity.** `src/runtime/reader-controls-a11y.js` `bindSurfaceRelations()` is the **single writer** of `aria-controls`/`aria-expanded`/`aria-haspopup` for overlay triggers — what a screen reader announces.
- **The check re-types it.** `scripts/reader-controls-a11y-browser-contract.mjs` re-declares the same relations per route and **never references the registry**. It can only confirm its own copy.
- **Drift measured.** Registry 6 pairs, contract 7; **4 of 9 exist on one side only.** Runtime-only: `#hMobileMenuBtn→#hMobileNav`, `#mobTocBtn→#seriesTocOverlay`. Contract-only: `#mobSettingsBtn→#gillSettingsOverlay`, `.mobile-top-bar [data-gill-marginalia-open]→#partTocOverlay`.
- **One runtime row is dead:** no `id="mobTocBtn"` exists anywhere in `src/`; the other five rows resolve.
- **No live user-visible error is claimed.** `#mobSettingsBtn` carries the right `aria-controls` in its own markup today, and five registry rows resolve. The defect is that the report says "verified" about a table it copied — both sides already diverged without either test seeing it.
- **Form 55** — an observer that does not look at the writer. §BZ guarded the wrong *span*; this guards the wrong *object*: wider by route, narrower by source, therefore unconnected to reality.
- **Neither side is simply wrong:** the dead row is the registry's, the two phantom rows are the contract's.
- **An error in my own measurement, fixed before publication.** Control D searched for `mobTocBtn` inside rows stored with a leading `#` and failed on a true finding.
- Fix (owner's decision): have the contract read the registry's exported relations (single source), and delete the dead `#mobTocBtn` row or restore the button.
### AL. The book landing says «four chapters» three times and lists three (§CC)

- **The claim, three times.** `BaptistyRossiiBookLanding.astro:91` `4 главы · {totalMinutes} мин` (literal 4 beside computed minutes), `:213` «четыре смысловые главы», `:252` «Текущие четыре главы».
- **The enumeration.** Under «Какие узлы уже обеспечены материалом» (`:254`) the list runs **II, III, IV**. Whole-file counts: `Глава I.` **0**, `Глава II.` 1, `Глава III.` 1, `Глава IV.` 1.
- **Chapter I is named only in prose** at `:213`, never as a list item — so the section promising "what material exists" silently omits the first quarter of the book.
- **Why nothing catches it.** The guard *does* pin the count — `mustContain('public config defines published hierarchy', bookConfig, "publishedLabel: '4 главы · 9 статей + справочник'")` — but names no chapter heading (`"Глава"` does not occur in the audit). **The number is watched; the list is not.** The presence of a count check makes the absence of a list check invisible.
- **Form 56** — a guarded number beside an unguarded enumeration. §BZ guarded one third of its data; §CB the wrong object; §CC guards the *aggregate* and is blind to the *elements*.
- **Not claimed:** that «4 главы» is wrong (9 articles + reference do fit a four-chapter design; `publishedLabel` matches the config), or that the sequence is broken (II→III→IV is contiguous, step 1). It is a **missing head**, not a broken row.
- **An error in my own measurement, fixed before publication.** Control D first asserted "the guard has no chapter rule" and failed — `4 глав` *is* present. It had not distinguished the count from the enumeration; narrowing made the finding stronger, not weaker.
- Fix (owner's decision): give chapter I its own `<li><strong>Глава I.</strong>…</li>`, or derive both the count and the list from the same chapter data so they cannot part.
### AM. «Describe the image» is enforced on one page out of fifty-one (§CD)

- **The omission.** 51 components emit `property="og:image"`; 38 also emit `og:image:alt`; 13 do not — and **11 of those 13 are the whole baptisty-rossii family** (landing + ten parts).
- **It is not a convention question.** The og property sets differ by **exactly one property**: `['og:image:alt']` in the reference, `[]` the other way. The family emits width, height and MIME type and stops at the one property that says what the picture *is*.
- **The rule exists — on one page.** `audit-pro.js:486` (`singletonMetaProps`) flags **duplicates**; `:4369` (G111) **requires** the alt, but only inside the `404.html` guard. `seo-audit.js` checks width/height/type and never any image alt.
- **Why it matters.** alt is the only place a social card can say what the image shows to someone who cannot see it; the eleven pages are a historical series whose cards use archival photographs.
- **Form 57** — a rule applied to one instance. §CC guarded the aggregate and was blind to the elements; §CD guards the element and is blind to the aggregate.
- **Two errors in my own measurement, fixed before publication.** First counted og:image in *page* files (found 5 — the tags render from components). Second compared property sets with a regex demanding `property=` before `content=`, and got empty sets: two reference files write the attributes in the opposite order.
- Fix (owner's decision): add `og:image:alt` to the eleven baptisty heads (the archival photographs have describable content), and move the G111 requirement out of the 404-only guard into the general social-meta contract.

### AN. One map offers to skip navigation, nine do not (§CE)

- **The measurement.** Of 113 routes, 19 render no skip link anywhere in their mount tree — and **11 of the 19 are the map family**. Exactly one map route is not among them: `/karty/avraam/`, where `AvraamMap.astro:14` carries `<a class="map-skip-link" href="#stage">` **inside itself**. Split **1 : 10**.
- **Why that one.** Every map route already has a `<main>` (from shared body components). The difference is not structure: `AvraamMap` grew a private copy of what the shell should own.
- **No page is broken** — the landmark is announced by `<main>`. What is wrong is the claim "the map family supports keyboard skip": true of 1 of 11, and nothing states which.
- **Form 58** — a capability living in one instance. §CD was a rule applied to one file; §CE is an implementation living in one component. §CC–§CE share a denominator: the system does not distinguish «done» from «done everywhere».
- **Two errors in my own measurement, fixed before publication.** First pass measured skip-link on each page's *direct* imports and reported 90 pages without one — false, because `GillPart1PageChrome` mounts `SeriesReaderChrome`, which has it; rewritten as a transitive walk of the import graph (19). Second: control B demanded `<main>` from `MapPageShell`, which supplies only `<html>`/`<body>`.
- Fix (owner's decision): move the skip link into the shared map body (`KartyHoldingPage`/`MapPageShell`) so all eleven routes get it from one place.
### AO. The one guard that compares og:image with LCP speaks into a channel that cannot fail (§CF)

- **The guard.** `audit-pro.js:3770` `ogImageHeroAlignmentGuard` compares each page's `og:image` basename against its `fetchpriority="high"` (LCP) images.
- **The channel.** On mismatch it calls `R.note`, defined at `:136` as `note(msg) { this.info.push(msg); }`. The verdict is `:4792 process.exit(R.errors.length ? 1 : 0)` — **`info` is never consulted**. The same file owns `R.err` → `errors`, so this is a choice inside one runner, not a limitation.
- **The divergence exists:** 45 components emit `og:image`, 25 also carry an LCP-high image, and **6 of those 25 disagree** — Antisovetov, GillPart1, GillSpravochnik, Hermenevtika, KodDaVinchi, Krajne.
- **Not claimed:** that the six are wrong. A portrait for the card and a landscape hero is normal, and the guard says «consider aligning». The defect is that the divergence **was never triaged and cannot be**: the report prints «consistent across pages» on success and nothing at all on failure.
- **Form 59** — an observer that sees and cannot say. §CB never looked at the writer; §CF looks, sees, and has no voice.
- **An error in my own measurement, fixed before publication.** The first replication ran on *page* files and found zero offenders; og tags and LCP images render from components. Third instance this session of measuring the wrong owner (§CB naming, §CE direct imports).
- Fix (owner's decision): either wire the guard to `R.warn` if the divergence is a real policy, or delete the six-way comparison and state the policy as «og and hero may differ» — a check nobody can hear is worse than no check.
### AP. The changelog-vs-code check reads a file that never held the changelog (§CG)

- **The guard.** `audit-pro.js:4239` G103 reads `AGENTS.md` and looks for `**AGENTS-rNN**` rows carrying a «NN passed» claim.
- **The file.** Those rows live in `AUDIT_HISTORY.md` — **95 of them, r140..r243**. `AGENTS.md` (8 148 bytes, «operational contract») contains **zero**. So the regex never matches, the guard always takes its early `return`, and its only output is the same note every run.
- **The data exists one file away.** Running the same regex over `AUDIT_HISTORY.md` **matches**: r212 = 164 passed. One path would have made it work.
- **Even then the number would be wrong:** it counts occurrences of `R.ok(` (160), and **51** sit in template literals inside loops where one occurrence reports once per item.
- **Form 60** — a check that cannot see. §CF saw and could not say; §CG does not see and is silent while looking like a check of exactly what it never reads. §CB looked in the wrong place, §CF had no voice, §CG has no sight — and in all three the report says «checked».
- **Not claimed:** that the changelog actually disagrees with the code — I could not measure it, because the check that should does not run.
- Fix (owner's decision): point the guard at `AUDIT_HISTORY.md`, compare against `R.passed.length` at runtime instead of counting `R.ok(` strings, and decide whether drift is a warning or an error — today it is neither.
### AQ. Own-instrument defects: a fail-open gate and parsers without fixtures (§CH)

Not a Product defect — these were in this package's own tooling.

- **The gate was fail-open.** 49 Product-dependent checks sat inside `if have_product; then … fi` **with no else**. On a host without Product they vanished silently while the last line still said «all runnable checks passed» — measured at **7 PASS with no mention of 49**. That is the §CG form (a check that cannot see, under a report that says «checked»), built by me the same day I named it.
- **Fixed by counting, not by printing SKIP 49 times.** `need_product "<label>"` emits one `NOT_RUN` and increments a counter; the verdict is the single place that produces both the sentence and the exit code. Without Product: `8 passed, 0 failed, 3 skipped, 49 not run` + «claims … UNVERIFIED here, not confirmed». With Product: `68 passed, …, 0 not run`. The NOT_RUN count equals the number of Product-dependent checks — arithmetic a reviewer can check.
- **Four findings rested on parsers with no fixture:** §BZ (triple grouping), §CB (selector→target pairs), §CE (transitive import graph), §CF (image basename normalisation). Each answered **wrongly and silently** during the session — 10 false MISMATCHes, a control failing on a true finding, 90 pages instead of 19, zero offenders instead of six.
- **Fixed by `parser-self-test.py`** — 10 assertions on fixtures whose right answer is known by construction, including the *opposite* result where that is the point of the finding (§CE: direct imports miss the skip link, transitive finds it). Gate 66. Its first run was 9/10 and caught an error in my own fixture.
- Mutations: shift the fields, count a name as a check, swap transitive for direct, demand attribute order — all four exit 1.
- **Why this belongs in the queue:** a reviewer who trusts a green run needs the green run to mean something. Both defects made the report more optimistic than the run, which is the exact failure class this slot is about.

### AR. Environment lessons that were only in an archived handoff (closed)

Not a Product defect and not a finding: a housekeeping gap in this repository's own canon, closed 2026-12-01.

- **What was wrong.** `incoming/arena-incompleteness-auditor/2026-10-01/NEXT_SESSION_PROMPT.md` holds a section of measured sandbox lessons. Nothing in the canon links to it, so a session starting from `README.md` / `AGENTS.md` would not find them and would pay for the same retries.
- **Checked one by one before writing anything** — the browser recipe (`@sparticuz/chromium` + NSPR/NSS + `LD_LIBRARY_PATH`), the egress map (`raw.githubusercontent.com` blocked, live host `000`), the `/tmp`-is-ephemeral rule and the width-sweep boundary were **already** in `references/ARENA_BROWSER_READINESS.md`, `references/ARENA_HOST_TOOLS_NETWORK.md` and `references/ARENA_GIT_WORKFLOW.md` §5. Only one lesson was genuinely absent.
- **The absent one:** `gh pr edit` fails on the Projects-classic GraphQL deprecation, and the working path is `gh api -X PATCH repos/<owner>/<repo>/pulls/<n> -f body=@file`. Verified absent by grep: it appeared in the archived handoff and nowhere in `references/`, `AGENTS.md` or the root docs.
- **Closed by** adding it to `references/ARENA_GIT_WORKFLOW.md` §4, next to the `gh pr view` / `gh pr diff` / contents-API commands, as a template with the read-back that confirms the write.
- **Why it is filed at all:** the rest of that handoff's lessons were already promoted, so this is the last one, and «already in canon» is a claim that needed checking rather than assuming.

### AS. Three checks called themselves optional (§CH11)

Same class as AQ, opposite direction, found by arithmetic after AQ was fixed.

- **The defect.** §CH made Product-dependent checks say `NOT_RUN` instead of vanishing. Three of them — `recount-support-rows --check-baseline`, `surface-glyph-scan`, `glyphguard.py` — were written in the older `if ! have_product; then skip … else … fi` style, so on a host without Product they printed **SKIP**: «optional, deliberately passed over». They are not optional; they cannot run. `SKIP` and `NOT_RUN` are different claims and only one of them is true here.
- **How it surfaced.** Arithmetic, not inspection — and the arithmetic itself was wrong twice before it was right. Correct method: count **unique label names**, not occurrences of `pass "`. There are **68**, and all 68 fire with Product on disk. The literal count is 71 because three names (`atomic-citation-mutation`, `gate-census --run`, `content-baseline-absence`) carry two mutually exclusive branches each inside one block. So no check was lost; the measured anomaly was only the 3 SKIPs standing where NOT_RUN belonged.
- **An error in my own count, corrected before publication.** The first draft of this entry said 68 = 52 + 16 independent and explained the gap as multi-`pass()` blocks. Both figures came from a regex scan I never cross-checked against the run's own output — the same defect §CH charges the gate with. Verified instead by stack-walking `if/fi` and diffing against `grep '^  PASS'`.
- **Fixed.** Three `skip` calls in two blocks folded into `need_product` blocks, one per check, matching the other 49. **`skip` no longer appears anywhere in the script.**
- **Measured after.** Without Product: **8 passed, 0 failed, 0 skipped, 52 not run**. With Product: **68 passed**, and `grep '^  PASS'` is byte-identical to the run before the change — the label in the unreachable mode changed, the behaviour did not.
- **Why it is filed:** the report's own verdict line is a claim about what was verified. A softer label on an unrun check is the same defect as a missing one, one notch quieter.

### AT. The gate said «needs Product here» about a path where the Product was (§CH12)

Third fix to the same gate in one session, same class as AS: the message did not match the measurement.

- **The defect.** `have_product()` is a single test — does the anchor file exist — so two different situations collapse into one sentence. Measured on a copy of Product with `data/bible/public-domain-russyn.json` deleted: `NOT_RUN recount-support-rows -> needs Product at /tmp/gbs_broken`. The Product is at exactly that path; one file is missing. A reviewer following that sentence looks for a Product that is already there.
- **The worse half.** Such a run landed in the verdict «could not run on this host», i.e. «the sandbox cannot do this». The sandbox could. `PRODUCT_ROOT` could not.
- **Fixed.** `product_state()` returns `absent` / `incomplete` / `ok`. `absent` → `needs Product at <path> (nothing there)`. `incomplete` → `NOT a Product: <path> exists but lacks …`, plus a NOTE in the verdict saying the path is wrong rather than the host limited. `ok` → unchanged, 0 NOT_RUN.
- **Measured.** 68/0/0/0 · 8/0/0/52 + NOTE · 8/0/0/52 without NOTE.
- **Why it is filed:** the whole point of counting `NOT_RUN` (AQ) is that a reader can tell verified from unverified. That only works if the stated reason is the real one.

### AU. Mutation check: can this gate fail at all (§CH13)

- **Why.** A green run of 68 checks is a claim about 68 checks. It is worth nothing until at least one of them is shown able to go red.
- **Three mutations, three classes, each on a product copy.** Byte appended to `css/command-palette.css` → `stale-asset-revisions` red, `cache-bust.js exit=1`. `Часть I` → `Часть IX` in `data/series.json` → `gill-slug-numeral-divergence` red. Unsafe `echo hi | tee` without `pipefail` added to a workflow → `workflow-pipefail-swallow` red. All three: **67 passed, 1 failed, exit 1**, with a reason in the label.
- **A mutation of mine that was wrong, not a gate defect.** The first M2 edited an `<h1>`; the gate stayed green because `gill-slug-numeral-divergence.py` takes the numeral from `series.json` `title` and reads `h1` only for display. I had written it up as «did not catch» before reading what the script reads. The corrected mutation reddens immediately.
- **What remains unproven.** That all 68 can fail. Some findings in this package invert the polarity — they are green *because* the defect exists (§CA, §CB, §CG) and redden when it is fixed. A full mutation set over 52 blocks is separate work, not part of this delivery.

### AV. «PASS» meant «the defect is still there», and the header did not say so (§CH14)

The most serious of this session's own defects: not a check that failed to see, but a verdict a reader would take backwards.

- **The construction.** 22 checks end in `sys.exit(0 if ok else 1)` where `ok` is an AND of controls, the last of which asserts that the *guard accepts the bad value* (§CA: `ctrl_e = digit_accept`). So `ok` is true exactly when the defect reproduces. Demonstrated: changing `data-gbs2-part-min="0"` to `"22"` in the landing turns that check **red, exit 1** — fixing the defect is what breaks the green.
- **Correct for an audit, dangerous as a headline.** A witness must hold the measurement, not the desired state; a gate that greens when someone fixes the bug stops being a witness. But `RESULT: 68 passed, 0 failed` reads as «the Product is healthy», which is the opposite of what it says.
- **Fixed.** Polarity stated in the script header, before the first check: `PASS here = the defect was re-measured and is still exactly as published`; `FAIL here = the defect CHANGED (fixed, or moved, or the controls broke)`; plus the measured part-min example and an explicit sentence that the run does not claim the Product is fine.
- **Also corrected in the header:** two stale figures («7 PASS, no mention of 52 missing»; «3 skipped, 49 not run») that today's §CH11 and §CH superseded. Header now matches what the run prints: 49 blocks vanished silently before the fix; `8 passed, 0 failed, 0 skipped, 52 not run` after it.
- **Why it was invisible until now.** I had verified that the gate *can* go red (§CH13) and treated «reddens when the defect is fixed» as proof the instrument works. It is — but it also means a green run cannot be shown without the legend, and the legend lived in the report rather than where a reviewer looks first.

### AW. The saved transcript was worse than the script that produced it (§CH15)

- **What was found.** `evidence/verify-all.txt`, committed 2026-12-03, ended with `RESULT: all runnable checks passed, 0 skipped (see above for why)` — a sentence the script no longer produces, because §CH removed the wording together with the fail-open behaviour. It also showed **45 PASS** while the script now prints 68. So the artifact carried a withdrawn verdict *and* under-reported the checks, with nothing in the file marking it as stale.
- **Fixed.** Re-captured from the current script: 74 lines, 68 PASS, verdict `every check this package claims ran and agreed`.
- **The general shape, which the package already names once and reproduced anyway:** a saved output is a claim about a moment, and it ages silently. Every `.py` here is checked against its own measurement; no check compared a saved `.txt` against what its script prints now.
- **Why no check was added this pass.** It needs a decision the owner has not made: which `.txt` files are obliged to stay fresh. 24 of them have no paired `.py` — some are manual dumps, some are transcripts of commands that no longer exist. Filed as an open question rather than closed by guesswork.

### AX. Two cheap instrument checks that had never been run (§CH16)

- **Every check can return non-zero.** A script whose only exit is 0 is a print, not a check. Scanned every `.py` invoked by the gate: all have `SystemExit` / `sys.exit` / `raise`. The first pass produced a false hit on `cache-bust-blind-page.py` because my grep did not know the `raise SystemExit(0 if ok else 1)` form — worth recording, since it is the same failure mode the package audits.
- **Nobody refuses to work inside a green run.** Several scripts can exit 2 with `REFUSED` when their parser finds nothing, which is better than printing zero. One `REFUSED` appeared in the run; it is a *demonstrated outcome* inside `copy-fidelity` («partial->REFUSED 2»), not a script declining.
- **Cost of the real thing, measured rather than guessed.** One full gate run is 34 s, so a mutation per check is roughly 40 min of machine time plus preparing 68 product-copy edits. Not blocked, just not this pass.

### AY. 63 section components nothing imports, and the one word they disagree on (§CI)

- **Measured.** Each `/nagornaya/chast-N/` page imports exactly one component, `NagornayaChastNMainShell.astro`. Beside it sit 12–15 `NagornayaChastNSection*.astro` files. **63 files, 321 008 bytes, zero imports** — not from the page, not from the shell, not from any script.
- **Not a second version of the content.** Normalised text of **62 of 63** sections appears verbatim inside its MainShell, in the same order. The unreachable layer is duplicated markup, not alternative text — which is the opposite of the first hypothesis I had.
- **The one genuine divergence.** `NagornayaChast4SectionV.astro` says «Аргумент Дональда Грина сводится к трём фундаментальным пунктам»; the published shell says «…**в этой статье** сводится к трём…». The shell's wording is the more precise one, so nothing wrong ships. The finding is that two versions of one paragraph live in the tree and which one ships is decided by an import statement.
- **Not claimed:** that they should be deleted. The shell's own header says its markup was «extracted from the approved legacy main so Playwright/pixelmatch can verify exact parity», so the sections may be the extraction source, a staging artifact, or a fallback for a build path this audit cannot see. Owner decision.
- **Gate 67** (`nagornaya-orphan-sections.py`), four controls: zero imports, text belongs to the shell, volume >300 KB, the page imports the shell not a section. Mutation (add one section import) → control A BROKEN, exit 1.
- **How the first scan lied.** Walking all 509 components for "does the file name appear anywhere" produced **72** hits; 66 were false because imports go through the `@/components/…` alias and my search looked for relative paths. The right question is «is there an import that resolves to this file», not «is the name mentioned». 72 → 63.

### AZ. A guard and a CI trigger watching files nothing renders (§CJ)

Emerged from the §CI census, and nearly got filed as «the other nine are junk too».

- **Two cases, both measured on b3b054c31:**
  - `baptisty-rossii/BaptistyRossiiBody.astro` (22 286 b) — **0 imports in `src/`**, yet listed in `.github/workflows/vosk-loader-failure-state.yml` `paths:` for **both** triggers (lines 15 and 31). CI fires on a change that cannot alter any page.
  - `ui/premium-controls/PremiumControlAnchor.astro` (985 b) — **0 imports**, yet `scripts/owner-ui-regression-guard.js:120` asserts it exists and carries `data-pc-anchor`. The guard is green precisely because a dead file stays dead and keeps its attribute.
- **Why it is a finding and not clutter.** An unused file is debris. These are debris with authority: a workflow trigger with no consequence, and a regression guard whose pass is satisfied by nothing happening. That is the §CG form one level out — a check that cannot fail for a reason connected to what ships.
- **The list is right for two of three.** The same workflow also names `BaptistyRossiiBookLanding.astro` and `BaptistyRossiiSpravochnikBody.astro`, both of which *are* imported once. So the trigger list is correct on two entries and wrong on the third.
- **The control that keeps the census honest.** `BaptistyRossiiBody` sits beside live siblings; control C requires that `BaptistyRossiiBookLanding` *is* imported, otherwise «zero imports» would mean my walk is blind to that directory rather than that the file is dead. This is the exact error that produced 66 false orphans earlier (§CI4).
- **Not claimed:** that either file should be deleted. `PremiumControlAnchor` belongs to a family with its own lane documents; `BaptistyRossiiBody` may be the source `BaptistyRossiiBookLanding` was extracted from, the same «extracted from» relation as nagornaya. Owner decision.
- **Gate 68** (`guards-on-orphan-files.py`). Mutation: drop the file from the workflow `paths` → control B BROKEN, exit 1.

### BA. Eight /karty/ routes with no inbound link — checked, deliberate (§CK)

- **What the scan found.** Across 113 pages, eight URLs have no inbound reference anywhere in `src/` or the sitemap: `/karty/{early-church,maccabim,melachim,pavel,revelation,shoftim,shvatim,yeshua}/`.
- **Why it is not a defect.** Each renders through `KartyHoldingPage`, which **throws** unless `route.publication.hub === 'withheld'`. Unlinked is the condition, enforced in code — the page cannot be built as an ordinary route.
- **Their metadata is honoured on every axis.** `status: temporary-placeholder`, `indexable: false`, `sitemap: false`, `llms: false`, `pagefind: false`, `hub: withheld` — and measured: none of the eight appears in the root `sitemap.xml` (104 URLs) or in `llms.txt`. That is the rare case in this package where an intention is written once (`publication` in `route.json`) and *enforced by execution* rather than by comment.
- **Not claimed:** that «temporary» for eleven weeks is a fault. `temporary-placeholder` is what the metadata says; nobody claims otherwise.
- **Why recorded at all.** A negative result tells the next pass where not to look, and shows the page census was actually run. Without it the next agent repeats the scan and gets the same eight names.

### BB. Checked the worst reading of §CJ: no content was lost (§CJ8)

- **Why.** §CJ reported a 22 286-byte component that nothing renders. It did not say whether its text went with it — and «dead scaffold» versus «dropped content» is the difference between housekeeping and an incident. I should not have left that undistinguished while calling the file dead.
- **Measured.** The «text» of `BaptistyRossiiBody.astro` is **3 387 characters** out of 22 286 bytes, and it is navigation: skip-link, breadcrumbs, series header. Exactly one block is content — `<h2 id="parts">Части серии</h2>` with the list of **9 parts**.
- **That list is alive.** It comes from `baptistFlatSeriesConfig.ts` (10 routes: 9 parts + `spravochnik`), and the landing renders the same set through `BAPTIST_SERIES.items`. Same nine parts, one generated from data, one baked into markup.
- **Verdict.** Body is an older way of drawing what the config now draws — the §CI pattern again. Nothing was lost.
- **§CJ stands, with a sharper wording:** the file's *content* is duplicated by the config; its *authority* (the workflow trigger) is duplicated by nothing.

### BC. 242 CSS classes that style nothing, 138 of them absent from the whole tree (§CN, §CN8)

- **Unit stated before the number** (the §CM rule): the unit is a class name declared in `css/*.css`; the call paths counted are `src/**` markup, `js/**` runtime, `legacy/**`, `tailwind.config.*`. Not counted, therefore not called dead: build-step classes, names assembled at runtime from fragments, files this audit cannot see.
- **Three counts, two of them false:** 531 (class absent from `src/` — misses `js/site.js`, where `article-reading-progress` and the floating-cluster classes are added at runtime), 171 (same minus `js/` and `legacy/` — still includes Tailwind utilities like `bg-amber-700`, generated from config), **154** (utilities excluded by name shape). Only the last is a measurement.
- **Result.** **2943** classes, **242** absent from every counted source, **138** absent from every non-CSS file in the tree. Examples: `.bookmark-toast-body`, `.btoc-share-copied`, `.compare-table--scroll`, `.fn-sheet-close`.
- **The plausible cause.** `.fn-sheet` appears in exactly one place — `docs/refactor-2026/SITE_JS_DECOMPOSITION_PLAN_2026-06-22.md`, the plan for breaking up `site.js`. These look like traces of runtime that was rewritten or removed: CSS stayed, markup left.
- **Not claimed:** that the CSS can be deleted. A class name assembled from fragments (`'fn-sheet' + '-close'`) would pass a literal search unnoticed; that case was not tested.
- **Controls.** `.summary-card`, known live, must not be orphaned; fewer than half the classes may be orphans — a broken parser would orphan everything.
- **Mutation.** Adding `class="bookmark-toast-body"` to markup drops the count 242 → 241 and removes the class from the list.
- **§CN8 — the hole in this finding, closed, and two defects found in my own gate.** The §CN3 caveat ("a name may be built by concatenation, which a whole-string search cannot see") was checked: 16 such prefixes exist, 56 classes start with one, and 5 of the 154 sat in that zone — all false alarms, because `'gb-hl-' + color` builds a **CSS Custom Highlight API** name (`CSS.highlights.delete(...)`, declared as `::highlight(gb-hl-amber)`), not a class. The real defect was elsewhere: **5 classes appear only inside `:is(…)`**, which my parser split on the comma and reported as standalone orphans; they are members of a selector list, not rules. Those 5 are now excluded and the count was **149**, pinned as `EXPECTED` in the script.
- **The gate was checking its own shape, not its answer.** Gate 69 printed "N of 1416" and passed on three controls that all survive a broken detector — control B ("fewer than half are orphans") passes on `0 of 1416`. A gate that prints a number and never compares it is not a gate. Control D now pins the value, and `--expect 148` exits 1. Two bugs in one gate, both mine, both found by trying to break it.
- **§CN9 — was that one gate or a class?** All 74 passes checked. The §CN8 defect was singular: nine other passes print a count, and all nine hold — but by three different mechanisms (failing on a found object, comparing against a committed baseline file, pinning through `len(EXPECTED)`). One, `nagornaya-orphan-sections`, held only through a size threshold; control E now pins 63 sections / 62 verbatim, and mutation 63 → 60 exits 1.

- **§CN11/§CN12 — the substring test was the real defect, and it hid ten dead classes.** `c not in markup` has no token boundary, and Python's `\b` treats a hyphen as a boundary — so `.work-title` counted as alive because `.work-title-original` exists. Three of them are standalone rules that can never fire: `.quiz-score{}` in `css/site.css:31` is its own block, `.work-title` and `.quiz-source` sit in selector groups. Switching to a css-identifier boundary raised the count **149 → 162**; each of the 13 new ones was checked by hand (10 genuinely dead, `.css-` and `.is-lo` are parser debris from paths and an article slug). Strict reverse check confirmed none of the 10 is actually alive. Pinned at **162**, of which 6 are `:is()` members — **156 standalone**.
- **The limit of pinning.** Control D pins what the detector counted, not what is true. It guards against drift, not against a wrong detector — §CN12 would have passed every control at 149. Pinning and correctness are different properties.- **Cost of being wrong.** Unused CSS does not break a page; it adds weight and misleads the next reader. Filed as an observation with a number and a unit, not as a defect demanding a fix.
- **Tooling note.** The first version globbed the whole tree per class and did not finish in 600 s; rewritten as one pass over a bounded corpus — 10 s. An instrument that times out must not return zero.


- **§CN16/§CN17 — the input was a quarter of the styles, and the pattern excluded the house style.** The gate read only `css/*.css` (13 of 51 files) and missed `src/styles/`, `src/runtime/`, `src/components/**` and 102 `<style>` blocks inside `.astro` components: 1715 of 2943 classes, 58 %. Worse, the class pattern `[a-z][a-z0-9-]{3,}` **cannot match a BEM suffix at all** — `__` and `--` are outside its alphabet — so it dropped 633 classes on top, every one written the way this product writes css. Fixed both: 41 files + 102 inline blocks, pattern `[a-zA-Z][a-zA-Z0-9_-]{2,}`. Final: **2943 classes, 317 orphans, 251 absent from every non-CSS file**. Pinned at 317, mutation 317 → 162 exits 1.
- **Two real selectors found on the way** (survive the full input): `.article-hero-badge` **and** `.article-hero__badge` are both declared in `css/site.css` with **zero** markup uses, while the base `.article-hero` **is** used — two competing spellings of one name, neither applied. `.article-topline` and `.article-author-card__eyebrow` likewise have no markup.
- **§CN17b — my own count was wrong three times before it settled:** 240 vs 287 (the gate still on the old pattern), 374 "words" (my `sed` captured the `-- full orphan list --` marker twice; 317 unique), and a `:is()` hypothesis that measured zero. Gate 69 also printed `317 of ?` because `verify-all.sh` still looked for the old label — fixed.

- **§CN19 — the scanner did not know about `.tsx`.** Four of the largest "dead" rules (`.genealogy-fallback`, `.genealogy-tour`, `.genealogy-compact-card`, `.genealogy-empty-view`, ~1.4 KB) are styled and used in `GenealogyTree.tsx` / `PersonNode.tsx`. The product ships five React islands and `SOURCES` had no `.tsx`. Adding `.tsx`/`.jsx` dropped the count **317 → 256**. `.mjs`/`.cjs` checked too: all 12 are in `audit-w57/` test probes, not production.
- **§CN20 — 256 names is not 256 deletable rules.** Split by where the name sits: **86 standalone rules (9,241 bytes)** can be deleted whole; **140** are dead names inside live selector groups (delete the name, not the block); 7 are `:is()` members or parser debris. The 86 is the only form of this finding that becomes an edit.
- **§CN21 — two of the 86 checked by hand, both instructive.** `.fn-sheet` (310 b) exists only in `docs/refactor-2026/SITE_JS_DECOMPOSITION_PLAN_2026-06-22.md` — a footnote panel that was never built; a stub, not rubbish, owner decides. `.meta-tag` (323 b) is a **second design of a live component**: `site.css` draws a sharp `radius:3px` label, `home.css` draws a `radius:20px` pill as `.h-meta-tag`, used in `ArticlesLibrarySection.astro:181,183`. The markup was renamed, the old rule was not.
- **Not claimed:** that the other 84 are rubbish. Each is standalone and not runtime-built (control E), but "standalone and unreferenced" is not "safe to delete" — `.fn-sheet` proves it.

- **§CN22 — the 84 grouped by family, and one family is a thrown-away design.** 26 families; the biggest are `gb` (18 rules, 1 951 b), `astro` (11, 1 456 b), `quiz` (10, 1 158 b). In `astro-*`: 47 classes in `src/styles/global.css`, 31 live, **13 genuinely dead** — and they are the old design of the `/about` page (`.astro-about`, `.astro-card`, `.astro-contact-grid`, `.astro-epigraph`, …). The page exists and works, on a different set: `about-resources__item`, `about-contact-label`, styled in `site.css`. The page was rewritten wholesale and the old sheet was left in place.
- **§CN22b — my stricter check was less accurate.** I wrote a "markup only, no comments" scan to raise the count from 12 to 16 and it was wrong: stripping `/* … */` with a regex ate `class=` inside Astro template literals, so `.astro-main` (`BaseLayout.astro:70`) and `.astro-series-nav__dot` (`ArticleLayout.astro:273`) were reported dead while being live. Ninth defect, and the first in the verification logic rather than the gate. A check that looks stricter is not necessarily more accurate.
- **§CN23 — the `quiz` family is two generations of one screen, both hidden.** `.quiz-result{display:none;…}` and `.quiz-score{display:none;…}` are the same "your result" panel (same `text-align:center`, different padding), neither ever toggled by any found code. Yet the runtime builds its **parts**: `quiz-result-copy` (`article-quiz.js:90`) and `quiz-result-badge` (`:105`), and `.quiz-score-title/-badge/-desc` are all live. The children survived the rename, the parents did not.

- **§CN24 — the split now lives in the gate, and it caught me.** The "standalone vs inside-a-group" split existed only in throwaway runs, which is the exact defect I fixed eight times in the gate. Moved it into `orphan-css-classes.py` with control F. First run: **97**, not 86 — my script undercounted by 11 (all `h-*` classes plus `pt-0`, every one with zero markup). Cause: my rule scan used `([^{}]*)\{{[^{}]*\}}`, which cannot see inside `@media`.
- **§CN25 — volume recomputed with a real parser: 9,241 → 16,964 bytes.** 10,395 rules parsed (vs ~1,700 the regex saw). The largest dead rules hid inside media blocks: `.h-article-thumb--planned` (854 b), `.gb-relations-panel__item` (704 b), `.gb-relations-panel__count` (496 b), `.gb-relations-panel__atlas` (482 b), `.qbc-exclaim` (444 b). `.gb-relations-panel__*` is another family — three rules, 1,682 bytes, same mechanism as `astro-*` and `quiz-*`.
- **§CN25b — eleventh defect, in my parser, not the gate.** `.state-grid` was the one rule out of 97 that my parser missed. Cause: a `/* … */` comment before `@media(max-width:680px)` was glued onto the selector, so `sel.startswith('@')` never matched and the whole media group became one bogus selector. After stripping comments: 97 of 97, 16,964 bytes. Three defects in a row (§CN22, §CN24, §CN25b) were in what I used to check the gate, not in the gate.

- **§CN26 — the largest dead rule is an alternative design that was rejected.** `.h-article-thumb--planned` (854 b) is a full placeholder design: `color-mix` border, radial gradient, `::before{content:attr(data-part)}` rendering a 38–58px part number, `::after{content:"планируется"}`. Zero markup uses, and **`data-part` appears nowhere in the tree** — so even if applied, the number would be empty. The live placeholder is an inline style on `.h-meta-tag` (`PastorSeriesCardsSection.astro:245`). Owner decision: adopt (needs `data-part` + the class) or delete.
- **§CN27 — I nearly recommended deleting working code.** The whole `.gb-relations-panel*` family (16 classes) has zero markup and `relationship-panel.css` (9,477 b) is imported by nothing visible — looked like a dead component. It is not: `docs/ARTICLE-RELATIONS-PANEL-SPEC.md` declares it canonical build-time, and `scripts/project-relations-to-dist.mjs:130` generates exactly those classes into `dist/`. `check-engine-contracts.js:311,320` asserts the file. Twelfth defect, and the first that voids a specific finding.
- **§CN28 — how many others? Checked systemically.** All 7 `src/runtime/*.css` are imported; six have their classes in source markup. `relationship-panel.css` is the only one whose markup is generated at build. So **3 of the 97** are build-generated and must not be deleted. **Deletable ≤ 94**, and 94 is an upper bound, not an answer: I did not check the other 90 against every generator.

- **§CN29/§CN30 — build-generated classes, and the control caught 14 not 3.** `project-relations-to-dist.mjs` walks `dist/`, rewrites every html file and injects the panel classes; it writes via `writeFile` from `node:fs/promises`, which my first scan (keyed on `writeFileSync`) missed entirely. Control G now subtracts them. It found **14**, not the 3 I had identified by hand: the whole `.gb-relations-panel` family. Final: **242 orphans, of which 83 standalone and deletable**, 152 names inside live groups.
- **§CN30b — the control had to be moved three times.** First it ran before `standalone` existed (`NameError`), then before the subtraction (printed stale 256/97), then it asserted the wrong thing. It now runs after the split, subtracts, and asserts that nothing generated survives. Two iterations of "the check was checking the wrong moment" (§CN28, §CN30) — a gate can print plausible numbers that do not correspond to what it did.

- **§CN31/§CN32 — the recommendation nearly broke live styling, and the number is not settled.** 35 of the 83 standalone rules also appear in other selectors; **15 of them are ancestors** of live descendants (`.article-topline .msjline`, `.tldr-block h2`, `.tldr-list li strong`), so deleting the block would kill a live child's context. That invalidates "83 deletable".
- **Three numbers for one question, none proved:** 48 (exclude ancestors and every compound use), 66 (exclude ancestors plus explicit compound/group), 68 (exclude ancestors only, what the gate reports). The spread comes from whether context refinements like `html.dark .X` count as "the same rule" — an editorial call, not a technical one. **The gate stays at 68** because it is verifiable and conservative: it does not overstate safety. Exact count is the owner's decision.
- **§CN32b — seventeenth defect, the most instructive.** I produced three different numbers for the same question and was ready to call each one "the answer". One attempt returned **0** because I added an `elif` to code where `standalone` already meant "solo selector", so the branch swept all 83 into "ancestors". Fixed by reverting, not by patching around it.
- **Data path checked:** all 83 against 13.9 MB of JSON/YAML/MDX — one hit, `.astro-card-grid`, and it is config prose (`data/route-profiles/articles.json:45`), not a class.

- **§CN33/§CN34 — the whole `astro-*` family is build-only scaffold, not product css.** Went to make a concrete 228-byte deletion patch and checked the built product first: `src/styles/global.css` is linked by **0 of 85** page files, and **0** `astro-*` classes appear in any built HTML. `BaseLayout.astro:10` does import it, `BaseLayout` is used by 3 pages, and there is no inline `<style>` — so the file genuinely does not reach the reader. History settles it: the file was created by `336799fef` (2026-06-14) titled **"feat(astro): add build-only scaffold"**, in a commit that also touched deploy/indexnow/interactive-audit workflows and `.gitignore`. Its last change (5 Oct) predates the built pages (1 Nov).
- **§CN22 is void as a product claim.** "31 live, 13 dead of 47" — in fact **none of the 47 is delivered**. "Live" `astro-article__body` / `astro-author-card` / `astro-main` are scaffold classes: they exist while Astro components are assembled, and the shipped html carries `article-body`, `article-byline` instead. Whether to delete `.astro-eyebrow` is a source-hygiene question, not a product one.
- **§CN34b — nineteenth defect, and a different kind.** The previous eighteen were about counting; this one is about the **object**. I counted classes in a file nine times without once asking whether the file is delivered. "A dead class in a live file" and "a live class in an undelivered file" are different claims, and I kept making the first while stating the second.

- **§CN35/§CN36/§CN37 — delivery, checked by content not by import.** 51 css files, 47 delivered per `<link>`/dynamic load; four never reach the bundle (`lawson-article.css`, `premium-controls.css`, `SplitView.css`, `index.css`) and `journalEditorial.css` (6 of 88 classes present in shipped css), `graphics.css` (1 of 55), `reader-export.css` (6 of 19) are name coincidences, not bundling. **global.css confirmed undelivered by three independent checks.**
- **The split, from the gate: 218 orphans in delivered stylesheets (real work) and 24 only in undelivered ones (not a product finding).** Zero mixed. My hand count said 14/228 and the gate said 24/218 — **the gate was right**: I generalised from the 12 orphans I found in `global.css` to all undelivered files. First time in the slot that my check of the gate was the thing that was wrong.
- **Caveat:** "undelivered" is established against the built `dist` at anchor `b3b054c`. If production builds differently, the picture could differ; production is not reachable from this sandbox (`gb-is-my-strength.ru` returns 000).

- **§CN38 — reproduced from a clean clone, and four controls cannot fail.** Fresh `AuditRepo` clone at `4bf4290` + fresh product at `b3b054c31` gave the identical set: 242 / 83 / 68 / 218 / 24, all controls OK, exit 0. The script does not depend on my environment.
- **But on an empty product only A–D break** (BROKEN/DRIFTED). Controls **E, F, G, H return OK on zero** — "no overlap", "covers the list", "subtracted", "subset" are all trivially true when there is nothing to check. The gate still exits 1 because A–D catch it, but "eight controls pass" means less than I claimed: half of them prove nothing once A is broken. Recorded as a known limit, not fixed — E–H are only informative while A holds.
- **My own test was wrong first:** I ran the script from an empty dir without `PRODUCT_ROOT`, so it read the real `/tmp/gbs` and timed out at 300s. With the variable set it exits 1 correctly.
- **§CN39 — E–H fixed, not excused.** Four lines: each control now requires `have_input = len(classes) > 0`; H also requires `len(standalone) > 0`. On an empty product all eight now fail (was: four passed on zero), and the run prints `FATAL: no stylesheet yielded a single class` with the `PRODUCT_ROOT` it actually read. On the real product nothing moved: 242 / 218 / 24 / 83 / 68, eight OK, 71 passed / 0 failed.
- **`verify-all.sh` defaults to `/home/user/gbs`, not `/tmp/gbs`.** Without `PRODUCT_ROOT` it ran 8 of 71 and printed "8 passed, 0 failed, 55 not run". Correct behaviour — not-run is counted — but "0 failed" is easy to misread. Set the variable every time; I forgot twice and nearly blamed the gate for a timeout.
- **§CN41 — §CN34 是错的：我测交付时用的层，正是我自己宣布不可信的那个。** `migration/page-ownership.json`: 114 routes, **113 `owner: astro, status: production-dist`**. `copy-legacy-to-dist.js` skips exactly those, so the reader gets the Astro build, not the committed HTML. **52 of the 85 HTML files are covered by an Astro route.** My own §AW says it outright: the tracked `index.html` is "not the page".
- **Three of the seven `UNDELIVERED` names are delivered:** `global.css` (BaseLayout:10 → hard-texts/genesis-6, izbrannoe, updates — none has a committed HTML), `journalEditorial.css` (JournalEditorialShell:4 ← JournalLanding ← pages/journal/index.astro), `graphics.css` (G3*Panorama ← G3Dossier ← pages/journal/dossiers/g3/index.astro). §CN34 retracted; the 228-byte patch stays removed for a different reason.
- **§CN42 — recount: 242 / 0, not 218 / 24.** After removing the three names: 240 / 2. The last two (`genealogy-split-luke`, `-matthew`) are built by a template string in `.tsx` (`genealogy-split-${line.id}`), which control E cannot see because it reads only `.js`; `SplitView.css` is delivered via `GenealogyTree.tsx:16` → `SplitView.tsx:15`. Nothing is undelivered. 242 / 83 / 68 / 205 unchanged; **218 / 24 withdrawn**.
- **Open, not concluded:** `global.css` is linked, yet `astro-*` is nearly absent from the built chunks (2/48 by class share). What reaches the reader from it is **unmeasured**. Do not re-add the patch and do not claim the file is dead.
- **§CN41 is the twenty-fifth defect and the worst kind:** the wrong answer arrived from a source I had myself discredited, and it matched what I expected, so it raised no question.
- **§CN43 — three false orphans and a control that had been empty twice.** `finance-model.mjs:12` builds `g3g-${row.kind}` with kind in {positive, negative, total}, and `graphics.css:81-83` styles all three. **242 → 239.**
- **Control E was reading nothing.** `glob.glob("src/**/*.tsx")` is relative to the CWD, and the script runs from `evidence/` where there is no `src/` — so `js_built` was 0 in every run of the slot, including the one where three template-built classes sat in the list. Fixed to join `ROOT`; it now reports **263 js-built, 26 template prefixes**. A prefix match then over-matched (`series-` catching `series-card__badge`); both producers of `series-${...}` are a screenshot filename and a DOM id, so `series-` and `section-` are excluded and the boundary test rejects `__`/`--`.
- **Verified dead, kept:** `series-content`, `series-next-cta`, `series-next-cta-wrap` — zero occurrences in `src/`; the only mentions are audit scripts that assert their absence from the DOM.
- **Final numbers: 239 / 83 / 68 / 0. `UNDELIVERED` is now empty** — lawson-article, premium-controls and index contain no orphan. 8/8 controls OK on the real product, 8/8 fail on an empty one, 71 passed / 0 failed.
- **§CN44 — the "content check" in §CN36 proved nothing.** That metric was the share of a file's classes that also appear in other stylesheets. Control sample: `site.css`, whose delivery is beyond doubt (40 pages, a real `<link>`), scores **20 %** by it. So 6/88 vs 20 % is not evidence of non-delivery — it is the normal overlap for this set. `site.css` alone accounts for 201 shared names out of 964.
- **All four "unclear delivery" files are delivered:** `series-manuscript.css` by direct `<link>` in `AntisovetovPageHead:303`, `Genesis6ArticlePage:184`, `PastorSeriesArticlePage:184`, `pages/hard-texts/genesis-6:35`; `reader-export.css` via `ReaderActionsRuntime:39` (inside BaseLayout). With `journalEditorial` and `graphics` from §CN41, **all twelve files that §CN33–§CN36 called undelivered are delivered. None is.**
- **Twenty-ninth defect, the most instructive: I retracted a conclusion twice without checking the argument that upheld it.** §CN41 withdrew the 85-HTML scan and kept "class share" as support — a metric measuring something else under a right-sounding name. The name of a method is not evidence that it measures what it claims; a control sample is.
- **Still open, and not a delivery question:** whether the `.astro-*` layer inside `global.css` is dead in substance. The file is linked to three pages; no live `astro-*` occurrences exist in markup. Needs a build and a measurement.
- **§CN45 — `global.css` is not dead, and the open question never needed a build.** Of its 47 classes, **33 are assigned somewhere in `src/**/*.{astro,tsx,ts}`**; 14 are never assigned, and 12 of those were already counted as orphans. `.astro-main` is absent from the orphan list and rightly so: `BaseLayout.astro:70` defaults `mainClass = 'astro-main'`. Two classes my own scan missed (`astro-series-nav__dot--current`, `--past`) are built by a ternary at `ArticleLayout.astro:273` — the gate was right, I was wrong.
- **Thirtieth defect, and it is about wording, not tooling:** I twice wrote "needs a build", when the check is one set intersection that takes a minute. "Needs a build" sounded like an honest boundary; here it was an excuse, the same shape as "known limitation" in §CN38.
- **§CN46 — consolidated the section.** 37 parts (§CN0…§CN45) in 1152 lines; added a summary immediately under the `## §CN` heading so the answer comes before the detail. The heading keeps its original number 154, which is the first and wrong measurement — the path-of-the-number table explains it.
- **Two contradictions found while consolidating, both in DELIVERY.** It still said the real product gives "242 / 218 / 24 / 83 / 68" (line 322) and, in the section on what I do NOT claim, "what 218 orphans can safely be deleted". Both withdrawn numbers survived the earlier edits. Now: 239 / 0 / 83 / 68, and 239 − 68 = 171 = 149 in live groups + 22 needing a per-block decision.
- **Lesson worth keeping:** withdrawn numbers survive in the places that describe them, not in the places that prove them. I updated the proof and missed the prose.
- **§CN47 — audited the numbering of every line. One real gap, the rest imaginary.** `e517d21` is titled §CN40 but no such section was ever written; restored it from the commit body and marked its figures historical (242 / 218 / 24 are withdrawn). §CH 1-17, §CI 0-6, §CJ 0-8, §CN 0-45 — all continuous.
- **Why the false alarms:** §CH1-§CH9 and §CI/§CJ subsections use bold text (`**§CH1. …**`) rather than `###`, so a heading-only scan reported nine gaps that do not exist. Two conventions in one document; any link checker will keep misfiring until they agree.
- **Thirty-second defect, reporting again:** a section number in a commit message is a promise that the section exists. Check before committing, not eight steps later.
- **§CH consolidated** (17 parts): the gate was fail-open — with no product it printed "all runnable checks passed, 3 skipped" and seven PASS, silent about 49 checks that never ran. Fixed by `need_product`, arithmetic checking, fixtures for four parsers, mutation testing (§CH13 proved it can go red), and §CH14 — `PASS` here means **"the defect is still present"**, which the header never said. Verified now: 71/0/0/0 with the product, 8/0/0/55 without, and the text says "UNVERIFIED here, not confirmed". Figures 68/49 and 52 in §CH9/§CH11 are historical.
- **§CI consolidated**: 63 `NagornayaChast*Section*.astro` files that nothing imports; 62 of 63 match the published `MainShell` text verbatim, one differs by three tokens ("в этой статье"), and the shell version is the more precise one. Not a claim that they should be deleted.
- **§CJ consolidated**: two files with zero `src/` imports are each guarded — a workflow triggers on `BaptistyRossiiBody.astro` (22 286 b) and `owner-ui-regression-guard.js:120` asserts `PremiumControlAnchor.astro` exists. **The guard makes the dead file immortal**: deleting it turns the guard red. Contrast: the same workflow also lists two files that ARE imported.
- **Pattern worth stating once:** both lines exist because I checked a sample instead of the whole set (§CI4, §CJ4), and both report the same failure mode as §CN — a check whose result can be read the wrong way.
- **§AR…§CG consolidated** (50 sections, 2438 lines). Before consolidating I checked whether the recurring §BL failure (`the root HTML is a shadow of the delivered route`) had contaminated the findings: 22 mentions of HTML, 7 of "85", and **none of them carries a finding** — they are filenames, commit ids, and §AW/§BL/§BM, which are themselves the corrections.
- **§CN41 is a relapse, not a new lesson.** §BL established that the tracked HTML is not the delivered page; §BM calls itself "продолжение §BL, а не повторение". And I then built §CN33–§CN36 entirely on those 85 root HTML files. Same shape as §CN38→§CN43: the rule exists, I know it, and I still apply the old method because it is more familiar.
- **Most of the 50 findings are one form:** a check whose result cannot serve as evidence — verifying the wrong file (AW, BL), presence instead of value (BO), a rule that never runs (BI, BM, CD), a guard asserting something already wrong (BZ, CA), a counter taken on trust (BJ, CB, AS), a verdict lost on the way out (AM via `| tee`, AN, CF, CG).
- **Two findings I withdrew myself:** §BP (15 "search violations" were stale shadows, no finding) and §BL3 (ten "delivered" empty `alt` were never delivered). Withdrawing matters more than finding: a retracted claim does not reach the product as an allegation.
- **§CN49 — the report finally has an entrance.** 5584 lines, 87 sections, no map. Added "Как читать этот отчёт" at the top: routes by intent (2-minute decision → HANDOFF, product verdict → A–O, one command, a specific finding, defects in the product's tools, defects in mine, summary of each long line), plus the two things a reader must know first — PASS here means the defect is still present, and the intermediate §CN numbers must not be quoted.
- **The old lesson about "38 files and no entrance" was in line 20 of this very report**, which is the cleanest possible evidence that a written lesson does not prevent its own repetition.
- **HANDOFF's reading order was selling §BJ and §BK as live findings.** §BL had already recalculated both: ten "delivered" empty `alt` were never delivered, and the skip-link gap is 14 pages, not one shell. Both rows now carry the correction; §BP was already marked withdrawn.
- **A markdown defect I introduced and caught:** `| tee` inside a table cell breaks the row — escaped.
- **§CN50 — the whole session had been audited against an anchor, never against the live product.** Fresh clone of `main` @ `b84dafe93` (anchor `b3b054c31`, +71 commits): **66 passed, 5 failed**. None of the five means "fixed" — each prints *re-measure*, e.g. "the split changed — re-measure before quoting". That is a gate that cannot be read backwards.
- **Still true on `main` without any recount:** CSS orphans 239 / 83 / 68 (8/8 controls OK, classes 2943 → 2952 and **not one new orphan**), unreachable sections 63 / 321 008 b with 62 of 63, guard-on-dead-file OK, delivered-layer OK, RSS 82, "четыре главы" 2.
- **Two of my own errors, found by the check:** §BD says "56 addresses" — there are 56 *site occurrences* but **55 unique**, because `https://gospod-bog.ru/biografii/` is listed twice; the duplicate was never reported. And `git show <ref>:<file> | grep <cyrillic>` **loses the Cyrillic** — §CC looked fixed (0 matches) until the file was read through a redirect with `io.open(encoding='utf-8')`. A tool that reports "fixed" is the most dangerous kind, because the answer is pleasant.
- **§CN51/§CN52 — two findings closed by the product within 71 commits.** §BS: on the anchor all five `NagornayaChastNMainShell.astro` had `modified=1, published=0` (the "updated" slot carrying the publication date); on `main` all five are `modified=0, published=1`. §AM: 94 piped blocks, **1 without `pipefail` on the anchor, 0 on main**. Both gates now return non-zero *because the defect is gone* — `control C — BROKEN (0)` and `REFUSED: the expected unsafe block is not in tts-reader-polish.yml`. That is the §CH14 contract working: PASS means the defect is present.
- **A cross-line link I had not seen:** the wrong slot still lives in `NagornayaChastNSectionSummary.astro`, and all five of those files are unreachable (§CI's 63 orphans, 0 imports on both anchors). So §BS's fix **depends on §CI staying broken** — revive the sections and the defect returns.
- **Three findings still live on main:** publication-date-stated-twice (exit 0), one-map-skips-nine (exit 0, 113 pages / 19 without / 11 maps), and the census moved 409 → 474 checks with 64 unwired both times.
- **§CN53 — my run against main produced garbage and I nearly called it a fix.** `ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")`; I ran from the product dir without the variable, so the gate read `/tmp/gbs` — an anchor clone that no longer existed after the 14th recreation. Every field printed 0. Not an empty product: an absent one.
- **With `PRODUCT_ROOT` set on `main` `cca848269`:** 113 routes, 96 with a skip link, 17 without, **9 map routes without, 3 with**. On the anchor it was 1 with, 9 without. So §CE is **partially fixed** — `/karty/`, `/karty/avraam/` and `/map/` got links (commits b0130b92c, ec1984cea, b6c50b3f5). `control A — the split is real (1:9) : BROKEN` because the pinned ratio no longer holds. Correct behaviour.
- **Thirty-third defect, a repeat of the twentieth:** forgot `PRODUCT_ROOT`. Rule: when a gate prints zeros in every field, check what it read first — zero-as-value and zero-as-absent-input look identical.
- **§CN54 — wired the liveness table into HANDOFF (§1a) and verified every row by running the gate, not from memory.** On `main` `cca848269`: 66 passed / 5 failed, unchanged from `b84dafe93`.
- **Verified live:** §CN 239 orphans (classes 2943 → 2952, no new orphans); §CI 63 sections / 321 008 b; §BE 82 RSS items; §BD 56 site occurrences / **55 unique**; §CC 2; §BF 42 pages publish BreadcrumbList, control B "19 without, 23 with"; §CJ same two guarded orphans out of 72 total components.
- **Verified closed:** §AM (1 → 0 blocks without pipefail), §BS (5 pages modified=0, published=1), §CE partial (1 → 3 maps of 12).
- **A correction found while verifying:** the §CI heading says 63, but `guards-on-orphan-files.py` reports **72 components with no importer** on main. Different populations — 63 is the unreachable *nagornaya* sections, 72 is all orphan components. HANDOFF now says both.
- **§CN55 — compared the two orphan lists by name, not by count.** Equal numbers can hide a swap. Result: anchor 239, main 239, **239 common, 0 fixed, 0 new** — the sets are identical element for element. Over 70 commits the dead CSS layer has not moved by a single class.
- **Worth stating because six of the thirty-three defects were exactly this shape:** §CN37 (correct sum, wrong split), §CN41 (wrong layer under a right name), §CN44 (a metric that measured overlaps), §CN43 (242 containing three false orphans), §CN53 (zeros read as a product property), §CN38 (controls passing on zero). **An equal number is the most convenient reason not to check.**
- **§CN56 — wrote out the 68 instead of calling it 'an editorial decision' (third time).** `DELETABLE-68.md`: 68 classes, 80 rules, **8 925 bytes of rule bodies**. By file: `site.css` 51 rules / 5 053 b, then floating-cluster and highlights-runtime. Every row: class, bytes, selector.
- **Arithmetic reconciles with no double count:** 68 safe + 15 ancestors = 83 standalone; 83 + 149 in live groups + 7 `:is()` members = 239. The list is dumped from the gate and diffed against it — 68 in the document, 68 in the set, 0 missing, 0 extra. The ancestor rule was reimplemented verbatim and yields the same 15 exclusions.
- **Thirty-fourth defect, not in code but in willingness:** three excuses in a row — 'known limitation' (§CN38), 'needs a build' (§CN45), 'editorial decision' (§CN56) — one shape: calling work someone else's when it just was not wanted.
- **§CN57 — independent check with tinycss2 1.5.1 (a real parser, 6947 rules vs my flat 80) plus a 3063-file / 68.7 M-character sweep. The 68 stand:** 18 of them appear in `docs/`, `scripts/`, `research/` as traces of past decisions — never as an assignment.
- **Two errors of mine on the way, the second worse than the first.** I decided `SOURCES` did not cover `docs/` and logged it as a defect — wrong: the gate has a separate `everywhere` block that reads docs/scripts/research and always has. Then, on that false basis, I "fixed" the output line to 202 and presented it as a correction to 239 — also wrong: 239 and 202 are two different counters, both correct (`absent from every source` vs `absent from EVERY non-css file in the tree`). Both were in the gate all along.
- **Reverted the false edit.** Thirty-fifth defect: I found a defect that did not exist because I did not read my own script to the end. What saved it was running the gate and seeing both lines side by side — without the run, the edit would have shipped as a discovered bug.
### BD. Three CSS selectors that cannot match anything — one hides an element that does not exist (§CN13)

- **Found by** the §CN12 token-boundary fix, then checked through six independent paths (class attr, classList/className, setAttribute, bare string literal, JSON/frontmatter/content data, template concatenation) plus a seventh (no `@apply`, no Tailwind safelist, no generated markup). None of the three can appear.
- **`.quiz-score` is the sharp one.** `css/site.css` contains it **exactly once**: `.quiz-score{display:none;text-align:center;padding:12px 0 4px}`. No `display:block` counterpart and no other selector — nothing toggles it. The live sibling `.quiz-score-badge` has its own rule and is used, so the element probably renders and simply does not carry the base name.
- **`.work-title`** is a dead member of a live group: `.manuscript-table em[lang=en], .work-title em, .work-title-original{…}`. The group fires through `.work-title-original` only. A rename that left the old name in the selector.
- **`.quiz-source`** has no rule of its own in either `css/site.css` or `css/floating-cluster.css`; only `.quiz-source-ref` does. Dead selector, not dead block — the fix is deleting a name from a list, not deleting a block.
- **History:** `.quiz-score{}` arrived in `5a2782091`, `.quiz-score-badge` earlier via `d6af0f206` ("chore: update from zip archive"). Different sources, different times, both kept.
- **Not claimed:** that this is a bug (the `display:none` may be a leftover state), or that removing the blocks is safe — `.work-title em` and `.quiz-source` sit inside live groups, so the edit is a name, not a block.

- **§CN14/§CN15 — a seventh path, and the quiz is built by runtime.** `.quiz-wrapper` comes from both markup (`DiotrophesDraft.astro:465`) and `src/runtime/article-quiz.js:68`; the runtime builds 15 quiz classes, so §CN13's six paths missed a seventh: `className =` / `classList.add`. That path explained `.quiz-score` — the element was renamed to `quiz-result-badge` (line 105: `className = 'quiz-result-badge quiz-score-badge'`, where only the second name has a rule) and the `display:none` rule survived from the old scheme. Two more names never got rules: `quiz-result-copy`, `quiz-result-badge`; `gb-quiz-host` is a flag, not styling.
- **Applied the seventh path to all 162 and it moved nothing** — 263 js-built classes, **0 overlap**. The control is now permanent (control E): the path works, and it cannot add anything, because a class JS assigns is always a string literal the substring scan already sees. **162 is exact under the stated definition**, not a lower bound. The one assumption left is a class arriving from outside the repository (CMS/API), which is not statically checkable.

### §CN58 / §CN58b — согласованность чисел, проверенная машиной

Семь раундов правок по одному документу оставили три несогласованности; ещё две машина нашла сразу. Оба места с 242 (§CN42, «Что уцелело») утверждали «**верно**» про число, снятое §CN43 — противоположный смысл. 205 было производным, гейт дал 202 при 239. Скрипт `evidence/doc-number-consistency.py` сверяет все документы разом; три его собственных дефекта найдены мутацией. Коммит `37f0713`.

### §CN59 — §CI подтверждён независимо; шесть секций держат регрессионный тест

63 файла, 0 импортов, проза не потеряна (ни одно слово секции не отсутствует в MainShell). **Но `nagornaya-epistemic-ui-regression-test.js` читает 6 секций** и требует те же блоки, что в MainShell — проверено исполнением: удаление роняет тест с `ENOENT`. `guards-on-orphan-files.py` этого не видит (ищет пути в конфиге, а не в теле теста) → новый `evidence/ci-sections-held-by-test.py`. Сборка недоступна: Node 22.22.3 < 22.23.4. Коммит `e2c0d1b`.

### §CN60 — §BD подтверждён; 23 одобренные статьи отсутствуют в llms.txt

8 серий / 54 части, 31 в llms, 23 отсутствуют (18 — три серии целиком: genesis-6, teen-double-life, apostasy-series), все 23 в sitemap. Поправка: 56 — вхождения при 55 уникальных (`/biografii/` дважды). Главное: по всем `editorial-metadata-review-decisions` одобрено 48 маршрутов, **23 из них не в llms.txt**. `dzhon-gill-chast-4-ekzeget` не названа нигде. Скрипт `evidence/llms-txt-owner-approved-missing.py`. Коммит `097b29d`.

### §CN61 — §BE подтверждён: не дельта, а схлопывание дат

Десять статей «Баптистов России» имеют на страницах разные даты (1–10 июня), в фиде все — `17 Jun 2026`. Причина: фид читает `observations.searchPublishedAt`, а не `editorialPublishedAt`; **43 записи имеют оба поля, все 43 расходятся**. Одну дату в фиде делят 17 маршрутов, другую 11, третью 10; **14 текстов несут по 6 дат**. Единственная `approved` запись (`owner-reviewed-editorial-decision`) тоже расходится. `inconsistent-needs-review` — 42 из 43: помечены и оставлены. Скрипт `evidence/one-text-seven-dates.py` (173 даты, мутация 173→172). Коммит `4ee459e`.

### §CN62 — §BF подтверждён: 42 разметки, 23 видимых, 19 без крошки

Воспроизведено на 55 tracked `index.html`. Три моих промаха: комментарий `<!-- JSON-LD … BreadcrumbList -->` как «видимая крошка»; `aria-label` вместо разметки; **боковое меню серии, принятое за путь** — у `/nagornaya/chast-1/` «Часть I» в меню ведёт на `/nagornaya/chast-2/`. Был в шаге от отзыва верной находки. Своя проверка «кликабелен ли родитель» дала 29 из-за относительных ссылок (`../../biografii/`); после `urljoin` — **6**. §BF строже и верен. Скрипт `evidence/crumb-path-must-be-rendered.py`. Коммит `667be62`.

### §CN63 — §CC подтверждён: глава I с тремя статьями не описана

Данные (`baptistSeriesConfig.ts`): 4 главы, 9 статей, глава I «Рождение братства» — **3 статьи, самая полная**. Статичный список «Какие узлы уже обеспечены материалом» называет II, III, IV → покрывает **6 статей из 9**. Ни один заголовок из данных литералом в `.astro` не встречается — все приходят из `chapter.title`, поэтому §CC видел «I — ноль» и не видел, что так у всех четырёх. Скрипт `evidence/book-chapters-data-vs-prose.py` (мутация 3→4, 6→9). Коммит `2abb6a4`.

### §CN64 — §CE: не 1:10, а 1:1 — восемь «карт» это заглушки

Восемь из десяти `/karty/<name>/` рендерят `KartyHoldingPage` (`data-content-status="temporary-placeholder"`, «Карта временно снята с витрины»). Живых карт **две**: `avraam` (skip-link есть) и `ishod` (**нет ни одного** при наличии `<main class="map-document">`). Раскол настоящий, но 1:1. Плюс: собранный `karty/*/index.html` от 27 июля при исходниках от сентября — проверять доступность по нему нельзя. Скрипт `evidence/maps-live-versus-placeholder.py`. Коммит `0ea99c1`.

### §CN65 — три решения переведены в проверенные патчи

`evidence/patches/`: **0001** `ishod` skip-link (38 строк, блок у `avraam`, цель `#stage` есть) → `skip-link=True`; **0002** 23 одобренные статьи в `llms.txt` (56→79 вхождений, `absent: 0`); **0003** удаление CSS (−118 строк, 8 файлов). Исполнитель 0003 соврал трижды: не заходил в `@media` (там 26 из 80 правил), `TypeError` на рекурсии, 7925 вместо 8925. Главное: **68 класса в документе ≠ 68 удаляемых** — 30 делят правило с живым селектором, реально снимается **38 классов / 7925 b**, гейт `239 → 201` и говорит `DRIFTED`. Коммит `57633b3`.

### §CN66 — уточнение: 68 класса все мертвы, «30 смешанных» — композиция

`alive()` по полному markup (814 файлов, 9,0 M) на всех 68: **живых 0**. Гейт прав. «Смешанные» 18 правил — не список `.a,.b`, а **композиция** `.a .b`: мёртвый `-title` вложен в живой `resume-list-item`. Удалять можно, но это вырезание части селектора, а не правила. Исполнитель честно печатает `KEPT N mixed`. Дефект 61: назвал форму по первому сходству. Коммит `8f3ffc1`.

### §CN67 — четвёртый патч отменён: критерий снёс бы build-generated панель

Критерий «в каждой части селектора есть класс, которого нет в источниках» дал **285 правил / 29 750 b** — и включил 52 правила `relationship-panel.css`: класс `gb-relations-panel` **внедряется сборкой** (`scripts/check-engine-contracts.js:344`), гейт его вычитает как `build_generated`, а мой новый скрипт — нет. Дефект 62: построил второй детектор, не переиспользовав защиту первого; новый слабее. Остановило чтение вывода, не мудрость. Четвёртого патча нет; в силе три из §CN65. Коммит `ad1db95`.

### §CN68 — патч 0004 с вычетом build-generated: 239 → 161 сирот

Гейт строил `build_generated` из одного скрипта; собрал из **всех 30** `scripts/*.mjs|js` с `class=` → **573 класса** вычтено. `relationship-panel.css` 52→9 правила, `gb-relations-panel` снова `alive=True`. Применено: **11 файлов, −632 строки**, гейт **239 → 161**, контроли A–H зелёные. Документ `DELETABLE-68` называл 80 правил / 8925 b — фактически **239 / 24 159 b**; расхождение в критерии (не считал `.live .dead` и три файла вне восьми). Дефект 63: назвал «205» на глаз в том же абзаце, где обещал не предполагать; измерено — 46. Коммит `c2c399b`.

### §CN69 — §CI закрыт: патч 0005, 63 секции удалены, тест сведён к MainShell

Все шесть маркеров (`matthew-luke-observation-matrix`, `ipsissima-vox-models`, `sermon-identity-models`, `Авторские статьи в TMSJ`, `part4-green-model`, `part4-thomas-model`) уже в MainShell — секции были вторым экземпляром. `0005`: 64 файла, −2246 строк; пары `['p1main','p1section']` → `['p1main','p1main']`, ни одно утверждение не потеряно. Прогон: тест зелёный, §CI 63→0, held 6→0, ссылок 0. Дефект 64: «удалить проверку» и «удалить дубликат объекта» в диффе одинаковы. Пять патчей готовы. Коммит `e7c50f7`.

### §CN70 — патчи стопкой: 0004 конфликтует с 0003, остальное сочетается

`0001+0002+0003+0004` → `patch does not apply` в `css/floating-cluster.css`; `0001+0002+0004+0005` → **77 файлов, −2878 строк**. Совместно проверено: epistemic-тест зелёный, сироты **239→161**, `SAFE TO DELETE` 68→26, `ishod skip-link=True`, одобренные вне llms **0**, §CI **0**. Дефект 65: «самодостаточен» ≠ «сочетается» — проверил бесполезное свойство. Раскладка: 0004 включает 0003; есть `ALL-4-COMBINED.patch`. Коммит `b8d05bb`.

### §CN71 — §BH подтверждён: три поля publication не читает никто

`avraam` и `ishod`: `llms: false` при `status: ready`, но `llms.txt` их публикует (строки 79–80). `ishod`: `hub: withheld` при `ready`, хотя `KartyHoldingPage` для таких бросает исключение. Сверх §BH: `publication.indexable|sitemap|llms` — **0 читателей** в дереве, читается только `pagefind`; `sitemap.xml`/`llms.txt` закоммичены руками. Валидатор `validate-map-routes.js` для `ready` требует три поля из четырёх — `llms` в списке нет, поэтому `✅ 11 route file(s)`. Патча нет: неизвестно, что правда; сначала дополнить валидатор. Коммит `9cd72cb`.

### §CN72 — §BI/§BJ перепроверены; в `audit-pro.js` два определения «декоративного», и действует слабое

**Подтверждено.** §BI: классификатор из репозитория — authoritative **0**, не authoritative **104**, без профиля **0**; правило `search-title-h1-drift` выполняется на пустом множестве, файл печатает `✅`. §BJ: `G74` читает `htmlPages` = `sourcePages` = **52 корневые тени**; `dist` в `check-data-consistency.js` упомянут один раз — как пропускаемый каталог; гейт стоит **до** сборки (`deploy.yml:152` против `:161`), `dist/` в `.gitignore`.

**Поправка к моему же §BI.** Предикат правила — `item.type === 'article'`. Из «5 подлинных» расхождений тип `article` у **3** (`kod-da-vinchi`, `chast-2`, `chast-3`); `nagornaya/istochniki` и `nagornaya/nakhodki` — `reference`, правило их не проверяет никогда. Из «5 структурных» — **ни одного** `article`. Структурных расхождений **внутри области действия** правила ноль, а не пять.

**Новое (дефект 67).** В том же файле `G57` (`audit-pro.js:2741`) определяет декоративное как `alt="" AND (aria-hidden="true" | role="presentation")` — это верное определение. `G74` (`:3266`) отменяет его: `if (!alt) continue; // empty alt = decorative`. На популяции самого файла: **421 `<img>`, `alt=""` у 41, маркеров — 0**. Строгая клауза не отвергла ничего ни разу. Исполнением: `alt=""` → 0 offenders, `alt="photo.jpg"` → 1. На доставляемом слое дополнительно **39 картинок с `alt={выражение}`** (значения в данных непустые), которых `G74` не увидит никогда — его регулярка требует кавычку.

**Воспроизведение.** `evidence/one-definition-of-decorative-two-policies.py` → `.txt`; контроли A–D; мутации 3/3 → exit 1, база 0. Коммит `58db847`, комментарий #609 `7503935147`.

**Патча нет.** Правка в `audit-pro.js`, а он читает тень: чинить правило, не переведя проверку на доставляемый слой, — значит починить не то (§BL). Порядок «сначала слой, потом правило» — решение владельца.

### §CN73 — §BL подтверждён; ноль держится не ownership-правилом, и под охраной мёртвая ветка

**Подтверждено.** 114 маршрутов / 113 `astro` / 1 `built-app`; `shouldSkipLegacyFile` (`copy-legacy-to-dist.js:151`) пропускает astro-маршруты; `deploy.yml:444` публикует `path: dist`; корневых теней 55, из них **52** astro — число §BL верно.

**Поправка 1.** Правило исполняется на **51** маршруте, не на 52: `/rodosloviye/` не обходится вовсе (её каталога нет в `PUBLIC_DIRS`), `/` идёт отдельной веткой.

**Поправка 2, главная.** В здоровой сборке тень не попадает в `dist` — верно, но **не благодаря ownership**. Главную защищает `fs.existsSync(distIndex)`, а `astro:build` = `dist:clean` + сборка `src/pages/index.astro`, поэтому `dist/index.html` есть всегда. Доказано двумя прогонами настоящего копировщика, различающимися только одним файлом: **1083 → 1084**, во втором случае `index.html → index.html` доставлен.

**Дефект 68.** Ветка под этой охраной подписана `// root index.html is public and not Astro-owned yet.` Реестр говорит `owner: astro` с **2026-06-18** (`6430aaea1`); комментарий введён **2026-06-14**. Единственное объяснение, почему охрана нужна, ложно пять с половиной месяцев.

**Не тихая порча:** `visual-parity-contract.js:50` требует в `dist/` маркер `h-hero-title`, которого в тени нет (`0`), и `deploy.yml:200` стоит после сборки — деплой упадёт, а не опубликует.

**Воспроизведение.** `evidence/ownership-comment-outlived-the-ledger.py` → `.txt`; контроли A–D; мутации 3/3 → exit 1, база 0.

**Патча нет.** Правка — одна строка комментария, но она не самостоятельна: ветку либо удаляют, либо называют аварийной и объясняют, когда `dist/index.html` может отсутствовать. Выбор владельца. Коммит `09f7655`, комментарий #609 `7504018321`.

### §CN74 — §BM подтверждён по механизму; «alt на dist нигде» неверно, и число неназванных другое

**Подтверждено построителем корпуса:** `sourcePages 52`, `distOnly 61`, `productionRoutes 113`; `continue` на `audit-pro-source-corpus.js:93`. Потребителей `.distOnly` в дереве — **4**: три в тесте, один в `audit-pro.js:182` (та самая `R.note` «delegated to mandatory production contracts»). Ни одного checker.

**Поправка 1 (§BM6 неверен).** «Alt на dist не проверяется нигде» — вывод из grep по двум файлам. Контрпример: `lot-publication-browser-contract.mjs:236` проверяет `alt` для `/articles/lot-i-sodom/`, маршрут dist-only (тени нет), и запускается через `interactive-audit.yml` — cron `30 3 * * 1` и push в `main`. Проверяется **один** из 61.

**Поправка 2 (другое число).** §BM называет 96 неназванных из 113. По всем **305** node-скриптам, которые вызывают 86 workflow-файлов: из 61 dist-only **30** названы, **31** — ни одним. Медиана источника у неназванных — **1 648 слов**, максимум **5 031**.

**Оговорка.** «Named» ≠ «проверен»: 30 — верхняя граница покрытия, 31 — нижняя граница непокрытия.

**Воспроизведение.** `evidence/half-the-routes-nobody-names.py` → `.txt`; контроли A–E; мутации 4/4 → exit 1, база 0.

**Патча нет:** закрытие — перенос свода с `sourcePages` на доставляемый слой плюс постраничное утверждение для 31 маршрута. Архитектурное решение владельца. Коммит `7287b8c`, комментарий #609 `7505051993`.

### §CN75 — §CD подтверждён, но в компонентах; страниц 20 из 113, и правил два

**Воспроизведено точно (§CD1):** `.astro`-компонентов с `og:image` — **51**, с `og:image:alt` — **38**, без alt — **13** (11 `baptisty-rossii` + 2 `karty`).

**Но это единица каталога, а не сайта.** На доставляемом слое: маршрутов с `og:image` — **113**, с `og:image:alt` — **93**, без alt — **20**. Два компонента `karty` обслуживают **девять** маршрутов (`/karty/` + 8 заглушек через `KartyHoldingPage`), поэтому 11 + 9 = 20.

**Второе правило, которого §CD не увидел.** `scripts/lib/seo-route-contract.js:25,:104` требует `og:image:alt`/`twitter:image:alt` **только** при префиксе `/journal/` — это **3** маршрута. Плюс G111 с `404.html` — 1. Требование несут **4 из 113**. Оба правила устроены одинаково: свой префикс, остальное не моё.

**20 делятся надвое, и довод §CD к девяти не применим:** 11 baptisty — уникальные архивные фото (`archival-01…10`), 9 karty — **один** `og-karty-1200x630.webp` десять раз.

**Мутации предмета** (клон, с восстановлением): `og:image:alt` в `KartyHoldingPage` → 12 вместо 13, гейт `FAIL`; подмена `og:image` у части baptisty на карту → 10/10, гейт `FAIL`. Дерево чистое.

**Оговорка:** попытка «мутировать отключением проверки» прошла с exit 0 — и правильно: отключение проверки мутацией не является. Мутация меняет предмет, а не проверку.

**Воспроизведение.** `evidence/twenty-pages-no-alt-and-two-exclusive-prefixes.py` → `.txt`; контроли A–E.

**Патча нет:** конвенция для 11 уникальных карточек не решена (а 9 карт делят одну обложку и требуют другого решения). Решение владельца. Коммит `8f0dc73`, комментарий #609 `7506236460`.

### §CN76 — §CB подтверждён; «мёртвая строка» стоит на живой панели, доставляемой на 68 маршрутах

**Подтверждено.** Реестр — 6 строк, контракт — 7 пар руками, импортов писателя в контракте **0** (три вхождения подстроки — имена файлов отчёта). Расхождение в обе стороны: `#mobSettingsBtn`, `.mobile-top-bar [data-gill-marginalia-open]`.

**Поправка (§CB4).** «`#mobTocBtn` не рендерится нигде, остальные пять разрешаются» — верна первая половина. На доставляемом слое: `mobTocBtn` — **0** маршрутов, `seriesTocOverlay` — **68**, `partTocOverlay` — 73, `mobPartTocBtn` — 68. Строка ведёт на **живую** панель.

**Панель достижима без триггера:** `floating-cluster-controller.js:1762` — `#backToSeries` открывает её с `mobTocBtn || mobPartTocBtn`. Рендерится (`GillPartTocOverlay.astro:48`), в доставляемом слое есть.

**Три носителя одного отношения** — реестр, контроллер, контракт — каждый хранит свою версию; отношение живо третьим носителем, а не согласием первых двух.

**Воспроизведение.** `evidence/registry-row-cannot-bind-on-live-panel.py` → `.txt`; контроли A–E.
**Мутации предмета:** `id="mobTocBtn"` в баре → 0→68, `FAIL`; переименовать `seriesTocOverlay` → 68→0, `FAIL`.

**Две мои ошибки, записаны:** (1) первый обход слоя ловил только относительные импорты → ноль по всем пробам, едва не записал «панель не доставляется»; (2) два прогона мутации без `PRODUCT_ROOT` читали не тот корень.

**Патча нет:** удалить строку из реестра или добавить `mobTocBtn` в разметку — это решает, кто объявляет отношение (писатель или разметка), и заодно судьбу контракта. Решение владельца. Коммит `f3423bf`, комментарий #609 `7508268222`.

### §CN77 — «approved» в реестре дат означает две вещи, и дата не совпадает со страницей на 24 из 48

**§BU не нашёл владельца — он есть.** `data/editorial-metadata.json` объявлен источником даты: `projectRegistryToDist` пишет `editorialModifiedAt` в JSON-LD, `article:modified_time`, видимый дейтлайн, `search-manifest.json` и `<lastmod>`.

**Файл ≠ то, что читает продукт.** В файле **43** записи (42 `inconsistent-needs-review`, 1 `approved`). `readRegistry()` отдаёт **78**, все `approved`: 9 леджеров, **48** изменений, `records[route] = {...record, ...change.to}` (`editorial-metadata-review-decisions.js:89–92`). Арифметика: 43 + 35 supplements = 78; 48 переписаны.

**Единственное утверждение леджера** — «кончается на approved» (`:83–85`). Со страницей значение не сверяется нигде.

**Замер** (календарный день UTC+3, 48 маршрутов): реестр совпадает со страницей — **24**, расходится — **24**; `searchModifiedAt` ≠ страница — 24; `sitemapLastmod` ≠ страница — 37. Худшее — 59 дней (hermenevtika).

**Честная граница.** Это почти тот же набор, что у §BU: `page != manifest` 24, `page != registry` 24, 23 общих. Новое не число, а место — реестр объявлен главным, помечен `approved` и перезапишет страницу.

**`--check` печатает «structurally and semantically complete», exit 0** — при 42 «inconsistent» в файле и 24 неверных датах.

**Воспроизведение.** `evidence/approval-recorded-a-date-the-page-never-shows.py` → `.txt`; контроли A–E.
**Мутации:** heart-леджер `to:=from` → 24→25; все решения := дата страницы → 0, контроль D `FAIL`, exit 1.

**Две мои ошибки:** `msk()` не разбирал `+03:00` (25 вместо 24); блок сравнения с §BU считал в другой единице (47 против 24) — успел написать «больший набор» до проверки.

**Патча нет:** развести два смысла `approved` или сверять `to` со страницей в леджере. Первое меняет схему (78 записей), второе — процесс ревью. Решение владельца. Коммит `5a11025`, комментарий #609 `7509709280`.

### §CN78 — §BX подтверждён; рядом второй хаб, считающий одну книгу дважды

**§BX воспроизведён посимвольно.** `Genesis6Hub.astro:19` — «девять частей и два экскурса»; счётчики вычисляются: 6 разборов, 5 в плане, `GENESIS6_TOTAL_MIN` из тех же 6. Данные: 6 записей, 2 с `tier: satellite` → **4 части**. «Девять» ≠ 6, ≠ 4, ≠ 6+5=11. `series.json` держит `n` = `[6,"6A","6B",7,8,9]` — int и str в одном поле.

**Второй случай, найден при замере.** `/baptisty-rossii/` рейл: **«9 частей + справочник»**, а на странице карточки **Часть 1…10**, и **десятая — «Справочник»**; проза «Все десять частей». Справочник посчитан дважды: он и в десяти, и сверх девяти.

**Пятьдесят вторая форма.** Одна сторона вычислена и доказуемо верна, другая — литерал, который никто не пересчитывает. Противоречие внутри одного блока, внешний источник не нужен.

**Воспроизведение.** `evidence/hub-states-its-size-twice-and-both-cannot-be-true.py` → `.txt`; контроли A–F.
**Мутации:** kicker := `четыре` → exit 1; рейл := `10 частей` → `consistent=True`, exit 0; удалить карточку 10 → `consistent=True`, exit 0.

**Три мои ошибки:** `planned` считался подстроками (10 вместо 5); регулярка карточек видела 6 из 10; контроль F требовал строку «9 частей» и падал на **исправленном** рейле — переписан на инвариант.

**Патча нет:** заменить литерал на вычисление; но у kicker'а нет источника для «девяти» — это вопрос замысла серии. Решение владельца. Коммит `a4de735`, комментарий #609 `7522280112`.

### §CN79 — §BY подтверждён: «120+» доходит до главной; контракт держит обе стороны и не считает

**Строка шире, чем в §BY.** На якоре **21 вхождение в 11 файлах** (у §BY 20/10); лишнее — `home/HomeSections/Publications.astro`, то есть **главная**. Обещание не принадлежит серии.

**Три числа:** проза 21; страница `/nagornaya/istochniki/` (`h1` «Источники серии», 10 секций, `<table>` 0) — **9 работ** на 4 доменах; реестр `data/nagornaya/source-registry.json` (`scope: nagornaya`, reviewed 2026-07-22) — **3 источника, 6 claims**. Числа 120 нет ни в одном.

**Чего §BY не увидел.** `scripts/nagornaya-source-integrity-regression-test.js` в одном файле читает **и реестр, и страницу**, проверяет страницу по реестру вплоть до `pp. 49–68` Грина — и **не содержит ни строки о количестве** (`sources.length` — 0). Механизм держит оба значения и не спрашивает.

**Пятьдесят третья форма.** Обещание полноты без носителя, при том что носитель построен и соединён с обеими сторонами. Владелец назначен, соединение проложено, вопрос не задан.

**Воспроизведение.** `evidence/nagornaya-120-sources-claim-vs-listed.py` → `.txt`; контроли A–F.
**Мутации:** +10 работ на страницу (9→19) → exit 0; стереть строку → 0 вхождений, A `FAIL`, exit 1.

**Две мои ошибки:** `t.me` попал в счёт работ (10 вместо 9); контроль F считал «120» отсутствующим, а оно есть как `{0,1200}` в регулярке.

**Патча нет:** снять число с 21 поверхности или завести полем в реестр. Второе меняет схему и требует решения, что считается источником. Решение владельца. Коммит `b0fb5b2`, комментарий #609 `7523029449`.

### §CN80 — §BZ подтверждён; страж закрепляет 1 из 33 и стережёт константу, общую для всех

**Механизм.** `floating-cluster-controller.js` считает видимый процент серии из трёх `<body>`-атрибутов (`done-min`, `part-min`, `total-min`). Атрибуты несущие.

**Две поправки к §BZ.** (1) Атрибутов **33**, не 30: лендинг несёт свою тройку `done=0 part=0 total=229`. (2) Страж закрепляет **не «1 из 30», а константу, общую для всех** — `229` это `total`, одинаковый везде; `done-min`/`part-min`, единственные различающиеся, в аудите — **0 совпадений**.

**Страж читает оба файла и не сверяет их:** `flatConfig` → один `mustContain` про 229; `sovetskaya-noch/index.astro` → `mustNotContain('document.getElementById')`, не про числа.

**Сегодня ошибки нет:** пары `(done, part)` согласны **10/10**; конфиг арифметически верен (`done[i]==sum(part[:i])`, `sum(part)`=229). Находка латентная.

**Пятьдесят четвёртая форма.** Страж не «уже́», а **слеп по построению**: проверяемое значение одинаково везде, где могло бы различаться. Два `mustContain` про минуты делают отсутствие сверки невидимым.

**Воспроизведение.** `evidence/progress-attrs-hand-typed-and-one-of-thirty-guarded.py` → `.txt`; контроли A–E.
**Мутации:** `done` 55→56 на странице → 9/10, E `FAIL`, exit 1; `part` 24→25 в конфиге → B `FAIL`, exit 1; убрать тройку с лендинга → C `FAIL`, exit 1.

**Две мои ошибки:** брал `slug:` из конфига (поля нет, ключ — имя записи) → E дал 0/0; контроль C считал только части и пропустил удаление тройки с лендинга.

**Патча нет:** рендерить атрибуты из конфига (он уже держит все) + сверка страницы с конфигом в аудите. Меняет 10 страниц и скрипт. Решение владельца. Коммит `1e7dff1`, комментарий #609 `7525595244`.

### §CN81 — §CA подтверждён арифметикой: у виджета нет входа, способного его изменить

**Воспроизведено.** `floating-cluster-controller.js:2842–2844` считает `seriesPc` из трёх атрибутов; `:2845–2852` пишут его в `#gbs2Pct` и `#gbs2Ring`. Лендинг: `done=0 part=0 total=229` → `pct*partMin/100` = 0 для любого `pct`; множество выходов на 0…100 — **`[0]`**.

**Контраст.** Та же формула на части (55/21/229) даёт **10 различных значений**. Десять частей несут `part-min` `[17,24,25,18,21,23,28,27,26,20]` — все ненулевые. Серия учит, что виджет следит; ровно на одном маршруте он не может сдвинуться.

**Маршрут читаемый:** `data-pagefind-body` есть, `<article>` 1, абзацев 17. 0% законен — незаконно **рендерить кольцо** при нулевом входе.

**Страж:** `audit-pro.js:4498` — три проверки на **наличие** атрибута через `\d+`; «0» — совпадение. Ни одно правило не делит ни на что.

**Пятьдесят пятая форма.** Не согласие двух чисел, а **выражение, алгебраически не зависящее от своей переменной**.

**Воспроизведение.** `evidence/landing-progress-pinned-to-zero.py` → `.txt`; контроли A–E; G57 цитируется **из файла**, а не из моего представления.
**Мутации:** лендингу `part-min="18"` → `[0…8]`, B `FAIL`, exit 1; убрать кольцо → A `FAIL`, exit 1.

**Две мои ошибки:** искал `data-pagefind-body` в `pages/`, а он в body-компоненте; трижды не воспроизвёл регулярку G57 из-за экранирования (§CA9 предупреждал) — теперь читаю строку из продукта; осталась старая строка присваивания → `NameError`.

**Патча нет:** не рендерить кольцо при нулевой части, либо дать лендингу его собственный `part-min`. Первое честнее. Решение владельца. Коммит `0e71b41`, комментарий #609 `7525829801`.

### §CN82 — §CF подтверждён и расширен: не один слепой канал, а двухуровневая отчётность

**Механизм.** `note()→info` (`:136`), `warn()→warnings` (`:135`), `err()→errors` (`:133`); вердикт — `process.exit(R.errors.length ? 1 : 0)` (`:4792`). `info` и `warnings` не читаются. Тот же объект владеет падающим каналом — значит выбор, а не ограничение.

**Поправка к имени.** §CF называет проверку «G57»; в файле это **G90** `ogImageHeroAlignmentGuard` (её собственный комментарий). G57 — другое правило (`imageDimensionsCLSGuard`).

**Масштаб:** `R.note` — **17** вызовов, `R.warn` — **61**, `R.err` — 168. **78 находок** структурно не могут провалить прогон.

**Расхождение сегодня то же:** 51 компонент с `og:image`, у 25 есть LCP-сигнал, 19 выровнены, **6 расходятся** — те же шесть, что в §CF. Канал использован и молчит.

**Шестьдесят первая форма.** Двухуровневая отчётность: 78 находок отправлены в канал, конструктивно отделённый от вердикта, поэтому вопрос «сколько из них настоящие» внутри продукта задать нельзя.

**Воспроизведение.** `evidence/guard-that-can-see-and-not-say.py` → `.txt`; контроли A–E.
**Мутации:** `note()→errors` → A `FAIL`, exit 1; `R.note→R.err` в G90 → B `FAIL`, exit 1; выровнять один из шести → 5 расхождений, exit 0.

**Патча нет:** либо перевести 17 `R.note` в `R.err` там, где находка — нарушение, либо объявить `info` «наблюдениями без обязательств» и сказать это над G90. Политика, не исправление. Решение владельца. Коммит `003b926`, комментарий #609 `7525958568`.

### §CN83 — §CG подтверждён; проверка не может сравнить и по правильному файлу

**Слой 1 — адрес.** G103 читает `AGENTS.md`: строк `AGENTS-r` там **0**, регулярка (взята из продукта дословно) → `null`, ранний `return` на каждом прогоне. В `AUDIT_HISTORY.md` их **95**, та же регулярка даёт `r212 = «164 passed»`.

**Слой 2 — единица, и он переживает исправление пути.** Проверка считает **вхождения** `R.ok(` (160), а `R.passed` растёт на каждой итерации; **117 из 160** вхождений стоят в телах циклов. *(Поправка к §CG4: 117, не 51.)* Величина не того рода — сравнение невозможно по существу.

**Слой 3 — канал.** `R.note`, не `R.err` (§CN82).

**Шестьдесят вторая форма.** §CB — адресат, §CF — канал, §CN83 — **единица**: проверка объявлена проверяющей и не может произвести сравнение ни при каком входе.

**Что не измерено.** Расходится ли changelog с кодом — **не измерял**: инструмент не работает, утверждать нельзя. 164 в r212 не оспариваю.

**Воспроизведение.** `evidence/changelog-guard-reads-the-wrong-file.py` → `.txt`; контроли A–E; регулярка **вынимается из исходника**.
**Мутации:** перевести на `AUDIT_HISTORY.md` → A `FAIL`, exit 1; дописать строку `AGENTS-r244` в `AGENTS.md` → B `FAIL`, exit 1.

**Патча нет:** путь — одна строка, но она **включает** проверку, которая сразу сравнит 160 вхождений с 164 результатами и выдаст ложное расхождение. Порядок: сначала `R.passed`, потом путь. Решение владельца. Коммит `f5a0f5e`, комментарий #609 `7526007296`.

### §CN84 — §CJ подтверждён: два мёртвых компонента под охраной, охрана делает их бессмертными

**Посылки.** `BaptistyRossiiBody.astro` (22 286 b) — **0 импортёров**; `PremiumControlAnchor.astro` (985 b) — **0 импортёров**.

**Охрана.** `vosk-loader-failure-state.yml` перечисляет мёртвый компонент **дважды** (`paths:` `pull_request` и `push`); `owner-ui-regression-guard.js:120` — `mustContain(...'data-pc-anchor'...)`, и `mustContain` **читает файл с диска** (удаление покраснит guard).

**Контраст.** В том же списке два соседа — `BaptistyRossiiBookLanding.astro`, `BaptistyRossiiSpravochnikBody.astro` — и **оба импортируются**. Список не инертен: он держит живые файлы и один мёртвый, не различая их.

**Шестьдесят третья форма.** Охрана не отличает «используется» от «существует»: зелёный guard означает не «всё в порядке», а «никто не удалил». Вторая сторона — тот же §BL: `paths:` реагирует на **файл**, а не на доставляемый слой.

**Воспроизведение.** `evidence/dead-file-kept-alive-by-its-own-watchman.py` → `.txt`; контроли A–E.
**Мутации:** импорт мёртвого → A `FAIL`, exit 1; убрать из `paths:` → B `FAIL`, exit 1; закомментировать `mustContain` → C `FAIL`, exit 1.

**Моя ошибка:** контроль C искал подстроку и считал проверкой **закомментированную** строку — мутация проходила с exit 0. Это ошибка §CN73 («упоминание ≠ проверка»), воспроизведённая в моём пробнике. Исправлено: строки с `//` не считаются, требуется начало с `mustContain(`.

**Патча нет:** удалить оба файла и снять охрану одновременно, либо пометить их как «сохранённый исходник, не доставляется». Выбор определяет, считается ли 22 КБ разметки активом. Решение владельца. Коммит `8752bb3`, комментарий #609 `7526596074`.

### §CN85 — §BK подтверждён; §BK3 отозван («пропускать некуда» неверно на доставляемом слое)

**Подтверждено.** Доставляемый слой: **99 из 113** маршрутов несут `skip-link`, **14** — нет; 0 битых из 99. Механизм в `BaseLayout.astro:188` цел.

**§BK3 отозван.** §BK: у пяти страниц нет ни ссылки, ни `<main>`, «пропускать некуда». На доставляемом слое **все пять рендерят `<main>`**; маршрутов без `<main>` — **0 из 113**. §BK считал по корневой тени, а тень не доставляется (§BL, §CN73).

**Новое:** в наборе есть **`/app/`**, которого §BK не назвал.

**Структурная часть §BK5 верна:** `articles-editorial-contract.mjs` утверждает пропуск для одного документа; `audit-pro.js` не содержит слова `skip-link` (0). 99 работающих ссылок — следствие общей оболочки, а не проверки.

**Шестьдесят четвёртая форма — про меня.** Воспроизвёл механизм §BK дважды за заход: правил `HardTextsSeriesMapSection.astro` (не тот компонент), затем `src/runtime/reader-search-handoff.js`, где `<main>` — **строка в JS-шаблоне**, а не разметка. **Урок:** `<main>` как структура существует только в `.astro`/`.mdx`/`.html`.

**Воспроизведение.** `evidence/skip-link-absent-on-fourteen-of-113.py` → `.txt`; контроли A–E; `<main>` считается **только в разметке**.
**Мутации:** `skip-link` в `KartyHoldingPage` (8 маршрутов) → 14→6, B `FAIL`, exit 1; убрать `<main>` из `AtlasBody` → 1 маршрут, C `FAIL`, exit 1.

**Патча нет:** добавить пропуск в 14 маршрутов можно, но правильнее перевести их на общую оболочку или вынести пропуск в импортируемый компонент. Меняет структуру, а не разметку. Решение владельца. Коммит `85c85c7`, комментарий #609 `7526920292`.

---

## §CN86 — §BB: схема верна, устаревшее — в тенях

**Схема безупречна.** `src/lib/asset-version.js`: **45** записей `ASSET_VERSIONS`, все **45** равны `md5(file)[:8]`; расхождений 0, отсутствующих файлов 0.

**Жёсткие ревизии доставляемого слоя тоже верны.** В `src/**/*.astro` — 6 вхождений `?v=`, 5 различных пар; все **5 из 5** совпадают с md5: `command-palette.css` `3b88813f`, `mobile-hotfix.css` `9cfd6aee`, `site.css` `a0716ec7`, `fonts/fonts.css` `14332eea` (`ArticlesPageChrome.astro`), `sw-register.js` `921dd6a2` (`ArticlesPageFooter.astro`).

**Хелпер — правило, литерал — исключение:** 549 вызовов `assetUrl(` против 5 литералов.

**Устаревшее — в корневых тенях.** Корневые `index.html`/`404.html`: **789** ссылок `?v=`, **739** устаревших. Это теневые копии, не попадающие в `dist` (§BL, §CN73). `scripts/cache-bust.js` отказывает им намеренно (ветка `reference-only`, отказ на `404.html`).

**Шестьдесят пятый дефект:** «объявление верно» принималось за «версии верны»; два замера не разделяли слой. Форма §CN85, повёрнутая: там мерили тень и говорили о продукте, здесь мерят продукт и тень вместе.

**Открытый вопрос владельцу (§BB4, заострён):** если тени не доставляются, зачем держать в них 739 устаревших ссылок? Либо снять тени, либо признать, что их читают, и тогда 739 ссылок вводят читателя в заблуждение.

**Воспроизведение.** `evidence/stale-revisions-live-only-in-the-shadows.py` → `.txt` (41 строка, exit 0); контроли A–E.
**Мутация:** один байт в `css/site.css` → A `FAIL` (44/45), B `FAIL` (4/5), exit 1; после восстановления `md5=a0716ec7`, дерево чисто.

**Патча нет:** правка теней — вопрос их судьбы, а не версий.

---

## §CN87 — §BC: носители подтверждены, механизм стража опровергнут

**Пять носителей одного числа** (`/articles/dzhon-gill-spravochnik/`, якорь `b3b054c31`): `PageHead` — **8** (+`wordCount: 1597`); рейл `gillSeriesData.ts` — «15 мин»; `data/series.json` — 15; `data/search-manifest.json` — 15; MDX-фронтматтер — 15. **Один против четырёх.**

**Арифметика страницы за страницей:** `1597/180 = 8.87 → 9 мин`. До 8 — одна минута, до 15 — шесть.

**§BC5 опровергнут.** `check-data-consistency.js` **сравнивает** носители: `read-time-drift`, `search-manifest-read-time-drift`, `search-js-fallback-read-time-drift`, `related-card-read-time-drift`, `assertEqual`, `canonicalForRoute`. Это не проверка непустоты.

**Что он делает:** `canonicalForRoute` при `!legacyIsAuthoritative(profile)` возвращает `fallback` — значение манифеста — **не открывая страницу**. Профиль Гилла: `legacyStatus: reference-only`, `migrationMode: strict-native`, `classification: non-authoritative`, `explicit: true`. Сравнение идёт манифест сам с собой. `assertEqual` вдобавок молчит при одном конечном значении. `dist/` отсутствует — HTML-ветке читать нечего.

**Шестьдесят шестая форма:** страж сравнивает свой выход со своим входом. Отличие от §BE/§CG: сравнение здесь **есть** и написано верно; его обходит одна строка выше, по объявленному статусу маршрута.

**Воспроизведение.** `evidence/five-carriers-of-one-number-and-the-guard-that-reads-neither.py` → `.txt`, exit 0, контроли A–F. **Мутация:** рейл `15→8` → A `FAIL`, exit 1; восстановлено.

**Две ловушки, поймавшие меня:** `loadRouteProfile()` возвращает `{file, profile}`, а не профиль (первый проб читал `undefined`); `series.json` хранит ссылку как `slug`, не `href` (нашлось 4 носителя вместо 5 — поймал контроль A).

**Владельцу:** сколько из 113 маршрутов имеют `reference-only` и тем самым выключены из проверки — не измерено, за измеренное не выдаю. И какой носитель `readingTime` канонический.

---

## §CN88 — §BG: цепь подтверждена, тест подменяет файл

**Цепь цела и ведёт к ложному предложению.** `sw.js:18` `OFFLINE_FALLBACK='/404.html'`; `:289` `caches.match(OFFLINE_FALLBACK)` при отказе сети. Читатель получает «Страница не найдена… ссылка устарела… материал перемещён… адрес введён с ошибкой» — четыре утверждения, все ложны офлайн.

**Причина не названа:** в `404.html` — **0** вхождений `офлайн|offline|нет соединения|нет сети`, **0** — `navigator.onLine`.

**Ёмкость: утверждение §BG переоценено, вывод — нет.** `CONTENT_CACHE_LIMIT=30`; nagornaya 5 + russian-baptism 10 + hard-texts 6 + genesis-6 6 + pastor 9 = **36**. Самая крупная серия — **10**, лимит 30, то есть «одна серия превышает весь кэш» **неверно**. Верно: **пять вместе (36) превышают лимит**, а `trimCache` вытесняет по наименее свежей метке — чтение вперёд вытесняет главы позади. Вытеснение — корректный LRU; дефект в том, что 30 выбрано ниже рабочего набора и ничто не связывает эти числа.

**Тест не пропускает файл, он его подменяет.** `:113` `if (pathname === '/404.html')` → `:114` `send(... '<h1>A07_OFFLINE_FALLBACK</h1>' ...)` → `:280` проверка этого h1. Путь **правильный**, ответ — **выдуманный**. Другое упоминание (`:221`) лишь проверяет предзагрузку пути. Доставляемый `404.html` не читает **ни одна** проверка.

**Шестьдесят седьмой дефект:** «путь совпал» принималось за «байты совпали». Форма §BF, но имя здесь верное — потому подмена и невидима.

**Воспроизведение.** `evidence/offline-fallback-tells-the-reader-the-page-does-not-exist.py` → `.txt`, exit 0, контроли A–E. **Мутация:** заменить заголовок в `404.html` на офлайн-текст → B `FAIL`, exit 1; восстановлено.

**Патча нет:** выбор между отдельной офлайн-страницей и ветвлением по `navigator.onLine` меняет текст для человека — решение владельца. Второе — поднять лимит выше 36 или кэшировать серию целиком при входе.

---

## §CN89 — §BQ: замер точен, «ничто не ловит» — слишком строго

**Замер воспроизведён до цифры** (граф импортов 113 astro-маршрутов, якорь `b3b054c31`): обе метки несут **16** маршрутов, согласны **10**, расходятся **6** — те же шесть.

| маршрут | JSON-LD | видимый | разрыв |
|---|---|---|---|
| `/articles/hermenevticheskaya-otsenka-…/` | 2016-09-01 | 2026-04-13 | **+9.6 г** |
| `/baptisty-rossii/iniciativnaya-gruppa/` | 2026-06-08 | 2026-06-13 | +5 д |
| `/baptisty-rossii/podpolnaya-pechat/` | 2026-06-09 | 2026-06-13 | +4 д |
| `/baptisty-rossii/sovetskaya-noch/` | 2026-06-06 | 2026-06-13 | +7 д |
| `/baptisty-rossii/spravochnik/` | 2026-06-10 | 2026-06-14 | +4 д |
| `/baptisty-rossii/vsehib-1944/` | 2026-06-07 | 2026-06-13 | +6 д |

**§BQ5 опровергнут по строгости.** Сверка **есть** и написана правильно: `editorial-metadata.js:174` `visiblePublishedAt: visible.publishedAt`; `jsonLdPublishedAt: normalizeInstant(article?.datePublished)`; `inconsistent = new Set(publishedValues).size > 1`; классификатор знает календарную гранулярность (`COARSE_CALENDAR_FIELDS`).

**Почему не сравнивала эти шесть — две преграды:** (1) `observeRoute()` бросает «dist file missing», `dist/` в дереве нет; (2) `editorial-metadata-v3.yml:100` требует **одновременно** `reports/editorial-metadata-frozen.json` и `dist/` — снимка в дереве нет.

**Настоящая находка острее:** место встречи двух копий существует только после сборки и только при снимке, который не коммитили.

**Шестьдесят восьмой дефект:** «проверка объявлена» принималось за «проверка достижима».

**Воспроизведение.** `evidence/publication-date-in-two-components-with-no-meeting-place.py` → `.txt` (43 строки), exit 0, контроли A–E. **Мутация:** дата герменевтики → `2016-09-01` → A `FAIL` (5), exit 1; восстановлено.

**Владельцу:** либо коммитить замороженный снимок и запускать сверку на изменения `src/**`, либо научить сверку читать `.astro`-исходники (разбор `headImports` в ней уже есть) — второе дешевле и ловит расхождение при правке.

---

## §CN90 — §BR: находка верна, популяция шире, решение уже в продукте

**Расхождение реально.** Ограничив замер литералами, как §BR: **57** маршрутов с обоими тегами, **46** согласны, **11** расходятся (§BR: 64/47/17 — разница в способе обхода, не в существе). Худшие — те же: `/nagornaya/istochniki/`, `/nagornaya/nakhodki/`, суффикс бренда в twitter у пяти частей Нагорной.

**Литералы — не вся популяция.** `og:title`: 64 литералом / **8** выражением. `twitter:title`: 65 / **7**. Замер по литералам не видит вторую половину — и в ней лежит ответ.

**В форме выражения расхождение невозможно.** Семь файлов берут **оба** тега из **одной** переменной: `LotPageHead`, `BaptistyRossiiPageHead`, `JournalDocumentHead`, `KartyHoldingPage`, `PastorSeriesPageHead`, `Seo.astro`, `app/index.astro`. Компонент головы рендерится раз на страницу — второй копии нет, расходиться нечему.

**`Seo.astro` уже решает задачу:** `ogTitle = title` по умолчанию, оба тега из `ogTitle`. Импортируют **7** файлов, среди них `BaseLayout.astro`. Правильный путь есть; рукописные теги — обход.

**Дефект — в исключении, которое доказывает правило:** `DiotrophesPageHead.astro:36` `og:title content={title}` (переменная) против `:56` `twitter:title content="Диотрефы нашего времени"` (литерал). Два источника на одной странице.

**Контракт подтверждён:** `article-headline-contract.js` сравнивает верно; `const ARTICLES` — **1** запись. Мой первый счётчик дал «4» (считал ключи, не записи), исправлено.

**Шестьдесят девятый дефект:** «решение отсутствует» принималось за «решение не найдено». Форма §BN в третьем слое.

**Воспроизведение.** `evidence/headline-in-two-surfaces-and-the-component-nobody-uses.py` → `.txt` (53 строки), exit 0, контроли A–F. **Мутация:** убрать `ogTitle = title` из `Seo.astro` → E `FAIL`, exit 1; восстановлено.

**Владельцу:** не писать сверку — перевести рукописные головы на `Seo.astro`/общий `ogTitle`; контракт оставить сторожем на переходный период. Отдельно: объявить семнадцать намеренных сокращений решением, а не выводить из накопления.

---

## §CN91 — §BT воспроизведён; его прочтение острее моего

**Популяция** (113 astro-маршрутов, якорь `b3b054c31`): объявляют `BreadcrumbList` **97**, показывают след **82**, оба — **80**; объявляют и не показывают **17** (те же маршруты, что у §BT, до последнего); показывают и не объявляют **2** (`/hard-texts/genesis-6/`, `/updates/`).

**Один URL, два имени:** «Публикации» **23** против «Статьи» **3** (`hermenevtika`, `kod-da-vinchi`, `krajne`). Мой счёт дал 4 — ошибка: четвёртое вхождение в `ArticlesPageChrome.astro` есть `/articles/`, называющий сам себя; самоописание в популяцию не входит. §BT считал верно.

**Статичные расхождения:** `/about/` «О проекте» / «Об авторе»; `/articles/` «Статьи» / «Все статьи»; `/biografii/` «Биографии служителей» / «Биографии».

**Прочтение §BT острее моего.** Мой первый проход сравнивал **только конечную крошку** → 2 из 6; §BT сравнивал **весь след** → 9 из 11. Прав §BT: расхождение не в названии страницы, а в **родительском шаге**. `HermenevtikaBody` показывает «Главная · Публикации · …», `HermenevtikaPageHead` объявляет «Главная · Статьи · …»; `KodDaVinchiBreadcrumb` показывает «Разбор заблуждений», PageHead — «Статьи». Машине сказано «в Статьях», человеку — «в Разборе заблуждений».

**Семидесятый дефект:** «конечные крошки совпали» принималось за «след совпал». Я воспроизвёл механизм, который критикую.

**Воспроизведение.** `evidence/breadcrumb-declared-to-machines-and-shown-to-readers.py` → `.txt`, exit 0, контроли A–F. **Мутация:** «Публикации» → «Статьи» в `HermenevtikaBody.astro` → F `FAIL`, exit 1; восстановлено.

**Владельцу:** вывести `BreadcrumbList` и видимый след из **одного массива на страницу**; либо рендерить след везде, где объявлен, либо не объявлять там, где не рендерят.

---

## §CN92 — §BV подтверждён; раскол порядка закреплён проверкой

**Ядро в `data/series.json`:** `n=4` → `chast-4-ekzeget` «Часть III. Экзегет»; `n=5` → `chast-3-nasledie` «Часть IV. Наследие». Позиция, `n` и заголовок говорят III/IV; слаги — 4/3. **Слаг — единственный несогласный.**

**Якоря:** 21 пара, **9** совпадают, **12** расходятся (§BV: 22/11/11 — разница в ширине окон). **Все 12 — один перенос:** «Часть III»→`chast-4`, «Часть IV»→`chast-3`.

**Порядок чтения расколот** (по номеру строки):

| носитель | первым |
|---|---|
| `data/series.json` | ekzeget (70 vs 77) |
| `gillSeriesData.ts` | ekzeget (86 vs 94) |
| `src/data/site.ts` | ekzeget (48 vs 49) |
| `mobileChromeRegistry.ts` | **nasledie** (34 vs 35) |
| `data/search-manifest.json` | **nasledie** (308 vs 331) |

**Новое: раскол закреплён.** `scripts/gill-context-visual-parity-audit.js:294` объявляет **ожидаемым** порядок `…chast-2, chast-4-ekzeget, chast-3-nasledie, spravochnik` и падает при ином. То есть продукт **удерживает** порядок, в котором номер слага противоречит подписи, — а два носителя с противоположным порядком этим аудитом не покрыты.

**Правила нет:** поиск `Часть (III|IV)` в строке от `chast-[34]` по `scripts/**` — **0**. Пять скриптов упоминают и слаг, и «Часть», но в разных контекстах.

**Семьдесят первый дефект:** «два порядка допустимы» принималось за «порядок не определён». Точнее: **один порядок закреплён проверкой, другой ею не покрыт**.

**Воспроизведение.** `evidence/eleven-anchors-name-the-number-their-url-denies.py` → `.txt`, exit 0, контроли A–E. **Мутация:** переставить части в `series.json` → C и D `FAIL`, exit 1; восстановлено.

**Три ловушки, поймавшие меня:** широкое окно `слаг→метка` перескакивало в следующий объект (два несуществующих дефекта); критерий B требовал ≥10 совпадений из неочищенной выборки; `read()` не существовала — контроль E падал `NameError`, а не провалом проверки, и оба давали `exit 1`.

**Владельцу:** выбрать арбитра (слаг или номер), вывести из него подпись/`n`/порядок; правило «номер в подписи = номер в `href`»; распространить аудит `:294` на `mobileChromeRegistry.ts` и `search-manifest.json`.

---

## §CN93 — §BW подтверждён; раскол требуется контрактом, а не накопился

**Семь меток** (`teenSeriesConfig.ts`): `teen-double-life` I, `teen-parents-after-disclosure` II, `teen-church-response` III, затем `adult-child-left-home` A, `-home-money` B, `-authority` C, `-daughter-marriage` D. `coreSequence: { stepLabel: 'Шаг' }` → «Шаг N из 7» на всех.

**Строка §BW воспроизведена.** `TeenSeriesArticlePage.astro:69` `partLabel = kind==='roman' ? 'Часть X' : 'Раздел X'`; `:196` `<p class="section-label">Подросток за кадром · {partLabel} · {coreStep.text}</p>`.

**§BW слишком мягок.** Не «контракт закрепил задним числом», а **требует** с двух сторон: `teen-series-foundation-contract.mjs:164-166` — `['I','II','III'].includes(displayMark) ? roman : label`; `teen-series-release-contract.mjs:232` — `fail('${mark} must remain core label')`.

**Меняет лекарство:** любой ответ («Раздел» или «Часть IV–VII») ломает гейт, который проходит сегодня. Правку надо начинать с контрактов, иначе CI откатит её с сообщением о неверной вещи.

**Семьдесят второй дефект:** «контракт закрепляет» принималось за «контракт не заметил». Форма §CN84 наоборот: там зелёный guard = «никто не удалил», здесь = «никто не исправил».

**Воспроизведение.** `evidence/one-line-two-numberings-both-frozen-by-contracts.py` → `.txt`, exit 0, контроли A–F. **Мутация:** label `B` → roman `V` → A `FAIL`, exit 1; восстановлено.

**Владельцу:** записать решение в оба контракта, потом менять разметку. Если нумерации остаются разными, строку надо развести: «Шаг 5 из 7» — про серию, «Раздел B» — про блок, и печатать их через « · » как равные есть дефект.

---

## §CN94 — §BU воспроизведён; знак, которым я было его опроверг, был мой

**Шов 1:** маршрутов с JSON-LD `dateModified` **и** `<meta article:modified_time>` — **38**; согласны **38**, расходятся **0**. Точно как у §BU.

**Шов 2:** маршрутов с `dateModified` и `modifiedTime` манифеста — **48**; согласны **24**, расходятся **24**. Точно как у §BU.

**Направление — §BU прав, я ошибся.** Первый проход напечатал «манифест новее в 15». Проверил руками: `/nagornaya/chast-1/` манифест `2026-05-22T00:46:34+03:00`, страница `2026-06-22T16:21:02+03:00` (`NagornayaChast1PageHead.astro:230`) — страница на 31 день **позже**, манифест **старее**. Мой знак был перевёрнут. С верным знаком: отставание **15**, опережение **9**; медиана **31**, худшее **63**.

**Худший случай:** `/baptisty-rossii/peterburgskaya-liniya/` — страница `2026-08-20`, манифест `2026-06-18`, **63 дня**.

**`generatedAt = 2026-11-23T21:01:57Z`:** все **15** отстающих страниц уже несли свою позднюю дату к этому моменту. Не «манифест старее правки», а «генератор смотрит не туда».

**Почему важно:** `<lastmod>` — единственное утверждение о свежести для краулера, его даёт `modifiedTime` через `sitemap-policy-normalizer.js` (подтверждено). `--check` выходит с **0**: карта доказуемо согласована **с манифестом**, а манифест — нет со страницей. Чистый шов рядом со сломанным прячет его.

**Число, которое не воспроизвёл:** видимый слот `data-editorial-slot="modified"` — §BU считает **10**, мой обход находит **3**. Не объявляю §BU неверным; фиксирую разрыв, а не выбираю сторону (§CN85 показал, чем кончается замер на одном слое с выводом о другом).

**Семьдесят третий дефект:** «шов проверен и зелёный» принималось за «факт согласован». Форма §CN89 в четвёртом слое.

**Воспроизведение.** `evidence/one-date-four-carriers-each-behaving-as-the-source.py` → `.txt` (39 строк), exit 0, контроли A–F. **Мутация:** манифест `/nagornaya/chast-1/` → `2026-12-01` → расклад **15/9 → 14/10**, контроль C считает направление; восстановлено.

**Владельцу:** выводить `modifiedTime` манифеста из головы страницы при генерации; и отказывать манифесту, чей `modifiedTime` старше `dateModified` страницы.

---

## §CN95 — §BS подтверждён на якоре

**Пять оболочек, один слот:** `NagornayaChast1..5MainShell.astro` — `modified` по **1**, `published` по **0**. Слот «обновлено» есть, слота «опубликовано» нет.

**Что в нём:** `<p class="article-updated" data-editorial-slot="modified">Опубликовано: <time datetime="2026-05-01">1 мая 2026</time></p>` — на всех пяти.

**JSON-LD тех же маршрутов:** `datePublished 2026-05-01`, `dateModified 2026-06-22` — на всех пяти. Значит слот несёт `datePublished`, и настоящая дата правки не появляется в подписи нигде. Слот назван «modified», заполнен из `datePublished`, подписан «Опубликовано» — три разные вещи в одной строке.

**Правильная форма в одной серии от нас:** `BaptistyRossiiDvaSezda1884Body.astro:18` — «Обновлено 13 июня 2026» в слоте `modified`, `dateModified` той же страницы `2026-06-13`. Пять файлов `baptisty` в этой форме.

**Число, которое не воспроизвёл:** §BS считает 13 маршрутов с видимым слотом; мой обход видит меньше (тот же разрыв, что в §CN94). Пять и пять, на которых держится находка, воспроизведены без остатка.

**Почему не ловится:** контракт утверждает, что слот **существует** и **сформирован**; он не требует, чтобы `modified` отличался от `published`, и не сравнивает слово с именем слота. Измерено: таких проверок **0**.

**Семьдесят четвёртый дефект:** «слот существует» принималось за «слот значит то, что назван». Форма §CN93 в другом слое.

**Воспроизведение.** `evidence/the-slot-named-modified-carries-the-publication-date.py` → `.txt`, exit 0, контроли A–F. **Мутация:** `chast-1` → правильная форма → B и D `FAIL`, exit 1; восстановлено.

**Владельцу:** либо заполнять слот из `dateModified` и подписывать «Обновлено», либо не объявлять слот `modified` вовсе; и добавить утверждение, которого нет: `modified` обязан отличаться от `published`.

---

## §CN96 — §BA подтверждён; и найдена проверка, сравнивающая пять копий

**§BA проверяем, и я проверил.** По `scripts/**`: арифметики «слова / скорость чтения» — **0**; сравнения объявленного `readingTime` с вычисленным — **0**. `180` в `audit-pro.js` — **5** вхождений, ни одно не скорость чтения (`MAX_DESC = 180`, границы срезов `{0,180}`).

**Но копийных проверок больше, чем назвал §BA.** `scripts/pastor-series-guards-dist.js` содержит **G-6**, сравнивающий **пять** поверхностей: `data/series.json` (реестр), MDX-фронтматтер, `dist` `data-gbs2-part-min`, лендинг `SITE_CONFIG`, подпись досье. §BA верен в роде проверки и недооценён в масштабе.

**Новое, чего нет ни в одной из шести волн.** Комментарий в том же файле: «all surfaces carry the **honest 200-wpm recalculation**, core 157 + dossier 15». Сумма `readingTime` по `pastor-series` = **157** — ровно «core 157». То есть независимый вопрос **однажды задали**, ответ **вписали в реестр**, и G-6 с тех пор сравнивает пять копий этого числа, ни разу не пересчитывая. `wordCount` в MDX этих страниц — **0** вхождений.

**Уточнение §BA в главную сторону:** вопрос не «почему не спросили», а «почему ответ нельзя спросить снова». Пересчёт был **событием, а не функцией**.

**Гейт 33 держится:** 9 связей, 9 целы, exit 0, контроли A/B/C OK.

**Семьдесят пятый дефект:** «пересчёт был» принималось за «пересчёт есть». Форма §AZ, доведённая до числа в реестре.

**Воспроизведение.** `evidence/six-waves-one-question-nobody-asks.py` → `.txt`, exit 0, контроли A–G. **Мутация:** один `readingTime` 9 → 10 → сумма 157 → 158, G `FAIL`, exit 1; восстановлено.

**Что не повторяю за §BA:** «лекарство — одно изменение». Их **шесть**, и свести к одному было бы той же ошибкой, которую серия называет.

**Владельцу:** не «добавить проверку соответствия» — она есть. Нужно вернуть **вычисление**: положить `wordCount` в MDX и сравнивать `readingTime` с `ceil(wordCount / 200)` рядом с существующими сравнениями копий.

### §CN97 — счёт форм сбился: номер выдавали заново тому, что номер уже имело

**Что обещано.** DELIVERY §2 — «Девять форм»: §BY…§CG, формы **52–60**, каждая с именем-образом («страж уже́ своих данных», «виджет, обязанный реагировать и структурно не способный»). Форма — переносимый способ, которым система утверждает одно и делает другое.

**Что измерено.** В REPORT.md два счётчика: 31 запись в счёте **дефектов** (`#### N-й дефект`), 15 в счёте **форм** (`**§CNx.y. N-я форма**`). Слитые в один, они дают ложное столкновение («Сороковой дефект» 5975 против «Сороковой формы» 6824). Разведённые — дают два настоящих: **дефект №65 выдан дважды** (§CN70 на 6666, §CN86.6 на 7307, и счёт идёт 66 → 65), и **семь из двенадцати записей 65–75 сами называют свою форму чужой** («форма 44, доведённая до конца», «форма §BN, повторённая в третьем слое», «форма §CN84, обращённая»), но берут новый номер — против конвенции самого пакета в §BD9 («Тридцатая форма, второй экземпляр»).

**Почему это отход от замысла.** Формы 52–60 — девять имён. Записи 65–75 — одна форма, пересказанная под одним шаблоном ««X» принималось за «Y»», каждый раз с новым номером, из-за чего семь повторов читаются как семь открытий. Это и есть форма 60 (§CG) в собственной отчётности пакета.

**Воспроизведение.** `evidence/form-numbers-not-reissued.py` → `.txt`, exit 0 = находка воспроизводится. Контроли A–C. **Мутация:** перенумеровать встроенные записи в 67–80 и снять маркеры предков → exit 1; восстановить → exit 0. Мутация нашла два дефекта в самом гейте, оба той же формы: слияние счётчиков и неразбор «Семидесятый» (одно слово, «Семидесят-»), из-за чего §CN91.6 исчезал и выданный заново №70 выглядел чисто.

**Патча нет — и это решение владельца, а не уклонение.** Номера уже опубликованы в #609 и здесь; перенумерация сломала бы квитанции. Выбор: либо 65–75 — одиннадцать находок (тогда §CN86.6 получает 76, а строка 871 перестаёт называться «дефект 67»), либо одна форма (тогда семь записей помечаются повтором по §BD9, и счёт форм в DELIVERY §2 остаётся девять). Коммит `481af3c`.

### §CN98 — шапка пакета устарела, и ничто её не сверяло

**Что было написано.** DELIVERY.md открывался: «`verify-all.sh`: **71 PASS** с продуктом, **8 PASS / 55 NOT_RUN** без него — гейты 27…69». Каждое из четырёх чисел было верно на момент записи и ложно к концу: §CN97 добавил гейты 70–82, прогон печатает **84 passed**.

**Почему не поймали.** `doc-number-consistency.py` якорит числа CSS (239/83/68) и отозванные значения. **Числа гейтов среди них нет** — единственное число, которое читатель проверяет первым, было единственным, которое ни с чем не сверялось. Это аргумент пакета, обращённый на себя: §CG — проверка, которая не может видеть, и §CN94.8 — «шов зелёный» вместо «факт согласован» — в самой сдаче.

**Гейт 82 делает шапку выводимой.** `evidence/delivery-summary-matches-script.py` читает обе стороны из файлов: `pass`-сайты и диапазон гейтов из `verify-all.sh`, первые абзацы DELIVERY.md. История пропускается по её собственному слову («на тот момент», «с тех пор», «до правки»), а не по номеру строки, — пересчётные секции остались дословно, включая цитату `RESULT: 71 passed` в HANDOFF.md, которая есть артефакт настоящего прогона.

**Он сразу потребовал объяснить 84 против 71 имени.** 87 `pass`-сайтов, 71 уникальное имя: тринадцать сайтов делят имя `gate`, три имени (`atomic-citation-mutation`, `content-baseline-absence`, `gate-census`) на взаимоисключающих ветках теряют по одному сайту. 87 − 3 = 84 — ровно то, что печатает прогон при `b3b054c31`.

**Три моих ошибки, найденные им же:** «104 `.py`» при 105 в каталоге; правило «`k == 2`» дало 84 при прогоне 83; создание собственного `.txt` сдвинуло величину, которую гейт измеряет, — и первое исправление (исключить себя) было нечестным, потому что свидетель лежит в пакете. Гейт считает весь каталог.

**Воспроизведение.** exit 0 = шапка сходится. **Мутации:** «71 PASS … гейты 27…69» → exit 1; сломать только диапазон → exit 1; «104 `.py`» → exit 1; восстановить → exit 0. Гейт 82 читает пакет, не продукт, и работает без `PRODUCT_ROOT`. Прогон: **84 passed, 0 failed**. Коммит `e5e26a9`.

### §CN99 — «ровно те» было ложью: 16 свидетелей не названы нигде

**Что утверждал документ.** DELIVERY §2b: «из 105 `.py` выгрузку не имеют 33, **и это ровно те**, что либо прогоняются гейтом 66, либо были разовым инструментом». Проверяемое утверждение, не проверенное ни разу.

**Замер.** Из 33 без `.txt` **17 названы в `verify-all.sh`, 16 — нет**. Ни гейта, ни `.txt`, ни ссылки в документах — против правила самого пакета (§CH10: у каждого имени в `evidence/` есть входящая ссылка).

**Три из шестнадцати — полные свидетели находок, а не разовый инструмент.** Все возвращают 0 на `b3b054c31`, у всех §-номера, контроли и `VERDICT`:
- `crumb-path-must-be-rendered.py` (§CN62 / §BF) — 42 страницы с `BreadcrumbList`, у 6 родительская крошка не является ссылкой; контроли A–B.
- `llms-txt-owner-approved-missing.py` (§CN60 / §BD) — 23 одобренные владельцем статьи опубликованы и отсутствуют в `llms.txt`; контроли A–D.
- `book-chapters-data-vs-prose.py` (§CN63 / §CC) — страница трижды говорит «четыре главы», буквальный список называет три, глава I отрендерена и не описана; контроли A–C.

**Сделано.** Три `.txt` созданы прогоном на якоре; свидетели зарегистрированы **гейтами 83–85**. Формулировка §2b исправлена: группа неоднородна, названы число 16 и три случая.

**Почему это тот же отход.** Третий раз подряд пакет заявлял о себе то, что выводимо из его файлов и не было выведено: сколько гейтов (§CN97.1), сколько PASS (§CN98), какие свидетели не подключены (§CN99). Гейт 82 поймал все три следствия сразу: 87 PASS вместо 84, гейты до 85, 30 `.py` без `.txt` вместо 33.

**Не удалено.** Остальные тринадцать безымянных — среди них `apply-*.py`, `sweep.py`, `synodal.py`, `checkquotes.py` — настоящие разовые инструменты, §2b их разрешает. Но теперь их список печатается, а не подразумевается. Прогон: **87 passed, 0 failed**. Коммит `38410417`.

### §CN100 — «каждое имя имеет входящую ссылку» заявлено и не исполнялось

**Что заявлено.** DELIVERY §2b: «После сдачи проверено, что **каждое** имя в `evidence/` имеет входящую ссылку. Нашлось три файла без ссылок». Проверка была настоящей — она нашла три. Но её прогнали один раз, руками, до того как пакет вырос с 71 гейта до 88. Ничто её не повторяло.

**Замер.** Два файла не названы ничем — ни `verify-all.sh`, ни REPORT.md, DELIVERY.md, HANDOFF.md, DELETABLE-68.md:
- `apply-deletable-68.py` — §CN65, применяет список `DELETABLE-68.md` (`--dry-run` сначала); секция говорит о патчах, а не о нём;
- `apply-dead-selector-rules.py` — §CN67, четвёртый патч на 285 правил, печатает каждое удаляемое правило отдельно.

Оба рабочие, у обоих нет `.txt`, поэтому ни один не может быть гейтом. Не хватало ровно упоминания — того, что §2b объявляет у каждого имени.

**Четвёртый раз подряд.** §CN97 — сколько гейтов; §CN98 — сколько PASS; §CN99 — какие свидетели не подключены; §CN100 — у каких имён нет ссылки. Разница в том, что здесь заявление начинается словом «проверено».

**Сделано.** Оба инструмента названы по месту применения (§CN65.0, §CN67.0). Правило стало исполняемым: **гейт 86** обходит все `.py` в `evidence/` и требует входящую ссылку из скрипта или документа. Контур замкнут: имя без ссылки **валит прогон**, а не выживает в прозе. Три исторических случая §2b остались дословно, и контроль B валит гейт, если они исчезнут.

**Две ошибки в гейте, найденные им же, обе — его предмет.** Он искал только полное имя с `.py`, а документы называют стемом, — и объявил сиротой файл, который REPORT.md цитирует по имени. И контроль B требовал глагол после каждого имени, но второй пункт §2b называет два файла сразу — гейт видел 1 из 3.

**Воспроизведение.** Мутация: убрать одно упоминание → exit 1; вернуть → exit 0. Прогон: **88 passed, 0 failed**. Коммит `1b9bbe1`.
### §CN101 — семнадцать гейтов, добавленных после §2e, и стандарт, к ним не применённый

**Вопрос:** §2e говорит, что PASS ничего не стоит, пока не показано, что проверка умеет пасть. Это применено к 68 гейтам. Гейты 70–86 добавлены позже — проверялись ли они?

**Измерено:** нет, ни один. Оговорка §2e молча разрослась с 68 до 85 проверок.

**Сделано:** три мутации на клоне `b3b054c31`, по одной на класс — число в пяти носителях (гейт 71), отдаваемый механизм (гейт 72), популяция, посчитанная точно (гейт 73). Все три уронили свои гейты и после восстановления вернулись в exit 0.

**Находка:** у гейта 73 первая мутация переехала маршрутом из согласных в расходящиеся, счёт остался 16/10/6, гейт остался зелёным. **Гейт закрепляет арифметику, а не состав.** Записано как форма §CN94.8 слоем ниже, а не сглажено.

**Честное число:** не мутировано **15** из 18 нумерованных гейтов. Оно выросло с 14 в момент регистрации самого гейта 87 — это поймал полный прогон (`88 passed, 1 failed`), а не вычитка.

**Ждёт владельца:** полный мутационный набор на остальные 15 — отдельная работа; она не блокирует пакет, но и не сделана.
### §CN102 — рецепт воспроизведения показывал не тот пакет

**Вопрос:** §6 «Как воспроизвести всё» — это инструкция. Совпадают ли её числа с тем, что читатель получит?

**Измерено:** нет. `# все 63 проверки` при 90 фактических. HANDOFF §1 цитировал `RESULT: 71 passed` как текущий блок. §7 называл «59 разделов» при **178**. Ни одно из трёх чисел не читал ни один гейт: гейт 82 защищает одну строку шапки, и на этом его мандат кончается.

**Сделано:** гейт 88 читает рецепт буквально — все названные скрипты существуют, все текущие числа равны шапке, счёт разделов сверяется с файлом. Три мутации, все → exit 1, восстановление → exit 0.

**Четыре ошибки в самом гейте, и одна из них серьёзная:**
1. гейт вызывал `verify-all.sh` изнутри `verify-all.sh` — **9 873 процесса** до убийства;
2. родитель экспортировал маркер и сам же его проверял — гейт 88 молча пропускался в **каждом** прогоне, пакет печатал `89 passed` против шапки в 90;
3. дочерний прогон пропускал гейт 88, производя число, которое гейт 88 сверяет — мерил **меньший** пакет (12), чем ревьюер получает (13);
4. гейт читал провал своей же копии как провал документов — цикл, из которого он не мог выйти.

Ошибка 2 — это §CN101 слоем ниже: **запись о проверке принималась за проверку.** Гейт был зарегистрирован, но не работал, и зелёный прогон молчал об этом.

**Проверено в обоих состояниях:** 90 passed с продуктом, 13 из 82 без продукта, гейт 88 присутствует в обоих.

**Ждёт владельца:** ничего нового; §CN71–§CN102 ждут решения по слиянию и правкам продукта.
### §CN103 — контур свидетелей закрывал половину ящика

**Вопрос:** гейт 86 проверяет, что каждый `.py` назван. А `.txt` рядом — кто-нибудь считает?

**Измерено:** никто. `os.listdir` + `endswith(".py")`: 108 файлов в прошлом прогоне, 109 в этом, и ни одного `.txt` из **103**. Транскрипт, на который ничто не ссылается и который ничем не воспроизводится, был невидим всем проверкам пакета.

**До гейта проверено руками:** все 24 транскрипта без скрипта названы конкретной строкой — `REPORT.md:340`, `REPORT.md:2109`, `HANDOFF.md:124`. **Сирот нет.** Поэтому гейт 89 не ловит дефект, а **фиксирует охват**: 78 пар (перегенерируются запуском), 31 скрипт с выводом в общий лог, 24 транскрипта без инструмента — воспроизвести нечем, остаётся цитата.

**Три мутации:** транскрипт без ссылки → 1; счёт в DELIVERY разошёлся → 1; ящик `.txt` убран → 1. Восстановление → 0.

**Гейт поймал сам себя на первом запуске:** `ORPHAN every-witness-has-a-runner.py`. Регистрация — это и есть то, что делает гейт существующим, и гейт, существующий без ссылки, — ровно его предмет.

**Отозванная тревога:** первый замер этого захода дал 7 скриптов с трейсбеками. Причина — мой запуск без `cwd=PRODUCT_ROOT`, из `/tmp/gbs` все семь дают `exit 0`. Дефекта нет; записано, потому что это второй раз за слот (§CN99).

**Чего это не доказывает:** что 24 транскрипта **верны**. Проверяется наличие цитаты и сходимость счёта; содержимое не сверяется ничем и сверить нечем.

**Ждёт владельца:** решение по слиянию PR #693.
### §CN104 — единственное утверждение о чужом дереве не перечитывалось

**Вопрос:** HANDOFF §1a говорит, как выглядит **живой** продукт. Оно ещё верно?

**Измерено:** нет. Якорь `b3b054c31`, живой `main` ушёл на **293 коммита**. HANDOFF говорил «70+ коммитов», «66 passed, 5 failed» и «2943 → 2952».

**Три ошибки, найденные замером:**
- «70+ коммитов» → **293**. Порог, заниженный вчетверо, — всё равно ложное утверждение о том, как далеко ушло дерево.
- «2943 → 2952» → скан на живом даёт **2953**. Ошибка на единицу и в ту сторону, которая делает дрейф меньше.
- «66 passed, 5 failed» → против живого **83 passed, 8 failed**. Три новых провала — гейты, добавленные после того замера.

**Что при этом подтвердилось** (проверено по пунктам, не на веру): §AM **закрыт** — 91 из 91 пайп-блока несут `pipefail`; §BS **жив** — слот `updated` несёт дату публикации на 5 страницах; §CE **сдвинулся** — `AvraamMap` имеет ссылку, две оболочки нет, сплит больше не 1:9; §CN **жив буквально** — 239 сирот из 2943 на якоре и из 2953 на main; §BD/§CN60 **сдвинулся** — 0 отсутствующих.

**Отдельная находка.** `orphan-css-classes.py` на живом дереве **зелёный**, потому что control D закрепляет число, а 293 коммита не починили ни одной сироты. Зелёный здесь значит «дефект ровно там, где был», — §CH14 слоем ниже, конкретно.

**Гейт 90** сверяет с деревом три вещи: число коммитов от якоря, дрейф классов (замер на **обоих** деревьях, не цитата) и форму входа. Скан идёт ~7 минут, поэтому кэшируется **вместе с коммитом**, на котором снят, и кэш от другого HEAD не принимается. Без живого клона — `NOT_RUN` с причиной.

**Три мутации** → exit 1 каждая; восстановление → 0. **Ошибка в самом гейте:** контроль B требовал «коммитов», а текст говорит «коммита», — B молча стал пустышкой, оставаясь похожим на контроль. Исправлено, мутация доказывает.

**Чего это не доказывает:** что таблица §1a верна **построчно**. Проверено 6 строк из 8; §CI (63 недостижимые секции) требует инструмента, которого в пакете нет.

**Ждёт владельца:** решение по слиянию PR #693.
### §CN105 — контроль напечатал BROKEN, харнесс прочитал зелёную строку

**Как нашлось.** §CN104 проверял таблицу §1a построчно. В строке §CE стоит «стало **3 из 12**», а тот же гейт на живом дереве печатает:

```
map routes rendering one    : 3 -> ...
control A — the split is real (1 : 9) : BROKEN
```

**Два числа об одном предмете.** Строка строится из набора «без ссылки» (9), контроль проверяет набор «со ссылкой» (3). Рядом со словом BROKEN стоит число, которое читается как вердикт контроля. Скрипт возвращает `exit 0`; харнесс заворачивает весь скрипт в `if …; then pass …` и на BROKEN не смотрит. **Четыре слоя зелёного над одним BROKEN**: гейт 63 → прогон → DELIVERY («93 PASS»).

**На якоре всё верно** — одна карта, `control A : OK (1 : 11)`. Продукт ушёл на 293 коммита, третья карта получила ссылку, и контроль **сломался успехом продукта**. Это сторона §CH14, о которой пакет ещё не говорил: мониторинг, ломающийся оттого, что дефект починили.

**Третья ошибка — в прозе харнесса:** «1 of 11 map routes», а карт **12** (`maps_without` уже включает `src/pages/map/index.astro`). Число не вычислялось ничем — ровно §CN98.

**Исправлено:** проза харнесса больше не называет невычисленного числа; §1a **называет** сломанный контроль. **Не исправлено намеренно:** сам контроль гейта 63 — он утверждает свойство **продукта**, это решение владельца. Гейт 91 поэтому остаётся красным с одной находкой; гейт, который здесь позеленел бы, и был бы тем дефектом, о котором он.

**Четыре ошибки в самом гейте**, все — в том, как он мерил состояние без продукта: читал только корзину `passed` (и «14 passed, 0 failed» проходило при 2 провалах); требовал «коммитов» там, где текст говорит «коммита», и B стал пустышкой; запускал вложенный прогон с маркером, который заставляет харнесс **пропускать** гейт 88 — мерил 15/1 против отчитываемых 14/2; оставлял `PRODUCT_ROOT` в дочернем окружении. Теперь берёт вердикт харнесса дословно, а отдельным запуском объявляет корзину **неизмеренной**, вместо того чтобы сверять документ с прогоном, которого никто не отчитывал.

**Ждёт владельца:** контроль гейта 63 (утверждает «ровно одна карта», их три) — это правка продукта или его контракта.
