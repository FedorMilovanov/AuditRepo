# WAVE15 — The cart sells weight the calculator refuses to quote

**Verdict: defect.** The calculator caps a biscuit cake at **10 kg**. The cart will happily carry
**20 kg** of the same cake, prints «Максимум: 20 кг», shows **56 000 ₽**, and the WhatsApp handoff
sends «Бисквитный торт — 20 кг» to the shop. The two ceilings for one product are 10 and 20, and the
only one the shop ever published is the first.

Anchor `Milovi_Cake@025b9b24`, `/tmp/mc` on `:8081` (gzip), 390×844 DPR2. Every number below came
from real DOM clicks (`.calc-stepper-btn`, `.calc-add-btn`, `#cartBody .qty-btn`, the real footer
WhatsApp button with `window.open` captured); nothing was mutated and no function was called
directly. Census in `cart-capacity-census.json`, screenshots `13-cart-cap-20kg-390.png` and
`13b-calc-cap-10kg-390.png`.

---

## 1. The walk, in five steps

| step | calculator | cart |
|---|---|---|
| open `/` | `Бисквитный`, `2 кг`, `5 600 ₽` | badge `1` |
| press the calculator `+` sixteen times | stops at **`10 кг`**, `≈ 50 чел.`, `28 000 ₽` | — |
| press `.calc-add-btn` | — | adds at its own max, `10 кг` |
| press the cart `+` twenty times | — | **`20 кг`**, `Максимум: 20 кг`, `56 000 ₽` |
| submit | — | WhatsApp opens with `• Бисквитный торт — 20 кг` |

The `+` control stays enabled the whole way; the cart is not ignoring the click, it is obeying a
different rule. `13b` shows the calculator's ceiling (`10 КГ`, `28 000 ₽`), `13` shows the cart at
`20 кг`, `56 000 ₽`, hint `Максимум: 20 кг` — same product, same session.

## 2. Root cause, in the source

Two independent constants, no reconciliation:

- `js/main.js:348` — `CAKE_CONFIGS.biscuit = { weightMin: 2, weightMax: 10, weightStep: 0.5 }`.
  `cake3d` is `3…15`. This is what the stepper, the guest estimate and the price are built from.
- `js/main.js:671` — `cartQuantityMax()`:
  `return product.unit === 'кг' ? (product.maxiVariant ? 5 : 20) : 20;`

The cart reads no weight limit at all: `products[]` (`:236`) has **no `maxKg` and no `maxQty` field on
any of its six rows**, and the strings `maxKg`/`maxQty` are declared **zero** times in `main.js`. So
`cartQuantityMax` is not reading a business cap, it is guessing one — despite the comment on `:672`
saying *«Keep current business caps, rather than inventing new ones in the UI»*. The invented 20 is
the default arm; the branch that would return something else is dead (below).

Consequence per product, measured:

| product | calculator ceiling | cart ceiling | cart line |
|---|---|---|---|
| Бисквитный (кг) | **10 кг** | **20 кг** | 56 000 ₽ |
| 3D (кг) | 15 кг | 20 кг | 100 000 ₽ |
| Бенто (шт) | 1 шт | 20 шт | 32 000 ₽ |
| Макси Бенто (шт) | 5 шт (`weightMax`) | 20 шт | 60 000 ₽ |

## 3. The dead branch is worth saying out loud

`product.maxiVariant ? 5 : 20` can never return 5. It requires `unit === 'кг'` **and** a
`maxiVariant`; the only product with `hasMaxi` is id 2 «Бенто торт», and its `unit` is `'шт'`
(`:243`), while its `maxiVariant` block (`:250`) is an object literal with no `unit` of its own. So the
one product whose cap anyone thought about is the one that cannot reach the code written for it, and
both weight cakes fall through to the default. If the intent was «maxi is capped at 5 kg», that
intent has never executed.

## 4. Fix

Cheapest correct fix, one line, in `cartQuantityMax`:

```js
function cartQuantityMax(product) {
  if (product.unit !== 'кг') return 20;              // pieces: unchanged
  const cfg = product.hasMaxi ? CAKE_CONFIGS.bentomaxi : CAKE_CONFIGS[product.fillGroup === 'cake3d' ? 'cake3d' : 'biscuit'];
  return (cfg && cfg.weightMax) || 20;
}
```

That makes the cart read the same table the stepper reads, so the two can never drift again, and it
retires the x-max reachable-by-nothing branch instead of repairing it. If 20 kg is genuinely sellable,
the honest change is the opposite one — raise `weightMax` in `CAKE_CONFIGS` so the calculator quotes
it, and leave `cartQuantityMax` reading the config. **Whichever direction is chosen, the number must
live in one place**; today it lives in two and they disagree by 2×.

## 5. What I checked and am *not* reporting

- **Cart persistence** — works. Seeded storage → badge `1` → add → badge `2` → `/dostavka-i-oplata/`
  → back → `2` → reload → `2` → new tab → `2`. Refuted, not a finding.
- **Cross-tab sync** — absent (`storage` event never bound), but nothing in this UI promises two tabs
  converging on one cart, so I am not calling it a defect.
- **Non-step quantities** — `changeQty:687` rounds to 0.1 kg while `CAKE_CONFIGS` steps are 0.5, but
  the buttons only ever add ±step, so the 0.1 path is unreachable from the UI. Not reported.
- **Price arithmetic** — 20 × 2 800 = 56 000 exactly, and the order text agrees with the line total.
  The money is right; only the ceiling is wrong.

## 6. Boundaries

- One anchor, one viewport, lab clicks. No order was sent to the shop; the WhatsApp URL was captured
  before navigation, which is what a real click produces (`openCartMessenger` never rewrites its
  argument).
- I did not test whether the shop *accepts* 20 kg — that is a business fact I cannot measure from the
  outside. The defect is the contradiction on the page, and the fact that the customer's message
  carries it.
- Two ceilings, both published by the same page in one session, is the whole claim: if 20 kg is
  intended, the calculator is the bug; if 10 kg is intended, the cart is. Either way one of them ships
  wrong, and the customer sees both.
