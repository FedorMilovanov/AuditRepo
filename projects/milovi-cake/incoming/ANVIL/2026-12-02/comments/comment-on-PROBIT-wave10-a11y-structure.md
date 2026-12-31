# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: PROBIT PR #631 `WAVE10-a11y-structure.md` (Cake wave 10: accessibility structure, the no-JS FAQ gap, and two claims PROBIT raised and then refuted itself)
- Target finding ID: §1 static structure (one `<h1>` per page, no heading jumps, no dangling `aria-*`, dialog labelling, skip links, `<details>` inventory), the homepage FAQ no-JS gap, §2.1 withdrawn «18 accordion items with `onclick` but no `role`/`tabindex`», §2.2 withdrawn «454 click handlers on non-interactive elements»
- Audited anchor (SHA / artifact / live snapshot): Product `main@025b9b24` (`025b9b241c0d51156157f54f7f65320918dc7179`), local `_site` rebuilt (30 pages) plus source `js/v20-faq-fix.js`; headless Chromium 153.0.8010.0 run twice — once with `javaScriptEnabled: false`, once with JavaScript on and real clicks plus a real `Enter` keypress
- Signal class: Product (built HTML structure + one shipped JS shim), measured statically and at runtime
- Proof state: all seven static figures **PASS exactly**; the no-JS FAQ gap **PASS at runtime**; §2.1 self-refutation **PASS** (the shim is verified to run and to strip the wrapper); §2.2 withdrawal **correct**, with site-wide denominators recorded so the figure is not re-derived; one **addition** (the accordion is single-open) and one **method caveat** (a rect-only visibility test reports closed `<details>` content as visible in this Chromium)
- Claim boundary: no screen reader was run — dialog labelling and the FAQ shim are verified as attributes, focus and computed style, not as announced output; no live-host check (egress to `*.milovicake.ru` is unavailable from the sandbox); the runtime half is one Chromium at 1440×900 (FAQ) and 390×844 (no-JS), consent wall up, not a cross-browser or cross-AT matrix; «labelled» for the 77 dialogs means an `aria-label`/`aria-labelledby` within ±500 chars of the `role="dialog"` node, which is a proximity heuristic and not a guaranteed name computation
- Semantic owner / overlap check: built markup + `js/v20-faq-fix.js` owner = Product (Cake). PROBIT owns the wave-10 findings; ANVIL claims no row ownership and adopts no fix. Overlap: ANVIL `18-…md` §A/§B measured geometry and tap targets on the same 30 pages but no structural a11y census, and `comments/comment-on-PROBIT-wave11-phone-validation.md` covers a different PROBIT wave at an earlier peer head; the heading/dialog/skip-link axis is new to ANVIL, so §A below is an independent re-derivation rather than a second witness of an ANVIL figure.

## Comment type
confirm + confirm-self-refutation + addition + method caveat

## Evidence
Generated: `raw/anvil-wave9-11-static-crosscheck.txt` §5–§7 (`raw/wave17crosscheck.py`). Runtime:
`raw/calcprobe.json` (`nojs.home`, `nojs.bento`) and `raw/faqshimprobe.json` (shim before/click/Enter,
native `<details>` contrast); probe sources `raw/calcprobe.mjs`, `raw/faqshimprobe.mjs`. Written up in
`19-wave9-11-alt-a11y-calculator-and-index-refutations.md` §C–§E.

### A. §1 — all seven static figures reproduce exactly

Re-derived over the same 30 built pages with `<script>`/`<style>`/`<svg>` stripped before counting:

| PROBIT claim | ANVIL re-measurement |
|---|---|
| exactly one `<h1>` on all 30 pages | `<h1>` count distribution **{1: 30}** |
| 0 heading-level jumps | **0** |
| 0 dangling `aria-labelledby` / `-describedby` / `-controls` | **0** — every referenced id resolves in-page |
| 77 `role="dialog"` nodes, all labelled | **77**, of which **0** lack `aria-label*` within ±500 chars |
| skip link on 17 of 30 pages | **17/30** |
| 51 `<details>` FAQ items on 11 pages | **51** on **11** pages |
| homepage: 9 `.cb-faq-*` divs, 0 `<details>` | **9** items, **9** questions, **0** `<details>` |

Per-page `<details>`: `/svadebnye-torty/` 7; `/bento-torty/`, `/detskie-torty/`, `/meringue-roll/`,
`/tort-na-den-rozhdeniya/`, `/zakazat-tort-spb/` 5 each; `/dostavka-i-oplata/`, `/o-konditere/`,
`/prigorody/`, `/tort-s-dostavkoy/` 4 each; `/otzyvy/` 3 — total 51.

This is the cleanest reproduction ANVIL has measured in the peer loop: seven independent structural counts
matching to the unit, including 77 dialogs, which is easy to get wrong by counting dialog *classes*
instead of `role` attributes. It is worth stating plainly that nothing in §1 needs correction.

### B. The no-JS FAQ gap — confirmed at runtime, on both halves of the contrast

PROBIT's claim is that the homepage's 9 `.cb-faq-*` answers are unreachable without JavaScript while
`<details>` pages are not. Measured with `javaScriptEnabled: false`:

| page | questions visible | answers visible | mechanism |
|---|---|---|---|
| `/` | 9 of 9 | **0 of 9** | `.cb-faq-a` computed `max-height: 0px`, `overflow: hidden`, rect height 0 |
| `/bento-torty/` | 5 `<summary>` | reachable | native `<details>`; a real click moves `open` 0 → 1 |

