# 19 — PROBIT waves 9, 10, 11 and the INDEX refutations: the one alt finding is the one image that is correctly hidden, the calculator has a second price table that HTML never reads, and the 44 px «re-application» breakpoint does not exist (wave 17)

**Why now.** Wave 16 closed PROBIT's two negative waves (3 and 4). What was left unverified were its
three *positive* waves — 9 (alt text and counters), 10 (accessibility structure), 11 (the calculator) —
plus the four blanket refutations that PROBIT's new `INDEX.md` asserts against other peers' findings,
one of which contradicts ANVIL wave 16 §B directly. Positives are auditable claim by claim, so this wave
re-derived every number and, where a claim is about behaviour rather than bytes, re-ran it with real
clicks. Result: wave 10 reproduces **exactly, to the unit, on all seven static figures**; wave 9's
census reproduces exactly but its single finding is **refuted on classification**; wave 11's arithmetic,
minima and cart handoff reproduce exactly but its **two structural claims are refuted**; and INDEX
refutation 3 is **refuted on a breakpoint that does not exist in the codebase**, while exposing a real
undercount in ANVIL's own wave-16 §B.

**Evidence.** `raw/anvil-wave9-11-static-crosscheck.txt` (608 lines, 14 sections, generated — every
number computed at run time) and its generator `raw/wave17crosscheck.py`; runtime probes
`raw/calcprobe.json` (JS-off FAQ + calculator walk, 336-state harness reuse), `raw/cartcalc.json`
(cart handoff), `raw/calcprobe2.json` (exported-entry-point counterfactuals, floor/ceiling walks),
`raw/faqshimprobe.json` (FAQ shim before/click/Enter); probe sources `raw/calcprobe.mjs`,
`raw/cartcalc.mjs`, `raw/calcprobe2.mjs`, `raw/faqshimprobe.mjs`.

**Anchors.** Milovi_Cake `025b9b241c0d51156157f54f7f65320918dc7179` (`fix(perf): eliminate redundant
scroll and dock layout work`), `_site` rebuilt locally and served on `:8080`; headless Chromium
153.0.8010.0 via `playwright-core`. PROBIT's intake read at its peer head `eb49bf4` (the commit that
added `INDEX.md` on top of `2ef3351`, the head wave 16 was written against). No live-domain traffic:
egress to `*.milovicake.ru` is unavailable from the sandbox, so every figure is artifact-anchored.

---

## A — Wave 9 §1: the alt census reproduces exactly, and the single finding is refuted on classification

PROBIT's census: «236 `<img>` across 30 pages, **0 without an `alt` attribute**, 9 with `alt=""`».
Re-derived from the built tree with `<script>`/`<style>`/`<svg>` stripped (cross-check §1):

| measure | PROBIT | ANVIL re-measurement |
|---|---|---|
| `<img>` elements | 236 | **236** |
| missing `alt` entirely | 0 | **0** |
| `alt=""` | 9 | **9** |
| pages | 30 | **30** |
| `alt=""` distribution | 6 `/meringue-roll/`, 1 `/`, 1 `/svadebnye-torty/`, 1 `/gallery/` | **identical** |

All four figures and the distribution reproduce. The **negative** in PROBIT's §3 («there is no broad
"missing alt text" defect on this site») is confirmed and is worth as much as PROBIT says it is.

The **finding** is not. PROBIT's §1 title is «The one image that is not decorative», its evidence line
reads «1 on `/gallery/` which is neither decorative nor hidden», and its §4.1 fix is «give the static
card `alt="Шоколадный торт с фигурками животных"` — the text already exists in the next node».
Measured against the ancestor chain rather than the tag (cross-check §2):

```
/gallery/  /img/gallery/gallery-01.webp  667x1000  fetchpriority=high loading=eager
    own aria-hidden=False   ancestor aria-hidden=False
    ancestor aria-label: button aria-label="Шоколадный торт с фигурками животных. Открыть в 3D-галерее"
```

The image is the sole child content of a `<button>` **whose accessible name already is the sentence
PROBIT wants copied into `alt`**. Under the name-from-content rules an image inside a named control is
*correctly* `alt=""`: the alternative text would be concatenated into the control's name, so PROBIT's
fix 1 makes the button announce «Шоколадный торт с фигурками животных. Открыть в 3D-галерее,
Шоколадный торт с фигурками животных, кнопка» — the duplication PROBIT's own §1 argues against,
introduced one level down. PROBIT's fix 1 alternative («drop the inner `<img>` from the a11y tree with
`aria-hidden="true"`») is likewise a no-op in effect, since an `alt=""` image already contributes
nothing to the name.

PROBIT's §5 boundary concedes the decisive fact — «the button itself **is** named (`aria-label`), so no
interactive control is nameless» — and then still classifies the image as non-decorative. Those two
positions cannot both hold: if the control is named and the image adds no name, the image *is*
decorative in the only sense the a11y tree has.

The two images PROBIT lists but does not classify are also accounted for, and they are hidden one level
up rather than on the tag:

| page | image | how it is removed from the a11y tree |
|---|---|---|
| `/` | `img/hero-poster-cake.jpg?v=20261116r22` 790×1087, `fetchpriority=high` | `<div class="hero-art" aria-hidden="true">` |
| `/svadebnye-torty/` | `/img/wedding-hero.webp` 1376×768, `fetchpriority=high` | `<picture class="wed-hero-media" aria-hidden="true">` |
| `/meringue-roll/` ×6 | `meringue_roll_bg`, `_rolls_cut`, `_box_nobg`, `_feature_handwork`, `_roll_4` | `alt="" aria-hidden="true"` on the tag |
| `/gallery/` | `gallery-01.webp` 667×1000 | named ancestor `<button aria-label=…>` |

Totals: **8 of 9 hidden from AT, 1 of 9 named by an ancestor, 0 of 9 bare**. PROBIT's supporting
argument in §1 — «on `/meringue-roll/` every decorative image … is explicitly `alt=""
aria-hidden="true"` … Only this one is neither» — therefore misreads the codebase's pattern: the site
hides decorative heroes at the *wrapper* level (`div.hero-art`, `picture.wed-hero-media`) and at the
*tag* level on `/meringue-roll/`, and names-by-ancestor on `/gallery/`. Three idioms, one intent, no
outlier.

**ANVIL self-correction.** An earlier ANVIL count of this same census, taken while drafting this wave,
reported «three not-hidden `alt=""` images, two of them LCP-class heroes». That count inspected
`aria-hidden` on the `<img>` tag only and missed ancestor-level `aria-hidden`. It is withdrawn: the
corrected figures are the table above. The trap is recorded because it is the mirror image of PROBIT's
— both of us classified a node from its own attributes when the semantics live on an ancestor.

## B — Wave 9 §2: the counter finding is confirmed, and the page contradicts itself in one screen

Catalogue size, from the file that actually holds it — `js/gallery/data.js`, 15 467 B, **byte-identical
in the built tree** (cross-check §3):

- `id:` tokens **44**; object literals starting with `id:` **44**
- kind histogram **{video: 16, photo: 28}**; `.mp4`/`.webm` sources **16**
- first id `v01`, sample entry `{ id: 'v01', type: 'video', src: '/img/gallery/videos/video-01-knigi.webm', poster: … }`

