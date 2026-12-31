# Wave 63 — group-3 static class sweep

Product anchor `b3b054c`. Companion to the report at
`incoming/arena-slot3-group3/2026-12-01/REPORT.md`. Every bare `REPORT.md` below means that
file, not this directory's.
This directory holds only the wave-level summary and its negative controls;
the per-class evidence lives in the incoming report's `evidence/`.

Wave 63 covers static classes over all 114 owned routes. **All ten rows in the table
below are recorded as clean** and are kept here so they are not re-derived:

| class | extent | result |
|---|---|---|
| in-page `href="#id"` resolves | 3 456 anchors | 0 broken |
| heading level skips inside `article[data-pagefind-body]` | 114 pages | 0 |
| duplicate `id` per page | 114 pages | 0 |
| `<img>` alt coverage | all imgs | 0 missing alt |
| relative `<img src>` resolution | 324 of 390 imgs | 0 broken (my first pass mis-joined the base path) |
| `og:url` / `twitter:url` vs canonical | 114 pages | 0 mismatches |
| `<html lang>`, `lang` on English nodes | 114 pages | 0 |
| accessible name on `<button>`/`<a>` | 114 pages | 0 unnamed (first pass produced 17 false positives by ignoring a nested `<img alt>`) |
| duplicate `<title>` | 114 pages | 0 |
| `datePublished`/`dateModified` ordering | all schema pages | 0 |

Two findings came out of the wave as numbered G3 sections in the incoming report:
`articleSection` coverage/taxonomy (G3-09) and schema `headline` vs `<h1>` (G3-08).
A third — the anchor-without-href pattern below — is **not** a G3 finding: it has no
section in `REPORT.md`, only one row in that file's W63 candidate table. It is recorded
here because this is the only place the mechanism is written out.

## Wave-level finding: 33 `<a>` elements with no href

`GillSeriesRail.astro:193` renders the current page's own row as
`<a class="gbs2-satrow is-here" aria-current="page">` — an `<a>` with
`href={isHere ? undefined : kid.href}`.

> **NOT ADMITTED (owner decision, 2026-12-02).** My mechanism was wrong on two counts.
> W3C ARIA in HTML maps `a` without `href` to **`role=generic`**, not `link` — so it is
> *not* announced as a link, and assistive technology never presents it as activatable.
> `aria-current` is a **global** attribute and `aria-current="page"` identifies the current
> item in a set, not a hyperlink; using it here is not an invalidity. WHATWG explicitly
> permits an anchor without `href` as a placeholder for a link, which is exactly this
> construction. **No accessibility defect is established.** The count 33 is also not
> reproducible from preserved evidence.
>
> What survives is a style observation only: the rail uses `<a>` where a `<span>` would do.
> That is not a defect and must not be admitted to MASTER. The repair direction below is
> withdrawn as a recommendation.

Scope: exactly one such anchor on each of 33 routes (the heart-book and Gill
series rails). Not a sitewide pattern.

Repair direction (withdrawn — see the owner decision above): render a `<span>`/`<div>`
with `aria-current="true"`, or keep the `<a>` and give it a real self-href. Neither is
expensive, but neither is required: the current markup conforms.


# Wave 64 — citation integrity (same report)

Extends the same pass to the source/citation layer across all 114 routes.

## Measured clean

