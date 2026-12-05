# WAVE20 — The delivery-date field contradicts its own hint

**Verdict: one new defect, small and low-frequency, and three refutations.** The date field in the
cart form renders `mm/dd/yyyy` while the hint directly under it says «дд.мм.гггг». A Russian customer
who follows the hint and types a day-first date is either refused or has the date silently swapped.
Everything else this wave probed — the 4096-character WhatsApp handoff, its recovery panel, and the
School dead-URL registry — came back clean.

Anchor `Milovi_Cake@025b9b24`. Census `date-field-census.json`, screenshot `22-date-input-ru-390.png`.

---

## 0. What was checked, in what order

| item | route | result |
|---|---|---|
| Handoff truncation at the 4096-char limit | real click path, 41-line cart | **refuted** — honest |
| Recovery panel for the dropped part of the order | real click path | **refuted** — works |
| `KNOWN_DEAD_URLS` registry in School's link audit | whole-corpus scan | **refuted** — no leak |
| Delivery-date field vs its hint | real cart form at 390 | **defect** |

Three refutations are recorded in §3 rather than dropped: two of them are places where my own first
probe said "broken" and the real path said otherwise, and the correction is the finding.

---

## 1. The defect

The cart form asks for a delivery date:

```
<label ...>Дата</label>
<input type="date" id="cdate" ... aria-describedby="cdateHint">
<p id="cdateHint">дд.мм.гггг</p>
```

- Document: `<html lang="ru">`, and the whole form is Russian.
- The input carries **no `lang` attribute of its own**.
- Rendered placeholder inside the empty field: **`mm/dd/yyyy`**.
- Hint under the field: **`дд.мм.гггг`**.

Measured at 390×844 DPR2 on the gzip mirror, both with the browser context in `ru-RU` and in `en-US`:
the field prints `mm/dd/yyyy` in **both** cases, with `min="2026-12-06"` and `placeholder: null` (the
string is painted by the widget, not present in the DOM). Screenshot `22-date-input-ru-390.png`; the
en-US render is pixel-identical in that region.

### Why this is a defect and not a browser quirk I should shrug at

The bug is not "Chromium formats dates Americanly". It is that **the page states a format the widget
does not accept, and nothing in the product reconciles the two.** The customer is told day-first by
the hint and shown month-first by the field, one line apart, in the same visual block.

The failure is not cosmetic:

- A customer typing `06.12.2026` because the hint said so gets an invalid entry or a different month.
  For a cake, a swapped date is a delivery on the wrong day.
- The code already assumes day-first. `buildMessage` re-checks the chosen date against
  `spbDatePlusDays(2)` and refuses anything in the past, so the form's own validation lives in the
  dd.mm.yyyy mental model while the widget counts from the month.

### What would fix it

1. Cheapest: put `lang="ru"` on `#cdate` (and on the form). This is the standards-supported way to ask
   for Russian formatting; engines that honour it will render day-first.
2. Robust: stop depending on the engine — three selects, or a masked text field enforcing `дд.мм.гггг`.
   No browser guarantees the localized rendering of `type=date`, so option 1 is a request, not a fix.
3. Either way the hint must end up describing what the field really accepts, or it should go.

### Honest limit

One engine. The native date input's format is engine- and platform-specific, and I could only run the
bundled Chromium. On a real Russian Android device the native picker may well already read
`дд.мм.гггг`. What I can state without qualification is the contradiction **on this renderer**, its
persistence across `ru-RU`/`en-US` contexts, and the absence of any `lang` on the element — which is
the part the product controls. I make no claim about every browser, and I did not test what a customer
actually experiences when typing a Russian-format date end to end.

Frequency is low by construction: customers who use the calendar picker never see it. That is why it
survives — the picker is the common path.

---

## 2. Why the low-severity call is the right one

| axis | reading |
|---|---|
| reach | every customer who types a date by hand instead of using the picker |
| damage | an invalid entry (annoying) or a swapped month (a delivery on the wrong date) |
| detectability | the customer sees `mm/dd/yyyy` but is told otherwise one line below; a careful one hesitates, a hurried one guesses |
| fix size | one attribute to request, a small widget to guarantee |

Not a blocker, not a nit. Third-tier: real, cheap, and easy to leave in place for years.

---

## 3. The three refutations

### 3.1 The WhatsApp handoff truncates honestly

A 41-line cart is a lab construct; it is also the only way to reach the 4096-character ceiling. Through
the real path (open cart → advance to the form step → press the WhatsApp button):

- URL length **4051** against the **4096** limit — `fitCartWhatsAppUrl` fits it rather than cutting blind.
- Message lists **15 items**, then «**…и ещё 26 поз.**».
- Total **229 600 ₽** = 41 × 2 × 2800 exactly, printed after the dropped lines.
- Name and phone preserved, no mid-word cut, no silent loss.

### 3.2 The recovery panel does hold the full order

`showCartHandoffRecovery` builds `#cartHandoffText` before `.cart-actions`. Measured: **4809 characters,
41 bullets, `readOnly`, 350×145 visible**, status text «Заказ очень длинный — состав сокращён, контакты
и итог сохранены», and the retry link correctly strips `?text=` so the customer does not resend a
truncated order.

**My first probe of this said `visible: false` and "the full text is not in the DOM". Both were my
error**: I clicked the WhatsApp button without opening the cart or advancing to the form step, so the
panel was built inside a hidden footer. Re-driven through the real path it renders correctly. This is
the same class of mistake as wave 25's `imgsBroken: 0` and is recorded here for the same reason.

### 3.3 The dead-URL registry is not leaking

School's `audit_source_links.py` keeps 47 URLs in `KNOWN_DEAD_URLS`. Scanned the entire corpus:

- **0 of the 47** appear anywhere in the cited set.
- **0 of 371** cited URLs appear in the registry.

A heuristic of mine ("same host *and* same path prefix") produced 142 apparent hits; they were all
`/recettes/` prefix noise across unrelated sites. Discarded, not published.

---

## 4. Boundaries

- Chromium only, one engine, one viewport width for the date field (390).
- No live re-read: `milovicake.ru` and `chefsimon.com` both unreachable from the sandbox.
- No source file was modified; `#cdate` was observed as shipped.
- The 41-line cart is a stress test of a code path, not evidence about typical orders. A 41-line order
  is not plausible in practice, which is why §3.1 and §3.2 are refutations and not "passes with a
  caveat".
- The date defect is displayed-format only. I did not attempt an automated end-to-end mis-entry,
  because `novalidate` plus no `pattern` means the native constraint APIs prove nothing here.
