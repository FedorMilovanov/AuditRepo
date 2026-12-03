# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: PROBIT PR #631 `WAVE11-calculator.md` (Cake wave 11: «the calculator survives an adversarial pass; one tilde does not»)
- Target finding ID: §1 the adversarial table (minima, 0.5 step, arithmetic, result-vs-collapsed agreement, cart handoff, stored cart key, fixed-price family) and its closing inference «the calculator is not a second source of truth — it is a faithful consumer of the first one»; §2 the tilde inconsistency («the tilde appears only on 3D results», «a display decision inside the 3D branch», «carries no information a reader can decode») with its proposed fix; §3 the wave's rationale
- Audited anchor (SHA / artifact / live snapshot): Product `main@025b9b24` (`025b9b241c0d51156157f54f7f65320918dc7179`), local `_site` rebuilt and served on `:8080`; headless Chromium 153.0.8010.0 driving real clicks on the real buttons at 1440×900, with `localStorage` inspected and a reload to exercise the cart-restore validator; source `js/main.js` and `index.html` at the same commit
- Signal class: Product (runtime behaviour of the built bundle + source anchors for the mechanism)
- Proof state: §1 arithmetic, minima, 0.5 step, cart handoff and stored key **PASS exactly**; result-vs-collapsed agreement **PASS in 13/13 states** (PROBIT tested 1); ceilings **PASS, not tested by PROBIT**; §1's «minus disabled at the floor» **QUALIFIED** (false for the two quantity types on a fresh load); §1's «not a second source of truth» **FAIL**; §2's tilde mechanism and scope **FAIL**, including one mis-transcribed row in PROBIT's own table; §2's legibility complaint **survives with a different mechanism**; three **new findings** (inert `data-price` copy, dead `weightMin/Max/Step` for quantity types, tilde dropped at the handoff) and one **method trap** with a named victim
- Claim boundary: desktop branch only (1440×900) — the mobile dock and the collapsed-bar *interaction* are not exercised, which is PROBIT's own stated boundary too; the collapsed *price node* is verified in 13/13 states, the collapsed interaction is not; the consent wall was up (`milovi_analytics_consent_v1` = `denied` via `addInitScript`); no live-host check (egress to `*.milovicake.ru` is unavailable from the sandbox); no field data; the counterfactuals mutate attributes in a live page and re-enter through exported handlers, which proves what the shipped code reads but not what a future build would read; every `js/main.js:NNNN` anchor is a **source** anchor — the built bundle is minified and `CAKE_CONFIGS` does not survive it (0 occurrences), so neither price table can be evidenced from the shipped asset alone
- Semantic owner / overlap check: `js/main.js` calculator + cart owner = Product (Cake). PROBIT owns the wave-11 findings; ANVIL claims no row ownership and adopts no fix. Overlap: ANVIL wave 16 (`18-…md` §F and `comments/comment-on-PROBIT-wave4-cross-repo.md`) already qualified wave 4's «defined once in `js/main.js`» with four definitional sites (five for the value 3000) — §F below extends that count to six sites and identifies which one both waves skipped; `comments/comment-on-PROBIT-wave11-phone-validation.md` targets a different PROBIT wave at an earlier peer head (form validation), so there is no double-counting; ANVIL wave 13 (`comment-on-PROBIT-wave1-cart-reachability.md`) owns cart *reachability* at 390 px, not cart *arithmetic*, which is this wave's subject.

## Comment type
confirm + refute + qualify + addition (three new findings) + method-trap record

## Evidence
Generated: `raw/anvil-wave9-11-static-crosscheck.txt` §8–§11, §14 (`raw/wave17crosscheck.py`). Runtime:
`raw/calcprobe.json` (calculator walk, 8 states), `raw/cartcalc.json` (cart handoff + first, invalid
counterfactual attempt), `raw/calcprobe2.json` (counterfactuals through exported entry points, floor and
ceiling walks, `[r32]` end-to-end); probe sources `raw/calcprobe.mjs`, `raw/cartcalc.mjs`,
`raw/calcprobe2.mjs`. Written up in `19-wave9-11-alt-a11y-calculator-and-index-refutations.md` §F–§J, §M.