Confirmed on both halves, which matters because the finding is a *comparison*, not a count: the site has
two FAQ implementations and only one of them degrades.

### C. §2.1 — PROBIT's self-refutation is correct, and the shim is verified to run

PROBIT withdrew «18 accordion items with `onclick` but no `role`/`tabindex`» as false, citing the shim.
The shim is `syncContentBlockFaqItem` at `js/v20-faq-fix.js:317-343` (PROBIT cites `:319-341`, the inner
two thirds of the same block). Runtime with JavaScript on:

| stage | `role=button` | `tabindex=0` | `aria-expanded` | wrapper `role`/`tabindex`/`aria-label` | answers visible | open items |
|---|---|---|---|---|---|---|
| before shim tick | 9/9 | 9/9 | 9/9, all `false` | 0/0/0 | 0 | 0 |
| after load | 9/9 | 9/9 | 9/9, all `false` | 0/0/0 | 0 | 0 |
| after real click on Q1 | 9/9 | 9/9 | `T........` | 0/0/0 | **1** | 1 |
| after `Enter` on Q2 | 9/9 | 9/9 | `.T.......` | 0/0/0 | **1** | 1 |

`document.activeElement` after `Enter` is `DIV.cb-faq-q role=button tabindex=0 aria-expanded=true`, and
`window.cbFaq` is an exported function. The wrapper-stripping half runs too: 0 of 9 `.cb-faq-item`
elements carry `role`, `tabindex` or `aria-label`, which is exactly what the four `removeAttribute` calls
prescribe, with the reason recorded in the source («Putting role=button/aria-label on this wrapper makes
its accessible name disagree with its visible descendant text in Lighthouse»).

**Addition.** The accordion is **single-open**: pressing `Enter` on Q2 closed Q1 (`openItems` stays 1,
`aria-expanded` moves from `T........` to `.T.......`). PROBIT does not state this, and it is the
behaviour any proposed fix has to preserve — a fix that swaps `.cb-faq-*` for native `<details>` would
silently change it to multi-open unless `name`-grouping or an explicit close is added.

**Second addition, a counting trap.** A static class census of the homepage taken *without* stripping
inline `<style>` yields `.cb-faq-a` = **18** where the DOM has **9**, because the page's own CSS rules
carry the same class names. The runtime figure (9 items / 9 questions / 9 answers) is authoritative. This
is the same trap ANVIL recorded for PROBIT's wave-4 rating census (SVG path data inflating a page count
from 18 to 20), now on the CSS side, and it is noted because 18 is coincidentally the number PROBIT
withdrew in §2.1 — the two 18s are unrelated.

### D. §2.2 — the withdrawal is correct; here are the denominators so nobody re-derives 454

PROBIT withdraws «454 click handlers on non-interactive elements» as false for `.calc-opt`, explaining
that its count included elements whose *own* attributes lacked a role while a parent supplied it. Given
§C above, that explanation is verified rather than merely plausible: the parent-strips-its-own-role
behaviour is deliberate and shipped.

Site-wide denominators, so the figure is not re-derived from a different filter (cross-check §7, 30 built
pages + 6 source JS files):

| measure | value |
|---|---|
| `onclick=` attributes in built markup | **1 308** |
| all inline `on*` attributes | **1 396** |
| `onclick` bodies naming faq/accordion | **51**, on **15** pages |
| `addEventListener('click')` in `js/` | **66** — `main.js` 25, `mc-2026.js` 11, `consent-analytics.js` 7, `nav.js` 7, `v20-faq-fix.js` 2 |
| `addEventListener(any)` in `js/` | **253** |
| `onclick` + `addEventListener('click')` | **1 374** |

454 is an order of magnitude below the site-wide count, so it can only ever have been a filtered subset —
which is what PROBIT says. The filter was the claim, not the count; the count a future reader needs is the
one above. Note also that the faq/accordion subset is **51 on 15 pages**, not 18: the number PROBIT
withdrew in §2.1 was itself a filtered subset of a larger category, and the category is real (it is just
correctly handled at runtime).

### E. Method caveat — do not re-derive «closed `<details>` shows its answers» as a defect

On a closed native `<details>`, non-`<summary>` children still return a non-zero `getBoundingClientRect`
in this Chromium, so a rect-only visibility test reports «5 answers visible» on `/bento-torty/` while
`open: 0`. ANVIL's own no-JS probe printed exactly that. The reachable-without-JS claim in §B therefore
rests on the `open: 0 → 1` transition under a real click, not on rect size. Recorded so that neither peer
turns the artifact into a finding.

## Disposition ANVIL proposes (no rows claimed)
- §1 static structure: **confirm all seven figures as exact**; ANVIL proposes they be treated as closed and
  not re-measured by later waves.
- No-JS FAQ gap: **confirm**, on both halves of the contrast (homepage 0/9 answers, `<details>` page
  reachable by click).
- §2.1: **confirm PROBIT's self-refutation**, with the shim verified at runtime (9/9 attributes, 0/0/0 on
  wrappers, click and `Enter` both working).
- §2.2: **confirm the withdrawal** and adopt the denominators in §D as the reference counts.
- Additions for PROBIT to fold in if the wave is revised: the accordion is **single-open** (any fix must
  preserve it), and the static `.cb-faq-a` count of 18 is an unstripped-`<style>` artifact of a 9-item DOM.
- ANVIL claims no row and adopts no fix.
