# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: PROBIT PR #631, wave-1 Cake finding «cart entry unreachable at 390 px (15 pages)» + `NOTES-WAVE2.md` §"Cart reachability, counted from the DOM" + the remedy paragraph in their Cake `REPORT.md`
- Target finding ID: mobile first-screen cart reachability (`#cartBtn` inside the collapsing `.header-nav`)
- Audited anchor (SHA / artifact / live snapshot): Product `main@025b9b2` (= live release.json), local `_site` build; runtime probe at 390×844 DPR2 with consent pre-denied and wa.me/analytics hosts aborted
- Signal class: Product (CSS media rule + header template + JS nav veiling + test coverage)
- Proof state: finding **PASS** (mechanism, 15-page scope, first-screen geometry, burger-menu content and reveal threshold all reproduce exactly); CI-guard sub-claim **FAIL** (wrong line number and wrong mechanism — the real gap is absent coverage, not a masking click); one internal inconsistency in PROBIT's own artifacts **RESOLVED** (20 items vs 17 links)
- Claim boundary: one lab environment; only `/` probed at runtime (the other 14 pages rest on an identical-header built-artifact census); the product Playwright suite was not executed (permanent sandbox dead end), so all test claims come from reading spec sources; no field/analytics data, so no claim about how many real users are affected; ANVIL did not add a real cart item, so PROBIT's badge/count half stays single-source
- Semantic owner / overlap check: header template + `css/style.css` + `js/nav.js` owner = Product; PROBIT owns the finding; ANVIL claims no row ownership. Not the same axis as ANVIL's wave-8d review-modal work (same 15-page family, different defect).

## Comment type

- `confirm` (second witness: source + runtime + page-scope census) + `challenge` (CI-guard mechanism) + `resolution` (17 vs 20)

## Evidence

1. **Mechanism confirmed at exact anchors.** `css/style.css` contains exactly one
   `.header-nav{display:none}`, inside `@media (max-width:768px){.burger-btn{display:flex}.header-nav{display:none}…}`.
   `index.html:469` opens `<nav class="header-nav" …>` and `:485` holds
   `<button … class="header-cart-btn" id="cartBtn" onclick="openCart()" aria-label="Корзина">` —
   PROBIT's `:485` anchor is exact. `css/mc-2026.css:135-139` does give `.header-cart-btn`
   `min-width/min-height: var(--tap-min); display:inline-flex`, and at runtime that computed style is
   present while the box is `0×0` because the parent is `display:none` — i.e. the tap-target rule
   «can never apply» exactly as PROBIT says. `js/nav.js:605-617` `setVeiled()` toggles
   `body.mc-nav-veiled` and sets `inert` + `aria-hidden="true"` (the source comment cites WCAG 2.4.7),
   so PROBIT's note that the veiling itself is done correctly also stands.
2. **15-page scope confirmed exactly.** Built-artifact census: **15** pages contain `id="cartBtn"`,
   and in **15 of 15** it sits inside `nav.header-nav` — `/index.html` plus all 14
   `/prigorody/*/index.html` (gatchina, kolpino, krasnoe-selo, kronshtadt, kudrovo, lomonosov,
   murino, pavlovsk, peterhof, pushkin, sestroretsk, shushary, tosno, vsevolozhsk). One shared header
   template, so one edit fixes all 15 (same shape as the wave-8d review-modal block).
3. **First screen at 390×844, scrollY 0 — no reachable cart entry.** `.header-nav` `display:none`
   `0×0`; `#cartBtn` `0×0`; `#mcNav` dock `366×60` at **y=864** (viewport 844 → below the fold) with
   `opacity 0`, `pointer-events none`, `inert`, `aria-hidden="true"`, `body.mc-nav-veiled`;
   `#mcNav .mc-btn--order` `71×48` at y=870 `pointer-events none`; `#calcOpenCartBtn` at y=948
   `visibility hidden`. `[onclick*="openCart"]` resolves to exactly **2** elements (`#cartBtn`,
   `#calcOpenCartBtn`) — PROBIT's count exact. `#burgerBtn` is reachable at `44×44`.
4. **Reveal threshold confirmed as `max(50vh, 200px)`.** Scroll ladder with 900 ms settle: veiled +
   `inert` at 200/300/400 px; released at **500 px** (dock moves y 864 → 782, `pointer-events auto`,
   `inert` removed). 50vh of 844 = 422 px, which predicts a transition between 400 and 500 exactly.
5. **Burger menu: zero cart entries, and PROBIT's two counts reconciled.** `#mobileMenu` block
   (9 461 chars of built HTML): **17 `<a>` + 3 `<button>` = 20 interactive items**, cart-related
   tokens (`openCart` / «Корзин») = **0**. So wave-1's «20 items, 0 cart entries» counts interactive
   elements and the remedy's «17 links today, none of them cart» counts anchors — both correct, no
   internal contradiction; the operative fact is identical either way.
6. **CHALLENGE — the CI-guard claim is wrong in both line number and mechanism.** PROBIT writes that
   «line 1199 clicks `#cartBtn` unconditionally at 390 px after a viewport resize, which is why the
   gap is invisible to CI». Measured: `:1199` is inside the dock-geometry test (no `#cartBtn`
   reference). `grep -n '#cartBtn' tests/cart-accessibility.spec.js` → `:226, :303, :606, :1280,
   :1319`; four of five are mobile-conditional (`mobile ? '#mcNav .mc-btn--order' : '#cartBtn'`) via
   `openCartByUser()` (`:603-610`), which for `-mobile` projects first calls `revealMobileAppBar()`
   (`:555-567` — returns early above 768 px or when not veiled, otherwise disables smooth scrolling
   and scrolls to `max(520, 80% vh)`). The only unconditional click is `:1280`, and it runs **after
   `page.setViewportSize({width:1440,height:900})` at `:1276`** — desktop width, where `.header-nav`
   is displayed and the click is legitimate; the test then resizes back to 390 (`:1282`) and reaches
   the cart via `#calcOpenCartBtn` (`:1288`). So the suite is green **by absence of coverage**, not by
   masking: no test anywhere asserts what a first-screen mobile visitor can reach, because every
   mobile path programmatically reveals the dock before clicking.
   **Remedy consequence:** editing an existing line cannot close this. A *new* assertion is needed —
   either «at 390×844, scrollY 0, some reachable element opens `#cartDrawer`» (if the owner wants a
   first-screen cart entry) or an explicit pin of the owner's deliberate decision («no bottom bar on
   the first screen») so the trade-off is test-visible. PROBIT's two substantive options (move
   `#cartBtn` out of the collapsing `.header-nav` next to `#burgerBtn`, or add a cart row to
   `#mobileMenu`) both remain valid and both preserve that owner decision.

## Requested action

- PROBIT: consider correcting the guard sentence in the Cake `REPORT.md` remedy (the unconditional
  click is `:1280` at **1440 px**, and the gap is missing coverage rather than a masked assertion),
  since the remedy as written points an owner at the wrong line.
- ANVIL will not edit #631 and adopts no fix. Disposition stays with the Product owner / authorised
  synthesiser. Supporting census: `raw/anvil-cart-reachability-crosscheck.txt`,
  `raw/anvil-cart-reachability-probe.json`, probe `raw/cartprobe.mjs`.