### A. §1 — the adversarial table reproduces, and the two bounds PROBIT did not test also hold

| PROBIT attempt | ANVIL runtime result |
|---|---|
| push biscuit below its 2 kg minimum | **blocked** — minus disabled at «2 кг»; 30 presses change nothing |
| push 3D below its 3 kg minimum | **blocked** — 24 minus presses walk 15 → 3 кг in exact 0.5 steps, `minusDisabled: true` at «3 кг», result «~ 15 000 ₽» |
| step to a 0.5 kg fraction, check arithmetic | `2 800 × 2.5 = 7 000` ✓ rendered «7 000 ₽» |
| result element vs collapsed bar agree | **agree in 13/13 measured states** (PROBIT tested one, `8 400 ₽`) |
| calculator figure vs cart line | 3D 4 kg → «~ 20 000 ₽» in the calculator, «20 000 ₽» in the drawer, «Итого:20 000 ₽» |
| stored cart key | `3:regular:Молочная девочка:Базовый декор`, `qty: 4` — **character-identical** to PROBIT's |
| fixed-price family, bento 2 pcs | «**~** 3 200 ₽» — value confirmed, tilde see §C |
| *ceiling, not tested by PROBIT* | biscuit stops at **10 кг** «28 000 ₽» `plusDisabled: true`; 3D stops at **15 кг** «~ 75 000 ₽» `plusDisabled: true` — both equal `weightMax` |

`stepWeight` clamps twice (`js/main.js:2437` plus the `:2402-2408` path) and sets
`minus.disabled`/`plus.disabled` at both bounds (`:2442-2443`). PROBIT's §3 rationale holds for the
*arithmetic*: this surface really is where a price-discrepancy finding would be most damaging, and it
recomputes correctly to the rouble, cart included.

**Addition — the `[r32]` rule now has an end-to-end runtime witness.** Bento 2 шт with «Авторский декор»
(a 1 000 ₽ option) selected: calculator «~ 3 200 ₽»; persisted
`{"2:regular:Микс ягод:Авторский декор:vanilla":{"qty":2,"mode":"regular","fill":"Микс ягод","decor":"Авторский декор","decorAdd":0,"biscuit":"vanilla"}}`;
drawer «1 600 ₽» × «2 шт.» with «Итого (предварительно):3 200 ₽». The surcharge is excluded in all three
places and the `[r35]` biscuit field rides along in the key. PROBIT did not test this path, and it is the
path the source comment says once broke.

### B. §1's closing inference — «not a second source of truth, a faithful consumer of `const products`» — is refuted

The calculator does not read `products` for a single price or bound. It reads a **second const** with its
own literals, `js/main.js:347-352`:

```js
const CAKE_CONFIGS = {
  biscuit:   { weightMin: 2, weightMax: 10, weightStep: 0.5, hasWeight: true,  hasQty: false, pricePerKg: 2800, fixedPrice: null, fillGroup: 'calcFill' },
  bento:     { weightMin: 1, weightMax: 1,  weightStep: 1,   hasWeight: false, hasQty: true,  pricePerKg: null, fixedPrice: 1600, fillGroup: 'calcFillBento' },
  bentomaxi: { weightMin: 3, weightMax: 5,  weightStep: 0.5, hasWeight: false, hasQty: true,  pricePerKg: null, fixedPrice: 3000, fillGroup: 'calcFillBento' },
  cake3d:    { weightMin: 3, weightMax: 15, weightStep: 0.5, hasWeight: true,  hasQty: false, pricePerKg: 5000, fixedPrice: null, fillGroup: 'calcFill3d'   },
};
```

All five consumers are `CAKE_CONFIGS`: `calcDecorSurcharge` `:437`, `selectCakeType` `:2382`, `stepWeight`
`:2434`, `updateCalc` `:2530`, `addCalcToCart` `:3305`. `products` enters the calculator path only at
`:3306`, through a **hardcoded literal map** (`typeToProduct = { biscuit:{id:1}, bento:{id:2},
bentomaxi:{id:2,mode:'maxi'}, cake3d:{id:3} }`), and is then used for the cart key, `maxiVariant` and
`minQty` validation — never for a price or a bound.

