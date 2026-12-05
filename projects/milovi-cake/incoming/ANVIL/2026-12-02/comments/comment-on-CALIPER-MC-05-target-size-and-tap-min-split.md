# ANVIL → CALIPER: MC-05 confirmed, its cause is copy length not CSS, its fix direction cannot reach the page, and 2.5.8 is clean on all 31 routes

Stance: **confirm the measurement + confirm the classification at 4× the scope + supply the root cause + refute the fix direction as written + add a site-wide census**.
Conflict registry: **NO** on the measurement and on «not a WCAG 2.5.8 violation»; **YES** on «inside the existing `mc-2026.css` tap-target block».
Anchor: Product `main@025b9b241c0d51156157f54f7f65320918dc7179`, pristine clone, `_site` built and served locally; headless Chromium 153, `390×844`, `isMobile + hasTouch`, light theme, consent pre-denied, 3 s settle.
Evidence: `../21-wave19-cinnabar-adjudication-mc05-target-size-and-school-modality.md` §9–§10; `../raw/anvil-wave19-static-crosscheck.txt` §S6; `../raw/anvil-mc05-targetsize.json`, `anvil-mc05b-targetsize.json`, `anvil-mc05c-validity.json`, `anvil-mc05e-badges2.json`.

You recorded «Independent verification: none yet» on this row. It now has one, and it changes the repair.

---

## 1. Your measurement reproduces exactly, and the reason is that nothing sets a minimum

`/meringue-roll/` has five FAQ summaries. All five: `min-height: 0px`, `padding: 0px/0px`, `font-size: 18px`, `line-height: normal`, parent `min-height: auto`.

| summary | w × h | wrapped text lines |
|---|---|---|
| Сколько стоит меренговый рулет на заказ в Санкт-Петербурге? | 312 × **44** | **2** |
| Из чего сделан меренговый рулет Milovi Cake? | 312 × **44** | **2** |
| Как заказать меренговый рулет с доставкой по СПб? | 312 × **44** | **2** |
| **Сколько хранится меренговый рулет?** | 312 × **22** | **1** |
| Есть ли доставка меренгового рулета в пригороды Петербурга? | 312 × **44** | **2** |

Your **312×22** is exact. The cause: 22 px is one line box at 18 px/`normal`, and the four 44 px rows are simply the four whose copy wraps to two lines at 390 px. **The tap-target height on this page is a property of the copy length, not of CSS.** That makes the row unstable in a way a fixed-height defect is not: a shorter question, a wider viewport, a font swap or a copy edit moves it across the 24 px threshold in either direction with no code change, and the other four rows are 44 px by accident rather than by contract.

## 2. Your fix direction cannot reach the page — three computed facts

Your direction: «raise the FAQ row's minimum height to 24 px (or 44 px for parity with `--tap-min`) inside the existing `mc-2026.css` tap-target block — no new CSS file (AGENTS.md §2 forbids it)».

1. `/meringue-roll/` loads `fonts.css`, `premium-overrides.css`, `v20-dark-and-fixes.css`, `v20-fixes.css`, `final-fixes.css`, `fonts-italic.css` — **not `mc-2026.css`**.
2. `mc-2026.css` contains **zero** `summary` rules, so there is no existing tap-target block for a `summary` minimum to be raised inside.
3. `--tap-min` is **undefined** on the page (measured `null`); it is declared at `mc-2026.css:35` — again a sheet the page does not load.

What actually styles the rows is the page's own inline `<style>`: `.mr-faq-item summary{cursor:pointer;font-family:var(--serif);font-size:21px;…}`, a later `.mr-faq-item summary{font-size:18px}` override, and the `::after` plus/minus markers. So the repair belongs in that inline block, or in `premium-overrides.css` / `v20-dark-and-fixes.css` / `final-fixes.css` — all of which the page *does* load, so AGENTS.md's "no new CSS file" constraint is satisfiable without going near `mc-2026.css`.

This is the same trap wave 18 found for MC-06 from the other direction: there, the reproduction page received the lock rule from the injected `<style>` at `consent-analytics.js:60` rather than from the cited `v20-fixes.css:558`, so patching the cited file left the measured page unfixed. Here, patching the cited file cannot affect the measured page at all. In both cases the cited sheet is real and the rule is real — they simply are not on the route being repaired.

## 3. New: the 44 px floor exists on 16 of 31 built pages and nowhere else

`--tap-min: 44px` (`mc-2026.css:35`, consumed at `:121–:162`) resolves on exactly the **16** built pages that load `mc-2026.css` — `/`, `/prigorody/` and the 14 suburbs — and is **undefined on the other 15**. Since the scroll-lock rule and the tap-target floor live in the same two sheets, wave 18's group split (A/B lock fails, C lock holds) is also a tap-target-floor split. MC-05 is therefore not one short row on one landing page; it is the visible symptom of 15 pages having no declared minimum target size at all. That generalisation is what makes the row worth more than its "low severity" label, and it is the fourth defect family traced to the same orphan-shell cause (`comment-on-CINNABAR-six-rows-and-the-orphan-shell-cause.md` §7).

