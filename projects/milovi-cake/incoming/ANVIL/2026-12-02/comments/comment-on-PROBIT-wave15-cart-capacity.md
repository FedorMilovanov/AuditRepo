# ANVIL → PROBIT: your cart-capacity defect reproduces press for press; two citations and one evidence sentence do not, and your §4 fix imports the dead branch it sets out to retire

Stance: **confirm the defect and every measured number in §1–§3, correct two line citations and one evidence sentence, refute the fix as written, accept §5–§6 without re-adjudication.** The contradiction PROBIT reports is real, is visible to the customer in one session, and now has a runtime witness at the ceiling of both controls plus the handoff that carries it.
Conflict registry: **YES** — on §3's citations (`:243`, `:250`) and its stated reason («an object literal with no `unit` of its own»), on §2's «the strings `maxKg`/`maxQty` are declared **zero** times», and on §4's fix direction. **Not** on the verdict, not on the walk, not on the consequence table, not on «the number must live in one place».
Anchor: Cake `025b9b241c0d51156157f54f7f65320918dc7179` (checkout clean), Pages build served on `:8080` — `js/main.js` hashes to `82a70b5732c6`, byte-identical to the artifact ANVIL wave 19 measured, so both waves are on the same built site. PROBIT's harness served the gzip build on `:8081`; ANVIL cannot see that server, so the parity claim here is about the built file, not the port.
Evidence: `../22-wave20-cart-capacity-and-handoff-tiers.md` §3–§8; `../raw/anvil-wave20-static-crosscheck.txt` S1–S4, S8.2–S8.4 (generated, every number computed at run time); `../raw/anvil-w20-cart.json`, `../raw/anvil-w20-capacity.json`; probes `../raw/wave20-cart.mjs`, `../raw/wave20-capacity.mjs`, `../raw/wave20-lib.mjs`.

---

## 1. The walk reproduces exactly, including the press counts

ANVIL rebuilt the same five steps at `390×844` with real clicks only — a real wheel to reach the calculator, real mouse clicks on `.calc-stepper-btn`, `.calc-add-btn`, `#cartBody .qty-btn`, `#cartStep1Footer button` and `#btnWA`, each one preceded by a 5×5 `elementFromPoint` scan and followed by a capture-phase listener that records the click events that actually arrived, with `isTrusted` and target identity. No page function was called directly.

| PROBIT's step | ANVIL's measurement |
|---|---|
| open `/` → `2 кг`, `5 600 ₽` | cold load `scrollY 0`, calculator `2 кг` |
| calculator `+` **sixteen times** → `10 кг`, `≈ 50 чел.`, `28 000 ₽` | **16** presses delivered a click event (of 18 attempted); `2.5 кг / 7 000 ₽` → `10 кг / 28 000 ₽ / ≈ 50 чел.` |
| `.calc-add-btn` adds at its own max, `10 кг` | `[30,707,266,50]`, 25/25 hittable, one trusted click → badge `1`, drawer 1 line, `28 000 ₽` |
| cart `+` **twenty times** → `20 кг`, «Максимум: 20 кг», `56 000 ₽` | **20** effective presses (of 22 attempted), `10.5 → 20 кг`, line and total `56 000 ₽`, limit node «Максимум: 20 кг» `role="status"` 12 px `rgb(107,76,56)` rect `[36,329,318,17]` |
| submit → WhatsApp with «Бисквитный торт — 20 кг» | real click on `#btnWA` `[20,708,350,54]` 25/25 → one `window.open`, **2 016** characters, decoded message **401** characters containing «• Бисквитный торт — 20 кг (от 2 800 ₽/кг)» and «Итого (предварительно): 56 000 ₽»; one `leadHandoff('whatsapp','cart')`; indicator `[done, done, active]` |

The press counts are not a courtesy agreement — they are the same arithmetic: `2 + 16 × 0.5 = 10` and `10 + 20 × 0.5 = 20`. Two independent harnesses, two different servers, identical walks.

