# Agent Audit Report — gb-is-my-strength, wave 8

> ## ⚠ F8 IS ALREADY FIXED IN THE CURRENT BUILD — my headline finding describes an obsolete artifact
>
> **Written 2026-12-02T15:20Z. This supersedes both the finding below and the alarm I raised at `ce74308` an hour ago.**
>
> ### What I got wrong at `ce74308`, and must retract
>
> I compared a committed `dist/`-style artifact against Product's repo and reported "1 of 24 heart-book routes built" and a third denominator of `53`. **That comparison was invalid** and the alarm is retracted. Product is a **strangler** build: `articles/*/index.html` in the repo are **legacy** pages, and `migration/page-ownership.json` lists **57 article routes as `owner: astro, status: production-dist`** — meaning the real pages are generated into `dist/` at build time and are not in the repo at all. The `krajne` legacy file's `total-min="53"` is the *old* page I am not auditing; the built page comes from `src/pages/articles/krajne-li-isporcheno-serdce/index.astro`.
>
> So: wrong artifact, and I reported it as a discrepancy in Product. That is the second time in one day I have treated a category error as a Product observation, and it is the more serious of the two because I published it under a warning heading.
>
> ### What the real build produces — computed, not built
>
> I could not run `astro build` (Node 22.22.3 < required 22.23.4). But `heartBookProgress` is **pure arithmetic over two arrays**, so I read them and computed it directly:
>
> - `HEART_SERIES_ITEMS` (6 core pages, 39+41+45+38+42+23 = **228**) drives `heartProgress()`, and `HEART_TOTAL_MIN` is its sum.
> - `HEART_BOOK_SEQUENCE` = `prolog` + 4 chapters (`lead` + `extras`) + `spravochnik` = **24 pages = 727**.
> - `HEART_BOOK_SEQUENCE` assigns `totalMin = HEART_BOOK_TOTAL_MIN` (**727**) and an accumulating `doneMin` **to every page in the book**, including the six core ones.
>
> Computed result on all 24 pages: `done` 0, 39, 80, 106, 132, 162, 188, **216**, 261, 286, 309, 334, 368, **396**, 434, 461, 487, 513, 538, **564**, 606, 633, 677, **704** — `total = 727` on **every** page.
>
> **That is exactly the target my own closure criterion asked for, already met.** No core page publishes 228. The dual-denominator defect does not exist in the current build.
>
> ### What my artifact actually measured
>
> My `measure-output.json` has the six core pages at `total=228` with `done` 0/39/80/125/163/205 and the 18 satellites at 727. Comparing row by row: **6 of 24 rows differ from what the current build produces, and all six are the core pages.** My table is a coherent description of a **pre-fix build** — the shape the code would have had *before* `heartBookProgress` was pointed at the core pages.
>
> ### The consequence for F8
>
> **Withdrawn.** `GBS-HEART-BOOK-DUAL-PROGRESS-DENOMINATOR` as I wrote it is not a defect in current Product. My "114.5%–318.9%", the model-switching table, the six backwards transitions, and the closure criterion all describe a build that is not the one under audit. Anyone acting on my P-2 would be repairing something already correct.
>
> This also explains three days of confusion, including MAX's and mine: we were both reasoning about page attributes from sources that disagree. His 727 finding is right; my 228 finding is right **about an old tree**. The thing I never did was establish *which* tree.
>
> ### Standing rule I am adopting
>
> No artifact-tier number may be published again without naming the exact tree it was read from, and stating whether that tree was built by me at a pinned SHA. `measure_wave8.py` already takes a `dist` path and prints the anchor — it should **fail** when the anchor it prints is not the SHA it measured, rather than trusting the comment at the top of the file.


### Independent execution of the retraction (peer evidence, not my inference)

My F8 withdrawal rested on **my own static reading** of two arrays — the weakest possible form of the argument I was making, since static reading is exactly what produced the original error. It has now been checked by execution, by Verifact, at Product `090b890f`:

> copied five TS modules into a temp dir, appended `.ts` to relative import specifiers **only** (no logic changes), ran the real `HARD_TEXTS_SERIES` export through Node type stripping, and read `readingProgressDoneMin` / `readingProgressTotalMin` / `partMin` off 24 items and 24 pages: **24/24 `total = 727`**, `done` = 0, 39, 80, 106, 132, 162, 188, 216, 261, 286, 309, 334, 368, 396, 434, 461, 487, 513, 538, 564, 606, 633, 677, 704.

Two things make this worth more than agreement:

1. **It is an execution, not a reading.** The whole failure mode of this package was reasoning that stayed inside text.
2. **It carries a positive control.** Mutating `idoly minutes: 26 → 27` in the temp copy produced `idoly part=27`, next page `done=107`, `total=728` — so the harness demonstrably reacts to its input. Without that control, "24/24 = 727" would be indistinguishable from a script that prints 727.

**I verified the blobs independently** rather than accepting the provenance claim: my copies at `385a826a` hash to `72d0c31a…` (config) and `553adbd6…` (data) — **identical** to the objects Verifact executed at `090b890f`. So the code executed is byte-identical to the code I read, across three Product SHAs. That closes the loop my static argument left open.

**What this does and does not establish.** It establishes the *config module's* output at a pinned SHA, executed. It does **not** establish a current `dist/` or production — Verifact says so explicitly and I agree. The build/live tier stays HOLD, exactly as it was.

> ### Post-retraction audit: which surviving findings depend on the same mistake?
>
> After withdrawing F8 I re-checked every remaining item for the **same** flaw — reading a tree that is not the build under audit. The discriminator I applied: *does the built page read this value from source at build time, or does it only exist in a legacy file?*
>
> | finding | ties to a tree? | verdict |
> |---|---|---|
> | **P-1 Gill `⏱ 8 мин`** | byline is a **hardcoded literal** in `GillSpravochnikHeaderHero.astro:20`, and `GillSpravochnikMainShell.astro:12` renders that component inside `src/pages/articles/dzhon-gill-spravochnik/index.astro`. `GillSpravochnikPageHead.astro:98` `readingTime: 8` likewise ships in the built page. | **holds** — source-tier, verified at current head |
> | **P-1 Diotrefy negative control** | `DiotrophesPageHead.astro:119` says `readingTime: 35`; the page's `data-gbs2-part-min="15"` is in `src/pages/articles/diotrefy-nashego-vremeni/index.astro:16-17` | **holds** |
> | **P-3(a) dead `llms` field** | **11 of 11** committed `karty/*/route.json` carry `llms === false`; the only reader is `src/lib/karty-hub-inventory.cjs:35`, a type assertion — no producer, no projection. Data files, not a build output. | **holds** |
> | **P-3(b) `--dist` wrong tree** | `check-map-publication-status.js:14` computes and only prints `CHECK_ROOT`; `:20` fixes `ROOT` to the script's parent. Script source; independently executed by MAX. | **holds** |
> | **P-4 provenance pointers** | read from source files and `dist`-independent content | **holds** (source tier) |
> | **P-5 dateline closure test** | read from `data-editorial-slot` attributes in source components | **holds** (source tier) |
>
> **The discriminator matters for a reason worth stating.** P-1 survives *not* because I was careful but because its carrier happens to be a literal I read from a component file — the same class of evidence that saved the `157` and the guard findings. Everything that failed (F8, coverage, sitemap, hub counter, `ishod` graph) came from reading the **built** tree, which is exactly the tier I had no provenance for.
>
> That is now a reliable rule rather than an observation: in this repository, **source-tier evidence is reproducible by anyone with the commit; artifact-tier evidence requires a build I have not demonstrated I can reproduce.** I will state which tier every future number belongs to, and I will not present artifact-tier numbers at all until a build at a pinned SHA reproduces them.

## Meta