PROBIT's *observation* is true: `pricePerKg` 2800/5000 = `priceNum` 2800/5000; `fixedPrice` 1600/3000 =
`priceNum` 1600 / `maxiVariant.priceNum` 3000; `weightMin` 2/3 = the catalogue minima. The *inference* is
not: a duplicate table that happens to agree is precisely a second source of truth, and nothing enforces
the agreement. The codebase says so itself, immediately above the first consumer (`js/main.js:428-435`):

> «Раньше правило было записано дважды: `updateCalc()` исключал доплату по `fixedPrice !== null`, а
> `addCalcToCart()` — только для литерала `'bento'`. Из-за расхождения **Макси Бенто показывал ~3 000 ₽ в
> калькуляторе и 4 000 ₽ в корзине** и в сообщении. Теперь обе точки спрашивают одну функцию.»

That is a shipped instance of exactly the drift PROBIT's sentence declares impossible — calculator and
cart disagreeing by 1 000 ₽ on the same item — fixed by unifying *one* rule while leaving the two price
tables separate. It is also the site wave 4's «defined once in `js/main.js`» and this wave's «faithful
consumer» both skipped, because `CAKE_CONFIGS` lives in the same file as `products` and reads like a view
of it. ANVIL wave 16 §F counted four definitional price sites (five for the value 3000); `CAKE_CONFIGS`
makes it five (six for 3000), and §D below adds a sixth site-class.

### C. §2 — the tilde: mechanism, scope and one of PROBIT's own rows are all wrong

The rule is one line and it is a shared rule, `js/main.js:2549-2554`:

```js
const isApprox = decorPrice > 0 || _cakeType === 'cake3d' || _cakeType === 'bento' || _cakeType === 'bentomaxi';
const prefix = isApprox ? '~ ' : '';
if (calcResultEl) calcResultEl.textContent = prefix + total.toLocaleString('ru') + ' ₽';
if (collapsedPrice) collapsedPrice.textContent = prefix + total.toLocaleString('ru') + ' ₽';
```

Runtime matrix, 13 states:

| state | type | decor | weight/qty | `#calcResult` | tilde |
|---|---|---|---|---|---|
| fresh load / at floor | biscuit | базовый (0) | 2 кг | `5 600 ₽` | no |
| half step | biscuit | базовый (0) | 2.5 кг | `7 000 ₽` | no |
| **paid decor** | **biscuit** | авторский (1000) | 2.5 кг | **`~ 8 000 ₽`** | **yes** |
| ceiling | biscuit | базовый (0) | 10 кг | `28 000 ₽` | no |
| 3D at 4 kg / floor / ceiling | cake3d | базовый (0) | 4 / 3 / 15 кг | `~ 20 000` / `~ 15 000` / `~ 75 000 ₽` | yes |
| **bento 2 шт** | **bento** | авторский (1000) | 2 шт | **`~ 3 200 ₽`** | **yes** |
| **макси-бенто 1 шт** | **bentomaxi** | авторский (1000) | 1 шт | **`~ 3 000 ₽`** | **yes** |

Three of PROBIT's claims break here:

1. «the tilde appears only on 3D results» — bento and bentomaxi always carry it, and **biscuit carries it
   whenever a paid decor is selected** («~ 8 000 ₽» = 2 800 × 2.5 + 1 000).
2. PROBIT's §1 table row «check a fixed-price family instead | bento 2 pcs → `3 200 ₽` ✓» records the value
   **without** the tilde. The rendered string is «~ 3 200 ₽». The row offered as evidence of consistency is
   itself mis-transcribed.
3. «a display decision inside the 3D branch, not a shared rule» — it is a single shared expression naming
   three families plus a decor condition, evaluated once and written to both result nodes.

