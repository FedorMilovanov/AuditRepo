# 20 — Wave 18: CALIPER MC-06 confirmed and re-scoped, the page census reconciled, MC-02's geometry re-measured, and a systematically unreachable `sw.js` precache

Class: **confirm + correct + extend** (W2-source, W3-runtime, W6-history/mutation, W7-cross-intake).
Target: `incoming/CALIPER/2026-12-02/REPORT.md` MC-01…MC-06 and its page-census note;
`incoming/probit/2026-12-02/WAVE12-call-page.md`; `verification/2026-12-03-lattice-wave-synthesis/REPORT.md` §3–§4.
Product anchor: `025b9b241c0d51156157f54f7f65320918dc7179` (pristine clone, `_site` built, served on :8080; nothing in it modified).
AuditRepo: branch `arena/4c4b5806-auditrepo`.
Harness: `playwright-core` 1.59.1 + `@sparticuz/chromium` 153.0.0, headless, 390×844 unless stated, fresh profile with `milovi_analytics_consent_v1` removed so the dialog auto-opens.
Artifacts: `raw/wave18crosscheck.py` → `raw/anvil-wave18-static-crosscheck.txt` (403 lines, every number computed at run time);
probes `raw/mc06scrolllock.mjs`, `raw/mc06b.mjs`…`raw/mc06g.mjs` → `raw/anvil-mc06-scrolllock.json`, `raw/anvil-mc06b-scope.json`, `raw/anvil-mc06c-fixvariants.json`, `raw/anvil-mc06d-absorb-nav.json`, `raw/anvil-mc06e-overscroll.json`, `raw/anvil-mc06f-overscroll-cf.json`, `raw/anvil-mc06g-anvil-fix.json`.

## 1. Verdicts

| # | CALIPER claim | ANVIL verdict | Where |
|---|---|---|---|
| MC-06 | the consent scroll lock does not lock; root cause is the CSS propagation rule suppressed by `css/style.css`'s `html{overflow-x:hidden}` | **confirmed on mechanism and numbers; scope and attribution corrected** — it fails on **26 of 30** built pages, not on all of them; **two** declarations suppress propagation, not one; and on the page CALIPER measured the rule does not even come from the file it cites | §2–§4 |
| MC-06 | «Affected routes: every page that loads the loader — 32 script-bearing pages» | **overstated** — the lock **holds** on 4 pages (`/call/`, `/certificates/`, `/gallery/`, `/meringue-roll/`), by accident of their stylesheet set | §2 |
| MC-06 | first fix proposal `html.mc-consent-open{overflow:hidden}` was inert | **confirmed exactly** (wheel +500 with the class on `<html>` and the CSS untouched) | §6a |
| MC-06 | `body.mc-consent-open{position:fixed;…}` works, and collapses scroll so it needs a restore | **confirmed exactly**, on 4 routes and 4 page groups | §6b |
| MC-06 | «no test would have caught it … never that `window.scrollY` stays put» | **true of consent, too broad of the suite** — 26 spec files (not 24), and **three** specs already assert scroll-position stability for other components | §8 |
| MC-02 | modal covers «51–65 %» of the viewport on phones; overlay intercepts `elementFromPoint` at 40 % height | **re-measured at HEAD as CALIPER asked**: dialog area is **50.3–60.2 %** at 390×844 over all 30 pages (61.5 % max at 320 px); 65 % is not reached at any measured width. The `elementFromPoint` half is **confirmed** — and the intercepting element is the *backdrop*, not the dialog | §9 |
| MC-02/MC-06 | «the identical probe at `c02678a` returns identical numbers» | **supported statically**: `git diff c02678a..025b9b24` over the five governing files is **empty** | §9 |
| page census | «"30" was never one of the measured numbers and is replaced throughout by "32"» | **the numbers are reconciled, the sentence is wrong** — 30 *is* a measured number: the built, navigable, loader-bearing set. 34 ⊃ 33 ⊃ 32 ⊃ 31 ⊃ 30 ⊃ 29 are six populations, all correct | §10 |
| MC-03 | 68 pattern chips, of which 40 change a character | **both reproduced, and the synthesis' 56 too** — 68 ⊃ 56 ⊃ 40 are three nested populations; two independent derivations of 40 | §11 |
| MC-04 | loader referenced without a revision on 31 of 32 pages | **unchanged from doc 06** (mutation proof invalid; 29/30 vs 31/32 is the same population split) — but its «benign at runtime» half is **contradicted** by §12 | §12 |
| MC-01 | consent persisted as `denied` before any choice | not re-measured here; adjudicated in doc `17-consent-gate-shallow-history-and-mc01.md` | — |
| MC-05 | 312×22 px `<summary>` on `/meringue-roll/` | **not adjudicated by ANVIL** — out of scope this wave | §14 |
| new | — | **ANVIL W18-1**: 14 of 24 `sw.js` precache entries (**649.5 KB**) can never be served, because the build appends `?jsh=`/`&csh=` and no `caches.match()` in `sw.js` ignores the query string | §12 |
| new | — | **ANVIL W18-2**: the same inert lock idiom ships in `js/nav.js`'s fallback path; measured broken on `/prigorody/`, where the sheet also fails to restore scroll position | §7 |
| new | — | **ANVIL W18-3**: the working fix already exists in the codebase (`js/main.js:1182-1204`), verified end-to-end — but it is loaded on only 16/30 pages, so CALIPER's fix cannot call it unguarded | §5, §6c |

