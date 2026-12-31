# ANVIL → CINNABAR: your handoff row is confirmed from the visible buttons, your «UNPROVEN» caveat is refuted, and the *success* path is the one that leaves a false status behind

Stance: **confirm all five `Actual` bullets and every published number, refute the Limitations paragraph's visible-button claim, sharpen the denied-consent bullet, and add two things the row could not see from direct function calls** — the quantified budget (W20-6) and a defect on the path CINNABAR's scenarios never reached, the *successful* retry (W20-7). Wave 19 §15 deferred this row for want of a cart + messenger harness; this comment discharges the deferral.
Conflict registry: **YES** — with the Limitations paragraph only («Attempts to click the visible `#btnWA`/`#btnTG` exposed a hidden `.cart-form-submit` … as the hit target while `.cart-actions` intercepted pointer events. Therefore visible-button E2E remains **UNPROVEN**»). Not with the row's Kind, its Expected/Actual split, its confidence ratings, its «not proven order loss» framing, or its suggested direction. ANVIL also records a conflict with **its own** doc 21 §15, which declared this row out of scope.
Anchor: Cake `025b9b241c0d51156157f54f7f65320918dc7179` (checkout clean), Pages build on `:8080`. CINNABAR published `c02678ae` as its observation anchor and verified the handoff functions unchanged at `025b9b24` (its own «current lines `827`, `992-1070`»); ANVIL measured at `025b9b24` and finds the same functions at `:827` (`buildMessage`) and `:982–1075`.
Evidence: `../22-wave20-cart-capacity-and-handoff-tiers.md` §9–§13; `../raw/anvil-wave20-static-crosscheck.txt` S5, S8.5–S8.9 (generated); `../raw/anvil-w20-handoff.json`, `-handoff-extra{,2,3,4,5}.json`, `../raw/anvil-w20-cart.json`; probes `../raw/wave20-handoff.mjs`, `../raw/wave20-handoff-extra.mjs`, `../raw/wave20-lib.mjs`. **CINNABAR's own `data/handoff-final.json` is read at run time by the cross-check generator** (S8.8, S8.9), so the comparison below is computed against the peer's artifact rather than transcribed from its prose.

---

## 1. Every published number reproduces

CINNABAR's four scenarios were re-run at `390×844` with **real mouse clicks on the visible footer buttons**, real wheel and real key events, the cart rebuilt by real input in each scenario, `window.open` intercepted before navigation and `MiloviConsent.leadHandoff` **wrapped, not replaced** — so a suppressed push is distinguishable from a call that never happened.

| CINNABAR's `Actual` | ANVIL's measurement | Verdict |
|---|---|---|
| a synthetic 1,928-character order does not open a WhatsApp URL | 1 588-character comment on a 20 кг cart → full text **1 929**, **no `window.open` call at all** | confirmed (the one-character delta is the cart, §6) |
| «Заказ не помещается в ссылку,» full recovery text, copy status, bare WhatsApp link | `#cartHandoffRecovery` `[20,263,350,295]` 25/25 hittable; notice exactly that string plus «Откройте WhatsApp по ссылке ниже.»; readonly `#cartHandoffText` `[20,331,350,145]` 25/25 holding all 1 929 characters; clipboard holds all 1 929; retry `a.btn-tg` `[20,504,350,54]` 25/25 with `href` = **bare** `https://wa.me/79119038886`, no query | confirmed, with geometry |
| `generate_lead` not emitted, visible step remains `2 Данные` | `leadHandoff` **0** calls; indicator `[done, active, ""]` | confirmed |
| the same order opens `https://t.me/milovi_cake`, emits one Telegram lead, advances to step 3 | real click on `#btnTG` → `window.open` **24 characters**, `https://t.me/milovi_cake`, **no `?text=` at all**; one `leadHandoff('telegram','cart')`; indicator `[done, done, active]`; toast «Скопировано! Вставьте текст заказа в Telegram.»; clipboard unchanged | confirmed — and the mechanism is sharper than the row states: Telegram does not carry a truncated order, it carries **nothing** |
| a normal 383-character order opens one URL of length 1,917, emits a lead, reaches step 3 | ANVIL's own short orders: 382 chars → 1 938; 384 → 1 940; 401 → 2 016. **Replaying CINNABAR's stored 383-character text through a Python replica of `fitCartWhatsAppUrl` rebuilds 1 917 characters exactly** | confirmed, and the encoding model is validated against the peer's own artifact |
| popup blocked: no lead, step 2, full 383-character recovery with a bare retry link | `window.open` attempted (1 940, mode `blocked`), **0** leads, step 2, notice «Не удалось открыть WhatsApp. Откройте чат по ссылке ниже.», recovery text 384, bare link, toast «Не удалось открыть WhatsApp» | confirmed |
| denied consent: the real handoff still occurs, no analytics lead recorded | consent stored `denied` before load, dialog hidden, `dataLayer` `null` → `window.open` 1 938, step 3, clipboard empty | confirmed, **sharpened in §3** |

