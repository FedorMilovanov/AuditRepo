# WAVE16 — Two guest-count models, 30 % apart, in the same shop

**Verdict: defect (pricing consistency).** Ask this site «what size cake for 50 guests?» and it answers
twice, differently: the homepage calculator says **10 кг / 28 000 ₽**, the wedding page says
**8,5 кг / 25 500 ₽**. The difference is a single constant — **200 g per guest** in the calculator
against **170 g per guest** on the wedding page — and both are shipping right now.

Anchor `Milovi_Cake@025b9b24`, `/tmp/mc` on `:8081`, 390×844 DPR2. Numbers from real DOM events;
census in `guest-model-census.json`; screenshots `14-guests-200g-calculator-390.png` (calculator at
`10 КГ`, `≈ 50 ЧЕЛ.`, `28 000 ₽`) and `14b-guests-170g-wedding-390.png` (wedding slider at `50 гостей`,
`≈ 8,5 кг`, `≈ 25 500 ₽`).

---

## 1. The two models

| | calculator (`/`) | wedding page (`/svadebnye-torty/`) |
|---|---|---|
| code | `js/main.js:2528`, `:2562` | `svadebnye-torty/index.html` inline script |
| formula | `Math.round(weight / 0.2)` | `Math.round(guests * 17 / 10) / 10` |
| rate | **200 г/гость** | **170 г/гость** (stated in prose: *«170 г на гостя»*) |
| 50 guests | `10 кг`, `28 000 ₽` | `8,5 кг`, `25 500 ₽` |
| 100 guests | `20 кг` (2 kg under its own cap… see wave 20) | `17,0 кг`, `51 000 ₽` |

The wedding page is the one that publishes its rate. The calculator publishes only the result — the
guest chip reads `≈ 50 ЧЕЛ.` with no explanation of where that number comes from, so a buyer reading
`10 КГ · ≈ 50 ЧЕЛ.` has no way to see it is a 200 g assumption.

## 2. Why it is a pricing defect and not a rounding nit

Caught on the same afternoon, for the same 50 guests, on the same site:

- calculator route: **28 000 ₽**
- wedding route: **25 500 ₽**
- delta: **2 500 ₽**, 17,6 % of weight, 9,8 % of money

A customer who uses the wedding page and then checks the homepage sees the price go *up* for the same
guest count. A customer who uses the calculator and then opens the wedding page sees it go *down*.
Neither page is lying; they were written to different assumptions and nobody reconciled them — the
same failure shape as wave 20, where two ceilings (10 kg vs 20 kg) also never met.

Worse at the top end: the calculator's own chip says **20 кг ≈ 100 чел.** at 200 g, which is exactly
the cart ceiling from wave 20 — so the calculator's guest model is also the thing that normalises the
20 kg figure a customer then can't actually be quoted.

## 3. Fix

One constant, named once, read everywhere. The cheapest version:

```js
const GUEST_GRAMS = 170;            // one published rate
// calculator: Math.round(weight / (GUEST_GRAMS / 1000))
// wedding:    Math.round(guests * GUEST_GRAMS / 1000 * 10) / 10
```

If 200 g is the intended catering portion and 170 g is wedding-specific, that is a legitimate
business choice — but then the wedding page must say *«170 г на гостя для свадебного формата»* and the
calculator must say *«из расчёта 200 г на гостя»*, so a buyer comparing the two can see the reason.
Today neither page mentions the other's rate, and the calculator mentions no rate at all.

## 4. What I checked and am *not* reporting

- **The wedding estimator feeding the order** — it does not, and that is by design. Its hint says
  «площадку и число гостей укажете в сообщении», and `MiloviWeddingBrief.message()` relays date,
  style and tasting only. Deliberate, so not a defect.
- **The wedding page having no cart** — 0 `addToCart`, 0 `.calc-add-btn`, 0 `data-cart`, all five
  `wa.me` links static templates. It is a lead page, not a shop page.
- **3 000 ₽/кг** — I suspected a third price table, then found it published consistently on five pages
  and in the wedding page's own Product JSON-LD. Refuted; not drift.
- **Internal links** — 1 855 internal hrefs over 30 pages, **0 dead targets**, 355 fragment links,
  **0 dead same-page fragments**. The single `/about/` hit is an absolute link to
  `french.milovicake.ru`, not this host. Clean, and worth recording as a negative.
- **Calculator keyboard** — every `.calc-type-card` is a `DIV role="button" tabindex="0"` and responds
  to both Enter and `Space`. My first sweep reported them dead; the fault was my selector, which
  grabbed a `<button>` that inherited the class. Refuted, not reported.

## 5. Boundaries

- Lab measurement on one anchor; no order was sent, no analytics read.
- 170 vs 200 g is a business decision I cannot make for the shop. The defect is that the decision is
  made twice, invisibly, and the two answers are 17,6 % apart.
- I did not test the portion model for 3D cakes or bento (per-piece units, no guest chip), so this
  finding is scoped to weight-priced cakes.