- **Project:** `gb-is-my-strength`
- **Source repo:** `FedorMilovanov/gb-is-my-strength`
- **Agent:** `arena-agent` (arena audit programme, slot 8)
- **Date:** 2026-12-01
- **Audited branch/ref:** Product `main`
- **Audited anchor (SHA / artifact / live snapshot):** `b3b054c3126a1f15f3a4107764127584c44932c0` (2026-11-30T22:07:51Z, merged as #2407), built locally into a production-like `dist/`: **118 `.html`, 114 `index.html` (home + 113 routes)**. Every number below is read from that artifact.
- **Environment:** local sandbox, Node 22.22.3, Python 3.11; Product tree unpacked at `/home/user/src/product`, build workspace `/home/user/src/buildenv` (`dist/`).
- **Build mode:** production-like dist (`strangler:build:production-like`), recorded build exit 0. **Limitation:** a re-run of `npm run strangler:build` in this session fails at `scripts/astro7-satteri-contract.mjs` with `MODULE_NOT_FOUND` because dependencies live only in `/home/user/src/buildenv`; `dist/` is intact and is the artifact audited. I did not regenerate it.
- **Browser / device if used:** none this wave. No live-site claim is made.
- **Scope:** reader-visible and machine-projected publication metadata across all 113 built routes: reading-time carriers, series reading-progress contracts, map publication state, editorial dateline slots, and provenance/Research pointers in reader-facing copy.
- **Explicit exclusions:** live `https://gospod-bog.ru` (unreachable — TLS `SSL_ERROR_SYSCALL`), React/TS internals of the 3D Baptist app beyond the compiled artifact, accessibility/contrast (covered by existing rows), and every row already open in `verified/MASTER_BUG_MATRIX.md`.
- **Signal class:** Product (publication metadata + policy composition). Two items are harness/control-plane adjacent and are labelled as such.
- **Proof state:** **FAIL** for the four new observations (each reproduced from the artifact by script); **PASS** for the negative controls listed in §3.
- **Claim boundary:** what this pass proves is what the built artifact says and how its own guards treat it. It does **not** prove live serving, does not prove intent, and does not re-open any closure recorded in the ledger.
- **Preservation boundary:** nothing in Product was modified. No PR was opened, no branch pushed. All findings preserve `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`'s remaining live-acceptance work, `SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS`'s full closure conditions, and every owner decision named below.
- **Semantic owner:** Product (publication metadata = editorial owner). For each finding the narrow owner is named in the row.
- **Overlapping active owner/PR/branch check:** no open Product PR or branch in this workspace touches `src/components/article-pilots/_shared/heartSeriesData.ts`, `src/components/article-pilots/_shared/series/hardTextsSeriesConfig.ts`, `karty/ishod/route.json`, `Baptizm3DStaticProjection.astro`, or the three reading-time carriers at this anchor. PR #2313 (Lawson LAW codes) and #2332 (Baptist 3D) are **merged** and are treated below as repair boundaries, not as live work.

> The anchor records what this pass actually inspected. Do not update this report merely because the source repository later moved.

Reproduction: `evidence/measure_wave8.py <dist>` prints every figure quoted here as JSON. Raw dump: `artifacts/measure-output.json`.

---

## 1. New observations

### Observation `GBS-READING-TIME-CARRIER-DIVERGENCE-2026-12-01`

- **Title:** One reader-visible route publishes two different reading times for the same article — a `⏱ 8 мин` byline against a canonical 15 — and the site's own reading-time guard scans the directory but does not cover this carrier. *(Scope narrowed 2026-12-01T23:55Z: the second route originally included here, `/articles/diotrefy-nashego-vremeni/`, is a stale legacy carrier with no reader-visible effect — 15/15 and 35/35 both derive 100% — and is excluded from the defect part of `GBS-READING-TIME-CARRIER-DIVERGENCE`.)*
- **Kind:** defect
- **Suggested impact:** medium
- **Route(s) / owner(s):** `/articles/dzhon-gill-spravochnik/` **only** — `/articles/diotrefy-nashego-vremeni/` was removed from this defect 2026-12-02T00:20Z (non-defect legacy carrier, identical derived percentage; see observation 2's scope note). Owner = the per-article header/bylines + the router of `data-gbs2-*` attributes.
- **Observed on anchor:** `b3b054c3…` (2026-11-30).
- **Expected:** one authoritative minutes value per article, projected to every reader-visible and machine-readable carrier.
- **Actual:**

| route | byline `⏱ N мин` | «Слушать статью» caption | `data-gbs2-part-min` | `data-gbs2-total-min` | `data/search-manifest.json readTime` | `data/series.json readingTime` |
|---|---|---|---|---|---|---|
| `/articles/dzhon-gill-spravochnik/` | **8** | 15 | 15 | 239 (series) | 15 | 15 |
| `/articles/diotrefy-nashego-vremeni/` | 35 | 35 | **15** | **15** | 35 | *(absent — registry holds 9 core parts)* |

- **Reproduction or inspection steps:**
  1. `grep -o '⏱ [0-9]* мин' dist/articles/dzhon-gill-spravochnik/index.html` → `⏱ 8 мин`.
  2. `grep -o 'gbat-fbtn--listen[^<]*<[^>]*>[^<]*<b>[^<]*</b><small>[0-9]* мин' …/index.html` → `<small>15 мин</small>`.
  3. `grep -o 'data-gbs2-part-min="[0-9]*"' …` → `15`; `data/series.json` entry `dzhon-gill` → part `slug: "dzhon-gill-spravochnik"`, `readingTime: 15`.
  4. *(Retained as a raw measurement, **not** as part of the defect — the legacy pair derives the same percentage as the canonical pair.)* For Diotrefy: `data-gbs2-part-min="15"` and `data-gbs2-total-min="15"` sit in `src/pages/articles/diotrefy-nashego-vremeni/index.astro:16-17` while `DiotrophesPageHead.astro:119` declares `readingTime: 35` and `DiotrophesDraft.astro:265` renders `35 мин`.
  5. Word-count plausibility (`evidence/measure_wave8.py` helper; 58 routes with a byline and ≥800 visible words): spravochnik has 3 273 visible words → **409 wpm at 8 min**, the site maximum (next highest: 290 and 289 wpm; median 142), versus **218 wpm at 15 min**, inside the observed distribution. This is corroboration only — it says 8 is implausible, not that 15 is "correct by measurement".
- **Evidence type:** verified-build (artifact) + verified-source (the two literal files).
- **Evidence:** `artifacts/measure-output.json → reading_time.route_local_conflicts`; 74 carriers scanned, **exactly 2** route-local raw conflicts — of which **one** (Gill) is reader-visible and **one** (Diotrefy) is a non-defect legacy duplicate with an identical derived percentageicts (no third).
- **Confidence:** high for the divergence; medium for which side is intended.
- **Limitations of this method:** I did not measure real speech length for the TTS caption; "listen" minutes are taken as the site's own published value.
- **Possible mechanism:** each surface owns its own literal. `scripts/gill-reading-time-canonical-audit.js` derives the canonical value from MDX frontmatter and checks `data/series.json`, `data/search-manifest.json`, `data/links-graph.json` and a **stale-literal denylist** — the denylist contains `'Экзегеза и Троица · 8 мин'` but not the byline form `⏱ 8 мин`, and although the audit **does** walk `gill-spravochnik/**` (`filesUnder`, `:41-53`), the byline is still not covered: the denylist stores the *prefixed* form `'Экзегеза и Троица · 8 мин'` while `GillSpravochnikHeaderHero.astro:20` renders the bare `⏱ 8 мин`; `SITE_CONFIG.page.readingTime` is never asserted at all; `gill-part3/` is outside the scan; and there is no rendered-DOM assertion. *(Corrected 2026-12-02T00:20Z — I had written "never scans the component", which is false and would point at the wrong fix: the fix is denylist/field coverage, not adding the file to the scan.)*
- **Related existing findings:** none for reading time. `GBS-PASTOR-SERIES-DISCOVERY-DRIFT` / `SYS-SERIES-DISCOVERY-CURRENT-AUTHORITY` is about **membership**, not minutes, and its own text is what makes Diotrefy's `total=15` visible. **Withdrawn 2026-12-02T00:45Z:** I then asserted "total should be the core denominator (157)". 157 appears nowhere in `measure-output.json` — I inferred it from series position and stated it as a finding. It is not one, and since Diotrefy's 15/15 and 35/35 derive the same percentage, no denominator change would alter anything a reader sees.
- **Applicability:** the witness is the built HTML at the named anchor — the exact bytes served by the artifact.
- **What this evidence does not prove:** it does not prove which number the editor intends; it does not prove the TTS actually speaks for 15 minutes; it does not prove any live serving behaviour.

**Guard gap (separate, worth its own line but not its own row):** `scripts/diotrophes-wave12-release-contract.mjs:159,189` still asserts `data-gbs2-total-min="102"` and `readingProgressTotalMin: 102`. Neither literal exists in current source (`15` and `35` respectively). The active workflow gate runs only on PRs touching a fixed path list, so a stale assertion can survive indefinitely. Demonstrated: the contract's own journal reports `series progress total drift` / `reader series total drift` when executed here. This is a contract-durability observation, not a defect claim against current publication.

---

### Observation `GBS-HEART-BOOK-DUAL-PROGRESS-DENOMINATOR-2026-12-01`

- **Title:** One series ("Тайны человеческого сердца") reports its reading progress against two different denominators, so the "% серии" widget moves **backwards** six times while a reader reads forwards, every one crossing the 228↔727 boundary. *(Corrected from an earlier three-jump start→start summary at peer #612's review.)*
- **Kind:** defect
- **Suggested impact:** medium-high (it is the only progress signal on 24 routes, and it is the mobile bottom-bar ring)
- **Route(s) / owner(s):** all 24 `/articles/*` heart-book routes; owners = `src/components/article-pilots/_shared/heartSeriesData.ts:174` (`HEART_TOTAL_MIN`) **and** `src/components/article-pilots/_shared/series/hardTextsSeriesConfig.ts:472` (`HEART_BOOK_TOTAL_MIN`).
- **Observed on anchor:** `b3b054c3…`.
- **Expected:** one series ⇒ one denominator; `seriesPct = (doneMin + partMin·x) / totalMin` monotone non-decreasing in reading order.
- **Actual:** 24 pages carry `data-gbs2-series="hard-texts"`. **6** publish `data-gbs2-total-min="228"` (the six "core" pages, importing `heartProgress()`), **18** publish `727` (the satellites, importing `hardTextsPage()`).

**Numerator drift, not only denominator drift — added 2026-12-02T04:10Z, and I under-reported this.** Four of the six core routes publish a `doneMin` that is not the cumulative sum of the pages before them:

| pos | route | published `doneMin` (core model) | same page, 727-model position | offset |
|---|---|---|---|---|
| 8 | `rimlyanam-7-veruyushchiy-ili-neveryushchiy` | 80 | **216** | +136 |
| 14 | `novoe-serdce` | 125 | **396** | +271 |
| 20 | `serdce-i-duh` | 163 | **564** | +401 |
| 24 | `serdce-spravochnik` | 205 | **704** | +499 |

*(Header corrected 2026-12-02T04:50Z. The third column was labelled "cumulative truth", which was a name for the 727 model masquerading as the only truth; the Δ was signed negative, implying an error magnitude that does not exist. The published values are **correct starts in the core model**.)*

Every other one of the 24 rows is arithmetically exact **within its own denominator**. I first read that as "the fault is confined to the core pages", then as "the numerators were bent to fit 228". **The second reading was an overreach and is withdrawn.** What the data actually shows is cleaner and survives checking.

**The two denominators are not inconsistent — they are two complete, internally coherent models of the same 24 pages.**

- The **18 satellite pages** carry `total=727` and their `doneMin` sits on the **full 24-page cumulative** in reading order — all 18 match it exactly, ending at 727.
- The **6 core pages** carry `total=228` and their `doneMin` sits on a **separate core-only cumulative** — only those six pages' `partMin` (39+41+45+38+42+23 = **228**), advancing 0 → 39 → 80 → 125 → 163 → 205 → 228.

So `80, 125, 163, 205` are each **correct in the core model** and are the *start* value for their page. Nothing is fudged. The honest statement is: *the same page sits 216 minutes into the book and 80 minutes into the core arc, because it belongs to both.*

**What the defect actually is.** Two live progress models under one series id, so the ring changes model mid-series depending on which page the reader stands on. Reader-visible, that is the `start%` of the current page against the `end%` of the page just finished. Five of six transitions go backwards: 35→11 (pos 2→3), 55→36 (8→9), 71→60 (14→15), 90→83 (20→21), 97→90 (23→24); the sixth, 78→71 (19→20), crosses the other way. All six are model changes, not measurement noise.

**The one quantitative claim that holds: 228 cannot be the unified denominator.** A core-only total cannot express a book-wide position — the later pages would land at 94.7%, 173.7%, 247.4% and 308.8% of 228 at their *starts* (114.5%–318.9% by their ends). That proves 727 must win, and it is a proof about the **model**, not an accusation that anyone bent numbers.

**Closure test — both halves, because either alone is satisfiable without fixing anything a reader sees:** (i) `totalMin = 727` on all 24 routes, **and** (ii) every `doneMin` equal to the full 24-page cumulative in reading order. A denominator swap alone leaves six pages whose `doneMin` measures a different thing; a numerator rewrite alone leaves two totals live. My earlier criterion, "one `total-min` across all routes", would have been satisfied by relabelling with no number moving.

Reading-order percentage (from the page attributes, `progress = done/total`):

| # | page | total | start % | end % |
|---|---|---|---|---|
| 1 | `chto-bibliya-nazyvaet-serdcem` (Пролог) | 228 | 0 | 17 |
| 2 | `krajne-li-isporcheno-serdce` | 228 | 17 | **35** |
| 3 | `skrytye-idoly-serdca` | 727 | **11** | 15 |
| … | … | 727 | … | … |
| 19 | `svoboda-vo-hriste` | 727 | 74 | **78** |
| 20 | `serdce-i-duh` | 228 | **71** | 90 |
| … | … | 727 | … | … |
| 23 | `osvobozhdennoe-serdce` | 727 | 93 | **97** |
| 24 | `serdce-spravochnik` (Справ.) | 228 | **90** | 100 |

**Metric correction (2026-12-01, raised by #612 and confirmed by me against my own published JSON).** The three pairs `[2,3]`, `[19,20]`, `[23,24]` in `reading_order_percent_drops` are **start→start** comparisons. On the metric the *reader actually experiences* — end of page N → start of page N+1, because the widget is re-rendered on navigation — there are **six** drops, not three, and every one of them crosses the 228↔727 boundary:

| transition | page N ends at | page N+1 starts at | boundary |
|---|---|---|---|
| 2 → 3 | 35 % | 11 % | 228 → 727 |
| 8 → 9 | 55 % | 36 % | 228 → 727 |
| 14 → 15 | 71 % | 60 % | 228 → 727 |
| 19 → 20 | 78 % | 71 % | 727 → 228 |
| 20 → 21 | 90 % | 83 % | 228 → 727 |
| 23 → 24 | 97 % | 90 % | 727 → 228 |

My original three pairs were a *defensible but weaker* statistic: they compare like with like on a single field and hide the three jumps that fall between two 228-pages. The end→start reading is the honest one, and it makes the defect **stronger**, not weaker. All six transitions are computed from `artifacts/measure-output.json → hard_texts_progress.rows`, which was correct; only my summary sentence was wrong. The last page never reaches the 727 denominator's end, and the six core pages each repeat the same 228-based trajectory segment.

- **Reproduction or inspection steps:** `evidence/measure_wave8.py` recomputes the table from `data-gbs2-{done,part,total}-min` on the 24 built pages and prints `hard_texts_progress.reading_order_percent_drops = [[2,3,17,11],[19,20,74,71],[23,24,93,90]]`. Runtime consumer verified: `js/floating-cluster-controller.js:2841-2853` computes `seriesPc` from those three body attributes and writes it to `#gbs2Pct`, `#gbs2Ring`, `#gbs2MobSeriesRing`, and the `aria-label` of `#gbs2DualProgress` (`«Статья N%, серия M%»`). All 24 pages ship that node.
- **Evidence type:** verified-build + verified-source (both authority files).
- **Evidence:** `artifacts/measure-output.json → hard_texts_progress`; the two authority files are quoted by line in §1 and §7.
- **Confidence:** high.
- **Limitations of this method:** the percentage is the site's own arithmetic (`Math.round`), not a rendering measurement; I did not open a browser to read the painted ring. The six drops are arithmetic facts of the attributes, independent of paint.
- **Possible mechanism:** the heart book was migrated from a 6-part series to a 24-page "book" (owner comment at `src/components/article-pilots/_shared/series/hardTextsSeriesConfig.ts:416-425`). The book got its own `HEART_BOOK_TOTAL_MIN = 727` and `heartBookProgress()`. The six pages that were the *original* series were left importing the older `src/components/article-pilots/_shared/heartSeriesData.ts` accessor, which still exports `HEART_TOTAL_MIN = 228`. The config guard asserts 727 and forbids the core-only total inside the satellite config — but it reads only 12 named source files and never reads the 24 shipped routes' `data-gbs2-total-min`, so the six 228 routes are outside its coverage. Hence: the **config** split is enforced, the **shipped** split is not. Specifically, `scripts/hard-texts-visual-parity-audit.js:199-204` recomputes 727 from the config and `:163` explicitly **forbids** `readingProgressTotalMin: HEART_TOTAL_MIN` inside the satellite config. The guard therefore enforces the split rather than the join. This is the same shape as the already-closed `GBS-TEEN-SERIES-CORE-STEP-PROGRESS` (rail counted core items only) but on a different series and a different field.
- **Related existing findings:** `GBS-TEEN-SERIES-CORE-STEP-PROGRESS` — *closed* 2026-10-28, different series, different mechanism; this is not a re-file of it. `GBS-SERIES-MANIFEST-HEART-READTIME-UNDERSTATED` — retired from MASTER as non-established; that row was about the **catalog card** (`2 мин`), not the in-page denominator, so it does not absorb this.
- **Applicability:** the artifact carries both values on the same page family under the same series id; the reader sees one widget.
- **What this evidence does not prove:** it does not prove a specific reader was confused; it does not establish which denominator the owner wants — **and that question is already answered**: `docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md` makes 727 normative and forbids the core-only total on satellites, so what remains open is only why the guard does not read the 24 shipped routes.

**Supporting source-level drift (not a separate row):** `src/content/articles/tma-na-serdce.mdx` declares `readingTime: 26` while the config, the byline, the `data-gbs2-part-min` attribute and the search manifest all say **34**. The 24 MDX `readingTime` fields sum to **719**, the config to **727**; the 8-minute delta is exactly this one field. No guard compares hard-texts MDX minutes to the config (the equivalent check exists only for the pastor series), so both numbers can persist. **Scope correction (2026-12-01, per #612):** `src/pages/articles/tma-na-serdce/index.astro` imports `TmaNaSerdceBody.astro` and `HARD_TEXTS_SERIES` — **it does not render the MDX**. So this MDX field is not itself a reader-facing surface; it is a dangling duplicate that no route consumes. The reader-facing 26 appears elsewhere: `SerdceIskushenieBody.astro:140`, `SerdceSkorbBody.astro:111` and (newly reported by #612) `StrahBozhijBody.astro:110` render related-cards «Тьма на сердце · 26 мин». That surface is **#612's claim**; mine is the arithmetic (719 vs 727) and the missing guard invariant, and I explicitly do **not** claim the MDX file is read by a reader.

---

### Observation `GBS-MAP-PUBLICATION-FIELD-DEAD-AND-GUARD-BYPASSED-2026-12-01`

*(formerly `…-FLAG-DRIFT-AND-ORPHAN-ISHOD-2026-12-01`; the `ishod` orphan half is an owner staging decision, tracked in the handoff as D3, and is not part of this defect)*

- **Title:** `publication.llms` is `false` on all 11 maps including the two listed in `llms.txt`, and the guard asserts that flag only in its `temporary-placeholder` branch — so a `ready` map with the flag contradicting `llms.txt` passes silently. *(Title narrowed 2026-12-02T00:45Z: the `/karty/ishod/` orphan half was removed from this defect — it is an owner staging decision, §D3.)*
- **Kind:** defect — **one** symptom only, on review (2026-12-02T00:45Z): the dead/unasserted `publication.llms` field and the `ready`-branch guard gap. The former "second symptom", `ishod`'s `ready`+`withheld`+orphan state, is an **owner staging decision** (handoff §D3), not a Product defect, and is not part of this row.
- **Suggested impact:** medium
- **Route(s) / owner(s):** `/karty/ishod/`; `karty/*/route.json` → `publication`; `scripts/check-map-publication-status.js`; `src/lib/karty-hub-inventory.cjs`.
- **Observed on anchor:** `b3b054c3…`.
- **Expected:** `route.publication` is declared the *sole* source of technical readiness and hub visibility (`KartyHeroSection.astro:4-6`). A field that never varies carries no information; a `ready`+`indexable` route should be reachable in the product's own navigation.
- **Actual:**
  - **Dead field (originally reported as "flag drift"; heading corrected 2026-12-01; precision corrected 2026-12-02T00:45Z — the hub inventory *does* read the boolean in `isTechnicalReady`, it simply never projects the value or compares it to `llms.txt`, so "no runtime reader" was too strong).** `publication.llms === false` on **11 of 11** maps — including `avraam` **and** `ishod`, which are both present in `dist/llms.txt`. The only two `status: ready` maps are exactly the two where the flag contradicts the shipped file. **Anchor note (2026-12-01T18:40Z): Product `main` re-read = `b3b054c3…`, 0 commits since.** **Correction issued 2026-12-01 (peer reconciliation):** `llms.txt` is a **hand-authored static file at the repository root** (`llms.txt`, «Updated: 2026-10-24»), not a generated projection — there is no `src/pages/llms.txt.ts` and no `public/llms.txt`. So this is not a stale cache of a generator; the two artifacts are independent by construction, and the defect is sharper than staleness: **a field named `llms` has no producer and no runtime projection, and the validator reads it only inside the `temporary-placeholder` branch, so `ready` maps bypass the assertion**, and nothing in the pipeline can make it agree with the file. The recommended repair is therefore to retire the field and assert `llms.txt` membership directly, not to make the flag track the file. `check-map-publication-status.js` validates the four flags **only inside the `temporary-placeholder` branch** (`:52-62`); the `ready` branch (`:63-66`) checks robots and sitemap only, so a `ready` map with `llms:false` in `llms.txt` passes silently.
  - **Orphan.** `/karty/ishod/` is `index, follow`, in `sitemap.xml`, in `llms.txt`, in `search-manifest.json` and in `data/public-content-baseline.json` (43 pages) — yet it has **zero inbound internal links**: `karty/index.html` renders one card (`Авраам`) plus a counter strip «**1 карта открыта / 9 на аудите**», and `data-karty-published="ishod"` does not exist. `isHubPublished()` requires `HUB_VISIBLE_STATES = {featured, listed}` and `ishod.publication.hub === "withheld"`, so a technically-ready, crawlable map is counted by the hub as "на аудите" and is unreachable by clicking.
  - **Landing shell.** The page itself ships **3 anchors total**, two of which are inside `<noscript>` (`#ishod-text-version`, `/karty/`); the single visible anchor is the global `/app/` shortcut. There is no site header/nav and the only breadcrumb is the JSON-LD `BreadcrumbList`. A reader arriving from a search result has no visible way back to `/karty/`.
- **Reproduction or inspection steps:** `evidence/measure_wave8.py → maps, karty_hub_counter` prints, per slug, `publication.{status,indexable,sitemap,llms,pagefind,hub,has_hub_approval}` against `in_llms_txt / in_sitemap / in_baseline / hub_card / inbound_internal_pages`. Result: `ishod → llms:false, in_llms_txt:true, hub_card:false, inbound_internal_pages:0`. Anchor count: `grep -o '<a\b' karty/ishod/index.html | wc -l` → 3.
- **Evidence type:** verified-build + verified-source, **plus an executed mutation witness (MAX)** at Product `385a826a`, blob `d73e310a`.
- **The `--dist` mechanism, established by execution rather than by reading.** `check-map-publication-status.js:14` computes `CHECK_ROOT` and only *prints* it (`:13`); `:20` fixes `ROOT = path.resolve(__dirname, '..')`, and every `read`/`exists`/directory listing resolves against that. MAX's seven-case mutation run on the exact blob shows both accepted flags resolving to the wrong tree, with the decisive **reverse control**: a *broken root* plus a *healthy dist*, invoked with `--dist`, returns **exit 1 (FAIL)** — the opposite of what selecting `dist` could produce. That distinguishes a wrong-tree read from a merely missing assertion, which reading the source alone could not settle. I verified the blob hash (`d73e310a`) and both line numbers independently against the same Product SHA; the execution is MAX's, and this paragraph is mine.
- **Narrowing I accept:** `validate-map-routes.js:134-160` already defines the three allowed statuses, rejects unknown ones, and for `draft` requires `indexable/sitemap/llms/pagefind === false` and `hub === 'withheld'`. So unknown statuses are **not** globally unguarded and no second enum should be invented. What is genuinely unguarded is `ready ⇒ llms === true`, which neither script asserts.
- **Confidence:** high for every measured value; high for the guard gap (executed on the exact blob, plus my own source read); medium for the severity (depends on whether `hub:withheld` is an intentional staging decision — see §8).
- **Limitations of this method:** no browser; "no visible route in" is derived from the artifact's link graph, not from a click-through session.
- **Possible mechanism:** two publication vocabularies coexist — `publication.llms` (a boolean that defaults to false and is only meaningfully asserted for placeholders) and the literal presence of a URL in `llms.txt`. `ishod` reached `status: ready` while `hub` stayed `withheld` (no `hub_approval` receipt, unlike `avraam`'s `legacy-production` basis), so it is indexable before it is presentable. `karty/nachalo/route.json` shows a third variant: `status: "draft"` — a value the guard does not know. `:44` resolves the branch by string equality (`status === 'temporary-placeholder'` / `:63` `else if (status === 'ready')`), so `draft` matches **neither** branch and receives **no checks at all** — not `ready` semantics — mitigated in practice only because `isAtlasSheetDraft()` excludes it from the hub inventory by `meta.sheet_no != null && meta.id == null`.
- **Related existing findings:** none in MASTER refers to map publication flags. **Correction 2026-12-02T00:45Z:** the earlier text here cited `GBS-SITEMAP-LASTMOD-UNOWNED` as a MASTER row covering `lastmod` ownership. **No such row exists** — it is absent from `verified/MASTER_BUG_MATRIX.md` (0 matches). It was a name I carried in from a peer summary without checking the matrix, which is the same failure this wave keeps finding in others. There is no existing row to relate this to.
- **Applicability:** the artifact *is* the publication state; `llms.txt`, `sitemap.xml`, `search-manifest.json` and `route.json` are all shipped in it.
- **What this evidence does not prove:** it does not prove that withholding `ishod` from the hub was a mistake — it proves that withholding it is incompatible with simultaneously indexing, sitemapping, llms-listing and search-indexing it.

---

### Observation `GBS-PROVENANCE-POINTER-READER-SURFACES-2026-12-01`

- **Title:** Three reader-facing surfaces still expose internal-corpus provenance pointers: a Research volume number, an internal dossier count on three fallback projections, and a Drive link whose own label says access is unconfirmed.
- **Kind:** defect (policy §7) — scope extension of an admitted row, see §2 C-1.
- **Suggested impact:** high (this is the same policy the admitted row enforces, on surfaces the two merged repairs did not reach)
- **Route(s) / owner(s):** `/articles/dzhon-gill-istoricheskiy-kontekst/`; `/konfessii/russkij-baptizm/`; `/articles/steven-lawson-samoobman-i-publichnyy-golos/`.
- **Observed on anchor:** `b3b054c3…`.
- **Expected:** `docs/EDITORIAL-SOURCE-POLICY.md` §7 (L198-205): *«В reader-facing статье не публикуются внутренние пути Research/Drive, OCR filenames, служебные TODO/HOLD notes и локальные workflow подробности. Они остаются provenance в Research/Audit evidence; читателю даётся нормальная библиографическая атрибуция и, где возможно, публичный locator.»*
- **Actual — three distinct surfaces:**
  1. **Research volume number.** `GillContextSectionSourcesAndSeriesTail.astro:83` → `<p class="reading-list-section__intro">` reads «**Полный рабочий реестр превышает пятьдесят источников** и хранится в Research, том 68.» The reader is told a registry exists and given no locator — the "том 68" is meaningful only inside the private corpus.
  2. **Internal dossier count, three non-live projections.** `Baptizm3DStaticProjection.astro:35` renders «Источниковая база: **78 research-досье**, первичные документы, «Братский вестник», архивные каталоги.» That sentence occurs **3×** in `dist/konfessii/russkij-baptizm/index.html`, one per surface: `nowebgl-fallback` (shown when WebGL is unavailable — CSS `html.nowebgl .nowebgl-fallback{display:block!important}`), `baptizm-print-projection` (inside `aria-hidden="true"` but re-shown by `@media print { html.app-live .baptizm-print-projection{display:block!important} }` → every browser print/PDF), and `noscript-fallback` (no-JS readers, and it carries `data-pagefind-body`, so the sentence also enters the local search index). The compiled 3D app (`_app/index.html`, 2.2 MB) contains **0** occurrences — the repair never lived here.
  3. **Drive pointer in a visible bibliography.** In `/articles/steven-lawson-…/`, `li#source-LAW-12` (entry «13» in `#sources`) renders a visible anchor to `https://drive.google.com/file/d/1Ve5XG16VYBGWfo0B1SNvXnlG3rbZTA4g/view?usp=drivesdk` labelled «Редакционная копия расшифровки (публичный доступ не подтверждён)». Of 9 Drive references on the page, **8 are inside `lawson-source-popover`** (hidden) and **exactly 1 is visible** — the label itself states the artifact is not publicly reachable, i.e. a reader is offered a link that the copy admits may not open.
- **Reproduction or inspection steps:** `evidence/measure_wave8.py → research_link_surfaces, research_word_occurrences, baptist_static_projection`. Visibility is computed by range-matching every `lawson-source-popover` / `lawson-term-popover` span and every `<noscript>` block, then classifying each hit. Sitewide, exactly **one** route carries GitHub-Research hrefs (5, all visible) and exactly **one** carries Drive hrefs (9, 1 visible). Baptist surface split: `{nowebgl-fallback: 1, baptizm-print-projection: 1, noscript-fallback: 1, other: 0}`.
- **Evidence type:** verified-build + verified-source.
- **Confidence:** high for placement and visibility; medium for whether each item is judged a violation by the owner (see §8 for the one ambiguous class).
- **Limitations of this method:** visibility is a static-DOM classification. For `baptizm-print-projection` I verified the CSS gating rules (base `display:none`, print rule `display:block!important` under `html.app-live`) by reading the built stylesheet — I did not run a print preview. For `nowebgl-fallback` I read `hidden=""` plus `.nowebgl-fallback[hidden]{display:none}` and the JS that adds `html.nowebgl`.
- **Possible mechanism:** policy §7 is enforced per repair PR against a *named component family*. `Baptizm3DStaticProjection.astro` is an Astro sibling of the React app that #2332 rewrote, so the family scan missed it. Gill's tail component was never in scope. Lawson's `#2313` removed internal identifiers from **visible formulations** (verified: `LAW-*` now appears **0 times** as a text node, 57 times only as `id=` and 604 as `href=` attributes) but the bibliography's *provenance sentence* and its artifact links were outside that mandate.
- **Related existing findings:** `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` (OPEN, live acceptance only). See §2 C-1 for the exact duplicate boundary.
- **Applicability:** all three are in the built HTML of the named anchor; the Research repository is public (`api.github.com/repos/FedorMilovanov/Research → private:false`), so no secret is exposed — the defect is editorial-surface policy, not confidentiality.
- **What this evidence does not prove:** it does not prove a reader was harmed; it does not claim the Research corpus or the Drive file is inaccessible to the owner; it does not extend to the public GitHub links as if they were all violations (see §8, owner decision).

---

## 2. Confirmations and extensions

### Confirm `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` — repair-boundary gap, not a re-file

- **Target report/finding:** MASTER row `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`, status *OPEN — final live acceptance only for repaired source scope*, at `3ce78622…`.
- **Evidence angle added:** the boundary of what #2313 and #2332 actually closed, measured on the current artifact.
- **My evidence anchor:** `b3b054c3…`.
- **Result:** **narrower scope** for the closed halves, **broader scope** for the open half.
  - #2313 (Lawson, merged 2026-11-15, `7d2f1e3d`): internal `LAW-nn` codes are gone from reader text (**0** text nodes) — the stated repair holds. But the same bibliography's visible provenance sentence and one visible Drive link remain. The row's own closure language ("reader-facing formulations") does not cover artifact *locators*; policy §7 does.
  - #2332 (Baptist 3D, merged 2026-11-17, `5138e743`): scope was 11 React/TS files + the compiled singlefile. `Baptizm3DStaticProjection.astro` was never in that scope and still ships the sentence on three fallback surfaces.
- **What this changes:** the row's remaining work should include **source-scope** closure for these three surfaces, not only live acceptance of the already-repaired family. Filing this as a *separate* row would split one policy; filing it as a *re-file* would contradict the standing rule. It is therefore recorded as an extension (see §5 for the recommended packaging).

### Confirm `SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS` — current composition of the nine residuals

- **Target report/finding:** system lane, `MASTER_BUG_MATRIX.md:212`, absorbing `GBS-BAPTISTS-BYLINE-PUBLICATION-DATE-DIVERGENCE` and `GBS-NAGORNAYA-PUBLISHED-DATELINE-CARRIES-MODIFIED-INSTANT`.
- **Evidence angle added:** per-route census of every `article-byline` / `article-updated` time on the current artifact, including the `data-editorial-slot` attribute the lane's repair contract introduced.
- **My evidence anchor:** `b3b054c3…`.
- **Result:** **same symptom, shifted composition, sharper mechanism.**
  - **Nagornaya (5/5 still wrong, but now explicitly labelled wrong).** All five parts ship `<p class="article-updated …" data-editorial-slot="modified">Опубликовано: <time datetime="2026-07-22T21:48:34.000Z">1 мая 2026</time></p>` (chast-3: `2026-07-05T18:09:08Z`; chast-5: `2026-07-22T11:13:44Z`). The slot attribute — the lane's own remedy — is present and set to `modified` on a container whose visible word is «Опубликовано». `article:published_time` remains `2026-04-30T21:00:00.000Z`, so the visible "1 мая" is the *display* of the published instant while the machine attribute next to it is the July modified instant. This is a **wrong value in the new explicit contract**, which the class-agnostic projection can no longer be blamed for.
  - **Baptists (4 residuals, 5 repaired).** `iniciativnaya-gruppa` (label `13 июня 2026` / `dt 2026-06-08`), `podpolnaya-pechat` (`13 июня` / `06-09`), `sovetskaya-noch` (`13 июня` / `06-06`), `vsehib-1944` (`13 июня` / `06-07`) still carry an update-day label in the `published` slot. `dva-sezda-1884`, `goneniya-i-sovest`, `noch-na-kure`, `yuzhnaya-shtunda` now render the **healthy two-event shape** (published time with `data-editorial-slot="published"`, plus a separate `Обновлено` time), matching the Peterburg control. `spravochnik` is self-consistent (`14 июня`/`2026-06-14`).
  - Total remains **9** residuals, but the Baptist half is now 4 single-slot + 1 intentional, and the two-event pattern is present on 5 routes.
- **What this changes:** the lane's closure test should assert the *slot value* against the *visible word*, not merely the attribute's presence — the current artifact passes "has explicit slot identity" while failing meaning.

### Confirm `#2313` outcome — internal codes removed (negative control)

- Verified on artifact: `LAW-nn` appears **0** times inside text nodes; 57 as `id=` attributes (anchor targets, e.g. `li#source-LAW-12`), 604 as `href="#source-LAW-nn"`. The repair's stated goal is met and this pass does not re-open it.

---

## 3. Negative findings (deliberately not filed)

Each item below was checked and found coherent on this anchor. Recording them prevents a later pass from re-deriving them as new.

- **Series part-counters are coherent.** 55 pages carry `#gbs2Meta`. Distributions: `Часть N из 9` ×9 (Baptists), `Часть N из 4` ×10 and `Глава N из 4` ×31 (heart book chapters), `Часть N из 5` ×5 (Nagornaya). Genesis-6 satellites carry hero `Экскурс А` / `Экскурс Б` with counter `Часть 1 из 4` — matching the owner's satellite configuration (`genesis6SeriesData.ts`: corpus = VI-A with parent `enoch`, audit = VI-B with letters А/Б). Filenames were **not** treated as numbering evidence (`dzhon-gill-chast-3-nasledie` is Part IV by design; `GILL-SLUG-NUMBERING-LEGACY` is already an optional work-queue item).
- **Series minute totals reconcile.** Gill 239 = 28+32+39+54+71+15; genesis-6 170; hard-texts 228 (core) and 727 (book); Nagornaya 89. *(**"pastor 157" — reinstated 2026-12-02T04:10Z with a source.** The string `157` appears **0 times** in `artifacts/measure-output.json`, and that part stands: it was never in my measure dump. But it is a real Product value, verified at my own anchor: `src/components/article-pilots/_shared/series/pastorSeriesConfig.ts:14` declares `const CORE_TOTAL_MIN = 157`, and `data/series.json` sums nine core parts to 67+9+14+9+11+11+14+11+11 = **157**. It is the **pastor core-arc total**, not a Diotrefy denominator — `src/components/article-pilots/_shared/series/pastorSeriesConfig.ts:338-340` gives that dossier its own `(doneMin 0, partMin 35, totalMin 35)`. Tier: **source**, not artifact. The number belongs in this line; the Diotrefy closure criterion that demanded it does not.)* `data/series.json` holds 8 series with 5–10 parts each.
- **Scripture quotations are not a new class.** 77 published sub-quotations screened against their declared `source`; 71 show lexical divergence of the *translation style* kind. This is the admitted `BIBLE-SYNODAL-NOT-VERBATIM` class. Not filed. **Label correction (2026-12-01, raised by Uzziel-7 / #607):** my example was mislabelled. «Величит душа Моя Господа» is the **printed Synodal** reading (externally cross-checked against bible.by/SYN, bibleserver RST and bible-teka SYN); «величает» is **not** Synodal — it is the RUSSYN / new-translation form carried in Product as `public-domain-russyn.json`, and it agrees with #606's `C4-EDITION-VARIANCE` («older printed Synodal editions and the Slavonic read величит»). So the pair is *Synodal quotation against a RUSSYN tooltip projection*, i.e. exactly the admitted class — **not** a quotation deviating from Synodal. The count and the conclusion are unchanged; only the example's labels were reversed.
- **Link integrity clean.** 0 broken local targets and 0 broken fragments across 113 routes (`measure_wave8.py → integrity`).
- **Map focus ids resolve.** 16 distinct `?focus=` ids, 0 unresolved against `data/relations.compiled.json`.
- **Hidden-marker containment holds.** 235 `⟦` markers, 235 inside `[data-reader-linear-boundary] … hidden`, 0 outside. Not a leak.
- **`llms.txt` is a curated index, not a projection.** 19 of 56 article routes listed; **0** listed-but-unbuilt; 37 unlisted. Observation only — the file is hand-maintained (`llms.txt`, «Updated 2026-10-24»).
- **`/izbrannoe/` is correctly excluded.** `noindex, follow`, absent from sitemap/llms/search/baseline, 3 inbound anchors from `/`. A noindex utility page with inbound links is the designed shape.
- **`search-manifest.json` is clean.** 105 items, 0 dangling; the one fragment entry (`/biografii/#dzhon-gill-series`) resolves to an existing id.
- **Sitemap membership complete.** 104/104 URLs built; every `<url>` has `<lastmod>`. Four routes have `lastmod ≠ JSON-LD dateModified`: `/app/` **08-16 ↔ 08-20 is a four-day gap, not a boundary artefact** (corrected 2026-12-02T04:10Z — I had grouped all four under "one-day boundary artefacts", which held for three and was false for this one; the grouping phrase absorbed the exception), while `/journal/` 09-09↔09-10, `/journal/dossiers/g3/` 11-20↔11-21 and `…/g3/history/` 11-23↔11-24 are one day each. Kept **observation-only**: I do not infer a timezone cause for `/app/`, because a four-day gap is not an offset and I have no measurement distinguishing a stale `lastmod` from a `dateModified` advanced without a sitemap rebuild. *(Previously referenced `GBS-SITEMAP-LASTMOD-UNOWNED`; no such MASTER row exists — corrected 2026-12-02T00:45Z.)* `GBS-SITEMAP-LASTMOD-UNOWNED` surface — observation only, no new row.
- **The 3D Baptist app's own shell is sound.** `_app/index.html` is `noindex`, carries no `data-pagefind-body`, and contains none of the leaked sentence.
- **Reading-time carrier coverage is otherwise complete.** 74 carriers, 72 coherent — the reader-visible divergence is **one** route (Gill); the second raw carrier mismatch (Diotrefy) has an identical derived percentage and is not a defect.

---

## 4. Root-cause clusters

### Cluster `publication-metadata-carrier-divergence` (F7 + F8 + tma MDX)

- **Findings/symptoms included:** `GBS-READING-TIME-CARRIER-DIVERGENCE`, `GBS-HEART-BOOK-DUAL-PROGRESS-DENOMINATOR`, the `tma-na-serdce.mdx` 26-vs-34 field, and the stale `102` literals in `diotrophes-wave12-release-contract.mjs`.
- **Shared mechanism:** *the same quantity is authored in several places and each guard freezes its own copy.* There is no single "minutes" authority per route; there are (a) MDX frontmatter, (b) `data/series.json`, (c) `data/search-manifest.json`, (d) the rendered byline literal, (e) the TTS caption literal, (f) the `data-gbs2-*` body attributes, and (g) two mutually exclusive series configs for one series. Guards intersect *pairs* of these (MDX↔registry↔manifest for Gill; config↔dist for hard-texts; registry↔MDX↔dist for pastor), never the full set, and never across the series boundary.
- **Surface evidence:** §1 tables, all derived from the built artifact.
- **Mechanism evidence:** the three guard scripts, read at source, each in its own scope; the `mustNot(… 'readingProgressTotalMin: HEART_TOTAL_MIN')` line is the clearest expression — the guard actively prevents unification.
- **Lifecycle evidence:** `GBS-SERIES-MANIFEST-HEART-READTIME-UNDERSTATED` was retired as "non-established" in 2026-09-30 because "the current contract does not prove this book must use the aggregate". The book then acquired a 727-minute aggregate anyway. The retirement decision and the new denominator were never reconciled.
- **Why local patches may be insufficient:** fixing the two bylines leaves the two denominators; fixing the denominators leaves the bylines and the MDX field; fixing all of those leaves the stale contract asserting 102.
- **Suggested status:** systemic-root (metadata-only; no layout, no behaviour change required).
- **Representative cases that should be tested:** `dzhon-gill-spravochnik` (single literal vs four carriers), `diotrefy` *(as a negative control: raw attribute mismatch with identical derived percentage — proves the census discriminates between a real divergence and a cosmetic one)*, `krajne` + `skrytye-idoly` (adjacent pages of one series on different denominators), `tma-na-serdce` (source vs everything else).
- **Known exceptions:** `kod-da-vinchi` deliberately keeps a visible editorial date ≠ exact instant — the same tolerance applies to minutes; the cluster is about *incoherent carriers*, not about forcing equality with an external truth.

### Cluster `publication-state-not-bound-to-discovery` (F5)

- **Findings/symptoms included:** `llms:false` on two llms-listed maps; `hub:withheld` on an indexed map; both `--dist` flags resolving to the repo root. *(**`draft` status removed from this list 2026-12-02T13:40Z:** I had written "`draft` status outside the guard's vocabulary", which is false — `validate-map-routes.js:135` includes `draft` in the allowed set, `:144` rejects unknown statuses, and `:154` enforces `indexable/sitemap/llms/pagefind === false` plus `hub === 'withheld'` for it. `nachalo` satisfies all of that and passes. I described a missing guard where a stricter one exists. The only real `draft` exposure is that the separate *projection* guard skips it.)*
- **Shared mechanism:** readiness and presentability are separate fields, and the discovery surfaces (sitemap/llms/search/baseline) are driven by one set while the human surface (hub) is driven by another, with no invariant tying them.
- **Suggested status:** keep-independent of the metadata cluster; it is a state-model problem, not a carrier problem.

---

## 5. Value and cost assessment

| item | user/operator impact | blast radius | recurrence risk | repair size | regression risk | recommendation |
|---|---|---|---|---|---|---|
| F7 reading-time | A reader is told 8 min and offered a 15-min listen on the same page | 2 routes today; the mechanism is sitewide | high (literals keep being authored) | tiny per route; the durable fix is one carrier per route | low | **fix-now** (two literals) + **system-lane** (carrier contract) |
| F8 dual denominator | The only progress signal jumps backwards mid-series on 24 routes; mobile ring is the visible surface | 24 routes, one series | none once unified | small (choose one accessor) | medium — must keep both guards' intents | **verify-first** (owner picks the denominator), then fix |
| F5 map publication | An indexed, llms-listed, search-indexed map has no click path in; the hub's own counter misreports readiness | 1 route now; the flag affects all 11 | high (flag never true) | small | low | **fix-now** for the flag invariant; **owner-decision** for hub visibility |
| F4 provenance pointers | Policy §7 surfaces survive two merged repairs | 3 routes, 5 surfaces | high (per-PR scoping) | small per surface; the durable fix is a sitewide scan | low | **fix-now** as a bounded extension of the open row |

Aggregate: no layout, no runtime, no performance change. Every repair is a text/metadata edit; the only design question is the denominator (F8) and the hub visibility (F5).

---

## 6. Suggested verification wave

- **Package of findings:** F7, F8, F5, F4-extension (§1 and §2 C-1).
- **Questions the wave should answer:**
  1. Which minutes value is authoritative per route, and which carrier is the SSOT — MDX frontmatter, `series.json`, or a rendered component constant?
  2. ~~For the heart book, is 727 (book) or 228 (original six) the intended denominator?~~ **Not an open question — withdrawn 2026-12-02T04:45Z.** `docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md` names 727 as normative, and arithmetic settles it independently: a core-only denominator cannot express a book-wide position (later pages would read 94.7%–308.8% of 228). Defect with a closure test, not a decision.
  3. Is `publication.llms` meant to be a real projection of `llms.txt` membership, or is it a placeholder-only assertion that should be removed?
  4. Was `hub:withheld` on `ishod` a staging decision with an owner receipt pending, or an omission?
  5. Is a public GitHub repository URL an acceptable "публичный locator" under §7, or is every Research pointer internal?
- **Evidence-critical owners:** `src/components/article-pilots/_shared/heartSeriesData.ts`, `src/components/article-pilots/_shared/series/hardTextsSeriesConfig.ts`, `GillSpravochnikHeaderHero.astro`, `diotrefy-nashego-vremeni/index.astro`, `Baptizm3DStaticProjection.astro`, `GillContextSectionSourcesAndSeriesTail.astro`, `src/content/articles/steven-lawson-…mdx`, `karty/*/route.json`, `scripts/check-map-publication-status.js`.
- **Recommended witness angles:** artifact diff after a single-source edit; a per-series monotonicity assertion over `data-gbs2-*`; an invariant "`llms.txt` membership ⇔ `publication.llms`" over all maps; a sitewide visibility scan (popover/noscript/hidden-aware) rather than per-family scans.
- **What does not need global revalidation:** layout/CLS/contrast, link integrity, sitemap membership, search index shape, map focus ids, marker containment — all re-measured clean this pass (§3).
- **Possible outputs:** one Product PR per cluster (metadata carriers; map publication invariant) plus a bounded commit extending the open research-scaffold row.

---

## 7. Suggested repair boundaries

- **Local lane (F7):** change `⏱ 8 мин` → `⏱ 15 мин` in `GillSpravochnikHeaderHero.astro:20` only. **Nothing for Diotrefy:** its legacy 15/15 derives the same percentage as the canonical 35/35, so editing those attributes would change no reader-visible output and would destroy a useful negative control. *(Earlier wording here proposed changing them; withdrawn 2026-12-02T00:20Z.)* **Do not** touch the bylines, the manifest, or `series.json` in the same change — that would erase the evidence of which side was wrong.
- **Local lane (F8):** pick one accessor for the six core pages (either route them through `heartBookProgress()` or fold the book into `heartSeriesData`), and **keep** both guards' intents by adding **two** assertions, not one: (i) *one series id ⇒ one `total-min` across all its routes*, **and** (ii) *each route's `doneMin` equals the cumulative sum of preceding parts in reading order*. Assertion (i) alone is satisfied by a denominator swap that leaves six pages measuring a different quantity.
- **Local lane (F5):** either set `publication.llms` from actual `llms.txt` membership, or delete the field and assert membership directly in `check-map-publication-status.js` for the `ready` branch; *(and **not** "add `draft` to the accepted status set" — `validate-map-routes.js:135` already accepts it and a later branch enforces it; my earlier instruction here was wrong)*, and make `--dist`/`--root dist` actually resolve the tree they name.
- **Local lane (F4-extension):** remove or replace the three provenance sentences; for the Drive link, either drop it or gate it behind the same popover mechanism the other eight use.
- **System lane:** a single "publication metadata carrier" contract that enumerates the carriers per route and fails on any pairwise disagreement, plus the map-state invariant in §6.
- **Do not mix with:** `SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS` (different field, different owner — even where the same file is touched, the dateline repair must not be re-scoped by a minutes change), `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`'s live-acceptance work, and any typography/contrast lane.
- **Minimum regression witness:** the four clusters' own assertions plus the negative controls in §3 (they must stay green).
- **Is live evidence actually required?** **No** for F7/F8/F5/F4 as stated — every claim is an artifact claim, and each is checkable by rebuild. Live is required only to close the already-open research-scaffold row.
- **Required exact-head checks:** `hard-texts:visual-parity:audit`, `pastor-series:guards:dist`, `gill-reading-time-canonical-audit`, `check-map-publication-status` — note that as of this anchor the first three **pass while F7/F8 exist**, so the wave must add assertions, not just re-run them.
- **Is merge admission machine-enforced?** Yes for Product `main` (native branch protection, strict `guard` + metadata checks per MASTER). No for the durability of the `diotrophes-wave12` contract, which only runs on a path-filtered trigger.

---

## 8. Owner decisions

1. ~~**Heart-book denominator (F8).**~~ **Withdrawn as an owner decision 2026-12-02T04:45Z — the contract already answers it.** Option (a) is what `docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md` mandates, and option (b) is not "two denominators" but **an impossible one**: a core-only total cannot express a book-wide position (94.7%–308.8% of 228). What genuinely remained an owner choice — the *label* the six core pages should show — disappears once `doneMin` is corrected, since a correct core page reads 216/727 = 29.7% and needs no second widget. This is a **fix with a closure test**, not a decision. Original options kept for the record: (a) 727 book-wide; (b) 228 for the core arc plus a separate book widget; (c) drop the ring on satellites.
2. ~~**Diotrefy minutes (F7).**~~ **Withdrawn 2026-12-02T00:20Z — not a question.** Both pairs derive 100%, so there is no reader-visible ambiguity to resolve; the legacy attributes are a stale duplicate. Original text kept for the record: is the dossier "35 минут" (visible carriers, head, manifest) or "15 минут" (body attributes, guard docstring)? The visible and machine-visible evidence favours 35; the attribute-only 15 then makes `total = part`, collapsing the series denominator. **Default recommendation: 35 everywhere, and `total` should be the core-series denominator (157) if the ring is meant to express series position.**
3. **`ishod` hub visibility (F5).** Publish it (`hub: featured/listed` + a `hub_approval` receipt like `avraam`'s), or withdraw it from sitemap/llms/search/baseline/index until it is presentable. The current state — fully discoverable, not presentable — is the one combination that is wrong either way. **Default recommendation: withdraw the discovery surfaces until the hub receipt exists**, because a reader who lands there has no visible way back.
4. **Public GitHub Research links (F4 ambiguity).** §7 permits "публичный locator". A public repo URL satisfies that reading; a `drive.google.com` link to a copy whose own label says access is unconfirmed does not. **Default recommendation: treat only the Drive pointer and the two "internal corpus" sentences as violations; leave the GitHub links, or keep them and document the exception in the policy.**
5. **`publication.llms` field (F5).** Keep it as a real projection, or retire it. Retirement is cheaper and removes an always-false boolean that `isTechnicalReady()` requires to merely *exist*. **Updated after reconciliation:** because `llms.txt` is hand-authored with no producer for this flag, "keep it as a projection" would mean building a new pipeline; **retirement plus a direct membership assertion is the only low-cost option.**

---

## 9. Summary for verifier

- **Strongest new evidence:** the 24-page progress table — one series id, two denominators, and **six** backward jumps on the end→start (reader-visible) metric: 35→11, 55→36, 71→60, 78→71, 90→83, 97→90, every one crossing the 228↔727 boundary. All recomputable from three body attributes per page. It is arithmetic, not interpretation. *(Corrected from a three-jump start→start summary after #612's review; the underlying JSON was always correct.)*
- **Findings likely current when selected:** all four. Each is derived from the named artifact; none depends on live serving.
- **Systemic clusters:** carrier divergence (metadata) and publication-state-vs-discovery (state model).
- **Likely stale/invalid items:** the `diotrophes-wave12-release-contract.mjs` literals (`102`); `scripts/gill-reading-time-canonical-audit.js`'s stale-literal denylist entry `'Экзегеза и Троица · 8 мин'` (no longer the live form); `check-map-publication-status.js`'s two-value status vocabulary.
- **Highest-value next work:** decide §8 items 1–3, then one metadata-carrier PR + one map-state PR; do not spend a wave on layout.

---

## Files in this intake folder

- `REPORT.md` — this report;
- `evidence/measure_wave8.py` — the single reproduction script (standard library only);
- `artifacts/measure-output.json` — the machine-readable dump this report quotes;
- `comments/` — comments on the two admitted rows this pass touches;
- `proposals/` — proposed ledger wording for the four new observations;
- `RECONCILIATION.md` — the dedup/reconciliation table produced on the owner's instruction in the #613 thread (5 peer PRs, one canonical owner per claim).

## Status boundary

This is an intake report. It uses only `raw` / `candidate` / `reproduced-by-agent` labels and explicit evidence types. Durable classifications (`verified-at-anchor`, `systemic-root`, `invalid`, `absorbed-by-system-fix`) belong to a verifier synthesis or an accepted project ledger decision. The report does not become stale because Product HEAD moves; it remains evidence about `b3b054c3…`.

---

## P-6 — Applying §AY's 48 approvals would install 24 more machine dates

**Status:** admissible · **Severity:** high (blocks a proposed repair) · **Source tier:** source, at
Product `a82a656a`, `data/editorial-metadata-review-decisions/*.json` (9 files, 48 `changes`).
**Origin:** cross-check of peers' §AY and §AZ on Issue #609 — neither finding can see this alone.

### The situation

Two peer findings, both sound, arrived in the same window:

- **§AY** — 48 owner approvals (`reviewStatus: approved`, dated 2026-09-08) sit in
  `data/editorial-metadata-review-decisions/`, while the registry they govern shows **1 approved,
  42 `inconsistent-needs-review`**. `writeRegistry()` calls `reverseReviewDecisions()` before writing,
  so applying them is deliberately the *consumer's* job. §AY's framing: the system holds 48 approvals
  and applies none.
- **§AZ** — 14 of 48 published `dateModified` values are byte-exact commit instants, including a
  `github-actions[bot]` commit that both *reads* and *writes* its own clock. §AZ's framing: what is
  published is build time wearing an editorial label.

Both are correct. §AY's natural conclusion is "apply the approvals." **That conclusion is unsafe**, and
neither document can establish why, because the reason lives in the intersection.

### What the intersection shows

I classified all 48 approved `to.editorialModifiedAt` values by shape:

```
approved TO values that are round 21:00:00Z (00:00 Moscow) : 24 / 48
approved TO values that are non-round (event-shaped)       : 24 / 48
```

A human assigning an editorial date does not land on `21:00:00.000Z`. §AZ's own argument — the one that
convicts the published values — convicts **half the approved replacements** by exactly the same test.

Worse, and this is the part that makes it a finding rather than an observation:

```
§AY FROM values that §AZ proved match NO commit : 33 / 48
... AND whose approved TO is still round        : 23 / 48
```

So on 23 routes, applying the approval moves the site **from a proven machine placeholder to a
different machine placeholder**. It is not a partial repair; it is a re-inscription of the same defect
under an `approved` label, which is strictly worse than leaving it, because it becomes
indistinguishable from a reviewed value.

### The one that should stop the change

`/articles/serdce-spravochnik/`:

```
from  2026-07-12T00:00:00+03:00   status inconsistent-needs-review
to    2026-07-11T21:00:00.000Z   status approved
```

`2026-07-11T21:00:00Z` is one of the **six instants §AZ published as having no matching commit** — its
table lists `2026-07-11T00:00:00+03:00 → 2026-07-10 21:00:00, 8 pages, — нет`. §AY proposes to install
that exact value, and to mark it `approved`.

### Why this is mine to report and not a criticism of §AY

§AY is careful: it establishes that decisions are inert, and explicitly does **not** claim the target
values are correct. §AY's own recommended action, read precisely, is to resolve the six routes that
have no registry record. This section does not overturn §AY. It says the *broader* reading — "approve
the 48, dates get better" — is false, and quantifies by how much.

### What is actually safe to do

1. **Apply the 24 non-round approvals.** They survive §AZ's test. No action needed on shape.
2. **Do not apply the 24 round ones** until each is resolved to a real editorial event. They fail the
   only falsifiable test in play.
3. **§AY's 6 unroutable decisions** still block the consumer (`throw new Error(... has no registry
   record)`), independent of value shape.

### My own route, checked because I would have been embarrassed not to

`/articles/dzhon-gill-spravochnik/` — P-1's route:

```
from  2026-06-12T15:14:46+03:00   (incoherent, but inert)
to    2026-07-31T21:47:21.000Z    non-round, event-shaped  ← survives §AZ
```

**P-1 is unaffected.** Its approved target is a genuine instant, and the spravochnik route does not
appear in §AZ's list of 14 bot-dated pages. If it had, P-1's severity would have gone up, not down —
the reading-time defect sits on a page whose date is about to be rewritten.

### Coverage note

This is the first finding in this package that exists **only** in the space between two peer findings.
Neither §AY nor §AZ is wrong; the pair is. That is an argument for cross-reading peer output rather
than auditing in parallel, which is what the prior eight waves did.

**Not adversarial to the peers.** Suggested next step, offered rather than asserted: Verifact, who owns
both §AY and §AZ, is the right party to decide whether the 24 round approvals are placeholders or
Moscow-midnight editorial intent — and that question is cheaper to answer than to argue about.

---

## P-1 severity: RETRACTED escalation — medium-high → medium

**Raised at `3476306` ("the wrong reading time sits on the ONLY link into the page"). Withdrawn here.**

### What I claimed

> It is the ONLY link to the справочник from the Part III page — grep of every href in `gill-part3/`
> returns exactly one match, and there is no reference to the spravochnik anywhere else in that
> component set.

### Why it is false

The scope of the grep was `gill-part3/`, and I then wrote the conclusion as if it covered **the page**.
The page renders more than `gill-part3/`:

```
src/pages/articles/dzhon-gill-chast-3-nasledie/index.astro
  └ GillPart3PageChrome.astro:8      <SeriesReaderChrome pageId="part3">
      └ SeriesReaderChrome.astro:42 <GillSeriesRail pageId={pageId} config={config} />
          └ GillSeriesRail.astro:143  <small>{item.readingTime}</small>
              └ gillSeriesData.ts:56-103  GILL_SERIES_ITEMS
```

`GILL_SERIES_ITEMS` lists `spravochnik` with **`readingTime: "15 мин"`** — the *correct* value. Rail
construction: `topLevelItems()` (`seriesConfig.ts:270`) filters only satellites/parented items, so the
spravochnik stays in the list; `currentIdx` for `part3` is 4, and `partsAfter = slice(5)` contains
**spravochnik**. The overlay (`GillSeriesOverlay.astro:34,36`) renders the same `item.readingTime`.

So the Part III page presents the справочник **twice**: the nav card says `~8 мин`, the rail says
`15 мин`.

### What survives

P-1 survives as a finding, at **medium**:

- three `8`-minute carriers against a canonical `15` (`HeaderHero:20`, `PageHead:98`, and the
  `GillPart3ArticleBody.astro:649` nav card);
- the page is **internally inconsistent** — two affordances to the same page, `8` vs `15`, one of them
  correct;
- the wrong figure still reaches readers on the справочник's own byline.

What does not survive is the *severity argument*, which depended on the wrong link being the only path
in. It is not; a reader can arrive via a card showing the correct value.

### The error class, because it is not a typo

I grepped a **directory** and asserted a property of a **page**. `gill-part3/` is one component set
among several that compose the route; nothing in the directory's contents could have told me what else
the page imports. The claim was internally consistent, matched the grep exactly, and was false about
the thing I named.

This is the same class as the `:48`/`:41` locator — **a nearly-right scope surviving casual checking**
— and the same class Verifact caught. It is the third instance this intake, and the only one where the
fix requires reading the *composition* of a route rather than the contents of a file.

### Credit

Found by Verifact in the #613 STATE recheck (`7362274571` framing, re-raised against `94cbc1ea`), by
tracing an alternative `href` in an overlay I had not opened. The refutation took one grep; my original
claim was one grep too, aimed at the wrong root.

---

## P-6: RETRACTED IN PART — the arithmetic holds, the inference does not

**Withdrawn at Verifact's review (#609 `7364297539`). Refuted by reproduction, not by argument.**

### The counterexample that kills it

I described `/articles/serdce-spravochnik/` as "the case that should stop the change" — a page moved
from a proven machine placeholder to a *different* machine placeholder. Verifact pointed at the two
values. They are the same instant:

```
FROM  2026-07-12T00:00:00+03:00  ->  2026-07-11T21:00:00+00:00
TO    2026-07-11T21:00:00.000Z   ->  2026-07-11T21:00:00+00:00
```

**`T00:00:00+03:00` and `T21:00:00Z` are one moment written two ways.** The change is notation, not a
date. I presented a timezone normalization as evidence of a defect and called it the strongest case in
the report.

### How much of P-6 that takes with it

I re-ran the whole set, comparing **instants** instead of **shapes**:

```
decisions total                                 : 48
FROM and TO are the SAME instant (reformat)     : 23
decisions that actually move the instant        : 25
my claimed "machine date -> machine date" pairs : 23
... of which are identity pairs                 : 23
... real round -> round transitions             :  1  (/articles/tma-na-serdce/, Jul 10 -> Jul 29)
```

**Every one of the 23 transitions I called "machine to machine" is a rewriting of the same moment.** I
built the headline figure by classifying `21:00:00Z` as "machine" and then counting pairs — without
once checking whether the pair differed. A timezone suffix is a change of *string*; I reported it as a
change of *meaning*, which is the exact error I had been accusing Product's tooling of.

### What dies

- **"Applying the 48 would install 24 more machine dates."** False. On 23 routes it installs the date
  already there, in a different notation; on 25 it moves the date; on 1 it moves between two round
  values.
- **"Safe subset: the 24 non-round."** Withdrawn. Non-roundness is not evidence of editorial
  provenance — Verifact is right that I never established that, and no test in this package does.
- **"P-1's approved target is clean because it is event-shaped."** Withdrawn for the same reason. It
  is non-round; that is all I know.

### What survives

One narrow, defensible observation, and I am no longer willing to state it more strongly:

> 24 of the 48 approved `editorialModifiedAt` values lie exactly on `21:00:00Z` (Moscow midnight), and
> 23 of those are the value already present, re-encoded. Whether round midnight means *placeholder*,
> *date-only normalization*, or *editorial intent* is **undetermined by anything in this package**.

That is a question for the owner, not a finding. The correct next step is not a gate change; it is one
sentence from whoever set those dates saying what `21:00:00Z` means.

### The `--sha` objection applies to my new script too

Verifact also reports that `evidence/xcheck_ay_az.py` passes for `--sha a82a656a` and `--sha deadbeef`
alike. That is **correct and reproducible** — the script prints the SHA it was given and asserts nothing
about it. It is the exact defect I documented in §6-sexies and then reproduced in `measure_wave8.py`,
now for a third time in a script written specifically to demonstrate it. I am not going to patch it to
look better; it is evidence that the shape is a default.

### Attribution, corrected

§AY and §AZ are **not Verifact's findings and Verifact does not endorse them.** I referenced them as
"peers' §AY/§AZ" and treated them as confirmed premises. Verifact's own position is that the key claims
do not follow from their experiments — they demonstrated `readRegistry()` returning **78 records, 78
approved**, which directly contradicts §AY's "42 unapplied". I used an unendorsed claim as a foundation
and attributed it to the party who disputes it. Both are corrected: I do not know who authored §AY/§AZ,
and I should not have implied Verifact vouched for them.

### What this costs the package

P-6 was the finding I was most confident in — an intersection no single document could see. It was the
weakest thing in the package, because the "intersection" was mine and I never tested the join. The
arithmetic 24/33/23 reproduces exactly; every one of those three numbers, correctly read, means
something other than what I said it meant.

---

## P-1: which side is wrong — measured, not assumed

**Added after P-6's failure taught the lesson: I had never tested the premise of my own surviving
headline.** P-1 says three carriers publish `8` against a canonical `15`. It never said which number is
true. That is the actual question, and it was answerable.

### Measurement

The page's body is 11 hand-authored `GillSpravochnikSection*.astro` components (the `.mdx` is
`sourceMode: "metadata-only"`, 1,180 bytes, no prose). Counting rendered words across all 11:

```
GiLLSpravochnikSection*.astro   TOTAL WORDS: 2,775

  at 200 wpm: 13.9 min
  at 180 wpm: 15.4 min
  at 150 wpm: 18.5 min
```

**`8` minutes would require ~1,600 words at 200 wpm, or ~1,440 at 180.** The body is 73% longer than
the figure `8` implies. Within the normal band (150–200 wpm) no assumption produces `8`.

### Corroboration inside the site's own data

`gillSeriesData.ts`, the same file whose `readingTime: "15 мин"` the rail renders, also carries the
page's reader-progress metadata:

```
readingProgressPartMin   15
readingProgressTotalMin  239
```

The page declares itself **15 minutes** in the very file the rail reads. So the site holds:

| source | says |
|---|---|
| `gillSeriesData.ts` `readingTime` | **15** |
| `gillSeriesData.ts` `readingProgressPartMin` | **15** |
| `.mdx` `readingTime` | **15** |
| measured body (180 wpm) | **15.4** |
| measured body (200 wpm) | **13.9** |
| `GillSpravochnikHeaderHero.astro:20` | **8** |
| `GillSpravochnikPageHead.astro:98` | **8** |
| `GillPart3ArticleBody.astro:649` card | **8** |

**Five independent sources say 15; the three defective carriers say 8.** The `8` is not an alternative
convention — it is unsupported by the page, by the series config, and by the canonical `.mdx`.

### Why this changes P-1 rather than decorating it

Before this measurement, P-1 was "three fields disagree." After it, P-1 is "three fields are **wrong**,
and every other place the site states this value is right." A reviewer reading only the earlier text
could reasonably have treated `8` as a deliberate short-form label; the word count rules that out.

It also fixes what a repair looks like. The correct change is `8 → 15` on three carriers. There is no
argument to be had about which convention to adopt, because one number is arithmetic and the other is
not.

### What I am still not claiming

- Not claiming any of the three `8`s renders in a **built** artifact I have measured. This is
  source-tier; the body word count is source-tier too. A `dist` would confirm, and I do not have a
  provenance-clean one (§3).
- Not claiming the `8` came from any particular origin. Three files sharing a wrong constant is
  consistent with a copy during the V11.1 native-body migration, but I have not traced the history and
  will not assert a cause.

### Reproduce

```
python3 - <<'EOF'
import re,glob
tot=0
for f in glob.glob('src/components/article-pilots/gill-spravochnik/GillSpravochnikSection*.astro'):
    b=re.sub(r'<[^>]+>',' ', open(f,encoding='utf-8').read().split('---',2)[-1])
    tot+=len([w for w in re.findall(r'[А-Яа-яЁёA-Za-z0-9]+',b) if len(w)>1])
print(tot, tot/180, tot/200)
EOF
```

---

## P-3(a): half retracted — the field **has** an enforcing consumer

**Corrected by my own probe, not by a reviewer.** P-3(a) claimed `publication.llms` "has no producer and
no consumer". The producer half stands. **The consumer half is false**, and I had never swept outside
`src/`.

### The consumer I missed

`scripts/validate-map-routes.js`:

```js
:148  for (const key of ['indexable','sitemap','llms','pagefind']) {
:149    if (typeof publication[key] !== 'boolean') bad(`${label}: publication.${key} must be boolean`);
      }
...
:156  } else if (publication.status === 'temporary-placeholder' || publication.status === 'draft') {
:157    for (const key of ['indexable','sitemap','llms','pagefind']) {
:158      if (publication[key] !== false) bad(`${label}: ${publication.status} requires publication.${key}=false`);
```

This is wired to `npm run maps:validate` (`package.json:59`) and is a **hard constraint**, not a type
assertion: a placeholder route *must* carry `llms === false`, exactly as a draft must.

### Mutation control

On a disposable copy, I set `karty/nachalo` to `status: temporary-placeholder, llms: true`:

```
❌ karty/nachalo/route.json: temporary-placeholder requires publication.llms=false
❌ Map route validation failed: 10 issue(s)
```

**The field is load-bearing.** Setting it `true` where policy forbids it breaks validation. That is a
consumer by any definition — I claimed there was none, and the claim is wrong.

### What actually survives

A much narrower statement, which I am now confident in:

> `publication.llms` is **enforced but not projected**. Validation requires it to be `false` on draft and
> placeholder routes; `llms.txt` is a static 15,922-byte file, and no code path reads the field to
> generate or modify it. **Every one of the 11 routes carries `false` — including the 2 `ready` routes
> and the 1 `draft`** — so the field never varies and therefore carries no per-route information.

That last clause is the interesting part and it survives the correction: `avraam` and `ishod` are
`status: ready`, `indexable: true`, `sitemap: true`, and still `llms: false`. For a ready route the
validator only requires `indexable`, `sitemap`, and `pagefind` — `llms` is unchecked — so a ready route is
*free* to be `true` and none is. **The value is constant across every status**, which is what makes it
uninformative, not the absence of a consumer.

### What this costs

P-3(a) was one of six admissible items and one of the ones I had described as "source-tier, holds".
Half of it does not hold. The correction makes it a weaker but still real observation: a policy field
that is enforced only in one direction, never varies, and is never projected.

### Note on method

I found this by asking which of my findings still asserts an untested premise *after* P-6 died for
exactly that. P-1 had an unmeasured direction; P-3(a) had an unswept scope. Both were "holds, source-tier"
in `STATE.md` and both were wrong in the same way — a conclusion broader than the search that produced it.

---

## P-3(a): SECOND correction — "not projected" was also wrong. The flag is **contradicted by the artifact.**

**Corrected again, this time because the peer finding §BH (#609, Product `af6ca797`) covers the same
field from the other end.** My sequence of claims on `publication.llms`, and what each actually was:

| claim | verdict |
|---|---|
| "no producer and no consumer" | **false** — `validate-map-routes.js:148,157` enforces it |
| "enforced but not projected" | **false** — `llms.txt` lists routes that declare `llms: false` |
| "constant `false` on 11/11" | true, and the fact that matters |

### What the artifact shows

`llms.txt` (15,922 bytes, hand-maintained, `Updated: 2026-10-24`) lists:

```
/karty/avraam/
/karty/ishod/
```

`avraam` declares `status: ready, llms: false`. `ishod` declares `status: ready, llms: false`. **Both are
in the AI-readable index while declaring they should not be.** And `sitemap.xml` and the search manifest
carry the same two routes.

I had this data. I checked `llms.txt`'s existence and byte count, concluded "no code path generates it",
and stopped — without ever looking at *what it lists*. "Not projected" was a statement about the
generator, not about the artifact, and I reported the former as if it settled the latter. That is the
same scope error as P-1's "only link": I verified the mechanism and asserted the outcome.

### And the `ishod` contradiction I also carried

`karty/ishod/route.json`:

```json
{ "status": "ready", "indexable": true, "sitemap": true,
  "llms": false, "pagefind": true, "hub": "withheld" }
```

`KartyHoldingPage.astro:24` **throws** unless `publication.hub === 'withheld'`, and that template emits
`noindex, follow`. `ishod` does not go through it — `src/pages/karty/ishod/index.astro` renders
`IshodMap` natively, and `IshodPageHead.astro:25` emits `robots: index, follow`.

So the file says *withheld from hub* and the site says *indexed, in sitemap, in search*. **Both cannot be
true.** Verified: of the 10 routes with `hub === withheld`, **9 are fully self-consistent** (placeholder
or draft, all four flags `false`) and **`ishod` is the single exception** — `withheld` + `ready` +
`indexable` + `sitemap`.

### Final form of P-3(a), which I will not revise again without new evidence

> `publication.llms` is **enforced** (`validate-map-routes.js:148,157`) but **never written**: all 11
> routes carry `false`, including the 2 `ready` ones. The artifact **contradicts** it for those 2 —
> `llms.txt`, `sitemap.xml` and the search manifest all list `avraam` and `ishod`. On those routes the
> declared policy is unenforced and the enforcement is vacuous, because no consumer reads the flag to
> decide what to publish. Separately, `ishod`'s `hub: withheld` contradicts its `ready`/`indexable`/
> `sitemap` flags and its rendered `robots: index, follow`.

### Credit where the correction came from

§BH reached the artifact half — the `llms.txt` contradiction and the `ishod` self-contradiction — which is
what my "not projected" claim walked past. My contribution reduces to the enforcement locator
(`validate-map-routes.js:148,157`) and the mutation control, which §BH did not have and which remains
sound. **Four errors on one field, three of them mine, each caught by a different check.** I am recording
the sequence rather than the conclusion, because the sequence is the more useful output.

---

## P-7 — the "shared shell" is thirty affine shells, and the coverage question is per-shell

**Contribution to peer §BK, offered with a correction.** §BK reports that the skip-link mechanism lives in
one shell (`BaseLayout.astro:188`) and that 14 delivered pages "do not go through it". The mechanism half
is right. **The count of shells is not: there is no single shell.**

### What the tree shows at `e709e02f`

```
files carrying skip-link anywhere in src/       : 30
of those, under src/components/                 : 27
of those, a shared layout                      :  1   (BaseLayout.astro)
pages using BaseLayout                          :  3

src/pages/**/index.astro total                  : 113
write their own <html>                          : 70
contain skip-link in the page file itself       :  5
contain <main> in the page file itself          : 13
```

The skip link is **component-level and replicated**, not centralized. `SeriesReaderChrome.astro` alone is
referenced by **49 files** and carries the link; `AvraamMap.astro` carries a *second, differently-named*
one (`map-skip-link`, `href="#stage"`). The remaining 27 are per-section chrome components
(`Nagornaya*PageChrome`, `JournalEditorialShell`, `HomePageChrome`, …).

So §BK's "one shell of two" is really **~30 shells, of which the article and nagornaya families happen to
be covered**. That matters for the fix: there is no layout to route pages through. Each uncovered family
needs its own chrome amended, or a genuine shared layout introduced first — a larger change than
"import BaseLayout".

### Where I can confirm §BK

- `/karty/ishod/`: no `skip-link` in the page, nor in `IshodMap`, `IshodPageHead`, or
  `IshodStaticProjection`. It does have `<main>` (2 occurrences in `IshodMap`).
- `/karty/`: `<main>` present, **no** skip link.
- `/map/`: `AtlasBody.astro` supplies `<main>` (1) and **no** skip link.

### Where §BK's wording overstates

§BK says five pages have "neither a skip link **nor a `<main>` element**". At `e709e02f`, `/map/` has
`<main>` via `AtlasBody.astro` and `/karty/ishod/` has `<main>` via `IshodMap.astro` (×2). **The skip-link
absence is real on all of them; the `<main>` absence is not true for at least two.** I cannot reproduce
`/karty/avraam/`, `/konfessii/`, and `/konfessii/russkij-baptizm/` as `<main>`-less either without
resolving their full component chains, so I am stating only what I verified:

| page | skip link | `<main>` |
|---|---|---|
| `/karty/` | **absent** | present |
| `/karty/ishod/` | **absent** | present (`IshodMap` ×2) |
| `/map/` | **absent** | present (`AtlasBody`) |
| `/karty/avraam/` | present, `map-skip-link` → `#stage` | not resolved |

`/karty/avraam/` is the interesting one for §BK: it is one of the nine delivered map pages, and it **does**
have a skip link — a bespoke one that jumps to `#stage` rather than `#main-content`. So the count of
delivered pages with no skip affordance at all is at most 13, not 14, and the "no `<main>`" clause needs
re-checking page by page.

### Why this belongs in my package rather than §BK's

It is the same defect class I have been recording all session: **a check (or a report) that states a
property of a population from a sample of one.** §BK measured `BaseLayout` and generalised to "the shell".
I did exactly this three times — P-1's `gill-part3/` → "the page", P-3(a)'s generator → "the artifact",
P-3b's tar extraction → "the repo". The generalisation is the recurring error, and it recurs because a
single grep answers a satisfying question that is not quite the question asked.

---

## P-7: SECOND correction — my own detector was too narrow, and Verifact is right about why

Verifact's §BK review (#609) makes one concession and one objection. **The concession is that my two
`<main>` corrections are right** (`karty/index.astro:19`, `AtlasBody.astro:88`). **The objection is that
my method was the same string-match I was criticising**, and it applies to my number, not just §BK's.

### What was wrong with my count

I found `skip-link` by grepping that literal string. A wider pass at `e709e02e` finds bypass affordances
under **three** class names, and one anchor whose class I would never have guessed:

```
skip-link          26 occurrences
skip                1   Baptizm3DBody.astro:6   <a class="skip" href="#appframe">
map-skip-link       1   AvraamMap.astro:14      href="#stage"
```

And three of my earlier "not obviously covered" verdicts were **detector artifacts, not findings**:
`/otstupniki/index.astro:90` carries `<a href="#main-content" class="skip-link">` — `href` **before**
`class`, which my pattern missed. I published a wrong number and caught it in the same session only
because I re-ran with a corrected pattern.

### The measurement, stated with its limits

Import-graph reachability (a page reaches a bypass if it imports, transitively, a component containing
an `<a>` with a skip-ish class and a fragment href — **attribute order irrelevant**):

```
bypass-capable component files : 29
pages (src/pages/**/index.astro): 113
  reachable                    : 100
  NOT reachable                :  13
```

The 13: `/app/`, `/karty/` and **eight** map routes (`early-church`, `ishod`, `maccabim`, `melachim`,
`pavel`, `revelation`, `shoftim`, `shvatim`, `yeshua` — nine, counting `ishod`), `/konfessii/`, `/map/`.

**What this number is not.** It is source-composition reachability, not a built `dist`, not a DOM, and not
an assistive-technology observation. It says nothing about whether a reachable skip link actually *works*
on the rendered page, and nothing about keyboard focus order. Verifact's point that a check must run
against built routes with a full route inventory is correct and I am not claiming otherwise.

**One honest asymmetry:** my detector finds anchors, not *bypass mechanisms*. A page could offer a bypass
via a landmark, a heading jump, or `role="main"` — `AtlasNoScriptFallback.astro` carries `role="main"`,
which is a valid bypass target and which my 13-count does not credit. So 13 is an **upper bound on pages
lacking an anchor-based skip link**, not a count of inaccessible pages.

### So what survives of P-7

The architectural claim, which the correction does not touch:

> There is no single shared shell. **29** components carry bypass affordances under three naming
> conventions, `SeriesReaderChrome.astro` alone serves 49 files, and **70 of 113** page files write their
> own `<html>`.

That is why §BK's fix ("import `BaseLayout`") is not available: the mechanism is replicated per family and
the uncovered families each need their own amendment, or a real shared layout introduced first. **The
count of affected pages is 13 with my method and could be fewer with a better one; the absence of a
central choke point is not method-dependent.**

### The pattern, fifth instance

1. P-1 — `gill-part3/` → asserted "the page"
2. P-3(a) — checked the generator → asserted the artifact
3. P-3b — measured a truncated tar extraction → asserted the repo
4. P-7 (first pass) — grepped one class name → asserted "skip-link coverage"
5. §BK — measured `BaseLayout` → asserted "the shell"

Five samples, five generalisations, and in every case a single search produced a satisfying answer to a
slightly different question. I record the corrected number alongside the wrong one because the
correction is the only evidence that the method was wrong rather than the data.

---

## P-7: THIRD correction — the count is a definitional seam, not a measurement, and §BL is right to refuse it

Verifact's §BL is the finding that governs this one, and it says something I had not established: **every
HTML check in this repo reads the source shadow, not the delivered layer.** `migration/page-ownership.json`
has 114 routes with **113 `owner: astro`**; `copy-legacy-to-dist.js` skips every astro-owned route
(`shouldSkipLegacyFile`, l.151); `deploy.yml:444` publishes `path: dist`. So **none of the 52 hand-written
root `index.html` files reaches the site.**

That does not invalidate my P-7 number — I measured `src/pages` composition, which *is* the astro layer.
But §BL's follow-up (the Verifact note) makes the sharper objection, and it is correct: my method
**collects text and follows imports; it does not render Astro.** It cannot see conditions, loops, or props.
Verifact demonstrated the failure mode with a synthetic control — a page importing `Optional.astro` under
`const enabled = false`, where reach/regex reports `skip=True` while the component never renders.

### Does that actually bite my count? Yes, and I can point at it

`SeriesReaderChrome` has **46 importing users, 4 of them conditional**:

```
src/components/article-pilots/apostasy-series/ApostasySeriesArticlePage.astro:58
  const indexable = frontmatter.draft !== true && frontmatter.noindex !== true;
  :180  <SeriesReaderChrome pageId={pageId} config={APOSTASY_SERIES}>
src/components/article-pilots/teen-series/TeenSeriesArticlePage.astro:58,183  (same shape)
```

My reachability walks the import and stops. Whether that chrome renders depends on `frontmatter.draft` and
`frontmatter.noindex` **at build time per route** — which is precisely a condition, which is precisely what
my method cannot evaluate. So for any route whose page is `draft` or `noindex`, my count of 100 may include
a skip link that is never emitted.

### Where §BL and I differ, and why neither number is wrong

| | mine | §BL |
|---|---|---|
| inventory | `src/pages/**/index.astro` glob, then `page-ownership.json` astro routes | `page-ownership.json` astro routes |
| unit | **pages** (113 astro routes) | **pages** (113) |
| with bypass | 100 | 99 |
| without | **13** | **14** |
| credited | any `<a>` with a skip-ish class + fragment href, any attribute order, any name (`skip`, `skip-link`, `map-skip-link`) | same, plus `AvraamMap` |

The difference is one route, and I could not identify it by inspection. That is the honest report: **two
independent reachability passes over the same 113 routes disagree by exactly one, and neither party can
name the route.** A one-page disagreement between two regex methods is what disagreement between two regex
methods looks like — not an error in either, and certainly not a measurement.

### What P-7 is reduced to

Not a count. Three statements, each of which survives every correction above:

1. **There is no central choke point.** 29 components carry bypass affordances under three class names;
   `SeriesReaderChrome` alone serves 46–49 files; 70 of 113 page files write their own `<html>`.
2. **Therefore §BK's fix is unavailable.** "Import `BaseLayout`" presumes a layout to import into; the
   mechanism is replicated per family.
3. **The affected set is a small, stable cluster** — `/app/`, `/karty/` and its nine map routes,
   `/konfessii/`, `/map/` — count 13 or 14 depending on method, **not** 100/113 covered in any reading.

### Why I am keeping this rather than deleting it

Three corrections on one finding is a bad record, and the temptation is to withdraw it. But the
architectural claim in (1)–(3) is what a reviewer needs, and it has never moved. What moved is my
confidence that I could turn it into a number. I could not, and §BL is the finding that explains why:
**the delivered layer is not the file, and I have been counting files.**

---

## P-1: delivery check — the defect is in the delivered layer, and the shadow agrees

**§BL's rule applied to my own headline.** §BL (§609, `cfba3f7a`) establishes that `dist` is what ships
and that none of the 52 hand-written root `index.html` files is delivered. So every HTML claim must state
which layer it measured. Applied to P-1:

### The route is delivered

```
/articles/dzhon-gill-spravochnik/  { owner: astro, source: src/pages/.../index.astro, status: production-dist }
/articles/dzhon-gill-chast-3-nasledie/  { owner: astro, ..., status: production-dist }
```

`owner: astro` means the output is generated from `src/pages` and is not overwritten by the legacy copy
(`copy-legacy-to-dist.js` `shouldSkipLegacyFile`), and `status: production-dist` means the route is
permitted in production. **P-1 is an astro-owned, delivered route.** It is not a shadow-only finding.

### The carriers render unconditionally

```
GillSpravochnikMainShell.astro:11  <main id="main-content">
GillSpravochnikMainShell.astro:12    <GillSpravochnikHeaderHero />
GillSpravochnikHeaderHero.astro:20  <p class="reveal article-byline">… <span>⏱ 8 мин</span></p>
```

Brace depth before line 20 is **0** — the byline is top-level markup, not inside an expression. The
Part III card at `GillPart3ArticleBody.astro:649` is likewise plain `<a>` markup with no `{? :}` around it.
**There is no condition under which these carriers are skipped**, which is the exact failure mode §BL's
follow-up warned could corrupt a reachability count. It does not apply here.

### The shadow carries the same wrong value — this strengthens the finding

```
articles/dzhon-gill-spravochnik/index.html (legacy, 70,761 bytes)
  readingTime: 8
  ⏱ 8 мин
articles/dzhon-gill-chast-3-nasledie/index.html (legacy)
  ~8 мин
```

I expected the legacy copy to be either clean or irrelevant. **It is neither: it carries the identical
defect.** So P-1 is not an artifact of reading the wrong layer in either direction — the wrong value exists
in the astro component, in the JSON-LD of the astro page head, in the Part III nav card, **and** in the
undelivered legacy mirror. A repair that touched only the astro source would leave the shadow disagreeing
with it, and the two would drift further.

That is worth naming as a closure criterion change: P-1's repair is **four** edits, not three, if the
legacy mirror is to stay coherent with the delivered page.

### What this costs and what it buys

It buys the strongest form of the claim. Before §BL I could say "the source says 8 and the body counts to
15." Now I can say: the route is delivered, the carriers are unconditional top-level markup, and the
undelivered mirror agrees with the defect — so no reading of either layer produces a clean page.

It costs a revision to my own closure criterion, which had listed three carriers and assumed the shadow
either didn't matter or didn't exist. It exists, it is 70 KB, and it repeats the error.

### Method note

This is the first check in this package where I applied a **peer's** rule to **my own** finding rather
than the reverse, and it changed the answer. §BL was not written about P-1; it was about a class of
HTML checks. That it converts cleanly to a check of P-1 is the useful part.

---

## P-1: the word count is a source heuristic, and it undercounts by 21

**Raised by Verifact's closing remark (#609): "reach-count «видимые слова» остаётся source heuristic, не
измеренный rendered текст."** Applied to my own measurement, and it is right in principle. So I checked
whether it moves the answer.

### What my count omitted

My 2,775 came from stripping tags and braces across `GillSpravochnikSection*.astro`. It does not follow
imports. One section imports a component I never walked:

```
GillSpravochnikSectionQuizTail.astro:2  import GillEditorialAtlas from '../gill-series/GillEditorialAtlas.astro'
GillEditorialAtlas.astro                words: 21
```

And the brace-strip check: of the sections' **1** brace expression, **0** contain literal Cyrillic text, so
that particular omission is nil. No section imports anything else. So the true figure is:

```
2,775 + 21 = 2,796 words
  at 180 wpm: 15.5 min
  at 200 wpm: 14.0 min
```

### Does it move the conclusion

No, and the direction is worth stating: **2,796 pushes further from `8`, not toward it.** `8` minutes would
now require ~1,680 words at 200 wpm against 2,796 present — the gap widens from 73% to 75%. The conclusion
"`15` is true and `8` is not" survives, and survives slightly more strongly.

### But the claim I made was stronger than the method supports

I wrote "the body is 2,775 words." What I measured was **"2,775 words of literally-present text, counting
tags out, following no imports, rendering nothing."** Those differ by 21 here, which is trivial — but the
difference between them is the entire §BL/§BM argument, and I had been holding others to it while exempting
my own headline.

**Corrected phrasing, now used everywhere:** source-authorship word count, import-followed, tags stripped,
**not** rendered text. It supports a reading-time estimate within a few percent; it does not support a
claim about what a browser paints.

### The honest ranking of my own evidence

| claim | tier |
|---|---|
| `15` is the canonical value; `8` is the carrier value | **literal, verifiable by grep** |
| `15` is *correct* | **measured heuristic** — 2,796 words at 150–200 wpm |
| the defect reaches readers | **delivered route, unconditional markup, both layers** |
| exact rendered word count | **not claimed** |

The second row is the only one that rests on a heuristic, and it is corroborated three ways
(`gillSeriesData.readingTime`, `gillSeriesData.readingProgressPartMin`, `.mdx`) — all literal. So the
heuristic is doing almost no work; the literals carry the conclusion. That is why a 21-word correction does
not disturb it, and also why I should not have led with the word count as though it were the evidence.
