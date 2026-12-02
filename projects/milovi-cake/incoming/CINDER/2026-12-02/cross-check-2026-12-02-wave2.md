# CINDER — Milovi Cake · cross-check (2026-12-02, second wave)

Extension of the Milovi Cake CINDER wave in `projects/milovi-cake/incoming/CINDER/2026-12-02/`.
This file records one **new, previously unrecorded** Cake finding — a systemic root with three instances — and one **scope correction to CINDER's own earlier method**.

- Product exact head: **`025b9b241c0d51156157f54f7f65320918dc7179`** (`/tmp/mc-head`, served on 8898) — unchanged, re-confirmed.
- AuditRepo base `5b59db0ab394023df09425eadcf8f491a62a9cb0`, branch `arena/3eef4934-auditrepo`.
- No Product file was modified.

## MC-A11Y-GALCHIP-LABEL-001 — runtime-injected "Вся галерея" links break Label in Name (WCAG 2.1 SC 2.5.3, Level A) — **systemic root, 3 instances**

One mechanism, three code sites, all inside `js/mc-2026.js`, all links whose **visible** label is «Вся галерея…» while the **accessible name** uses a verb phrase that does not contain it:

| # | Site | Visible text | `aria-label` | Where it renders |
|---|---|---|---|---|
| 1 | `js/mc-2026.js:1102-1109` | «Вся галерея» | «Открыть галерею работ» | homepage postcard strip chip |
| 2 | `js/mc-2026.js:818` | «Вся галерея» | «Открыть всю галерею» | video viewer, mobile branch (<769 px) |
| 3 | `js/mc-2026.js:463` | «Вся галерея работ» | «Перейти во всю галерею работ» | video viewer, desktop branch (≥769 px) |

Source of #1:

```js
var galChip = document.createElement('a');
galChip.className = 'vstrip-galchip';
galChip.href = '/gallery/';
galChip.innerHTML = '<span>Вся галерея</span>' + ARROW_SVG;
galChip.setAttribute('aria-label', 'Открыть галерею работ');
```

All three confirmed at runtime, not from source reading alone:

| Witness | Instance 1 (homepage) | Instance 2 (viewer, 390) | Instance 3 (viewer, 1440) |
|---|---|---|---|
| DOM visible text | «Вся галерея» | «Вся галерея» | «Вся галерея работ» |
| CDP accessible name | `link` / «Открыть галерею работ» | `link` / «Открыть всю галерею» | `link` / «Перейти во всю галерею работ» |
| Visible text inside name | no | no | no |
| axe `label-content-name-mismatch` | 1 node `.vstrip-galchip` | 1 node `.vview-gallery` | 1 node `.vview-gallery` |

Instances 2 and 3 are reached by clicking a homepage strip tile: at ≥769 px the click goes to `premiumDesktopView.open()` (line 463 builder), below that to `openView()` (line 818 builder) — the same user path, two different strings, both wrong. That is why a single-route audit under-reports this class even after the rule is enabled.

Scope and severity, stated narrowly:

- **Homepage is the entry point for all three.** `vstrip` markup exists only in `index.html`; probing 10 routes found `.vstrip-galchip` only on `/`.
- **Every pointer type** for instance 1: visible at rest under a coarse pointer, 0→1 on hover/focus under a fine pointer. Instances 2–3 exist only while a viewer is open.
- Instance 1 is 134×37 px, so this is **not** a target-size issue and does not repeat the School 2.5.8 class.
- Instance 1 is **revealed by keyboard focus** correctly (opacity 0 → 1, solid outline), so it is not a hidden-focusable defect. Instances 2–3 are inside a modal dialog that manages its own focus.
- Impact: a speech-input user saying the visible label cannot activate the link by name. Not a reading blocker, not a conversion blocker.

Minimal class-level fix — one pattern, not three patches: let the visible text be the accessible name (drop the `aria-label`), or front-load it, e.g. «Вся галерея — открыть все работы», «Вся галерея — открыть», «Вся галерея работ — перейти». Then add the static guard belt below so the fourth instance cannot appear silently.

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

So the gate is correct but **structurally blind to runtime-injected chrome**, which is exactly where all three instances live. Since this is now a 3-instance systemic root, the class-level fix is one generic check — a rendered pass over every focusable element whose visible text is non-empty and whose `aria-label` does not contain it — rather than a sixth allowlist entry. A static-only gate cannot express that check, so it has to run against the served page (the repo already has Playwright in `qa`).

## Evidence

- `cake-ecosystem-axe-sweep.json` — 8 routes × 2 viewports, full tag set, per-rule cells.
- `cake-galchip-label.json` — instance 1: DOM + CDP witnesses, three pointer modes, plus the keyboard-reveal control.
- `cake-vview-gallery-label.json` — instances 2 and 3: both viewer branches opened through the real click path.
