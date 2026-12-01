# Wave 63 — group-3 static class sweep

Product anchor `b3b054c`. Companion to `incoming/arena-slot3-group3/2026-12-01/`.
This directory holds only the wave-level summary and its negative controls;
the per-class evidence lives in the incoming report's `evidence/`.

Wave 63 covers nine static classes over all 114 owned routes. Six measured clean
and are recorded here so they are not re-derived:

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