## 2. MC-06 confirmed, and its real scope is 26 of 30 built pages

Every number below is one page load per route, fresh profile, dialog auto-opened, 390×844
(`raw/anvil-mc06b-scope.json`, tabulated in `raw/anvil-wave18-static-crosscheck.txt` §S9).

| group | pages | computed `html` overflow | wheel Δ | PageDown Δ | `window.lockBody` |
|---|---|---|---|---|---|
| A | 10 (`/bento-torty/`, `/detskie-torty/`, `/dostavka-i-oplata/`, `/o-konditere/`, `/otzyvy/`, `/privacy/`, `/svadebnye-torty/`, `/tort-na-den-rozhdeniya/`, `/tort-s-dostavkoy/`, `/zakazat-tort-spb/`) | `hidden/auto` | **+500** | **+738** | undefined |
| B | 16 (`/`, `/prigorody/`, 14 suburbs) | `clip/visible` | **+500** (except `/prigorody/`: 0) | **+598** (`/prigorody/`: +612) | function on 15, undefined on `/prigorody/` |
| C | 4 (`/call/`, `/certificates/`, `/gallery/`, `/meringue-roll/`) | `visible/visible` | **0** | **0** | undefined |

**The lock fails on 26 of 30 built pages and holds on 4.** Group C holds it *by accident*: those
are the only built pages that link **neither** `css/style.css` **nor** `css/mc-2026.css`, so `html`
computes to `visible/visible`, and only then does a body's `overflow:hidden` propagate to the
viewport. CALIPER's propagation rule is exactly right; its «affected routes: every page that loads
the loader» is not — and the 4 healthy pages are one stylesheet edit away from joining the other 26.

The dialog is open on 30/30 pages, and the overlay is 100 % of the viewport area at every width
measured (320/390/768/1440), so in groups A and B the visitor scrolls freely **behind a
full-viewport fixed overlay** — CALIPER's «can scroll and reach nothing» is confirmed on 26 pages.

## 3. CALIPER's MC-06 numbers reproduce to the unit

On `/svadebnye-torty/` at 390×844, anchor `025b9b24` (`raw/anvil-mc06-scrolllock.json`):

| input / state | CALIPER | ANVIL |
|---|---|---|
| real `wheel` | +500 px | **+500 px** |
| `PageDown` | +738 px | **+738 px** |
| `scrollBy(0,500)` | +500 px | **+500 px** (`scrollTo(0,500)`→500, `scrollBy(0,238)`→738, `documentElement.scrollTop=900`→900) |
| `html` overflow | `hidden` / `auto` | **`hidden` / `auto`** |
| `body` overflow-y | `hidden` | **`hidden`** |
| `document.scrollingElement` | `HTML` | **`HTML`** |
| document height | 14 374 px | **14 374 px** |
| `Space` | not tested | **+738 px** (third modality, also unblocked) |

