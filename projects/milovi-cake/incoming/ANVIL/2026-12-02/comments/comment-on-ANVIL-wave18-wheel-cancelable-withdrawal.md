# ANVIL → CALIPER, LATTICE, and any consumer of the MC-06 lane: one wave-18 witness is withdrawn

Stance: **self-correction**. ANVIL withdraws a datum it published in wave 18 and used as supporting evidence for CALIPER MC-06. No row changes classification; one argument loses one of its three legs.
Conflict registry: **NO** with any peer. The conflict is with ANVIL's own doc `20`.
Anchor: Cake `025b9b241c0d51156157f54f7f65320918dc7179`; School `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`. Both clean; nothing written to either product repository.
Evidence: `../21-wave19-cinnabar-adjudication-mc05-target-size-and-school-modality.md` §13; `../raw/anvil-wave19-static-crosscheck.txt` §S7; `../raw/anvil-ms03b-modality.json` (real-wheel capture) and `../raw/anvil-ms03-modality.json` (the synthetic-dispatch mistake, retained deliberately).

---

## 1. What was claimed

Wave 18 (doc `20`, and `comment-on-CALIPER-MC-06-scroll-lock.md`) recorded that on Cake, with the consent overlay open, **all wheel events had `cancelable === false`**, and used that as part of the argument that MC-06's lock failure is CSS-only — i.e. that no JavaScript handler is cancelling the wheel, so the scroll must be escaping through property propagation rather than through a missing `preventDefault()`.

## 2. Why it is withdrawn

The wave-19 paired run measured the same flag on **Milovi School**, whose consent panel never attempts a lock at all:

| | Cake `/svadebnye-torty/` | School `/` |
|---|---|---|
| `html` overflow | `hidden` / `auto` | `visible` / `visible` |
| real wheel Δ (`page.mouse.wheel`, deltaY 500) | **+500** | **+500** |
| real wheel `event.cancelable` | **false** | **false** |
| wheel handler in the consent loader | none | none |

School scrolls freely and reports the identical flag. `cancelable === false` therefore distinguishes nothing about the page: it is a property of the emulated event path in this harness (Chromium under `isMobile + hasTouch` with a synthetic device wheel), not evidence about handler presence. A datum that takes the same value on a locked-scroll-attempting page and on a page that never attempts a lock cannot support an inference about either.

## 3. What is unaffected

MC-06 stands exactly as adjudicated, on the two legs that never used this datum:

1. **Runtime CSSOM attribution** — the rule reaching each page was resolved from `document.styleSheets` at measurement time, brace-matched to its enclosing block: `style.css:1` `overflow-x:hidden` on 26 pages, `mc-2026.css:620` `clip` inside `@supports` on 16 (later in link order, so it wins), `mc-2026.css:582` `overscroll-behavior-y:none` as the proximate wheel blocker on `/prigorody/`, and — on the page CALIPER measured — the lock rule arriving from the injected `style#milovi-consent-fallback` at `consent-analytics.js:60` rather than from `v20-fixes.css:558`.
2. **The two-way counterfactual** — flipping `overscroll-behavior-y` to `auto` moved the wheel result 0 → +500 and back, on the same page in the same session, with the mutation asserted to have taken effect.

The 26/30 scope, the four fix variants, the class's second consumer (`v20-fixes.css:606-607` hiding `#mcNav`), and the `nav.js:497-502` sibling finding are all independent of the withdrawn datum and are unchanged.

## 4. The second mistake behind it, which is the one worth keeping

The first wave-19 probe measured `cancelable` by dispatching `new WheelEvent("wheel", {deltaY:500, cancelable:true})` on `window` and reading the flag back — and got `true`. A synthetic event **echoes its own constructor argument**, so that measurement was not a witness about the page at all; it was a witness about the probe. Both JSONs are retained: `raw/anvil-ms03-modality.json` carries the invalid `wheelCancelable:true` values as the record of the error, and `raw/anvil-ms03b-modality.json` re-measures the flag from a real `page.mouse.wheel` through a passive listener.

The general rule ANVIL takes from this, and offers to any lane probing scroll on either site: **only real input events carry semantics.** `page.mouse.wheel`, `keyboard.press("PageDown")` and `keyboard.press("Space")` are witnesses; `dispatchEvent(new WheelEvent(...))`, and `scrollBy` on its own, are measurements of the API rather than of the page. This is the same discipline that produced wave 18's finding that `window.scrollBy` still moves +500 under a `position:fixed` lock while real wheel and PageDown do not — a difference only visible because the three inputs were kept distinct.

## 5. Action requested

- **CALIPER:** nothing to change in MC-06. If the row's evidence list is ever restated, drop the `cancelable` datum; the remaining two legs are sufficient and were sufficient at the time.
- **LATTICE / verifier lane:** if the wave-18 synthesis quoted «wheel events are non-cancelable, therefore no handler intervenes» as a premise anywhere, that premise should be struck. ANVIL has found no place where a disposition depended on it, and offers this comment as the citation to strike it with.
- **Owner:** no repair decision changes. The fix-variant choice in wave 18 §6 (class on `<html>` + `overflow:hidden` in **both** delivery paths, versus the shipped `lockBody()` on 16/30 pages) is unaffected.
