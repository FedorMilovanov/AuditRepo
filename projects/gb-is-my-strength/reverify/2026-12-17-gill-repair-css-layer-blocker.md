# Gill touch-target repair — hard CSS-governance blocker on current Product `main`

**Date:** 2026-12-17 (sandbox clock)
**Product anchor:** `b17c05666f3c4479781d4f6b7f8e63eab228b5f7` (`main`, 2026-12-17 12:16:41 +0300,
`fix(css): enforce governed priority ceilings for every layer root (#2574)`)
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
