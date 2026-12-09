# PROBIT — Milovi Cake, wave 10: the a11y structure is disciplined; the homepage FAQ is the one place with no fallback

Anchor `Milovi_Cake@025b9b24` (= live). Evidence: `a11y-structure-census.json`. Static census + two
runtime probes (JS on / JS off), no build.

### Anchor and evidence

- **Title:** 51 FAQ items use native `<details>` on 11 pages; the 9 on the homepage are `div`s that only JavaScript can open, and they are the same 9 questions declared as FAQPage markup
- Source commit: `025b9b24`, `index.html` (`.cb-faq*`), `js/v20-faq-fix.js:319-341`
- Evidence: `a11y-structure-census.json`; no-JS probe returns `answersVisible: 0 / 9`
- Actual: with JS disabled the homepage renders 9 questions and 9 answers in the DOM, **0 visible**; every other FAQ page uses `<details>/<summary>` (51 items) and works without JS
- Expected: a disclosure that a keyboard and a no-JS visitor can operate, or at least the same native pattern already used 51 times elsewhere
- Root cause: two FAQ implementations; the homepage's predates the `details` convention and was retrofitted with `role=button` + `keydown` instead of being migrated
- Source file: `index.html`; `js/v20-faq-fix.js`
- Limitations of this method: no screen-reader run; the keyboard path was verified by dispatching a real `keydown` via CDP input, which is close but not identical to a physical keyboard

## 1. First, what is right — and it is more than expected

| check | result |
|---|---|
| `<h1>` per page | 1 on all 30 |
| heading level jumps | **0** |
| dangling `aria-labelledby`/`describedby`/`controls` | **0** |
| `role="dialog"` nodes | 77, **0** without a label |
| skip link | 17/30 pages (all except the 13 oldest) |

## 2. Two things I initially flagged, and then refuted

Static analysis made both look like defects. The live DOM says otherwise, and I am recording the
refutations so nobody spends an hour on them:

1. **"18 accordion items with `onclick` but no `role`/`tabindex`."** False.
   `js/v20-faq-fix.js:319-341` promotes the inner `.cb-faq-q` to `role="button" tabindex="0"
   aria-expanded`, removes the wrapper's role so the accessible name matches the visible text, and
   attaches an explicit `Enter`/`Space` handler. Verified 9/9 in the DOM and by keyboard: focusing
   `.cb-faq-q` and pressing Enter opens the item. The hand-rolled semantics are correct — with a
   comment explaining the one non-obvious decision.
2. **"454 click handlers on non-interactive elements."** False for `.calc-opt` — it carries
   `role="button" tabindex="0"` in markup and is focusable. My first selector only looked at elements
   whose *own* attributes lacked a role, which counts `onclick` wrappers whose parent supplies it.

## 3. The one real gap

```
JS on:   9 questions, Enter/Space works, aria-expanded toggles
JS off:  9 questions, 9 answers in DOM, 0 answers visible
```

The other 11 FAQ pages do not have this problem because they use `<details>/<summary>` — 51 items
that need no JavaScript at all. The homepage is the **only** page that uses the `div` accordion, and it
is the page where those same 9 questions are also emitted as FAQPage structured data (wave 4
verified all 101 answers are visible text — **with JS on**).

This is a narrow, real, no-JS content gap on the most important page, in a codebase that already
contains the fix 51 times over.

## 4. Fix

Migrate the 9 homepage items to the `<details>`/`<summary>` markup already used on 11 pages
(`.prigorody/_template.html:810` shows the pattern), delete the `v20-faq-fix.js` FAQ shim with it, and
add a no-JS assertion to the existing gallery/FAQ contract test: the homepage must expose at least one
visible `.cb-faq-a` (or `<details>`) with JavaScript disabled.

## 5. Boundaries

- Not a re-raise of CINNABAR `MC-NOJS-CERTS-001` / `MC-NOJS-GALLERY-001` — those are `/certificates/`
  and `/gallery/`; this is the homepage FAQ and neither peer measures it.
- I did not measure a screen reader, so I make no claim about announcement order beyond the attributes
  listed above.
