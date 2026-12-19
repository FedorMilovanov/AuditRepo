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

## 2.2 Live-build verification (real dist, real page, real JS)

A full production-like build was produced in the sandbox (Node 22.23.4 from the
`node-linux-x64` npm package; `npm run strangler:build:production-like` exit 0), then B′ applied,
asset revisions regenerated, and the dist rebuilt (`floating-cluster.css?v=ef65a8d2`). The real
page `/articles/dzhon-gill-chast-1-chelovek/` was served from `dist` and driven with Playwright
(`/tmp/verify/site.mjs`; results `/tmp/verify/site-results.json`, pristine control
`/tmp/verify/site-pristine.json`), 3 widths × 2 themes:

| | pristine | **B′** |
|---|---|---|
| `.toc-sheet__handle` | **48×3.77** ❌ | **48×28** ✅ |
| `::before` pill | none | 40×4 |
| `.font-step--sm/--lg` | **20.98×13 / 33.89×21** ❌ | **44×44 / 44×44** ✅ |
| `.font-track` | 398×40 | 398×48 |
| `#gillFontScaleValue` | 100% → A+ 105% → A− 100% | same ✅ |
| Escape | closes, focus returns to `#mobSettingsBtn` | same ✅ |
| outside tap | closes | same ✅ |
| keyboard focus-visible | outline `solid 2px` | same ✅ |
| page errors | 0 | 0 |

Identical at 320/390/430 and light/dark. The pristine build reproduces the recorded live defect
exactly (48×3.77), so the defect and the fix are both confirmed on the **real compiled site**, not
just CSS-in-a-harness. B′ changes geometry only; every behavioural acceptance criterion
(value moves, Escape, outside tap, focus) was already satisfied on pristine and is unchanged.

Product gates run against the B′ build (all exit 0):

| gate | result |
|---|---|
| `gill:mobile-layout:audit` | ✅ passed (24-case manifest, mobile + mobile-wide, light/dark) |
| `gill:mobile-play:smoke` | ✅ passed |
| `overlay:browser:test` | ✅ 9/9 (deferred overlay focus) |
| `dist-smoke-audit --no-build --production-like` | ✅ passed (representative routes, overflow 0) |
| `audit:premium-controls:dist` | ✅ 225/225 |
| `dist:css-parity` | ✅ 115/115 |
| `sw:dist:audit` | ✅ passed |
| `page-ownership:dist:production-like` | ✅ passed |

### 2.3 Combined run with the G1/G2 gate patches

`B-PRIME.patch` was applied together with `G1-gill-chrome-guard.patch` and
`G2-dist-smoke-astro-test.patch` on `e86fac109`, rebuilt and re-checked — all green: guard 23/23,
`css-layer` validator 523/524 + 10.2%, contract test, `cache-bust`, `gill:mobile-layout:audit`,
`gill:mobile-play:smoke`, `overlay:browser:test`, `dist-smoke-audit` (plain **and**
production-like), `page-ownership:dist:production-like`, `sw:dist:audit`, and the live page
(handle 48×28, steps 44×44, 0 errors). The three packages are independent and compatible.
Details: `../product-main-stale-gates/VERIFICATION.md` §4.

## 3. What was not re-verified here

- The **full** `strangler:audit:production-like` / `strangler:deploy-readiness` chain was not run
  (it needs the pagefind index and the visual-parity baseline). The individual dist gates it
  comprises were run (see §2.2) and passed.
- `gill:mobile-layout:audit` and `gill:mobile-play:smoke` were run against the B′ build only;
  the pristine control for those two was not run (their outcome is geometry-independent, and the
  live-page control below covers the geometry).
- Part 2–5 of the Gill series were not re-opened live; the defect and the fix are identical across
  parts because they share one component (`GillReaderSettingsSheet.astro`) and one stylesheet.
  Earlier live probes covered parts 1/2 at 320/360/390/430.

## 4. Sandbox artifacts

`/tmp/verify/{pristine,origrepair,optionB2}.css`, `/tmp/verify/measure.jsonl`,
`/tmp/verify/measure_mid.jsonl`, `/tmp/verify/measure_real2.jsonl`, `/tmp/verify/measure_one.mjs`,
`/tmp/verify/site.mjs`, `/tmp/verify/site-results.json` (B′), `/tmp/verify/site-pristine.json`
(pristine control), `/tmp/verify/node_modules`, `/tmp/al2023/lib`, `/tmp/node22` (Node 22.23.4),
`/home/user/gbs-work/dist` (rebuilt), `/tmp/bprime-full.patch` (same content as `B-PRIME.patch`).
Evidence stream: [`reverify/evidence/2026-12-17-gill-repair-css-layer-blocker.jsonl`](../../reverify/evidence/2026-12-17-gill-repair-css-layer-blocker.jsonl).