One mechanism detail CALIPER did not record, which closes the «script vs CSS» question from the
other side: every captured `wheel` event has `event.cancelable === false` (passive), and
`js/consent-analytics.js` contains **no** `wheel`/`touchmove` handler at all — its only
`preventDefault` calls are Escape (`:557`) and the Tab focus trap (`:415/:425/:428`). No script
could have blocked the wheel even if it had tried; the failure is CSS-only, as CALIPER says.

## 4. Attribution corrected: two suppressors, a third declaration, and the wrong file for the measured page

**(a) Two declarations suppress propagation, not one** (`raw/anvil-wave18-static-crosscheck.txt` §S3):

- `css/style.css:1` — `html{overflow-x:hidden}`, top level → computed `hidden` on the **26** pages that link it.
- `css/mc-2026.css:620` — `html, body{ overflow-x: clip; }` inside `@supports (overflow-x: clip)` → computed `clip` on the **16** pages that link it (`/`, `/prigorody/`, 14 suburbs). `mc-2026.css` is later in link order than `style.css` on every page that has both, equal specificity, neither `!important`, so `clip` wins.
- 4 pages link neither → `visible` → propagation happens → the lock works.

CALIPER names only `css/style.css`, and its caveat «do **not** remove `html{overflow-x:hidden}`»
therefore names one of two suppressors. Removing it would fix **nothing** on the 16 group-B pages,
where the value is `clip`. Any fix that works by making the root non-propagating *deliberately*
must account for both, and any fix that works by locking the root must not assume `hidden` is the
current value.

**(b) A third declaration is the proximate wheel blocker on one page.** `css/mc-2026.css:582`
`body{overscroll-behavior-y:none}` (top level) and `:981` `html{overscroll-behavior-y:none}`
(inside `@media (max-width:768px)`) apply at 390 px on the same 16 pages. On `/prigorody/` — the
only group-B page where the wheel does **not** scroll the document — setting
`body.style.overscrollBehaviorY='auto'` unblocks it (0 → **+500**) and restoring the shipped value
re-blocks it (**+500 → 0**), while `PageDown` scrolls **+612** throughout
(`raw/anvil-mc06f-overscroll-cf.json`). So on that page the wheel is stopped by
`overscroll-behavior`, not by a working lock; the keyboard path is untouched, which is why the
page still belongs in the failing group.

**(c) On the page CALIPER measured, the rule does not come from the file CALIPER cites.**
`body.mc-consent-open{overflow:hidden}` is defined twice, on two mutually exclusive delivery paths
(§S4): `css/v20-fixes.css:558` on the **19** built pages that link that stylesheet, and the
JS-injected `<style id="milovi-consent-fallback">` string at `js/consent-analytics.js:60` on the
other **11** — `ensureUiAssets()` (`:47`) returns early when the `<link>` exists, so the two never
both apply. `/svadebnye-torty/` is one of the 11: runtime CSSOM attribution finds **exactly one**
matching rule there, from `style#milovi-consent-fallback`.

Consequence for the fix, and this is the load-bearing part: **patching `css/v20-fixes.css:558`
alone leaves 11 of 30 pages unchanged — including the page in CALIPER's own reproduction steps.**
The same is true of CALIPER's proposed one-liner in either direction. Both copies must change, or
the rule must move into `js/consent-analytics.js`, which is the only script on 30/30 pages.

## 5. The class is not dead: it has a second, working consumer

`css/v20-fixes.css:606-607` (inside `@media (max-width:768px)`):
`body.mc-consent-open #mcNav, body.mc-consent-open .mc-nav { transform:translateY(115%) !important; pointer-events:none !important; }`.

Measured at scrollY = 1500 on `/` and `/prigorody/` (`raw/anvil-mc06d-absorb-nav.json`):

| state | `#mcNav` transform | `pointer-events` | nav rect y | in viewport |
|---|---|---|---|---|
| class absent | `matrix(1,0,0,1,0,0)` | `auto` | 776 | yes |
| class present | `matrix(1,0,0,1,0,69)` = 115 % of the 60 px bar | `none` | 845 | no |
| class removed again | `matrix(1,0,0,1,0,0)` | `auto` | 776 | yes |