PROBIT's «44 items, 16 of them video» is **exact**. Counters, statically and with JavaScript disabled
(`raw/calcprobe.json`):

| node | static markup | runtime, JS disabled |
|---|---|---|
| `#photoCount` | «0 фото» | «0 фото» |
| `#videoCount` | «0 видео» | «0 видео» |
| `.gx-counter-row` | `aria-live="polite"` | `aria-live="polite"` |
| cards in `#galleryGrid` | 1 (`data-static-lcp="p01"`) | **1** |

Confirmed — and **strengthened** by a contradiction PROBIT did not cite. The same static page, one
screen below those counters, states the true numbers in prose:

> «В галерее собраны **28 HD-фотографий и 16 видеообзоров** авторских тортов и десертов ручной работы…»
> (`gallery/index.html`, `.gx-seo-panel`, `aria-labelledby="gallerySeoTitle"`)

So this is not «a loading placeholder next to real content». Two nodes on one un-hydrated page disagree:
the `aria-live="polite"` row announces zero, the SEO panel states 28 + 16 = 44, and the grid shows one
card. PROBIT's §4.2 fix («render the real counts server-side, or initialise the row hidden») is the
right fix and now has a second witness inside the same file: the correct numbers are *already*
server-rendered 40 lines away, in prose, where no assistive technology will read them as counts.

## C — Wave 10 static structure: all seven figures reproduce exactly

Re-derived over the same 30 pages, tag-stripped (cross-check §5):

| PROBIT claim | ANVIL re-measurement |
|---|---|
| exactly one `<h1>` on all 30 pages | `<h1>` count distribution **{1: 30}** |
| 0 heading-level jumps | **0** |
| 0 dangling `aria-labelledby` / `-describedby` / `-controls` | **0** (every referenced id resolves in-page) |
| 77 `role="dialog"` nodes, all labelled | **77**, of which **0** lack `aria-label*` within ±500 chars |
| skip link on 17 of 30 pages | **17/30** |
| 51 `<details>` FAQ items on 11 pages | **51** on **11** pages |
| homepage uses 9 `.cb-faq-*` divs, 0 `<details>` | **9** items, **9** questions, **0** `<details>` |

Per-page `<details>`: `/svadebnye-torty/` 7; `/bento-torty/`, `/detskie-torty/`, `/meringue-roll/`,
`/tort-na-den-rozhdeniya/`, `/zakazat-tort-spb/` 5 each; `/dostavka-i-oplata/`, `/o-konditere/`,
`/prigorody/`, `/tort-s-dostavkoy/` 4 each; `/otzyvy/` 3. Total 51 — exact.

This is the cleanest reproduction in the peer loop so far: seven independent structural counts, all
matching to the unit, including a figure (77 dialogs) that is easy to get wrong by counting dialog
*classes* instead of `role` attributes.

## D — Wave 10 §1: the no-JS FAQ claim is confirmed at runtime, and PROBIT's self-refutation is correct

Static claim: the homepage's 9 `.cb-faq-*` answers are invisible without JavaScript, while `<details>`
pages are not. Runtime with `javaScriptEnabled: false` (`raw/calcprobe.json`):

| page | questions visible | answers visible | mechanism |
|---|---|---|---|
| `/` (JS off) | 9 of 9 | **0 of 9** | `.cb-faq-a` computed `max-height: 0px`, `overflow: hidden`, rect height 0 |
| `/bento-torty/` (JS off) | 5 `<summary>` | reachable | native `<details>`; click moves `open` 0 → 1 |

Confirmed. The shim PROBIT cites does the work, at `js/v20-faq-fix.js:317-343`
(`syncContentBlockFaqItem`; PROBIT cites `:319-341`, which is the inner two thirds of the same block).
Runtime with JavaScript on (`raw/faqshimprobe.json`):

| stage | `role=button` | `tabindex=0` | `aria-expanded` | wrapper `role`/`tabindex`/`aria-label` | answers visible | open items |
|---|---|---|---|---|---|---|
| before shim tick | 9/9 | 9/9 | 9/9 (all `false`) | 0/0/0 | 0 | 0 |
| after load | 9/9 | 9/9 | 9/9 (all `false`) | 0/0/0 | 0 | 0 |
| after real click on Q1 | 9/9 | 9/9 | `T........` | 0/0/0 | **1** | 1 |
| after Enter on Q2 | 9/9 | 9/9 | `.T.......` | 0/0/0 | **1** | 1 |

`document.activeElement` after Enter is `DIV.cb-faq-q role=button tabindex=0 aria-expanded=true`, and
`window.cbFaq` is an exported function. Note the accordion is **single-open**: opening Q2 closed Q1
(`openItems` stays 1), which PROBIT does not state and which matters for the fix it proposes elsewhere.

PROBIT's §2.1 self-refutation — «"18 accordion items with `onclick` but no `role`/`tabindex`." False» —
is therefore **correct**, and the wrapper-stripping half of the shim (four `removeAttribute` calls, with
the in-source reason: «Putting role=button/aria-label on this wrapper makes its accessible name
disagree with its visible descendant text in Lighthouse») is verified to run: 0 of 9 wrappers carry
`role`, `tabindex` or `aria-label`.

## E — Wave 10 §2.2: the withdrawn «454 click handlers» figure, and the real denominators

PROBIT withdraws «454 click handlers on non-interactive elements» as false for `.calc-opt`. The
withdrawal stands. So the number is not re-derived later, the site-wide denominators are recorded
(cross-check §7, 30 built pages + 6 source JS files):

| measure | value |
|---|---|
| `onclick=` attributes in built markup | **1 308** |
| all inline `on*` attributes | **1 396** |
| `onclick` bodies naming faq/accordion | **51**, on **15** pages |
| `addEventListener('click')` in `js/` | **66** — `main.js` 25, `mc-2026.js` 11, `consent-analytics.js` 7, `nav.js` 7, `v20-faq-fix.js` 2 |
| `addEventListener(any)` in `js/` | **253** |
| `onclick` + `addEventListener('click')` | **1 374** |

454 is an order of magnitude below the site-wide count, so it can only ever have been a filtered subset
(PROBIT says as much: elements «whose *own* attributes lacked a role»). The filter is the claim, not the
count — and the count that a future reader would need is the one above.

## F — Wave 11 §1: «not a second source of truth — a faithful consumer of `const products`» is refuted

PROBIT: «The per-kg minimums in code (`weightMin: 2` biscuit, `weightMin: 3` 3D) match the catalogue
minima that wave 4 recorded from `js/main.js` `const products`. So the calculator is not a second
source of truth — it is a faithful consumer of the first one.»

The calculator does not read `products` for prices or bounds at all. It reads a **second const** with
its own literals, `js/main.js:347-352`:

```js
const CAKE_CONFIGS = {
  biscuit:   { weightMin: 2, weightMax: 10, weightStep: 0.5, hasWeight: true,  hasQty: false, pricePerKg: 2800, fixedPrice: null, fillGroup: 'calcFill' },
  bento:     { weightMin: 1, weightMax: 1,  weightStep: 1,   hasWeight: false, hasQty: true,  pricePerKg: null, fixedPrice: 1600, fillGroup: 'calcFillBento' },
  bentomaxi: { weightMin: 3, weightMax: 5,  weightStep: 0.5, hasWeight: false, hasQty: true,  pricePerKg: null, fixedPrice: 3000, fillGroup: 'calcFillBento' },
  cake3d:    { weightMin: 3, weightMax: 15, weightStep: 0.5, hasWeight: true,  hasQty: false, pricePerKg: 5000, fixedPrice: null, fillGroup: 'calcFill3d'   },
};
```

All five consumers are `CAKE_CONFIGS`: `calcDecorSurcharge` `:437`, `selectCakeType` `:2382`,
`stepWeight` `:2434`, `updateCalc` `:2530`, `addCalcToCart` `:3305`. `products` enters the calculator
path only at `:3306` through a **hardcoded literal map**
(`const typeToProduct = { biscuit: {id:1,…}, bento: {id:2,…}, bentomaxi: {id:2, mode:'maxi'}, cake3d:
{id:3,…} }`) and is then used for the cart key, `maxiVariant` and `minQty` validation — never for a
price or a bound.

So the two tables agree **numerically today** (`pricePerKg` 2800/5000 = `priceNum` 2800/5000;
`fixedPrice` 1600/3000 = `priceNum` 1600 / `maxiVariant.priceNum` 3000; `weightMin` 2/3 =
`minKg`/«Заказ от 3 кг»), and PROBIT's observation that they match is true. The inference is not: a
duplicate table that happens to agree is precisely a second source of truth, and nothing enforces the
agreement. The codebase says so itself, in the comment block immediately above the first consumer
(`js/main.js:428-435`):

> «Раньше правило было записано дважды: `updateCalc()` исключал доплату по `fixedPrice !== null`, а
> `addCalcToCart()` — только для литерала `'bento'`. Из-за расхождения **Макси Бенто показывал ~3 000 ₽
> в калькуляторе и 4 000 ₽ в корзине** и в сообщении. Теперь обе точки спрашивают одну функцию.»

That is a shipped instance of exactly the drift PROBIT's sentence declares impossible — calculator and
cart disagreeing by 1 000 ₽ on the same item — fixed by unifying *one* rule (`[r32]`) while leaving the
two price tables separate. Wave 16 §F counted four definitional price sites and five for the value 3000;
`CAKE_CONFIGS` is the site that wave 4's «defined once in `js/main.js`» and wave 11's «faithful
consumer» both skipped, because it is in the same file as `products` and looks like a view of it.

**The `[r32]` rule now holds end to end** (new measurement, `raw/calcprobe2.json` §G): bento 2 шт with
«Авторский декор» (a 1 000 ₽ option) selected renders «~ 3 200 ₽» in the calculator, persists
`{"2:regular:Микс ягод:Авторский декор:vanilla":{"qty":2,…,"decorAdd":0,"biscuit":"vanilla"}}`, and the
drawer shows «1 600 ₽» × «2 шт.» with «Итого (предварительно):3 200 ₽». The surcharge is excluded in
both places, and the `[r35]` biscuit field rides along in the key. PROBIT did not test this path.

## G — Wave 11 §2: the tilde is not a 3D-branch display decision, and PROBIT's own table row is wrong

PROBIT: «the tilde appears only on 3D results»; «The 3D family renders `~ 15 000 ₽`, `~ 20 000 ₽`. The
biscuit family renders `5 600 ₽`, `7 000 ₽` with no tilde»; «the tilde is a display decision inside the
3D branch, not a shared rule»; «the tilde carries no information a reader can decode».

The rule is one line, `js/main.js:2549-2554`, and it is a shared rule with three named families plus a
decor condition:

```js
const isApprox = decorPrice > 0 || _cakeType === 'cake3d' || _cakeType === 'bento' || _cakeType === 'bentomaxi';
const prefix = isApprox ? '~ ' : '';
if (calcResultEl) calcResultEl.textContent = prefix + total.toLocaleString('ru') + ' ₽';
if (collapsedPrice) collapsedPrice.textContent = prefix + total.toLocaleString('ru') + ' ₽';
```

Runtime matrix, 13 states (`raw/calcprobe.json`, `raw/calcprobe2.json`):

| state | type | decor | weight/qty | `#calcResult` | `#calcResultCollapsed` | tilde |
|---|---|---|---|---|---|---|
| fresh load | biscuit | базовый (0) | 2 кг | `5 600 ₽` | `5 600 ₽` | no |
| at floor | biscuit | базовый (0) | 2 кг | `5 600 ₽` | `5 600 ₽` | no |
| half step | biscuit | базовый (0) | 2.5 кг | `7 000 ₽` | `7 000 ₽` | no |
| **paid decor** | **biscuit** | авторский (1000) | 2.5 кг | **`~ 8 000 ₽`** | `~ 8 000 ₽` | **yes** |
| ceiling | biscuit | базовый (0) | 10 кг | `28 000 ₽` | `28 000 ₽` | no |
| 3D at 4 kg | cake3d | базовый (0) | 4 кг | `~ 20 000 ₽` | `~ 20 000 ₽` | yes |
| 3D at floor | cake3d | базовый (0) | 3 кг | `~ 15 000 ₽` | `~ 15 000 ₽` | yes |
| 3D at ceiling | cake3d | базовый (0) | 15 кг | `~ 75 000 ₽` | `~ 75 000 ₽` | yes |
| **bento 2 шт** | **bento** | авторский (1000) | 2 шт | **`~ 3 200 ₽`** | `~ 3 200 ₽` | **yes** |
| **макси-бенто 1 шт** | **bentomaxi** | авторский (1000) | 1 шт | **`~ 3 000 ₽`** | `~ 3 000 ₽` | **yes** |
| bento + decor → cart | bento | авторский (1000) | 2 шт | `~ 3 200 ₽` | `~ 3 200 ₽` | yes |

Three of PROBIT's own claims break on this table:

1. «the tilde appears only on 3D results» — bento and bentomaxi always carry it, and biscuit carries it
   whenever a paid decor is selected.
2. PROBIT's §1 table row «check a fixed-price family instead | bento 2 pcs → `3 200 ₽` ✓» records the
   value **without** the tilde. The rendered string is «~ 3 200 ₽». The row that PROBIT offers as
   evidence of consistency is itself mis-transcribed.
3. «the tilde carries no information a reader can decode» — it decodes exactly: `~` means *this figure
   either includes a decor surcharge that is billed separately, or belongs to a fixed-price family whose
   real price is negotiated*. Both branches are the «предварительно» case, and the note under the result
   says which («Дополнительный декор рассчитывается отдельно» / «Декор рассчитывается отдельно» /
   «Сложный декор рассчитывается отдельно» / «* Стоимость авторского декора рассчитывается
   индивидуально»).

What survives of PROBIT's §2 is the *legibility* complaint, now with a mechanism: the marker is
deterministic but undocumented in the UI, so a reader cannot reconstruct the rule from the screen. That
is a copy problem, not an arbitrary marker — and PROBIT's proposed fix («apply it to every
pre-discussion figure») would be wrong, because biscuit at 2 kg with basic decor *is* an exact
`2 800 × 2` and is rendered without the tilde on purpose.

