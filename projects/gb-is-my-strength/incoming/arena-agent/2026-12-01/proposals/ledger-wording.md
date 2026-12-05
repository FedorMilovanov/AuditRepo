# Proposed ledger wording — wave 8 (2026-12-01)

Anchor: Product `b3b054c3126a1f15f3a4107764127584c44932c0` (2026-11-30), production-like artifact.
These are **proposals**; admission, arithmetic and terminal disposition belong to a verifier synthesis.

---

## P-1 — new direct row (suggested id `GBS-READING-TIME-CARRIER-DIVERGENCE`)

> **Defect (medium).** On exact artifact `b3b054c3…`, **one** route publishes two different reading times and the guard does not cover that carrier. `/articles/dzhon-gill-spravochnik/` renders `⏱ 8 мин` in the byline (`GillSpravochnikHeaderHero.astro:20`), sets `SITE_CONFIG.page.readingTime: 8` (`GillSpravochnikPageHead.astro:98`, consumed by the bottom-TOC remaining-time), and shows `~8 мин` on an incoming card (`GillPart3ArticleBody.astro:649`) — against a canonical **15** in `dzhon-gill-spravochnik.mdx` frontmatter, `data/series.json` part 6, the search manifest and the link graph.
>
> The guard walks `gill-spravochnik/**` (`filesUnder`, `:41-53`) but its denylist stores the **prefixed** literal `'Экзегеза и Троица · 8 мин'`, so the bare `⏱ 8 мин` byline is not covered; `SITE_CONFIG.page.readingTime` is never asserted; `gill-part3/` is outside the scan; and there is no rendered-DOM assertion. Coverage gap, not blindness.
>
> **WITHDRAWN 2026-12-04 — the "only way in" premise was false, and severity returns to *medium*.** The
> card at `GillPart3ArticleBody.astro:649` is **one** inbound affordance, not the only one: the page also
> renders `GillSeriesRail` (via `GillPart3PageChrome:8 → SeriesReaderChrome:42`), whose `partsAfter` contains
> the spravochnik card from `gillSeriesData.ts:96-103`, showing **`15 мин` — the correct value**. My grep was
> scoped to `gill-part3/` and I generalised it to the page. **What survives is stronger than the severity
> argument:** the body is 2,796 source words (≈14.0 min @200 wpm, 15.5 @180), and five independent sources
> say `15` — `gillSeriesData.readingTime`, `gillSeriesData.readingProgressPartMin`, the `.mdx`, and the
> measured body at both speeds. The three carriers publishing `8` are **arithmetically wrong**, not a
> competing convention. Repair: `8 → 15` on three astro carriers **and the legacy mirror** (which repeats
> `8`), four edits in total.
>
> **Carriers re-verified by direct read at `090b890f`** (my earlier count was three; the full set on the справочник itself is four, plus this inbound card):
>
> | carrier | value | file |
> |---|---|---|
> | byline `⏱` | **8** | `gill-spravochnik/GillSpravochnikHeaderHero.astro:20` |
> | JSON-LD `readingTime` | **8** | `gill-spravochnik/GillSpravochnikPageHead.astro:98` |
> | incoming card eyebrow | **8** | `gill-part3/GillPart3ArticleBody.astro:649` |
> | inbound card on the Part III page `~71` / outbound `~8` | — | same line; the `~71` is Part III's own, correct |
> | canonical | **15** | `src/content/articles/dzhon-gill-spravochnik.mdx:25` |
>
> `/articles/diotrefy-nashego-vremeni/` is **NOT** part of this row: its legacy `15/15` and canonical `35/35` both derive 100%, so it carries no reader-visible effect. It serves as a negative control.
>
> Evidence: `incoming/arena-agent/2026-12-01/REPORT.md` §1, `artifacts/evidence.json → reading_time`.

## P-2 — ~~new direct row~~ **WITHDRAWN 2026-12-02T15:20Z — describes a build that is not current**