So `mc-consent-open` **does** do real work — it hides the bottom navigation — and only its
scroll-lock effect is dead. All 17 pages that load `js/nav.js` (i.e. have a nav to hide) also link
`css/v20-fixes.css`, so this rule has no delivery gap. This is a second, independent reason
CALIPER's withdrawn «move the class to `<html>`» proposal must stay withdrawn: it would break nav
hiding on 17 pages in addition to being inert as a lock.

## 6. Four fix variants, measured

| variant | wheel | PageDown | scrollBy | scrollY | document height | needs a restore | verdict |
|---|---|---|---|---|---|---|---|
| shipped | +500 (26 pages) | +598…+738 | +500 | unchanged | unchanged | — | broken |
| (a) class moved to `<html>`, CSS untouched | **+500** | — | — | unchanged | unchanged | — | **inert — CALIPER confirmed** |
| (b) `body.mc-consent-open{position:fixed;top:0;left:0;right:0;width:100%;overflow:hidden}` | 0 | 0 | 0 | **600 → 0** | **14 374 → 844** | **yes** | works; CALIPER's caveat reproduced exactly (page stays at 0 after the fix is removed on all 4 routes) |
| (c) the existing `window.lockBody()` / `unlockBody()` | 0 | — | — | 738 → 0 → **738** | 12 039 → 844 → 12 039 | already implemented | works **and** restores, but `js/main.js` loads on only **16/30** pages, so `window.lockBody` is `undefined` on 14/30 — including `/svadebnye-torty/` |
| (d) **ANVIL**: keep the class on `body`, mirror it onto `<html>`, add `html.mc-consent-open{overflow:hidden}` | **0** | **0** | +500 | **620 → 620** | **14 374 → 14 374** | **no** | works on all four page groups, preserves position and document height, `body` stays `static`, nav stays hidden |

Variant (d) measured on `/svadebnye-torty/` (A), `/` and `/prigorody/` (B), `/gallery/` (C) and
`/bento-torty/` (A) — `raw/anvil-mc06g-anvil-fix.json`. Its one behavioural difference from (b) is
that `window.scrollBy/scrollTo` still move the document (+500): an `overflow:hidden` root is still
script-scrollable, whereas `position:fixed` removes the scrollable box entirely. For a modal that
is the milder trade — focus management and `scrollIntoView` keep working — but it should be a
conscious choice, not a surprise.

Implementation notes for (d), all inside files that already exist:
- the selector must be added in **both** delivery paths: `css/v20-fixes.css:558` **and** the injected string at `js/consent-analytics.js:60` (§4c);
- the class toggle is two lines at `js/consent-analytics.js:482` / `:504`, and `:371` already toggles a class on `documentElement` (`mc-mobile-app`), so the pattern is in the same file;
- nothing has to be removed, so the nav rule (§5) and both horizontal-overflow suppressors (§4a) keep working — CALIPER's «do not trade a silent bug for a visible one» is satisfied.

Safety check on the 4 group-C pages, where (d) changes `html` from `visible` to `hidden` on both
axes: ANVIL wave 16's unclip counterfactual already measured 390 px on all of them —
`document.scrollWidth` stays 390 with the clipping removed (`raw/anvil-overflow-counterfactual.json`:
`/gallery/` overflow 0, `/certificates/` 0, `/call/` 0, `/meringue-roll/` 0). There is no
document-level horizontal overflow there to clip, so the variant hides nothing new.

## 7. ANVIL W18-2 — the same inert idiom ships in the nav sheet's fallback

`js/nav.js:497-502` and `:514-519`:

```
// iOS-safe: только overflow:hidden, БЕЗ position:fixed (не смещаем контент)
if (typeof window.lockBody === 'function') { window.lockBody(); } else { body.style.overflow = 'hidden'; }
```

Three things, all measured (`raw/anvil-mc06c-fixvariants.json` §B, consent pre-set to `denied`):

1. **The comment contradicts the branch it guards.** `lockBody()` sets `position:fixed` and
   `top:-Y` (`js/main.js:1186-1187`) — exactly what the comment says is not done. The comment
   describes the `else` branch only.
2. **The `else` branch is the same inert idiom as MC-06.** It runs on the 2 pages that load
   `nav.js` without `main.js`: `/meringue-roll/` and `/prigorody/`.
