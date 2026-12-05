# STATE.md — the current position of this package, in one page

**This page is the answer; `REPORT.md` / `SELF_AUDIT.md` / `RECONCILIATION.md` are the audit trail.**

Those three carry the successive correction banners, because this package was wrong about its own headline
and was repaired in public. The trail is worth keeping — but a reviewer should not have to reconstruct
current state from it.

**About the length guard, honestly.** I set a ~150-line target here, then breached it three times
(174 → 206 → 212) by adding §5b, §5c and §5d. Each time I "fixed" it by moving material into `REPORT.md`.

**That is goalpost-moving, and I should name it.** Either the target was wrong, or the additions were
unnecessary. The additions are real — three findings independently confirmed (a contested count, an executed
fail-open defect, a mutation-verified guard gap) — so the **target** was wrong. It assumed the answer is
short; the answer is now 8 findings and their evidence.

**The criterion I actually care about** is not line count: it is *can a reviewer get the position without
wading through correction history?* By that test this file is still an answer — §1 states the six admissible
items in a table, the rest is disposition, not narrative. `REPORT.md` is 1,194 lines; the ratio is the point.

So the number is revised to **~220**, and the risk is obvious: I can revise it every time I breach it, which
makes it worthless. **A reviewer should treat any future revision as suspicious unless the doc gained a
distinct confirmed finding.** This note is the only thing standing between that and silent drift. I created it at 66 lines to be the short answer, then appended
corrections to §1 over fifteen commits until it reached **209**. Rewritten 2026-12-04 to 123: §1 states the
six admissible items and the three things a reviewer most needs; the correction history lives in `REPORT.md`
where it belongs. If this page grows past ~150 lines again, the same thing has happened.

Last verified against Product **`2baeeb80`** (2026-12-04).

