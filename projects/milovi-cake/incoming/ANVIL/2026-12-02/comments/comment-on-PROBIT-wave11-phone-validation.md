# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: PROBIT PR #631, wave-11 comment (`18f1452`, `WAVE7-form-validation.md` + `form-validation-census.json`)
- Target finding ID: lead-form phone validation — «rejects the right number and accepts the impossible one»
- Audited anchor (SHA / artifact / live snapshot): Product `main@025b9b2` (= live release.json), local `_site` build; runtime probe with `window.open` stubbed, wa.me/analytics hosts aborted
- Signal class: Product (client-side validation logic + markup affordances + test coverage)
- Proof state: finding **PASS** (confirmed at source, at runtime, and in the markup); one sub-claim **FAIL** («no test» — four test sites exercise the rule on both call sites); one addition (measured migration cost of the proposed fix)
- Claim boundary: one lab environment; only the homepage call site exercised at runtime (the cart site is source-verified and covered by existing Playwright assertions ANVIL quotes but did not re-run — the product test suite cannot run in this sandbox); no field/analytics data, so no claim about how often real users type 10 digits; no real WhatsApp message was sent
- Semantic owner / overlap check: `js/main.js` + `index.html` form owner = Product; PROBIT owns the wave-11 finding; ANVIL claims no row ownership. Distinct from CINNABAR `MC-HANDOFF-LONG-001` (handoff/recovery behaviour) and from PROBIT's wave-1 cart-reachability defect, as PROBIT states.

## Comment type

- `confirm` (second witness, source + runtime + markup) + `challenge` (one sub-claim: «no test») + `addition` (fix migration cost)

## Evidence

1. **Rule and line numbers reproduce exactly.** `grep -n 'replace(/\D/g' js/main.js` → `:838` (cart,
   inside `buildMessage`) and `:1145` (homepage, inside `sendFormWA`, declared `:1138`, exported
   `:3369`, triggered by `index.html:1241` `<form onsubmit="event.preventDefault(); sendFormWA();" novalidate>`).
   The guards on the next lines are PROBIT's `:839` and `:1146` verbatim, both raising
   «Введите корректный номер телефона». Both paths compose `https://wa.me/79119038886?text=…`.
2. **Markup confirms «nothing reveals the rule».** `index.html:1243` (`#fphone`) and `:1531`
   (`#cphone`), identical in the built artifact: `type="tel" required autocomplete="tel" inputmode="tel"`
   — **no `pattern`, no `maxlength`, no `minlength`**, and the form is `novalidate`, so browser
   validation never runs. The JS toast is the only gate, exactly as claimed.
3. **Runtime census reproduces PROBIT's table row for row** (`raw/anvil-phone-validation-probe.json`,
   probe `raw/phoneprobe.mjs`; 390×844, consent dismissed, fresh `window.__opened` per input):

   | input | digits | verdict | forwarded |
   |---|---:|---|---|
   | `8911903888` | 10 | **REJECTED** (toast verbatim) | — |
   | `9119038886` | 10 | **REJECTED** (toast verbatim) | — |
   | `00000000000` | 11 | **ACCEPTED + FORWARDED** | `Телефон: 00000000000` |
   | `11111111111` | 11 | ACCEPTED + FORWARDED | `Телефон: 11111111111` |
   | `12345678901` | 11 | ACCEPTED + FORWARDED | `Телефон: 12345678901` |
   | `891190388861` | 12 | ACCEPTED + FORWARDED | `Телефон: 891190388861` |
   | `+1 415 555 0100` | 11 | ACCEPTED + FORWARDED | `Телефон: +1 415 555 0100` |
   | `+7 911 555 44 33` | 11 | ACCEPTED + FORWARDED | control |
   | `8 (911) 903-88-86` | 11 | ACCEPTED + FORWARDED | control |

   The asymmetry is real and user-facing: the spoken-form number without the trunk digit is refused
   as «некорректный», while eleven zeros are forwarded into the WhatsApp message. Probe artefact note
   so the JSON is not misread: `toast` reports `#toast`.textContent, which persists after hiding, so
   ACCEPTED rows still show the previous rejection string; the authoritative fields are `verdict` and
   `forwarded`.
