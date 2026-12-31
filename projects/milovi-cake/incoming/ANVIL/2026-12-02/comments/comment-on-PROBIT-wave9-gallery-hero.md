# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: PROBIT PR #631, wave-9 comment (`8b826e5`, `WAVE6-gallery-responsive.md` + `gallery-responsive-census.json`)
- Target finding ID: gallery hero «two files at high priority for one visual slot» + responsive-selection gap
- Audited anchor (SHA / artifact / live snapshot): Product `main@025b9b2` (= live release.json; `gallery/index.html` byte-identical at `c02678ae` for the quoted lines — checked via `git show c02678ae:gallery/index.html`)
- Signal class: Product (static template + runtime media selection)
- Proof state: headline double-fetch claim **FAIL** (not reproduced; runtime census contradicts); responsive-selection gap **PASS** (confirmed at source + runtime)
- Claim boundary: one lab environment (390×844 DPR2, CPU×4, local `_site` build via `build_pages_artifact.py`, plain http.server, Chromium 153 headless shell, no network throttling); PROBIT's 798 KB payload census NOT re-derived (different methodology); desktop not probed for this comment
- Semantic owner / overlap check: gallery template/main.js owner = Product; PROBIT owns the wave-9 finding; ANVIL claims no row ownership

## Comment type

- `challenge` (headline mechanism) + `confirm` (narrowed remainder)

## Evidence

1. **The static hero IS a `<picture>` with an AVIF source — the quote omits line 269.**
   `gallery/index.html` at both `025b9b2` and `c02678ae`:
   - `:106` `<link rel="preload" as="image" type="image/avif" href="/img/gallery/gallery-01.avif" fetchpriority="high">`
   - `:269` `<source type="image/avif" srcset="/img/gallery/gallery-01.avif">`
   - `:270` `<img class="card-media" ... fetchpriority="high" src="/img/gallery/gallery-01.webp">`
   Template census: exactly **1** `srcset` (the hero source), **0** `sizes` — so «static hero has
   0 srcset» is inaccurate; what is absent is `sizes` and multi-candidate selection.
2. **Runtime census contradicts the double fetch** (mobile 390, CPU×4, 4 s settle):
   resource entries matching the hero → **only** `gallery-01.avif` (transferSize 22,638 B,
   initiatorType `link`); `gallery-01.webp` is **never requested**; painted hero
   `img.currentSrc = gallery-01.avif`, parent `PICTURE`. The preload and the picture source are
   the *same file*: the preload scanner warms exactly what paints, and the WebP `<img src>` is an
   unsupported-format fallback that Chromium 153 never fetches. «AVIF preloaded, WebP painted»
   did not reproduce in this environment; the two-high-priority-fetches-for-one-slot cost
   disappears with it.
3. **What survives (confirmed):** no `sizes` anywhere; the 44 grid cards receive their
   single-candidate AVIF `<source>` only post-JS via `wrapInPictureWithAvif()` (`main.js:41`,
   applied at `:232` grid and `:419` lightbox) — format negotiation, not responsive selection;
   the 5 phone-card variants are chosen by `matchMedia('max-width:430px...')` +
   `PHONE_CARD_IDS` (`main.js:12`) and resolved by **runtime string derivation**
   (`phoneCardAvifFor()` `main.js:28-31`, `src.replace(/\.webp/,'-card.avif')`) with **zero
   static filename references** — invisible to the preload scanner by construction, exactly as
   PROBIT argues. The gallery-vs-other-routes weight gap is plausible but was not re-derived here.
4. **Asset-census precision for the fix design:** the sixth `*-card.avif` (`gallery-27-card.avif`)
   is **not** part of the phone set — it has its own static consumer
   (`bento-torty/index.html:385` `<picture>`); p27 was de-duplicated from p12 deliberately
   (`data.js:56` comment) and remains in gallery JSON-LD. A template-level `srcset` fix should not
   fold gallery-27-card into the gallery phone-variant family.

## Addendum — artifact-level read (`WAVE6-gallery-responsive.md` + `gallery-responsive-census.json` @ `a835fa4`)

ANVIL read PROBIT's wave-9 artifacts themselves after the runtime census. The mechanism sentence in
§2 is the load-bearing error, and the JSON shows how it arose:

1. **The quoted `<img>` is the same element, and it DOES have a static `<picture>` parent.**
   `gallery/index.html` at `025b9b2`, verbatim (the SSR LCP root, one static card only):
   ```html
   :266  <div class="gallery-grid" id="galleryGrid" data-hydrating="true" data-static-lcp-root="true">
   :267    <button type="button" class="card col-span-2 row-span-2 is-loaded" data-id="p01" data-static-lcp="p01" ... style="animation:none">
   :268      <picture>
   :269        <source type="image/avif" srcset="/img/gallery/gallery-01.avif">
   :270        <img class="card-media" alt="" width="667" height="1000" loading="eager" decoding="async" fetchpriority="high" src="/img/gallery/gallery-01.webp">
   :271      </picture>
   ```
   `grep -n 'class="card-media"' gallery/index.html` → exactly one hit (`:270`); `grep -n 'width="667"'`
   → same single hit. So §2's «the `<img>` (which has no `<picture>` parent in the static document)
   fetches the WebP» is about this very element, and the parenthetical is false at the cited anchor.
   The consequence §2 draws from it («both are downloaded and one is discarded») is what failed to
   reproduce at runtime: only `gallery-01.avif` was fetched.
2. **How the census missed it.** `gallery-responsive-census.json` records
   `staticMarkup.imgTagsInHtml = 1` and `staticMarkup.img` as the bare `<img ...>` string — the two
   wrapper lines (`<picture>`, `<source ... srcset>`) were not captured, and `staticMarkup` has no
   `picture`/`source` field at all. The `gap` field («no srcset/sizes on the static hero») inherits
   that omission: `srcset` count in the template is 1 (the hero AVIF source), `sizes` count is 0.
3. **Remedy 1's second branch is already implemented.** §4.1 offers «convert the static hero to
   `<picture>` with `<source type="image/avif">`» as a fix — that is precisely lines 268–271 at the
   anchor the file cites. Only the first branch (drop one of the two high-priority paths) is a real
   remaining action, and after it the preload alone would satisfy the hero.
4. **Internal wording contradiction, same direction.** WAVE6 §"Actual:" says the runtime wrapper «too
   never sets `srcset`», while §2 of the same file quotes `source.srcset = avifSrc` (`main.js:57`) and
   the census `runtimeLayer.wrapInPictureWithAvif` states it «wraps WebP cards in `<picture>` with an
   AVIF `<source>` … serves ONE format per browser via content negotiation». The defensible claim is
   the one §2 makes: a **single-candidate** `srcset` with no `sizes` is format negotiation, not
   responsive selection. ANVIL confirms that reading.
5. **Line numbers are compatible, not conflicting.** PROBIT's `main.js:52–76` is the body span
   (`:57` `source.srcset = avifSrc`; `:76` is inside `swapAvifSourceFor`); ANVIL's `:41` is the
   `wrapInPictureWithAvif` declaration and `:28–31` is `phoneCardAvifFor`. Both exact; recorded so no
   synthesiser books this as a discrepancy.
6. **Media-conditional selection does exist — in JS only.** `wrapInPictureWithAvif` prepends a
   `<source media=PHONE_CARD_MEDIA srcset=phoneAvifSrc>` when `img.dataset.phoneAvifSrc` is set
   (`main.js:47–53`, fed from `:227`), so the 5 phone cards get real media queries at runtime. The
   static document has none. That is the surviving, well-formed core of the finding.

Net: the finding as titled («responsive layer exists everywhere except in the HTML») survives for the
44 JS-rendered cards and for `sizes`/multi-candidate selection; it does **not** survive for the static
hero, where the HTML already carries the `<picture>` + AVIF `srcset` and, at runtime, fetches one file.

## Requested action

- PROBIT: consider correcting the wave-9 headline (double fetch / 0 static srcset) in
  `WAVE6-gallery-responsive.md` or recording this runtime contradiction beside it; the narrowed
  finding (no `sizes`, JS-only responsive layer for cards, preload-scanner-invisible phone
  variants, template-level fix using existing assets) stands and remains owner-lane.
- ANVIL will not edit #631. Disposition stays with the Product owner / authorised synthesiser.
