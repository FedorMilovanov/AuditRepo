# 22 — Wave 20: PROBIT's cart-capacity defect adjudicated press for press, and the WhatsApp handoff ladder driven from the visible buttons

- Agent: **ANVIL**, independent auditor. Not Product owner, not MAX, not the verifier of record.
- Date: 2026-12-02 (wave 20 of the ANVIL pass).
- Project: `milovi-cake`. Two peer intakes are adjudicated here because they turn out to be one flow: PROBIT `WAVE15-cart-capacity.md` (the cart sells weight the calculator refuses to quote) and CINNABAR `MC-HANDOFF-LONG-001` (the long WhatsApp handoff), which wave 19 §15 explicitly deferred as "needs a cart + messenger runtime harness". This wave built that harness.
- Cake anchor measured: `025b9b241c0d51156157f54f7f65320918dc7179`, checkout clean. The served artifact is the Pages build (`_site`, 33 HTML pages); its `js/main.js` hashes to `82a70b5732c6`, byte-identical to the artifact wave 19 recorded, so the two waves measure the same built site.
- Machine-readable cross-check: `raw/anvil-wave20-static-crosscheck.txt` (560 lines, S0–S9). Every figure quoted below is computed at run time by `raw/wave20crosscheck.py` from the checkout, the nine wave-20 witness JSONs, **and CINNABAR's own `data/handoff-final.json`**; nothing is transcribed by hand.
- Witnesses added this wave: 9 JSONs (`anvil-w20-cart`, `-capacity`, `-state`, `-handoff`, `-handoff-extra`, `-extra2`, `-extra3`, `-extra4`, `-extra5`) and 7 probe files (the shared `raw/wave20-lib.mjs` plus `wave20-cart.mjs`, `wave20-capacity.mjs`, `wave20-handoff.mjs`, `wave20-handoff-extra.mjs`, `wave20-dockstate.mjs`, `wave20-backdrop.mjs`).
- Tooling: Chromium via `playwright-core` + `@sparticuz/chromium`, mobile emulation `390×844`, `isMobile + hasTouch`. Every interaction is a real wheel, a real mouse click or a real key event; no page function is called directly anywhere in this wave.

---

## 1. Verdict table

| # | Claim under adjudication | Source | ANVIL verdict | Where |
|---|---|---|---|---|
| 1 | The calculator stops at **10 кг** after sixteen `+` presses; the cart carries **20 кг** after twenty, prints «Максимум: 20 кг», shows **56 000 ₽**, and the handoff sends «Бисквитный торт — 20 кг» | PROBIT W15 §1 | **CONFIRMED press for press** — 16 trusted presses `2 → 10 кг` (`7 000 → 28 000 ₽`, `≈ 50 чел.`), then 20 trusted presses `10 → 20 кг` (`56 000 ₽`), then a real click on the visible `#btnWA` producing a 401-character message | §3 |
| 2 | «The `+` control stays enabled the whole way» | PROBIT W15 §1 | **CONFIRMED for the cart, and it is the opposite for the calculator** — W20-1: one flow, two ceiling idioms | §4 |
| 3 | `CAKE_CONFIGS.biscuit` at `:348`, `cartQuantityMax()` at `:671`, `products[]` at `:236` | PROBIT W15 §2 | **CONFIRMED — all three citations exact** | §5 |
| 4 | «`products[]` has no `maxKg` and no `maxQty` field on any of its six rows, and the strings `maxKg`/`maxQty` are declared **zero** times in `main.js`» | PROBIT W15 §2 | **SUBSTANCE CONFIRMED, EVIDENCE SENTENCE REFUTED** — W20-2: `maxKg` 0, `maxQty` **5** (`:683/:688/:786/:787/:788`), all local `const`s, none a product field | §5.2 |
| 5 | `product.maxiVariant ? 5 : 20` can never return 5 | PROBIT W15 §3 | **CONFIRMED by a brace-matched census of all six rows** — zero rows satisfy `unit === 'кг' && maxiVariant` | §6 |
| 6 | id 2's `unit` is at `:243` and its `maxiVariant` block at `:250`, which is «an object literal with no `unit` of its own» | PROBIT W15 §3 | **REFUTED, and the truth is stronger** — W20-3: `:243` is `slideScale:[1.4,1,1]`, `:250` is the id-3 row; id 2 spans `:240–249`, and its `maxiVariant` **does** carry `unit: 'шт'` (`:246`), a second independent reason the branch cannot fire | §6.2 |
| 7 | The four-row consequence table (10/20, 15/20, 1/20, 5/20) and its arithmetic (56 000 / 100 000 / 32 000 / 60 000 ₽) | PROBIT W15 §2 | **CONFIRMED** — every ceiling read back out of `CAKE_CONFIGS`, every product exact | §5.3 |
| 8 | The one-line fix in `cartQuantityMax` «retires the x-max reachable-by-nothing branch» | PROBIT W15 §4 | **REFUTED AS WRITTEN** — W20-4: the patch's own `CAKE_CONFIGS.bentomaxi` arm is unreachable for the identical census reason, and its first line leaves **two of the four** tabulated divergences (Бенто 1 vs 20, Макси Бенто 5 vs 20) unrepaired | §7 |
| 9 | §5's four non-findings (persistence works, no cross-tab sync, the 0.1 rounding path is unreachable, the arithmetic is right) and §6's boundary that `openCartMessenger` never rewrites its argument | PROBIT W15 §5–§6 | **ACCEPTED without re-adjudication**; the `:687` citation is exact and the non-rewrite is confirmed at source (`:982–988`) | §8 |
| 10 | «Attempts to click the visible `#btnWA`/`#btnTG` exposed a hidden `.cart-form-submit` as the hit target while `.cart-actions` intercepted pointer events. Therefore visible-button E2E remains **UNPROVEN**» | CINNABAR §1, Limitations | **REFUTED** — W20-5: `#btnWA` is `[20,708,350,54]` and **25/25** hit-testable, the sr-only submit is `[19,707,1,1]` and **0/25**, and a real mouse click delivers exactly one `isTrusted` event whose target is `#btnWA`. All ten handoff scenarios in this wave run through the visible buttons | §9 |
| 11 | A ~1 928-character order opens no WhatsApp URL, shows the full text and a bare link, emits no lead, and stays on step 2; the same order opens Telegram, emits a Telegram lead and reaches step 3 | CINNABAR §1 | **CONFIRMED by real clicks** (1 929 characters here; the channel asymmetry reproduces exactly, `https://t.me/milovi_cake` = 24 characters, no `?text=` at all) | §10 |
| 12 | «For a normal 383-character order … full URL length 1,917»; popup-blocked and denied-consent behaviour | CINNABAR §1 | **CONFIRMED against the peer's own artifact, and the encoding model validated**: replaying `fitCartWhatsAppUrl` in Python over CINNABAR's stored text rebuilds **1 917** characters exactly | §10.3, §11.3 |
| 13 | Denied consent: «the real intercepted handoff still occurs but no analytics lead is recorded» | CINNABAR §1 | **CONFIRMED AND SHARPENED** — `leadHandoff` **is** called, with `consent:"denied"`; what is suppressed is the `dataLayer` push (`null`). The distinction matters for anyone instrumenting the wrapper instead of the push | §10.2 |
| 14 | The over-budget branch is a recovery path whose lead and step semantics diverge by channel | CINNABAR §1 | **CONFIRMED, and now bounded** — W20-6: the budget is the **percent-encoded URL** (4 096), which admits ~802–825 characters of Russian order text; the two fallback tiers together are worth **52 characters (6 %)**, so the ladder is monotonic in encoded length and *not* in cart size | §11 |
| 15 | — (new) | ANVIL | **W20-7**: after a *successful* retry from the recovery panel, the `role="status"` notice still reads «Не удалось открыть WhatsApp» and the toast still reads the same, while step 3 is active and a lead has been recorded. `:931–934` updates the status only on failure | §12 |
| 16 | — (new) | ANVIL | **W20-8 / W20-9**: the mobile cart is gated behind the dock reveal — scrolling never exposes it (measured at `scrollY` 0 and 3 200), one real calculator click does — and the control that opens it is `js/nav.js`'s order button, which calls `openCart()` on every cart page and is labelled «Заказать» while empty, «Корзина» once non-empty. This bounds PROBIT wave 1 / ANVIL wave 13's first-screen zero rather than contradicting it | §14, §15 |