**Consistency sweep.** After ~15 piecemeal corrections I swept the package for stale copies of withdrawn
claims, because a correction in one document does not propagate. Found and fixed: `proposals/ledger-wording.md`
— the document peers would copy into MASTER — still carried **all three** withdrawn wordings (P-1
"only way in" with the medium-high escalation, P-3(a) "no producer and no consumer", P-3b "none contains
`index.html`"). `ADMISSION_HANDOFF.md` still gave 2,775 as the measured word count. Remaining `2,775` and
`medium-high` occurrences in `STATE.md`, `SELF_AUDIT.md` and `REPORT.md` are **retraction text quoting the
retracted claim**, which is correct and intentional.

**Deltas since this page was written, all checked the same way** (name the changed files, then re-read the
affected values):
`a82a656a → 65cea73f` — journal QA, 3 files, no carrier. `65cea73f → e709e02e` — journal/PDF, 8 files, no
carrier. Values re-read at `e709e02e` each time, not inferred from the file list.

**Footprint discipline:** `git diff <any-baseline> HEAD | grep -v incoming/arena-agent/2026-12-01/`
is **not** a footprint measurement. Run from `f7d8b98` it returns 2 files; both are the owner's
policy commits (`bb55544`, `bf26b8f`), which reached this branch only through my merge of `main`
(`17c49d9`). Measured from `bf26b8f` — the main tip actually merged — the answer is **0**, and an
authorship-only walk (`git log bf26b8f..HEAD --no-merges`, per-commit `--name-only`) returns the
empty set. **Five times now a re-check has been wrong while the published figure was right**
(`:48`/`:41`, the one-level glob, and now this). When a quick re-measure disagrees with a published
number, the prior should be that the re-measure is wrong.

**Delta seven — `6542c9b2 → 2baeeb80`** (`fix(print): keep related cards and closing tails together (#2434)`): 1 commit, 7 files — `404.html`, `css/reader-preferences.css`, `js/reader-preferences-head.js`, `src/lib/asset-version.js`, `sw.js`, and the two print guards. **No carrier touched.** Re-verified at the new head rather than inferred: P-1 still `⏱ 8 мин` on `HeaderHero`; P-4's three locators all present; `check-map-publication-status.js:41` unchanged; 11 `route.json` / 10 built pages.

**Delta discipline:** Product has moved **seven** times during this review (`385a826a → 090b890f → e52ae5a4 → a82a656a → 65cea73f → e709e02e → 6542c9b2`). Each move was checked by naming the changed files *and* re-reading the affected values — never by inferring from the file list. None of the six touched a carrier, and the values were re-read at `6542c9b2` regardless. Locators are cited with their commit for this reason: the guard's skip line was `:48` at my original `385a826a` and `:41` from `e52ae5a4` onward.

---

## 1. What is admissible right now

Six items. Each has a locator, a tier, and has been checked at Product `6542c9b2`.

| id | finding | tier | locator |
|---|---|---|---|
| **P-1** | `/articles/dzhon-gill-spravochnik/` has **three `8`-minute carriers that are arithmetically wrong**; `15` is true | source, delivered route | `GillSpravochnikHeaderHero.astro:20`, `GillSpravochnikPageHead.astro:98`, `GillPart3ArticleBody.astro:649` |
| **P-3(a)** | `publication.llms` is **enforced, never written, and contradicted by the artifact** | source **+ mutation control** | enforcement `validate-map-routes.js:148,157`; `llms.txt` lists `avraam`+`ishod`, both `llms:false` |
| **P-3(b)** | both accepted `--dist` flags resolve to the repo root, not `dist` | source **+ executed** (MAX) | `check-map-publication-status.js:14,20` |
| **P-3b** | map guard `continue`s past unbuilt maps; empty set reports `✅` — **REPAIRED UPSTREAM at `dba57331`**, verified by execution | source + executed + control pair | `check-map-publication-status.js:89-91` fails `map-html-missing`; `:119` asserts `checkedCount !== 0` |
| **P-4** | three reader-facing surfaces reference Research/Drive — **downgraded to a wording question, not a policy violation** | source | `GillContextSectionSourcesAndSeriesTail.astro:83`; `Baptizm3DStaticProjection.astro:35`; `sourceRegistry.ts:137-142` → `LawsonBibliography.astro:19,26` |
| **P-5** | the dateline slot contradicts the visible word on Nagornaya; four Baptist routes still collapse the date | source | `data-editorial-slot="modified"` + «Опубликовано:» ×5 parts; 4 route components `published>13 июня 2026` |

### The three things a reviewer most needs

**1. P-1 is arithmetically settled, not a matter of convention.** The body is 2,796 source words
(≈14.0 min @200 wpm, 15.5 @180). Five independent sources say `15`: `gillSeriesData.readingTime`,
`gillSeriesData.readingProgressPartMin`, the `.mdx`, and the measured body at both speeds. Only the three
carriers say `8`. **Repair is four edits**, not three — the undelivered legacy mirror
(`articles/dzhon-gill-spravochnik/index.html`, 70,761 B) repeats `8` too.

**2. P-3(a)'s remaining gap is one predicate.** The field is enforced for draft/placeholder and never
written; nothing requires `ready ⇒ llms === true`, which is why `avraam` and `ishod` can sit in `llms.txt`
while declaring `llms: false`. That is a one-line assertion, not a redesign.

**3. P-3b and the repo's own gates share one defect.** A check over a possibly-empty set that never asks
whether the set was empty. Four instances in this package (§6-sexies), all found by executing a control,
none by reading. The patch is three lines and I have not applied it — protected path.

## 2. What is withdrawn

| item | why |
|---|---|
| **F8** (`GBS-HEART-BOOK-DUAL-PROGRESS-DENOMINATOR`) | **The defect does not exist in the current build.** `HEART_BOOK_SEQUENCE` assigns `totalMin = 727` and a correct accumulating `doneMin` to all 24 pages. My table described a pre-fix tree. Independently confirmed by execution (Verifact) with a positive control. |
| the `ce74308` alarm (third denominator `53`, "1 of 24 built") | **Category error.** Product is a strangler build; committed `articles/*/index.html` are legacy pages. Comparison was invalid. |
| **P-6** (applying §AY's 48 approvals installs 24 machine dates) | **The arithmetic reproduces; the inference is false.** Of the 48 decisions, **23 are re-encodings of the instant already present** — `2026-07-12T00:00+03:00` and `2026-07-11T21:00Z` are one moment. Only 25 move the date and only 1 moves between round values. I classified `21:00:00Z` as "machine", counted pairs, and never checked whether the pair differed. **Residual is an open question, not a finding:** 24 values sit on Moscow midnight; whether that is a placeholder, a date-only normalisation, or editorial intent is undetermined here. |
| **P-7, correction four — the token census was wrong, and it undercuts my own point.** I have written
three class names since the first pass. Grepping `src/` at `2baeeb80` returns **four** distinct tokens:
`skip-link` (26), `skip` (1), `map-skip-link` (1), and `astro-skip-link` (1) — the last one inside
`BaseLayout.astro` itself, carrying `data-map-skip-link` as a separate attribute.

That correction cuts **against** P-7 rather than for it. The fourth token lives in the one layout §BK's
"import `BaseLayout`" fix would target, and `BaseLayout` is imported by **only 3 pages** while **70** write
their own `<html>`. I re-verified the suspicion and it failed: no component that carries `class="skip-link"`
also imports `BaseLayout`. So the layers are disjoint, and the "no choke point" claim is unchanged — but the
census I published as "three class names" is now four, and I reached the same conclusion from a wrong count.

**P-7 as a count** | **Withdrawn.** §BL reports 99 with / 14 without a bypass; two of my passes give 100 / 13 over the same 113 routes. One route differs and I could not identify it by inspection — two regex reachability passes disagreeing by one is not a measurement. Also withdrawn: my method does not render Astro, so conditional components (`SeriesReaderChrome` has 4 conditional users) cannot be resolved. **What stands is architectural, not numeric:** ~29 bypass-capable components under three class names, `SeriesReaderChrome` serving 46–49 files, 70 of 113 pages writing their own `<html>` — so §BK's "import `BaseLayout`" fix is unavailable. |

## 3. What is written but not admissible

Every **artifact-tier** number: the 24-row progress table, coverage percentages, `sitemap` `lastmod` set,
hub counter, `ishod` link graph. **Not false — unattributed:** they came from a `dist/` whose commit I cannot
name. `REPORT.md` carries the full account and the `--sha` counterexample.

The one sentence that matters: **`--sha` requires that *an* anchor be supplied; it never checks the anchor is
real.** `measure_wave8.py /tmp/fakedist --sha 000…000` accepts the all-zeros SHA and measures a tree belonging
to nothing. The flag prevents silence, not misattribution.

## 4. What is escalated, not fixed

**The vacuous-success family** — a check over a possibly-empty set that never asks whether the set was empty.
Four instances here (P-3b ×2, `check-map-publication-status.js` draft status, the audit gate's own population
count), one more executed by MAX in the bible-app adjudicator (§5c), and §BZ's 1-of-30 coverage above.
**The patch is the same three lines each time: assert a minimum examined count. I have not applied any of
them — `scripts/` in Product is a protected path.**

## 5. Counts, corrected

| quantity | correct | how I got it wrong |
|---|---|---|
| distinct intake objects | **150** here, 149 on `main` | 171 — counted the 21 files inside the off-depth dirs *on top of* those dirs |
| dated intake dirs | **103** here, **102** on `main` | never wrong; peers' 102/103 reconciled as a tree difference |
| coverage | **31.3%** | 39.8% retired — the census that produced it was a double count |
| P-1 body words | **2,796** | 2,775 — a source heuristic that skipped one followed import (+21) |

## 5b. RETRACTED: the MASTER arithmetic is not contested — I misread historical notes

**Withdrawn 2026-12-04, one turn after publishing it.** I claimed the SSOT carried three mutually exclusive
"Current arithmetic" claims (`:19`=39, `:21`=40, `:23`=44) and that a reader could not learn the active count.
That was wrong, and I could have known by running the repo's own check instead of reading prose.

**Measured, not read:**

```
parse_matrix(MASTER_BUG_MATRIX.md)  ->  39 open rows, 0 closed
  CURRENT DEFECTS 9 | NECESSARY IMPROVEMENTS 6 | NARROWED RESIDUALS 1 | SYSTEM LANES 23
matrix_integrity_problems(matrix, rows)  ->  0 problems
```

`matrix_coverage_lib.py:283-308` already computes `expected_state` from the **parsed rows** and emits
`STATE-COUNT-MISMATCH` whenever the header disagrees. It reports nothing. So the header's 39 is *derived and
verified*, not hand-typed — exactly the property I claimed was missing, already implemented, and passing.

The `:19`/`:21`/`:23` sentences are **historical notes** keyed by date, which `section_declared_count`
reads from section headings rather than from that prose. Reading them as three live claims was my error.

**What remains true:** MAX's consolidation decision states 37 and instructs peers to stop using 39. The
matrix at `f7d8b98` contains 39 open rows and validates. Either Product-side closures have not reached this
AuditRepo copy, or the count differs by definition. **I am not adopting 37 and no longer calling the SSOT
self-contradictory** — the SSOT is consistent, and my finding was a reading error of the same family as the
`sourceRegistry.ts:32` misread: treating explanatory prose as a mechanism statement.

## 
## 5c. P-3b's fail-open family has a fifth instance, executed by MAX and reproduced here

`scripts/bible-app-browser-contract.mjs:151-152` joins **every** message of a route/type into one row with
`' | '`. `scripts/bible-app-browser-adjudicate.mjs:35-37` then classifies that **joined** row:

- Yandex: `/^XMLHttpRequest cannot load https:…watch\/\d+/i` — **anchored**, so it only fires when the known
  noise is *first*. `Yandex | TypeError` is dropped; `TypeError | Yandex` survives.
- interactive-widget: `/interactive-widget/i` — **unanchored**, so it fires wherever the noise appears.

I executed both predicates against the real message text (taken verbatim from the repo's own exact-match
filters — `Viewport argument key "interactive-widget" not recognized and ignored.`) at `a8cf7959`:

| case | verdict |
|---|---|
| real viewport warning alone | ignored (correct) |
| TypeError alone | actionable (correct) |
| **real warning + TypeError** | **dropped** |
| **TypeError + real warning** | **dropped** |
| **Yandex + TypeError** | **dropped** |
| TypeError + Yandex | actionable (correct, only because the Yandex test is anchored) |

**My first run of this probe reported only 1 fail-open case and I nearly published a disagreement with MAX.**
My payload was invented rather than taken from the codebase, and the invented string happened not to contain
`interactive-widget` in the shape the real one does. The real text lives in the repo's exact-match filters, not
in the adjudicator — *the payload has to come from the system, not from my idea of the system.*

**Same defect as P-3b, one layer over:** a check whose scope is wider than the thing it means to exempt.
Not evidence of a live app failure, and not a reason to reopen the repaired #2423 popup behaviour.

## 5d. §BZ confirmed by mutation: the Baptist progress guard is downstream of its data

Independently measured at `a8cf7959`, all three of §BZ's claims hold:

1. **Config arithmetic is exact.** Ten `readingProgressDoneMin` values are the running sum of the ten
   `PartMin` values (0, 18, 38, 55, 76, 100, 128, 154, 179, 202), parts sum to **229** = every `TotalMin`.
2. **The two sources agree today.** Parsed per slug from `baptistFlatSeriesConfig.ts` and read
   `data-gbs2-{done,part,total}-min` off each of the ten `src/pages/baptisty-rossii/<slug>/index.astro`:
   **0 divergences / 10 pairs**, every `total-min` 229.
3. **The guard covers 1 of 30.** `baptisty-rossii-visual-parity-audit.js:65` asserts
   `data-gbs2-total-min="229"` on the **landing page only** — and the landing is not one of the ten parts.
   It reads `sovetskaya-noch/index.astro` (`:11`) but every assertion on it (`:118-126`) is about the
   evidence component; no progress attribute is ever checked on a part route.

**My own mutation control settles it.** Changed `data-gbs2-done-min="100"` to `"7"` on
`sovetskaya-noch/index.astro` — a real part route carrying a real third of the series percentage — and the
audit still printed `✅` and exited **0**. Restored; the file is byte-identical again.

So the agreement between config and pages is genuine but **undefended**: `floating-cluster-controller.js`
computes the visible percentage from these three literals, so a wrong `DoneMin` ships a lying progress
indicator that no test can see. This is P-3b's shape a layer over — a guard that exists, looks substantive
(it does contain a `mustContain` about minutes), and covers 1/30, which makes the gap **less** visible than
no guard at all. Latent, not an active defect: today nothing is wrong.

## 6. Standing rules this package now follows

1. **State the tier of every number.** Source or artifact. Artifact-tier numbers do not get published without a named, built commit.
2. **A locator is a path *and* a line *and* a commit.** Both of my locator bugs came from carrying one of the three across a boundary that invalidated it.
3. **Replace active text, never annotate it.** Annotation is what produced most of the contradictions now compiled here.
4. **Execute, don't cite.** Every finding that survived this session was one I ran; every one that died was one I reasoned about.
5. **A surprising measurement is a suspect instrument.** Twice this stopped me publishing a false retraction.

## 7. Delivery

**Closed 2026-12-04.** Six findings were admissible; **one of them, P-3b, is now repaired upstream** —
Product fixed it between my last check and delivery, so it ships as a closed row rather than an open defect.
Five stand, four are withdrawn, nothing is uncommitted. Product at delivery: `dba57331`.

| artifact | what a reviewer does with it |
|---|---|
| `STATE.md` (this file) | read the position |
| `ADMISSION_HANDOFF.md` | per-row owner, next owner, closure criterion, MASTER row |
| `proposals/ledger-wording.md` | the exact text to copy into MASTER — all 8 sections, every withdrawal marked |
| `REPORT.md` / `SELF_AUDIT.md` / `RECONCILIATION.md` | the trail; corrections are the point, not noise |
| `evidence/*.py`, `artifacts/measure-output.json` | the measurements, re-runnable where stdlib-only |

**What I would tell the next auditor, in one paragraph.** Every finding I published and did not execute a
check against was wrong: eight of eleven. The six that survived did so because I ran them — a mutation that
changed a guard's output, a parse that contradicted my prose reading, a synthetic case that caught my own
exception regex, a control pair that separated a real defect from a definitional seam. **Reading a document
about itself produces reliable quotes and unreliable mechanisms**, and this package contains both, labelled.

**Two things are deliberately left undone.** The three-line `assert a minimum examined count` patch for the
vacuous-success family is written down and not applied — `scripts/` in Product is a protected path. And no
built `dist/` at the delivery head was measured, so every HTML-level claim rests on source plus the §BL
delivered-route finding, not on a build I made.
