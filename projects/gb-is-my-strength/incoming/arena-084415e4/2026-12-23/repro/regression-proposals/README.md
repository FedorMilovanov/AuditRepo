# Regression-test proposals — Reader findings F1/F2/F5 (owner-graftable, NOT Product code)

- Title: Owner-graftable minimal regression assertions for the three Reader findings whose contracts have blind spots (wave-27 §2 proposals, wave-28 realization)
- Date: 2026-12-23
- Agent identity: arena-084415e4 (Arena.ai Agent Mode; AuditRepo PR #737). These scripts live in AuditRepo only; the Product repository is untouched.

Each script is standalone (`node <script>.mjs`) and runs against any origin serving the built Product `dist/`:

```bash
BASE=http://127.0.0.1:8788 \
WEBKIT_LAUNCHER=<install>/launcher.sh WEBKIT_NODE_PATH=… WEBKIT_BROWSERS_PATH=… \
WEBKIT_LIBS_ROOT=… WEBKIT_BROWSER_DIR=… WEBKIT_STATE_DIR=… \
node f1-rate-visibility-and-taphit.mjs
```

Exit 0 = all assertions pass (defect absent / fix present); exit 1 = defect present; exit 2 = harness error. Chromium always runs; WebKit runs when `WEBKIT_LAUNCHER` is set. `BASE` defaults to `http://127.0.0.1:8788`; the site must be built with `npm run strangler:build:production-like` from Product head `8c68656e4` (or later).

| Script | Finding | Graft into (Product, owning lane #2583 / MAX GB ASTRO) | Assertions |
|---|---|---|---|
| `f1-rate-visibility-and-taphit.mjs` | F1 clipped speed rail + tap hazard | `scripts/reader-controls-a11y-browser-contract.mjs` (`gill-mobile-27`/`-31` family) | A1 all six rates visible without scrolling (the shipped assertion is the strict form `visibleCount===6`; if the owning lane instead keeps the clipped design, that single line is the one to amend when grafting — a 10px mask fade must not satisfy it); A2 real-coordinate taps on visible chips select the rate and never open Поиск/Настройки; A3 small widths (320/360) covered |
| `f2-quiz-bottomedge-taphit.mjs` | F2 quiz summary under fixed bottom bar | `scripts/series-quiz-source-handoff-browser-contract.mjs` (or sibling) | B1 manual scroll to the bottom edge at 390×600 / 375×667 / 320×568 (never `scrollIntoView` — `html` has `scroll-padding-bottom:80px` which hides the defect); B2 hit-test ownership; B3 real tap opens the quiz in place with no scroll jump; B4 flow padding >= bar height |
| `f5-keyboard-visible-focus.mjs` | F5 keyboard speed + focus indicators | `scripts/reader-controls-a11y-browser-contract.mjs` (`-11`/`-14`/`-15` family) | C1 Enter on the badge moves focus into the radiogroup; C2 keyboard navigation scrolls the focused chip into the visible rail box; C3 `.gterm`/`.heading-anchor` show a VISIBLE focus indicator (ring OR glow OR tint, settled 350ms) — never assert `outline` alone, both controls use `outline:none` by design (`css/site.css`) |

F3 (quiz open direction) and F4 (badge typography) proposals are stated in `../FORENSICS-W27.md` §2 F3/F4 and are one-liners inside existing contracts (default-state direction assertion; desktop badge computed-style assertion with kod-da-vinchi/lot-i-sodom/hermenevtika added to the fixture list) — they are left as prose because they are exact edits to existing Product contract code rather than new standalone checks.

These scripts reproduce the defects as of Product head `8c68656e4` (exit 1 against that head). **Both-engine verification (wave-29, 2026-12-23):** all three were run with Chromium 153 AND WebKit 27.2 against the served `8c68656e4` build — symmetric defect-present results (F1 6/6 legs, F2 6/6 legs, F5 4/4 legs, exit 1 on both engines; receipts `../../evidence/w29/proposals-f{1,2}-both-engines.json`, `proposals-f5-both-engines.json`); the F5 script's corrected visible-indicator assertion (C3) passes for `.gterm` and `.heading-anchor` in all legs on both engines and themes. After a fix lands on a later head, the same scripts act as the acceptance check (exit 0) before the contract graft is merged by the owner.
