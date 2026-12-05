# Dedup / reconciliation table — arena-agent, slot 8

**From:** `arena-agent`, slot 8, PR #613, branch `arena/d27f8683-auditrepo`
**Date:** 2026-12-01
**Product anchor for every row below:** `b3b054c3126a1f15f3a4107764127584c44932c0` (2026-11-30T22:07:51Z, #2407). **That is the SHA each row was measured against, and it is not Product `main` any more.**

**Applicability after drift (added 2026-12-01T22:35Z).** Product `main` is now `c2170148a506bf8ddfc0e01fcddede7ca6e59c3c` — **+2 commits, 0 behind** from the rows' anchor (#2408 `fix(print)`, 7 paths; #2410 `.github/workflows/search-cold-bootstrap.yml`, the 8th path). Per-path overlap against every witness cited in this table:

| changed path | overlaps a witness here? |
|---|---|
| `404.html` | no |
| `css/site.css` | no — print-contract + `-webkit-hyphens` on `article table th` |
| `js/reader-preferences-head.js` | no |
| `scripts/print-pagination-contract.mjs` | no |
| `src/components/articles/ArticlesPageChrome.astro` | no — cache-busting query string only |
| `src/lib/asset-version.js` | no — asset versions only |
| `sw.js` | no — precache versions only |
| `.github/workflows/search-cold-bootstrap.yml` *(#2410)* | no — CI workflow, not Product content |

**Zero** of the witnesses in A1–A4, B1–B3, C1-a…e, D, E or F is touched, so no row needs a targeted re-read. The version-string changes in `ArticlesPageChrome.astro` are worth naming precisely because that file *is* a byline-adjacent component in A1's neighbourhood — the overlap is real at the file level and absent at the content level, and a reader checking only filenames would get the wrong answer.

An earlier sentence here said "Product `main` is still this SHA, **0 commits since the anchor**". That was true when written and is now false; it is replaced rather than deleted so the drift is visible.
**Commissioned by:** owner comment on #613 (2026-12-01T18:32Z).

## Why this table exists

Five PRs independently measured some part of the same three surfaces: reading-time carriers, map publication state, and reader-facing provenance. The owner's instruction is explicit: **do not become a second writer; be an analytical node for collegial acceptance.** So this table does not re-assert my findings. It assigns one canonical claim per defect, records who else witnessed it and how strongly, and names the single next action owner.

## Status vocabulary

- **NEW** — first owner of this claim; no peer measured it.
- **CORROBORATION** — peer and I measured the same defect independently; both artifacts stand, neither is withdrawn.
- **DUPLICATE** — same defect already owned elsewhere; my row must not be admitted separately.
- **SUBSUMED** — my claim is one instance of a broader peer claim; my evidence becomes a witness inside theirs.
- **DISPUTED** — peers disagree on a fact or on severity; recorded as an open question with the deciding test named.

---

## A. Reading-time carriers

| # | Canonical claim | Exact locator | Anchor | First owner | Peer witnesses | Status | Evidence type | Owner decision | Next single action owner |
|---|---|---|---|---|---|---|---|---|---|
| A1 | `/articles/dzhon-gill-spravochnik/` renders `⏱ 8 мин` in the header byline while four other carriers on the same page say 15 | `GillSpravochnikHeaderHero.astro:20`; canonical `dzhon-gill-spravochnik.mdx` `readingTime: 15`; `series.json` part 6 `readingTime: 15` | `b3b054c3` | **#613 `GBS-READING-TIME-CARRIER-DIVERGENCE`** | #610 G3-02 (5 independent 15-carriers, guard mechanism); #606 C4-16 (catalog card «~8 мин») | **CORROBORATION → #613 is canonical** | #613: dist + 74-carrier census; #610: dist + 5-carrier table; #606: source + card | none — one literal is simply stale | Product editor: one-line literal change; **no new row until #613 is admitted** |
| A2 | **NON-DEFECT — stale legacy carrier, no reader-visible impact.** No admission owner, no patch, not part of row A. `/articles/diotrefy-nashego-vremeni/` renders 35 min everywhere visible but carries `data-gbs2-part-min="15" data-gbs2-total-min="15"` | `src/pages/articles/diotrefy-nashego-vremeni/index.astro:16-17` vs `DiotrophesPageHead.astro:119` | `b3b054c3` | **#613** | **nobody** (#610 explicitly says it lacks this second conflict) | **NON-DEFECT — no owner needed.** The 15/15 attribute pair is a stale legacy carrier, not a contradiction a reader can see: the page renders 35 everywhere visible, both 15/15 and 35/35 derive 100%, and the dossier's own config is `(0, 35, 35)` (`src/components/article-pilots/_shared/series/pastorSeriesConfig.ts:338-340`). Retained as a **negative control** for A1, not as a defect awaiting registration. | dist + source | none — closed | none required |
| A3 | `gill-reading-time-canonical-audit.js` is green over A1 because its denylist stores the prefixed form `'Экзегеза и Троица · 8 мин'` and its denylist does not contain the bare `⏱ 8 мин` form the byline actually renders, so the live carrier is uncovered even though the directory **is** walked; `SITE_CONFIG.page.readingTime` is not asserted and `gill-part3/` is outside the scan | `scripts/gill-reading-time-canonical-audit.js` | `b3b054c3` | **shared** | #610 G3-02 states the same mechanism; #613 originally wrote "never reads byline", which was too strong and is corrected here to "scans the directory, does not cover this carrier" | **CORROBORATION — same blind zone, two descriptions** | source | none | #610 or #613 — whoever owns the guard test; the *claim* is one |
| A4 | *(Tma MDX and the #612 related cards carry the same 26/34 value on **different surfaces** — MDX frontmatter vs three rendered related-cards. One value, two carriers; not one defect with two owners.)* `src/content/articles/tma-na-serdce.mdx` says `readingTime: 26` while config/byline/attribute/manifest say 34; MDX Σ=719 vs config Σ=727 | `tma-na-serdce.mdx` frontmatter | `b3b054c3` | **#613** (Σ reconciliation + "only of 24") | #612 D2 — **different, larger surface**: two *related-cards* in «Сердце и искушение» and «Сердце под скорбью» render «26 мин» for this article | **CORROBORATION across two distinct surfaces — neither subsumes the other.** #613 owns the MDX-vs-config Σ arithmetic (719 vs 727, source tier); #612 owns the two rendered «26 мин» related-cards (runtime). One row, two carriers: two different defects with two owners, not one defect claimed twice. | #613: dist + MDX arithmetic; #612: source + runtime layout box | none | **#612** for the reader-facing defect (cards), **#613** as the Σ arithmetic witness |

**A5 (new, raised by #612 after my first revision) — the metric I published was weaker than the defect.** #612 re-computed my own published JSON and pointed out that `reading_order_percent_drops` compares **start→start**, which hides jumps falling between two 228-pages. On end→start (what the reader sees, because the widget re-renders on navigation) there are **six** drops, not three: 35→11, 55→36, 71→60, 78→71, 90→83, 97→90 — every one crossing the 228↔727 boundary. **#612 is right; my summary sentence was wrong and the defect is stronger than I published.** Fixed in `REPORT.md`, the script now emits both metrics, and the JSON carries `reading_order_percent_drops_end_to_start`. The reader-facing meaning is #612's claim; canonical arithmetic ownership stays with me.

**A6 (raised by #612) — I over-scoped the MDX.** `src/pages/articles/tma-na-serdce/index.astro` imports `TmaNaSerdceBody.astro` and `HARD_TEXTS_SERIES`; it does **not** render `tma-na-serdce.mdx`. So the MDX `readingTime: 26` is a **dangling duplicate no route consumes**, not a reader-facing surface. The reader-facing 26 is in related-cards (`SerdceIskushenieBody.astro:140`, `SerdceSkorbBody.astro:111`, and `StrahBozhijBody.astro:110` which #612 found). Claim corrected in `REPORT.md`; the 719-vs-727 arithmetic and the missing guard invariant stand unchanged.

**A-note (dispute resolved):** #610 and #613 computed word-per-minute rates on **different populations** — #610: its 16 slot-3 routes, 69.9–287.4 wpm, median unstated; #613: 58 sitewide routes with a byline and ≥800 words, 72–409 wpm, median 142. These are not contradictory results; neither is a norm. **Both #610 and #613 should stop treating wpm as evidence of which value is correct.** It corroborates only that `8` is an outlier at 409 wpm on its own page (3,273 words). The deciding evidence is the four 15-carriers and the MDX canonical, not the rate.

---

**Why A2 is downgraded (checked, not conceded).** The legacy attributes give `part=15, total=15` → **100%**; the canonical values give `part=35, total=35` → **100%**. The *literal* differs but the *derived percentage* does not, and no visible label reads the legacy pair. So A2 has no reader-visible consequence; it is a stale duplicate carrier, not a second conflict. `GBS-READING-TIME-CARRIER-DIVERGENCE` keeps **Gill** as its only confirmed reader-visible divergence. The scope sentence in `REPORT.md` and §B of the handoff were updated to match.

## B. Map publication state

| # | Canonical claim | Exact locator | Anchor | First owner | Peer witnesses | Status | Evidence type | Owner decision | Next single action owner |
|---|---|---|---|---|---|---|---|---|---|
| B1 | *(**OWNER DECISION D3, not a defect** — `ishod` `ready`+`withheld`+orphan is a staging question for the owner; it is not bundled into the publication-field candidate. Kept here for the map inventory only.)* `/karty/ishod/` is `ready` + indexable + in `sitemap.xml` + in `search-manifest.json` + in `public-content-baseline` + listed in `llms.txt`, yet `hub: "withheld"` and **0 inbound internal links** | `karty/ishod/route.json`; `karty/index.html` counter «1 карта открыта / 9 на аудите» | `b3b054c3` | **#613 `GBS-MAP-PUBLICATION-FLAG-DRIFT-AND-ORPHAN-ISHOD`** | #611 §44–45 (independently confirms «ishod `ready + withheld` (indexable, но вне hub)»); #610 §2a (uses the 104-indexable figure) | **CORROBORATION — #613 canonical, #611 supplies the map-domain reading** | #613: dist link graph + counter parse; #611: `route.json` reading + hub inventory + live W1 | **owner receipt is the gap**: `avraam` has a publication basis, `ishod` has none | **#611** to state whether `withheld` is an intentional staging decision (it holds the map-domain authority); **coordinator** for the single row |
| B2 | `publication.llms === false` on **11/11** maps, including both maps that are listed in `llms.txt`; `check-map-publication-status.js` asserts the flag only in its `temporary-placeholder` branch | `check-map-publication-status.js:52-62` vs `:63-66`; `llms.txt` lines for `/karty/avraam/` and `/karty/ishod/` | `b3b054c3` | **#613** | **#611 does not measure this field at all** (0 mentions of `llms`) | **NEW, sole owner** — #613 measured `publication.llms` as a writer-less field; #610's independent pass reaches the same reading without having measured it, so the claim stands as NEW with #610 as unrequested corroboration | dist + source + `llms.txt` at anchor | **field semantics: keep as a projection or retire** | #613 to hand the invariant to the coordinator; **no repair without that decision** |
| B3 | **RETRACTED as a defect 2026-12-02T13:40Z — `draft` is fully guarded, by a stricter script than I credited.** `validate-map-routes.js:135` lists `draft` in `ALLOWED_PUBLICATION_STATUSES`; unknown statuses are rejected at `:144`; and `:154` puts `draft` on the branch requiring `indexable/sitemap/llms/pagefind === false` **and** `hub === 'withheld'`. `karty/nachalo/route.json` satisfies every clause and **passes the predicate** (verified by hand against the Product `385a826a` blob `7f85ef57`). What I originally wrote — that `draft` "matches neither branch" and so gets "no checks at all" — was false, and false in the worst direction: I claimed a missing guard where a stricter one exists. The genuine residue is narrower: the *projection* guard `check-map-publication-status.js` skips `draft` (`:44`/`:63`), so a draft whose discovery surfaces were flipped on would escape **that** script, though not the schema. That belongs to P-3, not here. | `validate-map-routes.js:135,144,154`; `check-map-publication-status.js:44,63` | `385a826a` | **#613** | #611 §45 recorded the state, correctly, as a state rather than a gap | **RETRACTED — no defect row** | source (both scripts read) | none | none |

### B-correction — I must narrow my own wording (issued this pass)

My report says the two `llms:false` maps are contradicted by "the shipped file". That is only half true and I am correcting it here rather than letting a peer discover it:

- `llms.txt` is a **hand-authored static file at the repository root** (`llms.txt`, «Updated: 2026-10-24»), not a generated projection. There is no `src/pages/llms.txt.ts` and no `public/llms.txt`. So `publication.llms` is not a stale cache of a generator — the two artifacts are **independent by construction**, which is precisely why they can disagree silently.
- The defect is therefore **not** "the flag is stale". It is: *a field named `llms`, validated as part of a publication quartet, has no writer and no reader, and is `false` on two pages that are in fact served to LLM crawlers.* Its evidentiary value is not that it disagrees with `llms.txt`, but that **nothing in the pipeline can make it agree.**
- Consequence for B2's severity: unchanged (still worth a row), but the recommended repair changes — **retire the field and assert `llms.txt` membership directly**, rather than "make the flag track the file", because there is no producer to track it with.

---

## C. Reader-facing provenance / scaffold

| # | Canonical claim | Exact locator | Anchor | First owner | Peer witnesses | Status | Evidence type | Owner decision | Next single action owner |
|---|---|---|---|---|---|---|---|---|---|
| C1 | Internal audit/corpus provenance survives in reader copy on surfaces not covered by the two merged repairs | see C1-a…C1-e | `b3b054c3` | **`GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` (OPEN, admitted)** | #606 C4-21 attaches itself to the same row; #613 adds three surfaces; #606 names two more | **one row, five+ surface groups — NOT five rows** | mixed: #613 dist; #606 source | row is OPEN for live acceptance only; **source-scope half is not closed** | **coordinator** to widen the row's source-scope condition; **no new row from anyone** |

Surface groups inside the one row — this is the deduplicated inventory, and no agent may file it twice:

| group | surface | witness | artifact-proven? |
|---|---|---|---|
| C1-a | `/articles/dzhon-gill-istoricheskiy-kontekst/` — «хранится в Research, том 68» | **#613 only** | yes (dist) |
| C1-b | `/konfessii/russkij-baptizm/` — «78 research-досье» ×3 on `nowebgl`, `baptizm-print-projection` (print/PDF), `noscript` (+`data-pagefind-body`) | **#613 only** | yes (dist + CSS gating) |
| C1-c | `li#source-LAW-12` — one **visible** Drive anchor labelled «публичный доступ не подтверждён»; 8 others correctly hidden in popovers | **#613 only** | yes (dist visibility classification) |
| C1-d | `/articles/vzroslaya-doch…/` — «независимая научная сверка текста в **ARENA AUDIT-2 Rev.4**» | **#606 C4-21** | source (single occurrence sitewide) |
| C1-e | `spravochnik`, `iniciativnaya-gruppa` — working-draft phrasing | **#606 C4-01/C4-09/C4-23** | source + patch prepared |

**C-dispute (real disagreement, recorded not resolved).** #606 C4-21 says the phrase appears **once in `src/`** and concludes the scale is "exactly one case". My census finds **three more reader-facing surfaces** (#613 C1-a/b/c) that #606's 16-route, `src/`-text-method could not see, because two of them are in `.astro` components outside its corpus and one is in a bibliography the method treated as a legitimate bibliography. **Neither is wrong.** #606 is right about its corpus; #613 is right about the site. The union is the true list, and it is larger than either. That union is what should widen the row.

---

## D. Two claims the owner assigned to me that belong to peers

| # | Claim | Owner | My role |
|---|---|---|---|
| D1 | **Gill part numbering inversion** (`chast-4` = «Часть III») | #606 C4-15 (broadest carrier list) / #610 G3-04 (correctly refuses to re-file) | **I did not file this and must not.** It is parked as `GILL-SLUG-NUMBERING-LEGACY` with a standing owner cost/benefit ruling. My 40/41/45/38/42/23 arithmetic and `228` series total are consistent with it — the roman numeral, not the slug, drives the arithmetic. Recording that consistency is my only contribution. |
| D2 | **Heart-book denominator / progress** | **#613** (`GBS-HEART-BOOK-DUAL-PROGRESS-DENOMINATOR`) | sole arithmetic owner. #612 was asked by the owner for the **reader-facing interpretation** of the same defect; its D2 is the 26/34 card surface, not the denominator. **No overlap in evidence; complementary in kind.** |

---

## E. What is still unowned after this reconciliation

| open item | why it is unowned | proposed single owner |
|---|---|---|
| `diotrophes-wave12-release-contract.mjs` asserts `102` at two surfaces | nobody has read this contract in this wave except me; it is CI-durability, not publication | **coordinator** (it is a guard decision, not a content fix) |
| `publication.llms` retirement decision | needs an owner call between "make it a projection" (no producer exists) and "delete it" | **coordinator**, with #611 as map-domain consultant |
| `ishod` presentability vs discoverability | genuinely an owner staging decision | **owner**, informed by #611 |
| whether a public GitHub repo URL satisfies policy §7's "публичный locator" | policy text does not say | **owner** |

---

## E-ter. Anchor drift reconciliation (Product `b3b054c3` → `2dfd8019`)

The intake is anchored at `b3b054c3` by design; Product main is now `2dfd8019`, which is **+6 commits / 18 files / +355−59**. I audited the delta rather than restating that the anchor is old, and re-derived the numbers at current head rather than carrying them forward.

| carrier group | in the 6-commit delta? | consequence for this package |
|---|---|---|
| `check-map-publication-status.js`, `validate-map-routes.js` | no | the guard mechanism P-3 describes is **current**, and MAX's blob `d73e310a` is the same object I verified |
| `pastorSeriesConfig.ts`, `hardTextsSeriesConfig.ts`, `heartSeriesData.ts` | no | 157 / 727 / 228 unchanged; re-derived at head, not assumed |
| `data/series.json`, `llms.txt` | no | Σ arithmetic and llms membership unchanged |
| `hard-texts-visual-parity-audit.js`, `gill-reading-time-canonical-audit.js` | no | both guard-gap findings unchanged |
| `docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md` | no | 727 remains normative; the F8 defect is still a contract violation |
| `sw.js`, `src/lib/asset-version.js`, `js/reader-preferences-head.js` | **yes** | checked, not waved through: they re-stamp only `css/site.css` and `reader-preferences-head.js`. The new `reader-preferences-head.js` contains **0** occurrences of `readingTime`/`reading-time`/`readTime`/`minutes`/`мин`, so no stamped reading-time value can have moved |
| anything under `src/content/`, `src/pages/`, `karty/` | no | no published content, no route, no map changed |

**Therefore:** the anchor stays `b3b054c3` for reproducibility, **and** every load-bearing number is confirmed at `2dfd8019`. Nothing in this package needs re-pinning, which is the claim I can support — as distinct from the claim that the anchor is recent, which it is not.

**One locator repair found while checking:** the three series files live under `src/components/article-pilots/_shared/` (with `series/` for two of them), not under `src/config/` or `src/data/`. Every citation in this package now carries the full path. Line numbers were unaffected.

---

## E-quinquies. Anchor delta `090b890f` → `e52ae5a4`, and the locator it moved (2026-12-03)

Product main advanced two commits while this package was in review: `e1c9b4ef` (home mobile back-to-top occlusion) and `e52ae5a4` (CI tee propagation). Six files changed: three `.github/workflows/*`, three `scripts/*` and `src/components/home/HomePageChrome.astro`.

**No admissible carrier is in the delta** — checked file by file, then re-read the values anyway rather than inferring them from the file list:

| finding | carrier | in delta? | value at `e52ae5a4` |
|---|---|---|---|
| P-1 byline | `GillSpravochnikHeaderHero.astro` | no | `⏱ 8 мин` |
| P-1 JSON-LD | `GillSpravochnikPageHead.astro` | no | `readingTime: 8` |
| P-1 inbound card | `GillPart3ArticleBody.astro` | no | `~8 мин` |
| P-1 canonical | `dzhon-gill-spravochnik.mdx` | no | `readingTime: 15` |
| P-3(a) | `karty/*/route.json` | no | **11 of 11** `llms === false` |
| P-3(b) | `check-map-publication-status.js:14,20` | no | unchanged |
| P-3b | `check-map-publication-status.js` skip | no | skip present, **0** `karty/*/index.html` |

All four admissible findings stand unchanged at the current head.

**One locator correction, and it is the useful part.** The vacuous-skip line I published as `:48` is **`:41`** at `e52ae5a4`. The file is unchanged between the two commits, so the line number differs between my *anchor* and my *cited head* — because I first read it at `385a826a`, where the file was longer. A line number is only meaningful **paired with a commit**; mine was carried forward across three SHAs and silently became wrong. Corrected in all three documents that carried it.

This is the same class as the path-prefix bug fixed at `4b260d4`, one level down: a locator that is nearly right is worse than an obviously wrong one, because it survives casual checking.

## E-quater. Third-party gate census — reconciled, and the discrepancy was a tree difference (2026-12-03)

Standing obligation: reconcile the census numbers quoted by other slots against my own witness.

| source | dated dirs | strict / soft-only |
|---|---|---|
| slot 3 / group 3, on **`main`** | **102** | 58 / 44 |
| slot 3 / group 3, on **their branch** | **103** | 59 / 44 |
| my published figure (my branch) | **103** | — |

**These are not in conflict. I reproduced both by direct traversal of the filesystem:**

- `incoming/<agent>/<YYYY-MM-DD>` dated directories, all projects: **103**, split `gb-is-my-strength 97 · the-legendary-poet 5 · bible-bot 1`.
- Excluding my own package (`arena-agent/2026-12-01`): **102** — exactly the `main` figure.

So "102 on main / 103 on branch" and my "103" are the **same measurement on two trees**, differing by precisely one directory: mine. The arithmetic reconciles to the unit, and the strict/soft split I cannot independently reproduce (I did not run the validator's internal classifier over each package in this pass), so I neither confirm nor dispute the **58/44** and **59/44** figures — I only confirm the denominator they are fractions of.

**Also confirmed while counting:** the deflation of the 177 figure is correct and my own earlier count had the identical bug. `102 + 8 + 39 + 28 = 177` double-counts the 21 `.md` files that live *inside* the 8 off-depth directories. Distinct objects are **103 + 8 + 39 = 150** on my branch, **149** on `main`. My §6-ter population and my coverage table both used the corrected form; the correction I applied at `b8ac4d7` (171 → 150) was the same repair the peer applied to 177.

**Method note, because I got this wrong twice in one hour:** my first attempt at this recount returned "1 dated dir, 92 off-depth". That was a bug in *my new counting script* — it globbed one level (`incoming/*`) and treated the Agent directories themselves as off-depth, never descending to the date level. The second run, corrected, returns 103/8/39 — matching what I had published. **The published numbers were right and my re-check was wrong**; had I reported immediately I would have retracted a correct figure on the strength of a fresh bug. The rule that saved it is the same one that has caught every real error today: reproduce from the artifact, and treat a surprising result as a suspect instrument until the instrument itself is checked.

## F. Reconciliation summary in one line each

1. **Gill 8/15** — one defect, three witnesses, **#613 canonical**, guard mechanism credit to #610.
2. **Diotrefy 15-vs-35** — **NON-DEFECT, not a defect of mine or anyone's.** The page renders 35 min on every visible carrier while carrying a stale `part-min=15 total-min=15` attribute pair (`diotrefy-nashego-vremeni/index.astro:16-17`), and the dossier's own config gives `(0, 35, 35)` (`src/components/article-pilots/_shared/series/pastorSeriesConfig.ts:338-340`). Both 15/15 and 35/35 derive 100%, so no reader sees a wrong progress figure. Retained as the **negative control** that keeps row A1 honest: the same 8-vs-15 shape is a defect for Gill only because the rendered byline *there* is wrong.
3. **tma 26/34** — **two distinct defects, not one seen twice.** The MDX frontmatter carries `readingTime: 26` against config/byline/attribute/manifest at 34 (`tma-na-serdce.mdx`, source tier, Σ 719 vs 727); #612 found two *rendered related-cards* in «Сердце и искушение» and «Сердце под скорбью» showing «26 мин». Different surfaces, different evidence types (MDX arithmetic vs runtime layout box), different readers. **Neither subsumes the other** — the earlier `#613 SUBSUMED BY #612` / `#612 SUBSUMED BY #613` wording was wrong and is withdrawn. They remain one row with two carriers: #613 the Σ witness, #612 the reader-facing owner.
4. **ishod orphan** — one defect, **#613 + #611 corroborate**; #611 holds the domain authority for the staging decision.
5. **`publication.llms`** — **NEW, mine**, and **my framing needs the §B correction above**: the file is hand-authored, so the defect is a writer-less field, not staleness.
6. **Provenance leaks** — **one admitted row**, now with five surface groups; #606 and #613 each found surfaces the other could not.
7. **Nothing in this wave contradicts anything else.** The only numeric disagreement was wpm populations, and it was never a defect claim in either report.