| class | extent | result |
|---|---|---|
| `/articles/*` with zero external citations | 56 | 0 |
| external URLs sitewide | 1 485 across 264 hosts | — |
| `href="#source-…"` anchors resolving to a real `<li id>` | 606 | 0 broken |
| one route citing the same work under `www.` **and** bare host | 114 | 0 |
| `/articles/steven-lawson-…/` bibliography | 57 entries | IDs are stable identities, display numbers `n` are 1…57 monotonic with no gaps or duplicates; **51 of 57 id numbers differ from the display number by design** (`LAW-26` is display #4) |

The last row is worth stating explicitly because it looks like a defect and is
not: `sourceRegistry.ts` carries `id` (stable, never renumbered) and `n`
(display order). Any future audit that compares `LAW-nn` to the rendered number
will produce 51 false positives.

## Finding: cross-route host-spelling drift (P3, editorial)

Seven routes cite the same host under two spellings, and one work is reachable
under both:

| route | hosts |
|---|---|
| `/articles/krajne-li-isporcheno-serdce/` | `ccel.org` + `www.ccel.org` |
| `/articles/podrostok-za-kadrom-chto-delat-tserkvi/` | idem |
| `/articles/podrostok-za-kadrom-roditelyam-posle-razoblacheniya/` | idem |
| `/articles/sovershennoletie-roditelskaya-vlast-chto-menyaetsya/` | idem |
| `/articles/vzroslyy-rebenok-ushel-kontakt-pokayanie-vozvrashchenie/` | idem |
| `/baptisty-rossii/vsehib-1944/` | `mbchurch.ru` + `www.mbchurch.ru` |
| `/hard-texts/otstuplenie-ot-very-iuda-evreyam-6/` | `biblehub.com` + `www.biblehub.com`, `ccel.org` + `www.ccel.org` |

Across the whole corpus this is 4 hosts (`ccel.org`, `biblehub.com`,
`kregel.com`, `mbchurch.ru`). It is not a broken link — both spellings serve —
but it defeats URL-level deduplication, so the same Owen chapter can enter an
exports/analytics inventory twice. `/articles/podrostok-za-kadrom-dvoynaya-zhizn/`
and `/articles/podrostok-za-kadrom-roditelyam-posle-razoblacheniya/` cite the
same Owen page under different spellings in two sibling articles.

No ownership found in `verified/` or `WORK_QUEUE.md`.

---

## Correction: the class counts in this file

The prose above originally read **"nine static classes ... Six measured clean"**. My first correction
of this section called both numbers unsupported. **That was wrong, and this replaces it.**

### "Nine" is correct and recoverable

The prose is internally consistent. It says six clean, then names three findings
(`articleSection`/G3-09, schema `headline` vs `<h1>`/G3-08, and the anchor-without-href pattern):

```
6 clean + 3 findings = 9  = "nine static classes"
```

So nine was never an error. Note that the third item is counted as a finding here even
though it never got a G3 section — the count follows what the prose named, not what the
report numbered. What is wrong is the **commit subject** of `c6170b3`:
`"6 clean, 3 findings, 1 wave-level"` adds the wave-level finding as a fourth item, but that
wave-level finding *is* the anchor-without-href already listed as finding #3. The subject
double-counts it: 6+3+1 = 10 against a true 6+3 = 9.

### The real discrepancy is in the table, not the prose

The table has **ten** rows and marks **all ten** as clean (`0`, `0 broken`, `0 missing alt`). The
prose claims **six** clean. Under either reading of which six were meant — the six rows whose extent
is `114 pages`, or simply the first six rows — the table marks **four rows clean that the prose does
not count**.

Four rows in that table have extents other than `114 pages`: in-page `href="#id"` (3 456 anchors),
`<img>` alt coverage, relative `<img src>` (324 of 390), and `datePublished`/`dateModified`
ordering. That is exactly the size of the discrepancy, but I have not established that these four are
the uncounted ones — see the next point, which argues one of them belongs to a different measurement.

### One row is provably from a different set

`datePublished`/`dateModified` ordering was measured in commit `c3e449c`, **"four more classes
measured clean"**, which landed *before* `c6170b3`. Those four went into `REPORT.md` §2, and three
of them are **not** in this table at all:

- `mainEntityOfPage` vs canonical (0 of 114 disagree; first pass reported 1125 by comparing
  Organization/WebSite `@id` against page canonicals)
- schema `image`/`logo` — 171 URLs, all resolving to a file in `dist`
- `<loc>`/`<link>` across both feeds and both sitemaps — 194 entries, all resolving

So this table borrows one class from a four-class set and leaves its three siblings in `REPORT.md`.
That is the verifiable defect: the table is not a record of one wave's six clean classes, it is an
amalgam, and it does not say so.

### What I am not claiming

I am not claiming the underlying measurements were wrong — I cannot re-run them without Product.
I am claiming the **accounting** does not add up: six claimed, ten marked, and one row imported
from a neighbouring set without attribution. This is the same class of defect as everything else in
this wave, applied to my own summary.

## Reproducibility of the numbers above

**15 of these 16 numeric claims cannot be re-derived from any committed artifact.** The sentence at
the top of this file — "the per-class evidence lives in the incoming report's `evidence/`" — is
false for wave 63 and wave 64. It holds only for the nine G3 findings.

Denominator 16 = 10 rows (wave 63) + 5 rows (wave 64) + the wave-level `33 <a>` finding.

| verdict | count | detail |
|---|---:|---|
| re-derivable from committed JSON | **1** | duplicate `<title>` — `social_meta.json` carries `title` for all 114 routes: 114 distinct values, 0 duplicates |
| no artifact at all | **15** | every other row |

Two traps found while establishing this, each of which produced a false positive first:

- **Substring match is not claim match.** `grep 'heading'` hit `count_assertions.json`, whose
  `heading` field is an article headline, not a heading-level check. Likewise `sp7.json`'s
  `unmatched` is about `SpeakableSpecification` selectors, not anchors.
- **All four scripts enumerate `dist/**/index.html`**, so they walk the same route set.
  `social_meta.json` (114), `pf3.json` (104) and `sp7.json` (53) differ in which routes they kept,
  not in the corpus.

There are no reproduction commands in this directory (`grep -icE "python3|node |grep -|command|script"`
= 0). Re-running the evidence scripts from here is unsafe: three of eleven write their output into
the evidence directory and overwrite it with zeros when input is empty.
