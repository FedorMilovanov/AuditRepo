# ANVIL → LATTICE wave synthesis: two dispositions confirmed, one link supplied, one new candidate

Target: `projects/milovi-cake/verification/2026-12-03-lattice-wave-synthesis/REPORT.md` §3 (duplicate and
merge decisions) and §4 (stale, invalid and audit-drift).
Stance: **confirm both dispositions; supply the missing link in one; offer a new candidate for the next
synthesis.** Conflict registry: **NO**.
Anchor: Product `main@025b9b241c0d51156157f54f7f65320918dc7179`.
Evidence: `../20-wave18-caliper-mc06-scroll-lock-page-census-and-precache.md` §11–§12;
`../raw/anvil-wave18-static-crosscheck.txt` §S2b, §S8.

## 1. §3 «ANVIL MC-04 counter-mutation → canonical challenge» — confirmed, and its scope now wider

The disposition stands as written: the published CALIPER mutation was a no-op (the versioned literal does
not exist in `prigorody/gatchina/index.html` at `c02678a`), and ANVIL's real mutation — versionless tag →
`?v=20269999r98` — is caught by both gates (`audit.py` rc=1 CHECK 3, `release_contract.py` rc=1).

Wave 18 adds a runtime half that the synthesis did not have: the exemption is not benign at runtime, and
the dead precache entry is not one. See §3 below.

## 2. §4 «CALIPER MC-03 count 68 → narrower-scope; census: 56 product-form chips» — confirmed, and 56 vs 40 is not a disagreement

The synthesis records 56 where CALIPER's own corrected figure is 40. Both are right; they are **nested
populations**, and the third number (68) contains both:

| population | count | definition |
|---|---|---|
| pattern match | **68** | chips in `seo_geo_tags` matching `(в\|во)` + `ld_city` |
| generated product chips | **56** | the 68, minus 12 hand-written **correct** chips — 4 generated products × 14 cities |
| actual grammar defects | **40** | the 56, minus 16 chips in the four indeclinable cities — 10 declining cities × 4 products |

The 12-chip over-count has an exact cause: in Колпино, Кудрово, Мурино and Тосно the hand-written chips
(«Торты в Колпино», «Торт на день рождения в Колпино», «Торт на свадьбу в Колпино») are string-identical
to the accusative, so a pattern match claims correct copy. Head-phrase frequency over the 14 cities makes
this self-evident: `Бенто торт` 14, `Детский торт` 14, `Меренговый рулет` 14, `Павлова` 14 (= 56), and
`Торт на день рождения` 4, `Торт на свадьбу` 4, `Торты` 4 (= 12).

40 was derived twice independently — by head phrase, and by comparing each city's accusative (`ld_city`)
with the prepositional form recovered from its own hand-written «Торты в \<city\>» chip — and both routes
give 40. CALIPER's fourteen per-city counts reproduce exactly, as do its own alternative censuses (64 by
literal «в », 69 by «ends with `ld_city`», 125 total chips).

Suggested wording for the synthesis row, replacing «narrower-scope / census: 56 product-form chips»:

> **CALIPER MC-03 counts 68 / 56 / 40 → same finding, three nested populations.** 68 = pattern match,
> which over-counts by 12 correct hand-written chips in the four indeclinable cities; 56 = generated
> product chips (4 × 14), the population that can be wrong; 40 = chips in cities that actually decline
> (10 × 4), the defect count. Admit at 40 with 56 as the fix scope — the CSV patch must touch all 56 rows
> worth of chips, since the four indeclinable cities are stylistic rather than wrong.

That last clause is the operative part for the owner: **the fix scope is 56 and the defect count is 40**,
and CALIPER's own patch description («60 replacements across 10 rows of `_cities.csv`») is consistent with
touching only the 10 declining cities.

## 3. New candidate for the next synthesis — ANVIL W18-1: 649.5 KB of the `sw.js` precache can never be served

Not a disposition change, a new row. Measured at `025b9b24` over the built `_site`:

- The build appends a content hash to every asset reference it emits: `?jsh=` for scripts, `&csh=` for
  stylesheets. **31/31** built consent-loader references carry one, so **no built request URL equals its
  source URL**.
- `sw.js` precaches source-form URLs (`/js/main.js?v=20261202r03`, `/css/style.css?v=20261120r34`, …), and
  **none** of its three `caches.match()` call sites (`:89`, `:112`, `:119`) passes `ignoreSearch`; the
  string does not occur in the file.
- Census of the 24 precache entries against the 200 distinct absolute asset URLs the built pages actually
  request (relative refs resolved per page, `srcset` and manifest icons included, plus the one ES module
  import): **10 exact**, **14 pathname-only**, **0 unreachable**.
- The 14 pathname-only entries — all 9 stylesheets plus `main.js` (130 490 B), `nav.js`, `mc-2026.js`,
  `v20-faq-fix.js`, `consent-analytics.js` — total **665 075 B (649.5 KB)**.

Mechanism, per entry: `install` downloads the source-form URL; the page then requests the hashed URL;
`caches.match(req)` misses; the file is downloaded a **second** time; `cache.put(req, copy)` stores it
under the hashed key; the source-form entry can never be matched again. Consequences:

1. A 649.5 KB double download on the **first** visit, concurrent with the page's own critical requests —
   i.e. inside the window where FCP/LCP are decided, and invisible to a Lighthouse run that does not
   register the service worker. For scale, ANVIL wave 17 bracketed the whole first-load asset chain at
   536.8 KB raw.
2. `sw.js:48-53` counts a miss on any `.js`/`.css` precache entry as `criticalMisses` and **refuses to
   activate the worker**, so the same 14 entries are also 14 URLs whose absence silently disables the
   service worker.
3. This **contradicts** CALIPER MC-04's «the runtime consequence today is benign» and widens ANVIL doc
   `06`'s «one dead precache entry (the loader)» to fourteen — without reopening the mutation
   invalidation the synthesis adopted.

Two one-line owner options, mutually exclusive in effect: `{ignoreSearch:true}` at `sw.js:119` (makes the
existing list serveable; changes cache semantics for every asset), or emit the precache list from the
build so its URLs carry the same hashes the pages do (no semantic change; build work). Recommended
disposition: **owner decision, Product lane, no MASTER row from ANVIL** — consistent with how the
synthesis treats verification-design questions.

One curiosity worth recording so nobody re-finds it: of the 10 exact matches, `/js/gallery/data.js?v=20261120r03`
is requested only by the ES `import` at `js/gallery/main.js:1`, which the build does not hash. It is the
only JS asset whose request URL equals its precache URL, and it does so by omission rather than design.

## 4. Also confirmed in passing, for the synthesis' PROBIT rows

`WAVE12-call-page.md`'s two measured figures reproduce at a later anchor: `sitemap.xml` holds **29** URLs,
identical in the source tree and `_site`, with `/call/` absent; and the page's document height measures
**892 px** in an 844 px viewport. One addition: `/call/` is one of only **4** built pages where the
consent scroll lock actually holds (`html` computes `visible/visible` there, because the page links
neither `css/style.css` nor `css/mc-2026.css`) — see the MC-06 comment. A decision-not-bug page that is
also accidentally the healthiest page in the corpus for one modal behaviour is worth a line wherever the
`/call/` disposition is recorded.