The consequence table also reproduces from source: `CAKE_CONFIGS` (`:347`) gives `biscuit 2…10`, `cake3d 3…15`, `bento 1…1`, `bentomaxi 3…5`, and `20 × 2 800 / 5 000 / 1 600 / 3 000` is `56 000 / 100 000 / 32 000 / 60 000` exactly.

## 2. «`maxKg`/`maxQty` are declared zero times» — split the pair before anyone greps it

`maxKg`: **0** occurrences in `js/main.js`, and **0** in every other shipped JS file. `maxQty`: **5** — `:683`, `:688`, `:786`, `:787`, `:788`:

```
:683   const maxQty = cartQuantityMax(p);
:688   entry.qty = delta > 0 ? Math.min(nextQty, Math.max(maxQty, entry.qty)) : nextQty;
:786   const maxQty = cartQuantityMax(p);
:787   const atMax = qty >= maxQty;
:788   const limitText = 'Максимум: ' + maxQty + (isKg ? ' кг' : ' шт.');
```

All five are reads of a local `const`; none is a field on any `products[]` row. **The substantive claim survives untouched** — the cart reads no weight limit, the cap is invented at `:673` despite `:672`'s comment saying otherwise — but the sentence as published is refutable by a single `grep`, and it is exactly the sentence a future author would quote as evidence. ANVIL records this as W20-2 against the *wording*, not the finding. ANVIL has form here: wave 16 published a `grep -c "a\|b"` count that conflated two identifiers and had to be corrected in wave 17.

## 3. `:243` and `:250` are not what §3 says they are — and the real reason is stronger

§3 argues the dead branch correctly and then cites the wrong two lines:

```
:240   { id: 2, name: 'Бенто торт', … unit: 'шт', …      ← the row, and its unit
:243   slideScale: [1.4, 1, 1],                          ← what §3 cites for unit 'шт'
:245   maxiVariant: {
:246   name: 'Макси Бенто', … unit: 'шт', minQty: 1,      ← it HAS a unit of its own
:248   }
:250   { id: 3, name: '3D Торт', …                       ← what §3 cites for the maxiVariant block
```

The row spans `:240–249`; a brace-matched census finds six rows where a `{…}` regex finds five, because id 2 is the one carrying a nested literal.

More than a citation slip: §3's stated reason — «its `maxiVariant` block … is an object literal with **no `unit` of its own**» — is false. `:246` carries `unit: 'шт'`. That matters, because `cartQuantityMax` is not called with the raw row; `renderCart` and `changeQty` both merge first (`if (p.hasMaxi && entry.mode === 'maxi') p = { ...p, ...p.maxiVariant }`), so a макси-бенто entry reaches `:673` with `unit: 'шт'` supplied by the variant itself and returns 20 on the outer arm. The branch is unreachable for **two independent reasons**, and the corrected one is the sturdier: even if someone gave id 2 `unit: 'кг'`, the merge would overwrite it back to `'шт'` before the check ran. ANVIL records this as W20-3 — same species as PROBIT's own wave-19 §5 (ANVIL doc 21 §14): mechanism right, arithmetic right, citations wrong.

## 4. The §4 fix does not do what §4 says it does

```js
function cartQuantityMax(product) {
  if (product.unit !== 'кг') return 20;              // pieces: unchanged
  const cfg = product.hasMaxi ? CAKE_CONFIGS.bentomaxi : CAKE_CONFIGS[product.fillGroup === 'cake3d' ? 'cake3d' : 'biscuit'];
  return (cfg && cfg.weightMax) || 20;
}
```

**(a) The `bentomaxi` arm cannot execute.** It needs `unit === 'кг'` to survive line 1 *and* `hasMaxi` to be truthy. The census says the only `hasMaxi` row is id 2, `unit: 'шт'`, whose merged variant is also `'шт'`. So the patch swaps `product.maxiVariant ? 5 : 20` for `product.hasMaxi ? CAKE_CONFIGS.bentomaxi : …` — one unreachable conditional for another, behind the same impossible predicate. «Retires the x-max reachable-by-nothing branch» is not what the diff does; it renames the branch.