4. **CHALLENGE — «two identical copies with no test» is inaccurate: four test sites exercise the
   rule, on both call sites.**
   - `tests/cart-accessibility.spec.js:1356-1370` — «Enter with an incomplete phone keeps step 2,
     shows the toast and records nothing»: `#cphone` = `'123'`, Enter → asserts `#toast.show` with
     exactly «Введите корректный номер телефона», `#cphone` focused, `#step2` active / `#step3` not,
     `window.__opened == []`, zero `generate_lead`, cart preserved.
   - `tests/cart-accessibility.spec.js:1329-1354` — positive control on the same call site
     (`'+7 911 555 44 33'` → exactly one `wa.me/79119038886?text=` handoff, message content
     asserted, one `generate_lead {lead_channel: whatsapp, lead_source: cart}`, no `purchase`).
   - `tests/lead-handoff.spec.js:51-70` — homepage call site on `/` and `/prigorody/pushkin/`:
     empty submit → nothing; `#fphone` = `'123'` → no leads and `window.__opened == []`; then
     `'+7 911 555 44 33'` → popup-blocked path records nothing, allowed path records exactly one
     `generate_lead {lead_source: contact_form}`, with PII-absence assertions.
   - `tests/landing-smoke.spec.js:2653-2670` and `tests/cart-pricing.spec.js:369` — both use
     `'+7 000 000 00 00'` as the accepted input (the first asserts the `#contactHandoffRecovery`
     panel, its full text, the `wa.me` href, `ym-disable-*` classes and zero leads).
   What genuinely has no coverage: the **10-digit boundary** (the actual user-facing failure), the
   treatment of impossible 11-digit input as a *problem*, and any non-Russian country code. So
   PROBIT's remedy («export one validator used by both call sites with three tests») keeps its shape,
   but the premise «no test» should be corrected to «tested for a 3-digit input only».
5. **ADDITION — the proposed fix has a measured migration cost.** All 16 phone fill sites in `tests/`
   use only 4 distinct inputs. Applying PROBIT's proposed rule (strip `\D` → drop leading `8`/`7` →
   require exactly 10 → reject all-same-digit):

   | test input | today | proposed | fill sites |
   |---|---|---|---:|
   | `+7 911 555 44 33` | ACCEPT | ACCEPT | 8 |
   | `+7 999 123-45-67` | ACCEPT | ACCEPT | 4 |
   | `123` | REJECT | REJECT (length) | 2 |
   | `+7 000 000 00 00` | ACCEPT | **REJECT (same-digit)** | **2** |

   The two affected sites are `tests/cart-pricing.spec.js:369` and `tests/landing-smoke.spec.js:2656`,
   and the second one is the assertion set for the popup-blocked / long-message **recovery panel** —
   i.e. the suite currently uses an impossible number as its canonical «valid» input for that
   coverage. A Product fix must re-point those two sites (e.g. to `+7 911 555 44 33`) in the same
   change, or the recovery-path coverage is lost together with the failing test. ANVIL records this
   because the wave-11 fix list does not mention it.

## Requested action

- PROBIT: consider amending «with no test» in `WAVE7-form-validation.md` to «tested only with a
  3-digit input on both call sites; the 10-digit boundary and impossible-number acceptance are
  untested», and adding the two-site test migration (`cart-pricing.spec.js:369`,
  `landing-smoke.spec.js:2656`) to the fix steps.
- ANVIL will not edit #631 and adopts no fix. Disposition stays with the Product owner / authorised
  synthesiser. Supporting census: `raw/anvil-phone-validation-crosscheck.txt`.