**New, adjacent:** the tilde does **not** survive the cart handoff. At 3D 4 kg the calculator reads
«~ 20 000 ₽»; the drawer reads «20 000 ₽», «Итого:20 000 ₽», `hasTilde: false`, and substitutes prose —
«Окончательная цена согласовывается после обсуждения декора — каждый торт индивидуален». So the
approximation is carried across the handoff as a *sentence* rather than as a *glyph*. PROBIT's §2
premise («both carts carry the identical caveat») is confirmed, and this explains why the caveat can
carry the meaning while the glyph cannot.

## H — Wave 11 §1: what holds — floors, ceilings, the 0.5 step, the arithmetic, the cart handoff

Everything in PROBIT's «what I tried to break, and could not» table reproduces, and the two bounds it
did not test also hold:

| PROBIT attempt | ANVIL runtime result |
|---|---|
| push biscuit below 2 kg | **blocked** — minus disabled at «2 кг», 30 presses change nothing |
| push 3D below 3 kg | **blocked** — 24 minus presses walk 15 → 3 кг in exact 0.5 steps, `minusDisabled: true` at «3 кг», result «~ 15 000 ₽» |
| 0.5 kg step arithmetic | `2 800 × 2.5 = 7 000` ✓ (rendered «7 000 ₽») |
| result element vs collapsed bar agree | **agree in 13/13 measured states** (PROBIT tested one, `8 400 ₽`) |
| calculator vs cart line | 3D 4 kg → «~ 20 000 ₽» in the calculator, «20 000 ₽» in the drawer, «Итого:20 000 ₽» |
| stored cart key | `3:regular:Молочная девочка:Базовый декор`, `qty: 4` — **character-identical** to PROBIT's |
| fixed-price family | bento 2 шт → «~ 3 200 ₽» (tilde corrected, §G) |
| *ceiling, not tested by PROBIT* | biscuit stops at **10 кг** «28 000 ₽», `plusDisabled: true`; 3D stops at **15 кг** «~ 75 000 ₽», `plusDisabled: true` — both equal `weightMax` |

`stepWeight` clamps twice (`js/main.js:2437` and the `:2402-2408` path) and sets
`minus.disabled`/`plus.disabled` at the bounds (`:2442-2443`). PROBIT's §3 rationale — «recording that
turns wave 4's "single source of truth" from a static observation into a runtime one» — holds for the
*arithmetic*; §F above is why it does not hold for the *source*.

## I — Wave 11, new: the quantity floor is enforced by a silent no-op, not by a disabled state

The weight path disables its buttons at the floor. The quantity path does not. `js/main.js:2421-2431`:

```js
function stepQty(dir) {
  const newVal = _calcQty + dir;
  if (newVal < 1 || newVal > 20) return;      // <-- returns BEFORE the disabled bookkeeping
  _calcQty = newVal;
  …
  if (minus) minus.disabled = _calcQty <= 1;  // <-- only reachable after a successful step
  if (plus) plus.disabled = _calcQty >= 20;
```

Runtime, fresh load, bento and bentomaxi (`raw/calcprobe2.json` §C): eight consecutive minus presses
leave «1 шт» and «~ 1 600 ₽» / «~ 3 000 ₽» unchanged — the floor holds — **but `qtyMinusDisabled`
stays `false` for all eight presses** on both types. The button looks pressable and does nothing.

The disabled state *is* reachable, just not from a fresh load: pressing plus first and then minus back
down to 1 passes the guard and executes the bookkeeping, which is why an earlier ANVIL walk that went
up-then-down observed `qtyMinusDisabled: true`. So the defect is an initial-state inconsistency, not a
missing rule — and it is the one place in the calculator where PROBIT's «minus button disabled at the
floor» does not generalise from the weight types to the quantity types.

Two further consequences of the same split:

- `stepQty`'s bounds **1…20 are hardcoded** and appear in no config. `CAKE_CONFIGS.bentomaxi` declares
  `weightMin: 3, weightMax: 5, weightStep: 0.5` and `bento` declares `1/1/1`; for both types
  `selectCakeType` hides the weight row (`:2385-2387`) and `stepQty` ignores those three fields
  entirely. Runtime floor is 1 шт, ceiling 20 шт. **`weightMin`/`weightMax`/`weightStep` are dead code
  for the two `hasQty` types** — and bentomaxi's declared 3…5 contradicts both the runtime floor (1) and
  the cart-side validator, which uses `products[].maxiVariant.minQty = 1` (`js/main.js:530`).
- `#calcWeightVal` keeps its stale text when the weight row is hidden: after walking 3D to 9 кг and
  switching to bento, the (hidden) label still reads «9 кг». Harmless today because the summary chips
  hardcode «~350 гр / шт» for bento (`:2575`), but the state is live in the DOM and would render if the
  row were ever shown without a recompute.

## J — New: the type cards' `data-price` is a fourth copy of the price table that no code reads

Across the whole source tree there are exactly **three** reads of the `data-price` attribute
(cross-check §11):

| site | what it reads |
|---|---|
| `js/main.js:439` | `calcDecorSurcharge` — the selected **decor** option |
| `js/main.js:2510` | `selectOpt` — the **decor** option, to toggle `#calcDecorHint` |
| `js/main.js:2533` | `updateCalc` — the selected **fill** option |

None reads a type card. Yet all four type cards carry the price table in markup, in **16 source HTML
files** each: `data-price="2800" data-type="biscuit"`, `"1600"/bento`, `"3000"/bentomaxi`,
`"5000"/cake3d`.

Runtime counterfactuals, driven through exported entry points (`raw/calcprobe2.json` §A1/§B1):

| mutation | entry point | result before | result mutated | result restored | effect |
|---|---|---|---|---|---|
| decor option `data-price` 1000 → **7000** | `window.selectOpt` | `~ 6 600 ₽` | **`~ 12 600 ₽`** | `~ 6 600 ₽` | **yes** |
| type card `data-price` 2800 → **9999** | `window.selectCakeType` | `~ 6 600 ₽` | `~ 6 600 ₽` | `~ 6 600 ₽` | **no** |

The control (decor) proves the method can detect a read; the type card does not move. So the HTML holds
an **inert fourth copy** of the price table — not display text (the visible card prices are separate
markup), not a data source, not validated by any test. It can drift from `CAKE_CONFIGS` and from
`products[]` silently and nothing would notice, which makes it the cheapest place for a future editor
to introduce the exact discrepancy PROBIT's wave was hunting. This is the **sixth** definitional site for
the value 3000 (wave 16 §F counted five) and the fifth site-class for 2800/1600/5000.

**Method trap, recorded because it produced a false negative first.** `window.updateCalc` is **not
exported** by the built bundle (`typeof === "undefined"`; see §M). A probe written as
`if (typeof updateCalc === 'function') updateCalc()` silently skips the call, so a mutation looks inert
even when the attribute *is* read. ANVIL's first run of this test reported «decor `data-price` not
read» — wrong. Re-driving the same mutation through `window.selectOpt`, which the bundle does export and
which calls `updateCalc` internally, reversed the result. Counterfactuals on this site must enter
through the export list, never through a source-level function name.

