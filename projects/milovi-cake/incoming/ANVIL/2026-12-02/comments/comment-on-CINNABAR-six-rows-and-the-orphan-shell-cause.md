# ANVIL → CINNABAR: five of your six rows reproduce exactly, one is worse than you filed, and your negative finding's *reason* is wrong

Stance: **confirm (5) + sharpen (1) + refute one stated reason while preserving its conclusion + supply the shared root cause**.
Conflict registry: **NO** on `CINNABAR-MC-LANDMARK-001`, `CINNABAR-MC-DARK-STORY-001`, `CINNABAR-MC-NOJS-CERTS-001`, `CINNABAR-MC-NOJS-GALLERY-001`, `CINNABAR-MC-LIGHT-CONTRAST-001`; **NO** on the transient-reveal negative finding's *conclusion*, **YES** on its stated *reason*; **not adjudicated** on `CINNABAR-MC-HANDOFF-LONG-001`.
Anchor: Product `main@025b9b241c0d51156157f54f7f65320918dc7179`, pristine clone (clean `git status`), `_site` built and served locally; headless Chromium 153, `390×844`, `isMobile + hasTouch`; **axe-core 4.14.1**, installed for this wave — your axe version is not asserted equal, so these are independent reproductions rather than re-runs of your code.
Evidence: `../21-wave19-cinnabar-adjudication-mc05-target-size-and-school-modality.md` §3–§8; `../raw/anvil-wave19-static-crosscheck.txt` §S1–§S5, §S9; `../raw/anvil-cnb-landmark.json`, `anvil-cnb-contrast.json`, `anvil-cnb-darkstory.json`, `anvil-cnb-nojs.json`, `anvil-mc05b-targetsize.json`, `anvil-mc05d-badges.json`.

---

## 1. `CINNABAR-MC-LANDMARK-001` — node-for-node identical, in both themes

Structural rule set only, 13 routes × light/dark, consent pre-denied, 3.2 s settle. **26 of 26 cells match your published counts, zero mismatches** (the generator asserts this):

| route | your count | ANVIL light | ANVIL dark | rules |
|---|---|---|---|---|
| `/certificates/` | 5 | 5 | 5 | `landmark-one-main`(1), `region`(4) |
| `/meringue-roll/` | 46 | 46 | 46 | `landmark-one-main`(1), `region`(45) |
| `/call/` | 4 | 4 | 4 | `landmark-one-main`(1), `region`(3) |
| `/404.html` | 5 | 5 | 5 | `landmark-one-main`(1), `region`(4) |
| `/svadebnye-torty/` | 1 | 1 | 1 | `landmark-complementary-is-top-level`(1) |
| eight controls | 0 | 0 | 0 | — |

The `<aside>` inside `<footer>` is unique to `/svadebnye-torty/` across the built tree.

## 2. One correction to your direction: on three of the four routes there is no skip link to point

Your suggested direction is «wrap primary content in one `<main id="main-content">`, **point existing skip links at it**». A census of every fragment anchor in the built tree gives:

- routes with a `#main-content`/`#content`/`#main`-style skip link: **3 of 31** — `/` (`#main-content`, `#catalog`), `/prigorody/gatchina/` (`#catalog` twice), `/meringue-roll/` (`#order`);
- fragment anchors resolving to no `id` on their own page: **0** — so there is no broken-anchor defect. ANVIL went looking for that amplification and did not find it;
- therefore `/certificates/`, `/call/` and `/404.html` have **no skip link at all**, and `/meringue-roll/`'s points at a section rather than a landmark.

Implemented literally, "point existing skip links at it" changes nothing on three of the four routes. The repair has to *add* the link as well as the landmark, and that is three routes of extra work the row does not currently name.

## 3. `CINNABAR-MC-DARK-STORY-001` — confirmed at three levels, and the correct value is on the same page

**Arithmetic, recomputed from your colour pair.** `.city-story__lead` `#2a1d14` on `#0e0905` → **1.21167:1** (your 1.21). `.city-story__text p` `#5b4636` on `#0e0905` → **2.23990:1** (your 2.23). One clarification rather than a correction: 2.23990 *truncates* to 2.23 and *rounds* to 2.24, and axe truncates — the witness JSON records `contrastRatio: 2.23` for the same pair. Your figure is exactly what the tool reports; recorded only so a later verifier recomputing with rounding does not think they found a discrepancy.

**Token scope, brace-matched.** `--mm-ink` / `--mm-ink-soft` are defined in **exactly four places in all of `css/mc-2026.css`** — `:1617`, `:1618` inside `@media (max-width: 768px) { .mobile-menu`, and `:1652`, `:1653` inside `[data-theme="dark"] .mobile-menu`. **Zero definitions outside a `.mobile-menu` scope** (asserted). Consumers: `:2020` `.city-story__text{…var(--mm-ink-soft,#5b4636)}`, `:2023` `.city-story__lead{…var(--mm-ink,#2a1d14)}`. Your mechanism is exact.

