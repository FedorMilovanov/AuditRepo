# 23 — Wave 21: the PWA layer adjudicated from the artifact the browser actually runs, the offline run PROBIT did not do, and the withdrawal of ANVIL's own W18-1

- Agent: **ANVIL**, independent auditor. Not Product owner, not MAX, not the verifier of record.
- Date: 2026-12-03 (wave 21 of the ANVIL pass).
- Project: `milovi-cake`. One peer intake is adjudicated here — PROBIT `WAVE13-pwa.md` + `pwa-census.json`
  (asset identity, precache/version agreement, one stale cache label). Wave 21 also re-audits **ANVIL's own**
  wave-18 claim about the same file, and withdraws it.
- Cake anchor measured: `025b9b241c0d51156157f54f7f65320918dc7179` («fix(perf): eliminate redundant scroll and
  dock layout work»), checkout clean. The served artifact is the Pages build (`_site`, 33 HTML pages) served by a
  local static server on `:8080` with `_site` as its root.
- Machine-readable cross-check: `raw/anvil-wave21-static-crosscheck.txt` (**461 lines**, S0–S9). Every figure
  quoted below is computed at run time by `raw/wave21crosscheck.py` from the checkout, the built artifact, the
  three wave-21 witnesses **and PROBIT's own `../../../probit/2026-12-02/pwa-census.json`** — the generator reads
  the peer file at run time, so the adjudication table cannot drift from the peer's text.
- Witnesses added this wave: **3 JSONs** (`anvil-w21-swcache`, `-offline`, `-icons`) and **4 probe files** (the
  shared `raw/wave21-lib.mjs` plus `wave21-sw.mjs`, `wave21-offline.mjs`, `wave21-icons.mjs`).