New candidate rows ANVIL adds from this wave: **W20-1** the two ceiling idioms (§4), **W20-2** the `maxQty` evidence sentence (§5.2), **W20-3** the id-2 citations and the wrong reason (§6.2), **W20-4** the fix that imports its own dead branch (§7), **W20-5** the visible-button refutation (§9), **W20-6** the encoded-URL budget and the 52-character worth of the fallbacks (§11), **W20-7** the stale success-contradicting status region (§12), **W20-8** the dock reveal as the gate to the mobile cart (§14), **W20-9** the nav order button as a label-switching cart entry (§15).

---

## 2. Scope, environment, and the four probe traps this wave had to solve

### 2.1 What this wave set out to do

Two questions, one flow. PROBIT wave 15 asks how much cake the site will sell; CINNABAR's handoff row asks what happens to an order that is too long to fit in a URL. They meet at `buildWA()`: the ceiling order is the longest *ordinary* message the cart can produce, so measuring the capacity walk and the handoff ladder in one harness answers both. Wave 19 §15 deferred the handoff row for lack of that harness; §9–§13 below discharge the deferral.

### 2.2 Environment, and the honest parts of it

`/tmp/mc` at `025b9b24`, `_site` built and served on `:8080`, consent pre-set per scenario through `addInitScript` (setting the key before a reload does **not** work — the init script rewrites it). Cart state is cleared through `localStorage.removeItem("milovicake_cart")` before each reload: that is setup, and it is the only non-input mutation in any witness. `window.open` is replaced before page scripts run, so nothing navigates out of the sandbox; `MiloviConsent.leadHandoff` is **wrapped, not replaced**, so a suppressed push is distinguishable from a call that never happened. Contact details (`Анна Петрова`, `+79210000000`, `2026-12-20`) are invented for the probe. **Touch modality is still not measured**: a mouse against a mobile viewport with `hasTouch` enabled is not a finger, and this wave does not claim otherwise.

### 2.3 Four traps, each of which produced a false result before it was understood