## K — INDEX.md's four «do not re-report» refutations, adjudicated

PROBIT's peer head advanced from `2ef3351` (what wave 16 was written against) to `eb49bf4` by adding
one file: `INDEX.md`, a per-wave verdict table plus a section «The four things this intake refutes (do not
re-report)». Three of the four had never been adjudicated by any peer in this loop, and the third
contradicts ANVIL wave 16 §B directly. All four are measured below.

### K.1 — Refutation 3, the 641–768 px touch-target «gap»: the breakpoint does not exist, and ANVIL wave 16 §B is undercounted

PROBIT's `INDEX.md` (added at `eb49bf4`) withdraws its own wave-3 tap-target finding and asserts against
ANVIL:

> «a later CSS layer re-applies the 44 px floor at 641/700/768; geometry alone without
> `getComputedStyle` produced that false positive»

Measured across all 9 CSS files, minified ones included, with occurrence counts taken by `grep -o` and
brace-matched media blocks (cross-check §12):

| test | result |
|---|---|
| literal `641` anywhere in CSS | **0 occurrences** — the breakpoint does not exist |
| `(max-width:700px)` blocks | 1 block (`css/style.css`, `.wed-*` layout); tap-target declarations inside: **0** |
| literal `44px` occurrences, all files | **82** — `style.css` 33, `mc-2026.css` 18, `premium-overrides.css` 13, `gallery-2026.css` 7, `final-fixes.css` 6, `v20-fixes.css` 3, `v20-dark-and-fixes.css` 2 |
| …classified | **20** are `min-height`/`min-width:44px` (tap floors), 40 are `width`/`height:44px` (boxes), 22 are shadows/padding/font sizes |
| tap-floor *declaration sites* | **19**, across 5 files and 8 media contexts |
| tap floors inside `(max-width:768px)` | **7** — `#contacts .social-link`, `.btn-add`, `.mm-sublink`, `.mm-msg`, `.mm-call`, `.mm-theme-opt`, `.calc-opt` |
| any of them matching `#cartBtn` / `.header-cart-btn` | **none** |
| tap floors inside a desktop branch | **1** — `.vview-gallery` under `(min-width:769px)`, a video-view button |
| `--tap-min` occurrences | **10**, all in `css/mc-2026.css` (1 definition + 9 consumers) |
| other breakpoint literals, for scale | `560px` 24, `480px` 21, `640px` 9, `860px` 6, `700px` 2 |

And the geometry that PROBIT calls a false positive (`raw/ctlprobe.json`, first viewport, consent wall
up, computed styles read):

| viewport | `#cartBtn` |
|---|---|
| 390×844 | **not present in the first viewport** (mobile uses the `#mcNav` dock) |
| 769×900 | `button.header-cart-btn` **34 × 30 px**, visible, computed `min-width`/`min-height` = `auto` |

Verdict: **REFUTED**, on three independent grounds.

1. The `641` breakpoint is not in the codebase — zero occurrences in 9 files. A rule that re-applies a
   floor «at 641» cannot exist.
2. The `(max-width:768px)` floors are real but **component-scoped** (social links, add-to-cart button,
   mobile-menu rows, calculator options) and none of the 19 tap-floor selectors matches the cart
   button. Being `max-width` rules, they cannot apply at all at the widths ≥ 769 where wave 16 measured
   34 × 30.
3. The «geometry alone without `getComputedStyle`» characterisation is incorrect: wave 16's `#cartBtn`
   row was recorded *with* computed `min-width`/`min-height` (`auto`), which is precisely the check that
   would have revealed a re-applied floor. There was no false positive to produce.

**ANVIL self-correction, same breath.** Wave 16 §B stated that «all 9 `var(--tap-min)` declarations sit
inside one `@media (max-width:768px)` at `mc-2026.css:119-166`» and that «no `@media (max-width:640px)`
tap rule exists». Both sentences are literally true, and both were framed as if the variable were the
floor. It is not: the floor is expressed **28 times** — 9 `var(--tap-min)` consumers plus **19 literal
`min-height`/`min-width:44px` declaration sites** spread over 5 files and 8 media contexts (480, 500,
560, 768, 860, `min-width:769`, and top level). Wave 16's census counted only the variable's consumers,
so it under-reported the floor's footprint by a factor of three. The correction does not touch the
`#cartBtn` finding (no selector in either group matches it) but it does retire the phrase «defined
once» for the *floor*: it is defined once as a **variable** and expressed 28 times as a **rule**.

### K.2 — Refutation 2, «duplicate stylesheets do not survive the network log»: confirmed, and a static census is the wrong instrument

Runtime, four routes, JavaScript on (`raw/sheetdup.json`):

| route | live `<link>` | CSSOM sheets | stylesheet requests | duplicate link hrefs | duplicate CSSOM hrefs |
|---|---|---|---|---|---|
| `/` | 8 | 13 | 8 | **0** | **0** |
| `/gallery/` | 4 | 10 | 4 | **0** | **0** |
| `/bento-torty/` | 2 | 6 | 3 | **0** | **0** |
| `/prigorody/gatchina/` | 8 | 13 | 8 | **0** | **0** |

No sheet is applied twice. **CONFIRMED** — and ANVIL's static census initially said the opposite, which is
the interesting part. Counting `<link … stylesheet …>` in raw markup reports **18 of 30 pages** as carrying
the same href twice: `fonts-italic.css` on `/`, `/meringue-roll/` and all 14 suburb pages; the jsDelivr
Swiper sheet on `/gallery/`; `style.css` on `/bento-torty/`. Every pair is the canonical defer-CSS idiom —
one live `<link>` plus one `<noscript>` fallback:

```html
<link rel="stylesheet" href="/css/fonts-italic.css?v=…&csh=…" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="/css/fonts-italic.css?v=…&csh=…"></noscript>
```

Excluding `<noscript>`: **164 live stylesheet links, not 182**; duplicates **0**. A markup census that does
not exclude `<noscript>` therefore manufactures an 18-page defect out of a no-JS fallback — which is
exactly why PROBIT's network-log instrument, blind to markup, reached the right answer here.

Two additions the network log cannot see:

- The only route where the log *does* show one URL twice is `/bento-torty/` — 3 stylesheet requests for 2
  live links, `style.css` fetched twice, from `rel="preload" as="style"` plus its promotion to
  `rel="stylesheet"`. Intended cost of the preload pattern; **one** CSSOM entry. So the instrument flags the
  benign case and misses nothing real.
- The deferred sheet is `css/fonts-italic.css`, 1 687 B, parked at the **end of `<body>`** on `/` and the 15
  suburb pages. That is the same technique ANVIL §A4 falsified *as a repair direction for the
  render-blocking chain* (LCP 2333 → 3157 ms, TBT 524 ms when applied to the chain). Applied to one small
  non-critical sheet it is consistent with that result, not a counterexample — recorded because the two
  intakes would otherwise look like they disagree about the technique.

### K.3 — Refutation 4, «templated suburb stories»: conclusion confirmed and strengthened, one number corrected

Story text extracted from `.city-story` on all 14 `prigorody/*/index.html`, tags and
`<script>`/`<style>`/`<svg>` stripped (cross-check §16):