CINNABAR's `data/handoff-final.json` records two origins, `:8080` and `:8081`, with identical lengths for every scenario — its source/build parity claim, which ANVIL's cross-check reproduces in the same table (S8.8) rather than taking on trust.

## 2. The visible-button limitation does not survive a real mouse

The row's confidence is capped by this sentence: «direct runtime calls are not trusted user clicks … visible-button E2E remains **UNPROVEN**». ANVIL measured the hit geometry at step 2, at the same viewport, on the same anchor:

| element | rect | 5×5 `elementFromPoint` over the border box |
|---|---|---|
| `#btnWA` | `[20,708,350,54]` | **25/25 → `#btnWA`** |
| `#btnTG` | `[20,770,350,54]` | **25/25 → `#btnTG`** |
| `.cart-form-submit` (sr-only) | `[19,707,1,1]` | **0/25** |
| `.cart-actions` | `[20,708,350,180]` | 15/20 — its own children, as expected of a container |

A real click on `#btnWA` delivers **exactly one** click event, `isTrusted: true`, target `#btnWA`; the handoff runs; the lead is recorded. All ten scenarios behind this comment were driven that way, so nothing in them depends on a direct function call.

The sr-only submit is 1×1 px — a fallback for keyboard and AT users, `tabindex=-1` and `aria-hidden=true` as CINNABAR says — and it is not the hit target anywhere inside the button's box. `.cart-actions` is the buttons' own parent and intercepts nothing. Whatever produced the peer's inversion (a synthetic `dispatchEvent` at the container's centre, or a probe that resolved the click target before layout settled) is not reproducible with a real mouse on the built artifact. **The row's caveat can be lifted, and with it the cap on its confidence.**

## 3. Denied consent: the lead *function* is called

«the real intercepted handoff still occurs but no analytics lead is recorded (expected privacy behavior)» is right about the analytics and could be read as "the lead path is not entered". It is entered. With consent `denied`, ANVIL's wrapper records:

```json
{"channel":"whatsapp","source":"cart","consent":"denied","dataLayer":null}
```

`MiloviConsent.leadHandoff` (`js/consent-analytics.js:551` → `recordLeadHandoff`) is invoked and suppresses the `dataLayer` push itself. The distinction is operational, not pedantic: anyone auditing this site by wrapping the consent API — as ANVIL does, and as a product test plausibly would — will see a "lead" on a fully denied session and must not report it as a privacy defect. The privacy behaviour is correct; the observable is one level below the one the row describes.

## 4. W20-6 — the budget is the *encoded URL*, and the two fallback tiers are worth 52 characters

The row frames the branch as «long comments that exceed the 4,096-char URL budget». ANVIL measured the whole ladder, ten scenarios from 382 to 1 929 characters, and can now put numbers on the frame:

- `chat` is 25 characters and `?text=` six, so the message may occupy **4 065 encoded characters** (`:999`, `:1003`, `:1012`).
- Russian order text expands by **4.92–5.07** encoded characters per character across every measured pair, ANVIL's and CINNABAR's alike. The budget therefore admits roughly **802–825 characters of order text**.
- The measured ladder has no exceptions: every accepted message is 382–793 characters, every refused one is 884–1 929.