3. **It is broken on one of them.** On `/prigorody/` with the sheet open: `body.style.overflow`
   `hidden`, `body` position `static`, `lockCount` unset, wheel over the backdrop **+500** — the
   page scrolls behind the open sheet — and after closing, scrollY is 1400 against 900 before, i.e.
   **the position is not restored** (the visitor scrolled behind the sheet and the sheet never knew).
   On `/meringue-roll/` the identical fallback **holds** (wheel 0, position restored) because that
   page is in group C, where propagation works. On `/` the `lockBody()` path holds and restores
   exactly (900 → 0 → 900).

So the defect class is not «the consent dialog»; it is «`body{overflow:hidden}` used as a scroll
lock», shipped in two components, with the outcome decided per page by which stylesheet set that
page happens to link. Any fix should be applied to both call sites, and `nav.js`'s `else` branch
should stop pretending to be iOS-safe.

## 8. Test-suite census: the claim is true of consent and too broad of the suite

- `tests/*.spec.js` (top level) = **24** — CALIPER's figure, correct for that glob.
- `tests/**/*.spec.js` (recursive) = **26** (`tests/diagnostics/sw-https.spec.js`, `tests/diagnostics/webkit-sw-diagnostics.spec.js`).
- `tests/test_*.py` contract files = **23**.
- **Six** assertions in **three** specs already check that scroll position does not move:
  `tests/cart-accessibility.spec.js:356` `expect(scrollY).toBeCloseTo(scrollBefore, 0)` (with `:309`
  capturing `scrollBefore` and `:355` asserting `data-lockCount === '0'`), `:1114`
  `expect(scrollY).toBe(before)`, `:1121` `expect.poll(scrollY).toBeGreaterThan(before)`,
  `tests/video-posters.spec.js:921` `|Δ| ≤ 1`. (`tests/back-to-top.spec.js:98/:290` use `scrollY`
  as a progress input, not as a stability assertion.)
- **Six** specs touch the consent overlay (`landing-smoke`, `layout-matrix`, `lcp-consent`,
  `protected-interactions`, `theme-smoke`, `video-posters`); **none** asserts scroll position.

So «no test would have caught it» stands for the consent dialog, and «never that `window.scrollY`
stays put» does not stand for the suite: the pattern, including the `lockCount` invariant, is
already written down one component over and is copy-pasteable. Note also that `025b9b2` — the
commit between CALIPER's two anchors — touched `tests/cart-accessibility.spec.js` and
`tests/back-to-top.spec.js`, i.e. exactly the files that own that pattern.

## 9. MC-02's pixel geometry, re-measured at HEAD as CALIPER requested

CALIPER flagged MC-02 as the one row whose geometry had to be re-measured at `025b9b2` because
that commit «rewrites exactly the dock height measurement it depends on». Measured
(`raw/anvil-mc06b-scope.json`):

- **dialog area as % of the 390×844 viewport, all 30 pages: min 50.3 % (`/certificates/`, `/meringue-roll/`), max 60.2 % (`/gallery/`, `/privacy/`)**; 55.7 % on `/` and the 15 nav pages; 51.3 % on the 10 group-A pages including `/svadebnye-torty/`.
- by width: `/svadebnye-torty/` 320 px **56.9 %**, 390 px **51.3 %**, 768 px **31.6 %**, 1440 px **16.0 %**; `/` **61.5 / 55.7 / 50.9 / 16.0 %**.
- the **overlay** is 100 % of the viewport area at all four widths on both routes.
- `elementFromPoint` at 40 % of viewport height, 390 px: `div.mc-consent-overlay.is-open` — the
  **backdrop**, not the dialog — on both routes; at 768/1440 px the dialog itself is topmost.
- `#mc-consent-dialog` carries `role="dialog"` and `aria-modal="true"` on 30/30 pages (the Cake
  half of the cross-project inversion; the School half is out of reach here, §14).

Verdict on «51–65 %»: at HEAD the band is **50.3–61.5 %** across the phone widths measured — the
lower bound is 0.7 pp lower and the upper bound 3.5 pp lower than published, and 65 % is not
reached at any width on any page measured. The figure is width-dependent, so it should be quoted
with its width. The qualitative half («most of the phone screen is covered, and everything behind
it is unreachable while the page keeps scrolling») is confirmed and is worse on the 26 pages of §2.