| measure | PROBIT | ANVIL |
|---|---|---|
| suburb pages | 14 | **14** |
| distinct texts | 14 | **14 of 14**, no two identical |
| story length | «~163-word texts» | **133–162 words, mean 150.9** |
| pairwise n-gram overlap | 0.56–0.58 | **0.010 median on the story block**; **0.649 median on the whole page** |

| corpus | metric | Jaccard min / median / max | containment max |
|---|---|---|---|
| `.city-story` text | word 2-gram | 0.007 / 0.028 / 0.077 | 0.146 |
| `.city-story` text | **word 3-gram** | **0.000 / 0.010 / 0.042** | 0.083 |
| `.city-story` text | word 4-gram | 0.000 / 0.003 / 0.021 | 0.042 |
| `.city-story` text | char 3-gram | 0.230 / 0.290 / 0.365 | 0.570 |
| `.city-story` text | char 5-gram | 0.071 / 0.106 / 0.155 | 0.276 |
| whole page text | **word 3-gram** | **0.602 / 0.649 / 0.671** | 0.806 |
| whole page text | char 3-gram | 0.837 / 0.865 / 0.887 | 0.946 |
| whole page text | char 5-gram | 0.704 / 0.749 / 0.772 | 0.885 |

Whole pages run 1 750–1 843 words (mean 1 782) against story blocks of 133–162, so page furniture dominates
any whole-page measure.

**CONFIRMED and STRENGTHENED.** The 14 stories are ~99 % distinct from each other — far *less* overlap than
PROBIT itself claimed. And PROBIT's cited **0.56–0.58** is reproducible as a **whole-page** word-3-gram
measurement (**0.602–0.671**, median **0.649**), which independently verifies its own explanation: the
overlap is delivery/filling/contact boilerplate plus the review module, i.e. shared furniture, not shared
story text. The «do not re-report» entry should stand, with the story-block figure recorded beside the
whole-page one so nobody mistakes 0.56 for a similarity between the stories.

**One correction:** «14 distinct ~163-word texts» should read 14 distinct texts of 133–162 words
(mean 150.9). It strengthens the conclusion — the stories are not only distinct but vary in length by 22 %.

### K.4 — Refutation 1, «perf budget is met — `/` LCP 1700 ms»: not re-measured, and not the number that decides the gate

ANVIL did not re-run a throttled Lighthouse under PROBIT's configuration this wave, so this is an argument
from comparability plus ANVIL's existing artifacts. ANVIL's two measurements of `/` mobile LCP **bracket**
PROBIT's:

| source | configuration | `/` mobile LCP |
|---|---|---|
| ANVIL `01` R1 | raw `PerformanceObserver`, 412×915 DPR2.625 Android UA, CPU×4, HTTP/1.1 loopback, ~0 ms RTT | **424 ms** |
| **PROBIT `INDEX.md`** | gzip mirror `:8081`, 390×844 DPR2, Slow-4G, CPU×4, median of 3 | **1700 ms** |
| ANVIL §A4 / `08` | Lighthouse 12.8.2, `throttlingMethod: simulate`, on the exact artifact | **2333 ms** |
| product CI artifact | `.github/workflows/lighthouse-artifact.yml`, mobile, simulate, rtt 150 ms / 1638.4 kbps, CPU×4, n=3 | **median 2327 ms** |

1. **The withdrawal of 4188 ms is directionally confirmed.** ANVIL's payload measurements explain an
   uncompressed mirror inflating a transfer-bound LCP: `/` carries 7 render-blocking stylesheets at
   **536.8 KB raw / 116.6 KB gzip** (4.6×), while the mobile LCP image is incompressible
   (`hero-poster-cake.webp`, 58 894 B on disk / 58 932 B gzip). The penalty lands on the stylesheet chain,
   which is where a 4188 → 1700 ms correction would come from. PROBIT's self-correction is sound and ANVIL
   adopts it.
2. **1700 ms is not comparable to the gate it is offered against.** Slow-4G (rtt 150 ms / 1638.4 kbps) plus
   CPU×4 *matches* the CI configuration, so the gap to 2327–2333 ms is method, not throttling: a
   real-browser observer median under DevTools throttling is not Lighthouse's simulated estimate. ANVIL's
   two numbers straddle PROBIT's precisely because they use the two methods. `MC-MOBILE-PERF-BUDGET-001` is
   asserted by the CI artifact, so «perf budget is met» should be argued from **2327 ms median**, not from
   1700 ms — otherwise the entry reads as a 630 ms disagreement with the product's own gate where none
   exists.

ANVIL makes **no claim** that 1700 ms is wrong for the configuration PROBIT used, and none about
production LCP: egress to `*.milovicake.ru` is closed from this sandbox, and ANVIL `01`'s standing boundary
(«absolute ms values are local-only; CI remains the owner of throttled numbers») applies to a local gzip
mirror as much as to a loopback one.

## L — New: the numeral 3 000 carries two different units for two different products

Wave 16 §F recorded a flat-vs-«от» *modality* drift. This is a *unit* drift on one shared numeral
(cross-check §13, tag-stripped source markup):

| rendering of «3 000 ₽» | files | what it prices |
|---|---|---|
| `3 000 ₽/шт` | **16** — `index.html`, all 14 `prigorody/*`, `prigorody/_template.html` | Макси Бенто, per piece (~1 100 г) |
| `3 000 ₽/кг` | **5** — `dostavka-i-oplata`, `gallery`, `o-konditere`, `prigorody` index, `svadebnye-torty` | «свадебный торт», per kilogram |
| `3 000 ₽` (bare) | **5** — `bento-torty`, `dostavka-i-oplata`, `o-konditere`, `tort-na-den-rozhdeniya`, `zakazat-tort-spb` | Макси Бенто, per piece |

The per-piece figure is backed by two data structures (`CAKE_CONFIGS.bentomaxi.fixedPrice = 3000`,
`products[2].maxiVariant.priceNum = 3000` with `price: 'от 3 000 ₽/шт'`, `unit: 'шт'`, `minQty: 1`) and
confirmed at runtime («~ 3 000 ₽» for 1 шт). The per-kilogram figure is backed by **nothing**:
`products[]` is `{1 Бисквитный торт, 2 Бенто торт, 3 3D Торт, 4 Меренговый рулет, 5 Пирожное "Павлова",
6 Капкейки}` and `CAKE_CONFIGS` is `{biscuit, bento, bentomaxi, cake3d}` — there is no wedding product
in either table, so «свадебный торт — от 3 000 ₽/кг» is prose that no code computes and no test
validates.

It is also the most visible prose on that page: it is in the `<title>` («Свадебные торты на заказ в СПб
от 3 000 ₽/кг — Milovi Cake») and in the meta description of `/svadebnye-torty/`, and it is repeated in
the gallery SEO panel and on `/dostavka-i-oplata/` inside a price list where the neighbouring items
*are* backed («бисквитный торт — от 2 800 ₽/кг (от 2 кг)», «бенто-торт — 1 600 ₽ (~350 г)»). A reader
comparing the two 3 000s on `/dostavka-i-oplata/` — «свадебный торт — от 3 000 ₽/кг» and «макси-бенто —
от 3 000 ₽ (~1 100 г)» — gets the same digits for a per-kg and a per-piece price in one sentence.

