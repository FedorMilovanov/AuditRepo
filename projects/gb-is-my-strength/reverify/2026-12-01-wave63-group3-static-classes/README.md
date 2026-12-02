# Wave 63 — group-3 static class sweep

Product anchor `b3b054c`. Companion to `incoming/arena-slot3-group3/2026-12-01/`.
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

Three findings came out of the wave and are filed in the incoming report:
`articleSection` coverage/taxonomy (G3-09), schema `headline` vs `<h1>` (G3-08),
and the anchor-without-href pattern below.

## Wave-level finding: 33 `<a>` elements with no href

`GillSeriesRail.astro:193` renders the current page's own row as
`<a class="gbs2-satrow is-here" aria-current="page">` — an `<a>` with
`href={isHere ? undefined : kid.href}`. It is announced as a link by assistive
technology but cannot be activated, and `aria-current="page"` on a non-link is
not a valid use of that attribute.

Scope: exactly one such anchor on each of 33 routes (the heart-book and Gill
series rails). Not a sitewide pattern.

Repair direction: render a `<span>`/`<div>` with `aria-current="true"`, or keep
the `<a>` and give it a real self-href. The rail already knows the slug, so
neither is expensive — but the choice belongs to the rail owner.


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

## Correction: the class counts in this file were never consistent

The prose above originally read **"nine static classes ... Six measured clean"**. Neither number is
supported by anything in this directory, and both contradict the table, which has **ten** rows and
marks **all ten** as clean. The same commit that created this file (`c6170b3`) enumerates ten clean
items in its message body — the same ten as the table.

Where the six could have come from: exactly **six** rows have the extent `114 pages` (heading skips,
duplicate `id`, `og:url`/`twitter:url`, `<html lang>`, accessible name, duplicate `<title>`). So
"six" plausibly counted the 114-page-scoped classes, not the clean ones. That reading is a
correspondence in the data, not a recovered intent — I did not verify which sense was meant.

"Nine" has no counterpart I can find: ten rows, ten items in the commit body, nine appears nowhere
else in the repository. It is unexplained, and I have left the arithmetic alone rather than
reverse-engineer a partition to make it fit.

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
