# PROBIT — Milovi Cake, wave 7: the phone rule rejects the right number and accepts the impossible one

Anchor `Milovi_Cake@025b9b24` (= live). Evidence: `form-validation-census.json`. Runtime probe on
the gzip mirror, no build.

### Anchor and evidence

- **Title:** Both lead forms validate a phone number by one rule — "at least 11 digits" — which refuses a correct 10-digit number and accepts `00000000000`
- Source commit: `025b9b24`, `js/main.js:1146` (homepage) and `js/main.js:839` (cart step 2)
- Evidence: `form-validation-census.json`; 13 accepted / 7 rejected probes below
- Actual: `phoneDigits.length < 11` is the whole check. `8911903888` (10 digits — the number written without the trunk prefix, the commonest way a Russian mobile is written) is **rejected** with the message *«Введите корректный номер телефона»*; `00000000000`, `11111111111`, `12345678901`, `891190388861` (12 digits) and `+1 415 555 0100` are **accepted** and put into the WhatsApp text
- Expected: a correct number is accepted, an impossible one is refused, and the error message names the real rule
- Root cause: the rule is a digit count, duplicated in two functions, with no normalisation (no trunk-prefix handling, no repeated-digit check, no country check)
- Source file: `js/main.js` (L839, L1146); inputs `#fphone` / `#cphone` carry no `pattern`, `maxlength`, or `minlength`
- Limitations of this method: the probe stubs `window.open` to capture the composed `wa.me` URL, so it proves *accept/reject and message content*, not WhatsApp's own behaviour

## 1. The probes

| input | digits | result |
|---|---:|---|
| `89119038886`, `79119038886`, `+79119038886`, `+7 911 903 88 86`, `+7 (911) 903-88-86`, `+7-911-903-88-86`, `8 (911) 903-88-86`, `8 911 903 88 86` | 11 | accepted |
| **`8911903888`, `9119038886`, `911 903 88 86`** | **10** | **rejected — «Введите корректный номер телефона»** |
| **`00000000000`, `11111111111`, `12345678901`** | 11 | accepted, forwarded to WhatsApp |
| **`891190388861`** | 12 | accepted |
| **`+1 415 555 0100`** | 11 | accepted |
| `12345`, `11`, `abc`, empty | 0–5 | rejected |

The failure is symmetric and it points the wrong way: **the honest typist is blocked, the nonsense is
forwarded.** A customer who writes `+7 911 903 88 86` is fine; the same customer writing
`8911903888` — dropping the leading trunk digit, which is how the number is usually spoken — is told
their number is invalid, in a form whose only purpose is to start a conversation.

## 2. Why this is small but not cosmetic

- The two forms are the site's **only** conversion path that is not a phone call. There is no server
  side: rejecting in the browser is the entire gate, and it rejects the wrong half.
- The message is actively misleading. *«Введите корректный номер телефона»* tells the visitor their
  number is wrong when it is not; there is no hint that 11 digits are required, and the field carries
  no `pattern`/`maxlength` to reveal the format while typing.
- Nothing tests it. There is no unit test around `sendFormWA`/`buildMessage`, so this rule has never
  had to agree with anything — which is why the two copies could drift (they have not drifted yet;
  they are identical today, which is itself the risk).

## 3. The fix

1. Normalise before validating: strip `\D`, drop a leading `8` or `7`, then require exactly 10 digits
   and rebuild `7XXXXXXXXXX`. This accepts every legitimate spelling and rejects the short one.
2. Reject degenerate input: all-same-digit and known-fake sequences. Cheap, and it removes the
   `00000000000` class.
3. Decide the country question deliberately: if `+1` is out of scope, say so in the message instead of
   silently forwarding it.
4. Move the rule into one exported validator used by both call sites, and add three tests
   (`10-digit accepted`, `11-digit accepted`, `000… rejected`). Today one edit would have to be made
   twice.

## 4. Boundaries

- **No order is lost.** The long-message fallback (CINNABAR's `MC-HANDOFF-LONG-001` territory) still
  renders the full text with a copy button, and nothing is stored anywhere.
- I am **not** claiming WhatsApp rejects these numbers — the probe stops at the composed URL.
- This is not the cart-reachability defect from wave 1 (that one is about *opening* the cart on
  mobile); this is about what happens after a visitor is already typing.
