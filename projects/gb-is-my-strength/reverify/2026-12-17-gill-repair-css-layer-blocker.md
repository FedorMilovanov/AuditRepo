# Gill touch-target repair — hard CSS-governance blocker on current Product `main`

**Date:** 2026-12-17 (sandbox clock)
**Product anchor:** `b17c05666f3c4479781d4f6b7f8e63eab228b5f7` (`main`, 2026-12-17 12:16:41 +0300,
`fix(css): enforce governed priority ceilings for every layer root (#2574)`).
`main` has since advanced to `e86fac109` (2026-12-17 15:24:26 +0300, #2577); **no commit in
`b17c05666..e86fac109` touches `css/floating-cluster.css`**, so every measurement below is
unchanged (re-checked: 523/524, 10.1%).
**Subject:** the recorded Gill repair diff
[`2026-12-16-mobile-touch-target-and-speed-rail-audit.md`](2026-12-16-mobile-touch-target-and-speed-rail-audit.md)
(head `63d531bd2358c870877c498593b2cb0bd0dd1d30`, base `7d98a58c…`) **cannot be integrated on
current `main` as written** — it fails a CI-enforced CSS governance contract that did not exist
when the repair was authored.

---

## 1. The blocker, measured

`css/floating-cluster.css` is a governed root of `SYS-CSS-CASCADE-GOVERNANCE`
(`data/css-cascade-baselines.json`). On current `main`:

```
$ node scripts/css-layer-validator.js css/floating-cluster.css --single
ℹ️  !important count: 523
ℹ️  !important ceiling 524: OK (using 523)          ← 1 headroom
ℹ️  Layered: 23640 chars (10.1%)
ℹ️  Unlayered: 210926 chars (89.9%)
ℹ️  Layered ratchet floor 10.1%: OK (measured 10.1%)
✅ VALIDATION PASSED
```

The baseline note in the JSON still says `515/524 … (9 headroom left)` (2026-11-19); intervening
commits consumed 8 of the 9, so **only 1 `!important` of headroom remains**.

Applying the recorded repair diff to that file and re-running the same command:

```
❌ !important count 528 exceeds ceiling 524
❌ Layered coverage 10.0% is under the ratchet floor 10.1%
❌ VALIDATION FAILED — 1 error(s)   → exit 1
```

Two independent failures:

1. **`!important` ceiling.** The repair adds **5** occurrences of the literal `!important`:
   3 real declarations in the new handle rule
   (`height:28px !important`, `margin:0 auto !important`, `background:transparent !important`)
   **plus 2 inside the explanatory Russian comment** — `scripts/css-layer-validator.js:413`
   counts `css.match(/!important/g)` over the raw file text, **comments included**. So
   `523 + 5 = 528 > 524`.
2. **Layered-coverage floor.** The new rules are unlayered (all the neighbouring rules — base
   handle at `:1543`, the `@media (max-width:960px)` handle at `:3612`, `.font-track`/`.font-step`
   — are outside the file's only two `@layer components` blocks, which span lines 34–749 and
   781–791). Adding ~475 unlayered rule chars dilutes layering from 10.1% to 10.0%, below the
   10.1% ratchet floor.

## 2. It is CI-enforced, not advisory

`.github/workflows/source-authority-contract.yml` triggers on PRs touching `**/*.css` (among
others), runs `npm ci`, and has an explicit step:

```yaml
      - name: CSS layer baselines contract
        run: node scripts/css-layer-baselines-contract-test.js
```

That test's group 6 runs the validator against the **real** governed roots and asserts exit 0:

```js
for (const [file, floor] of [['css/site.css',18.0],['css/home.css',35.3],['css/floating-cluster.css',10.1]]) {
  result = run(ROOT, [file, '--single']);
  assert.equal(result.status, 0, `${file} must pass its floor ${floor}: ...`);
}
```

Reproduced in isolation (temporary directory carrying `scripts/`, `css/`, `data/`):

| state | `node scripts/css-layer-baselines-contract-test.js` |
|---|---|
| pristine `main` files | **exit 0** — `PASS css layer baselines contract test (15 groups, …)` |
| with the recorded repair applied to `css/floating-cluster.css` | **exit 1** — `AssertionError: css/floating-cluster.css must pass its floor 10.1` at `css-layer-baselines-contract-test.js:75` |

(The package script `css:layer:validate` only checks `css/site.css`; the contract test above is
the enforcement point for `floating-cluster.css`.)

## 3. Why the obvious fixes do not trivially work

- **Putting the new rules inside `@layer components`** fixes the 10.1% floor (layered chars rise
  to ~10.2%) but **not** the ceiling, and it breaks the cascade: the existing
  `@media (max-width:960px)` handle rule (`css/floating-cluster.css:3612`) is **unlayered** and
  uses `!important` on `height`/`background`/`margin`, so a layered `!important` override loses to
  it (unlayered important beats layered important). The override must stay unlayered.
- **Dropping `!important`** from the override is only possible if the existing `:3612` rule is
  first scoped away from the settings sheet (the file already uses exactly that pattern at
  `:1540` — `.toc-overlay:not(.gill-settings-overlay) .toc-sheet__handle{display:none}`).
  That is a shared-CSS behaviour change and needs its own verification.
- **Raising the ceiling** is blocked by design: `scripts/css-layer-validator.js:32` holds
  `PROJECT_LAYER_ROOTS = new Map([['css/floating-cluster.css', 524], …])` as an "immutable
  genesis cap", and `:80` rejects any JSON `importantCeiling` above it. `b17c05666` introduced
  exactly this backstop one day before this re-check, so raising it so soon is a policy decision
  for the owner, not a LANE edit.

## 4. Options for MAX GB / owner (no Product mutation performed)

**A. Governance raise (smallest diff).** Raise the `css/floating-cluster.css` genesis ceiling
`524 → 529` in `scripts/css-layer-validator.js:32` **and** `data/css-cascade-baselines.json`, with
a dated note (the schema explicitly supports raising; only the genesis constant blocks it), and
reword the repair comment so it does not itself contain the literal `!important` (saves 2, so a
raise of 3 would suffice). *Decision needed: is a +5 ceiling increase acceptable one day after
`b17c05666` established the ceilings?*

**B. Net-zero repair (no governance change).** Keep the ceiling untouched and make the repair
`!important`-neutral: scope the existing `:3612` rule to
`:not(.gill-settings-overlay)` (mirroring `:1540`) so the settings sheet is no longer hit by that
unlayered `!important` rule, then add the settings-sheet handle override **without**
`!important` (specificity `[data-gill-v16] .gill-settings-overlay .toc-sheet__handle` =
(0,3,0) beats the base `[data-gill-v16] .toc-sheet__handle` = (0,2,0)). Add the rules inside
`@layer components` only if the floor still needs the chars — note a layered *non-important*
override would lose to the unlayered base rule, so the layering route and the no-`!important`
route are mutually exclusive unless the base rule is also re-layered.
*This is a shared-CSS change and must be re-verified against the part-TOC sheet, both themes and
320/390/430 before adoption.*

**C. Re-baseline the floor.** If option B leaves the rules unlayered, the floor moves
10.1% → 10.0%; lowering a floor is "a deliberate reviewed edit of this file with a dated note"
per the JSON description. Weaker than A/B: it hides dilution rather than paying for it.

**Required either way:** the recorded `63d531b` head and the handoff in the touch-target audit
are **superseded for integration purposes** until one of A/B/C is chosen and re-verified on the
then-current `main`. The defect itself (`GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM`)
is unchanged and still OPEN; only the *repair's integrability* is blocked.

## 5. Reproduction

```bash
# Product clone at main b17c05666
node scripts/css-layer-validator.js css/floating-cluster.css --single      # 523/524 OK, 10.1% OK
# apply the three CSS edits from the touch-target audit "Repair diff" to css/floating-cluster.css
node scripts/css-layer-validator.js css/floating-cluster.css --single      # 528 > 524; 10.0% < 10.1%
node scripts/css-layer-baselines-contract-test.js                          # exit 1 at step 6
grep -n "CSS layer baselines contract" -A2 .github/workflows/source-authority-contract.yml
```

Evidence stream: `reverify/evidence/2026-12-17-gill-repair-css-layer-blocker.jsonl`.

---

## 6. Measured remedy candidate B′ — governance-clean, no ceiling/floor edit

Option B above is realizable without touching the ceiling **or** the floor. The trick is to also
scope the *base* handle rule away from the settings sheet (the file already uses exactly that
pattern at `:1540`), so nothing unlayered competes with the new settings-sheet rule; the new rule
then lives inside a re-opened `@layer components` block with **no `!important`** at all.

```diff
--- a/css/floating-cluster.css
+++ b/css/floating-cluster.css
@@ base handle rule (line 1543)
-[data-gill-v16] .toc-sheet__handle{width:40px;height:4px;border-radius:99px;background:var(--gb-border-strong);margin:8px auto 4px;opacity:.5}
+[data-gill-v16] .toc-overlay:not(.gill-settings-overlay) .toc-sheet__handle{width:40px;height:4px;border-radius:99px;background:var(--gb-border-strong);margin:8px auto 4px;opacity:.5}
+/* Settings sheet handle: layered and declaration-only; base and mobile pill rules
+   are scoped to :not(.gill-settings-overlay) so nothing unlayered competes. */
+@layer components {
+  [data-gill-v16] .gill-settings-overlay .toc-sheet__handle{display:block;flex:0 0 28px;width:48px;height:28px;margin:0 auto;background:transparent;opacity:1}
+  [data-gill-v16] .gill-settings-overlay .toc-sheet__handle::before{content:'';display:block;width:40px;height:4px;margin:auto;border-radius:4px;background:var(--gill-mobile-bar-gold, #a78252)}
+}
@@ @media screen and (max-width: 960px) handle rule (line 3612)
-  [data-gill-v16] .toc-sheet__handle {
+  [data-gill-v16] .toc-overlay:not(.gill-settings-overlay) .toc-sheet__handle {
     appearance: none !important;
     ...
@@ both the base block and the .gill-settings-overlay block (unchanged from the recorded repair)
-    gap: 8px; height: 40px; padding: 0 14px;
+    gap: 8px; height: 48px; padding: 0 14px;
@@ .font-step in both blocks (unchanged)
+    min-width: 44px; min-height: 44px;
+    display: inline-flex; align-items: center; justify-content: center;
```

Measured on Product `main` (temporary tree carrying `scripts/`, `css/`, `data/`):

| `css/floating-cluster.css` state | `!important` | layered | validator | `css-layer-baselines-contract-test.js` |
|---|---:|---:|---|---|
| pristine `main` | 523 / 524 | 10.1% | ✅ PASS | ✅ exit 0 |
| **recorded repair** (`63d531b`) | **528 / 524** | **10.0%** | ❌ FAIL | ❌ exit 1 |
| **B′ (this section)** | **523 / 524** | **10.2%** | ✅ PASS | ✅ exit 0 |

B′ is therefore **net-zero on the ceiling** (523 → 523) and **improves** the layered ratio
(10.1% → 10.2%), so neither governance number moves. Two details make it work:

- the base rule and the mobile pill rule are both scoped with `:not(.gill-settings-overlay)`,
  so for the settings sheet the only matching handle rules are the new layered ones — no
  unlayered competitor, hence no `!important` needed;
- the comment must not contain the literal `!important` (the validator counts it — see §1).
  The recorded repair's comment contains it twice, which is why it measures 528 and not 526.

Cascade check for the settings-sheet handle (static, by selector):

| rule | specificity | layer | applies to settings sheet? |
|---|---|---|---|
| base `:1543` scoped to `:not(.gill-settings-overlay)` | (0,4,0) | unlayered | **no** (`:not` excludes it) |
| `@media ≤960px` pill `:3612` scoped likewise | (0,4,0) | unlayered | **no** |
| new settings rule | (0,3,0) | `components` | **yes** — only match below 85em |
| `:5005` `display:none` in `@media (min-width:85em)` | (0,3,0) | unlayered | yes, but desktop only → handle hidden ≥1360px, as today |

### 6.1 Browser geometry re-check (done)

The packaged `@sparticuz/chromium` needs system NSS libraries; they ship **inside the package**
(`bin/al2023.tar.br`), so extracting that tarball and pointing `LD_LIBRARY_PATH` at `al2023/lib`
was enough — no system packages, no network beyond npm. Measurements run the **real**
`css/floating-cluster.css` against the real component markup (`GillReaderSettingsSheet.astro`
structure: `.toc-overlay.gill-settings-overlay.is-open` → `.toc-sheet.gill-settings-sheet` →
`button.toc-sheet__handle`, `.font-track`, `.font-step--sm/--lg`), 3 viewports × 2 themes × 3
CSS states = 18 runs, plus a 961–1360 px delta sweep.

| CSS state | `.font-step--sm/--lg` | handle | `::before` | track h | part-TOC handle | A+/A− tap | page errors |
|---|---|---|---|---|---|---|---|
| pristine `main` | **20.98×13 / 33.89×21** ❌ | 48×5 → **48×3.78** (clean harness, see below) | none | 42 → 40 | 48×5 | 110 / 105 ✅ | 0 |
| recorded `63d531b` | 44×44 / 44×44 ✅ | 48×28 | 40×4 block | 50 → 48 | 48×5 | 110 / 105 ✅ | 0 |
| **B′** | **44×44 / 44×44** ✅ | **48×28** | **40×4 block** | 50 → 48 | **48×5** | 110 / 105 ✅ | 0 |

Identical for every width 320/390/430 and both themes; part-TOC handle and the tap-driven
`A−/A+` behaviour are unchanged from the recorded repair. B′ therefore reproduces the verified
geometry by the new cascade route, and the pristine defect is reproduced in the same harness
(20.98×13 and 33.89×21 are the recorded sub-minimum values).

Delta sweep 961–1360 px (settings handle):

| width | pristine | recorded repair | B′ |
|---:|---|---|---|
| 961 / 1100 / 1359 | 40×6 | 40×28 | **48×28** |
| 1360 (`≥85em`) | hidden (`display:none`) | hidden | hidden |

The only behavioural difference between B′ and the recorded repair is the handle **width in
961–1359 px: 48 px vs 40 px** — the recorded repair inherited the 40 px base width there because
its `width` was never overridden outside the `≤960px` pill; B′ declares 48 px so the value is
constant below 1360 px. At ≤960 px both are 48 px (the pill); ≥1360 px both are hidden by
`:5005`. Height, `::before`, opacity, part-TOC handle and taps match at every width. This is a
cosmetic difference on the pill element, not a target-size regression (both ≥24 px tall).

Raw runs: `/tmp/verify/measure.jsonl` (18) and `/tmp/verify/measure_mid.jsonl` (delta sweep) in
the sandbox; harness `/tmp/verify/measure_one.mjs`.

A second 18-run pass (`/tmp/verify/measure_real.jsonl`) repeats the matrix with the **full real
markup** of `GillReaderSettingsSheet.astro` (head, all seven setting groups, `#gillFontScaleValue`,
footer, `data-reader-settings-polish="1"`) plus the component's inline `<style is:global>` blocks.
Fix values are unchanged; the pristine handle now measures **48×3.78** (48×3.69 at 320 px) — the
recorded live defect value (48×3.77), which the minimal synthetic body had rounded to 48×5 because
the full flex column is what shrinks the 5 px pill. B′'s `flex:0 0 28px` is exactly what stops
that shrink.

### 6.2 Ready-to-apply patch

`repairs/2026-12-17/gill-reader-settings-touch-targets/` carries the adoption package:
`B-PRIME.patch` (applies cleanly to `e86fac109` — `git apply --check` verified), `PLAN.md`,
`PATCH_SUMMARY.md`, `VERIFICATION.md`. The patch is 3 files (+16/−6): `css/floating-cluster.css`,
`src/lib/asset-version.js` (`c6b46f62 → ef65a8d2`), `sw.js` (same revision) — the revision was
regenerated by the repository's own `node scripts/cache-bust.js --write`, not hand-edited.
All three governance gates were re-run **in the real Product tree** with the patch applied:
`--single` PASS, contract test PASS (15 groups), read-only `cache-bust` synchronized.

### 6.3 Live-build verification (real dist, real page, real JS)

A full production-like build was produced and the real page driven with Playwright
(`/tmp/verify/site.mjs`; `/tmp/verify/site-results.json` = B′, `/tmp/verify/site-pristine.json` =
pristine control), 3 widths × 2 themes:

| | pristine | **B′** |
|---|---|---|
| `.toc-sheet__handle` | **48×3.77** ❌ | **48×28** ✅ |
| `::before` pill | none | 40×4 |
| `.font-step--sm/--lg` | **20.98×13 / 33.89×21** ❌ | **44×44 / 44×44** ✅ |
| `#gillFontScaleValue` | 100% → A+ 105% → A− 100% | same ✅ |
| Escape / outside tap | closes / closes | same ✅ |
| focus return | `#mobSettingsBtn` | same ✅ |
| keyboard focus-visible | outline `solid 2px` | same ✅ |
| page errors | 0 | 0 |

Identical at 320/390/430, light/dark. The pristine build reproduces the recorded live defect value
exactly (48×3.77), confirming both the defect and the fix on the compiled site. Product gates run
against the B′ build, all exit 0: `gill:mobile-layout:audit`, `gill:mobile-play:smoke`,
`overlay:browser:test` (9/9), `dist-smoke-audit --production-like`, `audit:premium-controls:dist`
(225/225), `dist:css-parity` (115/115), `sw:dist:audit`, `page-ownership:dist:production-like`.
Build: Node 22.23.4 from the `node-linux-x64` npm package (`engines` requirement), Playwright
browser = the package-shipped sparticuz chromium with its `al2023` NSS libs.