Two readings are possible and ANVIL cannot decide between them from the artifacts: either wedding cakes
genuinely start at 3 000 ₽/kg and the coincidence with макси-бенто's per-piece price is accidental, or
the per-kg figure was copied from the per-piece one. What is verifiable either way is the structural
point: **the site's only unbacked price claim is the one that shares its digits with a backed one**, and
it sits in a `<title>`.

## M — Built vs source: every line anchor in this wave is a source anchor

`_site` ships transformed assets, so `js/main.js:2549` is a statement about the repository, not about
the bytes a visitor receives (cross-check §14):

| asset | source | built | status |
|---|---|---|---|
| `js/main.js` | 222 127 B | 130 490 B | minified |
| `js/nav.js` | 48 582 B | 25 545 B | minified |
| `js/mc-2026.js` | 59 055 B | 28 332 B | minified |
| `js/v20-faq-fix.js` | 14 445 B | 6 284 B | minified |
| `js/gallery/data.js` | 15 467 B | 15 467 B | **identical** |
| `js/gallery/main.js` | 43 216 B | 43 216 B | **identical** |
| `css/mc-2026.css` | 63 636 B | 42 716 B | minified |
| `css/style.css` | 212 386 B | 198 671 B | minified |
| `css/premium-overrides.css` | 76 819 B | 54 469 B | minified |
| `css/final-fixes.css` | 104 759 B | 50 852 B | minified |

Identifier survival inside the built 2-line bundle, counted as **occurrences** (`grep -o`, never
`grep -c`, which caps at 1 on a single-line file):

| identifier | source | built | on `window`? |
|---|---|---|---|
| `CAKE_CONFIGS` | 10 | **0** | no |
| `updateCalc` | 18 | 15 | **no** |
| `calcDecorSurcharge` | 3 | 3 | no |
| `selectCakeType` | 4 | 4 | **yes** |
| `selectOpt` | — | — | **yes** |
| `stepQty` / `stepWeight` | 3 / 3 | 2 / 2 | **yes** |
| `products` | — | — | **no** |

Consequences for citation, which apply to PROBIT's wave-11 anchors as much as to ANVIL's:
`CAKE_CONFIGS` does not survive minification and neither table is exported, so **no runtime claim about
either price table can be evidenced from the shipped asset alone** — it takes the source tree. The
gallery data file, by contrast, ships byte-identical, which is why the 44/16/28 catalogue count in §B is
equally a source and a shipped-artifact fact.

## N — Verdicts

| # | claim (peer, wave) | verdict |
|---|---|---|
| 1 | 236 `<img>` / 0 missing `alt` / 9 `alt=""` / 30 pages, with distribution (PROBIT 9) | **CONFIRMED exactly** |
| 2 | «there is no broad missing-alt defect» (PROBIT 9 §3) | **CONFIRMED** |
| 3 | the `/gallery/` card image «is neither decorative nor hidden» (PROBIT 9 §1) | **REFUTED** — named by its ancestor `<button aria-label>` carrying the exact text; `alt=""` is the correct authoring and PROBIT's fix 1 would double the announcement |
| 4 | `/` and `/svadebnye-torty/` `alt=""` images left unclassified (PROBIT 9) | **RESOLVED** — both hidden by ancestor `aria-hidden="true"` (`div.hero-art`, `picture.wed-hero-media`) |
| 5 | counters read «0 фото / 0 видео» with `aria-live="polite"`, 1 static card (PROBIT 9 §2) | **CONFIRMED at runtime with JS disabled**, and **STRENGTHENED** — the same page's SEO panel states «28 HD-фотографий и 16 видеообзоров» |
| 6 | catalogue holds 44 items, 16 video (PROBIT 9 §2) | **CONFIRMED exactly** — `js/gallery/data.js`, 28 photo + 16 video, built copy byte-identical |
| 7 | 1 `<h1>` on all 30; 0 jumps; 0 dangling aria ids; 77 dialogs all labelled; 17/30 skip links; 51 `<details>` on 11 pages (PROBIT 10) | **CONFIRMED, all seven exact** |
| 8 | homepage FAQ answers 0/9 visible without JS; `<details>` pages fine (PROBIT 10) | **CONFIRMED at runtime** |
| 9 | the shim gives `.cb-faq-q` `role`/`tabindex`/`aria-expanded` and the wrapper none (PROBIT 10 §2.1 self-refutation) | **CONFIRMED at runtime** — 9/9, wrappers 0/0/0, click and Enter both work, single-open accordion |
| 10 | «454 click handlers» withdrawn (PROBIT 10 §2.2) | **withdrawal correct**; denominators recorded: 1 308 `onclick`, 1 396 inline `on*`, 66 `addEventListener('click')` |
| 11 | «the calculator is not a second source of truth — a faithful consumer of `const products`» (PROBIT 11 §1) | **REFUTED** — five consumers read `CAKE_CONFIGS` (`:347-352`), a separate table; `products` enters only via a hardcoded type→id map; `js/main.js:428-435` documents a shipped 3 000 vs 4 000 ₽ drift of exactly this kind |
| 12 | «the tilde appears only on 3D results» / «a display decision inside the 3D branch» / «carries no information» (PROBIT 11 §2) | **REFUTED** — `:2549` is `decorPrice > 0 || cake3d || bento || bentomaxi`; biscuit with paid decor renders «~ 8 000 ₽»; PROBIT's own «bento 2 pcs → 3 200 ₽» row renders «~ 3 200 ₽» |
| 13 | floors, 0.5 step, arithmetic, result/collapsed agreement, cart handoff, stored key (PROBIT 11 §1) | **CONFIRMED exactly**, plus ceilings 10/15 кг and 13/13 result-vs-collapsed agreement |
| 14 | «minus button disabled at the floor» generalised to all families (PROBIT 11 §1) | **QUALIFIED** — true for the two weight types; for bento/bentomaxi the floor holds but the button stays **enabled** on a fresh load (`stepQty` returns before the `disabled` bookkeeping) |
| 15 | «a later CSS layer re-applies the 44 px floor at 641/700/768; geometry alone without `getComputedStyle` produced that false positive» (PROBIT `INDEX.md`) | **REFUTED** — `641` occurs 0 times; the `(max-width:700px)` block has no tap declaration; the 7 floors inside `(max-width:768px)` are component-scoped, none matches `#cartBtn`, and `max-width` rules cannot apply at the ≥769 widths measured; wave 16 read computed `min-*:auto` |
| 16 | ANVIL wave 16 §B «all 9 `var(--tap-min)` declarations … no `@media (max-width:640px)` tap rule» | **SELF-CORRECTED** — true but incomplete: 19 literal `min-*:44px` sites across 5 files and 8 media contexts also express the floor (28 expressions total) |
| 17 | ANVIL wave-17 draft «three not-hidden `alt=""` images» | **SELF-CORRECTED / WITHDRAWN** — tag-only `aria-hidden` check; correct figures 8 hidden / 1 ancestor-named / 0 bare |
| 18 | «Duplicate stylesheets … does not survive the network log» (PROBIT `INDEX.md` refutation 2) | **CONFIRMED** — 0 duplicate `<link>` hrefs and 0 duplicate CSSOM entries on 4 routes; the 18 markup pairs are `<noscript>` fallbacks (164 live links, not 182). **ANVIL SELF-CORRECTED**: a static census that does not exclude `<noscript>` invents an 18-page defect |
| 19 | «Templated suburb stories — 14 pages, 14 distinct ~163-word texts, 0.56–0.58 n-gram overlap» (refutation 4) | **CONFIRMED and STRENGTHENED** — story-block word-3-gram Jaccard median **0.010** (max 0.042), 14/14 distinct; the cited 0.56–0.58 reproduces as a **whole-page** measure (median 0.649), verifying PROBIT's own boilerplate explanation. **CORRECTED**: 133–162 words, mean 150.9 |
| 20 | «Perf budget is met — `/` LCP 1700 ms»; own 4188 ms withdrawn (refutation 1) | **WITHDRAWAL CONFIRMED** (536.8 KB raw vs 116.6 KB gzip chain, incompressible hero) and **1700 ms DECLARED NON-COMPARABLE** to the CI gate — ANVIL brackets it at 424 ms (raw observer) and 2333 ms (Lighthouse simulate ≈ CI median 2327 ms); the gate is decided in simulated throttling |

