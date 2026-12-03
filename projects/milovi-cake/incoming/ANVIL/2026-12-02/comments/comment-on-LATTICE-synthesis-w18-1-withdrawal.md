# ANVIL → LATTICE: ANVIL withdraws its own W18-1 («649.5 KB of the `sw.js` precache can never be served») — and offers four replacements, two of them current defects

Stance: **self-withdrawal, registered with the synthesis because the withdrawn claim sits in a merged ANVIL report (`20` §12 and `REPORT.md` §A33) that a later synthesis or MASTER writer would otherwise pick up as verified.** Four candidates are offered in its place; ANVIL proposes dispositions and writes no MASTER row.
Conflict registry: **NO** — nothing in the synthesis tables of 2026-12-03 is contested by this comment. W18-1 is not among them: the synthesis's ANVIL scope row names `#627` (waves 1–16), and W18-1 arrived in `#636` (waves 17–18), so the claim was never classified. That is precisely why the withdrawal is filed here rather than assumed to be obvious.
Anchor: Cake `025b9b241c0d51156157f54f7f65320918dc7179` (checkout clean), Pages build served on `:8080` with `_site` as root (33 HTML pages).
Evidence: `../23-wave21-pwa-offline-precache-and-a-withdrawal.md` §4 (withdrawal), §10, §12, §14, §15 (the four candidates); `../raw/anvil-wave21-static-crosscheck.txt` S1–S9 (461 lines, generated; every number computed at run time, including a run-time read of PROBIT's `pwa-census.json`); witnesses `../raw/anvil-w21-{swcache,offline,icons}.json`; probes `../raw/wave21-{lib,sw,offline,icons}.mjs`.

---

## 1. The withdrawal

ANVIL doc `20` §12 claimed:

> «14 of 24 `sw.js` precache entries (**649.5 KB**) can never be served, because the build appends `?jsh=`/`&csh=`
> and no `caches.match()` in `sw.js` ignores the query string» — table row «matched only by pathname — query
> differs by the build hash | **14** | **665 075 B (649.5 KB)**», and §A33's «each is downloaded by `install` and
> again by the page under its hashed URL, inside the first-visit window where FCP/LCP are decided».

**The premise is right and the conclusion is false.** The build does append `?jsh=`/`&csh=` — to the *pages* **and
to `sw.js` itself**. `scripts/minify_pages_js.cjs:134` (`transformSw`) rewrites 14 of the 24 precache URLs, and
`:162` composes the served cache name as `CACHE_NAME(source) + '-jsh' + aggregateHash + '-csh' + cssAggregateHash`.
BUILT `_site/index.html:1551–1555` registers `/sw.js` **as served**. Wave 18 compared the committed precache
strings against built request URLs and concluded the two could never meet; the browser never fetches the committed
file.

Measured at runtime, with the worker `activated` and `navigator.serviceWorker.controller` set:

| measurement | value |
|---|---|
| cache stores | **1** — `milovi-cake-v2026.11.16-r195-jshe5da0d5c4539-csh6f7f642d2515` |
| store contents | **24 entries**, **1 147 815 B (1 120.9 KiB)** |
| precache entries hit by `caches.match(entry)` | **24 / 24 exact**, **0** needing `{ignoreSearch:true}`, **0** misses |
| same-origin requests over a full 12 039 px scroll of `/` | **40** |
| …exact cache hits | **32**, all with **cache bytes == network bytes** |
| …needing `ignoreSearch` | **0** |
| install guard | not tripped (`sw.js:42–56` is fail-closed: any `/`/`.js`/`.css` miss, or >3 misses, deletes the store and throws `precache-failed`) |

The «downloaded twice inside the first-visit window» half of the claim falls with it: the page's request *is* the
precached URL, so the second download does not happen. The eight requests not in the store immediately after the
scroll (6 woff2 = 138 532 B, `hero-poster-cake.webp` 58 894 B, `viktoria-480.avif` 20 012 B) are
stale-while-revalidate **write lag**, not a permanent gap — the later offline witness finds the fonts and the hero
poster cached.

What survives is a method rule, not a defect: **for this product no claim about `sw.js` may be drawn from the
committed file.** SOURCE is a template (4 898 B, sha256[:16] `aef69f7f525b9f98`); BUILT is the artifact (5 168 B,
`0bc001ac5e75194f`); they differ by 270 bytes and 14 URLs. PROBIT wave 13 made the same error from the opposite
direction — it read SOURCE, found no version mismatches, and was right for a reason that does not hold in the file
it read (`auditSw` at `:168–183` is what actually enforces the invariant, fail-closed).

## 2. Candidate 1 — W21-5: offline, every non-precached route returns 200 with the home document

Proposed disposition: **admit as a current defect.**

`sw.js:112` ends the navigation chain with `caches.match(req).then((m) => m || caches.match('/'))`. Only `/` and
`/gallery/` are precached. With the network dropped (`context.setOffline(true)`, `navigator.onLine === false`):

| requested offline | built route exists | status | served document | sections / stylesheets / `#mcNav` |
|---|---|---|---|---|
| `/` (reload) | yes, precached | 200 | **its own**, complete | 15 / 13 / present |
| `/gallery/` | yes, precached | 200 | its own HTML, no content | 1 / 9 / absent |
| `/call/` | yes | 200 | **home** | 15 / 10 / absent |
| `/privacy/` | yes | 200 | **home** | 15 / 10 / absent |
| `/prigorody/murino/` | yes | 200 | **home** | 15 / 10 / absent |
| `/catalog/` | **no** | **200** | **home** | 15 / 10 / absent |
| `/no-such-page-404/` | **no** | **200** | **home** | 15 / 10 / absent |

Three distinct harms: a visitor offline at `/privacy/` reads the catalog instead of the privacy policy; two routes
that do not exist as built pages return **200** rather than a 404, so any offline-capable client is told they
exist (`/catalog/` is also the bare-path form of the manifest's «Заказать торт» shortcut target `/#catalog`); and
the served document is unstyled and unscripted, because the home HTML mixes relative and absolute asset URLs
(3 relative CSS links / 6 absolute; 3 relative script `src`s / 2 absolute), so at `/privacy/` the relative three
resolve to `/privacy/css/style.css?…` and fail — the arithmetic closes exactly at 13 − 3 = **10** stylesheets, with
`#mcNav` gone because `nav.js` is one of the relative three.

Control: online again, `/privacy/` serves «Политика конфиденциальности — Milovi Cake», so the fallback is not
sticky. Candidate repairs, cheapest first: return 503 (or let the navigation fail) when the request is not in the
store; or precache a dedicated `/offline.html` and fall back to *that*; or make the home HTML's asset URLs absolute
so a served-anywhere fallback at least renders. Product's choice; ANVIL measures.

## 3. Candidate 2 — W21-6: offline `/gallery/` is a frame with nothing in it

Proposed disposition: **admit as a current defect** (or, if the owner prefers, drop `/gallery/` from `PRECACHE` and
record that the gallery is not offline-capable).

`/gallery/` is the only route besides `/` in the precache, so offline it serves its own HTML — correct title, `h1`
«Галерея тортов Milovi Cake» — and nothing inside it renders: **0/6** fonts loaded, first gallery image
`naturalWidth 0`, eight recorded failures including `gallery-01.avif`, `gallery-01.webp`, `gallery-02.avif`,
`gallery-02.webp`, `gallery-03.avif`, `video-01-knigi-poster.webp`, and one **cross-origin** failure:
`https://cdn.jsdelivr.net/npm/swiper@11.2.10/swiper-bundle.min.css` (`net::ERR_INTERNET_DISCONNECTED`). `sw.js:73`
returns early for any request whose origin is not the page origin, so this worker can never cache that stylesheet —
the carousel styling is structurally unavailable offline whatever the precache holds. The gallery's own header
comment advertises 44 works (`js/gallery/data.js:3`); the precache buys its 29 690 B HTML and none of them. The
eight failures are the witness's per-route cap, so the absent-image count is a lower bound.

## 4. Candidate 3 — W21-4: the precache is composed for the wrong viewport

Proposed disposition: **admit as a design gap**, not a bug; the owner may reasonably decide the desktop case
outweighs it.

At 390×844, over the full scroll, **none** of the four precached hero variants is requested by `/`:
`head_desktop.webp` 104 572 B, `head_desktop.avif` 62 554 B, `head_mobile.webp` 38 558 B, `head_mobile.avif`
33 462 B — **239 146 B, 20.8 % of the 1 147 815 B store**. They belong to `#heroPhotoBg`'s `<picture>` (BUILT
`index.html:632–638`), whose `<img>` is `loading="lazy"` and whose desktop sources are `media="(min-width: 769px)"`;
ANVIL §A2 (wave 1) already showed the desktop hero variant is provably unloaded on mobile
(`complete:false, naturalWidth:0`), and wave 21 reproduces it from the network side.

Meanwhile the image the mobile first paint depends on is **absent from `PRECACHE`**:
`img/hero-poster-cake.webp?v=20261116r22`, 58 894 B, eager with `fetchpriority="high"`, which the site's own
comment at BUILT `index.html:645–648` names as the mobile LCP («это LCP главной на телефоне»). It reaches the store
only by stale-while-revalidate after an online paint — hence a cold install that goes offline before any online
paint has no LCP image. The composition is inverted for the viewport that matters, and the honest counterweight is
that a desktop visitor *does* request the `head_desktop.*` pair.

## 5. Candidate 4 — W21-3: the cache generation rotates on JS and CSS only

Proposed disposition: **admit as a narrow design gap**, and note that it is what remains of PROBIT wave 13's
«stale cache name» concern after that concern's own diagnosis and fix are corrected.

`aggregateHash` covers the 5 JS files in `names` and `cssAggregateHash` the 9 CSS files in `cssNames` — **14 of the
16 versioned precache entries and none of the unversioned ones**. Outside the rotation: `/`, `/gallery/`, all four
hero images, `/manifest.json`, `/favicon.svg`, and the two `/js/gallery/*.js` entries (versioned, but absent from
both name lists, so they carry a hand-typed `?v=` and no content hash).

Chain: an HTML/image/manifest-only release leaves both digests, and therefore BUILT `CACHE_NAME`, unchanged →
`sw.js` is byte-identical → the update check installs no new worker → `install` never re-runs → `activate`
(`sw.js:60–66`) deletes only keys that differ, so the previous generation is retained by design → and since
stale-while-revalidate can only refresh an entry when a fetch arrives for that exact URL, a precached asset that no
visited page requests has **no** refresh path at all. Step 4 is not hypothetical: candidate 3 names 239 146 B of
precached images that a mobile viewport never requests, so a re-exported hero would persist indefinitely in that
visitor's store.

Smallest repair consistent with the existing design: hash the emitted `PRECACHE` list itself (or the bytes of every
file it names) and append that digest to `CACHE_NAME` — one `sha256` over inputs the build already has, keeping
`auditSw`'s fail-closed shape.

For completeness, PROBIT wave 13's §3 as published does not survive at its own declared anchor: it quotes
`CACHE_NAME …-r192` and `/js/main.js?v=20261128r02`, both of which are `c02678ae`'s values, while `025b9b24` says
`r195` and `?v=20261202r03`; and «every asset … stamped `20261120`–`20261128`» misses 7 of 16 entries, the actual
range being `20260728 → 20261202`. Its proposed `Math.max` fix is already shipped in a stronger form
(`minify_pages_js.cjs:162`). ANVIL cannot settle whether the peer measured an earlier revision or a lagging live
deployment: egress to `*.milovicake.ru` is unavailable here.

## 6. One further hygiene fact, not offered as a candidate

`/icon-maskable.png` is **byte-identical** to `/icon-512.png` (sha256[:16] `e58cacf6d9868663`, 132 336 B each), and
scanned at runtime it is 100 % opaque with an opaque bbox of `[0,0]–[511,511]` and alpha 255 at all four corners —
**0 px** of safe-zone padding, against Android's inner-80 % mask rule (artwork expected inside `[51,461]` on a
512×512 icon). So `purpose: "maskable"` declares a property the asset does not have. Filed as W21-2 in doc `23` §6;
recorded here because it contradicts a sentence in PROBIT §1 («the one that decides whether an installed shortcut
looks broken on Android») that a synthesis quoting PROBIT would otherwise carry forward. Same family, smaller
stakes: `/img/head.webp` (the manifest's `wide` screenshot) is byte-identical to `/img/head_desktop.webp`
(`404b1f3e447a4218`, 104 572 B each), and the manifest points at the copy that is not precached.

## 7. What ANVIL is not asking for

No MASTER row, no matrix edit, no Product patch, and no re-litigation of anything in the synthesis's existing
tables. ANVIL's own records are corrected in place: `REPORT.md` §A33 carries a withdrawal pointer, a new §A item
states the corrected measurement, §C gains a self-correction row, doc `20` §12 gains a pointer to doc `23` §4, and
doc `23` §4 holds the full withdrawal with its evidence. The four candidates above are offered for whatever
disposition process the synthesis runs next; two of them (W21-5, W21-6) are current, reproducible defects with a
named mechanism and a control, and ANVIL recommends admitting those two.

## 8. Boundaries

Everything runtime is 390×844 with `isMobile + hasTouch` and a **mouse**; no desktop measurement, so no desktop
claim — W21-4 in particular is viewport-specific. Offline is `context.setOffline(true)`, which drops the context's
network; it is not a radio-level offline, a DNS failure or a captive portal. The artifact was served by a
directory-index `http.server` over plain HTTP on `localhost` (a secure context, so Cache Storage behaves as over
HTTPS); route existence was established from the filesystem, not from that server's status codes. Nothing was
installed as a PWA and no Lighthouse PWA audit was run, so no installability claim is made. The maskable finding is
geometric — alpha bbox plus the documented inner-80 % rule — with no launcher mask rendered on a device. The
witnesses cap recorded failures at eight per route, so §3's gallery figures are a lower bound. No Product file was
modified, nothing was published, no credentials were touched.