> **Do not register `GBS-HEART-BOOK-DUAL-PROGRESS-DENOMINATOR`.** The defect I described is not present in the current Product build.
>
> `HEART_BOOK_SEQUENCE` in `hardTextsSeriesConfig.ts` assigns `totalMin = 727` **and** an accumulating `doneMin` to **all 24** heart-book pages, including the six core ones whose `heartProgress()` would otherwise publish `228`. Computed over both arrays: `done` = 0, 39, 80, 106, 132, 162, 188, 216, 261, 286, 309, 334, 368, 396, 434, 461, 487, 513, 538, 564, 606, 633, 677, 704, `total = 727` on every page — the exact end state my own closure criterion specified.
>
> My 24-row table (six core pages at `total=228`) came from a `dist/` that is **not** the current build. Row-by-row, 6 of 24 rows differ and all six are the core pages: it is a coherent picture of a **pre-fix** tree.
>
> What remains worth an owner's attention is much smaller and is a *guard* observation, not a reader-facing defect: `heartProgress()` and `HEART_TOTAL_MIN` still exist and still compute 228, so any future page that imports the core accessor instead of the book accessor reintroduces the split instantly, and `hard-texts-visual-parity-audit.js` reads config rather than the shipped 24 routes so it would not catch it. That is a latent-risk note, **not** a defect in the current artifact, and it does not warrant a MASTER row on the evidence I have.
>
> *(Original text retained in Git history; the substance is withdrawn, not merely annotated.)*

## P-3 — new direct row (suggested id `GBS-MAP-PUBLICATION-FIELD-DEAD-AND-GUARD-BYPASSED-2026-12-01`)

*(formerly `GBS-MAP-PUBLICATION-FLAG-DRIFT-AND-ORPHAN-ISHOD`; split at peer review so the owner-staging question about `ishod` stays in §D3 rather than inside a defect row)*

> **Defect (medium) — the field is dead, and the guard that would check it reads the wrong tree.** Two independent statements, both verified at Product `385a826a` (blob `d73e310a` for the guard).
>
> **(a) `publication.llms` is enforced, never written, and the artifact contradicts it.** *(Corrected
> 2026-12-04 — the original wording "no producer and no consumer" was **false**, and this very file already
> named the enforcement two clauses later.)* `scripts/validate-map-routes.js:148,157` — wired to
> `npm run maps:validate` (`package.json:59`) — requires `publication.llms === false` on every draft and
> placeholder route; mutation control: setting `karty/nachalo` to `temporary-placeholder, llms: true` fails
> validation with `temporary-placeholder requires publication.llms=false`. So the field **is** consumed.
> What is true: it is **never written** (`false` on 11/11, including the two `status: "ready"` maps, where
> the validator requires only `indexable`/`sitemap`/`pagefind`), `llms.txt` is a **hand-authored static file
> at the repo root** with no generator, and the artifact **contradicts** the flag — `/karty/avraam/` and
> `/karty/ishod/` are both listed in `llms.txt`, `sitemap.xml` and the search manifest while declaring
> `llms: false`. The gap that remains is the one the original draft identified correctly:
> `validate-map-routes.js:134-160` **never requires `ready ⇒ llms === true`**, and
> `check-map-publication-status.js` validates the quartet only in its `temporary-placeholder` branch (`:44`).
> A `ready` map claiming `llms=false` while being listed is checked nowhere.
>
> **(b) Both accepted `--dist` flags select nothing — the guard always reads the repo root.** `check-map-publication-status.js:14` computes `CHECK_ROOT` and then only *prints* it (`:13`); `:20` sets `ROOT = path.resolve(__dirname, '..')` and every `read`/`exists`/listing resolves against that. So `--dist` and `--root dist` lie about the selected tree. Demonstrated by mutation, not by reading: with a **broken root and a healthy dist**, `--dist` returns **exit 1 (FAIL)**, the reverse of what selecting `dist` would produce — a negative control that proves a wrong-tree read rather than a merely missing assertion. *(Witness: MAX, executable mutation run on the exact blob, Windows/Node v22.23.1; I verified the mechanism independently in the source at `385a826a` and reproduced the line numbers.)*
>
> **Repair:** resolve the selected root once and use it for every read and `readdir`, fail closed when the selected artifact is missing, and either retire `publication.llms` in favour of asserting `llms.txt` membership directly or give it a producer with defined owner semantics. Do **not** add a second status enum — `validate-map-routes.js` already owns the vocabulary.
>
> **Explicitly NOT defects here, corrected 2026-12-02T13:35Z.** `draft` is a **first-class, fully-guarded status**, not a vocabulary gap: `validate-map-routes.js:135` lists it in `ALLOWED_PUBLICATION_STATUSES`, unknown statuses are rejected outright (`:144`), and `draft` takes the `:154` branch requiring `indexable/sitemap/llms/pagefind === false` and `hub === 'withheld'`. `karty/nachalo/route.json` satisfies all of that and **passes the predicate**. My earlier wording — that `draft` "matches neither guard branch" and "receives **no checks at all**" — was **false**, and it was false in the most embarrassing direction: I described a missing guard where a stricter one exists. The real `draft` exposure is narrower and different: the *publication-projection* guard (`check-map-publication-status.js`) skips `draft` as a projection, so a draft whose discovery surfaces were flipped on would not be caught by **that** script — while the schema script would catch it.
>
> **Not in this row, deliberately:** the `ishod` orphan and its hub counter (**owner staging decision D3**). The `nachalo` `draft` state is also not a defect — see the correction above; it is fully guarded by `validate-map-routes.js`.

