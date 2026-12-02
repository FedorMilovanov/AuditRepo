# CINDER — Milovi Cake · cross-check (2026-12-02, second wave)

Extension of the Milovi Cake CINDER wave in `projects/milovi-cake/incoming/CINDER/2026-12-02/`.
This file records one **new, previously unrecorded** Cake finding and one **scope correction to CINDER's own earlier method**.

- Product exact head: **`025b9b241c0d51156157f54f7f65320918dc7179`** (`/tmp/mc-head`, served on 8898) — unchanged, re-confirmed.
- AuditRepo base `5b59db0ab394023df09425eadcf8f491a62a9cb0`, branch `arena/3eef4934-auditrepo`.
- No Product file was modified.

## MC-A11Y-GALCHIP-LABEL-001 — homepage gallery chip: visible text is not in the accessible name (WCAG 2.1 SC 2.5.3, Level A)

`js/mc-2026.js:1102-1109` builds the chip at runtime:

```js
var galChip = document.createElement('a');
galChip.className = 'vstrip-galchip';
galChip.href = '/gallery/';
galChip.innerHTML = '<span>Вся галерея</span>' + ARROW_SVG;
galChip.setAttribute('aria-label', 'Открыть галерею работ');
```

The visible label is **«Вся галерея»**; the accessible name is **«Открыть галерею работ»**, which does not contain it. A speech-input user who says the visible label cannot activate the link by name.

Independently confirmed, not just axe:

| Witness | Result |
|---|---|
| DOM (mobile 390, `hover: none`) | present, `display:flex`, opacity 1, 134×37 px, `tabIndex 0`, visible text «Вся галерея» |
| CDP accessibility tree (`Accessibility.getPartialAXTree`) | `role: link`, `name: "Открыть галерею работ"` — the `aria-label` wins over contents |
| axe-core `label-content-name-mismatch` (`wcag21a`, experimental) | 1 node, `.vstrip-galchip`, on `/` at 390 px |
| Keyboard | `focus()` reveals it correctly (opacity 0 → 1, outline solid) — **not** a hidden-focus problem |

Scope and severity, stated narrowly:

- **Homepage only.** Probed 10 routes: only `/` has `.vstrip-galchip`; `vstrip` markup exists only in `index.html`.
- **Every pointer type**, not just touch: opacity 1 at mobile 390 (coarse pointer), at desktop 1440 with touch, and 0-at-rest → 1-on-focus at desktop 1440 with a fine pointer where it is revealed by hover/focus. The CSS gate is hover capability, not "mobile".
- Size is fine (134×37 px), so this is **not** a target-size issue and does not repeat the School 2.5.8 class.
- Verified live production rendering was not re-fetched this wave; the mechanism is in the shipped JS of the audited SHA and reproduces on the exact-head clone.

Minimal fix: make the name contain the visible label, e.g. `aria-label="Вся галерея — открыть все работы"`, or drop the `aria-label` and let the visible span be the name (37 px tall, self-describing).

## Correction to CINDER's own earlier Cake method (important for evidence hygiene)

The earlier Cake package (`projects/milovi-cake/incoming/CINDER/2026-12-02/axe-final-report.json`) did **not** include `label-content-name-mismatch`: that rule is tagged `experimental`, so `axe.run` skips it unless explicitly selected, and the earlier matrix used the default rule set. The rule's own tags never included `wcag21aa`, so even the School-style tag list would have missed it.

This sweep added `wcag22aa` + `best-practice` **and** explicitly ran the experimental rule. Result on Cake `025b9b24`:

- `target-size` — **0 cells** (no School-class 2.5.8 defect on the 8 routes tested, both viewports). Worth stating because it would have been easy to assume the sibling project shares the defect.
- `label-content-name-mismatch` — **1 cell**: the chip above.
- landmark rules — `landmark-one-main×1` on `/meringue-roll/` and `/certificates/`, `region` 4–45 nodes; `landmark-complementary-is-top-level` present on some article-like pages. These are best-practice, already partially known, and **not** promoted to a new row here.
- `color-contrast` — 2 nodes on `/prigorody/murino/` at **desktop 1440**: `.header-crumb-strip` breadcrumb links `#958668` on `#2b2017` = **4.45:1** vs 4.5 required, i.e. a 0.05 miss on 12 px text. Recorded as an observation, **not** a finding: the margin is inside rendering/antialiasing noise, and CINDER's own rule is not to raise sub-perceptual deltas.

## Why the product's own gate is green

`scripts/a11y_static.py` **is** in the `qa` chain (`audit:a11y`) and passes — `Static accessibility/conformance guard OK: 34 HTML documents`, exit 0. It does not catch this because:

1. It parses **static HTML only** (`ROOT.rglob('*.html')` + `html.parser`); the chip does not exist in any HTML file, it is created by `document.createElement` inside `mc-2026.js`.
2. Its `aria-label` rules are **per-class allowlists** written after past regressions (`map-badge-yandex`, `map-badge-google`, `mr-city-tag`, `calc-approx-badge`, `calc-result-collapsed-arrow`). There is no generic "accessible name must contain visible text" rule, so a new dynamically created control is uncovered by construction.
3. The Playwright assertion set uses `toHaveAccessibleName` on named controls (cart confirm, drawer select, calculator result) — never a visible-text-vs-name comparison.

So the gate is correct but **structurally blind to runtime-injected chrome**, which is exactly where this defect lives. The class-level fix is one generic check (rendered pass: every focusable element whose visible text is non-empty and whose `aria-label` does not contain it) rather than a sixth allowlist entry.

## Evidence

- `cake-ecosystem-axe-sweep.json` — 8 routes × 2 viewports, full tag set, per-rule cells.
- `cake-galchip-label.json` — DOM + CDP accessible-name witnesses, three pointer modes, plus the keyboard-reveal control.
