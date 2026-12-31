# PROBIT — Milovi Cake, wave 11: the calculator survives an adversarial pass; one tilde does not

> **PARTLY CORRECTED — see `WAVE14-corrections.md` §2–§5.** The arithmetic, floors, ceilings and cart
> handoff reproduce exactly, but two claims here are wrong: the calculator consumes `CAKE_CONFIGS`, not
> `const products` (§2), and the tilde rule is `decorPrice > 0 || 3d || bento || bentomaxi`, so bento is
> tilded and biscuit-with-decor is tilded (§3). A claim I repeated from `js/main.js:428–435` is withdrawn (§4).

Anchor `Milovi_Cake@025b9b24` (= live). Evidence: `calculator-census.json`. Runtime probe, real clicks.

### Anchor and evidence

- **Title:** Every calculator path I could break holds — minimums, steps, arithmetic and the cart handoff agree — except that the "preliminary" tilde is applied to 3D prices and not to biscuit prices
- Source commit: `025b9b24`, `js/main.js` (`CAKE_CONFIGS` L348–351, `stepWeight`, `updateCalc`), `index.html` `#calcType/#calcWeightMinus/#calcWeightPlus/#calcWeightVal/#calcResult/#calcResultCollapsed`
- Evidence: `calculator-census.json`
- Actual: biscuit floor 2 kg and 3D floor 3 kg both refuse to go lower (minus button disabled at the floor); stepping is 0.5 kg; every displayed total equals price × weight; the cart receives the same number; the tilde appears only on 3D results
- Expected: same, plus one consistent meaning for the tilde
- Root cause: the tilde is a display decision inside the 3D branch, not a shared rule
- Source file: `js/main.js`
- Limitations of this method: no field data; the probe clicks the real buttons but does not exercise the mobile dock or the collapsed-bar interaction

## 1. What I tried to break, and could not

| attempt | result |
|---|---|
| push biscuit below its 2 kg catalogue minimum | blocked; minus disabled at 2 kg |
| push 3D below its 3 kg minimum | blocked; minus disabled at 3 kg |
| step to a 0.5 kg fraction and check the arithmetic | `2 800 × 2.5 = 7 000` ✓ |
| check that the result element and the collapsed bar agree | `8 400 ₽` in both |
| compare the calculator's figure with the cart line | 3D 4 kg → `~ 20 000 ₽` in the calculator, `20 000 ₽` in the cart, `Итого 20 000 ₽` |
| check a fixed-price family instead | bento 2 pcs → `3 200 ₽` ✓ |
| check the stored cart key | `3:regular:Молочная девочка:Базовый декор`, `qty: 4` — weight travels as quantity for per-kg items, by design |

The per-kg minimums in code (`weightMin: 2` biscuit, `weightMin: 3` 3D) match the catalogue minima that
wave 4 recorded from `js/main.js` `const products`. So the calculator is not a second source of truth —
it is a faithful consumer of the first one.

## 2. The one inconsistency

The 3D family renders `~ 15 000 ₽`, `~ 20 000 ₽`. The biscuit family renders `5 600 ₽`, `7 000 ₽` with no
tilde — although both are exact multiplications by the same formula, and both carts carry the identical
caveat «Окончательная цена согласовывается после обсуждения декора — каждый торт индивидуален».

So the tilde carries no information a reader can decode: it is neither "rounded" nor "this family is
negotiable", because the biscuit family is equally negotiable and equally exact. That is a small thing,
but it is exactly the class of marker that erodes trust in the rest of the numbers.

**Fix:** drop the tilde, or apply it to every pre-discussion figure and define it once in the result
summary. One line either way.

## 3. Why this wave is worth recording even though it found almost nothing

The calculator is the surface where a "price discrepancy" finding would be most damaging and most
plausible — it recomputes the same price table in a second place. It recomputes it **correctly**, and
the cart agrees to the rouble. Recording that turns wave 4's "single source of truth" from a static
observation into a runtime one, and it means nobody has to re-do this particular hunt.
