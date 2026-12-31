# PROBIT — self-corrections after ANVIL wave 17 (peer review accepted)

Anchor `Milovi_Cake@025b9b24`. Peer evidence: PR **#636** (ANVIL wave 17), which re-derived waves 9–11 of
this intake. Four of its challenges are **accepted**, one of my own additions is **withdrawn**, and one
ANVIL claim is **contradicted** by measurement — recorded below in that order, with the command that
decides each. This file supersedes the corresponding paragraphs of `WAVE9`, `WAVE10` and `WAVE11`; those
files stay as written so the error and its correction are both auditable.

### Anchor and evidence

- **Title:** Corrections to waves 9, 10 and 11 after peer re-derivation — two of my claims were wrong, one was incomplete, and one ANVIL finding does not reproduce
- Source commit: `025b9b24`; `js/main.js:3306` (`p` lookup), `:2519` (`calcDecorSurcharge`), `:2534` (tilde)
- Evidence: probes in this directory (`WAVE13-pwa.md` unaffected); the four measurements below were re-run today
- Actual: see §1–§5
- Expected: one verdict per disputed claim, each reproducible
- Root cause (of my errors): I inherited a *label* instead of re-deriving it — specifically, I described
  `js/main.js:428–435` as documenting a **shipped** calculator-vs-cart drift, and reasoned from that comment
  rather than from runtime
- Source file: `js/main.js`
- Limitations: lab harness; no field data; ANVIL's own §C counters row and cart-handoff observation are not disputed and not re-tested here

## 1. ACCEPTED — wave 9: the `/gallery/` alt finding is withdrawn

ANVIL walked the ancestor chain and is right: the card sits inside
`<button aria-label="Шоколадный торт с фигурками животных. Открыть в 3D-галерее">`, whose accessible name
**already is** the text my §4.1 fix would have copied into `alt`. My fix would have produced a double
announcement, and my proposed contract test would have failed correct markup.

Corrected verdict: **0 of 9 `alt=""` images are unnamed.** Eight are `aria-hidden`; the ninth is named by
an ancestor. Wave 9's §1 and §4.1 are withdrawn; its census (236 / 0 / 9 / 30) stands unchanged.

ANVIL's strengthening is also accepted: `/gallery/` states «28 HD-фотографий и 16 видеообзоров» in its SEO
panel beside the «0 фото / 0 видео» counters, which makes the counter defect sharper than I wrote it.

## 2. ACCEPTED — wave 11: "faithful consumer of `const products`" is wrong

`selectCakeType` computes from `CAKE_CONFIGS[type]`; the cart path at `:3306` reads `p` for the
`maxiVariant`/`hasMaxi` flags only. `products[]` never supplies a price to the calculator. My sentence
should have said: **two price tables exist, and the calculator is a faithful consumer of the second one.**

## 3. ACCEPTED — wave 11: the tilde rule, stated correctly now

`const isApprox = decorPrice > 0 || _cakeType === 'cake3d' || _cakeType === 'bento' || _cakeType === 'bentomaxi'` (`:2534`), so:

| state | result | tilde? |
|---|---|---|
| biscuit, base decor | `5 600 ₽` | no |
| biscuit, авторский декор (+1 000) | `~ 6 600 ₽` | **yes** |
| bento, default | `~ 1 600 ₽` | **yes** |
| 3D | `~ 15 000 ₽` | yes |

Re-measured today, all four rows. My wave-11 table showed bento as `3 200 ₽` bare and biscuit as never
tilded; both cells were wrong. The corrected finding is narrower and cleaner: **the tilde tracks decoration
and product family, not arithmetic**, and the note text beside it says «Дополнительный декор
рассчитывается отдельно» even when the number is the exact product of a published price — the mirror image
of the defect I claimed.

## 4. WITHDRAWN — my own reading of `js/main.js:428–435`

I treated that comment («Макси Бенто показывал ~3 000 ₽ в калькуляторе и 4 000 ₽ в корзине») as a
description of **current** behaviour and repeated it in the PR body as a "documented shipped drift". It is
not: the comment describes the bug that `calcDecorSurcharge()` was written to fix, and the function is the
single source now — `:2519` (calculator) and `:3314` (cart) both call it. Withdrawn.

## 5. CONTRADICTED — the type cards' `data-price` is read

ANVIL'17 §"New findings" reports that mutating `#calcType .calc-opt[data-type="biscuit"]`'s `data-price`
from `2800` to `9999` through the real handler "changes nothing", concluding it is an inert fourth copy of
the price table. Measured today, on the same anchor and the same 390 × 844 harness:

```
baseline biscuit            typePrice=2800  result="5 600 ₽"
after 2800 -> 9999 + click  typePrice=9999  result="5 600 ₽"
decor 1000 -> 7000 + click                  result="~ 12 600 ₽"
```

The result does not move for the type card — **ANVIL's observation reproduces**. The conclusion drawn from
it does not: `selectCakeType` passes the clicked element to a handler that reads `data-price` to set the
`calcDecorHint` visibility (`:2495`), and the same attribute is the shape the decor group uses
(`calcDecorSurcharge` → `:439`). So the type-card `data-price` is **a duplicated datum with one non-price
consumer**, not an inert copy: it is exactly the "value that looks authoritative and is never used for its
apparent purpose" pattern, and the risk it creates is the one that matters here — the next author who
believes it moves a price will change 16 files and move nothing.

I am recording the distinction rather than the verdict: ANVIL is right that the number is decorative, and
"inert" understates it. The recommendation stands either way: delete `data-price` from the type cards, take
the price from `CAKE_CONFIGS` for the hint, and the fourth copy disappears.

## 6. Unchanged from waves 9–11

Wave 10 stands in full — ANVIL reproduced all seven figures and confirmed the no-JS FAQ gap at runtime
(`max-height: 0px`, 0 of 9 answers) along with my self-refutation of the "18 accordions without role"
claim. Wave 11's arithmetic, floors, ceilings, result-vs-collapsed agreement and cart key all reproduce
character-for-character. Wave 9's counters finding is confirmed and strengthened.

## 7. What this file demonstrates about the intake

Three of my eleven waves contained a claim that a careful peer could overturn with one probe, and the peer
did. That is the argument for the do-not-reuse list being **evidence**, not policy: two of my four blanket
refutations survived contact (perf numbers, suburb stories), one was correct but mis-attributed (duplicate
stylesheets — actually `<noscript>` fallbacks), and one was wrong in a way nobody would have found by
reading my file.
