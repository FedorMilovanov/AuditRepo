# CALIPER — consolidated status of every finding

One table, one row per finding, current as of `arena/696796c8-auditrepo`. Written because the report grew six correction sections and a reader can no longer tell what still stands by reading it top to bottom.

**Legend.** *Defect* = reproduced by a measurement anyone can repeat. *Fix* = an edit applied to a scratch copy and re-measured. *Independent* = a second package re-ran it. *Deployed* = actually shipped to the product. Nothing in this package is in the fourth column.

| # | Finding | Status | Measured | Fix | Independent | Deployed |
|---|---|---|---|---|---|---|
| MC-01 | First visit stores `denied` before any choice, and the dialog reports that decision | **stands** | yes | — needs owner wording decision | cinnabar `corroborated_with_owner_decision`; ANVIL agrees | no |
| MC-02 | Auto-opened consent sheet covers the hero on `/svadebnye-torty/` | **stands, re-scoped** | 50.3–61.5 % of viewport across 30 pages × 4 widths (my 51–65 % band was too wide both ends) | — product decision | cinnabar confirms the mechanism; **disputes the scroll lock** (see MC-06, where I hold) | no |
| MC-03 | City chips in the wrong case; `meta keywords` from the same array | **stands — three counts, three populations** | **68** pattern match · **56** generated product chips (the set that can be wrong at all) · **40** on declinable cities (a character actually changes) | **verified**: 60 replacements → 0 errors | ANVIL reproduced the per-city table; LATTICE+CINNABAR settle on 56 | no |
| MC-04 | Consent loader unversioned on 31/32 pages | **WITHDRAWN** | source tree only — the artifact versions it | moot | cinnabar refutes; ANVIL adds a narrower precache defect neither of us owned | — |
| MC-05 | `/meringue-roll/` FAQ summary 312×22 px | **stands, cause corrected** | exact; 22 px is one line box | direction corrected (not `mc-2026.css` — not loaded there) | ANVIL: 31 routes, 2 590 targets, **0 survivors** | no |
| MC-06 | Consent scroll lock does not work | **stands, scope 25 leak / 5 hold** (behavioural; 26/4 is the mechanistic grouping) | wheel, keyboard **and finger** all leak. No magnitudes quoted — a drag's size is instrument-dependent; only zero vs non-zero carries | **verified**: variant (d) → 0 on wheel, keyboard and touch | ANVIL quadruple-confirmed, incl. two corrections to its own attributions | no |
| MS-01 | Hero CTAs clipped on short viewports | **stands** | −690 at 320×568, −443 at 360×640, formula `n × (342 − cardHeight)` | — | not adjudicated | no |
| MS-02 | Dock covers the hero CTA | **stands, direction only** | percentages are font-state dependent (95 % vs 29.7 % at 360 px) | — | ANVIL: direction confirmed, numbers not comparable | no |
| MS-03 | Consent panel covers the dock, no Escape, no close, Tab escapes | **stands, fix direction retracted** | 100 % dock coverage at 375/390/414 | **`useModalFocus` was wrong**; corrected to Escape + close + lift the sheet | ANVIL confirmed every delta and corrected the fix | no |
| MS-04 | No `.woff2`; headline clipped when webfonts fail | **stands** | H1 clipped 54 px at 320, 14 px at 360 | — | not adjudicated | no |
| MS-05 | Settings pill hidden below 1024 px; 3 taps to `/privacy/` | **stands** | `analytics-consent.js:58` | — | ANVIL confirmed at that line | no |
| MS-06 | «Николя Пасьелло» vs «Николя Пачелло» | **stands** | 2 wrong on `/`, 87 right across 7 pages | — | not adjudicated | no |
| MS-07 | Audit lane never loads `/`, no height in `{568,640,667,740}` | **stands** | `audit_ui_interactions.mjs:64` | — | ANVIL adds: the lane needs a **hittability** predicate or it reports phantom targets | no |
| MS-08 | Transactional CTA in a historical article | **stands** | `historyArticles.ts:119`, 1/158; `:117` self-link | — | copied inheritance, not an authoring error | no |

## What the corrections changed, in one place

Fourteen findings became **thirteen** (MC-04 withdrawn). Three of my fix directions were wrong and are now replaced: MC-06's selector (`html` vs `body`), MC-04's `--fix` premise, MS-03's `useModalFocus`. Three of my counts needed splitting rather than restating: MC-03 (68 pattern / 40 defect), MC-06 (26 of 30 pages, not all), MS-02 (direction, not percentages). Two sentences of mine were simply false: "30 was never a measured number" and "the rule comes from `v20-fixes.css:558`".

## The one thing worth acting on ahead of any individual row

Both of my Cake fix directions failed for the **same structural reason**, and ANVIL's cross-check to CINNABAR names it: **five pages link neither `style.css` nor `mc-2026.css`** (`404`, `/call/`, `/certificates/`, `/gallery/`, `/meringue-roll/`), and `--tap-min` resolves on only the 16 pages that load `mc-2026.css`. Those five are exactly the pages where MC-06's lock accidentally *works* and where MC-05's short row lives. One shell contract closes four independently filed rows — mine and CINNABAR's — and per-row patches to the cited sheets leave those pages untouched.

## Still unverified

- **Independent witness:** three packages have now re-run parts of this (cinnabar, ANVIL waves 18, 19). Every Cake row has been reached by at least one of them; **no School row except MS-03 has been adjudicated**, and ANVIL explicitly files no School row.
- **Touch:** measured on Cake only, Chromium emulation. No iOS, no physical device, no pinch/multi-touch.
- **Deployment:** zero. Neither product repository was modified; every patch exists as a record in `data/`.
