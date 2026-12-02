# MASTER staleness red-team — wave 1 (2026-12-02)

**Agent:** independent deep-matrix verification (Arena, branch `arena/91fe8967-auditrepo`).
**Product HEAD (read-only, sparse blobless clone):** waves 1–3 at `09f060445ff38fe6b335dabe5c7398fc300cb003` (2026-12-02T12:25Z, `fix(print): include actual print owners in live PDF witness scope (#2418)`); **wave 4 re-anchors all rows to `2dfd80191f27c777f329a7507d6994ae9d978ffc`** (2026-12-02T13:02Z, #2417 journal PDF word floor) — the only commit in between touches 3 journal-PDF files and none of the blobs cited in this receipt.
**AuditRepo base:** `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`.
**MASTER anchors checked against:** latest per-row anchors are `3ce78622` (2026-11-27/28), `9a68fe21`/`c734ad54` (2026-11-03), `d056a19c`/`cdf994b` (2026-10-28).
**Method:** source/blob-level verification on exact HEAD, independent recomputation, distinguishing (control vs mutation) experiments in isolated temp trees, Product's own gates re-run where they need no build. **No browser available in this sandbox → no computed-style/PDF witnesses taken; every such boundary is stated explicitly.** Product untouched.

**Systemic observation.** Product `main` moved ~60 commits after the newest MASTER anchor. At least **9 of 39 active rows** have a merged commit whose subject explicitly targets the row (several literally cite the row ID; two such "close …" commits — #1 and #17 below — are examined against their own closure boundary, and one of them overclaims). The matrix arithmetic (9+6+1+23=39) therefore overstates current work. No active #609 lane (#606–#613: editorial/theology slot packages) was doing a HEAD-vs-MASTER sweep, so this is not a duplicate of a concurrent lane.

Rows re-verified after wave 4: **33 of 39** unique rows (wave 1: 16; wave 2: 7, incl. 2 explicitly not re-verified; wave 3: 4, incl. 1 not reproduced; wave 4: +8 rows — 4 corrected, 7 newly covered, with `SYS-CONTENT-AUTHORING…` de-duplicated from the earlier count, net +7). Waves 1–3 were anchored at `09f06044`; **wave 4 re-anchors everything to `2dfd80191`** (`09f06044..2dfd8019` = one commit touching 3 journal-PDF files; none of the blobs cited below changed). The remaining 6 need a browser, physical Windows HCM, or the original-language source, and carry an explicit HOLD reason.

---

## Summary of recommended dispositions (for MAX integration; MASTER not edited by this agent)

| # | Row | Verdict at `09f06044` | Evidence tier | Recommended MASTER action |
|---|---|---|---|---|
| 1 | `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` | **FIXED on main since 2026-11-20** (`2395b9ee8` "close SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING") | source + mutation (control exit 0 / mutated exit 1) | **Retire row.** Declared residual: `home.css importantCeiling: null` is an explicit policy note, not an unenforced gap |
| 2 | `SYS-DEPENDENCY-ADVISORY-LIFECYCLE` | **FIXED on main** (`709c61486` "close SYS-DEPENDENCY-ADVISORY-LIFECYCLE — scheduled audit + dated owner dispositions") | source (workflow blob) | **Retire row.** Schedule + dispositions + contract test present |
| 3 | `SYS-READER-PRINT-ACTION-LABEL-SEMANTICS` | **STALE** — superseded 2026-11-24 by export menu (`dcdf910d8`/`cd42c7171`/`ea99bb54b`) | source | **Retire or re-scope** to "PDF artifact completeness" (open #2417) if MAX wants to track it; label/outcome contract itself is implemented |
| 4 | `GBS-JOURNAL-READER-SOURCE-LOCATORS-MISSING` | **FIXED-CANDIDATE** — `paige-patterson` now links `#sources`; target exists | source (blob `ca895c6a` = the blob MASTER attributes to unmerged #2348) | **Close after native 390/1280 Light/Dark nav check**; note #2371/#2348 closed-unmerged yet content landed |
| 5 | `GBS-SUMMARY-MICROHEADING-READABILITY` | **PARTIALLY FIXED** — #2355 fixed site.css token (9→12px) but `nagornaya-mobile-toc.css` still pins `9px!important` globally | source (cascade analysis, blob SHAs, pre/post) | **Narrow** to 8 Nagornaya routes; fix = remove/raise the `!important` rule; add font-size assertion to an existing contract |
| 6 | `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE` | **NARROWED + now MANIFEST on uncovered surface** — 3-letter blind spot closed (`d9b5d32cc`); karty JSON unscanned with **31 live tokens / 6 files** | independent measurement with Product's own tokenizer; code points verified | **Narrow** row to karty JSON owner + 31 concrete fixtures; delete stale "3 consecutive letters"/"misses quiz payload" text (quiz pools scan 0) |
| 7 | `SYS-SCRIPTURE-EXACT-DESTINATION-REACHABILITY` | **NARROWED** — anchored-hit hash loss + handoff coverage fixed (`596fc2efa`, `cc7425048`); labelling/ranking/Home case unchanged | independent recount of index + runtime source read | **Narrow** to honest labelling + anchored-first ranking; refresh numbers (1620/3550, 519, 803) |
| 8 | `GBS-LOT-PRINT-DIAGRAM-MICROTEXT` | **FIXED-CANDIDATE** — print-only 16px + browser contract (`9001b1a2`) | source + contract wiring | **Narrow** to "one rendered-A4-PDF pt witness"; the new gate measures computed px under print emulation, not physical pt |
| 9 | `GBS-GILL-HISTORY-PRINT-TRAILING-BLANK-PAGE` | **FIXED-CANDIDATE (inferred)** — D9 fix `b85ad8d20` (today) reports Gill atlas 29pp with SDG last; route renders that atlas | commit evidence + component graph | **Narrow** to "confirm this route in raster-audit scope / one real PDF = 29pp, 0 blank" |
| 10 | `SYS-FAQ-STRUCTURED-DATA-ANSWER-PARITY` | **FIXED-CANDIDATE** — Antisovetov Q1 schema now carries the closing sentence | source | **Close after parity re-run 21/21** |
| 11 | `SYS-MATERIAL-TYPOGRAPHY-GATE-FAILOPEN` | **NARROWED** — strict `--check` exists (exit 1) since `39185cca6` (2026-11-28) but is **wired nowhere**; `typograf:dry` exit 0 and not in any CI chain | re-run on HEAD | **Narrow** to "wire `--check` as CI owner + negative fixture"; refresh count (11 files on source `articles/`) |
| 12 | `SYS-TTS-ORT-PATH-CONTRACT-FALSE-RED` | **CURRENT — unchanged** (`| tee` without pipefail, step has no `shell:`) | source | Keep; add exact line refs |
| 13 | `SYS-HEAD-ASSET-PROJECTION-PROLIFERATION` | **NARROWED** — hash literals 493→**6** (2 files); production-pinned `rel=manifest` ×37 / `rel=alternate` RSS ×30 remain | recount | **Narrow** to manifest/feed pinning + 6 residual literals |
| 14 | `SYS-FAQ-COLLAPSED-FOCUS-EXPOSURE` | **CURRENT** — `.faq-accordion__body{grid-template-rows:0fr}` unconditional, no `(scripting:none)` FAQ override | source | Keep (no-JS residual) |
| 15 | `SYS-DOCUMENT-AUTHORITY-ORDER-CONTRADICTION` | **CURRENT** — OWNER-INVARIANTS #2=self/#3=main vs AGENTS #2=main/#4=OWNER-INVARIANTS | source | Keep |
| 16 | `SYS-READER-PROJECTION-SPEAKABLE-AUTHORITY-OVERWRITE` | **CURRENT** — generic `class="summary-card" data-speakable` still emitted (Hermenevtika, Kod, Krajne confirmed) | source | Keep |

Not re-verified this wave (no new distinguishing evidence obtainable without browser/HCM/PDF or original-language source): `GBS-CUSTOM-FONT-MATRIX…`, `GBS-PUBLICATION-RESEARCH-SCAFFOLD…`, `GBS-HERMENEUTIKA-TRANSLATION…`, `GBS-NAGORNAYA-MENU-ICON…` (needs physical Windows HCM), `GBS-CHROME-LABEL-IN-NAME…`, `GBS-TEXT-CONTRAST…`, `GBS-PRINT-MEDIA-CONTRAST…`, `GBS-HERO-IMAGE-HIDPI…`, `GBS-GLOSSARY-CONCEPT…`, `SYS-NOTE-NUMBER…`, `GBS-SERIES-READER-COMPACT…`, `SYS-READER-PRINT-EXCLUSION…`, `SYS-PRINT-LINKED-CARD…`, `SYS-PUBLICATION-LANGUAGE-OF-PARTS…`, `SYS-TOOLTIP…`, `SYS-TTS-RECOVERY…`, `SYS-EDITORIAL-DATELINE…`, `SYS-SERIES-DISCOVERY…`, `SYS-CONTENT-AUTHORING…`, `SYS-READING-TABLE…`, `SYS-STRUCTURED-CONTENT-RESPONSIVE…`, `SYS-STRATEGIC-MAP-DIALOG…`, `SYS-REVERSIBLE-CARD…`.

### Wave 2 addendum (same HEAD, source/CLI-only rows)

| # | Row | Verdict at `09f06044` | Evidence tier | Recommended MASTER action |
|---|---|---|---|---|
| 17 | `SYS-SERIES-DISCOVERY-CURRENT-AUTHORITY` | **CURRENT — commit `567864c06` (2026-11-19) titled "close SYS-SERIES-DISCOVERY-CURRENT-AUTHORITY" overclaims:** it adds a typed *manifest* validator (shape + unique slug) only; projection drift reproduced exactly (hub 10 = 9 core + companion `diotrefy-nashego-vremeni`; `series.json` 9; legacy static feed 2 items; legacy static sitemap 3 locs); feed/sitemap are not generated from `series.json` (copied by `scripts/copy-legacy-to-dist.js:43–45,282–284`); `diotrophes-wave12-release-contract.mjs:6,43–55` still extracts validator `aaf0ba7f…` via `git show` (frozen boundary); `series-membership-contract-test.mjs` has **zero** mentions of feed/sitemap/hub/projection | independent recount + source | Keep; record that the closure boundary (projection policy + one-surface-drift negative fixture) is unmet |
| 18 | `GBS-GLOSSARY-CONCEPT-IDENTITY-CONSOLIDATION` | **CURRENT** — `data/glossary.json`: 137 terms / 379 aliases (MASTER: 130/370); no `conceptId`/synonym-relation field; all six pairs remain **separate records** (`regula fidei`↔`правило веры`, `pactum salutis`↔`завет искупления`, `antinomianism`↔`антиномианизм`, `well-meant offer`↔`искреннее предложение`, `free offer`↔`свободное предложение`, `particular baptists`↔`партикулярные баптисты`); both key `Кархемише` and alias `Кархемиш` exist | independent lookup | Keep; refresh counts |
| 19 | `SYS-NOTE-NUMBER-AUTHORITY-CONTRADICTION` | **CURRENT** — `docs/REFERENCE-TOOLTIP-CONTRACT.md:37` "Numbered Bible or academic notes preserve their visible number." unchanged; generator-side `scripts/note-registry-contract-test.mjs` present | source | Keep |
| 20 | `SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS` | **NARROWED** — `scripts/lib/editorial-metadata-v3.js:216–262`: explicit `data-editorial-slot="modified\|published"` is now canonical and applied first; `.article-updated`/`.article-byline` class matching is explicitly a "legacy fallback for pages outside the approved registry"; `assertExplicitDatelineSlots()` (l.292–297) **throws** on implicit slots at projection (l.494). 36 `<time data-editorial-slot>` in `src/` (13 Baptist, 10 Nagornaya). **Residual confirmed at source:** Nagornaya chast-1..5 `MainShell`/`SectionSummary` render `<p class="article-updated …" data-editorial-slot="modified">Опубликовано: <time datetime="2026-05-01">1 мая 2026</time></p>` — the slot says *modified*, the visible label says *Опубликовано:* → label↔slot semantics still wrong (now explicitly so). Baptist per-route label/slot pairs not individually re-read | source | Narrow to "visible-label authority vs explicit slot" (Nagornaya 5 + Baptist 4 recheck) |
| 21 | `GBS-TEXT-CONTRAST-RESIDUAL-BATCH` (dark entries only) | **FIXED-CANDIDATE for the two 2026-10-15 dark entries** — `html.dark #quizLaunch,html.dark .quiz-launch{color:#0e1116}` and `html.dark .author-card-icon{color:#0e1116}` (introduced `035d9b27b8` 2026-10-13, which is **not** an ancestor of the row anchor `d14da74c` — so the 2.22:1 claim was correct at anchor). Dark `--color-accent:#d4a574`. WCAG computation: `#0e1116` on `#d4a574` = **8.50:1**; method validated by reproducing the row's old pair `#fff` on `#d4a574` = 2.23:1 (row: 2.22). Rest of the batch (light pairs, Journal/G3, Gill book, Sepia 404) **not re-measured** | deterministic token computation (no painted witness) | Remove the two dark entries; keep the rest |
| 22 | `SYS-CONTENT-AUTHORING-PUBLICATION-CONTRACT` — `.gbs2-next` sub-claim | **NOT RE-VERIFIED** — `HeartSeriesNext.astro` (`.gbs2-next`) exists since 2026-07-12 and all five Heart bodies imported it **already at the row anchor `f63aac01`** (import count identical then and now). The "zero cards" symptom was therefore a render-time empty `neighbors`, not a missing component; needs a build/browser count | source | No change; flag that the sub-claim needs a re-count on current build |
| 23 | `GBS-HERO-IMAGE-HIDDI-SOURCE-CAPACITY` | **NOT RE-VERIFIED** — my `class*=hero` `<img>` probe matched 0 tags in `article-pilots` (naming differs); no verdict | — | No change |

### Wave 3 addendum (same HEAD, source/CLI-only rows)

| # | Row | Verdict at `09f06044` | Evidence tier | Recommended MASTER action |
|---|---|---|---|---|
| 24 | `SYS-TTS-RECOVERY-STATUS-OWNERSHIP` | **NARROWED** — (a) status texts: `js/vosk-tts-engine.js:222–228` still maps `preparing`/`dependencies-ready`/`connected` → `meta='Системный голос уже работает'` → **CURRENT**; (b) removal race: `hideNotice()` (l.190–204) now stores the inner 360 ms removal in `state.noticeRemovalTimer`, clears it before re-arming, and nulls `state.notice` only if identity matches; `showStatus()` clears **both** `noticeTimer` and `noticeRemovalTimer` on entry → the "untracked inner removal deletes a newer status" violation is **fixed at source** | source read | Narrow to status-text/native-witness only |
| 25 | `SYS-READER-PRINT-EXCLUSION-POLICY-PARITY` | **CURRENT** — `data-reader-exclude` authored on `TeenSeriesCorrectionBoundary.astro` and `ApostasySeriesCorrectionBoundary.astro` (10 authoring sites in `src/`); `reader-projection.js` `EXCLUDE_SELECTOR` includes it so `getPrintNodes()` (l.216) excludes these nodes; **but no CSS rule and no runtime-injected print rule hides `[data-reader-exclude]`** (`grep` css/*.css → 0; `reader-preferences-head.js` print style → 0) → projection says exclude, paper still paints. Sub-items from the wave-51 extension: Antisovetov collapsed FAQ answers → **FIXED-CANDIDATE** (`360ccdcc2` print override in floating-cluster.css); Diotrophes quiz nodes → print CSS `display:none` list includes `.quiz-wrapper` (intended chrome hide; still a canonical-include→hidden divergence vs `getPrintNodes`) | source | Keep; refresh sub-items |
| 26 | `SYS-PUBLICATION-LANGUAGE-OF-PARTS-CONTRACT` | **CURRENT** — no lang-of-parts gate exists (no script/workflow references language-of-parts / `lang="grc"`). Source census (tag-aware approximation over 695 `.astro/.mdx`, Greek `U+0370–03FF/U+1F00–1FFF`, Hebrew `U+0590–05FF`, runs ≥2 letters, tagged iff an open ancestor carries `lang` ∈ {grc, he, el}): **785 tagged / 865 untagged runs across 77 files**. Concrete live witness: `src/components/article-pilots/rimlyanam7/Rimlyanam7Body.astro:74` `<em>ἐγὼ… σάρκινός εἰμι, πεπραμένος ὑπὸ τὴν ἁμαρτίαν</em>` with no `lang` (file has only 2 `lang="grc"` lines). Heaviest: `src/content/articles/duhi-v-temnice-…mdx` 112, `HomeAmbientPhrases.astro` 68, `SerdceHristaBody.astro` 42, `Rimlyanam7Body.astro` 37, `SerdceIDuhBody.astro` 24. **Caveat:** source-level, not final HTML; MDX counts include files that may not be the rendered owner for their route; the row's 289/39 was measured on built HTML | source census | Keep; add witness line; closure still needs the authoring primitive + final guard |
| 27 | `SYS-CONTENT-AUTHORING-PUBLICATION-CONTRACT` — orphan-MDX probe | **NOT REPRODUCED at source level** — 70 `src/content/articles/*.mdx`, every slug referenced somewhere in `src/pages|components|data`, generic `getCollection("articles")` present. This does **not** refute the row's Baptist Astro-body-vs-MDX divergence (not re-verified per route) | source | No change |

Rows re-verified: **27 of 39** (wave 1: 16; wave 2: 7 incl. 2 not re-verified; wave 3: 4 incl. 1 not reproduced). Remaining 12 are browser/PDF/HCM/editorial-original dependent (see "Not re-verified" list above plus `SYS-PRINT-LINKED-CARD-ATOMICITY`, `SYS-TOOLTIP-INTERACTION-OWNER-EXCLUSIVITY`, `SYS-READING-TABLE-KEYBOARD-SCROLL`, `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION`, `SYS-STRATEGIC-MAP-DIALOG-FOCUS-ENTRY`, `SYS-REVERSIBLE-CARD-DESCENDANT-ACTIVATION-COLLISION`).

### Wave 4 addendum — peer-review corrections + 7 more rows (Product re-anchored to `2dfd80191f27c777f329a7507d6994ae9d978ffc`)

**Re-anchor:** `09f06044..2dfd8019` = one commit (#2417 journal PDF word floor; 3 files: `journal-g3-history-publication-qa.yml`, `scripts/lib/journal-print-pdf{,-test}.py`). **None of the blobs cited in waves 1–3 changed** → all prior verdicts hold at `2dfd8019`. #2417 is now merged (cited in wave 1 as open).

**Arithmetic correction (mine):** waves 1–3 covered **26** unique rows, not 27 — `SYS-CONTENT-AUTHORING…` was counted twice (gbs2-next sub-claim + orphan probe). Corrected below.

#### Self-corrections after peer review (#616 CSS-governance, #618 full 39-row cross-check) — each replicated before accepting

| # | Row | Was (my w1–3) | Now | Why / experiment |
|---|---|---|---|---|
| C1 | `SYS-FAQ-COLLAPSED-FOCUS-EXPOSURE` | CURRENT | **FIXED-CANDIDATE** | **My search scope was wrong** (only `css/*.css`). `src/runtime/article-capabilities.css:124-143` (loaded via `ReaderActionsRuntime.astro`/`article-interactions.js`): `.faq-accordion__q[data-gb-faq-static]:disabled + .faq-accordion__body{max-height:none;grid-template-rows:1fr;overflow:visible}` (specificity (0,6,0) beats site.css (0,4,0)). SSR renders `<button aria-expanded="true" disabled data-gb-faq-static class="faq-accordion__q">` on all four routes (antisovetov 7, kod 8, hermenevtika 3, krajne 3 questions); `src/runtime/article-faq-accordion.js:19-33` applies `inert` progressively. Commit `58b2a68ba` 2026-11-28 (W460). No-JS witness still outstanding. |
| C2 | `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` | retire (FIXED) | **PARTIAL / NARROWED — keep** | **My mutation tested only the floor's bite direction, not the measurement's integrity.** Replicated #616 in isolated copy: control exit 0 → +120 unlayered rules exit 1 → **+9,504-char inert comment inside `@layer components{}` → exit 0** (floor bypassed; validator counts char spans incl. comments). Separately **+200 `!important` in home.css layer → count 52→252, `VALIDATION PASSED`, exit 0** via `--single` **and** the real `site.css` fan-out entrypoint (ceiling `null`). Also: 80% target informational by declaration; newly discovered layered roots get syntax check but no automatic baseline. The ratchet is real (bit in CI, `f3713feb9`) but gameable and Home is unbounded. |
| C3 | `GBS-LOT-PRINT-DIAGRAM-MICROTEXT` | FIXED-CANDIDATE (≈7.3pt inferred) | **FIXED-CANDIDATE — NARROWED/MARGINAL** (pt refined) | Reproduced #618's physical math: `css/site.css` `@page { size:auto; margin:14mm }` → content width 515.91pt; `viewBox 0 0 1040 390` → **0.4961 pt/unit**; 16px label → **7.94pt**; the two explanatory lines `LotJourneyDiagram.astro:42,44` (`font-size="14"`) → **6.94pt**. All >6pt; gate still measures computed px, not rendered pt. |
| C4 | `SYS-READER-PRINT-ACTION-LABEL-SEMANTICS` | retire (superseded) | **RETIRE-CANDIDATE / NARROWED** | `initializeExportTriggers()` rewrites `aria-label`/`title`/`aria-haspopup`/`aria-expanded` only; `GillSeriesRail.astro:240` keeps **`data-tip="Скачать"`** (reader-visible tooltip, 1 occurrence) and SSR keeps «Скачать PDF»/«Скачать страницу» before JS. #2417 (mandatory authored-PDF floor) is now merged. |

#### New confirmations (source-level, HEAD `2dfd8019`)

| # | Row | Verdict | Evidence |
|---|---|---|---|
| N1 | `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` | **OPEN — source-provable residual found** (I had HOLD'd this as live-only; #618 pointed at source) | `src/components/baptisty-rossii/BaptistyRossiiPodpolnayaPechatBody.astro`, sources `<li>`: «…факт сильно поддержан; **нужен оригинал или факсимиле документа до публикации длинной прямой цитаты**» — an instruction to the editorial team published in the reader bibliography → **manifest scaffold leak (1)**. Borderline editorial-meta, **owner decision** (limitation vs scaffold): «построчная сверка с изображениями страниц ещё не завершена» ×2 (same file: body `<p>` and sources `<li>`); `BaptistyRossiiIniciativnayaGruppaBody.astro` body `<p>`: «Отдельная многоисточниковая сверка этих чисел ещё не завершена. Поэтому надёжная формула для основного текста — <strong>несколько сотен верующих</strong>…». These phrases are outside the W14 historical marker set, so the W14 "zero matches" result stands. Recommend: add 4 fixtures to the existing row (1 leak, 3 owner-decision); no new row; do **not** blanket-remove limitations. |
| N2 | `GBS-CUSTOM-FONT-MATRIX-MIXED-FAMILY-RENDERING` | **CURRENT (structural claims reproduce from registry)** | `fonts/fonts.css` (49 `@font-face`, last change `4e4500b3d` 2026-11-25 "register exact authored Reader faces and explicit family aliases"): **Playfair Display** Cyrillic-only 400/600/700/400i — no Latin; **Inter** Cyrillic 300–600 — no Latin, no 700; **Source Sans 3** Latin **400 only** (Cyr 400/500/600); **Lora** no 700 (Cyr 400/500/600/400i/500i, Lat 400/400i/600); **Noto Serif Hebrew 400 and 500 are byte-identical** — `git show HEAD:fonts/NotoSerifHebrew/notoserifhebrew-{400,500}.woff2 \| sha256sum` → `b5535c575a15a5cccb8ac562dd2c606e39696236d86abc86d65946baf1dfacfe` for both. New «GB Mobile Classic Inter/Cormorant» families (Inter Lat 400–600; Cormorant Cyr+Lat 400–700) are a mobile registry — evolution, not a fix of the core tokens. Painted/CLS halves not re-measured. |
| N3 | `SYS-PRINT-LINKED-CARD-ATOMICITY` | **CURRENT** | 0 `break-inside` rules on `.context-links a` / `.series-card` across `css/*.css` + `src/runtime/*.css` → the diagnostic `break-inside:avoid-page` was never landed. |
| N4 | `GBS-PRINT-MEDIA-CONTRAST-COLLAPSE` | **NARROWED — root cause addressed by owner's chosen contract** | `css/site.css:213-226`: the universal print reset is still present but was **strengthened with `!important` on 2026-10-25**, with a comment citing this row ID: "Component sheets previously outranked the bare `*` reset: dark card surfaces survived while text was forced to #000, producing measured 1.09-1.53:1 print pairs. `!important` here is the contract: print ink/surface derive from this single source of truth." `background: transparent !important` (shorthand) also drops CSS image surfaces → black-on-white on paper. Residual = text over a **real `<img>`** (Biografii hero); no print rule found for it. MASTER's "Current problem" lead still describes the pre-10-25 mechanism — rewrite to the new contract; residual = Biografii hero + 16-route regression contract (as the row's own 10-28 text already says). |
| N5 | `GBS-SERIES-READER-COMPACT-DESKTOP-CAPACITY-CONFLICT` | **CURRENT** | `css/site.css` `body.gbs-world{padding-left:304px}` + `css/floating-cluster.css` `body.gbs-world:has(.gbs2-world[data-gill-v16]){padding-left:0}` — the descendant-dependent removal the row names reproduces verbatim. |
| N6 | `GBS-CHROME-LABEL-IN-NAME-MISMATCH` | **CURRENT — gate name ≠ gate method** | `scripts/chrome-label-focus-traversal-contract.mjs` (via `interactive-audit-runner.js:23`): the evaluated `TAB_TRAVERSAL` (l.60-101) collects focusables and compares accessible name to visible runs **without calling `.focus()` or pressing Tab** (0 matches for `press(`/`Tab` in the file); driver = `load` → `fonts.ready` → `waitForTimeout(800)` → `page.evaluate(TAB_TRAVERSAL)`. It is a settled static scan; the row's "never presses Tab; focus-only text mutation escapes" reproduces from source. Last change `84ce2a1e4` 2026-11-03 (docs only). |
| N7 | `SYS-REVERSIBLE-CARD-DESCENDANT-ACTIVATION-COLLISION` | **CURRENT** (confirms #618) | `src/runtime/article-heading-anchors.js:196` excludes only `.summary-card, .author-card, [data-gb-no-heading-anchor]` — no flip-card hosts. |
| N8 | `GBS-HERO-IMAGE-HIDDI-SOURCE-CAPACITY` | **NARROWED** (confirms #618) | `KrajneBody.astro:14` hero `<img src="…/og-krajne-isporcheno-600w.webp" width="600" height="315">` — single source, no `srcset`; `Rimlyanam7Body`, `SerdceSpravochnikBody`, `ChtoBibliyaBody`, `SerdceIDuhBody`, `NovoeSerdceBody` contain 0 `srcset`; `GillContextHeaderHero.astro` and `lot/LotFigure.astro` carry `srcset`. |

**Coverage after wave 4: 33 of 39 unique rows.** Remaining 6 HOLD: `GBS-HERMENEUTIKA-TRANSLATION-AND-COPY-QUALITY` (original TMSJ 27/2 pp. 113–139 needed), `GBS-NAGORNAYA-MENU-ICON-MISSING-FORCED-COLORS` (physical Windows HCM), `SYS-TOOLTIP-INTERACTION-OWNER-EXCLUSIVITY`, `SYS-READING-TABLE-KEYBOARD-SCROLL`, `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION`, `SYS-STRATEGIC-MAP-DIALOG-FOCUS-ENTRY` (native Tab/pointer/visual witnesses in a real browser).

---

## Per-row evidence

### 1. `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` — FIXED on main (row stale since 2026-11-20)

**Claim under test:** validator exits 0 with only 35.4/9.9/18.8% layered; no per-root floors; Home has no ceiling.
**HEAD facts:**
- `scripts/css-layer-validator.js` blob `3e3ffc61…` + `data/css-cascade-baselines.json` blob `00ea3f28…` (schemaVersion 1): per-root `layeredFloorPct` site 18.0 / home 35.3 / floating-cluster 10.1; `importantCeiling` site 200 / home `null` / floating-cluster 524. Baselines fail closed on schema drift/rogue root; genesis floors hard-pinned in validator (lowering requires editing both files). One invocation fans out to all governed roots via child `--single` runs and fails if any child fails.
- Wired: `css:layer:validate` ∈ `validate:static-publication` ∈ `deploy-candidate-contract.yml:131` + `deploy.yml:152`; `css-layer-baselines-contract-test.js` (negative fixtures: below floor→1, invalid→2, malformed baselines→2, rogue root→2) ∈ `source-authority-contract.yml:167`.
- Real-CI bite: `f3713feb9` (2026-11-30) message — deploy-candidate **failed** at 17.9% (<18% floor) and the author shortened selectors rather than lowering the floor.
**Distinguishing experiment (isolated `/tmp/layer-mut`, copies of css/*, baselines, validator):**
- Control: `node scripts/css-layer-validator.js css/site.css --ceiling=200` → exit **0**, "ratchet floor 18%: OK (measured 18.0%)".
- Mutation: emptied the two largest `@layer components{…}` blocks (48,117 chars) → exit **1**, `❌ Layered coverage 4.5% is under the ratchet floor 18% (governed by data/css-cascade-baselines.json…)`.
**Introduced by:** `2395b9ee8` 2026-11-20 `feat(css): close SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING — per-root ratchet floors`.
**Residual:** 80% target is informational by declared design; `home.css` ceiling is explicit `null` ("no ceiling yet — unlayered pilot root"). Neither is a defect under the row's own boundary.
**Closure criterion:** met. Recommend retirement; provenance here.

### 2. `SYS-DEPENDENCY-ADVISORY-LIFECYCLE` — FIXED on main

**HEAD facts:** `.github/workflows/dependency-security.yml` blob `1c2503d60…` has `schedule: - cron: '45 4 * * 1'` + `workflow_dispatch` (lines 23–25), `data/security-advisory-dispositions.json` (schemaVersion 1, dated `expiresAt`, empty list = zero accepted risk), `scripts/npm-security-contract-test.mjs`.
**Introduced by:** `709c61486` 2026-11-19 `fix(deps): close SYS-DEPENDENCY-ADVISORY-LIFECYCLE — scheduled audit + dated owner dispositions`. `git merge-base --is-ancestor 709c61486 3ce78622` → **NO** (landed after the row's 2026-11-27 anchor, so the row was accurate when written; it is stale now). MASTER quotes blob `65b45193` "not schedule" — superseded.
**Residual:** none required by the row's boundary ("scheduled detection/disposition residual" → both present).

### 3. `SYS-READER-PRINT-ACTION-LABEL-SEMANTICS` — STALE (superseded 2026-11-24)

**HEAD facts (`src/runtime/reader-actions.js` blob `47aeb713…`):**
- `readPdfArtifact()` (l.215–229) reads `meta[name="gb-reader-pdf"]` → `/reader-pdf/<sha256>/<slug>.pdf` with strict validation (route = pathname, 40-hex revision, bytes > 4).
- `exportCommands` (l.236–239): `download` «Скачать PDF» (real `<a download>`; disabled description «Файл пока не опубликован» when no artifact) + `print` «Распечатать».
- `initializeExportTriggers()` (l.303–312, called l.403) rewrites **every** `[data-action="print"]` trigger: `aria-label="Скачать или распечатать"`, `aria-haspopup="menu"`, `aria-expanded`, same `title`.
- Source still carries `aria-label="Скачать страницу"` (`GillSeriesRail.astro:240`) / `"Скачать PDF"` (`ReaderRail.astro:98`) in SSR, and a stale comment `GillSeriesRail.astro:235` ("→ window.print()"); these are normalized at runtime.
**Introduced by:** `dcdf910d8` (W173), `cd42c7171` (W174), `ea99bb54b` (W196), all 2026-11-24 — three weeks after the row's anchor (`9a68fe21`/`c734ad54`, 2026-11-03). PDF artifacts are build-generated (0 in `git ls-tree public/reader-pdf`); live artifact coverage not verifiable from this sandbox (gospod-bog.ru not in egress allowlist). Open Product PR #2417 "enforce mandatory authored PDF completeness floor" indicates coverage is still being made mandatory.
**Recommendation:** retire the label-semantics row; if MAX wants a live row, re-scope to "authored PDF artifact completeness per print route" with #2417 as the owner PR.

### 4. `GBS-JOURNAL-READER-SOURCE-LOCATORS-MISSING` — FIXED-CANDIDATE

**HEAD facts:** `src/components/article-pilots/diotrophes/FaithfulWitnessSupplement.astro` blob `ca895c6ae4…` l.144–148: `{pathway.id === 'paige-patterson' && (<span> <a href="#sources">Три документа SWBTS о решениях попечителей находятся в основной библиографии выше</a>. <a href="https://swbts.edu/…" rel="noopener noreferrer">Дополнительное заявление…</a> …</span>)}`. Target exists: `DiotrophesDraft.astro:449 <section … id="sources" …>`.
**Provenance correction:** MASTER says "the same component blob `ca895c6a` is present in #2348 HEAD … Neither candidate is merged." Both #2371 and #2348 are `CLOSED, mergedAt=null` (gh API), **but blob `ca895c6a…` is the HEAD blob of main** — the content landed via the owner integration chain (`a4ce6f16d` 2026-11-23 → merges `a2cd4f104`/`c4ddd0464` 2026-11-24 W171/W175). At the row's anchor `3ce78622` this file had no `paige-patterson` branch (verified `git show 3ce78622:…`). The row's "unlinked block" claim was true at its anchor and is false at HEAD.
**Remaining boundary:** native desktop/mobile nav to `#sources` on the Diotrophes route (390/1280, Light/Dark) — browser witness not taken here.

### 5. `GBS-SUMMARY-MICROHEADING-READABILITY` — PARTIALLY FIXED; residual is a `!important` override the fix missed

**Fix under test:** `1bded0722` (#2355, 2026-11-29) — `css/site.css` `.summary-card{--summary-heading-font-size:12px}` and `.summary-card__head{font-size:var(--summary-heading-font-size);line-height:1.35;letter-spacing:.14em}`; the 10px article-body override dropped its `font-size`. HEAD `css/site.css` blob `08793dee…` lines 172/174/200 confirm.
**Residual (HEAD):** `css/nagornaya-mobile-toc.css` blob `4a032d9d43fe…` contains a **top-level (brace depth 0, not inside `@media`, no body scope)** rule:
```
.summary-card__head{display:block!important;…;font-size:9px!important;line-height:1.1!important;letter-spacing:.2em!important;text-transform:uppercase!important}
```
It is loaded **after** site.css on Nagornaya routes (`NagornayaChast1PageHead.astro:65` site.css → `:350` nagornaya-mobile-toc.css; 9 PageHead components reference it). `!important` beats the 12px token regardless of order/specificity. The rule existed **before** #2355 (`git show 1bded0722^:css/nagornaya-mobile-toc.css` identical; last touched `ba9552dd5` 2026-11-13) and is unchanged at HEAD — #2355 did not touch the file.
**Exposure:** `.summary-card__head">Коротко` is rendered by `NagornayaChast{1..5}SectionSummary.astro`, `NagornayaChast{1..5}MainShell.astro`, `NagornayaIstochnikiMainShell.astro`, `NagornayaNakhodkiMainShell.astro`, `NagornayaSeriyaBody.astro`/`MainShell.astro` → **8 routes** (`/nagornaya/chast-1..5/`, `/nagornaya/istochniki/`, `/nagornaya/nakhodki/`, `/nagornaya/seriya/`).
**Exclusions checked:** no JS sets font-size on the heading (`js/reader-preferences*.js` only query it / wrap text into `.gb-summary-toggle__label`, which has no font-size rule anywhere → inherits 9px). The only other font-size declarations for this selector in the whole repo: site.css base (12px var) and `.summary-card[data-gb-summary-owner="1"] > .summary-card__head{font-size:inherit}` (no `!important`, loses). No existing contract asserts the heading's font-size (`grok-summary-rail-browser-contract.mjs`, `reader-summary-first-paint-browser-contract.mjs` check presence/first-paint only).
**Boundary:** source/cascade proof; **computed-style witness not taken** (no browser). 42 non-Nagornaya routes presumably now at 12px by the base rule — not individually re-measured.
**Minimal fix:** delete or re-tokenize the three typography declarations in the nagornaya rule (keep its color/layout intent); add `font-size ≥ 12px` assertion for `.summary-card__head` to `scripts/reader-summary-first-paint-browser-contract.mjs` with a Nagornaya route in scope.

### 6. `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE` — NARROWED; uncovered surface is now manifest (31 tokens)

**Fixed since anchor (`d9b5d32cc`, 2026-11-29):** `scripts/lib/mixed-script-tokens.js` (blob `65ba0c83…`) tokenizes `[\p{L}\p{M}]+` (single homoglyph + stress marks detected), strips URLs, has positive/negative fixtures incl. `Чекy`, `hе`, `academическую`, `хюперентюнхáней`; `article-qa.js` uses it on MDX/Astro bodies; `readable-audit.js` uses `mixedScriptHtml` on **built HTML** (text, alt, aria-label, title, placeholder, meta description/og/twitter; `<script>/<style>/<code>/<pre>` protected). `Чекy`, `hе`, `academическую` absent from `data/`, `src/`, `karty/` at HEAD. → The row's "three consecutive Latin characters" and "misses PageHead quiz payloads" text is stale.
**Gap (HEAD):** no script runs `mixedScriptTokens` over `karty/**/*.json` (grep: only `mixed-script-tokens.js`, `article-qa.js`, `readable-audit.js` import it; `readable-audit` walks `htmlFiles` only). Quiz pools (`*LearningData.ts`, `lotQuiz.ts`, `pastor-series-quizzes.ts`) scan **0** tokens → latent gap only.
**Independent measurement (Product's own tokenizer over all 16 `karty/**/route.json` string values):** **31 mixed tokens in 6 files.** Verified code points / JSON paths:
- `karty/shvatim/route.json` (blob `1004791e…`) `$.places[13].arch`: `Кенyon` — `y`=U+0079 `o`=U+006F `n`=U+006E inside Cyrillic; reader prose `<p>`.
- `karty/early-church/route.json` (blob `d4c14d82…`) `$.places[3].arch`: `Газa` — `a`=U+0061; **twice** in the same `<p>`.
- `karty/melachim/route.json` (blob `ce910507…`) `$.places[5].he_deep`: `Элияhу` — `h`=U+0068; transliteration line.
- Latin accented-vowel stress marks (class the owner itself called "real corruption" and fixed in `d9b5d32cc`): `avraam` (blob `87c94acf…`) `Харáн` (á=U+00E1, `$.places[2].lex.tr`), `Мицрáим`, `Хеврóн`, `Ховá`, `Шалéм`, `Аморá`, `Хаммáм`, `Цóар`, `Герáр`, `Шéва`, `нишбá`, `Кадéш`, `Мишпáт`, `лахáй`, `Бавéль`, `Мáри`, `Аштерóт`, `Карнáим`, `Кирьятáим`, `Хацацóн`, `Тамáр`, `Парáн`; `ishod` `матóк` (ó=U+00F3); `nachalo` `Арарáт`, `Кáлах`, `Аккáд`, `Бавéль`, `Рéсен` (note `nachalo` `$.places[1].lex.tr` = `"харе́й Арарáт"` — correct Cyrillic е+U+0301 and Latin á in the same string).
**Classification:** the first three are the exact `Чекy`/`hе` classes the row already tracks, now on the uncovered surface; the stress-mark set is the exact class the owner fixed in MDX. All are reader-visible (arch prose / lex transliteration / he_deep).
**Recommended narrowing:** row = "one mixed-script owner for `karty/**/*.json` (+ quiz pools) with the existing tokenizer; repair 31 tokens; negative fixture = one Latin homoglyph in a route.json". Do not create a new row.

### 7. `SYS-SCRIPTURE-EXACT-DESTINATION-REACHABILITY` — NARROWED (destination side fixed; labelling/ranking unchanged)

**Fixed since anchor:** `596fc2efa` (2026-11-28) item 2 — `reader-search-handoff.js` `fallback()` cleared `location.hash` unconditionally ("95% of anchored hits lost their target"); now resolves fragment first; unit case 11. `cc7425048` (2026-11-29) — handoff moved to `ReaderPreferencesHead`, 113/115 routes; region chosen from `[data-pagefind-body]`.
**Unchanged at HEAD (independent recount of `data/scripture-search-index.json` blob `38073837…` + read of `js/search.js` blob `26b97274…`):**
- 1,389 references / 3,550 occurrences; **1,620 (45.6%) `anchor:null`**; **803** refs first-record unanchored; **519** refs all-unanchored; 375 mixed. (MASTER: 1,559/3,474, 772, 507, 354 at `f63aac01`.)
- `__gbScriptureOccurrenceItem` tags **every** record `["Точное вхождение"]`; group header «Точные вхождения»; only differentiator is meta prefix `"Якорь · "` when anchored. `__gbRenderExactScripture` renders `occurrences` in **source order** (no sort).
- Home case reproduces: ref `evreyam:6` «Евреям 6» has 21 occurrences, indices 0–5 are `url:"/"` `anchor:null`, first anchored is index 10 → Enter on first result lands at `/` top labelled «Точное вхождение».
**Recommended narrowing:** remaining scope = honest route-level labelling for all-unanchored records + anchored-first ranking + mixed/all-unanchored fixtures; hash/handoff items are closed.

### 8. `GBS-LOT-PRINT-DIAGRAM-MICROTEXT` — FIXED-CANDIDATE; gate is CSS-level, not physical

**HEAD (`src/components/article-pilots/lot/LotJourneyDiagram.astro` blob `94044f38…`):** `<g … font-size="13" class="lot-journey-reference-labels">` + scoped `<style>@media print{.lot-journey-reference-labels{font-size:16px}}</style>`; `<text>` children have no own font-size (inherit). SVG `viewBox="0 0 1040 390"`, `width:100%`. Contract `scripts/lot-publication-browser-contract.mjs:261 exerciseJourneyPrintLabels` asserts 7 labels, computed 16 (print)/13 (screen), no overlap, no clipping; invoked at `:402`; run via `scripts/interactive-audit-runner.js:18,161–164` ← `npm run interactive-audit` ← `interactive-audit.yml` (runtime pattern includes `src/components/article-pilots/`).
**Gap vs closure boundary:** boundary demands "a rendered-PDF guard that measures substantive SVG labels"; the new guard measures **computed CSS px under `emulateMedia({media:'print'})`**, not physical pt in a paginated PDF. Inferred physical size: 16 × (5.93/13) ≈ 7.3pt — above 6pt but **inference, not measurement**.
**Introduced by:** `9001b1a2` (#2399, 2026-11-29). No later commit touched the two files.

### 9. `GBS-GILL-HISTORY-PRINT-TRAILING-BLANK-PAGE` — FIXED-CANDIDATE (inferred from D9 evidence)

**HEAD facts:** `b85ad8d20` (#2408, 2026-12-02 "D9 — закрывающая надпись печаталась перед содержимым") changes `createClosingGroup()` pairing (`isPairingBlock()` rejects keep-with-next markers/labels/header-nested; `hasContentBetween()` requires adjacency). Commit evidence: "Gill atlas A4 29 pp / Letter 31 pp: SDG is the LAST line of the last page … (was: above «Карта серии»)" — 4 Gill routes had the tail nested in `header.atlas-head`. The row's route `/articles/dzhon-gill-istoricheskiy-kontekst/` renders `GillContextMainShell` → `GillContextSectionSourcesAndSeriesTail.astro` → `GillEditorialAtlas.astro` (sole `atlas-head` owner in gill-context) and `GillContextPostArticle.astro` (`.article-end-sdg`). 29 pages with SDG last ⇒ no page 30. Blank-sheet guard exists: `print-paper-pdf-audit.py:75` (`non_white < 0.004` → failure) and `print-pagination-raster-audit.py:349`, both in `print-paper-contract.yml`.
**Boundary:** no PDF rendered here; the D9 measurement route list is not in the commit body beyond "4 Gill routes". Closure = one real A4 PDF of this route: 29 pages, 0 blank, SDG after «Порядок чтения…»; confirm route is inside raster-audit scope.

### 10. `SYS-FAQ-STRUCTURED-DATA-ANSWER-PARITY` — FIXED-CANDIDATE

`src/components/article-pilots/antisovetov/AntisovetovPageHead.astro` blob `ba01193b…` l.196 `FAQPage.acceptedAnswer.text` for Q1 now ends with: «…Практический тест такой: … Чтобы не обмануться, проверь внешние признаки: можно ли задавать вопросы без наказания, может ли несогласный брат оставаться полноценным членом тела, способен ли совет старейшин принять решение не по воле одного лидера?» — the exact three clauses the row says were omitted. Source-level; parity re-run (21/21) not executed here.

### 11. `SYS-MATERIAL-TYPOGRAPHY-GATE-FAILOPEN` — NARROWED

**Re-run on HEAD** (source tree `articles/`, default root of `typograf:dry`; `parse5@8.1.1` installed to isolated `/tmp/p5` and symlinked, Product deps untouched):
- `node scripts/typograf.js --dry-run` → `Would change: 11 files; scanned: 11; suggestions: {"quotes":7,"dash":0,"nbsp":2449,"ellipsis":16}`, **exit 0**.
- `node scripts/typograf.js --check --root=articles` → same 11 files, **exit 1**.
**Wiring:** `--check` mode (exitCode=1 on findings, `scripts/typograf.js:169`) introduced by `39185cca6` (#2398, 2026-11-28 — after row anchor). `grep` of `package.json` + all workflows: **no** `--check` usage; `typograf:dry` itself is in **no** workflow and no `validate:*` chain. So the row's "green check" is not a CI check at all today; the fail-open framing should become "strict owner exists but is unwired".
**Caveat:** MASTER's "6 files" vs 11 here may reflect #2398 rule changes, not only drift; same root, same command.

### 12. `SYS-TTS-ORT-PATH-CONTRACT-FALSE-RED` — CURRENT (unchanged)

`.github/workflows/tts-reader-polish.yml` blob `cf8f61b3…`: step `Check syntax and architecture` (l.86–87, `run: |`, **no `shell:`** ⇒ Actions default `bash -e`, no pipefail) runs `node scripts/tts-ort-worker-path-contract.js | tee reports/tts-ort-worker-path.log` (l.114). The next step (l.117–120) sets `set -o pipefail`. A failing contract is masked by `tee`'s exit 0. Matches MASTER lines 113–114/118 claim exactly.

### 13. `SYS-HEAD-ASSET-PROJECTION-PROLIFERATION` — NARROWED

**Recount at HEAD (`src/**/*.astro`):** `?v=<8hex>` literals: **6 in 2 files** (`ArticlesPageChrome.astro:182,184,201,234,235`, `ArticlesPageFooter.astro:53`) — MASTER: 493 in 81 files. Production-pinned `https://gospod-bog.ru/…` refs: 169 total, of which **37 `rel="manifest"`** and **30 `rel="alternate"` RSS** (the defect class: common head resources that should be local in non-production), remainder are JSON-LD `icons/icon-512.png` absolute URLs (correct for structured data). Commits `5ffaf1689`, `936f5614d`, `9dc9064dd` moved revisions to the single owner. Row should be narrowed to manifest/feed pinning + 6 residual literals.

### 14. `SYS-FAQ-COLLAPSED-FOCUS-EXPOSURE` — CURRENT (no-JS residual, source-level)

`css/site.css`: `.faq-accordion__body{display:grid;grid-template-rows:0fr;…}` (base, unconditional) and `:388 .faq-accordion__item:not(.open):not(.is-open) .faq-accordion__body{max-height:0;grid-template-rows:0fr;overflow:hidden;pointer-events:none}`. `@media (scripting:none)` exists only for `.quiz-*`; no FAQ override. Without JS every answer stays 0fr with no opener. (Print side was repaired by `360ccdcc2`.)

### 15. `SYS-DOCUMENT-AUTHORITY-ORDER-CONTRADICTION` — CURRENT

HEAD texts: `AGENTS.md:14–16` → #2 `main`, #3 source-of-truth, #4 `OWNER-INVARIANTS`. `docs/OWNER-INVARIANTS.md:15–17` → #2 `OWNER-INVARIANTS`+AGENTS, #3 `main`. `docs/DOCUMENT_AUTHORITY.md:12–16` and `docs/WORK_MODES.md:35–38` → `main` before invariants. Contradiction persists.

### 16. `SYS-READER-PROJECTION-SPEAKABLE-AUTHORITY-OVERWRITE` — CURRENT

Generic `class="summary-card" … data-speakable` still emitted on `<section>`: `HermenevtikaBody.astro:80`, `KodDaVinchiSectionSummaryTitleAuto.astro:7`, `KrajneBody.astro:16`. (Gill I/II not matched by this grep form; not re-verified.)

---

## Limitations

- No browser in sandbox → zero computed-style, AX, hit-test or PDF witnesses this wave. All browser-dependent verdicts are explicitly FIXED-CANDIDATE with the missing witness named.
- `gospod-bog.ru` not in egress allowlist → no live/production checks; everything is exact-HEAD source.
- Branch-protection API returned 403 for the integration → "required check" status of the cited workflows not re-read.
- Product remained read-only; all mutations were in `/tmp` copies.

## Reproduction anchors

- Clone: `git clone --filter=blob:none --no-cone https://github.com/FedorMilovanov/gb-is-my-strength.git && git sparse-checkout set '/*' '!/images/' '!/public/' '!/fonts/' '!/icons/'`; checkout `09f060445ff38fe6b335dabe5c7398fc300cb003`.
- CSS rule scan: any parser that enumerates `{…}` blocks per file incl. Astro `<style>`; filter selectors containing `summary-card__head` with `font-size`.
- karty scan: `node -e` walking all string values of `karty/**/route.json` through `require('./scripts/lib/mixed-script-tokens').mixedScriptTokens`.
- Scripture recount: load `data/scripture-search-index.json`, count `occurrences[].anchor != null`.
- Layer mutation: copy `css/`, `data/css-cascade-baselines.json`, `scripts/css-layer-validator.js` to a temp dir; empty the two largest `@layer components{…}` bodies; run the validator.