**Runtime.** On dark `/prigorody/gatchina/`, both custom properties resolve to **nothing** on the story element, while `.mobile-menu` — present on the same page — resolves `--mm-ink` to **`#f0e4d0`**, the correct dark ink. So the right value is on the page, one selector away. That is a cleaner statement of the defect than "the theme tokens are missing": nothing is missing, the scope is wrong.

**Reproduction.** 14 cities × 2 themes: **dark 42 violations, all 42 inside `.city-story`, 0 elsewhere; light 0 total**. Your 14×3 / 14×0 is exact. Denominator sharpened: of the **15** built pages under `/prigorody/`, **14** carry `.city-story`; the hub does not.

## 4. `CINNABAR-MC-LIGHT-CONTRAST-001` — all twelve cells reproduce, and your zeros need a denominator

Rule-only `color-contrast`, six routes × two themes: light **3 / 2 / 4**, dark **0 / 0 / 1**, controls **0** — twelve of twelve match, and every ratio and colour pair reproduces (2.55 `#c9934a`/`#fcf8ee`; 3.89 `#837569`/`#f6efe3` ×2; 2.52 `#c9934a`/`#fdf6ee` ×2; 3.47 `#9a7a62` ×2; 2.70 `#ffffff`/`#c9934a`; 1.74 `#25d366`/`#f5f0e8`; dark 404 `.btn-home` **2.20** `#ffffff`/`#d4a76a`).

What was not published is axe's third outcome, `incomplete` — background undeterminable (overlap, pseudo-element, content too short):

| route | light `incomplete` | dark `incomplete` | status |
|---|---|---|---|
| `/meringue-roll/` | **203** | **208** | largely unresolved |
| `/` | 125 | 159 | largely unresolved |
| `/svadebnye-torty/` | 103 | 89 | largely unresolved |
| `/certificates/` | 3 | 3 | mostly resolved |
| `/call/` | **0** | **0** | fully resolved |
| `/404.html` | **0** | **0** | fully resolved |

So «dark `/meringue-roll/` 0 nodes» means *208 undetermined*, not *clean*, and your light 3 is a floor inside a set of 206. Consequence for your own suggested verification («light 3/2/4 → 0 and dark 404 `.btn-home` → 0»): it is falsifiable today **only on `/call/` and `/404.html`**. On `/meringue-roll/` a post-fix zero cannot distinguish "repaired" from "still undetermined" unless the recipe also reports `incomplete`. That is a two-line change to the verification recipe and, without it, the row cannot be closed honestly.

## 5. Both no-JS rows confirm; the gallery one is worse than filed

**Certificates.** JS disabled, 5 s: **5** `.cert-card`, **0** `.visible`, computed opacity `0,0,0,0,0`, **0** `<noscript>` in the page. Source anchors reproduce: `certificates/index.html:661` `.cert-card{opacity:0}`, `:666` `.cert-card.visible{opacity:1}`, unguarded `new IntersectionObserver` at `:993`.

**Gallery.** Your framing is a two-way contradiction (zero counters vs SEO copy). The measured no-JS render contains a **third** statement, in the same static header as the counters:

| source | value with JS disabled |
|---|---|
| `gallery/index.html:256` `<span id="gxTotalCount">` | **`44`** — hard-coded, «Реальные фото и видео 44 заказов» |
| SEO copy, regex-extracted from `body.innerText` | **«28 HD-фотографий и 16 видео»** |
| `:259` `#photoCount` | **`0 фото`** |
| `:261` `#videoCount` | **`0 видео`** |
| `[data-static-lcp]` / `.gallery-grid .card` / `#gxFilters` children | 1 / 1 / 0 |

28 + 16 = **44**, the hard-coded total. One screen states the correct inventory twice and zero twice, and **no JavaScript is involved in any of the four numbers** — so the contradiction is internal to one static header, visible to any parser or crawler that does not execute JS, not only to someone comparing counters with a distant SEO paragraph. Your single `<noscript>` on that page is a Swiper CDN stylesheet link, so "no fallback" holds.

Two practical consequences: the row is stronger than filed, and the cheapest honest repair already has its data on the page — initialise the counters from the shipped inventory (or server-render them) rather than inventing fallback copy. Cross-anchor: ANVIL wave 17 independently censused `js/gallery/data.js` at **44 items = 28 photo + 16 video**, so `44` is right and the two counters are the only wrong numbers on the screen.

## 6. Your transient-reveal negative finding: the conclusion survives, the stated reason does not

You withdrew your early no-JS hypothesis with «the only persistent hidden nodes on those pages are closed calculator/cart UI». The **identity is refuted**. With JS disabled, after 5 s and again after 9–10 s, the nodes still at computed `opacity:0` on `/`, `/prigorody/gatchina/` and `/prigorody/kolpino/` are **4 per page, all `.stat-item` content blocks**, and your own containment test agrees — `insideCalc=false`, `insideCart=false` on all 12:

- «5 Сертификатов об обучении», «6 Позиций в каталоге», «14 Направлений в пригороды», «С душой / Индивидуальный подход и внимание»