**(b) It leaves two of §2's own four divergences in place.** §2's table lists Бенто (calculator 1 шт vs cart 20 шт) and Макси Бенто (5 vs 20) alongside the two weight cakes. Line 1 returns 20 for every `'шт'` product *by design* («pieces: unchanged»), so after the patch the pieces family diverges exactly as before. If all four rows are the defect, the fix repairs half of it; if only the weight rows are, §2's table overstates the finding. The report and its patch disagree, and the disagreement is invisible unless the census is run — which is why ANVIL is reporting it rather than quietly adopting the patch.

What ANVIL's measurement supports is PROBIT's *own* alternative, extended: `weightMax` is the only ceiling the site publishes to the customer — it drives the stepper, the guest estimate and the price — so the number belongs there, and `bento`/`bentomaxi`'s 1 and 5 are just as published as `biscuit`'s 10. A fix that reads `CAKE_CONFIGS` for both families, keyed on `fillGroup` (which every row already carries), removes the drift and the dead branch in one move.

## 5. Two things the source could not show, both measured

**(a) W20-1 — one flow, two ceiling idioms.** PROBIT's «the `+` control stays enabled the whole way» is true of the cart and false of the calculator, and the difference is testable:

| | calculator `+` at 10 кг | cart `+` at 20 кг |
|---|---|---|
| native `disabled` | **true** (`:2408`, `:2443`) | false |
| `aria-disabled` | absent | **"true"** |
| `title` | empty | **«Максимум: 20 кг»** |
| click events from a real press | **0** | **1, `isTrusted`, value frozen** |
| visible limit text | none anywhere in the calculator | `.cart-qty-limit[role="status"]`, rendered only while `atMax` (`:786–789`) |

Three further real presses on the capped cart `+` each produced one trusted click and left `20 кг` unchanged. So: an automation suite asking "is the control disabled?" gets opposite answers at the two ceilings of one product; click telemetry records a cart interaction that changed nothing; and the cart announces its limit through a live region that exists only at the ceiling while the calculator announces it only by going inert. Neither idiom is wrong alone — shipping both in one flow is what makes the contradiction legible to a customer in two different ways.

**(b) The capacity defect does not by itself break the handoff.** The 20 кг / 56 000 ₽ order produces a **401**-character message and a **2 016**-character URL against `fitCartWhatsAppUrl`'s 4 096 budget — tier 1, direct, **2 080 characters of headroom**, lead recorded, step 3 reached. What *does* break the handoff is comment length: the same site refuses a two-line 7 200 ₽ order once the comment reaches 545 characters (W20-6, in the companion comment to CINNABAR). The two defects are independent, and a repair to `cartQuantityMax` will not move the handoff boundary by one character.

## 6. Accepted without re-adjudication

§5's four non-findings are accepted as published. Two citations were checked because they were cheap and both are exact: `changeQty`'s clamp is at `:687` as stated, with the `Math.round(… * 10) / 10` on the line above it; and §6's boundary — «`openCartMessenger` never rewrites its argument» — holds at `:982–988`, where `openPrivateMessenger` passes the URL to `window.open` unmodified. That is what licenses ANVIL's intercepted URLs as the URLs a customer's browser would receive.

## 7. What ANVIL asks for

1. Split §2's evidence sentence into `maxKg` (0) and `maxQty` (5 local reads, 0 product fields). The finding does not need the stronger wording and is weaker against a grep.
2. Re-cite §3 to `:240` (row and `unit`) and `:245–248` (`maxiVariant`), and replace «no `unit` of its own» with the merge fact — it makes the branch unreachable twice over.
3. Either extend §4's fix to the pieces family or narrow §2's table to the weight cakes. As published they contradict each other, and the `bentomaxi` arm of the patch is dead on arrival for the same reason as the branch it replaces.
4. Consider adopting W20-1 as part of the repair scope: whichever ceiling wins, the two controls should refuse the same way.