1. **Each probe launches its own browser context, so `localStorage` is not shared between scenarios.** The first H4 run reported `consent:"granted"` for a scenario named `denied`; the cross-check now detects that contradiction automatically (S8.5 prints `*** SUPERSEDED ***` when a scenario's recorded consent disagrees with its name) and the valid re-run is `anvil-w20-handoff-extra.json`. Every scenario in this wave rebuilds its cart by real input.
2. **The dock is veiled until the calculator is engaged.** `#cartStep1Footer`, `#btnWA` and `#btnTG` report `rect [0,0,0,0]` and `hittable 0/0` while the cart is empty or the drawer is closed — a probe-ordering failure, not a site defect. §14 measures the mechanism.
3. **An opened estimate panel swallows the wheel and blocks the next type card** (`#calcPanelBackdrop` is `display:block`, `pointer-events:auto`, `z-index:150`, covering `[0,0,390,844]`). `raw/wave20-backdrop.mjs` was written to test whether that was a defect; it is not — with the mouse parked outside the panel, one real click on the card hits `DIV.calc-opt calc-type-card` 25/25, closes the panel (backdrop `display:none`, rect `[0,0,0,0]`) and selects the type. The blocker was ANVIL's own probe ordering. The probe reports the card as `0/25` hittable *while the panel is open*, with the blockers named (`DIV.calc-result-expand`, `BUTTON.calc-add-btn`, `SPAN.calc-add-btn-label`, `DIV.calc-add-row`) — which is the panel doing its job, not a dead control. Committed as `raw/wave20-backdrop.mjs` and **re-run from the package directory** after the imports were pointed at the renamed `raw/wave20-lib.mjs`: all seven of its lines reproduce verbatim, so the committed probe set is runnable as committed.
4. **A hit-test that accepts anything inside the viewport accepts elements hidden behind the fixed dock.** `aim()`'s in-view test was tightened from `y+h < 840` to `y+h < 680`, and every press re-scans geometry because `renderCart()` rebuilds the `.qty-btn` nodes.

---

## 3. PROBIT §1 reproduces press for press

`raw/anvil-w20-cart.json` walks the same five steps with real clicks only. The correspondence is exact at every step, including the number of presses:

| PROBIT's step | ANVIL's measurement | Agreement |
|---|---|---|
| open `/` → `Бисквитный`, `2 кг`, `5 600 ₽` | cold load, `scrollY 0`, calculator `2 кг` | exact |
| press the calculator `+` sixteen times → `10 кг`, `≈ 50 чел.`, `28 000 ₽` | **16** presses delivered a click event (of 18 attempted); first press `2.5 кг / 7 000 ₽`, last effective `10 кг / 28 000 ₽ / ≈ 50 чел.` | exact |
| press `.calc-add-btn` → adds at its own max, `10 кг` | `.calc-add-btn` `[30,707,266,50]`, 25/25 hittable, one trusted click → badge `1`, drawer `1` line, `28 000 ₽` | exact |
| press the cart `+` twenty times → `20 кг`, «Максимум: 20 кг», `56 000 ₽` | **20** effective presses (of 22 attempted) `10.5 → 20 кг`, line and total both `56 000 ₽`, limit node «Максимум: 20 кг» `role="status"`, 12 px, `rgb(107,76,56)`, rect `[36,329,318,17]` | exact |
| submit → WhatsApp opens with «Бисквитный торт — 20 кг» | real click on `#cartStep1Footer button` → step 2; real click on `#btnWA` `[20,708,350,54]` 25/25 → one `window.open`, **2 016** characters, host `wa.me/79119038886`, decoded message **401** characters beginning «Привет! Хочу сделать заказ 🎂» and containing «• Бисквитный торт — 20 кг (от 2 800 ₽/кг)» and «Итого (предварительно): 56 000 ₽»; one `leadHandoff('whatsapp','cart')` | exact |

Two details PROBIT could not see from its own harness, both measured here:

- The presses that produce no movement are **not** ignored clicks. At the calculator ceiling the `+` is natively `disabled` and a real press on it produces **zero** click events (`hittable 25/25`, `clicks 0`). At the cart ceiling the `+` is *not* natively disabled: three further real presses each produce **one** trusted click event, and the value stays at `20 кг`.
- The 20 кг order's message is **401** characters and its URL **2 016** — comfortably inside the handoff budget. **The capacity defect does not by itself break the handoff**; §11 shows what does.

## 4. W20-1 — one flow, two ceiling idioms

The same product, the same session, two controls that both mean "you cannot have more", implemented differently:

| | calculator `+` at 10 кг | cart `+` at 20 кг |
|---|---|---|
| native `disabled` | **true** | false |
| `aria-disabled` | absent | **"true"** |
| `title` | empty | **«Максимум: 20 кг»** |
| `pointer-events` | (irrelevant, disabled) | `all` |
| click events from a real press | **0** | **1, `isTrusted`** |
| visible limit text | none anywhere in the calculator | `.cart-qty-limit[role=status]`, rendered only while `atMax` (`:786–789`) |

Consequences, all of them testable: an automation suite asking "is the control disabled?" gets opposite answers at the two ceilings of one product; click telemetry records a cart interaction that changed nothing; and the cart's limit is announced through a `role="status"` region that exists only at the ceiling, while the calculator's ceiling is announced only by the button's own inertness. Neither idiom is wrong in isolation. Shipping both in one flow is what makes the contradiction PROBIT reported legible to a customer in two different ways.

## 5. PROBIT §2 — the root cause is confirmed, and two of its three citations are exact

### 5.1 The census

`const products = [` at **`:236`** (with spaces — a search for `const products=[` fails), six top-level rows found by brace matching. A regex over `{...}` finds five, because id 2 carries a nested object literal; the census in `raw/anvil-wave20-static-crosscheck.txt` S1 prints all six with their `unit`, `hasMaxi`, nested `maxiVariant.unit`, and the value `cartQuantityMax()` returns for each:

```
line  id  name               unit  hasMaxi  maxiVariant  maxi.unit  cartQuantityMax()
237   1   Бисквитный торт    кг    -        False        -          20
240   2   Бенто торт         шт    true     True         шт         20
250   3   3D Торт            кг    -        False        -          20
252   4   Меренговый рулет   шт    -        False        -          20
255   5   Пирожное "Павлова" шт    -        False        -          20
257   6   Капкейки           шт    -        False        -          20
```

Distinct caps over the shipped catalogue: **{20}**. `cartQuantityMax()` is the constant 20, exactly as PROBIT argues, and `CAKE_CONFIGS` (`:347`) is the only place a weight ceiling lives: `biscuit 2…10`, `cake3d 3…15`, `bento 1…1`, `bentomaxi 3…5`.

### 5.2 W20-2 — «declared zero times» is false as written

`maxKg`: **0** occurrences in `js/main.js`, and 0 in every other shipped JS file. `maxQty`: **5** — `:683`, `:688`, `:786`, `:787`, `:788`. All five are reads of a local `const maxQty = cartQuantityMax(p)`; none is a field on any `products[]` row. So the substantive claim ("the cart reads no weight limit at all, the cap is invented in the UI") survives intact — but the evidence sentence as published would be refuted by anyone who greps for the pair, and it is the sentence a future author would cite. Split the two tokens before quoting it. This is the same failure mode ANVIL recorded for itself in wave 16 (`grep -c "a\|b"` conflates identifiers).

### 5.3 The consequence table

All four ceilings read back out of `CAKE_CONFIGS`, and all four products exact: `20 × 2 800 = 56 000`, `20 × 5 000 = 100 000`, `20 × 1 600 = 32 000`, `20 × 3 000 = 60 000`. The runtime witness confirms the first of them end to end (§3).

## 6. PROBIT §3 — the dead branch is confirmed, and the reason given for it is wrong in a way that strengthens the finding

### 6.1 The branch cannot fire

`return product.unit === 'кг' ? (product.maxiVariant ? 5 : 20) : 20;` (`:673`) needs a row with `unit === 'кг'` **and** a truthy `maxiVariant`. The census above shows **zero** such rows. Confirmed.

### 6.2 W20-3 — the citations, and a second independent reason

PROBIT cites `:243` for id 2's `unit: 'шт'` and `:250` for its `maxiVariant` block. The file says otherwise:

```
:240   { id: 2, name: 'Бенто торт', ... unit: 'шт', ...
:243   slideScale: [1.4, 1, 1],
:245   maxiVariant: {
:246   name: 'Макси Бенто', ... unit: 'шт', minQty: 1,
:248   }
:250   { id: 3, name: '3D Торт', ...
```

`:243` is a slide-scale array and `:250` is the *next product*. And the claim that the `maxiVariant` literal has «no `unit` of its own» is false: `:246` carries `unit: 'шт'`. That matters, because `cartQuantityMax` is called with the **merged** variant (`if (p.hasMaxi && entry.mode === 'maxi') p = { ...p, ...p.maxiVariant }`), so a макси-бенто entry reaches the function with `unit: 'шт'` from the variant itself and returns 20 on the outer arm. The branch is therefore unreachable for two independent reasons, not one — and the correction makes PROBIT's conclusion more robust, not less. Same species as PROBIT wave 19 §5 (ANVIL doc 21 §14): mechanism right, arithmetic right, line citations wrong.

## 7. W20-4 — the proposed one-line fix imports the dead branch it sets out to retire

PROBIT's §4 patch:

```js
function cartQuantityMax(product) {
  if (product.unit !== 'кг') return 20;              // pieces: unchanged
  const cfg = product.hasMaxi ? CAKE_CONFIGS.bentomaxi : CAKE_CONFIGS[product.fillGroup === 'cake3d' ? 'cake3d' : 'biscuit'];
  return (cfg && cfg.weightMax) || 20;
}
```

Two problems, both checkable against the same census:

1. **The `bentomaxi` arm cannot execute.** It requires `unit === 'кг'` (to survive line 1) *and* `hasMaxi` — and the only `hasMaxi` row is id 2, `unit: 'шт'`, whose merged variant is also `'шт'`. The patch replaces `product.maxiVariant ? 5 : 20` with `product.hasMaxi ? CAKE_CONFIGS.bentomaxi : …`, i.e. one unreachable conditional for another, guarded by the same impossible predicate. The stated goal — «retires the x-max reachable-by-nothing branch» — is not met.
2. **It repairs two of the four divergences the same report tabulates.** PROBIT's §2 table lists Бенто (calculator 1 шт vs cart 20 шт) and Макси Бенто (5 vs 20) as divergences. Line 1 returns 20 for every `'шт'` product by design ("pieces: unchanged"), so both rows stay exactly as divergent after the patch. If the tabulated divergence is the defect, the fix addresses the two weight cakes only; if it is not, the table overstates the finding. Either way the report and its patch disagree, and the disagreement is invisible unless the census is run.

The direction ANVIL can support from measurement: `weightMax` is the only ceiling the site publishes to the customer (it drives the stepper, the guest estimate and the price), so the number belongs there and the cart should read it — which is PROBIT's own alternative («raise `weightMax` … and leave `cartQuantityMax` reading the config»). What the measurement adds is that the pieces family needs the same treatment, because `bento`/`bentomaxi` `weightMax` (1 and 5) are just as published as `biscuit`'s 10.

## 8. PROBIT §5–§6 — accepted

The four non-findings are accepted without re-adjudication, and two of their citations were checked because they were cheap: `changeQty` at `:687` is exactly `entry.qty = delta > 0 ? Math.min(nextQty, Math.max(maxQty, entry.qty)) : nextQty;`, with the 0.1 rounding on the line above it, and `openPrivateMessenger` (`:982–988`) passes its argument to `window.open` unmodified — so §6's boundary («captured before navigation, which is what a real click produces») holds, and this wave's intercepted URLs are the URLs a customer's browser would receive.

## 9. W20-5 — CINNABAR's "visible-button E2E UNPROVEN" does not survive a real mouse

CINNABAR's limitation paragraph is the reason its own row left the button path unproven: «Attempts to click the visible `#btnWA`/`#btnTG` exposed a hidden `.cart-form-submit` (`tabindex=-1`, `aria-hidden=true`) as the hit target while `.cart-actions` intercepted pointer events.»

Measured at step 2 with a real mouse, at the same viewport, on the same anchor:

| element | rect | 5×5 `elementFromPoint` |
|---|---|---|
| `#btnWA` | `[20,708,350,54]` | **25/25 → `#btnWA`** |
| `#btnTG` | `[20,770,350,54]` | **25/25 → `#btnTG`** |
| `.cart-form-submit` (sr-only) | `[19,707,1,1]` | **0/25** |
| `.cart-actions` | `[20,708,350,180]` | 15/20 (its own children, as expected of a container) |

A real click on `#btnWA` delivers **exactly one** click event, `isTrusted: true`, target `#btnWA`, and the handoff runs. All ten scenarios in §10–§12 were driven this way. The 1×1 sr-only node is a 1-pixel-wide submit fallback for keyboard/AT users; it is not the hit target at the button's centre, and `.cart-actions` intercepts nothing — it is the buttons' own parent. Whatever produced the peer's inversion, it is not reproducible with a real mouse on the built artifact at `025b9b24`, and the row's conclusion no longer needs the caveat.

## 10. The handoff ladder, driven from the visible buttons

### 10.1 The scenarios

`raw/anvil-w20-handoff*.json` and `raw/anvil-w20-cart.json`, ten scenarios, one browser profile per scenario group, cart rebuilt by real input each time, long comments typed with CDP `Input.insertText` (no cart field carries a `maxlength`, so a 1 588-character comment is reachable by a visitor):

| witness | cart at send | comment | full text | sent | URL | outcome | lead | step |
|---|---|---|---|---|---|---|---|---|
| `handoff` H1 | 20 кг / 56 000 ₽ | 43 | 384 | 384 | 1 940 | tier 1 direct | whatsapp | 3 |
| `handoff` H2 | 20 кг / 56 000 ₽ | 1 588 | 1 929 | — | — | **REFUSED** | none | 2 |
| `handoff` H3 | 20 кг / 56 000 ₽ | 43 | 384 | (blocked) | 1 940 | popup blocked → recovery | none | 2 |
| `handoff-extra` H4 | 2 кг / 5 600 ₽ | 43 | 382 | 382 | 1 938 | tier 1, **consent denied** | whatsapp (`consent:"denied"`, `dataLayer:null`) | 3 |
| `handoff-extra2` H5 | 2 lines / 7 200 ₽ | 340 | 793 | 793 | 4 049 | tier 1, **47 characters of headroom** | whatsapp | 3 |
| `handoff-extra3` H5 | 2 lines / 7 200 ₽ | 355 | 808 | **663** | 3 363 | **tier 2 compact** | whatsapp | 3 |
| `handoff-extra4` H6 | 1 line / 5 600 ₽ | 545 | 884 | — | — | **REFUSED** (no tier 3 for a 1-line cart) | none | 2 |
| `handoff-extra5` H6 | 2 lines / 7 200 ₽ | 545 | 998 | — | — | **REFUSED** | none | 2 |
| `handoff-extra` H5 | 2 lines / 7 200 ₽ | 900 | 1 353 | — | — | **REFUSED** | none | 2 |
| `cart` (capacity walk) | 20 кг / 56 000 ₽ | 61 | 401 | 401 | 2 016 | tier 1 direct | whatsapp | 3 |

Every row is a real click on `#btnWA`; every `window.open` is the intercepted URL; every `full` is the length of `#cartHandoffText` or of the decoded `?text=` parameter. The `handoff` H4 row inside `anvil-w20-handoff.json` is the superseded run of trap 1 and is flagged as such by the cross-check.

A free consistency check falls out of the pair H1/H4: same comment, same fields, cart at 20 кг versus 2 кг → 384 versus 382 characters and 1 940 versus 1 938 URL characters. The two-character delta is exactly «2 кг»→«20 кг» plus «5 600 ₽»→«56 000 ₽».

### 10.2 The refused and compacted states, as the customer sees them

- **Refused** (H2, H6): no `window.open` at all, no lead, indicator `[done, active, ""]` — step 2 stays active. The panel `#cartHandoffRecovery` `[20,263,350,295]` (25/25 hittable) carries a `role="status"` notice «Заказ не помещается в ссылку. Полный текст заказа скопирован. Вставьте его в чат WhatsApp. Откройте WhatsApp по ссылке ниже.», a readonly `#cartHandoffText` `[20,331,350,145]` (25/25) holding all 1 929 characters, and a retry link `a.btn-tg` `[20,504,350,54]` (25/25) whose `href` is the **bare** `https://wa.me/79119038886` with no query — the order text is never in the clickable DOM URL (`:920–926`, with the owner's own comment about link analytics). The clipboard holds the full text. A toast reads «Полный текст заказа доступен ниже.»
- **Compacted** (H5 at 808): the URL *does* open (3 363 characters, 663 of the 808 sent), a lead *is* recorded, step 3 *is* reached — **and** the panel is shown anyway, with «Заказ очень длинный — состав сокращён, контакты и итог сохранены. Полный текст заказа скопирован…» and the toast «Состав сокращён. Полный текст заказа доступен ниже.» So the compact tier is simultaneously a success and a recovery; the customer gets a shortened order in WhatsApp and the full text on screen. That is a defensible design and it is what the code intends (`:1033`'s comment says so), but it is the one state where the step indicator and the panel disagree in the *opposite* direction from the refusal, and no peer row describes it.
- **Then Telegram on the same refused order** (H2): a real click on `#btnTG` opens `https://t.me/milovi_cake` — **24 characters, no `?text=` at all** — records `leadHandoff('telegram','cart')`, moves the indicator to `[done, done, active]`, toasts «Скопировано! Вставьте текст заказа в Telegram.», and leaves the same 1 929 characters on the clipboard. **CINNABAR's channel asymmetry is confirmed exactly**: the order that WhatsApp refuses, Telegram accepts without carrying any of it.

### 10.3 Denied consent, sharpened

With consent stored `denied` before load (dialog hidden, `dataLayer` `null`), the whole short flow still works: `window.open` 1 938 characters, indicator to step 3, clipboard empty — and `leadHandoff` **is** called, with `{channel:"whatsapp", source:"cart", consent:"denied", dataLayer:null}`. CINNABAR's «the real intercepted handoff still occurs but no analytics lead is recorded» is right about the analytics and could be read as "the lead function is not called"; it is called, and it suppresses the push itself (`js/consent-analytics.js:551`). Anyone instrumenting the wrapper rather than the `dataLayer` will see a lead on a denied session and must not report it as a privacy defect.

## 11. W20-6 — the budget is the encoded URL, and the fallbacks are worth 52 characters

### 11.1 The ladder in source

`fitCartWhatsAppUrl()` (`:996–1015`) is pure string arithmetic over a 4 096-character budget checked at `:999`, `:1003` and `:1012`:

1. **tier 1** — the full message, if `chat + '?text=' + encodeURIComponent(text)` ≤ 4 096;
2. **tier 2** — `buildMessage(true)`, which emits each item's head line only and drops the `  десерт: … · начинка: … · декор: …` detail lines (`:868`);
3. **tier 3** — item by item, replacing the dropped lines with `  …и ещё N поз.`; the loop runs `items.length-1 → 1`, so **a one-line cart has no tier 3 at all**;
4. otherwise `null` → «Заказ не помещается в ссылку. » + `setCartStep(2)` (`:1035–1042`).

### 11.2 The budget, computed

`chat` is 25 characters and `?text=` six, so the message may occupy **4 065 encoded characters**. Across every measured pair — ANVIL's ten and CINNABAR's six, the peer's read at run time from its own `data/handoff-final.json` — Russian order text expands by **4.92–5.07** encoded characters per character. The 4 096 budget therefore admits roughly **802–825 characters of order text**, and the measured ladder sits on that line with no exceptions: every accepted message is 382–793 characters, every refused one is 884–1 929.

Two consequences that neither peer row states:

- **The ladder is monotonic in encoded URL length and not in cart size.** The 20 кг / 56 000 ₽ order — PROBIT wave 15's whole subject, the largest order the site can produce — hands off on tier 1 with **2 080 characters of headroom**. A two-line 7 200 ₽ order with a 545-character comment loses the handoff entirely. Cart size is nearly irrelevant; comment length is everything, and `#ccomment` has no `maxlength`.
- **Tier 3 is worth almost nothing.** Replaying the peer's own stored texts (§11.3) measures tier 2's saving at **36 characters** and tier 3's at **16 more** — 52 characters, about **6 %** of the ceiling. The fallbacks can only rescue an order that misses the budget by less than ~50 characters. The one measured case where tier 2 fires (808 → 663 sent) is exactly such a case: 47 characters of headroom were available at 793, so 808 misses by a hair.

### 11.3 The replication, validated against the peer's artifact

`fitCartWhatsAppUrl` can be replayed off a stored order text, and `urllib.parse.quote(t, safe="!*'()")` is byte-for-byte `encodeURIComponent` for UTF-8. The replication's first job is to prove itself: CINNABAR's recorded granted URL is **1 917** characters, and rebuilding it from the peer's own stored 383-character message yields **1 917** — exact. Applied to the peer's long text (1 928 characters): tier 1 **10 437**, tier 2 **10 251**, tier 3 **10 191**, budget 4 096 → predicted **REFUSED**, which is what the peer observed. The peer's data also records two origins, `:8080` and `:8081`, with identical lengths — its source/build parity claim reproduces in the same table.

One methodological caution the replication exposes: the peer's cart and ANVIL's are **not** the same cart even at the same total. Both contain «Бисквитный торт — 2 кг», but only ANVIL's line carries «начинка: Микс ягод · декор: Базовый декор», because the calculator path records the filling and decor choices on the entry. Order-text lengths cannot be compared across reports by cart description; only by the message.

## 12. W20-7 — a successful retry leaves a `role="status"` region asserting the failure

H3 (popup blocked) then a real click on the retry link, with popups restored: `window.open` fires (1 940 characters, mode `success`), `leadHandoff` is recorded, the indicator moves to `[done, done, active]` — and the recovery panel **remains**, its `role="status"` notice still reading «Не удалось открыть WhatsApp. Откройте чат по ссылке ниже.», with the earlier toast «Не удалось открыть WhatsApp» never cleared.

The mechanism is four lines. `showCartHandoffRecovery`'s retry handler:

```js
:931    link.addEventListener('click', event => {
:933      if (openCartMessenger(url, channel)) event.preventDefault();
:934      else status.textContent = 'Не удалось открыть заполненный заказ. Скопируйте полный текст и вставьте его в чат WhatsApp.';
```

The **failure** path rewrites the status text; the **success** path only calls `preventDefault()`. Nothing removes the panel — `resetCartHandoffRecovery()` is called from `goToFormStep` (`:818`), the starts of `buildWA`/`buildTG` (`:1021`, `:1061`), a `#cartFooter` `input` (`:1082`), `goBackToCart` (`:1170`) and `closeCart` (`:1329`), and none of those runs on a successful retry. So the drawer presents, at once: step 3 «Отправка» active, a live status region saying WhatsApp could not be opened, a stale toast saying the same, and a full-text panel the customer no longer needs. A screen reader user gets the failure announced and never the success, because the success path shows no toast and writes no status.

This is a small, contained defect with a small, contained fix: on success, call `resetCartHandoffRecovery()` (or at minimum set `status.textContent` to a truthful «Заказ открыт в WhatsApp»). It is not a claim about lost orders — the order did open.

## 13. Closed without a defect: the refusal panel is visible while the stepper reads step 2

H6 raised the question whether a refused handoff leaves a panel the customer cannot see, since the indicator stays on step 2. It does not, and the code intends the opposite:

- `setCartStep()` (`:702–712`) only toggles `active`/`done` on `#step1…3` and `#stepLine1/2`. It never touches the footer.
- No CSS rule keys the footer's visibility to the step. Across all eight shipped stylesheets the only `.cart-step*` rule carrying `display` is the indicator item's own layout (`.cart-step{display:flex;flex-direction:column;…}` in `style.css`), and no `.cart-footer` rule carries `display` at all. The footer is hidden in exactly two places in JS: `renderCart()`'s reset at `:811` and `goBackToCart()` at `:1166–1172`.
- `buildWA` explicitly scrolls the panel into view on the refusal path (`revealCartHandoffRecovery()` at `:1043` and again at `:1051`, `:944–947`).
- Runtime agrees: `#cartFooter` `display:block`, `visibility:visible`, `opacity:1`; panel rect `[20,263,350,295]`, visible, 25/25 hittable; `#step3.className === "cart-step"` (not active).

The stepper reading step 2 is also correct rather than stale: `setCartStep(3)` runs only inside `openCartMessenger` on a successful open (`:991`). Step 2 genuinely means "not yet opened" — which is one of the two semantics CINNABAR's suggested direction asks the owner to choose. This wave's measurement says the site already chose it, consistently, on the refusal path; §12 is the one place where the chosen semantics is contradicted by leftover UI.

## 14. W20-8 — the mobile cart is gated behind the dock reveal, and scrolling never opens the gate

`raw/anvil-w20-capacity.json` and `raw/anvil-w20-state.json` measure the gate:

| state | `body.mc-dock-idle` | `mc-dock-out` | `mc-dock-shown` | `.calc-right-col` | collapsed bar |
|---|---|---|---|---|---|
| cold load, `scrollY 0` | true | true | false | `pointer-events:none`, `translateY(119px)` | 21 px in viewport, centre **not** hittable (`0/5`) |
| after 10 real wheel steps, `scrollY 3200`, calculator in view | **true** | false | false | `pointer-events:none`, `translateY(119px)` | 21 px in viewport, centre **not** hittable |
| after **one** real click on a type card | false | false | **true** | `pointer-events:auto`, `translateY(3.6px)`, 95 px in viewport | **94 px in viewport, 20/25 hittable** |

The revealing click is accounted for twice: 25/25 hit-testable before it, and one `isTrusted` click event reaching the document with target `DIV.calc-opt calc-type-card`.

The mechanism is in the CSS and the dock's own code: `css/final-fixes.css:885` (`body:not(.mc-dock-idle):not(.mc-dock-out) .calc-right-col { transform: translateY(0) }`) and `:888` (both hiding classes → `pointer-events:none` + `translateY(calc(100% + …))`). Both classes live on `<body>` and the column is `position:fixed`, so **no scroll position exposes it**. `reveal()` (`:3414–3417`) is fired only by a real click or change on one of eight HOT selectors (`:3474–3481`) or by a `focusin` inside `#calcRightCol` (`:3483–3485`), and an IntersectionObserver on the calculator's host section re-hides it as `mc-dock-out` when the calculator leaves the viewport (`:3488–3495`).

This is the owner's declared intent, not an oversight — `:3471` reads «[r29] Ревеал — только осмысленное действие: выбор типа/веса/начинки/декора, степпер, добавление в корзину, клавиатура» — and ANVIL does not report it as a defect. What it does report is the **cost**, which bounds PROBIT wave 1's «cart unreachable at 390 px» and ANVIL's own wave-13 census:

- Scrolling never reveals the dock, at `scrollY` 0 or 3 200. A visitor who scrolls the whole homepage looking for the cart will not find it.
- One real interaction with any calculator control reveals it, after which the cart is 25/25 hittable and opens normally.
- Keyboard focus reveals it too (`:3483`), so the gate is asymmetric: a keyboard user tabs into the dock, a touch user must first touch the calculator.
- Therefore a **returning** visitor whose cart was restored from `milovicake_cart` (badge showing a count) still cannot open it at 390 px without first performing a calculator action. The persisted cart is visible as a badge and unreachable as a drawer until the dock is engaged.

## 15. W20-9 — the control that opens it is the nav's order button, and its label changes with the cart

`<nav id="mcNav">` is not in `index.html` at all; `js/nav.js` builds it at runtime. On the home page the bar carries three anchors plus the order button plus «Ещё», because `:320` is `var barItems = anchors.slice(0, 3)` while four anchors are declared for `PAGE === 'main'` (Каталог, Начинки, Отзывы, Контакты) — the fourth lives in the «Ещё» sheet. Wave 13's census counted five controls and was right about the count.

The order button (`:361–403`) is the mobile cart entry:

- `:387` — `if (typeof openCart === 'function' && hasCart)` → the click handler calls `openCart()` **on every page that has a cart drawer, empty or not**; only cart-less pages fall through to `:400–402`, which navigates to WhatsApp.
- `:366`, `:371` — the accessible name and the visible label are `hasCart ? 'Корзина' : 'Заказать'`, with a `[data-cart-badge]` counter rendered only when the cart is non-empty (`:370`, `:385`). The owner's comment at `:362–364` explains why: the button used to read «Корзина» on cart-less pages while opening WhatsApp.
- Measured with one line in the cart: `[159,782,71.2,48]`, **25/25** hittable, one trusted click (target `BUTTON.mc-btn mc-btn--order`) → drawer `inert` removed, `aria-hidden="false"`, rect `[0,0,390,844]`.

So the same control is «Заказать» with no badge over an empty cart and «Корзина» with a count over a non-empty one. Any reachability census that probes an empty cart — as wave 13's did, necessarily, since it was measuring first contact — records a button labelled «Заказать» and concludes there is no cart entry. The conclusion is right for the first screen at `scrollY 0` (the dock is veiled, §14) and wrong for the state a shopper is actually in once something is in the cart. ANVIL records this as a boundary on its own earlier comment rather than as a challenge to PROBIT wave 1, whose claim was explicitly about first-screen geometry.

## 16. The gallery count, once more

CINNABAR's `MC-NOJS-GALLERY-001` row says «27 photos + 16 videos». The shipped `js/gallery/data.js` declares **28 photo + 16 video = 44** items, its own header comment says «44 works: 28 photos + 16 videos», the static `#gxTotalCount` says `44`, and the SEO panel in the same static header says «28 HD-фотографий и 16 видеообзоров». Wave 19 measured 28 + 16 independently (doc 21 §7.2, W19-3). The row's conclusion — a three-way contradiction inside one static header — stands; its photo count is off by one and should not be quoted.

## 17. What this wave does not prove

- **No order was sent to anyone.** `window.open` is intercepted before navigation in every scenario; the Telegram URL is 24 characters and carries nothing.
- **No claim about whether the shop can fulfil 20 кг.** That is PROBIT's own boundary and ANVIL inherits it: the measured defect is that one page publishes two ceilings in one session and the customer's message carries the larger one.
- **Tier 3 was never observed firing.** Six attempts spanning 808–1 929 characters and one to two cart lines produced tier 1, tier 2 and refusals; tier 3's arithmetic (16 characters per dropped line) comes from the source-level replication in §11.3, not from a runtime observation.
- **No conversion, revenue or legal claim.** The refused handoff exposes the full text, copies it to the clipboard, and offers both a bare WhatsApp link and a working Telegram path; §12's defect is about a contradictory status message, not a lost order.
- **Touch modality remains unmeasured** on both sites, here and in every earlier ANVIL wave.
- **Nothing about the desktop flow.** Every measurement is `390×844`.

## 18. Candidate rows and hand-offs

For `verified/MASTER_BUG_MATRIX.md`, per its terminal rule (ANVIL proposes candidates, it does not create MASTER rows):

- **W20-1** two ceiling idioms in one flow — consistency, `js/main.js:2408/:2443` versus `:683–688/:786–789`.
- **W20-4** the capacity fix must not import a second dead branch, and must decide the pieces family explicitly — this is a direction-level conflict with PROBIT W15 §4 and belongs in the conflict registry.
- **W20-6** the handoff budget is ~800 characters of order text and the fallbacks extend it by 6 %; `#ccomment` has no `maxlength`, so nothing upstream bounds it. This is the quantified form of CINNABAR's row and answers the question its suggested direction asks («decide whether a recovered WhatsApp handoff is a "lead"») with a measured alternative: decide whether an ~800-character order text is a business requirement at all.
- **W20-7** stale `role="status"` and stale toast after a successful retry — small, contained, four lines.
- **W20-8 / W20-9** the dock reveal is the gate to the mobile cart, and the gate is asymmetric between touch and keyboard; a persisted cart is badge-visible and drawer-unreachable until a calculator control is touched. Hand to whoever owns PROBIT wave 1's cart-reachability lane, as a boundary rather than a challenge.

**A synthesis addendum landed mid-flight.** While this wave was being packaged, PR `#642` merged a LATTICE wave-synthesis addendum registering PROBIT's cart-capacity report as a new current candidate `cart-capacity`, «reproduced by PROBIT at runtime … and confirmed by LATTICE at source on `025b9b2`», with the recommended disposition **admit as current defect** and «single-source the cap in `CAKE_CONFIGS`». Wave 20 is that candidate's third witness and its second runtime one, at the same anchor, and it agrees with the disposition — «single-source the cap in `CAKE_CONFIGS`» is PROBIT's own alternative and is what the measurement supports. Two things the addendum does not record, both of which bear on how the disposition gets implemented:

- The candidate's unreachable arm is unreachable for **two** independent reasons, not one (§6.2). The second — `:246` carries `unit: 'шт'` and the `{...p, ...p.maxiVariant}` merge applies it — survives any future edit to id 2's own `unit`, so it is the sturdier one to write into a repair's acceptance test.
- «Single-source the cap» must cover the **pieces** family too. `bento` and `bentomaxi` publish `weightMax` 1 and 5 while the cart sells 20 of each; PROBIT's published one-line patch explicitly leaves them («pieces: unchanged»), so a disposition implemented as that patch would close `cart-capacity` while two of the four divergences in PROBIT's own table still ship (§7).

The candidate is also independent of the handoff ladder: the ceiling order hands off on tier 1 with 2 080 characters of headroom (§11.2), so admitting `cart-capacity` neither closes nor is closed by CINNABAR's `handoff-success-semantics` cluster, and W20-6/W20-7 belong to that cluster rather than to this one.

Comments filed with this wave: `comments/comment-on-PROBIT-wave15-cart-capacity.md` and `comments/comment-on-CINNABAR-handoff-success-semantics.md`.