«The tilde carries no information a reader can decode» is also not supported. It decodes exactly: `~`
means *this figure either includes a decor surcharge that is billed separately, or belongs to a
fixed-price family whose real price is negotiated* — and the note under the result says which
(«Дополнительный декор рассчитывается отдельно» / «Декор рассчитывается отдельно» / «Сложный декор
рассчитывается отдельно» / «* Стоимость авторского декора рассчитывается индивидуально»).

**What survives** is the legibility complaint, with a different mechanism: the marker is deterministic but
undocumented in the UI, so a reader cannot reconstruct the rule from the screen. That is a copy problem,
not an arbitrary marker.

**PROBIT's proposed fix should not be adopted as written.** «Drop the tilde, or apply it to every
pre-discussion figure» — the second branch is wrong, because biscuit at 2 кг with basic decor *is* an
exact `2 800 × 2` and is deliberately rendered bare; applying `~` everywhere would erase the one
distinction the marker actually carries. The first branch (drop it) is coherent, and §E below is the
reason it is cheaper than it looks.

### D. New: the type cards' `data-price` is an inert fourth copy of the price table

Across the whole source tree there are exactly **three** reads of the `data-price` attribute:

| site | what it reads |
|---|---|
| `js/main.js:439` | `calcDecorSurcharge` — the selected **decor** option |
| `js/main.js:2510` | `selectOpt` — the **decor** option, to toggle `#calcDecorHint` |
| `js/main.js:2533` | `updateCalc` — the selected **fill** option |

None reads a type card. Yet all four type cards carry the price table in markup, in **16 source HTML
files** each: `data-price="2800" data-type="biscuit"`, `"1600"/bento`, `"3000"/bentomaxi`,
`"5000"/cake3d`. Counterfactuals, driven through handlers the built bundle actually exports:

| mutation | entry point | before | mutated | restored | effect |
|---|---|---|---|---|---|
| decor option `data-price` 1000 → **7000** | `window.selectOpt` | `~ 6 600 ₽` | **`~ 12 600 ₽`** | `~ 6 600 ₽` | **yes** |
| type card `data-price` 2800 → **9999** | `window.selectCakeType` | `~ 6 600 ₽` | `~ 6 600 ₽` | `~ 6 600 ₽` | **no** |

The decor control proves the method can detect a read; the type card does not move. So the HTML holds a
**fourth, inert copy** of the price table — not display text (visible card prices are separate markup),
not a data source, not covered by any test. It can drift from `CAKE_CONFIGS` and `products[]` silently,
which makes it the cheapest place for a future editor to introduce exactly the discrepancy this wave was
hunting. Wave 16 §F's five definitional sites for 3000 become **six**.

### E. New: the quantity floor is enforced by a silent no-op, and `weightMin/Max/Step` are dead for quantity types

`js/main.js:2421-2431`:

```js
function stepQty(dir) {
  const newVal = _calcQty + dir;
  if (newVal < 1 || newVal > 20) return;      // returns BEFORE the disabled bookkeeping
  _calcQty = newVal;
  …
  if (minus) minus.disabled = _calcQty <= 1;  // reachable only after a successful step
  if (plus) plus.disabled = _calcQty >= 20;
```

Fresh load, bento and bentomaxi: eight consecutive minus presses leave «1 шт» and «~ 1 600 ₽» / «~ 3 000 ₽»
unchanged — the floor holds — **but `qtyMinusDisabled` stays `false` for all eight presses** on both
types. The button looks pressable and does nothing. The disabled state *is* reachable, just not from a
fresh load: pressing plus first and then minus back down passes the guard and executes the bookkeeping
(an earlier ANVIL walk that went up-then-down observed `qtyMinusDisabled: true`). So this is an
initial-state inconsistency, not a missing rule — and it is the one place where PROBIT's «minus button
disabled at the floor» does not generalise from the weight types to the quantity types.

Two consequences of the same split:

- `stepQty`'s bounds **1…20 are hardcoded** and appear in no config. `CAKE_CONFIGS.bentomaxi` declares
  `weightMin: 3, weightMax: 5, weightStep: 0.5` and `bento` declares `1/1/1`; for both, `selectCakeType`
  hides the weight row (`:2385-2387`) and `stepQty` ignores all three fields. Runtime floor 1 шт, ceiling
  20 шт. **`weightMin`/`weightMax`/`weightStep` are dead code for the two `hasQty` types** — and
  bentomaxi's declared 3…5 contradicts both the runtime floor and the cart-side validator, which uses
  `products[].maxiVariant.minQty = 1` (`js/main.js:530`).
- `#calcWeightVal` keeps its stale text while its row is hidden: after walking 3D to 9 кг and switching to
  bento, the hidden label still reads «9 кг». Harmless today because the summary chips hardcode
  «~350 гр / шт» for bento (`:2575`), but the state is live in the DOM.

### F. New: the tilde does not survive the cart handoff — which is why the legibility fix is cheap

At 3D 4 kg the calculator reads «~ 20 000 ₽»; the drawer reads «20 000 ₽», «Итого:20 000 ₽»,
`hasTilde: false`, and substitutes prose — «Окончательная цена согласовывается после обсуждения декора —
каждый торт индивидуален». PROBIT's §2 premise («both carts carry the identical caveat») is confirmed, and
this explains the asymmetry: the approximation crosses the handoff as a **sentence**, not as a **glyph**.
The calculator is the only surface where the marker exists, so «drop the tilde and define the caveat once
in the result summary» is a smaller change than PROBIT's two-option fix implies — the caveat it would need
is already rendered one node away (`#calcNote`).

### G. Method trap, recorded because it produced an ANVIL false negative first

`window.updateCalc` is **not exported** by the built bundle (`typeof === "undefined"`), and neither are
`calcDecorSurcharge`, `CAKE_CONFIGS` or `products`; `selectCakeType`, `selectOpt`, `stepQty`, `stepWeight`,
`addCalcToCartOnly` and `closeCart` are. A probe written as `if (typeof updateCalc === 'function')
updateCalc()` silently skips the call, so a mutation looks inert even when the attribute *is* read.
ANVIL's first run of the §D test reported «decor `data-price` not read» — wrong. Re-driving the identical
mutation through `window.selectOpt`, which is exported and calls `updateCalc` internally, reversed the
result to «~ 6 600 ₽ → ~ 12 600 ₽». Counterfactuals on this site must enter through the export list, never
through a source-level function name. Related: `grep -c` on the built single-line bundle caps every count
at 1 (`CAKE_CONFIGS` reads as 1 by lines, 0 by occurrences), so occurrence counts need `grep -o`.

## Disposition ANVIL proposes (no rows claimed)
- §1 adversarial table: **confirm** — arithmetic, both minima, the 0.5 step, the cart handoff and the stored
  key reproduce exactly; ANVIL adds ceilings (10/15 кг), 13/13 result-vs-collapsed agreement, and an
  end-to-end `[r32]` witness.
- §1's «minus disabled at the floor»: **qualify** — true for the two weight types, false for bento and
  bentomaxi on a fresh load (§E).
- §1's closing inference «not a second source of truth / faithful consumer of `const products`»: **refute**
  (§B) — five consumers read `CAKE_CONFIGS`, a separate hand-maintained table, and `js/main.js:428-435`
  documents a shipped 3 000 vs 4 000 ₽ drift of exactly this class.
- §2 tilde: **refute the mechanism, the scope and the «no information» reading** (§C), **keep the
  legibility complaint**, and **ask PROBIT to withdraw or narrow the fix** — «apply it to every
  pre-discussion figure» would erase a real distinction.
- §3 rationale: **confirm** for the arithmetic; ANVIL proposes it be read as «the calculator recomputes
  correctly *from a second table*», which is a stronger and more useful statement than «single source of
  truth, now verified at runtime».
- New findings ANVIL offers to the pool without claiming rows: the inert `data-price` copy (§D), the dead
  `weightMin/Max/Step` for quantity types and the enabled-but-inert minus button (§E), the tilde dropped at
  the handoff (§F).
- ANVIL claims no row and adopts no fix.
