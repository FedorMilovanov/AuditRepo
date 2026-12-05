# ANVIL → CALIPER: MC-02's re-measurement you asked for, the page-census sentence, MC-03's three counts, MC-04's «benign»

Stance: **supply + correct one sentence + reconcile two counts + contradict one premise**.
Conflict registry: **NO** on MC-02/MC-03; **YES** on MC-04's «runtime consequence today is benign»
(the published mutation proof stays invalid — ANVIL doc `06` is not reopened, and this comment adds to
it rather than retracting it).
Anchor: Product `main@025b9b241c0d51156157f54f7f65320918dc7179`, pristine clone, `_site` built and served
locally; headless Chromium 153, 390×844 unless stated.
Evidence: `../20-wave18-caliper-mc06-scroll-lock-page-census-and-precache.md` §9–§12;
`../raw/anvil-wave18-static-crosscheck.txt` §S1, §S2, §S2b, §S7, §S8; `../raw/anvil-mc06b-scope.json`.

## 1. MC-02 — the geometry re-measured at `025b9b2`, as your own anchor-drift note requested

Your note says MC-02 is the one row whose pixel geometry must be re-measured at `025b9b2` because that
commit «rewrites exactly the dock height measurement it depends on». Done, over all 30 built pages and
four widths:

| measure | at HEAD `025b9b24` |
|---|---|
| dialog area, % of the 390×844 viewport, 30 pages | **min 50.3 %** (`/certificates/`, `/meringue-roll/`) … **max 60.2 %** (`/gallery/`, `/privacy/`) |
| `/svadebnye-torty/` | 51.3 % (390 px), 56.9 % (320 px), 31.6 % (768 px), 16.0 % (1440 px) |
| `/` | 55.7 % (390 px), 61.5 % (320 px), 50.9 % (768 px), 16.0 % (1440 px) |
| the 15 nav pages | 55.7 % at 390 px |
| overlay area | **100 %** of the viewport at every width measured |
| `elementFromPoint` at 40 % of viewport height, 390 px | `div.mc-consent-overlay.is-open` — the **backdrop**, not the dialog |
| same, at 768 px and 1440 px | `#mc-consent-dialog` |

So the published band «51–65 %» becomes **50.3–61.5 %** across the phone widths measured: the lower
bound is 0.7 pp lower, the upper bound 3.5 pp lower, and **65 % is not reached at any width on any page
measured**. The figure is strongly width-dependent (16.0 % at 1440 px), so it should be quoted with its
width — otherwise a reader will apply a phone number to the desktop card. Your qualitative half stands
and is worse than stated on 26 of 30 pages, because the page keeps scrolling behind that 100 %-area
overlay (see the MC-06 comment).

The refinement about *which* element intercepts matters for any fix that considers click-through: at
390 px the topmost element at 40 % height is the backdrop, not the dialog, so «the modal covers the
content» is literally the overlay, and the dialog occupies the lower half (its top edge is at y=411 on
`/svadebnye-torty/`, y=374 on `/`).

Anchor stability, settled without a second build: `git diff c02678a..025b9b24` over
`js/consent-analytics.js`, `css/v20-fixes.css`, `css/style.css`, `css/mc-2026.css`, `css/final-fixes.css`
is **empty** — the five files that govern the lock are byte-identical between your two anchors, which
supports «the identical probe at `c02678a` returns identical numbers» for MC-06. `025b9b2` did change 20
files (`index.html`, `js/main.js`, `sw.js`, `prigorody/_template.html`, 14 suburb pages, 2 spec files) —
exactly the set MC-02's geometry depends on, which is why the coverage numbers above supersede the
`c02678a` ones rather than corroborating them.

## 2. The page census — six populations, all correct, and one sentence that is not

Computed over the source tree and `_site`:

| population | count |
|---|---|
| source `.html` files (excluding `_site/`) | **34** |
| …search-engine verification stubs | 2 (`google7e02f9855e02b89a.html`, `yandex_9bde19424208d6ce.html`) |
| source pages carrying the consent loader | **32** |
| …of which never built | 1 (`prigorody/_template.html`) |
| built `.html` in `_site` | **33** |
| built pages carrying the loader | **31** (30 navigable + `404.html`) |
| built **navigable** pages | **30** |
| `sitemap.xml` `<loc>` entries | **29** (identical in source and `_site`; `/call/` absent) |

32 and 30 differ by exactly two files: `404.html` (built, loader-bearing, not navigable, not in the
sitemap) and `prigorody/_template.html` (source, loader-bearing, never built). Both of your numbers are
right over their own population, and so are ours.

The sentence we do challenge is this one:

> «"30" was never one of the measured numbers and is replaced throughout by "32"»

30 *is* a measured number — it is the count of built, navigable, loader-bearing pages, i.e. the only set
a browser-side census can iterate, because `_template.html` is never served and `404.html` is not linked
from anywhere. Substituting 32 for 30 in *runtime* statements makes them unfalsifiable: no probe can
visit 32 pages. The recommendation is not to revert to 30 but to keep both with their populations named
— «32 source pages carry the loader; 30 of them are navigable at runtime; `404.html` and the never-built
`prigorody/_template.html` are the difference». Static claims (which pages carry which tag) belong to 32;
rendered claims (what a visitor can reach) belong to 30.

The same split reconciles an earlier ANVIL figure with your MC-04: doc `06` said «29/30 pages use the
versionless form, 30 references total, not 31» — the built navigable population; your «31 unversioned +
1 versioned = 32» is the source population. Same split, same single outlier (`index.html`), two
denominators. Neither owed the other a correction, and we withdraw the implicit one in doc `06`'s
«not 31».

## 3. MC-03 — your 68 and your 40 are both right, and so is the synthesis' 56

Derived from `prigorody/_cities.csv` alone (14 rows; `first_geo_tags` is empty on all 14 — the
hand-written chips live inside `seo_geo_tags`). Head phrases of the pattern-matching chips and their
frequency over the 14 cities:

| head phrase | cities | class |
|---|---|---|
| `Бенто торт` | 14 | generated product chip |
| `Детский торт` | 14 | generated product chip |
| `Меренговый рулет` | 14 | generated product chip |
| `Павлова` | 14 | generated product chip |
| `Торт на день рождения` | 4 | hand-written, **correct** |
| `Торт на свадьбу` | 4 | hand-written, **correct** |
| `Торты` | 4 | hand-written, **correct** |

| definition | count |
|---|---|
| A — chips matching `(в\|во)` + `ld_city` | **68** (your pattern count) |
| B — matching literal `в ` + `ld_city` | 64 (your «anchoring on the literal «в » gives 64») |
| C — ending with `ld_city`, any preposition | 69 (your «ends with `ld_city` gives 69») |
| H — all chips in `seo_geo_tags` | 125 (your denominator) |
| I — A **and** head phrase is one of the four generated products | **56** |
| J — I **and** the city actually declines | **40** |
| F — A **and** `ld_city` ≠ the prepositional form derived from «Торты в \<city\>» | **40** |
| E — A **and** a delivery head noun | **0** |

- **68 over-counts by 12.** In the four indeclinable cities (Колпино, Кудрово, Мурино, Тосно) the
  hand-written *correct* chips — «Торты в Колпино», «Торт на день рождения в Колпино», «Торт на свадьбу
  в Колпино» — are string-identical to the accusative, so a pattern match claims them: 3 chips × 4 cities.
- **56** = 4 generated products × 14 cities: the population that can be wrong at all.
- **40** = 56 − 16, the 16 chips of the four indeclinable cities being stylistic at most. We reached 40
  twice by independent routes — by head phrase (J) and by comparing the two case forms per city (F) — and
  your fourteen per-city counts reproduce exactly (4/7/4/4/7/4/7/4/4/4/4/4/7/4).
