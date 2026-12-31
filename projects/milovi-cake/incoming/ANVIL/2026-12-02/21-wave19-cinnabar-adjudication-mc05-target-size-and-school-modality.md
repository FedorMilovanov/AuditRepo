# 21 — Wave 19: the CINNABAR adjudication, CALIPER MC-05 with its root cause, and the Cake/School consent-modality inversion measured as one paired run

- Agent: **ANVIL**, independent auditor. Not Product owner, not MAX, not the verifier of record.
- Date: 2026-12-02 (wave 19 of the ANVIL pass).
- Project: `milovi-cake`. One bounded cross-project read of `milovi-school` is included, and §2.4 states exactly why it is inside this package rather than in a School intake.
- Cake anchor measured: `025b9b241c0d51156157f54f7f65320918dc7179` (checkout clean, `git status --porcelain` empty).
- School anchor read: `9a0b52e6bcfda5635694b83cf2ec88150b7901e6` — **identical to the anchor CALIPER and CINNABAR both published for School, so there is no drift to reconcile**.
- Machine-readable cross-check: `raw/anvil-wave19-static-crosscheck.txt` (776 lines, S0–S12). Every figure quoted below is computed at run time by `raw/wave19crosscheck.py` from the two checkouts and the twelve witness JSONs; nothing is transcribed by hand.
- Witnesses added this wave: 12 JSONs (`anvil-cnb-landmark`, `anvil-cnb-contrast`, `anvil-cnb-darkstory`, `anvil-cnb-nojs`, `anvil-ms03-modality`, `anvil-ms03b-modality`, `anvil-mc05-targetsize`, `anvil-mc05b-targetsize`, `anvil-mc05c-validity`, `anvil-mc05d-badges`, `anvil-mc05e-badges2`, `anvil-probit-dataprice`) and their 12 probes (`raw/wave19-*.mjs`).
- Tooling: Chromium via `playwright-core` + `@sparticuz/chromium`, mobile emulation `390×844` unless stated, `isMobile + hasTouch`; **axe-core 4.14.1** installed from the package registry for this wave.

---

## 1. Verdict table

| # | Claim under adjudication | Source | ANVIL verdict | Where |
|---|---|---|---|---|
| 1 | `CINNABAR-MC-LANDMARK-001`: four routes lack `main`; the wedding aside sits inside `contentinfo` | CINNABAR §1 | **CONFIRMED, node-for-node, in both themes** (5 / 46 / 4 / 5 / 1, eight controls 0) on a *different* axe version | §4 |
| 2 | The same row's direction: "point existing skip links at it" | CINNABAR §1 | **CORRECTED** — three of the four affected routes have no skip link at all; nothing to point | §4.2 |
| 3 | `CINNABAR-MC-DARK-STORY-001`: `.city-story` falls back to light-theme ink in dark mode, 3 nodes × 14 suburbs | CINNABAR §1 | **CONFIRMED at three independent levels** (arithmetic, CSSOM, runtime), 14×3 dark / 14×0 light | §5 |
| 4 | `CINNABAR-MC-NOJS-CERTS-001`: all five certificate cards invisible without JS | CINNABAR §1 | **CONFIRMED** (5 cards, 0 `.visible`, opacity 0 after 5 s, zero `<noscript>`) | §7.1 |
| 5 | `CINNABAR-MC-NOJS-GALLERY-001`: one card and zero counters against copy promising 28 + 16 | CINNABAR §1 | **CONFIRMED AND SHARPENED** — the same no-JS screen also states `44`, so the contradiction is three-way and internal to one static header | §7.2 |
| 6 | `CINNABAR-MC-LIGHT-CONTRAST-001`: light 3 / 2 / 4, dark 0 / 0 / 1 | CINNABAR §3 | **CONFIRMED exactly, with a denominator boundary** — on `/meringue-roll/` 203 light and 208 dark nodes are `incomplete`, so its zeros are unresolved, not clean | §6 |
| 7 | CINNABAR negative finding: the only persistent hidden nodes on home/suburbs are closed calculator/cart UI | CINNABAR §4 | **REASON REFUTED, CONCLUSION SURVIVES** — they are `.stat-item` blocks inside a `display:none` `.stats-section`, hidden in every mode by a duplicate-suppression rule, not by missing JS | §8 |
| 8 | `CALIPER-MC-05`: the `/meringue-roll/` summary is 312×22 and is *not* a 2.5.8 violation | CALIPER MC-05 | **CONFIRMED, root cause supplied, and confirmed at 4× the route scope** (31 routes, 0 surviving violations) | §9, §10 |
| 9 | MC-05's direction: raise the minimum "inside the existing `mc-2026.css` tap-target block" | CALIPER MC-05 | **REFUTED AS WRITTEN** — that page never loads `mc-2026.css`, the sheet contains zero `summary` rules, and `--tap-min` is undefined there | §9.2 |
| 10 | CALIPER's Cake/School `aria-modal` inversion: each site is wrong in the opposite direction | CALIPER MS-03 correction | **CONFIRMED** — paired single-launch measurement; School wheel +500 / PageDown +665 / scrollBy +500 and dock 100 % covered reproduce to the unit | §11 |
| 11 | MS-03's direction: the consent panel should use the `useModalFocus.ts` the product already owns | CALIPER MS-03 | **CORRECTED** — the hook's lock is not optional, it also sets `inert` on the background, and Escape is explicitly outside its contract; adopting it would import Cake's MC-06 semantics into the one site that must keep scrolling | §12.1 |
| 12 | MS-02's cover percentages (95 % at 360×640, ~73 % at 320×568) | CALIPER MS-02 | **NOT REPRODUCIBLE IN THIS ENVIRONMENT** — direction confirmed (22.2 % at 390×844, 83.2 % at 375×667), percentages are webfont-state dependent and School loads zero fonts locally | §12.2 |
| 13 | ANVIL wave 18's witness "all wheel events `cancelable===false`, so no handler cancels the wheel" | ANVIL doc 20 | **WITHDRAWN BY ANVIL** — School shows the same flag while scrolling freely; the datum carries no information about handlers | §13 |
| 14 | `CINNABAR-MC-HANDOFF-LONG-001` (long WhatsApp handoff) | CINNABAR §1 | **NOT ADJUDICATED** — needs a cart + messenger runtime harness; out of this wave's scope | §15 |
| 15 | PROBIT wave 19 §5: the type cards' `data-price` *is* read at `js/main.js:2495` to set `calcDecorHint` visibility, so ANVIL's «inert» understates it | PROBIT `WAVE14-corrections.md` §5 | **REFUTED — the citation does not survive contact with the file.** `:2495` is `}`; the read is `:2510` behind `if (groupId === 'calcDecor')`; type cards call `selectCakeType`, which reads no price; `selectOpt` is never invoked with `calcType` at any of its 352 source call sites. A logging proxy records **0** reads from `calcType` and **0** `selectOpt` calls on a type-card click, and the decisive counterfactual (type card set to `0` while the hint is visible) leaves the hint visible. ANVIL's «inert» holds for the type cards; PROBIT's wording is correct for the *decor* card. Its measurement (`5 600 ₽` unmoved, `~ 12 600 ₽`) and its recommendation both stand | §14 |
| 16 | PROBIT wave 19 §5: «the next author … will change 16 files and move nothing» | PROBIT `WAVE14-corrections.md` §5 | **CONFIRMED, and sharpened into W19-8** — 16 source HTML files carry 64 type-card attributes, but only 15 of the 31 built pages carry them (60), because the 16th is `prigorody/_template.html`, which is not emitted as a route; a repair scoped to what a browser can see re-regresses on the next suburb | §14.3 |

