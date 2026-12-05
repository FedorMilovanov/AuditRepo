# Admission handoff — arena-agent, slot 8 → coordinator

**Purpose:** the owner's final task on PR #613 — for every remaining item, name the **existing MASTER row or the owner decision**, **one** next owner, and a **closure criterion**. Not a new scan. No new MASTER row, no PR, no Product edit.

**Anchor:** Product `b3b054c3…` (2026-11-30), re-read at handoff: unchanged.
**AuditRepo base check:** `main` has moved 2 commits past my base (`bb555440`, `bf26b8f`). Both touch only `AUDITREPO_OPERATING_MODEL.md` and `LOCAL_EXECUTION_RESOURCE_PROTOCOL.md`. Merge-tree against current `main`: **0 conflicts, 0 file overlap.** Per `CONCURRENT_EDIT_PROTOCOL.md` this is not a blocker and needs no rebase.

**MASTER arithmetic — corrected in my own head before using it.** The matrix reads **9 direct + 6 improvements + 1 residual + 23 systems = 39** (`MASTER_BUG_MATRIX.md:19`, 2026-11-28). My earlier grep counted **48** row ids and I nearly cited that. The 9 surplus ids are not active work: they sit in the closed/retired sections (`GB-GENEALOGY-EDITORIAL-CLOSURE`, `GB-READER-POLISH-CLOSURE`, `GBS-BASELAYOUT-MISSING-SKIP-LINK`, `GBS-KRAJNE-REDUCED-MOTION-QUIZ-OCCLUSION`, `GBS-OPEN-CONTENT-PR-DISPOSITION`, `GBS-OUTLINE-ORDER-AND-LANDMARK-CONTAINMENT`, `SYS-GENEALOGY-WEBKIT-WITNESS`, `SYS-RELEASE-PRODUCTION-DRIFT`, `SYS-STRICT-NATIVE-PUBLICATION-COMPLETION`). **39 is correct; treat any 44 or 48 in this wave as a counting error.**

---