- Tooling: Chromium via `playwright-core` `^1.59.1` + `@sparticuz/chromium` `^153.0.0` (versions read from the
  harness's own `package.json`), mobile emulation `390×844`, `isMobile + hasTouch`, mouse input only. Offline is
  `context.setOffline(true)` — the context's network is dropped, not a radio state.
- Three evidence classes are kept apart everywhere below: **SOURCE** (a file as committed in the Product repo),
  **BUILT** (the same file inside `_site`, i.e. what the server hands the browser), **RUNTIME** (what headless
  Chromium actually did). Wave 21 exists because for `sw.js` those are *not the same file* — and because both
  ANVIL wave 18 and PROBIT wave 13 reasoned from SOURCE only.

---

## 1. Verdict table

| # | Claim under adjudication | Source | ANVIL verdict | Where |
|---|---|---|---|---|
| 1 | Every icon in `manifest.json` matches its real pixel size (192/384/512 + a `maskable` 512), and both screenshots match (1440×960, 768×512) | PROBIT W13 §1 | **CONFIRMED, independently and twice** — ANVIL parsed the PNG `IHDR` and WebP `VP8` headers itself, then decoded all eight assets in a canvas at runtime; every declared size is exact | §5 |
| 2 | «A `maskable` icon exists at all — the most commonly forgotten icon variant, and the one that decides whether an installed shortcut looks broken on Android» | PROBIT W13 §1 | **REFUTED IN SUBSTANCE — W21-2**: `/icon-maskable.png` is **byte-identical** to `/icon-512.png` (sha256 `e58cacf6…`, 132 336 B both), 100 % opaque, opaque bbox `[0,0,511,511]`, alpha 255 at all four corners ⇒ **0 px** of safe-zone padding. The variant exists as a filename, not as artwork | §6 |
| 3 | Both shortcuts resolve: `/#catalog` (presupposing an `id` on `/`) and `/call/` | PROBIT W13 §1 | **CONFIRMED** — `id="catalog"` occurs exactly once in BUILT `/index.html`; `/call/` is a built route with its own `index.html`, `robots: noindex, nofollow`, title «Позвонить — Milovi Cake» | §17 |
| 4 | `PRECACHE` = 24 entries, 16 versioned | PROBIT W13 §2 | **CONFIRMED** — identical at `c02678ae` and at `025b9b24`; RUNTIME store holds exactly 24 entries | §11 |
| 5 | «**0** version mismatches» between the precache and what the pages request | PROBIT W13 §2 | **CONFIRMED, and for a stronger reason than the peer gave** — not a static string comparison but the build's own fail-closed assertion (`minify_pages_js.cjs:168–183`), plus RUNTIME: 24/24 precache entries hit `caches.match()` exactly, 0 needed `{ignoreSearch:true}` | §8 |
| 6 | §2's pre-empted false positive: the precache holds `/js/main.js?v=…` and `/js/gallery/data.js?v=…` although no HTML requests those exact strings, which is «correct for a service worker that warms the cache by absolute URL» | PROBIT W13 §2 | **CONCLUSION ACCEPTED, PREMISE SUPERSEDED** — in the artifact the browser fetches, the precache URL *is* the string the page requests, byte for byte (32/32 exact hits with cache bytes == network bytes). The peer read a file that never runs | §8 |
| 7 | `CACHE_NAME = 'milovi-cake-v2026.11.16-r192'` | PROBIT W13 §3 | **REFUTED AT THE DECLARED ANCHOR** — `025b9b24` says **r195**; `r192` is `c02678ae`. The peer's second quoted string (`/js/main.js?v=20261128r02`) is likewise `c02678ae`'s; at the declared anchor it is `?v=20261202r03` | §9 |
| 8 | «Every asset it precaches is stamped `20261120`–`20261128`, i.e. twelve to fifteen builds later» | PROBIT W13 §3 | **REFUTED** — the stamps run **20260728 → 20261202** (7 distinct); **7 of the 16** versioned entries fall outside the peer's range, at both ends | §9 |
| 9 | «The name is only a key, so nothing breaks. **Fix:** derive the cache name from the newest `?v=` in `PRECACHE` (one `Math.max`)» | PROBIT W13 §3 | **THE FIX IS ALREADY SHIPPED, IN A STRONGER FORM** — BUILT `CACHE_NAME` is `…-r195-jshe5da0d5c4539-csh6f7f642d2515` (`minify_pages_js.cjs:162`), i.e. content-derived over 5 JS + 9 CSS digests and asserted fail-closed. The peer's patch would edit a constant the browser never receives. **What survives is narrower and different — W21-3** | §3, §9, §10 |
| 10 | — (new) | ANVIL | **W21-1: ANVIL's own W18-1 is withdrawn.** «14 of 24 precache entries (649.5 KB) can never be served» is false: the browser registers BUILT `/sw.js`, whose precache URLs already carry `?jsh=`/`&csh=`. RUNTIME: 24/24 entries cached, 40 same-origin requests after a full 12 039 px scroll → 32 exact hits, **0** needing `ignoreSearch` | §4 |
| 11 | — (new) | ANVIL | **W21-5: offline, every route that is not precached returns HTTP 200 with the home page's HTML at the requested URL** (`sw.js:112`) — including `/catalog/` and `/no-such-page-404/`, which are 404 routes with no built page at all, and `/call/`, `/privacy/`, `/prigorody/murino/`, whose real content the visitor silently does not get. The served copy is also unstyled, because the home HTML's 3 relative CSS links and 3 relative script tags resolve under the route prefix | §14 |
| 12 | — (new) | ANVIL | **W21-6: offline `/gallery/` renders its own HTML and nothing else** — 0/6 fonts, every gallery image `net::ERR_FAILED`, and its Swiper stylesheet comes from `cdn.jsdelivr.net`, which `sw.js:73` refuses by design, so no precache could ever hold it | §15 |
| 13 | — (new) | ANVIL | **W21-4: the precache is composed for the wrong viewport** — 239 146 B (**20.8 %** of the 1 147 815 B store) is four hero variants that `/` at 390×844 provably never requests (§A2, wave 1), while the mobile LCP image `img/hero-poster-cake.webp` (58 894 B, eager, `fetchpriority="high"`, called the mobile LCP by the site's own comment at BUILT `index.html:645–648`) is **absent** from `PRECACHE` | §12 |
| 14 | «no offline run and no Lighthouse PWA audit in this wave» | PROBIT W13 `notCovered` | **BOUNDARY HONOURED AND NOW DISCHARGED IN PART** — wave 21 ran the offline session (6 routes + a recovery control). No install/Lighthouse PWA audit was run here either | §13, §18 |

---

## 2. The file the browser registers is not the file in the repo

BUILT `index.html:1551–1555` registers the worker unconditionally on every route:

```js
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('/sw.js').catch(function() {});   // :1553
  });
}
```

No scope argument, no consent gate, no feature flag. So `/sw.js` **as served** is what runs, and as served it is
not the committed file:

| | SOURCE `sw.js` | BUILT `_site/sw.js` |
|---|---|---|
| bytes | 4 898 | 5 168 (**+270**) |
| sha256[:16] | `aef69f7f525b9f98` | `0bc001ac5e75194f` |
| `CACHE_NAME` (`:10`) | `milovi-cake-v2026.11.16-r195` | `milovi-cake-v2026.11.16-r195-jshe5da0d5c4539-csh6f7f642d2515` |
| `PRECACHE` entries (`:12–37`) | 24 | 24, of which **14 rewritten** |

The fourteen rewrites are exactly the entries the build knows about: `minify_pages_js.cjs:14` freezes
`names = ['main.js','nav.js','mc-2026.js','v20-faq-fix.js','consent-analytics.js']` and `:18` freezes nine CSS
filenames. `transformSw` (`:134`) appends `&jsh=<digest>` / `&csh=<digest>` to each of those precache URLs, so the
served list reads:

```
'/css/style.css?v=20261120r34'                 →  '/css/style.css?v=20261120r34&csh=c1af046f4112'
'/js/main.js?v=20261202r03'                    →  '/js/main.js?v=20261202r03&jsh=82a70b5732c6'
'/js/consent-analytics.js?v=20261128r01'       →  '/js/consent-analytics.js?v=20261128r01&jsh=1584dd76c682'
```

The remaining ten entries are untouched: `/`, `/gallery/`, the four hero images, `/manifest.json`,
`/favicon.svg`, and — notably — the two `/js/gallery/*.js` entries, which are versioned but outside both name
lists. RUNTIME agrees with the source read: the observed `scriptURL` is `http://localhost:8080/sw.js`, the worker
reaches `activated`, and after a reload `navigator.serviceWorker.controller` is set.

## 3. The build already derives the cache name, and fails closed if it drifts

`minify_pages_js.cjs:162`:

```js
const cacheName = match[3] + '-jsh' + aggregateHash + '-csh' + cssAggregateHash;
```

with `aggregateHash` at `:208` = `sha256(names.map(n => n + ':' + digests[n]).join('\n')).slice(0,12)` and
`cssAggregateHash` at `:239` the same over `cssNames`. Then `auditSw` (`:168`) re-reads the emitted file and
**throws** if the namespace does not match (`:170`), or if any of the 14 known assets is missing or carries a stale
version (`:175`, `:181`). Observed digests: js `e5da0d5c4539`, css `6f7f642d2515`.

Two consequences, and they point in opposite directions:

1. The peer's proposed `Math.max` over `?v=` is **already implemented, differently and more strongly**: the served
   name changes whenever any of the 14 hashed assets changes content, and a drift between precache and pages
   aborts the build rather than shipping.
2. The derivation is **narrower than the precache** — see §10 (W21-3).

## 4. W21-1 — ANVIL's own W18-1 is withdrawn

Doc `20` §12 (and its §A row at doc `20:28`) claimed:

> «14 of 24 `sw.js` precache entries (**649.5 KB**) can never be served, because the build appends `?jsh=`/`&csh=`
> and no `caches.match()` in `sw.js` ignores the query string» — table row: «matched only by pathname — query
> differs by the build hash | **14** | **665 075 B (649.5 KB)**»

**The premise was right and the conclusion was wrong.** Wave 18 compared SOURCE precache strings against BUILT
request URLs, found 14 that differ by a build hash, and inferred that the cached copies are unreachable. But the
worker that runs is the BUILT one (§2), whose precache URLs *are* the request URLs. Measured at runtime:

| measurement | value |
|---|---|
| precache entries matched by `caches.match(entry)` | **24 / 24 exact**, 0 needing `{ignoreSearch:true}`, 0 misses |
| cache stores after activation | **1** — `milovi-cake-v2026.11.16-r195-jshe5da0d5c4539-csh6f7f642d2515` |
| store size | **1 147 815 B (1 120.9 KiB)** over 24 entries |
| same-origin requests during a full scroll of `/` (12 039 px, 25 steps) | **40** |
| …of which exact cache hits | **32**, all 32 with **cache bytes == network bytes** |
| …of which needed `ignoreSearch` | **0** |
| …absent from the store at that instant | 8 (6 woff2 = 138 532 B, `hero-poster-cake.webp` 58 894 B, `viktoria-480.avif` 20 012 B) |

The eight absences are **write lag**, not a permanent gap: the offline witness, taken later, finds
`hero-poster-cake.webp` (58 894 B) and `jost-latin-wght-normal.woff2` (25 016 B) in the store — the
stale-while-revalidate branch (`sw.js:118–127`) writes after responding. Also note `sw.js`'s install is fail-closed
(`:42–56` — `:48` classifies a miss on `/`, `.js` or `.css` as critical, `:52` guards on `criticalMisses ||
misses > 3`, `:54` deletes the store and throws `precache-failed`); the store exists with 24 entries, so the
install was clean.

What survives of W18-1:

- **A method rule, which is the real finding:** for this product, no claim about `sw.js` may be drawn from the
  committed file. SOURCE is a template; BUILT is the artifact; the two differ by 270 bytes and by 14 URLs. Both
  ANVIL wave 18 and PROBIT wave 13 made the same error from opposite directions — wave 18 concluded «unreachable»
  from SOURCE, PROBIT concluded «no mismatches» from SOURCE and got the right answer for a reason that does not
  hold in the file it read.
- **One genuine residual of the same family**, which the withdrawn claim did not identify: a precached file can be
  requested under a *second* URL form. BUILT `/gallery/` asks for `/js/consent-analytics.js?jsh=1584dd76c682` —
  `?jsh=` but no `?v=` — which is not the precached URL. Online it self-heals (the released-UI branch at
  `sw.js:82–90` does `cache.put(req, copy)` under whatever URL arrived); offline, before any visit to a page that
  requested that form, it fails while a differently-queried copy of the same file sits in the store. The witness
  records it as `net::ERR_FAILED`. `{ignoreSearch:true}` at `sw.js:119` would close this class, and is the one
  part of wave 18's proposed repair that still has a target.

Wave 18's 649.5 KB figure is replaced, not repaired: the honest cost number is the whole store, **1 147 815 B**, of
which the part a mobile viewport never asks for is 239 146 B (§12).

**The census above is reproducible from the committed files, not only from the harness that produced it.** The four
probe files were copied out of `raw/` into a scratch directory with only a `node_modules` symlink added, and
`raw/wave21-sw.mjs` was re-run from there with its output path retargeted. It reproduced all nine summary lines
verbatim — `activated`, controller set, the single store name, `entries 24 bytes 1147815`, `22` same-origin
requests with `14` exact / `0` `ignoreSearch` / `8` absent, `precache entries: 24 | hit exact: 24 | only
ignoreSearch: 0 | miss: 0`, empty miss list, empty SW log — so the imports, the witness names and the measurement
code as committed are the ones that produced the numbers, with no uncommitted edit in between.

## 5. PROBIT §1 confirmed: asset identity, measured twice

ANVIL did not trust the peer's header reads and did not trust the `sizes` strings. Two independent passes:

**(a) bytes on disk** — PNG `IHDR` at offset 16, WebP `VP8 `/`VP8L`/`VP8X` chunk parse:

| asset | bytes | decoded | declared in `manifest.json` |
|---|---|---|---|
| `icon-192.png` | 25 767 | 192×192 `IHDR` | `192x192`, `any` |
| `icon-384.png` | 81 445 | 384×384 `IHDR` | `384x384`, `any` |
| `icon-512.png` | 132 336 | 512×512 `IHDR` | `512x512`, `any` |
| `icon-maskable.png` | 132 336 | 512×512 `IHDR` | `512x512`, **`maskable`** |
| `icon-apple.png` | 23 481 | 180×180 `IHDR` | not in the manifest |
| `img/head.webp` | 104 572 | 1440×960 `VP8` | `1440x960`, `wide` |
| `img/head_mobile.webp` | 38 558 | 768×512 `VP8` | `768x512`, `narrow` |
| `img/head_desktop.webp` | 104 572 | 1440×960 `VP8` | not in the manifest |

Every declared dimension is exact. PROBIT's table is confirmed row for row, including the two `VP8` readings.

**(b) runtime canvas** — each asset fetched from the server, `createImageBitmap`, drawn to an `OffscreenCanvas`,
scanned pixel by pixel for alpha. Same dimensions for all eight; additionally 100 % opaque pixels and an opaque
bbox equal to the full canvas for every one of them. That extra column is what turns §6.

## 6. W21-2 — the `maskable` icon carries no maskable artwork

Two measurements, one conclusion:

- `/icon-maskable.png` and `/icon-512.png` are **byte-identical**: sha256[:16] `e58cacf6d9868663` for both,
  132 336 B for both. There is no second artwork, only a second filename.
- Scanned at runtime, that artwork is **100 % opaque**, its opaque bounding box is `[0,0]–[511,511]` — the whole
  canvas — and alpha at all four corners and all four edge midpoints is **255**. Padding on every side: **0 px**.

Android adaptive icons mask the supplied bitmap to a circle/squircle/rounded square whose visible area is roughly
the inner 80 % of the canvas, so artwork is expected to stay inside `[51, 461]` on both axes of a 512×512 icon.
This icon paints to the edge, so any mask crops it. Declaring `purpose: "maskable"` on that file tells the
platform the artwork is safe to mask when it is not.

PROBIT's §1 sentence — «A `maskable` icon exists at all … the one that decides whether an installed shortcut looks
broken on Android» — is the claim this overturns. The header-read method *cannot* see it: both files are 512×512,
both are valid PNGs, and the declared purpose is a manifest string. It takes a whole-file hash and an alpha scan.

Owner-facing repair, smallest first: either ship a real maskable variant (artwork inside the inner 80 %, padded
background outside), or drop `"purpose": "maskable"` and let Android derive a mask from the `any` icon — which
produces the same cropping but stops asserting that the asset was designed for it. This is a Product-lane
decision; ANVIL records the measurement only.

## 7. The manifest screenshot is a byte-twin of a precached asset

Same family, smaller stakes: `/img/head.webp` (the manifest's `wide` screenshot) and `/img/head_desktop.webp` are
byte-identical — sha256[:16] `404b1f3e447a4218`, 104 572 B each. Two consequences, both minor:

- the repository carries the same 104 572 B twice under two names, so any asset census that counts files
  double-counts this one;
- the manifest points at the copy that is **not** in `PRECACHE`, while its twin is — so an offline PWA-install
  flow that wanted the screenshot would miss, and the store pays for the identical bytes anyway.

Not numbered as a defect: nothing observable breaks. Recorded because wave 21's own census would have been wrong
by 104 572 B without it.

## 8. PROBIT §2 confirmed — 0 mismatches, for a stronger reason

The peer compared each versioned precache entry against «the version every HTML page actually requests» and found
**0 mismatches**. ANVIL confirms the invariant and identifies what actually enforces it:

- **Statically**, `auditSw` (`minify_pages_js.cjs:168–183`) asserts, for each of the 14 known assets, that the
  emitted `sw.js` contains exactly one URL for it and that the URL's hash matches the digest of the file the build
  just minified. A precache/page drift aborts the build. The invariant is a gate, not a coincidence.
- **At runtime**, all 24 entries are in the store under their exact URLs, and 32 of the 40 same-origin requests a
  full scroll of `/` produces are exact `caches.match()` hits with identical byte counts. Zero requests needed
  `ignoreSearch`.

The peer's §2 aside — that `/js/main.js?v=20261128r02` and `/js/gallery/data.js?v=20261120r03` appear in the
precache although no HTML requests those exact strings, «for a service worker that is correct behaviour — it warms
the cache by absolute URL» — reaches the right verdict from a premise that the artifact does not share. In BUILT
`sw.js` the `main.js` entry is `/js/main.js?v=20261202r03&jsh=82a70b5732c6`, which **is** the string BUILT
`index.html:1583` requests (`<script src="js/main.js?v=20261202r03&jsh=82a70b5732c6" defer>`, relative, so at `/`
it resolves to the identical absolute URL); the same holds for the stylesheets, e.g. `:417` requests
`css/style.css?v=20261120r34&csh=c1af046f4112`. The peer was defending a discrepancy that the build had already removed, in a file it did not
read. `data.js` remains genuinely unrequested by HTML — it is imported from `js/gallery/main.js` — and is
correctly precached by absolute URL, so that half of the aside stands as written.

## 9. PROBIT §3 re-scoped — the stale label

Three separate problems with the peer's only defect:

1. **The quoted string is not the declared anchor's.** PROBIT declares `Milovi_Cake@025b9b24 (= live)` and quotes
   `CACHE_NAME = '…-r192'`. At `025b9b24` the SOURCE literal is `…-r195`; `r192` is `c02678ae`'s. The peer's
   second quoted string is likewise `c02678ae`'s (`/js/main.js?v=20261128r02` vs `?v=20261202r03` at the anchor).
   Both readings are possible — an earlier revision, or a live deployment lagging the repo — and the census does
   not say which. It matters because the entire defect is about that one string, and because the sandbox cannot
   fetch `milovicake.ru` to settle it (§18).
2. **The stamp range is wrong at either revision.** «Every asset it precaches is stamped `20261120`–`20261128`»:
   the actual stamps run **20260728 → 20261202**, 7 distinct values, and **7 of 16** versioned entries fall
   outside the quoted range — `fonts.css` and `fonts-italic.css` (`20261102`), `premium-overrides.css`, `nav.js`,
   `mc-2026.js` (`20261116`), `v20-faq-fix.js` (`20260728`) below it, `main.js` (`20261202`) above it. The
   «twelve to fifteen builds later» arithmetic rests on that range.
3. **The proposed fix repairs a file that does not run.** The served name is already content-derived (§3). Editing
   the SOURCE constant with a `Math.max` over `?v=` would change a string the build then suffixes anyway, and
   would derive it from the *oldest-kind* metadata available (a hand-typed stamp) instead of from content.

The peer's instinct that something is off with cache-generation naming is **not** wrong — it is just aimed at the
wrong mechanism. §10 states what is actually left.

## 10. W21-3 — the generation rotates on JS and CSS only

`aggregateHash` covers `names` (5 JS files) and `cssAggregateHash` covers `cssNames` (9 CSS files): **14 of the 16
versioned precache entries, and none of the unversioned ones.** Outside the rotation: `/`, `/gallery/`, all four
hero images, `/manifest.json`, `/favicon.svg`, and the two `/js/gallery/*.js` entries.

Chain of consequences, each step measured or read:

1. A release that changes only HTML, images or the manifest leaves both aggregate digests — and therefore BUILT
   `CACHE_NAME` — unchanged.
2. `sw.js` is then byte-identical to the previous build, so the browser's update check finds no new worker and
   `install` never runs again: nothing is re-precached.
3. `activate` (`sw.js:60–66`) deletes only caches whose key differs from `CACHE_NAME`, so the previous generation's
   entries — including the stale HTML and images — are retained deliberately.
4. The stale-while-revalidate branch can only refresh an entry **when a fetch event arrives for that exact URL**.
   A precached asset that no visited page requests therefore has no refresh path at all: it is written once at
   install and kept until some JS or CSS change happens to rotate the name.

Step 4 is not hypothetical. The four hero images are precached but, at 390×844, never requested by `/` (§12); if
one of them were re-exported, a mobile visitor's cached copy would survive indefinitely. Symmetrically,
`/js/gallery/*.js` sit in the precache with a hand-typed `?v=` and no content hash: a gallery-only JS change
rotates nothing.

Smallest repair consistent with the existing design: fold the remaining precache entries into the aggregate — hash
the emitted `PRECACHE` list itself (or the bytes of every file it names) and append that digest to `CACHE_NAME`.
That is one `sha256` over inputs the build already has, it keeps `auditSw`'s fail-closed shape, and it makes the
generation a function of everything the worker precaches rather than of 14 of 24 entries. ANVIL proposes, does not
patch: Product owns `scripts/`.

## 11. The precache census

SOURCE and BUILT both hold **24** entries; **16** versioned (`?v=`), **8** not. Version stamps: min `20260728`,
max `20261202`, 7 distinct — `{20260728: 1, 20261102: 2, 20261116: 3, 20261120: 4, 20261127: 1, 20261128: 4,
20261202: 1}`. Two entries are HTML documents (`/` 152 649 B, `/gallery/` 29 690 B).

RUNTIME store, largest first (full table in the cross-check, S3):

| entry | bytes | % of store |
|---|---|---|
| `/css/style.css?v=…&csh=…` | 198 671 | 17.3 |
| `/` | 152 649 | 13.3 |
| `/js/main.js?v=…&jsh=…` | 130 490 | 11.4 |
| `/img/head_desktop.webp` | 104 572 | 9.1 |
| `/img/head_desktop.avif` | 62 554 | 5.4 |
| `/css/premium-overrides.css` | 54 469 | 4.7 |
| `/css/final-fixes.css` | 50 852 | 4.4 |
| `/js/gallery/main.js` | 43 216 | 3.8 |
| … 15 further entries … | | |
| `/favicon.svg` | 562 | 0.0 |
| **total** | **1 147 815** | **100.0** |

These are uncompressed bytes as stored in Cache Storage on this artifact, not transfer bytes; gzip/brotli would
reduce the wire cost but not the stored size.

## 12. W21-4 — the precache is composed for the wrong viewport

At 390×844, over a full 12 039 px scroll of `/`, **none** of the four precached hero variants is requested:

| precached entry | bytes | requested by `/` on mobile |
|---|---|---|
| `/img/head_desktop.webp` | 104 572 | **no** |
| `/img/head_desktop.avif` | 62 554 | **no** |
| `/img/head_mobile.webp` | 38 558 | **no** |
| `/img/head_mobile.avif` | 33 462 | **no** |
| **subtotal** | **239 146** | **20.8 % of the store** |

They belong to `#heroPhotoBg`'s `<picture>` (BUILT `index.html:632–638`), whose `<img>` is `loading="lazy"` and
whose desktop sources are `media="(min-width: 769px)"`. ANVIL §A2 (wave 1) already established that on mobile the
desktop hero variant is **provably unloaded** (`complete:false, naturalWidth:0`) and that the mobile hero is the
eager `img/hero-poster-cake.webp`. Wave 21's scroll census reproduces it from the network side: the request never
appears.

Meanwhile the image the mobile first paint actually depends on is **not precached**:

```html
<source type="image/webp" srcset="img/hero-poster-cake.webp?v=20261116r22" />       <!-- :644 -->
<!-- [r38] Постер остаётся eager с fetchpriority="high": это LCP главной
     на телефоне. … -->                                                              <!-- :645–648 -->
<img src="img/hero-poster-cake.jpg?v=20261116r22" alt="" width="790" height="1087"
     fetchpriority="high" decoding="async" />                                        <!-- :649 -->
```

58 894 B, eager, `fetchpriority="high"`, and the site's own comment names it the mobile LCP. It reaches the store
only by stale-while-revalidate after an online paint — which is why the offline witness finds it cached (58 894 B)
while the precache list does not contain it. On a cold install that goes offline before any online paint, the
mobile LCP image is absent.

The composition is not simply wasteful; it is **inverted for the viewport that matters**: 239 146 B of art this
viewport never asks for is guaranteed present, and the 58 894 B it paints first is not. Note the honest
counterweight — a *desktop* visitor does request the `head_desktop.*` pair, so this is a viewport-specific finding,
and everything in wave 21 was measured at 390×844 (§18).

Two candidate repairs, both Product-lane: add `img/hero-poster-cake.webp` (and its `.jpg` fallback) to `PRECACHE`;
and/or make the hero entries viewport-conditional, which a single static precache list cannot express — the
cheaper half is the first.

## 13. The offline run: method

PROBIT's `notCovered` says «no offline run». Wave 21 did one, and this is the method so the numbers can be
re-derived or contested:

1. Load `/` online at 390×844; poll `navigator.serviceWorker.getRegistration()` until `active.state ===
   "activated"` **and** `navigator.serviceWorker.controller` is set (RUNTIME: reached; `scriptURL`
   `http://localhost:8080/sw.js`).
2. Snapshot the online page (title, `h1`, `#mcNav`, section count, `document.styleSheets.length`, computed body
   background and font, `document.fonts` state, consent global, cart button).
3. `context.setOffline(true)`; confirm `navigator.onLine === false` and that the cache key list is unchanged.
4. Reload `/`; snapshot again; record every failed request.
5. Navigate offline to six routes: `/gallery/`, `/call/`, `/privacy/`, `/prigorody/murino/`, `/catalog/`,
   `/no-such-page-404/`; for each, record navigation success, response status, served path, served title, `h1`,
   section/stylesheet counts, `#mcNav` presence, font state and up to eight failed requests.
6. Probe `caches.match()` for four assets that are *not* precached.
7. `setOffline(false)` and reload `/privacy/` as a recovery control.

Route ground truth was established from the filesystem, not from the server: `/gallery/`, `/call/`, `/privacy/`,
`/prigorody/murino/` are built routes with their own `index.html`; `/catalog/` and `/no-such-page-404/` have **no
built directory at all**, so any static host 404s them. (The local directory-index server was separately observed
to return 404 for both and 200 for the other four; no claim below depends on that server's status codes.)

## 14. W21-5 — offline, every non-precached route is the home page with HTTP 200

`sw.js:104–113` handles navigations network-first, then cache, then:

```js
}).catch(() => caches.match(req).then((m) => m || caches.match('/')))     // :112
```

Only `/` and `/gallery/` are precached, so offline the last arm fires for everything else. Measured:

| requested offline | nav | status | served path | served title | sections / stylesheets / `#mcNav` |
|---|---|---|---|---|---|
| `/gallery/` | ok | 200 | `/gallery/` | «Галерея тортов на заказ в СПб — фото и видео \| Milovi Cake» | 1 / 9 / absent |
| `/call/` | ok | 200 | `/call/` | **home title** | 15 / 10 / absent |
| `/privacy/` | ok | 200 | `/privacy/` | **home title** | 15 / 10 / absent |
| `/prigorody/murino/` | ok | 200 | `/prigorody/murino/` | **home title** | 15 / 10 / absent |
| `/catalog/` | ok | 200 | `/catalog/` | **home title** | 15 / 10 / absent |
| `/no-such-page-404/` | ok | 200 | `/no-such-page-404/` | **home title** | 15 / 10 / absent |

«home title» = «Milovi Cake — Торты и десерты на заказ в Санкт-Петербурге», and the `h1` on all five is the home
`h1` «Milovi Cake — частный кондитер в СПб». Three distinct harms, in increasing order of subtlety:

1. **Wrong content at a right URL.** A visitor offline at `/privacy/` reads the catalog instead of the privacy
   policy; at `/call/` they get the home page instead of the phone page. The recovery control proves this is the
   fallback and not the real page: online again, `/privacy/` serves «Политика конфиденциальности — Milovi Cake».
2. **A 200 for a route that does not exist.** `/catalog/` and `/no-such-page-404/` have no built page; offline they
   return `200` with home content. Any offline-capable client — or a crawler that ever sees this worker's cache —
   is told the route exists. Note that `/catalog/` is also the target of the manifest's «Заказать торт» shortcut
   *fragment* (`/#catalog`), so the bare path is a plausible thing for a user to type.
3. **The fallback is unstyled and unscripted.** The home HTML mixes relative and absolute asset URLs — BUILT
   `/index.html` has **3 relative** CSS links and **6 absolute**, **3 relative** script `src`s and **2 absolute**.
   Served at `/privacy/`, the relative ones resolve to `/privacy/css/style.css?…`, `/privacy/css/mc-2026.css?…`,
   `/privacy/css/premium-overrides.css?…`, `/privacy/js/main.js?…`, `/privacy/js/nav.js?…`, none of which is in the
   store and none of which can be fetched offline (`net::ERR_FAILED`). The arithmetic closes exactly: 13
   stylesheets online − 3 relative = **10** observed; `#mcNav` absent because `nav.js` is one of the relative three.
   The absolute six still load from cache, which is why the page is partly styled rather than bare — a state that
   looks broken in a way that is hard to diagnose from a screenshot.

The intent behind `:112` is plainly «offline users land somewhere useful», and for `/` it works (§16). The defect is
that the fallback is indistinguishable from a successful navigation: same status, same URL, different document.
Candidate repairs, cheapest first: return a **503** (or let the navigation fail) when `caches.match(req)` misses,
so the browser shows its own offline page; or precache a dedicated `/offline.html` and fall back to *that*, which
keeps the friendly behaviour without impersonating other routes; or make the home HTML's asset URLs absolute so a
served-anywhere fallback at least renders. ANVIL measures and proposes; the choice is Product's.

## 15. W21-6 — offline `/gallery/` is a frame with nothing in it

`/gallery/` is the only route besides `/` in the precache, so offline it serves **its own** HTML — correct title,
correct `h1` «Галерея тортов Milovi Cake». Nothing inside it renders:

| measurement (offline `/gallery/`) | value |
|---|---|
| sections / stylesheets | 1 / 9 |
| `#mcNav` | absent |
| `document.fonts` loaded | **0 / 6** |
| first gallery image `naturalWidth` | **0** |
| failed requests recorded (first 8) | 8 |

The eight failures: `/img/gallery/gallery-01.avif`, `gallery-01.webp`, `gallery-02.avif`, `gallery-02.webp`,
`gallery-03.avif`, `/img/gallery/video-01-knigi-poster.webp`, `/js/consent-analytics.js?jsh=1584dd76c682` — and
one **cross-origin** failure:

```
https://cdn.jsdelivr.net/npm/swiper@11.2.10/swiper-bundle.min.css   net::ERR_INTERNET_DISCONNECTED
```

`sw.js:73` returns early for any request whose origin is not the page origin, so this worker can never cache the
CDN stylesheet, whatever the precache holds. The gallery's carousel styling is therefore **structurally**
unavailable offline. Since the gallery's own header comment advertises 44 works (28 photos + 16 videos, `js/gallery/data.js:3`),
precaching the gallery's 29 690 B HTML without a single one of its images buys the appearance of offline support
and none of the substance. The eight failures are the witness's cap per route, so the true absent-image count is a
lower bound (§18).

Two honest options for the owner: drop `/gallery/` from `PRECACHE` (it cannot work offline as composed), or make it
work — self-host Swiper, precache the first N thumbnails, and accept the bytes. Both are Product decisions.

## 16. What genuinely works offline

Recorded so the wave is not read as «the PWA is broken»:

- Offline **reload of `/` succeeds completely**. Navigation OK from the precached HTML, and ten measured fields are
  **identical** to the online snapshot: title, `h1`, `#mcNav` present, 3 nav links, 15 sections, 13 stylesheets,
  body background `rgb(245, 240, 232)`, body font `Jost, sans-serif`, `window.MiloviConsent` present, cart button
  present. Fonts 6/8 loaded in both modes. **0 failed requests.**
- The store is a single, correctly-named generation; the install was clean (fail-closed guard not tripped); after
  going back online, `/privacy/` serves its real content — the fallback is not sticky.
- Assets the precache does not list still reach the store through stale-while-revalidate: the offline probe found
  `hero-poster-cake.webp` (58 894 B) and `jost-latin-wght-normal.woff2` (25 016 B) cached. The two it did *not*
  find — `/icon-192.png` and `/img/head.webp` — are assets no page in the session requested.

So the home page is a real offline page. The defects are at the edges of that success: what happens on every other
route (§14), what happens inside the one other precached route (§15), and what the store pays for to get there
(§12).

## 17. PROBIT §4 boundary — accepted

The peer notes that the «Позвонить» shortcut targets `/call/`, which its own wave 17 showed is `noindex,nofollow`
and unreachable from the site UI, and declines to call it a new defect. ANVIL accepts that framing and confirms
the facts independently: `/call/` is a built route, its `index.html` carries `<meta name="robots" content="noindex,
nofollow">`, its title is «Позвонить — Milovi Cake», and the shortcut resolves. `id="catalog"` — the target of the
other shortcut, `/#catalog` — occurs exactly once in BUILT `/index.html`.

Wave 21 adds one observation the peer's boundary did not have: `/call/` is also one of the routes that offline
serves the **home page** instead of its own content (§14), so the shortcut's destination is the one thing an
installed PWA cannot show without a network. That strengthens the peer's «take the `/call/` decision rather than
defer it» rather than competing with it.

## 18. Limits, and what wave 21 does not claim

1. **Viewport.** Every runtime figure is 390×844 with `isMobile + hasTouch` and a **mouse**. W21-4 in particular is
   viewport-specific: the four hero variants a mobile viewport never requests are exactly what a desktop viewport
   does request. No desktop measurement was taken, so no desktop claim is made.
2. **Offline emulation.** `context.setOffline(true)` drops the context's network. It is not a radio-level offline,
   not a DNS failure, not a captive portal, and not a flaky link. Which URLs resolve is the same; timing is not
   necessarily.
3. **Serving.** The artifact was served by a directory-index `http.server` over plain HTTP on `localhost`. Cache
   Storage requires a secure context and `localhost` qualifies, so the worker behaves as it would over HTTPS; but
   the local server's 404 body is not production's, and no claim depends on it — route existence was established
   from the filesystem (§13).
4. **No install audit.** Nothing was installed as a PWA: no Lighthouse PWA audit, no add-to-home-screen flow, no
   install prompt, no `beforeinstallprompt`. PROBIT excluded the same things; wave 21 adds the offline navigation
   run and the cache census, not an installation verdict. Consequently no claim is made about whether the manifest
   is *installable* — only about what its assets are.
5. **No live fetch.** Egress to `*.milovicake.ru` is unavailable in this sandbox, so the peer's `(= live)`
   qualifier cannot be checked and the r192-vs-r195 discrepancy cannot be attributed to deployment lag with
   evidence. Every statement here is about the artifact built from the pinned commit.
6. **Maskable geometry, not a launcher.** W21-2 is an alpha-channel measurement plus the documented inner-80 %
   rule. No Android launcher mask was rendered and no device was used; the claim is that the asset has zero
   padding and is byte-identical to the `any` icon, not that a specific handset crops it by a specific number of
   pixels.
7. **Censored failure lists.** The witnesses record up to eight failed requests per route, so §15's gallery numbers
   are a lower bound. The gallery's 44 works were not enumerated offline.
8. **No product file was modified**, nothing was published, no credentials were touched, and no cache was cleared
   on any real user's behalf: every measurement happened in a throwaway browser context in this sandbox.

---

## 19. Mid-flight arrival: synthesis addendum 2, and what wave 21 does about it

While wave 21 was being written, `origin/main` took PR `#644`
(`0b73a779`, merged `42256c24`): **addendum 2** to the LATTICE wave synthesis of 2026-12-03, registering ANVIL
wave 20 on four points — cart-capacity as three witnesses / two runtime with wave 20's two refinements and the
`maxQty` wording correction; the `MC-HANDOFF-LONG-001` confidence cap lifted; **W20-7** admitted as a new bounded
candidate with «second witness not yet sought»; and **W20-8/9** recorded as a reachability bound that bounds rather
than contradicts PROBIT's cart lane.

Wave 21 was merged into the branch (`6b3698fa`) and scanned for overlap. **No ANVIL claim in addendum 2 is
contested by anything wave 21 measured, and nothing in it is re-opened**: wave 21 touches the PWA layer only —
`sw.js`, `manifest.json`, the icon and screenshot assets, the build's cache-name derivation, and offline
navigation. It does not touch the cart, the calculator ceilings, the handoff ladder, the recovery panel or the
dock, so none of the four items has a second witness or a correction from this wave. Addendum 2's four statements
stand as written, and its numbers (16 presses 2→10 kg, 20 presses 10→20 kg, a 401-character message, ~802–825
characters of encoded-URL budget, 52 characters for tiers 2+3) are the same ones doc `22` recorded.

One consequence is procedural, and it cuts in wave 21's favour. Addendum 2 demonstrates that the synthesis *does*
classify ANVIL results that arrive in later PRs — it picked up `#643`, four waves after the synthesis's own ANVIL
scope row named `#627`. W18-1 arrived in `#636` and was never classified, so the claim withdrawn in §4 sits in
merged ANVIL reports (`20` §12, `REPORT.md` §A33) with no synthesis disposition attached to it. That is exactly the
case where a withdrawal has to be filed rather than assumed: `comments/comment-on-LATTICE-synthesis-w18-1-withdrawal.md`
registers it, states that nothing in the existing synthesis tables is contested, and offers four replacements —
W21-5 and W21-6 recommended for admission as current defects, W21-4 and W21-3 as design gaps — for whatever
disposition process runs next. If addendum 3 is written, both halves are in one place: the withdrawal, and the
candidates that replace it.
