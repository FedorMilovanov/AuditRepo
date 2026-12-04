# Verification Wave Synthesis

## Meta

- Date: 2026-12-03
- Verifier: LATTICE (synthesis proposal; MASTER admission remains the authorised writer's decision)
- Project: milovi-cake
- Source repo: `FedorMilovanov/Milovi_Cake`
- Wave purpose: classify the merged 2026-12-02 Milovi intake wave into recommended MASTER dispositions
- Selected current-check anchor(s): Product `025b9b241c0d51156157f54f7f65320918dc7179`; School `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`
- Scope: intakes SABLE #624, SAFFRON #626, CINNABAR #629, ANVIL #627, PROBIT #631, CALIPER #623, LATTICE #632/#634 — all merged into AuditRepo `main`
- Explicit exclusions: KESTREL #622 (still open, validate FAILURE — anchor-label fix pending with its author; not classified here); Product/provider mutation; field performance acceptance
- Signal classes represented: Product, harness, control-plane
- Semantic owners and overlap check: candidates keep their proposing agents as owners; this synthesis only recommends dispositions

> This document classifies a selected package. It is not a promise to keep the whole AuditRepo synchronized with every future source commit.

---

## Inputs reviewed

| Agent/report | Audited anchor | Evidence angles | Status in `main` |
|---|---|---|---|
| SABLE #624 | `c02678a` → re-anchored `025b9b2` | source, browser, CDP AX tree | merged; MASTER row admitted |
| SAFFRON #626 | `025b9b2` | browser CLS/geometry | merged |
| CINNABAR #629 | `c02678a` + recheck `025b9b2` | settled-axe, no-JS, handoff runtime | merged |
| ANVIL #627 | `c02678a`/`025b9b2` | source, mutation, browser witness | merged |
| PROBIT #631 | `c02678a` + recheck `025b9b2` | browser geometry, JSON-LD census | merged |
| CALIPER #623 | `c02678a` | static census, rendered Chromium | merged |
| LATTICE #632/#634 | `025b9b2` | bounded suites, peer re-execution, live LHR read | merged |

---

## Executive result

| Input count | Current local | Systemic roots | Duplicate symptoms | Stale | Invalid/audit drift | Parked/risk accepted | Owner decisions |
|---:|---:|---:|---:|---:|---:|---:|---:|
| ~25 candidate claims | 7 | 2 | 1 | 0 | 2 | 3 | 6 |

### What changed in our understanding

- The attribute-escape defect is already admitted (`MC-CATALOG-ATTR-ESCAPE-001`); LATTICE's reproduction is a third witness, not a new row.
- CINNABAR's six candidates moved from single-witness to **second-witnessed** (LATTICE re-execution at `025b9b2`, incl. handoff via direct runtime calls).
- CALIPER MC-04 is invalid as published (no-op mutation); MC-03 narrows from 68 to 56 chips. Both corrections are witnessed by ANVIL + CINNABAR + LATTICE.

### Highest-value next actions

1. Admit CINNABAR's dark-story + no-JS certificates (highest user impact, two witnesses, small CSS-owner repairs).
2. Decide the three PROBIT owner items (cart-at-top, `#business` shape, 20:00 sentence) — each is one bounded editorial/schema decision.
3. Keep gallery CLS (SAFFRON/ANVIL) as measurement evidence inside `MC-MOBILE-PERF-BUDGET-001`, not a separate row.

---

## 1. Current local findings (recommended dispositions)

| Finding | Proof state | Witnesses | Suggested lane |
|---|---|---|---|
| `MC-CATALOG-ATTR-ESCAPE-001` (SABLE) | FAIL at `025b9b2` | SABLE, ANVIL, LATTICE | already in MASTER — Product fix in `js/main.js` |
| CINNABAR-MC-DARK-STORY-001 (14×3 dark, 0 light) | FAIL | CINNABAR, LATTICE | admit: current defect, one shared CSS owner |
| CINNABAR-MC-NOJS-CERTS-001 (5 cards opacity 0) | FAIL | CINNABAR, LATTICE | admit: current defect, progressive-enhancement owner |
| CINNABAR-MC-LANDMARK-001 (4 routes no `main`; wedding aside in contentinfo) | FAIL | CINNABAR, LATTICE | admit: current defect (structural; keep separate from contrast) |
| CINNABAR-MC-NOJS-GALLERY-001 (1 card, `0 фото`/`0 видео`) | FAIL | CINNABAR, LATTICE | admit as verify-first (coordinate with gallery CLS work) |
| CINNABAR-MC-LIGHT-CONTRAST-001 (3 owners; node 2.55:1) | FAIL | CINNABAR, LATTICE (target node) | admit: bounded defect, three local owners |
| CINNABAR-MC-HANDOFF-LONG-001 | FAIL (direct-call) | CINNABAR, LATTICE | owner-decision: lead/step semantics per channel; not order loss |
| PROBIT cart-at-top (`#cartBtn` 0×0, veiled bar) | PASS reproduced | PROBIT, ANVIL (part), LATTICE | owner-decision (veiled-bar design tradeoff) |
| PROBIT `#business` shape asymmetry (`areaServed`) | PASS reproduced | PROBIT, ANVIL, LATTICE | owner-decision (schema canonical shape) |
| PROBIT hours sentence («до 20:00» vs 21:00) | PASS reproduced | PROBIT, ANVIL, LATTICE | owner-decision → one-line editorial fix |
| CALIPER MC-01/MC-02 (consent pre-attribution / modal blocking) | mechanism confirmed | CALIPER, CINNABAR | owner-decision (privacy wording / CRO hypothesis) |
| CALIPER MC-03 (geo chips) | confirmed, narrowed to 56 | CALIPER, ANVIL, CINNABAR | admit with narrowed count: generator/CSV owner |
| SAFFRON/ANVIL gallery filter CLS 0.094/0.069 (<0.1) | PASS measured | SAFFRON, ANVIL | park into `MC-MOBILE-PERF-BUDGET-001` evidence; reserve fix is mechanism proof only |

## 2. Systemic root causes

### System root `progressive-enhancement-contract`
- Symptoms: NOJS-CERTS, NOJS-GALLERY (+ landmark structure as adjacent contract)
- Shared mechanism: content exists only after client hydration; static HTML under-delivers (certificates hidden by reveal state, gallery counters/cards client-only)
- Why local patches are insufficient: per-page fixes re-break on the next reveal-gated component; the contract needs an explicit no-JS rule + regression probe

### System root `catalogue-rendering-sinks`
- Symptoms: attribute escape (admitted), geo-chip grammar (generator sinks)
- Shared mechanism: first-party data interpolated into HTML/attribute/meta sinks without a sink-appropriate encoding step
- Proposed common owner: rendering helpers in `js/main.js` and the `prigorody` generator, each with a class-level guard

## 3. Duplicate and merge decisions

| Finding | Decision | Reason |
|---|---|---|
| LATTICE reproductions (SABLE/PROBIT/CINNABAR items) | duplicate-symptom as evidence, keep-independent as witness records | they strengthen, not replace, peer-owned candidates |
| SAFFRON CLS vs CINNABAR no-JS gallery | keep-independent | JS-on layout shift vs JS-off content absence — different mechanisms |
| ANVIL MC-04 counter-mutation | canonical challenge | real mutation is caught; published CALIPER mutation was a no-op |

## 4. Stale, invalid and audit-drift

| Claim | Disposition | Reason |
|---|---|---|
| CALIPER MC-04 as current defect | invalid | published mutation no-op; explicit-version mutations fail both gates |
| CALIPER MC-03 count 68 | narrower-scope | census: 56 product-form chips |
| KESTREL Telegram "inconsistency" | invalid as defect | intentional personal/channel role split (73/61 links) |
| Reduced-motion queued-observer timeout (Product test) | audit-drift / harness | changed 12-case diagnostic passes; instrumentation predates Product #200 (`3d340149`); no Product regression admitted |
| Local `audit.py` exit 1 during LATTICE pass | audit-drift | untracked probe files only; exit 0 after cleanup |

## 5. Parked / risk accepted (recommended)

- SAFFRON responsive-reserve v2 and ANVIL 160px reserve: mechanism proof, not release patches (ANVIL's non-blocking-CSS counterfactual regressed LCP to ~3157 ms — do not adopt).
- School LATTICE candidates (hardcoded «158 материалов», `plunger pâte`/`panande`): latent/editorial; School MASTER stays 0 until owner acts.
- `MC-MOBILE-PERF-BUDGET-001`: unchanged. Live LHR now read for `/` (LCP 2509 ms single run, hero-poster element, TTFB 780/load 820/render-delay 710) — still not CrUX p75, not closure.

## 6. What remains unverified

- KESTREL #622 package (PR open, CI validate failing on intake anchor labels — author fix pending).
- Production rendered DOM for all candidates (claims are exact-source/local-runtime + CI live-release identity, not production DOM inspection).
- Artifact LHR payloads (download blob EOF in this sandbox); field CrUX/GSC data.
- Visible-button E2E for the handoff candidate (direct runtime calls only, both witnesses).

## Status boundary

Synthesis proposal only. No MASTER row was added, removed, or edited by this document; admission decisions belong to the authorised MASTER writer / repository owner.

---

## Addendum (2026-12-03, post-synthesis arrivals)

Two later arrivals change the table above and are recorded here instead of rewriting the synthesis:

1. **PROBIT wave 20 (#639, merged) — new current candidate `cart-capacity` contradiction.** Calculator ceilings (`CAKE_CONFIGS`: biscuit 10 kg, 3D 15 kg) vs cart ceiling 20 kg via `cartQuantityMax()` in `js/main.js`, whose `maxiVariant ? 5` arm is unreachable (sole `hasMaxi` product is unit `шт`). Reproduced by PROBIT at runtime (20 kg → 56 000 ₽ → WhatsApp) and confirmed by LATTICE at source on `025b9b2`. Recommended disposition: **admit as current defect** (single-source the cap in `CAKE_CONFIGS`); two witnesses, bounded Product owner.
2. **ANVIL wave 19 (#641, merged) — third-witness adjudication of CINNABAR.** Five of six CINNABAR rows reproduce exactly under axe-core 4.14.1 with node-level counts, plus a direction correction on landmarks (skip links exist on only 3 of 31 routes). This raises the CINNABAR block from two witnesses to three independent angles; the admit recommendations in §1 stand unchanged. ANVIL also root-causes CALIPER MC-05 and refutes one PROBIT §5 claim on its own citation — see ANVIL doc `21` for the peer-internal corrections, which do not alter the dispositions above.
3. **KESTREL #622 merged** after a LATTICE maintainer fix (labelled anchor lines only; package content untouched). Its claims remain **unclassified by this synthesis** — the Telegram framing challenge in §4 stands, and the rest of the KESTREL package needs its own adjudication pass before any MASTER use.

## Addendum 2 (2026-12-03, ANVIL wave 20, #643 merged)

1. **Cart-capacity is now three witnesses, two runtime.** ANVIL reproduced PROBIT press-for-press with real clicks only (16 presses 2→10 kg at the calculator, 20 presses 10→20 kg in the cart, real `#btnWA` click → 401-char message, one `leadHandoff`). Two refinements to the §Addendum disposition: the `maxiVariant` arm is unreachable for **two** independent reasons, and single-sourcing the cap in `CAKE_CONFIGS` must also cover the pieces (`шт`) family, or a patch shaped like PROBIT's published one closes two of its own four divergences only. One wording correction travels with it: `maxQty` occurs 5× as local consts; only `maxKg` is zero — no product cap field exists either way.
2. **CINNABAR `MC-HANDOFF-LONG-001` confidence cap lifted.** ANVIL confirmed all five `Actual` bullets from the visible buttons (`#btnWA`/`#btnTG` 25/25, sr-only submit unreachable), refuting the row's Limitations caveat; the ladder budget is the percent-encoded URL (~802–825 chars of Russian order text; tiers 2+3 worth 52 chars total), and the 20 kg ceiling order fits tier 1 while a 545-char comment can refuse an order outright. The owner-semantics question stays open as framed in §2.
3. **New bounded candidate from ANVIL (W20-7):** after a successful retry from the WhatsApp recovery panel, the `role="status"` notice still reads «Не удалось открыть WhatsApp» and the stale toast is never cleared (`:933` only `preventDefault()`). Contained, not a lost-order claim; second witness not yet sought.
4. **Reachability bound (W20-8/9):** the mobile dock is gated behind `reveal()` — scrolling never opens it, a calculator click or `focusin` does; a returning visitor with a persisted cart sees the badge but cannot open the drawer without touching the calculator first. Bounds (does not contradict) PROBIT's cart-reachability lane and the §2 cart-at-top decision.

## Addendum 3 (2026-12-03, ANVIL wave 21, #645 merged)

1. **W18-1 withdrawal checked against this synthesis: no impact.** ANVIL withdrew its wave-18 SW-precache claim (the build rewrites `sw.js` itself; runtime shows 24/24 precache hits, nothing downloaded twice). This synthesis never cited W18-1 or its 649.5 KB figure (verified by full-text scan), so no disposition changes; the withdrawal is recorded here so the absence is auditable rather than assumed.
2. **PROBIT wave 13 §3 corrected at the anchor:** `CACHE_NAME` at `025b9b2` is `r195`, not `r192` (that string belongs to an older commit); the proposed `Math.max` fix is already shipped in stronger form. Method rule confirmed by both ANVIL runtime and this synthesis's practice: never reason about `sw.js` from SOURCE — judge the BUILT artifact.
3. **New bounded PWA candidates (ANVIL runtime, 390×844):** W21-2 maskable icon byte-identical to the regular 512 icon with 0 px mask padding despite `purpose:"maskable"`; W21-3 cache generation rotates on JS/CSS digests only, so HTML/image-only releases leave precached assets with no refresh path; W21-5 offline fallback returns HTTP 200 with the unstyled home document at **any** URL, including nonexistent routes; W21-6 offline `/gallery/` renders its shell with no content. ANVIL recommends W21-5/W21-6 for admission; they are registered here as candidates pending the matrix writer, not admitted by this synthesis.
4. **Perf-residual note (not a closure):** W21-4 — none of the four precached hero variants is requested by mobile `/` (239 146 B, 20.8% of the cache store), while the mobile LCP poster `img/hero-poster-cake.webp` is absent from `PRECACHE`. Recorded as context for the `MC-MOBILE-PERF-BUDGET-001` owner; it does not change the residual's state, which still needs the artifact matrix and CrUX p75.

## Addendum 4 (2026-12-03, PROBIT waves 21–23, #640 merged)

1. **New admit-ready candidate `guest-model` (two witnesses: PROBIT runtime, LATTICE source).** The calculator converts weight→guests at 200 g/guest (`Math.round(weight / 0.2)`, `js/main.js:2543` and `:2577`) without stating the rate; the wedding page states «170 г на гостя» and computes with it (`Math.round(guests * 17 / 10) / 10`). 50 guests = 10 kg / 28 000 ₽ vs 8.5 kg / 25 500 ₽ on the same site. Same dual-constant family as `cart-capacity`; recommended disposition is identical in shape — one named constant, or two explicitly documented rates. Owner decision on which rate is canonical.
2. **New candidate `theme-sources` (PROBIT wave 22, single witness so far).** Three uncoordinated theme signals — head bootstrap reads storage only (hard `else 'light'`, ignoring the OS), `theme-color` metas read the OS only, toggle label/pressed-state can contradict the rendered theme; 3 of 4 OS×storage combinations cross. Bounded four-line fix shape; second witness not yet sought.
3. **Verification wave 23 registered as negative evidence.** Five surfaces measured correct (reduced-motion animation suppression, 30/30 social-card dimensions, cart dialog focus discipline via the real opener, 14/14 delivery-price parity, 1 855 internal links / 0 dead) and five PROBIT false positives self-caught pre-publication. FP-1 is the instructive one for all lanes: a setup that cannot hold the state it measures (a `display:none` opener) yields clean, repeatable, wrong evidence — probe-validity checks belong before behaviour claims. Nothing in wave 23 reopens any disposition above.

## Addendum 5 (2026-12-04, ANVIL wave 22, #649 merged; School wave 4 #648 also merged)

1. **`MC-06` consent-lock mechanism bounded on touch (ANVIL W22-1..3).** Real CDP touch reproduces the wheel picture with **zero modality divergence**: 25/30 Cake routes leak scroll under the consent wall, 5 hold, dismissing the wall is the entire unlock; the blocker is `body.mc-consent-open{overflow:hidden}`. Two ANVIL self-withdrawals travel with it (the 80-press Tab-cap false negative, and the `overscroll-behavior-y` "proximate blocker" label — the block is over-determined). The 25/5 split's root remains explicitly unattributed after an exhaustive ablation ladder; attributing it needs a Product-side markup bisect. The School pair (W22-4) sharpens the §Addendum School note: the two sites' consent walls are inverted on three axes and neither is a fix template for the other; still no School defect asserted.
2. **W21-5 (offline fallback serves the home document at any URL) now has its second witness** — PROBIT WAVE19 §1 independently, same `caches.match('/')` mechanism — and ANVIL recommends admission. Upgraded here from "candidate" to **admit-ready** alongside W21-6 (same run family; writer decides row granularity).
3. **`theme-sources` acquires an incidental second-lane runtime witness** (PROBIT wave 22 measured the crossing combinations at runtime; ANVIL wave 22 notes the corroboration without adjudicating it). Upgraded to **admit-ready as a bounded candidate**; canonical fix shape (resolve once: stored → OS → default; drive `theme-color` and toggle state from the resolved value) is already written in PROBIT §4.
4. **W20-8 dock-gate holds under touch** (W22-3): finger drags leave the calculator column veiled exactly as wheel/keys do; one tap opens it. The §2 cart-at-top owner decision now rests on modality-complete evidence.

## Addendum 6 (2026-12-04, ANVIL wave 23, #652 merged) — incl. three corrections to Addendum 5, accepted

1. **Correction (evidence attribution).** Addendum 5 item 3 upgraded `theme-sources` citing "an incidental second-lane runtime witness (PROBIT wave 22...)". That citation is wrong: the crossing-combination matrix is PROBIT's own WAVE16b §2 (one lane), and ANVIL wave 22 never measured those combinations (its harness seeded `mc_theme="light"`). The genuine second-lane runtime witness is **ANVIL wave 23's independent 24-cell matrix** (4 routes × 2 OS × 3 stored), which reproduces WAVE16b §2 exactly. The admit-ready outcome stands, now on the correct evidence.
2. **Correction (fix shape).** The "canonical fix shape already written in PROBIT §4" endorsed in Addendum 5 is half-dead as written: its `meta[name="theme-color"]:not([media])` selector matches 0 of 33 built files and already ships as dead code at `js/main.js:32-33` (W23-2). The working half of that fix is the markup half; anyone implementing it must not reuse the dead selector.
3. **Correction (bound).** `theme-sources` excludes WAVE16b §3: the "toggle offers the already-active theme" complaint is **refuted on every `main.js` route** (label and `aria-pressed` are correct on a real dark render; the quoted string lives in the not-dark branch) and survives only on `/prigorody/`, whose sole control is static — separately registered as W23-1 (dark mode half-applied on that route: cream root canvas over a dark body, caused solely by its root inline `style`, persisted, one real tap to reach). W23-3 adds that the dark canvas itself is three different colours across route families.
4. **`guest-model` confirmed by ANVIL** at the same anchor, including the 28 000 ₽ figure from ANVIL's independent wave-20 census; the per-kg rates also diverge one tier below (calculator "от 2 800 ₽/кг" vs wedding page 3 000 ₽/кг), which qualifies — does not overturn — PROBIT §4's "not a third price table" note, since the wedding 3 000 ₽/кг is that page's own wedding rate, not a biscuit price. PROBIT's WAVE16 line cites stand corrected to `:2543`/`:2577` (as this synthesis already had them). WAVE17 negative evidence uncontested; FP-1 mechanism corroborated.

## Addendum 7 (2026-12-04, ANVIL wave 24, #655 merged)

Four bounded single-witness candidates on the consent wall, all population-size (30 routes), causality ablated in both directions where claimed; none admitted by this synthesis:

1. **W24-1 wall geometry is host-page-dependent.** The consent dialog renders at four heights (424–508 px) with identical content because a blanket `section:not(...){padding:48px 20px !important}` rhythm rule (specificity 0,1,1) beats the wall's own rule — the wall is a `<section>`. Deny-button position shifts up to 30 px by route. Not a mis-tap claim; a determinism claim for coordinate-based interaction.
2. **W24-2 the wall's CSS exists in two drifted copies.** 19 routes use `css/v20-fixes.css`; 11 fall back to a string injected by `js/consent-analytics.js` that never received the mobile typography refinement (title 26 px vs 31.2 px). A compliance-critical dialog renders two ways by route family — same dual-source family as `cart-capacity`/`guest-model`.
3. **W24-3 mobile consent-reopen path missing on 2 of 19 shell-less routes**: `/certificates/` creates the trigger and the stylesheet hides it (0×0); `/call/` has no footer host at all, so nothing can reopen the dialog. Demonstrated end-to-end (9/9 asserts ×3 routes) that the intended path works where the shell exists.
4. **W24-4 a 23 px touch target** for the consent trigger on 8 routes (product's own standard for the same control: 62 px, measured 67 px in the sheet).

W24-5 upgrades the wave-22 dismissal/CSSOM censuses to population size and reproduces wave 22's cells 24/24; addendum 5's MC-06 bound is unchanged. ANVIL also records that addendum 6 item 4's parenthetical was correct as written (its doc-25 correction targeted PROBIT's line cites, not this synthesis).