> Evidence: `incoming/arena-agent/2026-12-01/REPORT.md` §2; `artifacts/evidence.json → maps`; Product `385a826a` blobs `d73e310a` (guard) and `7f85ef57` (`karty/nachalo/route.json`).


## P-3b — new observation (executed): the map guard reports ✅ when it has checked nothing

> **Observation, medium. Source-tier + executed, no build required.**
>
> `check-map-publication-status.js:41` — `if (!exists(routeRel) || !exists(htmlRel)) continue;` — silently
> skips any map whose built page is absent, so a tree with no built pages is reported consistent.
> *(Corrected 2026-12-04: "all 11 contain `route.json` and none contains `index.html`" was **my own
> extraction artifact**, not the repo. At Product `6542c9b2` there are 11 `route.json` and **10**
> `index.html`; the guard examines **10 of 11**, skipping only `karty/nachalo`. My `tar` wildcard
> `*/karty/*/route.json` never extracted the `index.html` files, and I measured my incomplete copy.)* The
> defect stands in its real form: a checkout without built pages passes as `✅ consistent` with exit 0,
> because the guard asserts no minimum examined count.
>
> **Executed, with a control:**
>
> | tree | guard output | exit |
> |---|---|---|
> | committed shape (11 `route.json`, 0 `index.html`) | `✅ consistent` | **0** |
> | same tree + one `index.html` with `noindex` on a `ready` map | `❌ 2 issue(s)` | **1** |
> | that page removed again | `✅ consistent` | **0** |
>
> So the assertion logic is correct **and reachable** — the control proves the check fires when a page exists — but the guard's success is indistinguishable between "everything is fine" and "I examined nothing". That is a **vacuous-truth** failure, not a logic error, and it is exactly the shape I spent this session criticising in other gates without noticing it here.
>
> **Why it matters.** `package.json`'s `maps:validate` invokes this script against the default root. Any CI path that runs it without a built `dist` gets a green check that proves nothing. It also explains, mechanically, why `publication.llms` being dead could persist: the one script that could protest is looking at an empty set.
>
> **Repair:** fail closed when the selected root contains map directories but zero built pages — i.e. distinguish "no maps" from "no maps checked", and assert a minimum examined count. Combined with the `--dist` wrong-tree bug documented in P-3(b) above, this script currently has **two independent ways to examine the wrong or empty set while exiting 0**.
>
> **What this does not prove:** it does not prove that production CI runs the degraded path. I have not inspected the deploy workflow's invocation, and I am not claiming it does. The artifact is the script's behaviour on a tree of the committed shape, executed.

## P-4 — scope extension to an open row (not a new id)

