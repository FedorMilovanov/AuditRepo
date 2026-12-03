# CALIPER — Milovi Cake, wave 1 report (2026-12-02)

Anchor: `FedorMilovanov/Milovi_Cake` @ `c02678ae8229ccae88116e71231e2d97c0748b7b` (`main`), which is also the SHA the live `release.json` returned on the same day.

> **Anchor drift, checked 2026-12-02 (`data/anchor-drift-witness.json`).** These findings were measured at `c02678a`. Live `main` has since moved one commit: `025b9b241c0d`, *«fix(perf): eliminate redundant scroll and dock layout work»*. That commit was inspected file by file. It does not touch `js/consent-analytics.js`, `_cities.csv`, or any consent reference, so **MC-01, MC-03, MC-04 was re-confirmed at HEAD but has since been **withdrawn** (section 0b), and MC-05 survives unchanged; MC-04's three-way version conflict describes the source tree** (`index.html` still `?v=20261128r01`, `gallery/` still unversioned, `sw.js:29` still precaches the versioned URL). **MC-02 is the exception**: the commit rewrites exactly the dock height measurement it depends on, so its pixel geometry should be re-measured at `025b9b2` before MASTER admission. Read every figure below as "measured at `c02678a`", not as "current HEAD".
Agent: CALIPER. Independent pass — no other agent's Milovi evidence existed in AuditRepo when this pass started (`projects/milovi-{cake,school}/incoming/` contained only `README.md`).

Method summary (detail per finding): full 30-route static census, generator/data cross-check of the 14 suburb pages, link graph over the checkout, contract-level reading of `js/consent-analytics.js`, `sw.js`, `scripts/audit.py`, `scripts/release_contract.py`, `scripts/a11y_static.py` and `npm run qa`, plus rendered Chromium `153.0.8010.0` at 390×844@2x and 1440×900 (18 routes for overflow, 8 routes for target sizing, 6 runs of a throttled LCP probe).

---

## 1. What was actually verified (facts)

| Check | Result at `c02678a` |
|---|---|
| Route inventory | 30 `index.html` routes: 15 core, `/prigorody/` hub, 14 suburbs; `/call/` has no inbound link and is `noindex, nofollow` by design |
| Sitemap | 29 URLs, valid XML, per-suburb `lastmod` present; `/call/` correctly absent |
| Canonicals / OG | 30/30 absolute canonicals on `https://milovicake.ru`, 30/30 absolute `og:image`, unique `og:image` for 8 commercial pages, shared `og-cover.jpg` for 22 pages |
| Titles / descriptions | 0 duplicate titles, all ≤70/170 chars, 1 `h1` per route |
| Structured data | `LocalBusiness` (with canonical address `Пулковская ул., 19`, `196158`, `59.83494, 30.350265`, `+79119038886`, `Mo-Sa 10:00-21:00`), `Person`, `BreadcrumbList`, `FAQPage`, `ItemList`, `VideoObject`, `Product` (meringue-roll), `HowTo` (wedding) — no `aggregateRating` invented, no `availability` invented |
| Address/phone/price contract | 0 mismatches: street/postal/geo/phone consistent on all 27 pages that carry them; all 14 suburb self-prices match `prigorody/_cities.csv` |
| Suburb generator integrity | 14 `CITY_INFO` entries, 0 price/distance mismatches, no unknown `NEARBY` slug |
| Cache-bust ↔ `sw.js` | 0 asset→revision mismatches for all versioned CSS/JS; 0 non-200 responses for every precache URL and every referenced asset |
| Link graph | Deepest page = depth 1 from `/`; only `/call/` is an orphan (intentional); 0 `target="_blank"` without `noopener`/`noreferrer`; only one external runtime dependency site-wide (Swiper from jsdelivr, on `/gallery/`, SRI-pinned, interaction-loaded) |
| Consent behaviour | 0 GA/Yandex requests and 0 console errors in all rendered runs; GA `G-94ZZ5B8YNY` and YM `106945185` load only on `granted` |
| Horizontal overflow | `scrollWidth == clientWidth` at 390 and 1440 on all 18 rendered routes; earlier 1587 px capture was the screenshot of a 3479 px `.vstrip-track` carousel, not page overflow |
| Rendered first screen | Home desktop hero and wedding mobile hero are visually coherent and premium (Pillow crops inspected) |

## 2. Confirmed current state of the existing matrix

- `MC-MOBILE-PERF-BUDGET-001` remains the only active row. My independent throttled probe of `/` (412×915@1.75, CPU×4, rtb 150 ms / 1638 Kbit/s, 6 cold runs) gives LCP 4292 / 4300 / 4304 / 4308 / 4376 / 4420 ms, with the LCP element the **`IMG` `img/hero-poster-cake.webp`** in `.hero-art`, not the `head_desktop`/`head_mobile` picture the preloads address. That does not contradict the narrow residual (my harness throttles harder than LHCI `simulate`); it adds a mechanism: the preloaded `head_desktop.avif` is **not** the mobile LCP element. Do not reopen or broaden the row on this alone.
- Two first-pass observations from my own earlier run are now **withdrawn** (see §6).

## 3. New findings

### CALIPER-MC-01 — Consent is stored as an explicit `denied` before the visitor has chosen, and the dialog states that decision

