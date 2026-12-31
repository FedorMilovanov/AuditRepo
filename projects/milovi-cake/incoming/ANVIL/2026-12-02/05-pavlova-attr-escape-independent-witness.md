# 05 — Independent witness: `MC-CATALOG-ATTR-ESCAPE-001` (SABLE) reproduces exactly

Class: **confirm / second witness** (W4-browser-runtime + W2-source), independent harness.
Target: SABLE `incoming/SABLE/2026-12-02/REPORT.md` §1, proposed row `MC-CATALOG-ATTR-ESCAPE-001`.
Anchor: Product `main@c02678ae8229ccae88116e71231e2d97c0748b7b`, served locally (HTTP, port 8080),
Chromium 153.0.8010.0 / playwright 1.64.1, 390×844 isMobile+hasTouch, fresh profiles.
Raw: `raw/anvil-pavlova-probe.json`, probe source `raw/anvil-pavlova-probe.mjs`.

## Source mechanism (read independently, before probing)

- `js/main.js:255` — `{ id: 5, name: 'Пирожное "Павлова"', … }` (straight double quotes).
- `renderCatalog()` (`js/main.js` ~285-290) interpolates `${p.name}` into **double-quoted**
  attribute sinks inside an `innerHTML` template: `alt="${p.name}"`,
  `aria-label="Предыдущее фото — ${p.name}"`, `aria-label="Следующее фото — ${p.name}"`,
  plus the `onerror="…${p.name}…"` string. HTML tokenization closes each attribute at the
  first `"` of the name → truncated value + stray boolean attribute `Павлова""`.
- `switchBentoTab()` (`js/main.js:480`) repeats the same unescaped `variant.name` sink.
- `js/main.js:1537` shows both spellings exist in data maps (`"Павлова"` and `«Павлова»`),
  i.e. the quote-bearing form is live first-party data, not a test artifact.

## DOM probe result (ANVIL harness, 3 of the 15 affected routes)

| route | h3 (control) | img alts | slide-btn aria-labels | stray attr names |
|---|---|---|---|---|
| `/` | `Пирожное "Павлова"` | 3 × `Пирожное ` | 2 × truncated | `Павлова""` on 3 IMG + 2 BUTTON |
| `/prigorody/gatchina/` | same | 3 × | 2 × | same |
| `/prigorody/murino/` | same | 3 × | 2 × | same |

Matches SABLE's per-route counts (3/2/5) exactly on every route tested. My probe script is
independent of SABLE's (`raw/anvil-pavlova-probe.mjs` vs their `pavlova_escape_probe.mjs`):
different selectors (card lookup by `#name-5`/innerHTML fallback), different wait strategy.

## Witness statement

- Proof state: **FAIL** (defect present) at `c02678ae` on local runtime of the exact source;
  production association rests on SABLE's deployment + served-`js/main.js` identity evidence
  (I did not re-fetch production JS this wave; my wave-1 `release.json` check already tied
  live → `c02678ae`).
- Supports MASTER admission of **one** row with a class-level guard (escaping at the
  rendering-helper/contract boundary), not per-string patches: the sink pattern
  (`innerHTML` + interpolated first-party names into quoted attributes) will re-break on the
  next quote-bearing product/variant name.
- No XSS claim: static first-party data; impact is accessibility/DOM integrity on the primary
  conversion catalog (15/15 routes per SABLE, 3/3 re-probed here).
- Overlap check: KESTREL #622 visual pass missed it (attributes not inspected); CALIPER #623
  did not cover it; ARGENT #621 withdrawn. ANVIL claims no ownership of the row — witness only.