> **DOWNGRADED 2026-12-04 — the policy clause does not say what I implied.** I framed P-4 as three surfaces
> carrying Research/Drive references "outside the repaired component families", resting on
> `docs/EDITORIAL-SOURCE-POLICY.md` §7. The operative clause is `:207-210`:
>
> > В reader-facing статье **не публикуются внутренние пути** Research/Drive, **OCR filenames**, служебные
> > TODO/HOLD notes и локальные workflow подробности… читателю даётся нормальная библиографическая атрибуция
> > и, **где возможно, публичный locator**.
>
> Tested against that text, the three surfaces do not all fail it:
>
> | surface | what is printed | verdict |
> |---|---|---|
> | `GillContextSectionSourcesAndSeriesTail.astro:83` | «хранится в Research, том 68» | a **volume reference**, not an internal path — no filename, no directory. Borderline at most. |
> | `Baptizm3DStaticProjection.astro:35` | «Источниковая база: 78 research-досье» | a **count**, not a locator. Does not fail. |
> | `sourceRegistry.ts:137-142` → `LawsonBibliography.astro:26` | `drive.google.com/file/…` + «публичный доступ не подтверждён» | the policy **asks** for a public locator where possible; this is one, and it discloses the hold honestly. |
>
> **So P-4 is downgraded from a policy violation to a wording question**: is «Research, том 68» the kind of
> internal nomenclature the clause means to keep out of reader-facing copy? That is an editorial judgement for
> the Product owner, not a defect I can demonstrate.
>
> **What survives as fact:** all three surfaces exist, are reader-facing, and reference Research/Drive.
> What does not survive: my implication that the policy forbids them.
>
> **Locator note — corrected twice.** I first cited `li#source-LAW-12`, then "corrected" it by claiming the id
> exists only in built HTML. **That correction was wrong.** `LawsonBibliography.astro:19` renders
> `<li id={\`source-${source.id}\`}>` — a template literal, so the literal never appears in a text grep while
> the element *is* source-tier and *is* emitted (`…samoobman-i-publichnyy-golos.mdx:1032`). `sourceRegistry.ts:32`
> explains why the ids must stay stable; it does not say they are created at build time. **All three original
> locators were correct.**

## P-5 — comment on a live system lane (no status change)

> **`SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS` — closure test needs a pairwise assertion.** All five Nagornaya parts now carry the lane's own remedy (`data-editorial-slot`) and set it to `modified` on a container whose visible word is «Опубликовано», with `article:published_time` still `2026-04-30T21:00Z` — i.e. the explicit contract is now explicitly wrong. Four Baptist residuals persist (`iniciativnaya-gruppa`, `podpolnaya-pechat`, `sovetskaya-noch`, `vsehib-1944`: `13 июня 2026` in the `published` slot), while five routes (`dva-sezda-1884`, `goneniya-i-sovest`, `noch-na-kure`, `yuzhnaya-shtunda`, `peterburgskaya-liniya`) now render the healthy two-event shape. Total remains 9. A presence-only test would pass all nine; the lane needs *slot value agrees with the visible editorial word, and the instant belongs to that event*.
>
> **Re-verified at Product `6542c9b2`, 2026-12-04 — both halves hold.** Nagornaya: all five parts carry
> `data-editorial-slot="modified"` on a span whose visible text is «Опубликовано:», while
> `article:published_time` is `2026-05-01T00:00:00+03:00` (= `2026-04-30T21:00Z`, the same instant the draft
> cites). The slot attribute contradicts the visible word in every case. Baptist: four route components
> render `data-editorial-slot="published">13 июня 2026` — `BaptistyRossiiIniciativnayaGruppaBody`,
> `…PodpolnayaPechatBody`, `…SovetskayaNochBody`, `…Vsehib1944Body` (plus `BaptistyRossiiBody`, the section
> index) — while the healthy routes carry genuine per-article dates (`DvaSezda1884` 3 июня, `GoneniyaISovest`
> 5 июня, `NochNaKure` 1 июня). So the discriminator in this entry is sound: a presence-only test passes all
> nine, and only the pairwise assertion separates them.
>
> Evidence: `incoming/arena-agent/2026-12-01/comments/comment-on-SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS.md`.

## P-6 — observations for the work queue (no row proposed)

