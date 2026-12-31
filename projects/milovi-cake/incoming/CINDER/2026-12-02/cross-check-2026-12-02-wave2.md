# CINDER — Milovi Cake · cross-check (2026-12-02, second wave)

Extension of the Milovi Cake CINDER wave in `projects/milovi-cake/incoming/CINDER/2026-12-02/`.
This file records one **new, previously unrecorded** Cake finding — a systemic root with three instances — and one **scope correction to CINDER's own earlier method**.

- Product exact head: **`025b9b241c0d51156157f54f7f65320918dc7179`** (`/tmp/mc-head`, served on 8898) — unchanged, re-confirmed.
- AuditRepo base `5b59db0ab394023df09425eadcf8f491a62a9cb0`, branch `arena/3eef4934-auditrepo`.
- No Product file was modified.

## Reproducibility note (added after the workspace reset)

`/tmp/mc-head`, `/tmp/mc-audit-probe` and the Playwright/Chromium tooling referenced below were **ephemeral** and have been cleared from the sandbox. The artifacts in this directory are the committed record; re-measuring them requires re-provisioning the clone at `025b9b241c0d51156157f54f7f65320918dc7179` plus Chromium and an ffmpeg binary (Playwright's `video: retain-on-failure` needs one before any test can launch). The Product head is immutable, so the measurements remain checkable against it.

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
- Impact: a speech-input user saying the visible label cannot activate the link by name. Not a reading blocker, not a conversion blocker. This is checked at word level rather than asserted: «Вся галерея» against «Открыть галерею работ» shares neither 'вся' (the name has 'всю' in instances 2–3, nothing in instance 1) nor 'галерея' (the name has the inflected 'галерею'), so the visible words are genuinely absent rather than merely reordered. **The School package had to soften the same finding** because there 'поиск' *is* inside 'Открыть поиск'; Cake is the opposite case and keeps the functional wording. Same criterion, two different severities — recorded in `severityCrossCheck` in `cake-galchip-label.json`.

Minimal class-level fix — one pattern, not three patches: let the visible text be the accessible name (drop the `aria-label`), or front-load it, e.g. «Вся галерея — открыть все работы», «Вся галерея — открыть», «Вся галерея работ — перейти». Then add the static guard belt below so the fourth instance cannot appear silently.

I checked that the deletion actually works at all three builders rather than assuming it. It does, and the reason is specific: every SVG constant these links embed is `aria-hidden="true"` (`ARROW_SVG` at `js/mc-2026.js:321`, `GALLERY_SVG` at `:697`), so removing the `aria-label` yields exactly the visible string as the name — «Вся галерея» at `:1102` and `:818`, «Вся галерея работ» at `:463`. Had the arrow been exposed, the deletion would have produced an icon-polluted name and this advice would have been wrong. Verified for these three call sites only; a future instance with a non-hidden icon needs the same check first. Recorded in `fixViability` in `cake-galchip-label.json`.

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
3. The Playwright assertion set uses `toHaveAccessibleName` on named controls (cart confirm, drawer select, calculator result) and never compares a control's visible text against its accessible name. **Verified against source at the exact head**, not inferred from a passing run: `scripts/a11y_static.py` (blob `7705380`, 6932 bytes) contains `ROOT.rglob('*.html')` at line 63, reads only `.html` and `.css` files, and never touches JavaScript; its `aria-label` rules are the five class allowlists claimed above (`calc-result-collapsed-arrow:35`, `calc-approx-badge:37`, `map-badge-yandex:42`, `map-badge-google:44`, `mr-city-tag:49`). Across all 26 `tests/*.spec.js` files at that head, only 2 use `toHaveAccessibleName`; no file compares a name with a visible text.

**One refinement, because the opposite claim would be too strong.** `tests/protected-interactions.spec.js:152` and `:163` *do* touch both concepts — they assert that catalog items and FAQ questions have **no** `aria-label` **and** non-empty text. That is a *no-redundant-label* check, mechanically different from a *label-containment* check: it passes on any control that omits `aria-label` entirely, and says nothing about whether an existing `aria-label` contains the visible words. It is the right shape for a control with no label, and the wrong shape for the three instances, all of which do carry an `aria-label`. The class-level check that would have caught them is a containment test, and that test exists nowhere in the suite — including for `a.vview-gallery`, which is asserted focused at `:917` and `:1093` but never name-checked.

So the gate is correct but **structurally blind to runtime-injected chrome**, which is exactly where all three instances live. Since this is now a 3-instance systemic root, the class-level fix is one generic check — a rendered pass over every focusable element whose visible text is non-empty and whose `aria-label` does not contain it — rather than a sixth allowlist entry. A static-only gate cannot express that check, so it has to run against the served page (the repo already has Playwright in `qa`).

## Evidence

- `cake-ecosystem-axe-sweep.json` — 8 routes × 2 viewports, full tag set, per-rule cells.
- `cake-galchip-label.json` — instance 1: DOM + CDP witnesses, three pointer modes, plus the keyboard-reveal control.
- `cake-vview-gallery-label.json` — instances 2 and 3: both viewer branches opened through the real click path.

## Whole-chain result: `qa` is fully green while the defect exists

To make the false-green claim precise I ran the entire chain at `025b9b24` in a writable copy (`/tmp/mc-audit-probe`; the Product clone was not touched).

- `npm ci` → 29 packages, exit 0; 54 packages installed; **no eslint/typescript-eslint tree**.
- `npm audit --audit-level=high` → **exit 0, 0 vulnerabilities** (all severities 0). The 2026-12-01 advisories that turn School's gate red never reach Cake.
- All 17 static/audit stages **PASSED**, including `audit:a11y` (34 documents), `audit:html` (34 documents), `audit:release`, prigorody idempotence and uniqueness, sitemap lastmod, and `scripts/audit.py` → *AUDIT PASSED — site ready for deploy*.
- Full Playwright suite, all three projects: **desktop 389 passed**, **mobile 412 passed**, **layout-matrix 80 passed** — 881 green executions, **0 failed**, 1 flaky that does not reproduce (see below).

And yet the three SC 2.5.3 instances are live on that same tree.

The decisive detail: `tests/protected-interactions.spec.js:1082` — *«mobile viewer keyboard gallery link opens actual gallery»* — **passes**. It asserts the viewer is visible, `.vview-close` is focused, Tab reaches `.vview-sound` then `a.vview-gallery`, `href == /gallery/`, and Enter navigates. It never compares the link's accessible name with its visible text. So the project has a dedicated test for exactly this control, it is green, and the control is non-conformant. Coverage and conformance are different questions; the suite answers only the first.

Mechanism summary across the ecosystem — the same class of defect survives both projects by **different** mechanisms:

| | Milovi School | Milovi Cake |
|---|---|---|
| a11y automation | axe gate exists but is never enabled by CI; narrow tag set and one viewport | `a11y_static.py` runs in `qa`, parses static HTML only |
| why the class is missed | gate is not wired; tags exclude `wcag22aa`/`best-practice`; only 3 routes | runtime-injected chrome never appears in static HTML; `aria-label` rules are a per-class allowlist |
| browser suite | product has no axe execution at all | 389 green tests, including one for the offending link, none asserting name-vs-visible-text |
| dependency gate | red (advisory timing) | green (no eslint tree) |

One flaky, disclosed rather than smoothed: on the first mobile pass, `tests/protected-interactions.spec.js:417` ("768px light: cart, lightbox and reviews hide the bar") failed once with `review lightbox: Tab #1 stays inside the overlay (focused A)` and passed on retry. Eight consecutive isolated runs with `--retries=0` were **8/8 green**, so there is no product witness for a focus leak — only a single non-reproducible assertion failure. Recorded as a test-side timing flake; not promoted to a finding.

Environment honesty: the first full-chain attempt reported 907 failed / 4 passed purely because Playwright's Chromium v1255 could not be downloaded (same blocked-egress class as the earlier Firefox failure) and because `ffmpeg-linux` is required by `video: 'retain-on-failure'`. A local Chromium 153.0.8010.0 was symlinked into the expected path and an ffmpeg stub created; the stub is never invoked by passing tests. Both are sandbox workarounds, not product properties.

Evidence: `cake-qa-full-chain.json`.

## Fresh route sweep: the known instances are the whole text-level population

Building the guard CINDER recommends, then running it as a census rather than trusting the three instances, changes one number materially and corrects another.

**Prototype rule:** focusable control with non-empty visible text and an explicit `aria-label` that does not contain that visible text.

| Site | Routes | Controls with visible text | Triggers | Text-level | Symbol/icon-level |
|---|---|---|---|---|---|
| Cake (desktop 1440) | 15 | 884 | 65 | **2** | 63 |
| Cake (homepage 390) | 1 | 187 | 21 | **1** | 20 |
| School (desktop 1440) | 168 | — | 497 | 497 | 0 |

Two limits belong on this table. First, the ecosystem axe sweep (`cake-ecosystem-axe-sweep.json`) records only viewport, not pointer capability, so its single label-in-name cell on `/` at mobile-390 cannot on its own prove the chip is absent from the other 7 routes — the chip is injected for coarse pointers only. That question is settled by `cake-galchip-label.json`, which drove explicit pointer modes (mobile-touch, desktop-touch, desktop-no-touch) and found the same visible text «Вся галерея» against the same name «Открыть галерею работ» in all three; the sweep limitation is recorded in that file's `scopeLimitation`. Second, on fine-pointer desktop the chip is present but `opacity: 0` at rest, so the desktop-1440 census row counts a control that is invisible until focus reveals it — defensible, since it is focusable and revealed on focus, but it means the word "complete" refers to focusable controls with a text label, not to controls visible at rest.

The 63 symbol-level Cake triggers are the carousel `‹`/`›` buttons, the calculator `−`/`+`, the review `←`, and the cart badge `0` — all correctly named («Предыдущее фото — Бисквитный торт», «Уменьшить вес», «Корзина»). A naive guard flags them because their visible text is a glyph or a number, which is exactly why the usable form must compare **textual** labels only.

The 2 real text triggers on Cake desktop are the already-known `.vstrip-galchip` and one new observation: the header Milovi School link, visible «Milovi School Pâtisserie Russe», name «Milovi School — Pâtisserie Russe, образовательный проект…». The visible string is not a contiguous substring of the name (the em-dash interrupts it), but every word is present, and axe does not flag it. Recorded as an observation, **not** a defect.

**Conclusion for Cake: the three documented instances are the complete text-level population at 1440 px and on the mobile homepage.** The finding is not under-counted.

**Correction for School, which is the opposite case.** The same census shows School has 497 text-level triggers, collapsing to 20 distinct signatures, of which two are sitewide: the header search button (164 routes, visible «Поиск ⌘K» vs name «Открыть поиск») and the article copy-link button (158 routes, visible «ссылка» vs name «Скопировать ссылку»). My earlier School report said only the 2 Canon transition links were real; that was wrong, and the school package has been corrected. Details: `projects/milovi-school/incoming/CINDER/2026-12-02/school-label-in-name-census.json`.

## Guard evaluation — honest verdict

The naive rule is **not shippable**: 497 triggers on School and 65 on Cake. The earlier clause "of which roughly 90% are false positives by axe's own standard" is **retracted** — it divided whole-site triggers by axe nodes taken from four routes. On those four routes the guard fires 23 and axe 22, so precision is not the problem; scope and duplication are. It fails for two structural reasons: (1) it treats the entire control subtree as the visible label, so a card's title *and* subtitle must both fit in the name; (2) it counts glyphs, keycap chips (`⌘K`) and numeric badges as speakable text.

The usable form must compare the control's **own** textual label — a single text node or a short label span, excluding `aria-hidden` descendants and `<kbd>` — against the accessible name. CINDER stops at this evaluation: the prototype demonstrates the false-positive class it must avoid; it is not a validated implementation, and it is not presented as one.

## Repository side-effect worth knowing

Finalizing PR #83's head on 2026-11-30 auto-generated a Dependabot branch, and five repository workflows (gallery quality, deep-polish, CI, canon-gateway, repository hygiene) ran on it and are **green**. That branch still resolves `minimatch@11.0.1` and `cross-spawn@7.0.6`; I re-verified on that exact branch that `npm run audit:security` exits 1. So the repository currently displays five green checks on a branch that cannot pass its own security gate — a reader looking at checkmarks would draw the wrong conclusion.

Evidence: `cake-class-guard-census.json`.