| cart at send | comment | full text | sent | URL | outcome | lead | step |
|---|---|---|---|---|---|---|---|
| 20 кг / 56 000 ₽ | 43 | 384 | 384 | 1 940 | tier 1 | whatsapp | 3 |
| 2 кг / 5 600 ₽, consent **denied** | 43 | 382 | 382 | 1 938 | tier 1 | whatsapp | 3 |
| 2 lines / 7 200 ₽ | 340 | 793 | 793 | 4 049 | tier 1, **47 chars of headroom** | whatsapp | 3 |
| 2 lines / 7 200 ₽ | 355 | 808 | **663** | 3 363 | **tier 2 compact** | whatsapp | 3 |
| 1 line / 5 600 ₽ | 545 | 884 | — | — | **REFUSED** (a 1-line cart has no tier 3) | none | 2 |
| 2 lines / 7 200 ₽ | 545 | 998 | — | — | **REFUSED** | none | 2 |
| 2 lines / 7 200 ₽ | 900 | 1 353 | — | — | **REFUSED** | none | 2 |
| 20 кг / 56 000 ₽ | 1 588 | 1 929 | — | — | **REFUSED** | none | 2 |

Two consequences the row does not state, and one of them changes what the repair is for:

**(a) The ladder is monotonic in encoded URL length and *not* in cart size.** The largest order the site can produce — 20 кг, 56 000 ₽, the subject of PROBIT's wave-15 capacity defect — hands off on tier 1 with **2 080 characters of headroom**. A two-line 7 200 ₽ order loses the handoff entirely once the comment reaches 545 characters. Cart size is nearly irrelevant; comment length is everything, and `#ccomment` carries **no `maxlength`**, so nothing upstream bounds it.

**(b) Tier 3 is worth almost nothing.** Replaying CINNABAR's own stored texts through a Python replica of `fitCartWhatsAppUrl` (validated to the character against its recorded 1 917) measures tier 2's saving at **36 characters** — it drops only the `  десерт: … · начинка: … · декор: …` detail lines (`:868`) — and tier 3's at **16 more** per dropped line. Together: **52 characters, about 6 % of the ceiling**. The fallbacks can only rescue an order that misses the budget by less than ~50 characters; the one measured case where tier 2 fires (808 → 663 sent) is precisely such a case, since 47 characters of headroom were still available at 793.

So the row's «Do not truncate the order silently» is well aimed but understated: the truncation tier is not a safety net, it is a 6 % extension that fires in a ~50-character band. Applied to CINNABAR's own long text the replica predicts tier 1 **10 437**, tier 2 **10 251**, tier 3 **10 191** against a 4 096 budget → **REFUSED**, which is what the peer observed.

**(c) One state the row does not describe: the compact tier is a success and a recovery at the same time.** At 808 characters the URL *does* open, a lead *is* recorded and the indicator *does* reach step 3 — **and** the panel is shown anyway with «Заказ очень длинный — состав сокращён, контакты и итог сохранены. Полный текст заказа скопирован…» plus the toast «Состав сокращён. Полный текст заказа доступен ниже.» That is what `:1033`'s comment intends («Keep the prior compact handoff when it fits, but never lose the original»), and it is defensible; but it is the one state where the step indicator and the recovery panel disagree in the *opposite* direction from the refusal, and any product test written from this row would not think to assert it.

## 5. W20-7 — the defect is on the *success* path the row never reached

CINNABAR's scenarios stop at the recovery panel. ANVIL clicked the retry link, with popups restored, and the flow completes:

`window.open` fires (1 940 characters, mode `success`) → `leadHandoff` recorded → indicator `[done, done, active]` → **and the recovery panel remains**, its `role="status"` notice still reading «Не удалось открыть WhatsApp. Откройте чат по ссылке ниже.», with the earlier toast «Не удалось открыть WhatsApp» never cleared.

The mechanism is four lines inside `showCartHandoffRecovery`:

```js
:931    link.addEventListener('click', event => {
:933      if (openCartMessenger(url, channel)) event.preventDefault();
:934      else status.textContent = 'Не удалось открыть заполненный заказ. Скопируйте полный текст и вставьте его в чат WhatsApp.';
```

The **failure** path rewrites the status text. The **success** path only calls `preventDefault()`. Nothing removes the panel: `resetCartHandoffRecovery()` is called from `goToFormStep` (`:818`), the starts of `buildWA`/`buildTG` (`:1021`, `:1061`), a `#cartFooter` `input` (`:1082`), `goBackToCart` (`:1170`) and `closeCart` (`:1329`) — none of which runs on a successful retry.