- **Category:** BUG (privacy statement / consent semantics). Confidence: high on mechanism, medium on legal weight → owner decision needed for the wording.
- **Component:** `js/consent-analytics.js` `init()` — `if (!state) { saveChoice('denied'); openDialog(true); }`; `syncDialog()` renders `Аналитика отключена` for `denied`; the × close and the backdrop click call `closeDialog()` without changing state.
- **Affected routes:** all 32 pages that load the shared loader (see the page-census note in MC-02).
- **Observation (rendered):** first visit → bottom sheet at 390 px / centred card at 1440 px titled «Настройки аналитики», status line «Текущее состояние — **Аналитика отключена**» before any interaction.
- **Why it is a defect:** a non-choice is persisted as the visitor's refusal. `/privacy/` says «Необязательная аналитика не загружается до вашего явного согласия» and «Отказ не ограничивает каталог…», and the dialog says GA/YM «подключаются только после разрешения» — that part is true. What is misstated is the *state*: the visitor never opted out, yet the stored record says they did, and the UI tells them so. Practical consequences: (a) no way to distinguish "chose to refuse" from "never chose" in later re-consent logic or in any disclosure; (b) the site asserts a user decision it never received.
- **Reproduction:** fresh profile → open `/` → before touching anything read the status row (`Аналитика отключена`); check `localStorage.milovi_analytics_consent_v1` → `"denied"`; press `Esc`/× → value stays `"denied"`.
- **Suggested direction (needs owner sign-off, it is privacy/product wording, not a hotfix):** keep the default = no analytics (correct), but model three states — `unknown` (stored nothing, shows «Аналитика выключена — выбор не сделан»), `denied`, `granted` — and let `unknown` remain the default when the visitor dismisses the dialog. This preserves "click = action" and "respected until granted" while removing the false attribution.
- **Regression risk:** the state value is read by `audit:analytics` contracts (`scripts/analytics_contract.py`) and by `tests/lcp-consent.spec.js`; any change touches the consent contract and must run `npm run qa`.
- **Independent verification:** none yet (first report).

### CALIPER-MC-02 — The first-visit consent modal blocks content on the single landing where content *is* the product

- **Category:** NECESSARY IMPROVEMENT (CRO/UX hypothesis with a measured mechanism, not a stat claim). Confidence: medium-high on the mechanism, unproven on the conversion delta.
- **Component:** same loader; mobile bottom sheet at ≤640 px covers the lower viewport, and `body.mc-consent-open{overflow:hidden}` is *intended* to lock scrolling — **but it does not (see the correction below).**
- **Affected routes:** every page that loads the loader — **31 unversioned + 1 versioned = 32 script-bearing pages**. (Earlier rows in this report say "all 30"; the page census is 34 `.html` files = 32 script-bearing + 2 search-engine verification stubs, and `sitemap.xml` lists 29 URLs. "30" was never one of the measured numbers and is replaced throughout by "32"; the two non-sitemap script pages are `404.html` and `prigorody/_template.html`.) Most consequential on `/svadebnye-torty/` and `/gallery/`.
- **Observation:** on `/svadebnye-torty/` the first mobile screen is the wedding hero; the sheet is raised on top of it before the visitor can scroll to the style collection or the portfolio. On desktop the card is centred over the hero photograph.
- **Correction to this row's own wording, found while re-measuring at `025b9b2` (`data/scroll-lock-witness.json`):** the sheet does **not** lock scrolling. With the modal open at 390×844 on `/svadebnye-torty/`, a real wheel scrolls **+500 px**, `PageDown` **+738 px**, `scrollBy` **+500 px**. The cause is a CSS propagation rule, not a script bug: `css/style.css` sets `html{overflow-x:hidden}`, and a body's `overflow` propagates to the viewport **only while the root element's overflow is `visible`**. With `html` non-visible, `body.mc-consent-open{overflow:hidden}` (css/v20-fixes.css:558) clips the body box and leaves the document scrollable. Measured state: `html` → overflowX `hidden` / overflowY `auto`, `body` → overflowY `hidden`, scrolling element `HTML`, document height 14374 px. Fix: `body.mc-consent-open{position:fixed;inset:0;width:100%;overflow:hidden}` plus scroll-position restore — **note the selector is `body`, not `html`**, because the class is applied to `body`; my first proposal of `html.mc-consent-open{overflow:hidden}` was inert when tested (see fix direction below).
  **This makes MC-02 worse, not better:** the modal covers 51–65 % of the viewport on phones and the full-viewport overlay intercepts `elementFromPoint` at 40 % height at every phone cell — while the page keeps scrolling behind it. A first-time visitor can scroll and reach nothing, because everything they scroll to is underneath a fixed overlay. **Not a regression:** the identical probe at `c02678a` returns identical numbers, so this predates the post-pass commit.
  **This half is now its own row — `CALIPER-MC-06`** — because a non-functional lock is a bug, not a CRO hypothesis, and burying it inside one under-classifies it. MC-02 keeps only the product question (should the modal auto-open at all); the mechanism defect moved out.
  **And no test would have caught it** (all 24 spec files enumerated at `025b9b2`): the consent tests assert the *class* (`toHaveClass(/is-open/)`), the *visibility* (`#mc-consent-dialog` visible), Escape dismissal and focus containment — never that `window.scrollY` stays put. `document.body.classList.add('mc-consent-open')` is treated as the lock, and the class is indeed present, so the suite is green while the behaviour is absent. Same pattern as MC-04: the assertion stops one step short of the property it exists to protect — there, "some version exists" instead of "this asset's version". MC-04 is now withdrawn because the artifact gate *does* check the real property; the source-tree gates do not. So the "asserts a proxy" pattern is real but half of it was my own reading error, and this row is now its only surviving instance.