> **READ THIS FIRST — the finding this section is named for is WITHDRAWN (2026-12-04).** P-6's claim was
> that applying §AY's 48 approvals installs 24 machine dates. **23 of the 48 decisions are re-encodings of
> the instant already present** — `2026-07-12T00:00:00+03:00` and `2026-07-11T21:00:00.000Z` are one moment.
> My "machine → machine" transitions were identity pairs: only 25 move the date, only 1 moves between two
> round values. Retracted with it: the "safe subset of 24", and the claim that P-1's approved target is clean
> because it is event-shaped. **Residual is an open question, not a finding** — 24 values sit on Moscow
> midnight, and whether that is a placeholder, a date-only normalisation, or editorial intent is undetermined.
>
> **The five observations below are untouched by that withdrawal** and remain a queue. The banner is here
> because this file previously published them under a heading with no marker, and because a correction in one
> document does not propagate — the exact failure the 2026-12-04 sweep was run to fix.

> 1. `scripts/diotrophes-wave12-release-contract.mjs:159,189` asserts `data-gbs2-total-min="102"` and `readingProgressTotalMin: 102`; neither literal exists in current source (`15`, `35`). The gate is path-filtered in `.github/workflows/diotrophes-wave12-release.yml`, so a stale assertion survives indefinitely.
> 2. `scripts/gill-reading-time-canonical-audit.js` stale-literal denylist still lists `'Экзегеза и Троица · 8 мин'`, which is not the live form; the live form `⏱ 8 мин` is what the audit cannot see.
> 3. `scripts/check-map-publication-status.js` accepts two statuses; `draft` (`karty/nachalo`) matches **neither** branch (`:44` `status === 'temporary-placeholder'`, `:63` `else if (status === 'ready')`) and therefore receives **no checks at all** — it does not fall through to `ready` semantics (corrected 2026-12-02T00:50Z).
> 4. `llms.txt` lists 19 of 56 article routes with no dangling entries — a curated index, not a projection.
> 5. Sitemap `lastmod` ≠ JSON-LD `dateModified` on 4 routes, all within one day. *(Corrected 2026-12-02T00:45Z: this line previously said "existing `GBS-SITEMAP-LASTMOD-UNOWNED` surface". **No such MASTER row exists** — 0 matches in `verified/MASTER_BUG_MATRIX.md`. The name came from a peer summary and I repeated it without checking the matrix.)*

---

## P-7 — a constraint on how the §BL bypass cluster gets fixed (no row proposed)

> **Not a finding, and not a count.** Added 2026-12-04: this section was missing entirely, even though P-7
> is the item that most changes what a fixer can do. Three corrections were needed to get here.
>
> **What survives, and is what the ledger needs:**
>
> 1. **There is no central choke point.** ~29 components carry bypass affordances under **four** class names
>    (`skip`, `skip-link`, `map-skip-link`); `SeriesReaderChrome` alone serves 46–49 files; 70 of 113 page
>    files write their own `<html>`. **Corrected 2026-12-04 — I published "three" for three passes and it was always four:** `skip` (1), `skip-link` (26), `map-skip-link` (1), `astro-skip-link` (1). The fourth lives in `BaseLayout.astro`, imported by only **3 pages** while 70 write their own `<html>`; I checked for overlap and found **none** — no component carrying `class="skip-link"` also imports `BaseLayout`. The layers are disjoint, so the conclusion holds, but I reached it from a wrong count.
> 2. **Therefore "just import `BaseLayout`" is not available.** It presumes a layout to import into; the
>    mechanism is replicated per family. A fix must either introduce the choke point or touch each family.
> 3. **The affected set is a small stable cluster** — `/app/`, `/karty/` and its nine map routes,
>    `/konfessii/`, `/map/` — **13 or 14 depending on method**. Never 100/113.
>
> **What was wrong three times, so do not re-publish it as a number:** §BL reports **99 with / 14 without**
> over the same 113 routes; two of my own passes give **100 / 13**. One route differs and **I could not
> identify it by inspection**. Also unresolvable by my method: conditional components — `SeriesReaderChrome`
> has **4 conditional users** among 46–49 (Apostasy `:58,:180`; Teen `:58,:183`) — and my passes do not
> render Astro.
>
> Not claimed at any point: any built-DOM, live-browser, or assistive-technology fact.