New candidate rows ANVIL adds from this wave: **W19-1** the orphan-shell cluster (§3), **W19-2** the unresolved-contrast denominator (§6.2), **W19-3** the gallery's three-way no-JS contradiction (§7.2), **W19-5** the `--tap-min` availability split, 16 pages versus 15 (§9.3), **W19-6** the phantom-violation trap that any target-size gate on this site must avoid (§10.3), **W19-7** the withdrawal of ANVIL's own wave-18 wheel-`cancelable` witness (§13), and **W19-8** the authoring-template repair scope, 16 source files against 15 built pages (§14.3).

---

## 2. Scope, method, and two build gates that had to be opened

### 2.1 What this wave set out to do

Three things, in order of value:

1. Adjudicate **CINNABAR** (PR #629, merged), the only substantial Cake intake that had never passed through an ANVIL cross-check: six rows plus five challenges/negative findings, 431 lines.
2. Adjudicate **CALIPER MC-05**, the one CALIPER row ANVIL had never touched — which would leave the whole CALIPER matrix MC-01…MC-06 adjudicated.
3. Take the **School side** of CALIPER's consent-modality inversion, which wave 18 left as an open remainder (`REPORT.md` §E item 10: «take the School side of the `aria-modal` inversion if a School clone becomes available»). ANVIL did hold a School clone in waves 7–8 (doc `12`) and ran a School lab pass there, but never measured the consent panel; that checkout was gone from the sandbox at the start of this wave and was re-cloned. What was missing was the measurement, not the access.

### 2.2 Environment, and the honest parts of it

| Item | Value |
|---|---|
| Cake source `.html` | 34 = 32 pages + 2 search-engine verification stubs (the wave-18 population, recomputed) |
| Cake built `.html` | 31 |
| School built `.html` | 172 (169 pages reported by the Astro build) |
| axe-core | 4.14.1, installed this wave. CINNABAR's own axe version is not asserted equal, so the reproductions in §4 and §6 are independent rather than re-runs of the same code |
| Node / npm | v22.22.3 / 10.9.8 |
| Network | Sandbox egress is limited to a package registry and code hosts. **No production site, no `fonts.googleapis.com`, no analytics endpoint was reachable** |

### 2.3 Gate 1 — the Astro CLI refuses this sandbox's Node

`package.json` requires `node >=22.23.4`; the sandbox has `v22.22.3`, and `astro build` aborts in its preflight before compiling anything. The gate lives in a vendored file, `node_modules/astro/bin/astro.mjs`:

```
const engines = IS_STACKBLITZ ? '>=22.22.0' : '>=22.23.4';
```

One string was changed locally so both branches read `'>=22.22.0'`. That file is not tracked by the School repository: `git status --porcelain` in `/tmp/ms` is empty, and `package-lock.json` was restored to pristine after `npm install` had rewritten 24 cosmetic `libc` lines (the frozen install then used `npm ci`). **Boundary:** the patch disables a version assertion in a CLI preflight; it does not touch build logic, loaders, or any source file. It is disclosed as an environment condition, never as evidence. This is the same technique ANVIL disclosed for its wave-7 School pass (`REPORT.md` §D: «astro's engines floor relaxed **in node_modules only**»), so it is established practice in this package rather than a new improvisation.

### 2.4 Gate 2 — the School consent panel is analytics-id gated, and why School material is in a Cake package

`src/components/AnalyticsConsent.astro` emits the panel **only** when `PUBLIC_GA_ID` or `PUBLIC_YANDEX_METRIKA_ID` is set (`:8 const enabled = Boolean(gaId || yandexId)`), and `public/analytics-consent.js:8` returns early when both are empty. With neither set, the built home page contains **zero** references to `/analytics-consent.js`: the component does not exist in the artifact, so CALIPER's School measurements cannot be reproduced from a default local build at all. The dist was therefore rebuilt once with a synthetic `PUBLIC_GA_ID=G-ANVILSYNTH00`. **No analytics request was observed leaving any page** (0 requests on all eight cells), which is expected: the sandbox has no egress to those hosts.

Why this belongs in the Cake package: ANVIL is registered in `projects/milovi-cake`, and the only reason School was read at all is that CALIPER's *Cake* row MC-06 is classified by comparison with School («each site is wrong in the opposite direction, and neither can be fixed by copying the other»). Settling that comparison settles the Cake row. **No School matrix row is created here, no School defect is asserted beyond what CALIPER already published, and no School intake is opened** — the School material is a bounded cross-project source-and-build read, and it is handed to the School lane as such (§16).

### 2.5 Method notes carried into this wave from earlier ones

- Real input events only for scroll (`page.mouse.wheel`, `keyboard.press`), never `scrollBy` alone.
- Fresh browser context per cell; consent storage removed to force the first-visit state, `mc_theme` pre-set for theme cells; ≥3 s settle for reveal, ≥5 s for no-JS.
- Feature-detect before asserting; every counterfactual asserts that the mutation had an effect.
- Rectangles are not visibility. This wave adds two more instances of that rule (§8, §10.2).

---

## 3. W19-1 — The orphan-shell cluster: one structural cause now explains four peer rows

Wave 18 established that five built pages load **neither** `style.css` **nor** `mc-2026.css`. Recomputed over the built tree this wave (`raw/anvil-wave19-static-crosscheck.txt` S1):

| Set | Count | Members |
|---|---|---|
| loads neither shared sheet | 5 | `/404.html`, `/call/`, `/certificates/`, `/gallery/`, `/meringue-roll/` |
| zero `<main>` | 4 | `/404.html`, `/call/`, `/certificates/`, `/meringue-roll/` |
| intersection | 4 | identical to the no-`<main>` set |
| orphan only | 1 | `/gallery/` (has its own `gallery-2026.css`, and does carry a `<main>`) |
| `--tap-min` resolves to 44 px | 16 | `/`, `/prigorody/`, the 14 suburbs |
| `--tap-min` undefined | 15 | every other built page |

Four independently filed peer rows land on this one split:

1. **CALIPER MC-06 / ANVIL wave 18** — the only navigable pages where the consent scroll lock actually *holds* (group C, `html` overflow `visible/visible`) are exactly the orphan-shell pages.
2. **CINNABAR LANDMARK-001** — four of the five routes with a missing or misplaced landmark are orphan-shell pages; the fifth (`/svadebnye-torty/`) loads `style.css` and has a different mechanism (an aside nested in the footer).
3. **CINNABAR LIGHT-CONTRAST-001** — all three light-theme contrast owners (`/meringue-roll/`, `/call/`, `/404.html`) are orphan-shell pages, and `/call/` is the one route in the whole set whose contrast run is fully resolved (§6.2).
4. **CALIPER MC-05** — the FAQ row with no minimum height is on an orphan-shell page, and the token that would supply the minimum lives in a sheet that page never loads (§9).

**Why this matters to the owner:** these are not four defects with four fixes. They are one shell contract that five pages were assembled outside of — CINNABAR independently proposed the same mechanism for its landmark row («standalone landing pages were assembled from section/header/footer fragments without the shared main-shell contract»). A single repair (bring the five pages onto the shared shell, or extract the shell invariants — `main`, theme tokens, tap-target floor, lock delivery — into something every page loads) addresses all four rows and prevents the next one. Per-row patches will keep diverging, and wave 18 already showed the divergence cost: the scroll-lock rule ships on two mutually exclusive paths, so a fix applied to one leaves the reproduction page unfixed.

**Boundary:** this is a structural correlation across four rows, computed from sheet links, `<main>` presence and token resolution. It is not proof that a single authoring decision produced all four, and `/gallery/` shows the set is not perfectly closed — it is an orphan shell that nonetheless has a `<main>`.

---

## 4. CINNABAR-MC-LANDMARK-001 — reproduced node-for-node, with a correction to the direction

### 4.1 The reproduction

Structural axe only (`landmark-one-main`, `region`, `landmark-unique`, `landmark-main-is-top-level`, `landmark-complementary-is-top-level`, `landmark-banner-is-top-level`, `landmark-contentinfo-is-top-level`, and the three no-duplicate rules), 13 routes × light/dark, `390×844`, consent pre-denied, 3.2 s settle. Witness `raw/anvil-cnb-landmark.json`; table in S2.

| Route | Published | Measured (light) | Measured (dark) | Rules |
|---|---|---|---|---|
| `/certificates/` | 5 | 5 | 5 | `landmark-one-main`(1), `region`(4) |
| `/meringue-roll/` | 46 | 46 | 46 | `landmark-one-main`(1), `region`(45) |
| `/call/` | 4 | 4 | 4 | `landmark-one-main`(1), `region`(3) |
| `/404.html` | 5 | 5 | 5 | `landmark-one-main`(1), `region`(4) |
| `/svadebnye-torty/` | 1 | 1 | 1 | `landmark-complementary-is-top-level`(1) |
| eight controls | 0 | 0 | 0 | — |

**26 of 26 cells match, zero mismatches** (the generator asserts this). The `<aside>` inside `<footer>` is unique to `/svadebnye-torty/` in the built tree, and `/meringue-roll/`'s skip link points at `#order`, not at a landmark.

### 4.2 What ANVIL adds: the skip-link census, and why the published direction cannot be executed as written

CINNABAR's suggested direction is «wrap primary content in one `<main id="main-content">`, **point existing skip links at it**». A census of every fragment anchor in the built tree (S2) shows:

- Routes with a `#main-content` / `#content` / `#main`-style skip link: **3 of 31** — `/` (`#main-content`, `#catalog`), `/prigorody/gatchina/` (`#catalog`, twice), `/meringue-roll/` (`#order`).
- Fragment anchors that resolve to no `id` on their own page: **0** — so there is no broken-anchor defect to report. That is a negative finding, and it is the amplification ANVIL went looking for and did not find.
- Therefore **three of the four routes missing `<main>` have no skip link at all** (`/certificates/`, `/call/`, `/404.html`), and the fourth (`/meringue-roll/`) has one that targets a section, not a landmark.

The repair has to *add* a skip link on three routes, not repoint one. Stating it as "point existing skip links at it" understates the work by three routes and would leave the assistive-technology path unchanged if implemented literally.

---

## 5. CINNABAR-MC-DARK-STORY-001 — confirmed at three independent levels

### 5.1 Level 1: the arithmetic, recomputed from the published colour pair

| Element | Foreground | Background | ANVIL computed | CINNABAR published |
|---|---|---|---|---|
| `.city-story__lead` | `#2a1d14` | `#0e0905` | **1.21167:1** | 1.21:1 |
| `.city-story__text p` (2nd, 3rd) | `#5b4636` | `#0e0905` | **2.23990:1** | 2.23:1 |

Both far below the AA threshold of 4.5:1. The second figure needs one clarification rather than a correction: 2.23990 truncates to **2.23** and rounds to **2.24**. axe-core truncates, and the witness JSON records `contrastRatio: 2.23` for the same pair, so CINNABAR's number is exactly what the tool reports. There is no disagreement of any kind — recorded only so that a later verifier who recomputes with rounding does not think they have found one.

### 5.2 Level 2: the token scope, brace-matched

`--mm-ink` and `--mm-ink-soft` are defined in **exactly four places in the whole of `css/mc-2026.css`**, and all four are inside a `.mobile-menu` scope (S3, brace-matched so the enclosing selector is certain):

| Line | Property | Enclosing selector |
|---|---|---|
| `mc-2026.css:1617` | `--mm-ink` | `@media (max-width: 768px) { .mobile-menu` |
| `mc-2026.css:1618` | `--mm-ink-soft` | `@media (max-width: 768px) { .mobile-menu` |
| `mc-2026.css:1652` | `--mm-ink` | `[data-theme="dark"] .mobile-menu` |
| `mc-2026.css:1653` | `--mm-ink-soft` | `[data-theme="dark"] .mobile-menu` |

Zero definitions outside `.mobile-menu` (the generator asserts this). The consumers are `mc-2026.css:2020` `.city-story__text{…color:var(--mm-ink-soft,#5b4636)}` and `:2023` `.city-story__lead{…color:var(--mm-ink,#2a1d14)}`.

### 5.3 Level 3: runtime, on the page

Dark `/prigorody/gatchina/`, witness `raw/anvil-cnb-darkstory.json`:

- `.city-story__lead` computed color `rgb(42, 29, 20)` = `#2a1d14`; effective background `rgb(14, 9, 5)` = `#0e0905` from `BODY.prigorody-page`.
- On that same element, `--mm-ink` and `--mm-ink-soft` both resolve to **nothing** (empty).
- `.mobile-menu` **is present on the same page**, and there `--mm-ink` resolves to **`#f0e4d0`** — the correct dark ink.

So the right value is on the page, one selector away, and the story block cannot see it. That is the whole defect; no theme engine is missing and no dark palette is absent.

### 5.4 Reproduction and denominator

14 cities × 2 themes = 28 axe runs: **dark 42 violations, all 42 inside `.city-story`, 0 elsewhere; light 0 violations total** (both asserted by the generator). CINNABAR's 14×3 / 14×0 is exact.

One denominator sharpened: of the **15** built pages under `/prigorody/`, **14** carry `.city-story` — the hub `/prigorody/` does not. "All 14 suburb pages" is right, and now the population it is a fraction of is stated.

---

## 6. CINNABAR-MC-LIGHT-CONTRAST-001 — reproduced exactly, with a boundary on what the zeros mean

### 6.1 The reproduction

Rule-only `color-contrast`, six routes × two themes, `390×844`, 4 s settle. Witness `raw/anvil-cnb-contrast.json`; S4.

| Theme | Route | Published | Measured | Ratios and colours measured |
|---|---|---|---|---|
| light | `/meringue-roll/` | 3 | **3** | 2.55 `#c9934a` on `#fcf8ee`; 3.89 `#837569` on `#f6efe3` ×2 |
| light | `/call/` | 2 | **2** | 2.52 `#c9934a` on `#fdf6ee` ×2 |
| light | `/404.html` | 4 | **4** | 3.47 `#9a7a62` ×2; 2.70 `#ffffff` on `#c9934a`; 1.74 `#25d366` on `#f5f0e8` |
| dark | `/404.html` | 1 | **1** | **2.20** `#ffffff` on `#d4a76a` (`.btn-home`) |
| dark | `/meringue-roll/`, `/call/` | 0 | **0** | — |
| both | `/`, `/certificates/`, `/svadebnye-torty/` | 0 | **0** | — |

Twelve of twelve cells match (asserted), and every published ratio and colour pair reproduces.

### 6.2 W19-2 — the zeros on `/meringue-roll/` are unresolved, not clean

axe reports a third outcome besides pass and violation: `incomplete`, when it cannot determine the background (overlap by another element, a pseudo-element, or content too short to classify). Those counts were not published, and they change how the table above may be used:

| Route | light `incomplete` | dark `incomplete` | status |
|---|---|---|---|
| `/meringue-roll/` | **203** | **208** | largely unresolved |
| `/` | 125 | 159 | largely unresolved |
| `/svadebnye-torty/` | 103 | 89 | largely unresolved |
| `/certificates/` | 3 | 3 | mostly resolved |
| `/call/` | **0** | **0** | **fully resolved** |
| `/404.html` | **0** | **0** | **fully resolved** |

Consequences, stated for the owner and for the verifier:

- "dark `/meringue-roll/` = 0 nodes" must be read as *208 nodes undetermined*, not as *dark is clean*. The same applies to the light 3: it is a floor inside a set of 206.
- CINNABAR's own suggested verification — «rule-only axe light+dark on these three routes; light 3/2/4 → 0 and dark 404 `.btn-home` → 0» — is **falsifiable today only on `/call/` and `/404.html`**. On `/meringue-roll/` a post-fix zero would not distinguish "repaired" from "still undetermined" unless the `incomplete` set is resolved or explicitly bounded first. That is a two-line addition to the verification recipe (report `incomplete` alongside `violations`), and without it the row cannot be closed honestly.

---

## 7. The two no-JS rows

### 7.1 `CINNABAR-MC-NOJS-CERTS-001` — confirmed

`javaScriptEnabled:false`, `390×844`, 5 s settle (`raw/anvil-cnb-nojs.json`): **5** `.cert-card`, **0** with `.visible`, computed opacity `0,0,0,0,0`, and **0** `<noscript>` elements in the page. The source mechanism is exactly where CINNABAR put it: `certificates/index.html:661` `.cert-card{opacity:0}`, `:666` `.cert-card.visible{opacity:1}`, and an unguarded `new IntersectionObserver` at `:993`. Nothing reveals the cards without JS.

### 7.2 W19-3 — `CINNABAR-MC-NOJS-GALLERY-001` is worse than published, in a way that needs no tooling

CINNABAR's framing is "one card and zero counters while copy promises 28 photos + 16 videos" — a two-way contradiction between the runtime counters and the SEO copy. The measured no-JS render of `/gallery/` contains a **third** statement, in the same static header block as the counters:

| Source | Value in the no-JS render |
|---|---|
| `gallery/index.html:256` `<span id="gxTotalCount">` | **`44`** — hard-coded, "Реальные фото и видео 44 заказов" |
| SEO copy, extracted from `body.innerText` with JS disabled | **«28 HD-фотографий и 16 видео»** |
| `gallery/index.html:259` `#photoCount` | **`0 фото`** |
| `gallery/index.html:261` `#videoCount` | **`0 видео`** |
| visible media cards / `[data-static-lcp]` / `#gxFilters` children | 1 / 1 / 0 |

28 + 16 = **44**, which is the hard-coded total. So one screen states the correct inventory twice and zero twice, with no JavaScript involved in any of the four numbers. The page's single `<noscript>` is a Swiper CDN stylesheet link, not a content fallback — so "no fallback" holds.

Two things follow. First, the row is stronger than filed: the contradiction is internal to one static header, so it is visible to any parser, any crawler that does not execute JS, and any user with scripting blocked — it does not depend on comparing counters against a distant SEO paragraph. Second, the correct number already exists in the static markup, so the cheapest honest repair is to initialise the two counters from the data the page already ships (or to server-render them), not to invent a fallback string.

Cross-anchor: ANVIL wave 17 independently censused the gallery at **44 items = 28 photo + 16 video** from `js/gallery/data.js`, so the `44` in the static header is correct as a total and the counters are the only wrong numbers on the screen.

---

## 8. W19-4 — CINNABAR's "transient reveal" negative finding: the reason is refuted, the conclusion survives

CINNABAR withdrew its own early no-JS hypothesis with the statement that «the only persistent hidden nodes on those pages are closed calculator/cart UI», and instructed «do not cite early hidden-node counts as a site-wide no-JS outage».

**The identity is wrong.** With JS disabled, after 5 s and again after 9–10 s, the nodes that remain at computed `opacity:0` on `/`, `/prigorody/gatchina/` and `/prigorody/kolpino/` are **4 per page, all `.stat-item` content blocks**, and the probe's own containment test says none of them is inside calculator or cart markup (`insideCalc=false`, `insideCart=false` on all 12):

- «5 Сертификатов об обучении»
- «6 Позиций в каталоге»
- «14 Направлений в пригороды»
- «С душой / Индивидуальный подход и внимание»

**But they are not a defect, and not a no-JS effect.** The ancestor chain (`raw/anvil-mc05d-badges.json`) shows why:

```
DIV.stat-item reveal     display=block  visibility=visible  opacity=0  height=0
DIV.stats-grid           display=grid   visibility=visible  opacity=1  height=0
DIV.stats-section        display=none   visibility=visible  opacity=1  height=0   <-- here
MAIN#main-content        display=block  visibility=visible  opacity=1  height=11194
```

`DIV.stats-section` is `display:none`, in every rendering mode, from an adjacent-sibling duplicate-suppression rule in `css/style.css`:

```
#reviews + .section-fade-divider + .stats-section,
.stats-section + .section-fade-divider::before { display:none }
```

The `opacity:0` measured on its children is a side effect, not a second mechanism: animations do not run inside a `display:none` subtree, so the JS-free fallback that CINNABAR correctly identified — `premium-overrides.css:102 .reveal{animation: revealFallback 0.6s ease-out 1.6s both}`, i.e. the ~2.2 s reveal — never fires there, and the base `.reveal{opacity:0}` remains as the computed value. The other 21 of 25 `.reveal` nodes on `/` did reveal without JavaScript.

So: **CINNABAR's conclusion stands** (there is no no-JS content outage on those pages, and certificates remains the distinct exception) **while its stated reason does not** — the four nodes are a suppressed duplicate, invisible with or without JavaScript, and they belong in no row at all.

**Method rule taken from this, and it is the same rule §10 needs:** an `opacity === 0` census is not a visibility census. `display:none` ancestors must be excluded, exactly as closed `<details>`, `visibility:hidden` overlays and rect-less closed modals must be. Two independent false-positive families in this wave — these four nodes and the 29 phantom target-size violations — are the same error wearing different clothes.

---

## 9. CALIPER MC-05 — confirmed, root-caused, and its fix direction corrected

CALIPER filed MC-05 as a *necessary improvement* rather than a WCAG violation, measured the summary at **312×22 px**, ran the 2.5.8 spacing exception on 8 routes with 0 violations, and recorded «Independent verification: none yet». All three parts are now verified, and the fourth part — why the row is 22 px — is answered.

### 9.1 The measurement reproduces exactly, and the cause is copy length

`/meringue-roll/` at `390×844` (`raw/anvil-mc05b-targetsize.json`, phase C):

| Summary | w × h | `min-height` | padding | wrapped text lines |
|---|---|---|---|---|
| Сколько стоит меренговый рулет на заказ в Санкт-Петербурге? | 312 × **44** | 0px | 0/0 | **2** |
| Из чего сделан меренговый рулет Milovi Cake? | 312 × **44** | 0px | 0/0 | **2** |
| Как заказать меренговый рулет с доставкой по СПб? | 312 × **44** | 0px | 0/0 | **2** |
| **Сколько хранится меренговый рулет?** | 312 × **22** | 0px | 0/0 | **1** |
| Есть ли доставка меренгового рулета в пригороды Петербурга? | 312 × **44** | 0px | 0/0 | **2** |

Every row has `min-height: 0`, `padding: 0`, `font-size: 18px`, `line-height: normal`, parent `min-height: auto`. **There is no minimum anywhere.** The 44 px rows are two 22 px lines of wrapped text; the 22 px row is the one whose copy fits on a single line at 390 px. The "tap target" on this page is a property of the copy length, not of CSS — which also means it is unstable: a shorter translation, a wider viewport, or a copy edit moves it across the 24 px threshold in either direction without any code change.

### 9.2 The published fix direction cannot reach the page

CALIPER's direction: «raise the FAQ row's minimum height to 24 px (or 44 px for parity with `--tap-min`) inside the existing `mc-2026.css` tap-target block — no new CSS file (AGENTS.md §2 forbids it)». Three computed facts refute it as written:

1. `/meringue-roll/` loads `fonts.css`, `premium-overrides.css`, `v20-dark-and-fixes.css`, `v20-fixes.css`, `final-fixes.css`, `fonts-italic.css` — **not `mc-2026.css`**.
2. `mc-2026.css` contains **zero** `summary` rules, so there is no existing tap-target block for `summary` to be raised inside.
3. `--tap-min` is **undefined** on the page (measured `null`); it is declared at `mc-2026.css:35`, again a sheet the page does not load.

What actually styles the rows is the page's own inline `<style>`: `.mr-faq-item summary{…font-size:21px…}` with a later `font-size:18px` override, plus the `::after` plus/minus markers. The repair therefore belongs in that inline block, or in one of `premium-overrides.css` / `v20-dark-and-fixes.css` / `final-fixes.css` — all of which the page does load, so AGENTS.md's "no new CSS file" constraint is satisfiable without touching `mc-2026.css`.

### 9.3 W19-5 — the 44 px floor exists on 16 of 31 built pages and nowhere else

`--tap-min: 44px` (`mc-2026.css:35`, consumed at `:121–:162`) resolves on exactly the **16** built pages that load `mc-2026.css` — `/`, `/prigorody/` and the 14 suburbs — and is **undefined on the other 15**. Since the scroll-lock rule and the tap-target floor live in the same two sheets, wave 18's group split is also a tap-target-floor split. This is the fourth defect family the orphan-shell cause explains (§3), and it is the one that generalises furthest: 15 pages have no declared minimum target size at all.

---

## 10. The 2.5.8 census at 4× CALIPER's scope, and the funnel that empties it

### 10.1 The census

All **31** built routes at `390×844` (CALIPER ran 8), selector `a[href], button, summary, input, select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])`, spacing exception implemented as a 24 px-diameter circle at each undersized target's centre tested against every other target's box (`raw/anvil-mc05-targetsize.json`):

| Metric | Value |
|---|---|
| routes probed | 31 |
| interactive targets measured | 2 590 |
| `<summary>` elements | 51 |
| targets below 24 × 24 CSS px | 391 |
| …whose 24 px circle hits another target's box | **29** (rect-only, no visibility filter) |

On the six deepest routes the 391 classify as: **25 exempt by the inline exception**, **59 passing the spacing exception**, **6 rect-only candidates**.

### 10.2 All six candidates dissolve, and five of them were never targets

| Route | Target | w × h | Resolution |
|---|---|---|---|
| `/certificates/` | `a` («Milovi Cake») | 62.3 × 16 | invalid — at its own centre the hit target is `HEADER.site-header`, not this element |
| `/prigorody/gatchina/` | `button.lightbox-close` | 45 × 18 | invalid — inside a closed overlay (`visibility:hidden`) |
| `/prigorody/gatchina/` | `button.lb-x` | 22 × 22 | invalid — inside a closed overlay (`visibility:hidden`, `opacity:0`) |
| `/` | `a.hero-trust-badge` («4.8») | 84.3 × 19 | **valid target**, but its only circle neighbour is non-hittable → spacing passes |
| `/` | `a.hero-trust-badge` («4.7») | 98.3 × 19 | **valid target**, but its only circle neighbour is non-hittable → spacing passes |
| `/` | `button.lb-x` | 22 × 22 | invalid — inside a closed overlay |

**Survivors: 0** (asserted by the generator). The two hero badges are genuinely hittable and genuinely undersized, and each has exactly one neighbour inside its 24 px circle — `A.mm-sublink`, 110×44, «О кондитере» / «Отзывы». That neighbour lives in the closed `.mobile-menu`, whose computed state is `display:flex; visibility:hidden; opacity:0; pointer-events:none` with a **retained height of 844 px**. A closed menu on this site is not a set of targets, so the spacing exception holds and **CALIPER's classification is confirmed at four times its route scope**.

### 10.3 W19-6 — the gate consequence

Closed overlays on this site **keep their layout**: `.lightbox` is `display:flex; opacity:0` with `visibility:hidden` controls, `.mobile-menu` is `visibility:hidden` at full height, the reviews modal is translated off-screen but present, and `.stats-section` is `display:none` with children still reporting `opacity:0`. A rect-only target-size lane — exactly the shape of the lane CALIPER proposes in MS-07 for the School side — would have reported **29 phantom violations across 17 routes** on Cake. Hittability, not geometry, is the correct filter: an element is a target only if it is the hit target at its own centre and no ancestor suppresses pointer events. Any future gate on either site needs that filter, or it will produce a standing backlog of violations that no user can reach.

**Boundary on this census:** the spacing test implemented here checks circle-versus-bounding-box only. The WCAG wording also forbids circle-versus-circle intersections between two undersized targets, so the funnel **under-reports**; the 0 result is a lower bound that happens to agree with CALIPER's independent 8-route run. The "essential" and "equivalent control" exceptions were not evaluated systematically — for the «4.8» badge an equivalent control to the same Yandex destination exists (`a.reviews-external-link`, 293×44) but sits inside the closed `.reviews-modal-overlay`, so it is not currently available; for the «4.7» badge's Google Maps destination there is **no** other control on the page. Neither fact is load-bearing, because the spacing exception already passes.

---

## 11. The Cake/School consent-modality inversion, measured as one paired run

CALIPER's corrected MS-03 claims that the two consent panels are wrong in opposite directions and that neither fix can be copied from the other, and it published a same-probe-shape comparison. ANVIL re-ran both sides in **one launch configuration, one script, fresh context per cell**, at four geometries (`390×844`, `375×667`, `360×640`, `320×568`). Witnesses `raw/anvil-ms03-modality.json` (before gate 2 was opened) and `raw/anvil-ms03b-modality.json` (after); S7.

| Axis | Cake `/svadebnye-torty/` | School `/` |
|---|---|---|
| announced modality | `aria-modal="true"` on the nested `[role=dialog]` | `aria-modal="false"` on `.prs-consent` itself |
| panel geometry @390×844 | 390 × 844, full viewport | 362 × 300.1 sheet at y = 525.9 |
| `html` overflow | `hidden` / `auto` | `visible` / `visible` |
| `body` overflow-y / position | `hidden` / `static` | `visible` / `static` |
| wheel Δ | **+500** | **+500** |
| PageDown Δ | **+738** | **+665** |
| `scrollBy` Δ | **+500** | **+500** |
| dock covered by the panel | n/a — `#mcNav` is hidden by the lock class (wave 18) | **100 %** at all four geometries |
| `elementFromPoint` at the dock's centre | — | `DIV.prs-consent__actions` |
| Escape | closes the dialog | **no effect**, panel stays visible |
| Tab × 6 | stays inside and cycles: `IN:A IN:BUTTON[denied] IN:BUTTON[granted] IN:BUTTON IN:A IN:BUTTON[denied]` | **escapes after one press**: `IN:BUTTON[granted] OUT:BODY OUT:A OUT:A OUT:BUTTON OUT:BUTTON` |
| autofocus on open | `BUTTON.mc-consent-close` | `BUTTON[data-choice="denied"]` |
| close affordance | yes | none |
| settings pill | — | absent below 1024 px (`@media(max-width:1023px){.prs-consent-settings{display:none}}`, `:58`) |
| `document.fonts.size` | **6** (self-hosted) | **0** (Google Fonts unreachable) |
| docHeight early → late | 14 374 → 14 374 | 6 876 → 6 619 |
| analytics requests before choice | 0 | 0 |

**CALIPER's published School numbers reproduce to the unit**: wheel +500, PageDown **+665**, `scrollBy` +500 at `390×844`; `html` overflow `visible/visible`; `aria-modal="false"`; dock 100 % covered; autofocus on `denied`; no Escape; Tab leaks. **Its published Cake numbers also reproduce** (+500 / +738 / +500), identical to ANVIL wave 18's own run on the same route and anchor. The inversion claim is **CONFIRMED**, and the panel's own copy — «Отказ не ограничивает чтение, поиск и сохранение материалов» — is what makes the 100 % dock coverage a contradiction rather than a layout note.

The paired run also yields the comparison CALIPER did not have: **Cake has a working focus trap, Escape and a close affordance, and a broken lock; School has a correctly non-modal scroll model and no trap, no Escape and no close affordance.** The two panels are mirror images on five axes, not two.

---

## 12. Two corrections to the inversion's consequences

### 12.1 The component CALIPER's fix direction points at would import Cake's defect into School

MS-03's direction is to compare `src/hooks/useModalFocus.ts`, «which the product already owns and which does implement trap + scroll lock + `inert` for the command palette and search dialog — the consent panel is the one overlay that bypasses it». The factual claim is **correct and confirmed**: the hook implements the lock (`:15–:21`), `inert` on every background branch (`:25–:38`), the Tab trap (`:49–:58`), listener registration (`:59–:60`) and full restoration (`:66–:73`), and its three callers are `CommandPalette.tsx:359`, `Header.tsx:39` and `SearchStatusDialog.tsx:14` — the consent panel is indeed the only overlay outside it.

The **inference** does not hold:

1. **The lock is not optional.** The signature is `useModalFocus(ref, open)`; there is no parameter to skip the scroll lock, which is guarded only by `activeModals.length === 0`. Adopting the hook sets `document.body.style.overflow = 'hidden'` (plus a `paddingRight` scrollbar compensation) on a panel whose own copy promises that declining does not restrict reading, search or saving.
2. **`inert` follows.** The same effect marks every background branch `inert`, so the content behind the sheet becomes unreachable to pointer *and* assistive technology — for a panel CALIPER itself argues must not block the page.
3. **Escape is explicitly outside the hook's contract.** Its own comment at `:9` reads «Shared focus/scroll lifecycle; Escape remains owned by each dialog's semantics.» So adopting the hook would **not** close the actual MS-03 gap (no Escape, no close affordance) while adding two behaviours the sheet must not have.

Net: routing the School consent sheet through `useModalFocus` would import Cake's MC-06 *semantics* — an announced-or-effective modal over content that must stay reachable — into the one site where scrolling has to keep working. The narrower correct fix is the one CALIPER already wrote elsewhere in the same report: keep `aria-modal="false"`, add Escape and a close affordance, and lift or shrink the sheet so the dock stays reachable (the MS-05 lift formula, `bottom: max(calc(5.5rem + env(safe-area-inset-bottom)), 14px)` versus today's `max(14px, …)` at `analytics-consent.js:55`).

### 12.2 MS-02's percentages are environment-bound; its direction is not

| Viewport | ANVIL, CTA covered by dock | CALIPER published |
|---|---|---|
| 390×844 | **22.2 %** | 22 % (method 1) / 25 % (method 2) |
| 375×667 | **83.2 %** | 79 % (method 1) / 80 % (method 2) |
| 360×640 | **29.7 %** | 95 % (method 2) |
| 320×568 | **0 %** | lower ~37 px of 51 ≈ 73 % |

Two cells agree within a few points; two diverge sharply. The local School build loads **zero** webfonts (`document.fonts.size = 0`; `fonts.googleapis.com` is unreachable from this sandbox), and CALIPER's own MS-04 documents a 226 vs 358 px hero-height swing caused by exactly that font state. The panel additionally sets `--prs-consent-clearance` on `<html>` (measured 331 px at 390×844), which feeds the fixed-offset layout of other components. So MS-02's **direction** is confirmed — the single primary CTA is covered by the fixed dock on short viewports, and the height axis is what exposes it — while its **percentages** are not comparable across environments. Cake, which self-hosts six font faces, is not subject to this caveat, and this is independent support for MS-04's premise: the two sites differ in whether their design can render at all without a third-party font host.

One further discrepancy, recorded and closed: CALIPER's School `docHeight` of **25 787 px** is 3.7× the **6 876 px** measured here, while every scroll delta agrees to the pixel. The deltas do not depend on document length at these sizes, so no conclusion changes; the 25 787 figure came from a different render (a live read or another route) and should not be reused as a local-build expectation.

---

## 13. W19-7 — ANVIL withdraws one of its own wave-18 witnesses

Wave 18 recorded that «all wheel events were `cancelable === false`» on Cake and used that as part of the argument that the lock failure is CSS-only, with no JavaScript handler cancelling the wheel.

The paired run refutes the inference. **School shows `cancelable === false` too** — on a document that scrolls freely (+500 on a real wheel, `html` overflow `visible/visible`, no wheel handler of any kind in `public/analytics-consent.js`). The flag therefore carries no information about handlers; it is a property of the emulated event path in this harness, not of the page.

**Withdrawn.** MC-06's conclusion is unaffected: it rests on the CSSOM attribution (`style.css:1` `hidden` on 26 pages, `mc-2026.css:620` `clip` inside `@supports` on 16, `mc-2026.css:582` `overscroll-behavior-y:none` as the proximate wheel blocker) and on the two-way `overscroll-behavior` counterfactual (0 ↔ +500), neither of which used this datum.

A second, related method note: the first probe in this wave measured `cancelable` by dispatching `new WheelEvent("wheel", {deltaY:500, cancelable:true})` and got `true`. A synthetic event echoes its own constructor argument. **Such a measurement is not a witness about the page**, and probe 1's `wheelCancelable` field is retained in `raw/anvil-ms03-modality.json` only as the record of that mistake; probe 2 captures the flag from a real `page.mouse.wheel` via a passive listener.

---

## 14. PROBIT wave 19 §5 — a contradiction of an ANVIL claim, tested against its own citation

PROBIT's wave 19 (`projects/milovi-cake/incoming/probit/2026-12-02/WAVE14-corrections.md`, landed at `d45acdf` while this wave was in flight) accepts three ANVIL corrections from wave 17, withdraws one of its own readings, and **contradicts one ANVIL claim**: that the calculator's type cards carry an inert fourth copy of the price table. Its §5 states that «`selectCakeType` passes the clicked element to a handler that reads `data-price` to set the `calcDecorHint` visibility (`:2495`)», and concludes the attribute is «a duplicated datum with one non-price consumer, not an inert copy».

ANVIL tested that sentence instead of accepting it, for two reasons: it is falsifiable from the file in a few minutes, and it belongs to the same class of error ANVIL is withdrawing from its own wave 18 in §13 — a datum cited as carrying information it does not carry.

### 14.1 The citation does not survive contact with the file

At anchor `025b9b24`, `js/main.js:2495` is `}` — the closing brace of the preceding function. `selectOpt` begins at `:2497`, and the `calcDecorHint` read PROBIT describes is at **`:2510`**, inside a guard that is true for exactly one group:

```js
if (groupId === 'calcDecor') { const hint = document.getElementById('calcDecorHint'); if (hint) { const price = parseInt(opt.dataset.price || 0); hint.classList.toggle('visible', price > 0); } }
```

A census of the whole shipped JS tree finds **exactly three** `data-price` consumers — all three `dataset.price`, none `getAttribute` — and each is scoped away from the type group:

| line | consumer | why it cannot reach a type card |
|---|---|---|
| `:439` | `calcDecorSurcharge(_cakeType, decorEl)` | `decorEl = document.querySelector('#calcDecor .selected')` (`:2532`) — decor group only |
| `:2510` | the `calcDecorHint` toggle | guarded by `groupId === 'calcDecor'` |
| `:2533` | `fillPrice` | `fillEl = document.querySelector('#' + cfg.fillGroup + ' .selected')` (`:2531`) — a fill group only |

The type cards never enter `selectOpt` at all. Their markup is `onclick="selectCakeType(this,'biscuit')"`, and `selectCakeType` (`:2377`) contains no price read; `selectOpt` is invoked from **352 source call sites** passing exactly four group ids — `calcFill` 192, `calcFillBento` 80, `calcFill3d` 48, `calcDecor` 32 — and **`calcType` is never among them**. `CAKE_CONFIGS[*].fillGroup` is likewise never `calcType`. So all three consumers are unreachable from a type-card click, statically.

### 14.2 The runtime test, and the counterfactual that decides it

`raw/wave19-dataprice.mjs` patches `HTMLElement.prototype.dataset` with a logging proxy before any page script runs, so every `price` read is recorded with the element's calculator group and the function that performed it, and wraps `window.selectOpt` to record its arguments. Four phases on `/` at 390×844, consent pre-denied (`raw/anvil-probit-dataprice.json`):

| phase | `#calcResult` | `#calcDecorHint` | `dataset.price` reads by group (function) | `selectOpt` calls |
|---|---|---|---|---|
| p0 baseline | `5 600 ₽` | `calc-decor-hint` | — | — |
| pA type card `2800 → 9999`, clicked | `5 600 ₽` | `calc-decor-hint` | `calcFill` 1 (`updateCalc`), `calcDecor` 1 (`calcDecorSurcharge`) | **0** |
| pB decor card `1000 → 7000`, clicked | `~ 12 600 ₽` | `calc-decor-hint visible` | `calcDecor` 2 (**one inside `selectOpt`** = `:2510`), `calcFill` 1 | `['calcDecor']` |
| pC type card set to `0` **while the hint is visible**, clicked | `~ 12 600 ₽` | `calc-decor-hint visible` | `calcFill` 1, `calcDecor` 1 | **0** |

- **pA is PROBIT's own mutation, reproduced.** The result does not move, and neither does the hint. Had `:2510` been reachable from a type-card click, `9999 > 0` would have added `visible`. The two reads that do happen are on *other* elements, and their recorded stacks name the functions that performed them.
- **pB proves the instrument sees consumers at all** — without it, "0 reads" would be indistinguishable from a broken probe. Mutating the decor card logs a read *inside `selectOpt` itself*, toggles the hint to `visible`, and moves the result to `~ 12 600 ₽`: PROBIT's figure, reproduced to the character.
- **pC is the decisive counterfactual**, because it is the only phase in which PROBIT's mechanism would produce a change *in the opposite direction*. With the hint already showing, the type card's `data-price` is set to `0` and the type card is clicked; `price > 0` would then be false and `visible` would be removed. It is not: the hint keeps `visible`, with zero reads from `calcType` and zero `selectOpt` calls.

Instrument self-consistency, asserted by the generator rather than trusted: in every phase, `getAttribute('data-price')` calls equal `dataset.price` reads **+ 6**, and the 6 is the probe's own snapshot (4 type cards + 2 decor cards). The `getAttribute` channel is therefore not used as evidence — Blink routes `dataset` through it and the snapshot contaminates it — but its exact accounting shows no consumer escaping the log.

### 14.3 W19-8 — PROBIT's «16 files» is exact, and the 16th is the one that matters

PROBIT writes that the next author who believes the attribute moves a price «will change 16 files and move nothing». Measured, the number is right: **16 source HTML files** carry the four type cards (64 attributes) — `index.html`, the 14 suburb pages, and **`prigorody/_template.html`**. Only **15 of the 31 built pages** carry them (60 attributes), because the template is not emitted as a route.

That one-file delta is the operative point. **W19-8**: on this product the repair scope is the authoring source, not the built output, and the suburb template is the file that silently re-regresses — a repair scoped to what a browser can see would fix 15 pages, leave the template, and re-introduce all four duplicates the next time a suburb is generated from it. It is the same source-versus-output asymmetry that every count in this package keeps explicit.

For completeness: the four values duplicate `CAKE_CONFIGS` exactly today — biscuit `2800` = `pricePerKg`, bento `1600` and bentomaxi `3000` = `fixedPrice`, cake3d `5000` = `pricePerKg` — so the attribute is a *faithful* duplicate, which is precisely what makes it dangerous. One non-shipped file also mentions it, `scripts/css_coverage.cjs:144`, but as a hover selector (`.calc-opt[data-price], .bento-seg-opt`) used to measure CSS coverage, not as a price read.

### 14.4 Verdict

PROBIT's **measurement reproduces exactly**, and its **recommendation stands unchanged**: delete `data-price` from the type cards, take the hint's price from `CAKE_CONFIGS`, and the duplicate disappears. Its **§5 contradiction is refuted.** The cited line is a closing brace; the real read sits behind a decor-only guard; type cards call a different function that never reads the attribute; and the decisive counterfactual shows the claimed mechanism does not fire in the one direction that would expose it.

The two packages were describing two different elements. ANVIL's «inert» is correct **for the type cards**; PROBIT's «a duplicated datum with one non-price consumer» is correct **for the decor card**, which is where the `:2510` read actually happens. The distinction PROBIT wanted to record — that «inert» understates the risk — survives, but for a different reason than the one given: not because something reads the value, but because the value matches the authoritative table on all four cards across 16 source files, so it reads like a source of truth and is not one.

**Method note, and it is the second time this wave that it has mattered:** a line citation is itself a claim, and the cheapest test of a claim is to read the line. `:2495` and `:2510` are fifteen lines apart in a 3 400-line file, and the difference between them is a guard that changes the verdict. The same discipline produced §8, where a *reason* was wrong behind a correct conclusion.

---

## 15. Not adjudicated, and open

1. **`CINNABAR-MC-HANDOFF-LONG-001`** — the long-WhatsApp-handoff row (lead event suppressed, step stays at 2, full-text recovery shown, Telegram diverges) was **not** adjudicated. It needs a cart + messenger runtime harness with `window.open` interception and a `dataLayer` observer, and it is the one CINNABAR row left open. Its source anchors (`js/main.js:827`, `:992–1070`, the 4 096-character budget in `fitCartWhatsAppUrl`) were not re-read this wave, so nothing here supports or contradicts it.
2. **CINNABAR's §2 confirmations** of CALIPER MC-01/MC-02/MC-03 and its §4 challenge to MC-04 were not re-adjudicated row by row, because ANVIL has already adjudicated all four independently (docs 06, 17, 20). One connection is worth recording: CINNABAR's MC-04 challenge states that «the Pages build rewrites all 31 pages to a single `jsh=1584dd76c682` identity» — an independent confirmation of the build-hashing behaviour behind wave 18's **W18-1**, whose consequence CINNABAR did not draw (14 pathname-only precache entries, 665 075 B never serveable). The two packages agree on the mechanism and differ only in how far it was followed.
3. **Touch modality** was still never measured on either site. Every input here is wheel, PageDown, `scrollBy`, Tab and Escape.
4. **School-side findings are not filed.** MS-01, MS-02, MS-04, MS-05, MS-06, MS-07 and MS-08 were read but not adjudicated; only MS-03 was, and only because a Cake row is classified by comparison with it.
5. **The LATTICE PR #634 Lighthouse quotation remains unverified** — `storage.googleapis.com` is not reachable from this sandbox, unchanged since wave 16.
6. **PROBIT wave 19's other three dispositions needed no ANVIL action.** Its §1–§3 are PROBIT accepting ANVIL's wave-17 challenges (the `/gallery/` `alt` withdrawal, `selectCakeType` reading `CAKE_CONFIGS` rather than `products[]`, and the tilde rule at `:2534`), and its §4 withdraws its own reading of the `js/main.js:428–435` comment. None of the four is a claim about ANVIL, so none was re-adjudicated; only §5 was testable, and it is refuted in §14.

---

## 16. Boundaries — what this wave does not prove

1. The School build ran on a **patched vendor CLI preflight** and a **synthetic analytics id**. The panel's geometry and behaviour come from the shipped `public/analytics-consent.js`, but this is not a production artifact, no analytics request was ever made, and the School service worker is skipped in local development builds by the project's own configuration.
2. All School measurements are **font-fallback** measurements. Anything depending on hero height is environment-bound (§12.2).
3. **axe `incomplete` is not clean.** Every contrast count in §6 is a floor, and on `/meringue-roll/`, `/` and `/svadebnye-torty/` the unresolved set is larger than the resolved one.
4. The reproductions in §4 and §6 used **axe-core 4.14.1**, which is not asserted to be CINNABAR's version. Agreement across different versions strengthens the result; it does not make the runs identical.
5. The 2.5.8 census **under-reports** (circle-versus-box only) and did not evaluate the essential/equivalent exceptions systematically (§10.3).
6. The orphan-shell cluster is a **correlation across four rows**, computed from sheet links, `<main>` presence and token resolution. It is not proof of a single authoring decision, and `/gallery/` shows the set is not perfectly closed.
7. **No School defect is asserted and no School matrix row is created.** The School material is a bounded cross-project read for the purpose of settling a Cake row's classification, and it should be handed to the School lane rather than admitted here.
8. §14 **mutates `data-price` attributes in a live page and patches `HTMLElement.prototype.dataset`** to log reads. That is a counterfactual lab instrument, not a shipped state; the patch is installed before any page script runs, so it cannot miss an early consumer, and its own accounting is asserted (`getAttribute` calls = `dataset` reads + 6, the probe's snapshot) rather than trusted.
9. No production DOM, CrUX, Search Console, Yandex Metrica, analytics-admin or provider data was read. No legal, revenue, conversion or field-performance claim is made. Nothing was written to either product repository; both checkouts are clean.