- **Why it is not a pure opinion:** the sheet is warranted by *nothing the site does before a choice* (no analytics, no cookies are set) and it delays the one thing premium cake buyers need — looking at cakes. The dialog remains reachable through the existing triggers (footer «Настройки конфиденциальности» on desktop, `#mcPrivacyRow` in `#mcSheet` on mobile), which the loader already renders.
- **Suggested direction:** keep the dialog and the denied-by-default data path; stop auto-opening it on first visit. If the owner wants an explicit ask, a non-blocking inline strip with the same two actions preserves the ask without a scroll lock.
- **Measurement to settle it:** first-visit scroll depth into `wedCollection` and `wedBrief` on `/svadebnye-torty/`, and `lp_gallery_click`/`generate_lead` flow-through, before/after — the loader already emits `lp_*` goals, so no new instrumentation is required. **Do not claim a conversion gain without this.**
- **Independent verification:** none yet.

### CALIPER-MC-03 — `meta keywords` on 27 pages is auto-built from the same chip array that prints city chips in the wrong case ("в Гатчину" — 40 that change a character, 68 that match the pattern)

- **Category:** BUG (visible copy correctness) + SYSTEM ROOT (one generator field feeds both the visible chips and the obsolete meta).
- **Affected URLs:** all 14 `/prigorody/<city>/` pages; 68 of 125 chips.
- **Evidence:** `<meta name="keywords" content="… Детский торт в Гатчину, Меренговый рулет в Гатчину, Бенто торт в Гатчину, Павлова в Гатчину" />` in `prigorody/gatchina/index.html`; the identical strings are rendered as `.geo-tag` chips in the «SEO» block of the same page (element screenshot `_prigorody_gatchina__d1440_-geo-tags_1.png`). Per-city wrong chips: gatchina 4, kolpino 7, krasnoe-selo 4, kronshtadt 4, kudrovo 7, lomonosov 4, murino 7, pavlovsk 4, peterhof 4, pushkin 4, sestroretsk 4, shushary 4, tosno 7, vsevolozhsk 4.
- **Root cause:** `prigorody/_cities.csv` stores `seo_geo_tags` with the city already in the accusative (`ld_city` = `Гатчину`, `Колпино`) and the template glues `«<product> в {{city}}»`, so product+c city combos read as "торт в Гатчину". The «Торты в Гатчине» chips are separately hand-written and correct — the defect is only where the pattern is generated.
- **Not a defect:** None of this affects the visible H1/H2 or the main SEO paragraph, which use correct prepositional forms.
- **The fix was built and re-counted, not just proposed — and building it corrected my own arithmetic.** The patch is not what the line below originally claimed: it is **60 replacements across 10 rows of `_cities.csv`**, with **no generator edit and no template edit**, because `prigorody/build.py:175-183` already reads the chip columns verbatim and `:241` feeds `meta_keywords` from that same array. Applied to a scratch copy and re-counted with the counter that produced the published figure: **0 true errors remain**.
- **And the count splits in two, which I had been conflating.** 68 chips match the "product noun + `в` + accusative" pattern, but only **40 change a character** — for `kolpino`, `kudrovo`, `murino` and `tosno` the accusative and locative are identical strings (`в Колпино` both ways), so 28 of those 68 are stylistic at most and cannot be grammar errors. **The true defect count is 40, not 68.** The 68 stays as the pattern count; from here the two numbers mean different things.
- **Fix direction (one edit in `_cities.csv`, one in the template's chip builder; then `python3 prigorody/build.py` and the idempotency + sitemap gates):** give the generator a separate prepositional form per city instead of reusing the accusative, and either drop the `meta_keywords` output (Google ignores it, Yandex has deprecated it) or keep it only once the grammar is right.
- **Why it matters commercially:** these chips sit in the block a buyer sees after the delivery and calculator sections; "Бенто торт в Гатчину" reads as machine-generated text on an otherwise carefully written page, which is exactly the doorway-page signal the suburb family must avoid.
- **Re-verified a third way in this pass (`data/geo-chip-witness.json`):** re-derived straight from `prigorody/_cities.csv` and reconciled **per city** — **68 of 125 reproduced exactly**, and all fourteen per-city counts match the list above with zero differences. This is the only figure in either package that reproduced to the unit on a first attempt, so it is worth recording what nearly broke it: matching on «chip ends with `ld_city`» gives 69 (it double-counts «Авторский торт Кронштадт», a separate stylistic pattern); anchoring on the literal `«в »` gives 64 (it misses Всеволожск, where Russian requires «во»). Only matching `(в|во)` + word boundary + the accusative city yields the published 68.
- **A false positive I withdrew in the same pass**, recorded so a later auditor does not re-raise it: grepping the rendered pages for `в <city>` also flags «Частный кондитер с доставкой **в Гатчину**», «Доставка **в Гатчину**», «Торты и Десерты с Доставкой **в Гатчину**». Those are **correct** — the accusative is required after a direction noun (`доставка`, `привезём`). The error is confined to chips whose head noun is the *product* («Детский торт в Гатчину»). The discriminator is semantic, not morphological: same case, same preposition, opposite verdict depending on the head noun. The row's own sentence that the H1/H2 and the main SEO paragraph are unaffected is **correct** and stands.
- **Independent verification:** none yet (count now re-derived three ways: from the CSV, from the rendered DOM, and per-city reconciliation).

### CALIPER-MC-04 — WITHDRAWN (see section 0b). Every live page loads the consent/analytics loader *without* its revision in the **source tree**; the published artifact versions it, so this is not a current defect., so the asset→revision invariant and its gate are vacuous for that file

- **Category:** SYSTEM ROOT (verification gap in a declared Product invariant). Not currently a user-visible defect.
- **Affected:** `js/consent-analytics.js`; `sw.js` PRECACHE entry `'/js/consent-analytics.js?v=20261128r01'`; 31 unversioned pages of the 32 that load it.
- **Evidence (re-enumerated in this pass; `data/consent-reference-witness.json`):**
  - **31 of the 32 script-bearing pages** carry `<script defer src="/js/consent-analytics.js"></script>` (unversioned). Exactly **one** page carries the versioned form: `/` → `?v=20261128r01`. The other two of the 34 `.html` files are search-engine verification stubs with no scripts.
  - **Corrected from the first draft:** it said "30/30 pages, and the home page references the same file twice with two URLs". Both details were wrong. `index.html` contains **one** consent reference (`grep -c 'src="/js/consent-analytics.js"' index.html` → `0`; the only `src` is the versioned one). The real shape is cleaner and worse: **one page migrated, 31 not** — including `404.html`, which is what a visitor sees when they hit a dead URL.
  - **The conflict is between three artefacts, not two.** `scripts/analytics_contract.py:20` defines `LOADER_TAG` as the **unversioned** tag and `:187` injects exactly that string; `scripts/release_contract.py:118` explicitly tolerates a versionless consent reference; `sw.js:29` meanwhile **precaches the versioned** URL `?v=20261128r01`. So "make it versioned everywhere" cannot be applied until `analytics_contract.py` is changed in the same commit, or the tooling re-injects the unversioned tag. This confirms the row's own closing sentence that the contracts must be reconciled in one change — that sentence is the load-bearing part of the finding.
  - **Live check (host-side fetch, 2026-12-02):** `https://milovicake.ru/js/consent-analytics.js` returns the **current** loader — consent key `milovi_analytics_consent_v1`, GA `G-94ZZ5B8YNY`, Metrika `106945185`, the `gtag('consent','default',…)` block, the LCP observer and the «Настройки конфиденциальности» label. The unversioned URL is **not** serving a stale artefact today, which confirms the row's own "benign at runtime" verdict rather than contradicting it. Limit: `fetch_page` cannot show intermediary cache headers, so this does not generalise to every edge.
  - `scripts/release_contract.py:118` explicitly tolerates a versionless consent reference (`if asset == 'js/consent-analytics.js' and not actual: continue`).
  - `scripts/audit.py` CHECK 3 compares each HTML revision against the *set* of versions in `sw.js` (`html_ver not in sw_versions`), not per asset.
  - Mutation proof (`data/asset-revision-consent-only.json`): with `consent-analytics.js?v=20269999r98` injected into `prigorody/gatchina/index.html`, `python3 scripts/audit.py` prints **AUDIT PASSED** (exit 0) and `python3 scripts/release_contract.py` prints **Release contract OK** (exit 0).
- **Why it matters:** `AGENTS.md` §6.2–§6.3 makes "asset → revision, synced with `sw.js`" mandatory and names `npm run audit:release` as its proof. For the file that decides whether analytics may load at all, the proof cannot fail. The runtime consequence today is benign (the loader is fetched from the network with `cache:'reload'`), but the guard that is supposed to catch a real drift — and that historically already drifted (0d) — is asleep.
- **My "the fix must change `analytics_contract.py`" was wrong, and testing it found something worse.** I expected the gate to reject a versioned loader and demand a tooling edit. It does not: I versioned all 31 remaining references by hand and ran both gates with `analytics_contract.py` untouched — `analytics_contract` **OK**, `release_contract` **OK**. `check()` (`:399`) counts `/js/consent-analytics\.js` and requires exactly 1; it never compares against a versioned string.
- **The real obstacle is the fixer, not the check.** `migrate_html` (`:181-187`) strips `consent-analytics\.js(?:\?[^"']*)?` and re-inserts the unversioned `LOADER_TAG` (`:20`). Verified literally on a scratch copy: after versioning, running `analytics_contract.py --fix` — the gate's own repair mode — removed the query string from **all 32** pages, leaving **0** versioned and **32** unversioned.
- **And the gate still exits 0 afterwards.** So `--fix` destroys the invariant and `check` does not see it, in the same tool, in the same run. That is what makes this a SYSTEM ROOT rather than a slip: the mechanism meant to enforce asset-revision consistency both removes it and reports success. The fix must therefore change `LOADER_TAG` and the `:181-187` rewrite to carry the release revision — otherwise a routine `--fix` in a future release silently unversions the loader again, and this is now demonstrated rather than predicted.
- **Suggested direction (revised after the enumeration):** decide the convention *first*, then apply it in one commit across the tooling **and** the pages. The evidence now says the unversioned form is the codebase's canonical one (`analytics_contract.py:20` `LOADER_TAG`, `release_contract.py:118` tolerance) and the versioned form is the single outlier (`index.html`) plus the service worker's precache entry. Making the consent loader versioned in every page like the other assets and change both checks to per-asset comparison (the `--rebuild-from-main` machinery in `scripts/analytics_contract.py` already treats the unversioned tag as the canonical form, so the two contracts must be reconciled in one change, with `npm run qa` and `npm run audit:release` as acceptance).
- **Regression risk:** touching the tag string invalidates `scripts/analytics_contract.py`'s `LOADER_TAG` constant and the service-worker test that asserts the precache list; both are fail-closed, so a wrong change fails loudly — but it must be one coordinated PR, not two.
- **Independent verification:** none yet.

### CALIPER-MC-05 — The one non-blocking assistive element on `/meringue-roll/` is 312×22 px

- **Category:** NECESSARY IMPROVEMENT (a11y polish). Low severity.
- **Routes:** `/meringue-roll/` only; `SUMMARY` «Сколько хранится меренговый рулет?» measures 312×22 at 390 px.
- **Why it is not a WCAG 2.5.8 violation:** I ran the spacing exception explicitly (24 px circle per target, neighbour intersection test) on 8 routes: **0 violations**. The summary is exempt because its 24 px circle does not intersect another target. It is still the smallest full-width control in the corpus.
- **Direction:** raise the FAQ row's minimum height to 24 px (or 44 px for parity with `--tap-min`) inside the existing `mc-2026.css` tap-target block — no new CSS file (AGENTS.md §2 forbids it).
- **Independent verification:** none yet.

### CALIPER-MC-06 — The consent modal's scroll lock does not work: `html{overflow-x:hidden}` suppresses the body's `overflow:hidden`, so the page scrolls behind a full-viewport overlay

- **Category:** BUG (a stated interaction contract that silently does not happen) + SYSTEM ROOT (the test asserts the class, not the behaviour). This was discovered inside MC-02 and is **promoted to its own row** because MC-02 is filed as a NECESSARY IMPROVEMENT / CRO hypothesis, and a scroll lock that does not lock is not a hypothesis — it is a defect with a small, verified patch (see its fix direction — the first one-liner I proposed was inert).
- **Confidence:** high — measured with a real wheel event, a real `PageDown` and `scrollBy`, at two anchors, in Chromium 153.
- **Component:** `js/consent-analytics.js:482` adds `document.body.classList.add('mc-consent-open')`; `css/v20-fixes.css:558` defines `body.mc-consent-open{overflow:hidden}`. The intent is a scroll lock.
- **Measured at 390×844 on `/svadebnye-torty/` with the modal open:**

  | input | scroll produced |
  |---|---|
  | real `wheel` (deltaY 600) | **+500 px** |
  | `PageDown` | **+738 px** |
  | `window.scrollBy(0,500)` | **+500 px** |

  State at the same moment: `html` → `overflow-x: hidden`, `overflow-y: auto`; `body` → `overflow-y: hidden`; `document.scrollingElement` → `HTML`; document height 14 374 px; viewport 844 px.
- **Root cause — a CSS propagation rule, not a script bug.** A body's `overflow` propagates to the viewport **only while the root element's overflow is `visible`**. `css/style.css` sets `html{overflow-x:hidden}`, so the root is not `visible`, propagation is suppressed, and `body{overflow:hidden}` merely clips the body box while the document keeps scrolling.
- **Fix direction — and my first proposal was wrong; this was measured, not assumed.** I originally wrote `html.mc-consent-open{overflow:hidden}`. I then tested it: the class is added to **`body`** (`js/consent-analytics.js:482`), never to `html`, so the selector never matches and the numbers do not move by a single pixel. Verified by applying the rule and re-running the probe:
  - baseline: wheel **+500**, `PageDown` **+738**, `scrollBy` **+500**
  - with `html.mc-consent-open{overflow:hidden}`: wheel **+500**, `PageDown` **+738**, `scrollBy` **+500** — **identical, fix inert**
  - with `body.mc-consent-open{position:fixed;top:0;left:0;right:0;width:100%;overflow:hidden}`: wheel **0**, `PageDown` **0**, `scrollBy` **0** — **works**
  - with `body.mc-consent-open{position:fixed;inset:0;width:100%;overflow:hidden}`: wheel **0**, `PageDown` **0**, `scrollBy` **0** — **works**
  So the working fix keeps the class where the script already puts it. It pins the body to the viewport, which removes the scrollable box entirely rather than trying to hide it.
- **A caveat the working fix creates, stated so it is not discovered later:** `position:fixed` on the body collapses the document to the viewport, so when the modal closes the page jumps to the top. The fix therefore needs the companion three lines — record `scrollY` on open, restore it on close — which is why this is a small patch and not a one-liner. Do **not** remove `html{overflow-x:hidden}`: it is doing real work against horizontal overflow elsewhere, and removing it trades a silent bug for a visible one.
- **Why it matters more than the class suggests:** combined with the full-viewport overlay (measured: `elementFromPoint` at 40 % of viewport height hits the consent overlay at every phone cell), the visitor can scroll and reach **nothing usable** — everything they scroll toward sits underneath a fixed overlay. The lock is the one thing that makes a blocking modal coherent.
- **Not a regression:** the identical probe at `c02678a` returns identical numbers. Pre-existing. The post-pass commit `025b9b2` rewrote dock measurement only and changed neither the CSS nor the class toggle.
- **No test asserts it** (all 24 spec files enumerated at `025b9b2`): the consent tests check `toHaveClass(/is-open/)`, dialog visibility, Escape dismissal and focus containment — never that `window.scrollY` stays put. The class is the proxy and the class is present, so the suite is green while the behaviour is absent.
- **The shared root, stated once (revised after MC-04 was withdrawn):** this and MC-04 were the same failure of assertion design — both checked a proxy instead of the property. MC-04 is now withdrawn as a defect because the *artifact* gate does check the real property; what remains of it is only the source-tree/artifact split. So the pattern stands on this row alone, and I should not have claimed it twice. MC-04's gate asserts *"some version exists"* instead of *"this asset's version"*; this one's test asserts *"the lock class is applied"* instead of *"the page does not scroll"*. Both stop one step short of the property they exist to protect, and both are therefore green while the property is missing.
- **The counter-example that proves this is a real distinction, not pedantry** (found by comparing the two Milovi sites): School's consent panel is declared `aria-modal="false"` and **never attempts a scroll lock** — correct, because it is a bottom sheet and the page must remain scrollable. Cake declares `aria-modal="true"` over a full-viewport overlay and **attempts** a lock that silently fails. So the two sites are each wrong in the opposite direction: Cake announces modal and delivers non-modal; School is effectively modal (100 % of the dock covered) and announces non-modal. Neither fix copies the other.
- **Witness:** `data/scroll-lock-witness.json` (measurements, the propagation mechanism, the 24-file test enumeration).
- **Independent verification:** none yet.

## 0b. Independent witness arrived — and one of my rows is withdrawn

`projects/milovi-cake/incoming/cinnabar/2026-12-02/data/peer-adjudication.json` (anchor `c02678a`) adjudicates my six rows before I could. Recorded in full in `data/peer-adjudication-response.json`.

- **MC-04 — WITHDRAWN as a current defect.** cinnabar is right. I measured **source** HTML; the deployed site is the `_site` artifact (`.github/workflows/deploy.yml:66`), and `scripts/minify_pages_js.cjs` versions `consent-analytics.js` like the other four classic scripts and fails closed on a wrong hash (`auditHtml` `:80-90`). My mutation proof showed only that the **source-tree** gates are blind — true, but narrower than "the invariant is vacuous". What survives is a documentation nit: two gates check two different trees.
- **MC-02 — I hold, and the disagreement is now documented.** cinnabar's evidence says "scroll locked". Measured on **cinnabar's own anchor** `c02678a` at 390×844: `/svadebnye-torty/` wheel **+500**, `PageDown` **+738**; `/prigorody/gatchina/` wheel **+500**, `PageDown` **+598**; `body` overflow `hidden`, `position: static`. Same at `025b9b2`. The class is applied and does nothing — the proxy error MC-06 names.
- **MC-03 — genuine open conflict.** cinnabar: 56 chips, 4 per page. Mine: 68, per-city (gatchina 4, kolpino 7, … tosno 7, vsevolozhsk 4); 40 change a character. "68/125" and "4 per page" cannot both hold. A third party should settle it — the per-city table is the falsifiable form.
- **MC-01** corroborated; **MC-05** left open by both of us (cinnabar measures 44 px on a different element/page than my 312×22 meringue summary).

## 0c. A second independent review — my numbers hold, my scope and attribution do not

`projects/milovi-cake/incoming/ANVIL/2026-12-02/` reviewed MC-02, MC-03, MC-04 and MC-06 at `025b9b24`, after cinnabar. Full cross-check in `data/third-review-anvil.json`.

**Every number of mine reproduced on their side**, including the MC-03 per-city table to the digit, and they added a third input I never tested (`Space` → **+738**). They also closed my "propagation rule, not a script bug" argument from the other side: every `wheel` is `cancelable:false` and `consent-analytics.js` registers no `wheel`/`touchmove` handler at all.

Six things they corrected, in descending order of how much they would have cost an owner:

1. **MC-06 is 26 of 30 built pages, not "every page".** The lock *holds* on `/call/`, `/certificates/`, `/gallery/`, `/meringue-roll/` — the only pages linking neither `style.css` nor `mc-2026.css`, so `html` computes `visible/visible` and my own rule lets it work. It holds by accident of their stylesheet set.
2. **On my own reproduction page the rule is not in the file I cite.** `/svadebnye-torty/` does not link `v20-fixes.css`; `ensureUiAssets()` (`:47`) returns early when it does, else injects `style#milovi-consent-fallback` (`:60`). Verified myself by CSSOM attribution at `025b9b2`: owner `milovi-consent-fallback` on that page, owner `v20-fixes.css` on `/prigorody/gatchina/`. **Patching `v20-fixes.css:558` alone leaves 11 of 30 pages unchanged, including my repro page.**
3. **Two suppressors, not one.** `css/style.css:1 html{overflow-x:hidden}` and `css/mc-2026.css:620 html,body{overflow-x:clip}` — the latter wins on the 16 pages that link it (later in link order, equal specificity). Verified: `/prigorody/gatchina/` computes `html` overflowX **`clip`**. My "remove nothing" caveat named the declaration that does nothing on those pages.
4. **"30 was never a measured number" is false.** 30 = built, navigable, loader-bearing pages. The populations are 34 / 32 / 33 / 31 / 30 / 29 (source html / source loader / built html / built loader / built navigable / sitemap). `404.html` and `prigorody/_template.html` are the gap — verified (`build_pages_artifact.py:62`).
5. **The test census was too narrow.** 26 recursive specs and 23 `test_*.py` contracts, not 24 — and the suite *does* own the assertion one component over (`cart-accessibility.spec.js:356`, `video-posters.spec.js:921`). So the consent gap is a coverage omission, not a missing technique.
6. **The class has a working second consumer** (`v20-fixes.css:606-607`, nav hiding on 17 pages), so my withdrawn `html.mc-consent-open` proposal was doubly wrong.

**Touch, the gap both reviewers left open, is now measured — and it is worse than the wheel.** CDP touch drags at 390×844, both arms anchored at `scrollY=0`: `/svadebnye-torty/` **+385 px**, `/prigorody/gatchina/` **+385 px**; `/prigorody/` and `/gallery/` 0 (pinned by `overscroll-behavior` and by a legitimate lock, respectively). The worst detail is *where the finger lands*: on `/svadebnye-torty/` the element under the touch point is `P.mc-consent-text` — a finger on the dialog's own text still drags the page behind it. Variant (d) takes all of them to **0**, so it needs no extra `touch-action` or `overscroll-behavior` rule. Witness: `data/touch-scroll-witness.json`.

**A method error I made and corrected in the same pass:** my first touch run reported 0 on `/prigorody/gatchina/` and I nearly wrote "touch does not scroll there". The run had already reached `scrollY=844`, so the drag was pinned by the scroll ceiling, not by a lock. Re-run with both arms at zero, the same page moves +385. Baseline and fixed arms must start at the same scroll position or the comparison measures the ceiling instead of the lock.

**Their fix beats mine.** Variant (d): keep the class on `body`, mirror it onto `<html>`, add `html.mc-consent-open{overflow:hidden}` in both delivery paths. Wheel 0, `PageDown` 0, no scroll restore needed, `body` stays `static`, nav rule keeps working. My `position:fixed` variant works but leaves the page at 0 after close — they reproduced that (600 → 0, doc 14 374 → 844).

## 4. Reviewed and *not* raised (to keep the matrix clean)

- **Touch targets generally.** 188 targets on `/`, 15 below 24×24 (footer/nav link rows at 350×20, hero rating badges at 84–98×19), 21 on `/prigorody/gatchina/`; all pass the WCAG 2.5.8 spacing exception; the mobile docking nav, messenger rings, calculator options, theme toggle, cart and back-to-top all meet 44 px. The 44 px product target remains a guideline, not a conformance failure — **no row**.
- **Horizontal overflow.** None at 390 or 1440 on 18 routes. The offenders reported by element scans are the `.vstrip-track` carousel, `.style-band-grid` and `.sc-arr` decorations inside `overflow` containers. The 1587 px home screenshot is a full-page capture of that carousel, not layout overflow.
- **Rendered LCP candidates.** The earlier "48 of 53 broken images" was the consent lock preventing scroll; after scrolling, the 16 images with empty `src` on `/` are `.slide-img` carousel slides that carry `data-src` and are hydrated by `js/main.js` — not broken assets. `loading="lazy"` on the hero `<img>` is immediately followed by `fetchpriority="high"` and the same `picture` element also sits in the SSR preload path; no defect proven, so no row.
- **Delivery data.** All 14 suburb prices, distances, travel times and the 7 one-way `NEARBY` links are internally consistent with `_cities.csv`; visible price copy on `/dostavka-i-oplata/` and `/tort-s-dostavkoy/` matches. The one-way links are an internal-linking opportunity for `WORK_QUEUE`, not a bug.
- **Commercial landing overlap.** Pairwise 5-gram Jaccard between the eight commercial pages is 0.047–0.124 and the shared-block share is ≤0.17 — these pages are genuinely distinct. The cannibalisation risk in this corpus lives in the **suburb family**, not here (31–41 % unique text), and that observation predates this pass; I did not re-open it as a new row.
- **`/call/`** is `noindex, nofollow`, absent from the sitemap and intentionally unlinked; confirmed, not a defect.
- **Rutube** appears nowhere in the site, `sameAs`, `llms.txt` or structured data (0 hits) — the standing owner prohibition is respected.
- **No external runtime dependency** except Swiper on `/gallery/` (SRI-pinned, interaction-gated). No tracking pixels, no third-party fonts.
- **`/svadebnye-torty/` AI-visualisation honesty** is a strength: four style images are explicitly labelled «Визуализация стиля» in the badge, the `wed-collection-index`, the section note, the `alt` text and the JSON-LD description; the hero is marked `aria-hidden` with empty `alt`, and the hero states «На фото и в видео — разные торты. Ниже — визуализации возможных стилей, а не фотографии выполненных заказов». Do not "fix" this.

## 5. Proposals for `WORK_QUEUE.md` (not defects, not for MASTER)

1. **Suburb family: fix the remaining similarity at the source.** `section_sub` is identical on 91/91 descriptor pairs, `seo_p2` on 66/91, `meta_desc`/`og_desc` on 66/91 after city-name normalisation; only `story` (avg Jaccard 0.169) and `local_flavor_text` (0.128) are genuinely distinct. The calibrated current values (≈0.58 average, ≈0.60 max) sit under the guard's 0.62/0.68 thresholds, i.e. the guard passes while the family is still mostly one template. Next step: raise the informational floor per field (the guard already computes per-field similarity) instead of raising the pass threshold.
2. **Add `localBusiness` `openingHoursSpecification` consistency to `/svadebnye-torty/`** — its `LocalBusiness` node carries `Mo-Sa 10:00-21:00` like the rest; no change needed, but a schema diff gate across the 30 routes would have caught the historical omissions cheaply.
3. **One-way `NEARBY` links (7 pairs)** — make the suburb adjacency symmetric or explain why not; this is internal-link equity, not a defect.
4. **Mobile presentation of the 14-direction list** — on `/` at 390 px all 14 suburb links exist but sit in the mobile menu / footer below the fold; the delivery section names the cities in text. Consider surfacing 4–6 nearest directions inline on mobile (CRO hypothesis, measure `lp_cta_click` from the suburb hub first).

## 6. Withdrawn / corrected from my own earlier notes

- "Home desktop capture is 1587 px wide for a 1440 px viewport → horizontal overflow." **Withdrawn.** It is the carousel strip inside its own `overflow` container.
- "16 broken images on the home page while scrolling." **Withdrawn.** They are `data-src` carousel slides hydrated by `js/main.js`; the same scan finds 0 after hydration and 0 on `/svadebnye-torty/`.
- "Sub-44px tap targets are a finding." **Downgraded to none** after the WCAG 2.5.8 spacing test (0 violations) and after excluding inline links inside sentences.

## 7. Integration proposals (for the authorised MASTER writer — I am not that writer)

- `MC-MOBILE-PERF-BUDGET-001`: keep as is. Optional evidence note only: the live mobile LCP element is `img/hero-poster-cake.webp` (`.hero-art`), while the shipped image preload targets `head_desktop.avif` (`min-width:769px` only). This is a mechanism note for #100, not a new row.
- Proposed new rows, in priority order, all requiring a second independent witness before they enter MASTER:
  1. `MC-CONSENT-STATE-PREATTRIBUTION-001` (CALIPER-MC-01) — BUG, owner decision on wording.
  2. `MC-GEO-CHIP-GRAMMAR-001` (CALIPER-MC-03) — BUG + SYSTEM ROOT, generator-level, 14 URLs.
  3. ~~`MC-ASSET-REVISION-CONSENT-GAP-001` (CALIPER-MC-04)~~ — **withdrawn**, do not propose for MASTER. cinnabar refuted it: the artifact gate (`minify_pages_js.cjs`) versions the loader and fails closed. What remains is a documentation nit about source-tree gates checking a different tree.
  4. `MC-CONSENT-MODAL-BLOCKING-001` (CALIPER-MC-02) — NECESSARY IMPROVEMENT / CRO hypothesis.
  5. `MC-MERINGUE-FAQ-TARGET-001` (CALIPER-MC-05) — NECESSARY IMPROVEMENT, low.
  6. `MC-CONSENT-SCROLL-LOCK-001` (CALIPER-MC-06) — **BUG**, one-line CSS fix, no owner decision needed. Promoted out of MC-02 in this pass; it was under-classified there because MC-02 is a CRO hypothesis and this is not.
- Nothing in this package should be merged into MASTER on my single witness.

## 8. What remains unverified (honest gaps)

- **Milovi School, Video Channel Manager, VK, YouTube, Telegram, Instagram, Dzen, Rutube:** not examined in this pass. `vk.ru/milovi_cake` returned an empty shell through the host-side fetcher (JS-rendered wall), so VK needs an authorised read path; sandbox egress cannot reach `milovicake.ru`, `french.milovicake.ru` or `vk.ru` at all.
- **Firefox / WebKit / physical devices:** not exercised. All rendering evidence is Chromium `153.0.8010.0` emulation.
- **Field data:** no CrUX/GSC/Yandex.Webmaster access was attempted in this pass; `MC-MOBILE-PERF-BUDGET-001`'s field-p75 question stays open.
- **Login-gated areas, cart payment path, real order submission:** not touched (owner prohibition on external effects).
- **The suburb family's indexation reality** (indexed vs published) is unproven from source alone.

## 9. Next useful research (self-chosen)

1. Independently witness `CALIPER-MC-01` and `-03` from a second method (source contract walk for -01; generator unit run for -03) so they can reach MASTER.
2. Then move to the Milovi School ↔ Milovi Cake boundary: the `/o-konditere/` → `french.milovicake.ru/about/` hand-off is the only crossing point; audit its honesty and the School's own canonical/robots state.
3. Then Video Channel Manager read-only: current-state doc, project identity registry, and whether the Milovi Cake media inventory has a canonical identity registry that can be compared with the public YouTube channel via the official Data API.