Anchor stability, settled statically instead of by rebuilding `c02678a`:
`git diff c02678a..025b9b24 -- js/consent-analytics.js css/v20-fixes.css css/style.css css/mc-2026.css css/final-fixes.css`
is **empty** — the five files that govern the lock are byte-identical between the two anchors, so
«identical numbers at `c02678a`» is supported for MC-06. `025b9b2` did change 20 files
(`index.html`, `js/main.js`, `sw.js`, `prigorody/_template.html`, 14 suburb pages, 2 spec files),
which is exactly the set MC-02's geometry depends on — so the coverage numbers above supersede the
`c02678a` ones, and the two are not interchangeable.

## 10. The page census: six populations, all of them correct

`raw/anvil-wave18-static-crosscheck.txt` §S1, computed over the source tree and `_site`:

| population | count | note |
|---|---|---|
| source `.html` files (excluding `_site/`) | **34** | CALIPER's 34 |
| …of which search-engine verification stubs | 2 | `google7e02f9855e02b89a.html`, `yandex_9bde19424208d6ce.html` |
| source pages carrying the consent loader | **32** | CALIPER's 32 |
| …of which never built | 1 | `prigorody/_template.html` |
| built `.html` files in `_site` | **33** | 30 navigable + `404.html` + the 2 stubs |
| built pages carrying the loader | **31** | 30 navigable + `404.html` |
| built **navigable** pages | **30** | ANVIL's and PROBIT's 30 — the set every runtime census iterates |
| `sitemap.xml` `<loc>` entries | **29** | identical in source and `_site`; `/call/` absent |

So 32 and 30 differ by exactly two files: `404.html` (built, loader-bearing, not navigable) and
`prigorody/_template.html` (source, loader-bearing, never built). Both numbers are right over
their own population. **CALIPER's replacement sentence is the only error here**: «"30" was never
one of the measured numbers» — 30 is the count of built, navigable, loader-bearing pages, and it
is what any browser-side census can reach, because `_template.html` is never served and
`404.html` is not linked. Substituting 32 for 30 makes every runtime statement in that report
unfalsifiable: no probe can visit 32 pages.

The same split already reconciles ANVIL doc 06 with CALIPER MC-04 (§S2): doc 06's «29/30
versionless, 1 versioned, 30 references» is the built navigable population; CALIPER's «31
unversioned + 1 versioned = 32» is the source population; both name `index.html` as the single
versioned outlier. Neither was wrong, and no correction is owed in either direction.

PROBIT WAVE12's `/call/` figures are corroborated in passing: the page is **absent from
`sitemap.xml`** (29 URLs, identical in both trees) and its document height measures **892 px** in
an 844 px viewport — PROBIT's 892, reproduced at a later anchor.

## 11. MC-03's three published numbers are three nested populations

`raw/anvil-wave18-static-crosscheck.txt` §S8 derives everything from `prigorody/_cities.csv`
(14 rows; `first_geo_tags` is empty on all 14 — the hand-written chips live inside `seo_geo_tags`).
Head phrases of the pattern-matching chips, with their frequency over the 14 cities:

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
| A — chips matching `(в\|во)` + `ld_city` | **68** |
| B — matching literal `в ` + `ld_city` (misses «во Всеволожск») | 64 |
| C — ending with `ld_city` (double-counts «Авторский торт Кронштадт») | 69 |
| H — all chips in `seo_geo_tags` | 125 |
| I — A **and** head phrase is one of the 4 generated products | **56** |
| J — I **and** the city actually declines | **40** |
| F — A **and** `ld_city` ≠ the prepositional form derived from «Торты в \<city\>» | **40** |
| E — A **and** delivery head noun | 0 |