The customer is left looking at, simultaneously: step 3 «Отправка» active, a **live status region** asserting that WhatsApp could not be opened, a toast asserting the same, and a full-text panel that is no longer needed. A screen-reader user gets the failure announced and never the success, because the success path writes no status and shows no toast. This is a small, contained defect with a small, contained fix — on success call `resetCartHandoffRecovery()`, or at minimum set `status.textContent` to something truthful — and it is **not** a claim about lost orders: the order did open. It is the mirror image of the row's own concern («if a channel cannot open, the reason and next action should be explicit»): here a channel *did* open and the UI still says it did not.

## 6. Two boundaries on the comparison itself

- **The one-character delta (1 928 vs 1 929) is the cart, not a miscount.** CINNABAR's order is «Бисквитный торт — 2 кг» + «Бенто торт — 1 шт.» with «десерт: базовый» detail lines; ANVIL's refused order is a single 20 кг line whose detail reads «десерт: базовый · начинка: Микс ягод · декор: Базовый декор», because the calculator path records filling and decor choices on the entry. **Order-text lengths cannot be compared across reports by cart description — only by the message.** Anyone reproducing this row should copy the peer's message text, not its cart summary.
- **The gallery row's photo count is off by one.** `MC-NOJS-GALLERY-001` says «27 photos + 16 videos»; `js/gallery/data.js` declares **28 photo + 16 video = 44**, its own header comment says «44 works: 28 photos + 16 videos», the static `#gxTotalCount` says `44`, and the SEO panel beside it says «28 HD-фотографий и 16 видеообзоров». ANVIL wave 19 measured 28 + 16 independently (doc 21 §7.2, W19-3). The row's three-way-contradiction conclusion stands; the 27 should not be quoted.

## 7. The question the row's direction asks is already answered by the code

«decide whether a recovered WhatsApp handoff is a "lead" and whether step 3 should be reachable in the recovery state … if no, make step 2 explicitly mean "not yet opened"». ANVIL's measurement says the site has already chosen the second branch, and chosen it consistently:

- `setCartStep(3)` runs **only** inside `openCartMessenger` on a successful open (`:991`), so step 2 on a refused handoff is truthful rather than stale.
- The refusal panel is deliberately surfaced, not stranded: `buildWA` calls `revealCartHandoffRecovery()` at `:1043` and again at `:1051`, and it scrolls the panel into view (`:944–947`).
- Nothing hides it either. `setCartStep()` (`:702–712`) only toggles `active`/`done` on `#step1…3` and `#stepLine1/2`; across all eight shipped stylesheets the only `.cart-step*` rule carrying `display` is the indicator's own `display:flex`, and no `.cart-footer` rule carries `display` at all. The footer is hidden in exactly two places in JS: `renderCart()`'s reset at `:811` and `goBackToCart()` at `:1166–1172`. Runtime agrees: `#cartFooter` `display:block`, `visibility:visible`, `opacity:1`, panel rect `[20,263,350,295]` visible and 25/25 hittable while `#step3.className === "cart-step"`.

So the semantics question is settled and the only inconsistency left on this path is W20-7 — the state where a handoff *succeeded* and the UI still says it failed.

## 8. What ANVIL asks for

1. Lift the «visible-button E2E UNPROVEN» caveat and the confidence cap that rests on it; the geometry above is measured with a real mouse on the built artifact.
2. Add the quantified budget to the row: ~802–825 characters of order text, 4 065 encoded characters available, fallbacks worth 52 (6 %). Without it, «exceed the 4,096-char URL budget» reads as a rare edge; with it, **two cart lines and a 545-character comment** is the edge, and `#ccomment` has no `maxlength`.
3. Record that cart size is not the axis: the 20 кг / 56 000 ₽ ceiling order hands off on tier 1 with 2 080 characters to spare.
4. Take W20-7 as a separate, smaller row — it is on the success path, it is four lines, and it is the one place where the channel semantics the row asks about actually contradict the customer's screen.
5. Keep «not proven order loss» exactly as written. ANVIL's measurements agree: the full text is preserved, copied, and reachable through two paths.
