# VERIFICATION — B′ remedy

Product anchor: `main` = `e86fac109` (2026-12-17 15:24:26 +0300, #2577).
`css/floating-cluster.css` unchanged since `b17c05666`, so all earlier measurements hold.

## 1. Governance gates (real Product tree, patch applied)

```bash
cp /tmp/verify/optionB2.css css/floating-cluster.css      # or: git apply B-PRIME.patch
node scripts/cache-bust.js --write                         # rewrites sw.js + src/lib/asset-version.js
node scripts/css-layer-validator.js css/floating-cluster.css --single
#   ℹ️  !important count: 523 / ceiling 524: OK
#   ℹ️  Layered: 24014 chars (10.2%) / ratchet floor 10.1%: OK
#   ✅ VALIDATION PASSED                       exit 0
node scripts/css-layer-baselines-contract-test.js
#   PASS css layer baselines contract test (15 groups, …)   exit 0
node scripts/cache-bust.js
#   ✅ Asset revisions are synchronized; repository was not modified.  exit 0
```

For contrast, the recorded repair on the same head: 528/524, layered 10.0%, validator FAIL,
contract test exit 1 (step 6). Reproduction harnesses: `/tmp/cssci` (pristine vs repaired),
`/tmp/optb2b` (B′ copies of `css/`, `data/`, `scripts/`).

Further gates re-run in the real tree with the patch applied (all exit 0):

| gate | result |
|---|---|
| `node scripts/cache-bust.js` (read-only, after `--write`) | ✅ synchronized |
| `node scripts/overlay-runtime-contract-test.js` + `runtime-integrity-test.js` (`overlay:runtime:test`) | ✅ exit 0 |
| `node scripts/check-design-tokens.js` (`tokens:check`) | ✅ Design token foundation OK |
| `node scripts/guard-shared-files.js` | ✅ passed |

Not runnable here (no `dist/`, no `node_modules` in the audit clone; Node 22.22.3 < required
22.23.4): `gill:mobile-layout:audit`, `gill:mobile-play:smoke`, `overlay:browser:test`, and the
`dist*` / `strangler:build` / `sw:dist:audit` / `page-ownership:dist` gates.

## 2. Browser geometry (real CSS, real component markup)

Harness: `/tmp/verify/measure_one.mjs`, Playwright-core 1.64.1 + `@sparticuz/chromium` 153.0.8010.0.
The package ships its own NSS libs in `bin/al2023.tar.br`; extracting that tarball and setting
`LD_LIBRARY_PATH=/tmp/al2023/lib` was sufficient (no system packages, no network beyond npm).

Markup mirrors `GillReaderSettingsSheet.astro`:
`.toc-overlay.gill-settings-overlay.is-open` → `.toc-sheet.gill-settings-sheet` →
`button.toc-sheet__handle`, `.font-track`, `.font-step--sm/--lg`, plus a second
`.toc-overlay.is-open` for the part-TOC control. Raw runs: `/tmp/verify/measure.jsonl` (18),
`/tmp/verify/measure_mid.jsonl` (delta).

| CSS state | `.font-step--sm/--lg` | handle | `::before` | track h | part-TOC handle | A+/A− tap | page errors |
|---|---|---|---|---|---|---|---|
| pristine | 20.98×13 / 33.89×21 ❌ | 48×5 | none | 42 | 48×5 | 110 / 105 | 0 |
| recorded repair | 44×44 / 44×44 ✅ | 48×28 | 40×4 block | 50 | 48×5 | 110 / 105 | 0 |
| **B′** | **44×44 / 44×44** ✅ | **48×28** | **40×4 block** | 50 | **48×5** | 110 / 105 | 0 |

Same at 320 / 390 / 430 and light / dark (18/18 runs, 0 page errors). The pristine defect
reproduces in the same harness, and B′ reproduces the recorded repair's verified geometry by the
new cascade route.

### 2.1 Re-run on the real component markup + its inline styles

The first pass used a minimal synthetic body. A second pass (`/tmp/verify/measure_real.jsonl`,
same 18-run matrix) uses the **full real markup** of `GillReaderSettingsSheet.astro` —
`.toc-sheet__head`, all seven setting groups, `#gillFontScaleValue`, `.gill-settings-footer`,
`data-reader-settings-polish="1"` — plus the component's own inline `<style is:global>` blocks
(`/tmp/verify/sheet-inline.css`, extracted from the source). Results are unchanged for the fix and
sharper for the defect:

| CSS state | `.font-step--sm/--lg` | handle | `::before` | track h | «Готово» | part-TOC | tap |
|---|---|---|---|---|---|---|---|
| pristine | 20.98×13 / 33.89×21 | **48×3.78** (48×3.69 at 320) | none | 40 | 155/190/210×44 | 48×5 | 110/105 |
| recorded repair | 44×44 / 44×44 | 48×28 | 40×4 | 48 | 155/190/210×44 | 48×5 | 110/105 |
| **B′** | **44×44 / 44×44** | **48×28** | **40×4** | 48 | 155/190/210×44 | **48×5** | 110/105 |

`#gillFontScaleValue` renders (`100%`, 37.3×14.4 at 390) in all three states — the A−/A+ contract
element is present and legible; only its *size* neighbours were sub-minimum. The sheet body
scrolls internally (679 vs 493 px client at 390×844), matching the live build. Synthetic
positioning rules were removed from the harness for this pass, so the sheet uses only
`floating-cluster.css` + the component's own styles (sheet 390×561 at 390 px viewport).

The pristine handle measures **48×3.78** here — exactly the recorded defect value (48×3.77) —
because the real full sheet makes the flex column shrink the 5 px pill; the minimal synthetic body
did not reproduce that and showed 48×5. This confirms the harness now matches the live geometry,
and that B′'s `flex:0 0 28px` is what stops the shrink. The fix values are identical across both
harnesses.

Delta sweep (settings handle):

| width | pristine | recorded repair | B′ |
|---:|---|---|---|
| 961 / 1100 / 1359 | 40×6 | 40×28 | 48×28 |
| 1360 (`≥85em`) | hidden | hidden | hidden |

## 3. What was not re-verified here

- Focus-visible ring, Escape / outside-tap dismissal, focus return to `#mobSettingsBtn`, and the
  font-scale value element `#gillFontScaleValue` were browser-verified for the **recorded** repair
  (12 runs, `probe40`; body overflow and the «Готово» button in `probe41`). B′ changes only the
  CSS cascade route and the handle width in 961–1359 px; it does not touch markup, JS, focus or
  dismissal logic. A live re-run on a Product build is still the adoption gate.
- No Product build was run (sandbox Node 22.22.3 < required 22.23.4; `dist/` absent), so
  dist-dependent gates (`dist:css-parity`, `audit:premium-controls:dist`, `strangler:build`,
  `page-ownership:dist`, `sw:dist:audit`) were not re-run for B′. They passed for the recorded
  repair and B′ differs only in CSS text + asset revision.

## 4. Sandbox artifacts

`/tmp/verify/{pristine,origrepair,optionB2}.css`, `/tmp/verify/measure.jsonl`,
`/tmp/verify/measure_mid.jsonl`, `/tmp/verify/measure_one.mjs`, `/tmp/verify/node_modules`,
`/tmp/al2023/lib`, `/tmp/bprime-full.patch` (same content as `B-PRIME.patch`).
Evidence stream: [`reverify/evidence/2026-12-17-gill-repair-css-layer-blocker.jsonl`](../../reverify/evidence/2026-12-17-gill-repair-css-layer-blocker.jsonl).