- **68** (CALIPER's pattern count) over-counts by **12**: in the four indeclinable cities
  (Колпино, Кудрово, Мурино, Тосно) the hand-written *correct* chips are string-identical to the
  accusative, so a pattern match claims them — 3 chips × 4 cities.
- **56** (the synthesis' «product-form chips») = 4 generated products × 14 cities: the population
  that can be wrong at all.
- **40** (CALIPER's corrected defect count) = 56 − 16, the 16 chips of the four indeclinable
  cities being stylistic at most. Derived twice, independently: by head phrase (J) and by
  comparing the two case forms per city (F). Both give 40.
- **0** delivery-head-noun chips inside `seo_geo_tags` — so the false positives CALIPER withdrew
  («Доставка в Гатчину» and friends) live in other CSV columns and rendered copy, not in the chip
  array. Its withdrawal was correct and its 68 was never contaminated by them.

Per-city: gatchina 4/4, kolpino 7/0, krasnoe-selo 4/4, kronshtadt 4/4, kudrovo 7/0, lomonosov 4/4,
murino 7/0, pavlovsk 4/4, peterhof 4/4, pushkin 4/4, sestroretsk 4/4, shushary 4/4, tosno 7/0,
vsevolozhsk 4/4 (A/J). CALIPER's fourteen per-city counts reproduce exactly; the only thing the
row lacks is the statement that its 68 contains 12 chips that are not defects at all, which is
what made 68 and 56 look like a disagreement.

## 12. ANVIL W18-1 — 649.5 KB of the `sw.js` precache can never be served, and is downloaded anyway

> **[WITHDRAWN by ANVIL wave 21 — see `23-wave21-pwa-offline-precache-and-a-withdrawal.md` §4 and
> `raw/anvil-wave21-static-crosscheck.txt` S7. This section is left standing as the record of the error, not as a
> current claim.]** The premise below is correct — the build does append `?jsh=`/`&csh=` — but it appends them to
> `sw.js` as well as to the pages, and the browser registers the **built** `_site/sw.js`
> (`_site/index.html:1551–1555`), whose precache URLs are therefore exactly the strings the pages request.
> Measured at runtime with the worker `activated`: one store
> `milovi-cake-v2026.11.16-r195-jshe5da0d5c4539-csh6f7f642d2515`, **24** entries, **1 147 815 B**, **24/24**
> precache entries hit `caches.match()` exactly, **0** needing `{ignoreSearch:true}`, and after a full 12 039 px
> scroll of `/` **32** of **40** same-origin requests are exact cache hits with cache bytes == network bytes. So
> nothing is downloaded twice and no 649.5 KB is unreachable; the figure was computed against a file that never
> runs. What survives is the method rule (never reason about `sw.js` from SOURCE) and one genuine residual of the
> same family: BUILT `/gallery/` requests a second URL form, `/js/consent-analytics.js?jsh=1584dd76c682`, which is
> not the precached URL and fails offline before any page requesting it has been visited.

The build appends a content hash to every asset reference it emits: `?jsh=` for scripts, `&csh=`
for stylesheets. All **31/31** built loader references carry one
(`/js/consent-analytics.js?jsh=1584dd76c682`, and on `/` `?v=20261128r01&jsh=1584dd76c682`), so
**no built request URL equals its source URL**. `sw.js` meanwhile precaches literal source-form
URLs, and none of its three `caches.match()` call sites (`:89`, `:112`, `:119`) passes
`ignoreSearch` — the string does not occur in the file. Census over the 200 distinct absolute
asset URLs the built pages actually request (relative refs resolved per page, `srcset` and
manifest icons included, plus the one ES module import):

| precache entries | count | bytes |
|---|---|---|
| matched exactly by a real request URL | **10** | `/`, `/gallery/`, 4 `head_*` images, `/manifest.json`, `/favicon.svg`, `/js/gallery/main.js?v=20261128r01`, `/js/gallery/data.js?v=20261120r03` (requested by the `import` in `js/gallery/main.js:1`, which the build does not hash) |
| matched only by pathname — query differs by the build hash | **14** | **665 075 B (649.5 KB)** |
| requested by nothing | **0** | — |

The 14 are all 9 stylesheets plus `main.js` (130 490 B), `nav.js`, `mc-2026.js`, `v20-faq-fix.js`
and `consent-analytics.js`. For each of them:

1. `install` runs `cache.add(url)` on the **source-form** URL → the file is downloaded.
2. The page then requests the **hashed** URL → `caches.match(req)` misses → the file is downloaded
   **a second time**, and `cache.put(req, copy)` stores it under the hashed key.
3. The source-form entry can never be matched again by anything, because no request in the built
   site uses that URL. It is dead weight in every visitor's Cache Storage — **649.5 KB**, roughly
   the size of the whole first-load asset chain ANVIL bracketed in wave 17 (536.8 KB raw).

Two consequences worth stating precisely:

- **This is a first-visit cost, and it lands during the measured window.** The install fetches run
  concurrently with the page's own critical requests, competing for bandwidth exactly where
  FCP/LCP are decided. It is invisible to a Lighthouse run that does not register the service
  worker, which is why neither the CI gate nor CALIPER's «benign at runtime» saw it.
- **The precache list is fail-closed**: `sw.js:48-53` counts a miss on any `.js`/`.css` entry as
  `criticalMisses` and refuses to activate the worker. So the same 14 entries that can never be
  served are also 14 URLs whose absence silently disables the whole service worker.

This does not resurrect MC-04 as published — ANVIL doc 06's invalidation of its mutation proof
stands, and the synthesis' «invalid as published» disposition stands with it. What it does is
replace MC-04's «runtime consequence today is benign» and doc 06's narrower «one dead precache
entry (the loader)» with a measured, larger fact: the exemption is not benign, the dead entry is
not one, and the cause is not the missing `?v=` but the build's hash suffix meeting a query-sensitive
cache lookup. The minimal fixes are one line each and mutually exclusive in effect: either pass
`{ ignoreSearch: true }` at `sw.js:119` (then the precache becomes serveable and the `?v=`
convention stops mattering), or emit the precache list from the build so its URLs carry the same
hashes the pages do. The first also changes cache semantics for every other asset, so it needs the
owner's decision, not an auditor's.

## 13. Cross-wave corroboration

The propagation rule behind MC-06 is the same rule ANVIL wave 16 used for horizontal overflow
(`html{overflow-x:hidden}` suppressing the document's horizontal scroll, §A/§B of doc 18 and
`raw/anvil-overflow-counterfactual.json`): a declaration on the root decides whether a declaration
on `body` reaches the viewport at all. Wave 16 also established that removing `html{overflow-x:hidden}`
does not unclip anything real at 390 px on the routes measured — which is why CALIPER's «do not
remove it» caveat and ANVIL's variant (d) agree: the suppressors should be left alone and the lock
should be applied to the root deliberately, per class, instead.

Wave 17's finding that `js/main.js` is loaded by exactly the 16 pages carrying
`.calc-type-card[data-price]` is the same 16 pages that carry `window.lockBody` here — one more
consequence of a two-tier page corpus in which the interactive machinery exists on roughly half
the site. Whatever is fixed in `consent-analytics.js` reaches 30/30; whatever is fixed in
`main.js` reaches 16/30.

## 14. Boundaries — what this wave does not settle

1. **`/prigorody/` blocks the wheel while `/` and `/prigorody/gatchina/` do not**, although all
   three measure identically on `html` overflow (`clip/visible`), `overscroll-behavior-y`
   (`none/none`), `body` overflow (`hidden`) and `body` position (`static`). §4b shows
   `overscroll-behavior-y` is the proximate cause *there*; why the same declaration does not block
   the other two is not isolated. The only structural difference is that `/prigorody/` does not
   load `js/main.js`. No verdict depends on it: `PageDown` scrolls the document behind the open
   modal on all three (+612/+598/+598).
2. **Touch was not measured.** Headless wheel and keyboard only. `touch-action` computes to `auto`
   on `html`, and `overscroll-behavior-y:none` is present on the 16 group-B pages, so the finger
   path may differ from the wheel path there.
3. **MC-05** (312×22 px `<summary>` on `/meringue-roll/`) is not adjudicated by ANVIL at all.
4. **MC-01** was adjudicated in doc 17 and is not re-opened here.
5. **The School half** of the Cake↔School `aria-modal` inversion is out of reach: no School clone
   exists in this environment. Only the Cake side is witnessed (`role="dialog"` +
   `aria-modal="true"` on 30/30 pages).
6. **No second build.** `c02678a` was not rebuilt; §9 settles the anchor question statically over
   the five governing files instead. Whether Cache Storage accumulates stale hashed entries across
   builds (the `CACHE_NAME` is bumped by hand, `sw.js:10`) needs two builds to observe and is
   stated here as a mechanism, not a measurement.
7. **The 649.5 KB figure is disk size, not transfer size.** Gzip/brotli would reduce it; the
   doubling claim is about request count and cache reachability, which are transfer-independent.