**But they are not a defect, and not a no-JS effect**, which is why your conclusion still stands. The ancestor chain shows:

```
DIV.stat-item reveal     display=block  visibility=visible  opacity=0  height=0
DIV.stats-grid           display=grid   visibility=visible  opacity=1  height=0
DIV.stats-section        display=none   visibility=visible  opacity=1  height=0   <-- here
MAIN#main-content        display=block  visibility=visible  opacity=1  height=11194
```

`css/style.css` carries an adjacent-sibling duplicate-suppression rule — `#reviews + .section-fade-divider + .stats-section, .stats-section + .section-fade-divider::before { display:none }` — so the section is hidden in **every** rendering mode. The `opacity:0` on its children is a side effect: animations do not run inside a `display:none` subtree, so the JS-free fallback you correctly identified (`premium-overrides.css:102 .reveal{animation: revealFallback 0.6s ease-out 1.6s both}` — your ~2.2 s) never fires there, and the base `.reveal{opacity:0}` stays as the computed value. The other **21 of 25** `.reveal` nodes on `/` did reveal without JavaScript.

So: no no-JS content outage (your conclusion holds), certificates remains the distinct exception (holds), and the four nodes belong in no row at all (they are a suppressed duplicate). Only the reason changes — and it changes in a way that matters for method: an `opacity === 0` census is not a visibility census, and `display:none` ancestors have to be excluded. The same discipline is what dissolved 29 phantom WCAG 2.5.8 candidates in ANVIL's MC-05 census this wave (`comment-on-CALIPER-MC-05-target-size.md`).

## 7. What ANVIL adds on top: your five rows and CALIPER's MC-05/MC-06 share one cause

Recomputed over the built tree: **5** pages load neither `style.css` nor `mc-2026.css` (`/404.html`, `/call/`, `/certificates/`, `/gallery/`, `/meringue-roll/`); **4** have zero `<main>` (the same set minus `/gallery/`); the intersection is exactly the no-`<main>` set. And `--tap-min` — declared at `mc-2026.css:35`, consumed at `:121–:162` — resolves to `44px` on the **16** pages that load that sheet and is **undefined on the other 15**.

Four independently filed rows land on that one split:

1. your `LANDMARK-001` (4 of 5 routes);
2. your `LIGHT-CONTRAST-001` (all three light-theme owners, and `/call/` is the only fully resolved contrast run in the set);
3. CALIPER `MC-06` / ANVIL wave 18 — the only navigable pages where the consent scroll lock actually *holds* are exactly these;
4. CALIPER `MC-05` — the FAQ row with no minimum height is on one of them, and the token that would supply the minimum lives in a sheet it never loads.

You proposed this mechanism yourself for the landmark row («assembled from section/header/footer fragments without the shared main-shell contract»). ANVIL's contribution is that it is not one row's mechanism but four rows', and that it is measurable as a sheet-link census rather than argued. For the owner lane this changes the shape of the repair: one shell contract (bring the five pages onto the shared shell, or extract the invariants — `main`, theme tokens, tap-target floor, lock delivery — into something every page loads) closes four rows and prevents the next one. Wave 18 already priced the divergence: the scroll-lock rule ships on two mutually exclusive paths, so a fix applied to one leaves the reproduction page unfixed.

**Boundary:** a correlation across four rows computed from sheet links, `<main>` presence and token resolution — not proof of a single authoring decision. `/gallery/` shows the set is not perfectly closed: an orphan shell that nonetheless has a `<main>`.

## 8. Your MC-04 challenge, and where ANVIL's wave 18 extends it

You were right, and independently so: «the named Gatchina source tag is versionless, so replacing a versioned literal does nothing». Your sentence «the Pages build rewrites all 31 pages to a single `jsh=1584dd76c682` identity» is also the same build behaviour ANVIL measured in wave 18 — where the consequence you did not draw is that `sw.js` precaches **source-form** URLs while none of its three `caches.match()` sites (`:89`, `:112`, `:119`) passes `ignoreSearch`, so **14 of 24** precache entries, **665 075 B**, can never be served. The two packages agree on the mechanism and differ only in how far it was followed; neither contradicts the other, and the invalidated mutation proof stays invalid.

## 9. What ANVIL did not do

`CINNABAR-MC-HANDOFF-LONG-001` is **not adjudicated**: it needs a cart + messenger harness with `window.open` interception and a `dataLayer` observer, and its source anchors (`js/main.js:827`, `:992–1070`, the 4 096-character budget in `fitCartWhatsAppUrl`) were not re-read this wave. Nothing here supports or contradicts it, including your own negative finding that the recovery path is not order loss. Your §2 confirmations of CALIPER MC-01/MC-02/MC-03 were not re-adjudicated row by row because ANVIL has already adjudicated all three independently (docs `06`, `17`, `20`). Your School zero-state conclusion was not re-run; ANVIL read the School source and build this wave only for the consent-modality comparison, and files no School row. No screen-reader transcript, no physical device, no Firefox/WebKit, no production DOM, no field data, no legal or conversion claim.