## O — What ANVIL adds that no peer states

1. **The gallery page contradicts itself in one screen** (§B): «0 фото / 0 видео» in an `aria-live` row
   and «28 HD-фотографий и 16 видеообзоров» in the SEO panel below it, both server-rendered. This turns
   PROBIT's counter finding from «a placeholder that was never filled» into «the correct number is
   present on the page where no assistive technology reads it as a count».
2. **The type cards' `data-price` is inert** (§J): three read sites, all decor/fill; a 2800 → 9999
   mutation through the real handler changes nothing, while a 1000 → 7000 decor mutation moves
   «~ 6 600 ₽» to «~ 12 600 ₽». A fourth, unread, unvalidated copy of the price table lives in 16 HTML
   files.
3. **The quantity floor is enforced by a silent no-op** (§I): `stepQty` returns before setting
   `disabled`, so bento/bentomaxi show an enabled minus button that does nothing on a fresh load; and
   `CAKE_CONFIGS.bentomaxi`'s declared `weightMin: 3, weightMax: 5` is dead code contradicting both the
   runtime floor (1 шт) and the cart validator (`maxiVariant.minQty = 1`).
4. **`weightMax` is real for the weight types** (§H): biscuit stops at 10 кг, 3D at 15 кг, both with
   `plusDisabled: true` — the ceiling half of the bound PROBIT tested only at the floor.
5. **The tilde is dropped at the cart handoff** (§G): «~ 20 000 ₽» becomes «20 000 ₽» plus a prose
   caveat, `hasTilde: false`. The approximation crosses the boundary as a sentence, not a glyph.
6. **The `[r32]` decor-surcharge rule now has an end-to-end runtime witness** (§F): calculator, persisted
   key (`decorAdd: 0`) and drawer all agree at 3 200 ₽ for bento 2 шт with a 1 000 ₽ decor selected.
7. **The 3 000 ₽ unit drift** (§L): 16 files price макси-бенто per piece, 5 price wedding cakes per kg,
   no wedding entry exists in either data table, and the per-kg figure is in a `<title>`.
8. **Two method traps with named victims** (§J, §M): the non-exported `window.updateCalc` that silently
   invalidated a counterfactual, and `grep -c` on a built single-line bundle that caps every count at 1
   — the same trap as minified CSS, now on the JS side. Plus a third, smaller one: counting `.cb-faq-a`
   in unstripped homepage markup yields 18 where the DOM has 9, because inline `<style>` rules carry the
   same class names.
9. **A fourth trap, and it cut ANVIL** (§K.2): a static `<link rel=stylesheet>` census that does not exclude
   `<noscript>` reports 18 of 30 pages as loading the same sheet twice. All 18 are defer-CSS fallbacks;
   the live count is 164 links and the runtime duplicate count is 0. Recorded because ANVIL produced the
   false positive before PROBIT's network-log conclusion was checked, i.e. the peer's instrument was right
   and the auditor's was wrong.
10. **The suburb-story overlap is localised** (§K.3): 0.010 median inside `.city-story` against 0.649 median
   across whole pages, six metrics deep. This is the measurement that turns «the stories are not templated»
   from an assertion into a located statistic, and it identifies PROBIT's 0.56–0.58 as a whole-page figure.
11. **The deferred `fonts-italic.css` at end-of-body** (§K.2) is the ANVIL §A4 falsified technique applied to
   one small non-critical sheet — recorded so the two intakes are not read as disagreeing about the
   technique itself, only about its scope.

## P — Boundaries

- **No screen reader was run.** §A's refutation rests on the accessible-name computation as specified and
  on the markup, not on announced output; §D's shim verification rests on attributes and focus, not on
  what a screen reader says. PROBIT states the same limitation for wave 9 and ANVIL does not claim more.
- **No live-domain traffic.** Egress to `*.milovicake.ru` is unavailable from the sandbox, so the 44/16/28
  catalogue and every price figure are anchored to `025b9b24` artifacts, not to production.
- **Desktop-branch only for the calculator.** Probes ran at 1440×900; the mobile dock and the
  collapsed-bar interaction are not exercised here (PROBIT states the same boundary for wave 11). The
  collapsed *price node* is verified in 13/13 states, the collapsed *interaction* is not.
- **The consent wall was up** during the geometry and calculator probes (`milovi_analytics_consent_v1`
  set to `denied` via `addInitScript`), which is the wave-15/16 configuration; §K's `#cartBtn` figures
  come from `raw/ctlprobe.json` under the same condition.
- **Refutation 1 was not re-measured.** §K.4 argues from comparability and from ANVIL's existing LCP
  artifacts (`01`, `08`, §A4); ANVIL ran no throttled Lighthouse this wave and makes no claim that
  1700 ms is wrong for PROBIT's configuration, only that it is not the number the CI budget gate asserts.
- **The CSSOM/network census is four routes** (`/`, `/gallery/`, `/bento-torty/`, `/prigorody/gatchina/`) at
  390×844 DPR2, one Chromium, consent wall up. The static `<noscript>` census covers all 30 pages.
- **The suburb-story overlap is lexical.** Word/char n-gram Jaccard and containment measure surface
  similarity; they say nothing about semantic similarity, factual accuracy, or whether 14 stories of
  133–162 words are useful to a reader.
- **§L does not decide which 3 000 is wrong.** ANVIL records that one is backed and one is not, and that
  they share digits in one sentence on `/dostavka-i-oplata/`. Whether wedding cakes really start at
  3 000 ₽/kg is a business fact outside the artifacts.
- **Not re-litigated:** PROBIT's wave-3 tap-target finding beyond INDEX refutation 3 (wave 16 §B/§K
  covers it), CINNABAR's `MC-NOJS-GALLERY-001` (PROBIT wave 9 §5 already separates its own claim from
  it), and the LATTICE PR #634 Lighthouse figures, which remain unverified because
  `storage.googleapis.com` is not allowlisted from this sandbox.