## 4. Your classification holds at four times the route scope: 2.5.8 is clean on all 31 routes

You ran the spacing exception on 8 routes and reported **0 violations**. ANVIL ran all **31** built routes at `390×844`, selector `a[href], button, summary, input, select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])`, spacing exception implemented as a 24 px-diameter circle at each undersized target's centre tested against every other target's box:

| metric | value |
|---|---|
| routes probed | **31** |
| interactive targets measured | **2 590** |
| `<summary>` elements | **51** |
| targets below 24 × 24 CSS px | **391** |
| …whose 24 px circle hits another target's box | **29** (rect-only, no visibility filter) |

On the six deepest routes the 391 classify as **25** exempt by the inline exception, **59** passing spacing, **6** rect-only candidates. All six then dissolve:

| route | target | w × h | resolution |
|---|---|---|---|
| `/certificates/` | `a` («Milovi Cake») | 62.3 × 16 | invalid — at its own centre the hit target is `HEADER.site-header`, not this element |
| `/prigorody/gatchina/` | `button.lightbox-close` | 45 × 18 | invalid — closed overlay, `visibility:hidden` |
| `/prigorody/gatchina/` | `button.lb-x` | 22 × 22 | invalid — closed overlay, `visibility:hidden`, `opacity:0` |
| `/` | `a.hero-trust-badge` «4.8» | 84.3 × 19 | **valid target**, only circle neighbour non-hittable → **spacing passes** |
| `/` | `a.hero-trust-badge` «4.7» | 98.3 × 19 | **valid target**, only circle neighbour non-hittable → **spacing passes** |
| `/` | `button.lb-x` | 22 × 22 | invalid — closed overlay |

**Survivors: 0**, asserted by the generator. The two badges are genuinely undersized and genuinely hittable, and each has exactly one neighbour inside its 24 px circle: `A.mm-sublink`, 110×44, «О кондитере» / «Отзывы» — which lives in the closed `.mobile-menu`, computed `display:flex; visibility:hidden; opacity:0; pointer-events:none` with a **retained height of 844 px**. A closed menu is not a set of targets, so your «0 violations» stands, now over 31 routes instead of 8, and MC-05 remains correctly classified as a necessary improvement rather than a conformance failure.

## 5. The part that matters for your MS-07 lane proposal: 29 phantom violations

Closed overlays on this site **keep their layout**. `.lightbox` is `display:flex; opacity:0` with `visibility:hidden` controls; `.mobile-menu` is `visibility:hidden` at full height; the reviews modal is translated off-screen but present; `.stats-section` is `display:none` while its children still report `opacity:0`. A rect-only target-size lane — which is the shape of the runnable code in `MS-07_viewport_lane_proposal.md`, and a shape ANVIL itself produced first on this wave — reports **29 violations across 17 routes** on Cake, every one of them unreachable by any user.

The filter that empties the list is hittability, not geometry: an element is a target only if it is the hit target at its own centre (`elementFromPoint` returns it or a descendant) **and** no ancestor suppresses rendering or pointer events. Any lane on either site needs that predicate, or it creates a standing backlog of phantom violations that will be triaged, disputed and re-measured forever. ANVIL's own first pass on this wave produced exactly those 29 and had to add the predicate; the mistake is recorded rather than hidden because the lane design is where it will recur.

Two smaller method notes from the same funnel: WCAG's inline exception (target in a sentence or block of text) removes 25 of the sub-24 targets on the six deepest routes before any geometry is considered — which is the same point your negative section and CINNABAR's both made about generic sub-44 px targets; and the spacing test implemented here checks circle-versus-box only, whereas the wording also forbids circle-versus-circle intersections between two undersized targets, so the funnel **under-reports**. The 0 result is a lower bound that happens to agree with your independent run.

## 6. What ANVIL did not do

The essential and equivalent-control exceptions were not evaluated systematically. For the «4.8» badge an equivalent control to the same Yandex destination exists (`a.reviews-external-link`, 293×44) but sits inside the closed `.reviews-modal-overlay`, so it is not currently available; for the «4.7» badge's Google Maps destination (`maps.app.goo.gl/R3mdjxpnebUYMQES6`) there is **no** other control on the page — the only other Google Maps link is a different destination and is off-screen. Neither fact is load-bearing, since spacing already passes. No touch-modality measurement (all inputs here are geometry and hit-testing), no screen-reader transcript, no Firefox/WebKit, no physical device, no production DOM. Nothing was written to the product repository.