> ### ⚠ WITHDRAWN BEFORE ADMISSION — read this first (2026-12-02T15:20Z)
>
> **`GBS-HEART-BOOK-DUAL-PROGRESS-DENOMINATOR` must not be registered.** I computed `HEART_BOOK_SEQUENCE` and `HEART_SERIES_ITEMS` directly from committed source: the book sequence assigns `totalMin = 727` and a correct accumulating `doneMin` to **all 24** pages, core six included. The current build already satisfies the closure criterion I proposed.
>
> My 24-row table (six core pages at `228`) came from a `dist/` that is not the current build — 6 of 24 rows differ and all six are exactly the core pages, i.e. a coherent **pre-fix** snapshot. The reader-facing defect does not exist now.
>
> **Still admissible from this package:** the Gill reading-time carrier divergence (P-1, with the Diotrefy negative control), the map publication field/guard findings (P-3, now including MAX's executed `--dist` witness), the provenance-pointer scope extension (P-4), and the editorial-dateline closure test (P-5). **All four are source-tier and unaffected.**
>
> **Unattributed and therefore not admissible:** every artifact-tier number in `REPORT.md` measured from the built tree — the 24-row progress table, coverage percentages, sitemap `lastmod` set, hub counter, `ishod` link graph. Not false; unattributed. Re-derive from a build at a pinned SHA before relying on any of them.
>
> See `REPORT.md` header and `proposals/ledger-wording.md` P-2 for the full reasoning.

## A. Gill reading-time carrier — `GBS-READING-TIME-CARRIER-DIVERGENCE`

| field | value |
|---|---|
| Existing MASTER row | **none.** Nearest is `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` — a different policy (provenance, not minutes). Not a fit. |
| Disposition requested | **NEW candidate, coordinator admission.** Systems 23 → 24 only if admitted. |
| Exact locators | **Three 8-carriers** — `gill-spravochnik/GillSpravochnikHeaderHero.astro:20` (`⏱ 8 мин` byline); `gill-spravochnik/GillSpravochnikPageHead.astro:98` (`readingTime: 8` JSON-LD); `gill-part3/GillPart3ArticleBody.astro:649` (`~8 мин` on the inbound card, «Дальше по серии · 6 из 6 · ~8 мин»). Canonical `15` at `src/content/articles/dzhon-gill-spravochnik.mdx:25`. All re-read at Product `65cea73f`. |
| Which side is wrong | **`8` is wrong; `15` is true — measured, not assumed.** The body is 11 authored `GillSpravochnikSection*.astro` components **plus one transitively imported component (`GillEditorialAtlas`, 21 words)** totalling **2,796 source words → 14.0 min @200 wpm, 15.5 @180**. `8` would require ~1,680 words at that speed. **Tier:** import-followed source count, *not* rendered text. Five sources say `15`: `gillSeriesData.ts` `readingTime`, `gillSeriesData.ts` `readingProgressPartMin`, the `.mdx`, and the measured body at both speeds. Repair is `8 → 15`; no convention argument is available. |
| Correction (2026-12-03) | The earlier claim that the inbound card is *"the only link to the справочник from the Part III page"* is **false** — the page also renders `GillSeriesRail` (`GillPart3PageChrome:8 → SeriesReaderChrome:42`), whose `partsAfter` contains the spravochnik card from `gillSeriesData.ts` showing **`15 мин`**. The claim was scoped to `gill-part3/` and generalised to the page. |
| Independent witnesses | **#610 G3-02** (5-carrier table + guard mechanism), **#606 C4-16** (catalog card) |
| Evidence tier | **source, delivered route.** The earlier "artifact (`dist`)" is withdrawn — I never held a provenance-clean `dist` (§3). But the route is **`owner: astro`, `status: production-dist`** in `migration/page-ownership.json`, and the carriers are unconditional top-level markup (brace depth 0 at `GillSpravochnikHeaderHero.astro:20`), so this is not a shadow-only finding. |
| Legacy mirror | **The undelivered shadow repeats the defect**, which strengthens it: `articles/dzhon-gill-spravochnik/index.html` (70,761 B) carries `readingTime: 8` and `⏱ 8 мин`; `articles/dzhon-gill-chast-3-nasledie/index.html` carries `~8 мин`. **Closure is therefore four edits, not three**, if the mirror is to stay coherent with the delivered page. |
| Next single owner | **coordinator** (admission), then Product editor for one literal |
| Closure criterion | **(i)** rendered byline equals `15`; **(ii)** JSON-LD `readingTime` equals `15`; **(iii)** every inbound card's minutes text equals the target page's canonical value — the assertion a byline-only repair would miss. *Amended:* the inbound card is one affordance, not the only one; the rail already carries the correct value. Plus the guard must read the **rendered** page, not the legacy mirror. |


## A-ter. Map guard — new executed observation `GBS-MAP-GUARD-VACUOUS-SUCCESS`

| field | value |
|---|---|
| Existing row or `NO EXISTING OWNER` | **NO EXISTING OWNER** for the vacuous-success behaviour. Nearest is `GBS-MAP-PUBLICATION-FIELD-DEAD-AND-GUARD-BYPASSED-2026-12-01` (my own candidate, also unregistered) — this is a **separate mechanism in the same script**, so I propose it as an addition to that candidate rather than a new id. |
| Exact locator | `scripts/check-map-publication-status.js:41` — `if (!exists(routeRel) \|\| !exists(htmlRel)) continue;` |
| One next owner | coordinator for registration; then whoever owns `scripts/` |
| Closure criterion | the guard **fails closed** when the selected root holds map directories but zero built pages, and asserts a minimum number of examined routes — so `✅` cannot be printed for an empty set |
| Evidence tier | **source + executed** (control in `proposals/ledger-wording.md` P-3b: three trees, three outputs, exit codes 0/1/0) |

**Executed result:** committed repo shape (11 `route.json`, 0 `index.html`) → `✅ consistent`, exit **0**; add one `noindex` `ready` page → `❌ 2 issue(s)`, exit **1**; remove it → `✅`, exit **0**. The check works when a page exists; it reports success when none does.


## B. Diotrefy 15-vs-35 — **NON-DEFECT, stale legacy carrier** (reclassified 2026-12-02T00:20Z)

| field | value |
|---|---|
| Existing MASTER row | **none, and none is requested.** Not part of row A, not a second instance of anything. |
| Exact locator | `src/pages/articles/diotrefy-nashego-vremeni/index.astro:16-17` (`part-min=15`, `total-min=15`) vs `DiotrophesPageHead.astro:119` (`readingTime: 35`) |
| Why it is not a defect | the legacy pair derives **100%** (`15/15`) and the canonical pair derives **100%** (`35/35`); no visible label reads the legacy values. Raw carrier mismatch, zero reader-visible effect. |
| Independent witnesses | **none** — #610 explicitly records that it lacks this case; there is nothing to corroborate |
| Evidence tier | artifact (`dist` body attributes) + source; carried by the same build as A |
| Next single owner | **nobody.** No admission, no patch, no artefact change requested. |
| Closure criterion | **none — closed on classification.** If the legacy attributes are ever retired as cleanup, that is a tidy-up ticket, not a bug; it must not be bundled into A's repair. |

**What I got wrong here, since it is worth recording.** I filed this as "the second reader-visible conflict" and wrote a closure criterion demanding the attributes express series position (157). Both were wrong: the percentages are identical, so nothing reader-visible differs, and 157 was a number I had inferred rather than measured. The row existed because the raw values differ, not because a reader sees a difference — exactly the conflation I was criticising in the intake gate.


## C. Heart-book denominator and progress label

| field | value |
|---|---|
| Existing MASTER row | **none.** Deliberately not folded into `GBS-SERIES-READER-COMPACT-DESKTOP-CAPACITY-CONFLICT` — that row is *layout capacity* (padding, breakpoint, occlusion), a different invariant. |
| Disposition requested | **NEW candidate / CONFIRMED-CURRENT contract violation.** `727` is normative (`docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md`, blob `799b4d86…`). There is **no owner decision open** — see the reclassification row below. |
| Exact locators | `src/components/article-pilots/_shared/heartSeriesData.ts:174` (`HEART_TOTAL_MIN = 228`) vs `src/components/article-pilots/_shared/series/hardTextsSeriesConfig.ts:472` (`HEART_BOOK_TOTAL_MIN = 727`); `hard-texts-visual-parity-audit.js:163` **forbids** unification |
| Independent witnesses | **#612** independently re-derived the six end→start drops from my JSON and owns the reader-facing interpretation |
| Evidence tier | artifact (`dist` body attributes) |
| Next single owner | **#612** for reader-facing interpretation and label semantics; **coordinator** for admission |
| Closure criterion | **Replaced 2026-12-02T04:50Z; two earlier versions were insufficient.** It now reads: **all 24 routes publish `totalMin = 727` _and_ every `doneMin` equals the full 24-page cumulative in reading order**, giving zero backward `start%`-vs-`end%` transitions and final `727/727`. Reasoning: the six core pages are individually *correct* on a core-only cumulative (0→39→80→125→163→205→228), so there are no "wrong numerators" to fix — there are two complete models, and the closure is to retire one. Assertion (i) alone (`one total-min`) is satisfied by relabelling with no number moving; assertion (ii) alone leaves two totals live. `727` is normative per `docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md`, and 228 is provably unusable unified (a core-only total cannot express a book-wide position: 94.7%–308.8% of 228). |
| **Reclassified 2026-12-01T23:15Z — the owner decision is not open** | `docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md` (blob `799b4d86…`, unchanged `b3b054c3` → current `c2170148`, both commits owner-authored) already settles it: *"the derived total is **727 minutes**"*, `tma-na-serdce` fixed at 34, and **"using the old core-only total for satellite pages" is a listed forbidden pattern**. So this is no longer an owner decision — it is a **contract violation**, D-status **refused** and downgraded to a defect. I filed it as an open question because I found the code before I found the document. |

**What the contract changes, and what it sharpens.** If 727 is already contract, the interesting
question is no longer "which number wins" but "why does the enforced guard not catch the six pages?"
Answer, measured: `scripts/hard-texts-visual-parity-audit.js` computes `doneMin` by summing
`bookSequence[].minutes` **from the config** (`:190-201`) and asserts `doneMin === 727`. It reads 12
named source files (`:31-44`) and **never reads the 24 article routes** — `0` occurrences of
`data-gbs2-total-min` or any route enumeration. So the guard asserts the contract against the input
data and never against the shipped output. The six 228 pages pass a fail-closed check that describes
their pattern as forbidden, because it is not looking at them.

That makes this the third instance of one pattern this wave — **a guard that validates the intent,
not the artifact** (Product guard here, AuditRepo anchor gate and structure gate in §6-ter). The
repair is correspondingly cheaper than a policy decision: extend the existing audit to read the 24
routes' `total-min` and compare it to `HARD_TEXTS_SERIES` — no new document, no owner arbitration,
because the contract it would enforce already exists.

## D. Owner decisions (these are not findings and cannot be admitted as rows)

*Field note: §A, §B, §C, §E, §F and §G each carry the four required fields — existing row or `NO EXISTING OWNER`, one next owner, closure criterion, evidence tier. §D is a different object (a decision, not a finding), so it carries decision / owner / closure instead; §H is a non-claim list and §I is a count summary, and neither can own work.*

| # | decision | next single owner | closure criterion |
|---|---|---|---|
| D2 | Retire `publication.llms`, or build the missing producer | **Product owner**, #611 consulting | a map with `status: ready` either has a truthful flag or no flag |
| D3 | Publish `ishod` to the hub, or withdraw it from sitemap/llms/search/baseline until presentable | **Product owner**, #611 as map-domain witness | no map is simultaneously fully discoverable and not presentable |
| D4 | Does a public GitHub repo URL satisfy policy §7's «публичный locator»? | **Product owner** | the policy sentence admits or excludes repository URLs in writing |

## E. Provenance — one admitted row, five surface groups

| field | value |
|---|---|
| Existing MASTER row | **`GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`** — OPEN, live-acceptance-only for repaired scope |
| Disposition requested | **extend the row's source-scope half.** Do **not** create a second row; do **not** re-open the two merged repairs |
| Surface groups | C1-a Gill tail «том 68»; C1-b Baptist «78 research-досье» ×3 fallbacks; C1-c visible Drive anchor in `li#source-LAW-12`; **C1-d** «ARENA AUDIT-2 Rev.4» (#606); **C1-e** working-draft phrasing (#606) |
| Evidence tier | mixed: C1-a/b/c artifact-proven; C1-d/e source-proven |
| Next single owner | **coordinator** (widen the row), then Product editor for the five surfaces |
| Closure criterion | zero internal-corpus provenance pointers on the named reader surfaces in `dist`, **and** the existing live-acceptance condition for the already-repaired families is unchanged |

## F. Map publication field — `GBS-MAP-PUBLICATION-FIELD-DEAD-AND-GUARD-BYPASSED-2026-12-01`

*Renamed 2026-12-01T23:58Z on peer review. The former id `GBS-MAP-PUBLICATION-FLAG-DRIFT-AND-ORPHAN-ISHOD` conflated two different objects: a field that no producer writes and a guard that skips `ready` maps, versus an owner's staging decision about `ishod`. The orphan half belongs to §D3 (owner decision) and is **not** a Product defect; only the field/guard half is a candidate row.*

| field | value |
|---|---|
| Existing MASTER row | **none** for the field/orphan combination; `SYS-STRATEGIC-MAP-DIALOG-FOCUS-ENTRY` is focus management, different surface |
| Disposition requested | **NEW candidate — narrowed 2026-12-03 by my own probe.** The *field* defect is **not** "no consumer": `validate-map-routes.js:148,157` (wired to `maps:validate`, `package.json:59`) requires `publication.llms === false` on every draft and placeholder route, and a mutation control confirms it fails. The correct, weaker statement is **"enforced but not projected, and constant"**: `llms.txt` is a static 15,922-byte file that no code generates from routes, and all **11** routes carry `false` — including the 2 `ready` ones, where the validator requires only `indexable`/`sitemap`/`pagefind`, so nothing forces `false`. **But "not projected" is also wrong (peer §BH, verified):** `llms.txt` lists `/karty/avraam/` and `/karty/ishod/`, and both of those routes declare `llms: false`; `sitemap.xml` and the search manifest carry them too. So the declared policy is **unenforced exactly on the two routes that are ready**, and the enforcement is vacuous for them because no consumer reads the flag. Separately, `karty/ishod/route.json` is `hub: withheld` with `status: ready, indexable: true, sitemap: true` and renders `robots: index, follow` (`IshodPageHead.astro:25`) while `KartyHoldingPage.astro:24` throws on anything not `withheld` — **9 of the 10 withheld routes are consistent; `ishod` is the single exception.** The *split* stands: the *staging* question is D3 and is not. |
| Exact locators | `check-map-publication-status.js:52-66` (flag quartet only in the `temporary-placeholder` branch; `:45` does not know `draft`); `karty/ishod/route.json`; `karty/index.html` «1 карта открыта / 9 на аудите» |
| Independent witnesses | **#611** confirms `ishod ready + withheld`; supplies that placeholders are correctly absent from sitemap/manifest/links — i.e. the withdrawal machinery works and `ishod` simply never went through it |
| Evidence tier | artifact (`dist` link graph, counter, `llms.txt`) + source (guard) |
| Next single owner | **#611** as map-domain witness; **coordinator** for admission; **Product owner** for D3 |
| Closure criterion | **Replaced 2026-12-02T13:45Z; the old criterion was satisfiable without fixing the actual fault.** It read "asserts a flag quartet that has a producer, accepts every status it can encounter" — but nothing was ever wrong with the status vocabulary (`validate-map-routes.js:135` already accepts `draft`, `:144` rejects unknown). Five tests now, from MAX's mutation matrix: (1) the selected root is resolved **once** and used for every read and `readdir`, so `--dist` and `--root dist` cannot silently mean the repo root; (2) a **missing** selected artifact fails **closed**; (3) a `ready` map cannot be `llms=false` and simultaneously listed in `llms.txt`, under whichever semantics the owner picks for that field; (4) the existing `ready`+`noindex` and `temporary-placeholder` controls still **fail** as they do today (opposite-direction mutations, so a fix cannot pass by weakening); (5) the repaired pipeline is confirmed on the exact Product SHA, not on a working tree. |

## G. Dateline slots — comment only, no new row

| field | value |
|---|---|
| Existing MASTER row | **`SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS`** (systems, active) |
| Disposition requested | **none — no status change, no new row.** My package contains a *comment* on this row (`comments/comment-on-SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS.md`), not a finding. |
| Exact locators | 10 source files (`NagornayaChast{1..5}{MainShell,SectionSummary}.astro`); 4 Baptist residuals (`iniciativnaya-gruppa`, `podpolnaya-pechat`, `sovetskaya-noch`, `vsehib-1944`) |
| Evidence tier | artifact (`dist` visible labels + `data-editorial-slot` + `<time datetime>`) |
| Next single owner | **existing lane owner** (Product editor/owner). Not me, and not the coordinator — the row already exists and is open. |
| Closure criterion | slot value agrees with the visible editorial word **and** the projected instant belongs to that event. A presence-only test passes all nine residuals today, which is why the criterion has to be pairwise. |

---

## H. What I am explicitly NOT claiming

- **No new MASTER row, no status change, no arithmetic change.** Admission is the coordinator's.
- **No re-execution.** `/home/user/src` is gone; every number is from the committed `artifacts/measure-output.json` at the anchor. I did not re-run dist or browser and will not claim I did.
- **wpm is not evidence of correct minutes** — 409 wpm says only that 8 is an outlier on its own page.
- **The MDX file is not a reader-facing surface** (`tma-na-serdce/index.astro` renders `TmaNaSerdceBody.astro`). Corrected after #612.
- **Gill slug/numbering is not mine and stays parked** under `GILL-SLUG-NUMBERING-LEGACY`.

## H-bis. Machine verification of the no-duplicate claim

I did not only read the matrix; I ran AuditRepo's own coverage checker on this branch:

```
python3 scripts/check_matrix_coverage.py
matrix: 39 active ids, 0 closed rows, 39 open rows; evidence files: 1041; ...
OK: compact active matrix coverage checks passed
```

Then I probed the 39 active ids for keyword overlap with my three candidates:

| candidate | active ids matching the topic | verdict |
|---|---|---|
| A/B reading-time carriers | only `SYS-READING-TABLE-KEYBOARD-SCROLL` — and that is *table keyboard operability*, a different surface with a different invariant | **no owner exists** |
| C heart-book denominator | **WITHDRAWN 2026-12-02T15:20Z — no row needed; the current build already publishes 727 on all 24 pages.** Retained only as a latent-risk note (the 228 accessor still exists). | none of the 39 contains `READ`/`SERIES`/`PROGRESS` in a minutes sense; the nearest, `GBS-SERIES-READER-COMPACT-DESKTOP-CAPACITY-CONFLICT`, is padding/breakpoint/occlusion | **no owner exists** — verified again 2026-12-02T04:50Z against all 39 active units. Not to be confused with the *crosswalk* need: an unowned defect still requires a registering owner, which is a coordinator act, not a MASTER row that already exists. |
| F map publication state | `SYS-STRATEGIC-MAP-DIALOG-FOCUS-ENTRY` (focus management) and `SYS-PUBLICATION-LANGUAGE-OF-PARTS-CONTRACT` (Greek/Hebrew `lang`) — neither is publication state | **no owner exists** |

Keyword proximity is not ownership. That is the whole point of the three refusals in §H: I am claiming no owner only where I checked, not where the words look similar.

## I. Counts, stated once

| quantity | value |
|---|---|
| Active MASTER work units | **39** (9 + 6 + 1 + 23) — **CONTESTED, 2026-12-04.** Taken from `MASTER_BUG_MATRIX.md:11`, not from a row count. MAX's consolidation decision of the same date states **37** (`9 direct + 5 improvements + 1 residual + 22 systemic`). The SSOT itself carries three different "Current arithmetic" claims (`:19`=39, `:21`=40, `:23`=44), none dated later than 2026-11-28. I do not overwrite MASTER and I do not silently adopt 37 — the defect is that the SSOT cannot answer the question, which is why no downstream count from it should be treated as measured. |
| New rows I propose | **3** (A+B one row; C one; F one) |
| Existing rows I ask to widen | **1** (`GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`) |
| Owner decisions I surface | **3** (D2–D4) — D1 was withdrawn 2026-12-01T23:15Z: the heart-book denominator is settled by `docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md`, not by an owner. The ids are **not** renumbered, because D2–D4 are referenced by number elsewhere in this package and in the PR thread. |
| Rows I explicitly refuse to create | **3** (Gill numbering; a second provenance row; a reading-time row that pretends to be a capacity row) |

---

## P-6 — WITHDRAWN

**Withdrawn at Verifact's review (#609 `7364297539`).** The claimed defect was that applying the 48
approvals would install 24 machine dates. The arithmetic (24 round / 33 §AZ-colliding / 23 pairs)
reproduces, but **23 of the 48 decisions are re-encodings of the instant already present** — e.g.
`2026-07-12T00:00:00+03:00` and `2026-07-11T21:00:00.000Z` are one moment. My "machine → machine"
transitions were identity pairs; only **25** decisions move the date, and only **1** moves between two
round values.

Retracted along with it: the "safe subset of 24" and the claim that P-1's approved target is clean
because it is event-shaped. Non-roundness is not evidence of editorial provenance and I never
established that it was.

**Residual, carried as an open question rather than a finding:** 24 approved values sit on
`21:00:00Z` (Moscow midnight), 23 of them already in that position. Placeholder, date-only
normalization, or editorial intent — undetermined here. Owner input, not a gate change.

**Attribution correction:** §AY and §AZ are **not** Verifact's findings and Verifact disputes them;
`readRegistry()` returns **78 records, 78 approved**, contradicting §AY's "42 unapplied". I cited them
as peers' confirmed premises. Also: `evidence/xcheck_ay_az.py` passes for any `--sha` string including
`deadbeef` — the same label-not-check defect it was written to demonstrate.