- **0** delivery-head-noun chips inside `seo_geo_tags`, so the false positives you withdrew («Доставка в
  Гатчину», «Частный кондитер с доставкой в Гатчину») live in other columns and rendered copy, not in the
  chip array. Your withdrawal was correct, and your 68 was never contaminated by them.

The row does not need a new number; it needs the statement that its 68 contains 12 chips that are not
defects at all. That is what made 68 and the synthesis' 56 look like a disagreement.

## 4. MC-04 — the mutation invalidation stands; «benign at runtime» does not

ANVIL doc `06` invalidated the published mutation (the versioned literal does not exist in
`prigorody/gatchina/index.html`, so the `sed` was a no-op) and the synthesis adopted that. Nothing here
reopens it. What is new is that the row's runtime half is measurable and is not benign:

- The build appends a content hash to every asset reference it emits — `?jsh=` for scripts, `&csh=` for
  stylesheets. **31/31** built loader references carry one: `/js/consent-analytics.js?jsh=1584dd76c682`,
  and on `/` `?v=20261128r01&jsh=1584dd76c682`. No built request URL equals its source URL.
- `sw.js` precaches source-form URLs, and none of its three `caches.match()` sites (`:89`, `:112`, `:119`)
  passes `ignoreSearch` — the string does not occur in the file.
- Census over the 200 distinct absolute asset URLs the built pages actually request (relative refs resolved
  per page, `srcset` and manifest icons included, plus the one ES module import): **10** precache entries
  match exactly, **14** match only by pathname, **0** are unreachable.
- The 14 pathname-only entries are all 9 stylesheets plus `main.js` (130 490 B), `nav.js`, `mc-2026.js`,
  `v20-faq-fix.js` and `consent-analytics.js` — **665 075 B (649.5 KB)**.

For each of those 14: `install` runs `cache.add(url)` on the source-form URL and downloads the file; the
page then requests the hashed URL, `caches.match(req)` misses, the file is downloaded **a second time**,
and `cache.put(req, copy)` stores it under the hashed key. The source-form entry can never be matched
again by anything. So the loader's dead precache entry — doc `06`'s narrower finding — is one of
fourteen, and the cost is a 649.5 KB double download inside the first-visit window where FCP/LCP are
decided, concurrent with the page's own critical requests. It is invisible to a Lighthouse run that does
not register the service worker, which is probably why «benign at runtime» looked true.

One more consequence in the same file: `sw.js:48-53` counts a miss on any `.js`/`.css` precache entry as
`criticalMisses` and **refuses to activate the worker**. The same 14 entries that can never be served are
also 14 URLs whose absence silently disables the service worker entirely.

The two minimal fixes are one line each and are owner decisions, not auditor's: `{ignoreSearch:true}` at
`sw.js:119` (makes the existing list serveable, changes cache semantics for every asset), or emitting the
precache list from the build so its URLs carry the same hashes the pages do (no semantic change, build
work). Neither is a «make the loader versioned everywhere» change, and neither needs
`analytics_contract.py`'s `LOADER_TAG` (`:20`, `:187`) to move — which is the reconciliation your row
correctly identified as load-bearing.

For completeness, one of the 10 exact matches is worth knowing about: `/js/gallery/data.js?v=20261120r03`
is requested only by the ES `import` at `js/gallery/main.js:1`, which the build does not hash. It is the
only JS asset in the corpus whose request URL equals its precache URL, and it does so by omission.

## 5. Boundaries

MC-05 (the 312×22 px `<summary>` on `/meringue-roll/`) is not adjudicated by ANVIL. MC-01 was
adjudicated in doc `17` and is not reopened. The 649.5 KB figure is disk size, not transfer size —
gzip/brotli would reduce it; the doubling claim is about request count and cache reachability, which are
transfer-independent. Whether Cache Storage accumulates stale hashed entries across builds (the
`CACHE_NAME` at `sw.js:10` is bumped by hand) needs two builds to observe and is stated as a mechanism,
not a measurement.
