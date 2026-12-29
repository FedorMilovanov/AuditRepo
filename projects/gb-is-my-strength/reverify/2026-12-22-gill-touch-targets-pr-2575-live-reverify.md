# REVERIFY — `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM`: live exact-head re-verification of Product PR #2575 vs. donor B′

Date: 2026-12-22 (UTC). Scope: **local read-only analysis of the actual GitHub state plus
exact-head browser verification on a rebuilt `dist`**. No Product mutation, no PR comment, no
master/ledger update. Audience: MAX GB (integration owner) and the audit line.

## 1. State of record (API-verified 2026-12-22)

| object | identity | status |
|---|---|---|
| Product `main` | `c0200e456a509fc445cf3243c86ef641698e2123` | docs-only tip over `e86fac109` |
| PR **#2575** `fix(gill): restore accessible reader settings touch targets` | branch `lane/gill-settings-touch-targets-20261216`, head **`f373e901367140b4d95d82fa122b11940d660190`**, base `main` | **Draft, `BEHIND`**, 3 files, +36/−8, created 2026-12-16T21:04:35Z, last push 2026-12-17T19:52:35Z |
| donor package (AuditRepo) | `repairs/2026-12-17/gill-reader-settings-touch-targets/B-PRIME.patch` (+ `B-PRIME-ADDENDUM-series-toc-handle.patch`) | prepared, **not** the content of #2575 (see §3) |
| local checkouts | `/home/user/gbs-work` @ `c0200e456` (clean); worktree `/home/user/gbs-2575` @ `f373e9013` | both used read-only; Product tree restored clean after every run |

`d892738bc5a727612502dfc8fc5a1684da46c1bc` (the base/rollback named in #2575's body) **is** an
ancestor of `main`; `main` is 4 commits ahead of it:
`c0200e456`, `e86fac109`, `b17c05666`, `26e7ccc32`.

## 2. Headline result — the defect is fixed on #2575's exact head

Rebuilt `dist` twice from `c0200e456` with `npm run strangler:build:production-like`
(exit 0 both times): once pristine, once with `gh pr diff 2575` applied
(`git apply --check` clean on `c0200e456`). Chromium 153.0.8010.0
(`@sparticuz/chromium@153.0.0`, al2023 libs, `LD_LIBRARY_PATH`), touch context
(`deviceScaleFactor:2`, `hasTouch:true`), served over a local static HTTP server,
real gear click (`[data-gill-settings-open]` → `openGillSheet` → `OverlayRuntime`).

Gill settings sheet, **parts 1–4 × 320/390/430 px** (`measure2.mjs`):

| target | pristine `main` | #2575 head |
|---|---|---|
| `.toc-sheet__handle` | **48 × 3.77** | **48 × 28** |
| `.font-step--sm` (A−) | **16.41 × 13** | **44 × 44** |
| `.font-step--lg` (A+) | **26.5 × 21** | **44 × 44** |
| `.font-track` | 40 high | 48 high |
| `#gillFontScaleValue` after A+ / A− | 105% / 100% | 105% / 100% |
| focus on A− | `solid 2px rgb(122,46,46)` | `solid 2px rgb(122,46,46)` |
| horizontal overflow | none | none |
| page errors | 0 | 0 |

Additional part-1 × 320/390/430 interaction sweep (`measure.mjs`, light+dark, 6 contexts):

- sheet opens through the **real gear click** (`opened="clicked-gear"`), not a forced class;
- **Escape closes** (`esc=true`), **handle tap closes** (`handleTap=true`),
  **backdrop/outside tap closes** (`outside=true`); reopen confirmed before each of the three;
- `window.OverlayRuntime` is present (`hasRuntime: true`). The `topLayer(): null` reading
  in the evidence JSON was taken **after** the final backdrop close (probe measurement
  order) and says nothing about the open state — the Escape-close observed with the runtime
  present can only originate from the runtime path (see §5, F6, corrected 2026-12-22);
- `::before` pill rendered: `content:""`, `40px × 4px`, `rgb(125,90,47)` light /
  `rgb(238,208,147)` dark; **0 page errors** in every context.

**Conclusion:** the acceptance criteria (≥24×24, ideally 44×44, on 3 widths × ≥2 parts, both
themes, A−/A+ step, focus visible, Escape/outside/handle close) are met on #2575's exact head.
Raw evidence: `reverify/evidence/2026-12-22-gill-2575-measure.json` and
`…-pristine-measure.json`.

## 3. Governance on #2575's exact head — PASS

| gate | result |
|---|---|
| `node scripts/css-layer-validator.js css/floating-cluster.css --single` | **PASS** — `!important` **523/524**, layered **10.3%** (floor 10.1%) |
| `node scripts/css-layer-baselines-contract-test.js` | **PASS** (15 groups) |
| `node scripts/cache-bust.js` (read-only) | **synchronized** — `css/floating-cluster.css` → `?v=98d372c6` |
| `git apply --check` of `gh pr diff 2575` on `c0200e456` | **clean** |
| hosted CI on head `f373e9013` | 22 checks: **15 success, 2 skipped, 5 cancelled, 0 failed** (`Candidate Merge Gate`, `Build and audit production-like candidate`, `production-like-contract` all success) |

The method is the B′ ratchet discipline: the two existing handle rules are **scoped away**
(`:not(.gill-settings-overlay)`) and one **layered, declaration-only** override plus
`--gill-sheet-handle-*` custom-property indirection are introduced — zero net `!important`,
layered coverage strictly improves. The `!important` at `css/floating-cluster.css:3643-3651`
(`@media (max-width:960px)` handle pill) now *reads* the same custom properties, so the
layered settings rule wins inside the settings sheet without ever fighting it.

## 4. What #2575 does NOT cover (gap analysis vs. the defect record)

| item | on `main` (pristine) | on #2575 head |
|---|---|---|
| part-TOC handle `#partTocOverlay .toc-sheet__handle` | 48 × 28 (component rule, `GillPartTocOverlay.astro:250-264`, `height:28px !important` inside `@media(max-width:84.999em)`) | unchanged — **already ≥24**, not part of the defect |
| **series-TOC handle** `#seriesTocOverlay .toc-sheet__handle` | **48 × 5**, `::before` `content:none` (unlayered base `:1543` + `@media ≤960px` pill `:3640`) | **unchanged — still 48 × 5** |
| `#gillSettingsOverlay` on `main` (pristine) | 48 × 3.77, A− 16.41×13, A+ 26.5×21 | fixed (§2) |

`grep -rn "font-track\|font-step" src/` shows both selectors exist **only** in
`GillReaderSettingsSheet.astro` — the font-step/track changes are settings-sheet-only by
construction; nothing else regresses.

The series-TOC handle is the **third distinct implementation** of the same
`.toc-sheet__handle` contract (settings sheet, part TOC, series TOC), each with its own
close-to-24px-but-not-quite geometry. It is the same defect class the acceptance criteria
name ("≥24×24 … ≥2 частям Gill"), and it is **not fixed by #2575**. The donor addendum
`B-PRIME-ADDENDUM-series-toc-handle.patch` (+23 lines, `<style is:global>` in
`GillSeriesOverlay.astro`) addresses exactly this surface; it is prepared, not applied,
and not part of #2575.

## 5. Findings

**F1 — #2575 is independently effective and governance-clean; safe to carry.**
Evidence §2/§3. Its `BEHIND` state is 4 docs/infra commits behind `main`; the patch applies
clean to `c0200e456`.

**F2 — the PR body's donor citation is stale.** The body claims donor CSS blob
`f507f4998f9ac766edcc880d4d02c2eccccc93b3` and "exact numstat 15/2, 1/1, 1/1". The actual head
tree has `css/floating-cluster.css` blob **`a8cf1a8ce5b1af2eed1cc9a6f4986d570159b95b`**
(from the diff index) and its own CSS content differs from the donor patch (custom-property
indirection + `flex:0 0 28px`, vs the donor's direct layered rule with `width:48px`).
Both are valid instantiations of the same technique, but **the cited blob/numstat do not
describe the current head** — re-derive them before any "matches donor" claim.

**F3 — series-TOC handle remains 48×5 on the fixed head** (§4). Same defect class, third
implementation. Either extend #2575 with the addendum (then re-run the four gates) or carry
the addendum as its own stacked PR.

**F4 — pre-existing red gates on `main` re-confirmed live, and both patches re-verified:**

| gate | `main` `c0200e456` | with patch |
|---|---|---|
| `npm run gill:chrome:guard` | **exit 1, 6 ❌** (gear `M19.4 15a1.65` etc. — canon superseded by `ba9552dd5`) | `G1-gill-chrome-guard.patch` → **exit 0** |
| `node scripts/dist-smoke-audit.js --no-build` | **exit 1, 10 issues**, all `/dev/astro-test/` (page deleted by `6417db952`, profile orphaned) | `G2-dist-smoke-astro-test.patch` → **exit 0** |

Both patches `git apply --check` clean on `c0200e456`.

**F5 — GB PR #2583 ships a *competing* rewrite of `scripts/gill-canonical-chrome-guard.js`.**
On `main`'s sources, #2583's guard head (`d41bbab`) fails with **9 ❌ (4 of them
"REGRESSION — forbidden present")** — its new `must()`s encode #2583's own later state
(`data-search-src`, `data-palette-css`, `matchMedia('(max-width:363px)')`,
`targetCentre`, `translate:3.25px`, `overflow:visible;text-overflow:clip`,
`gbr-scripture-group`, marginalia track). **F1-patch and #2583-guard are mutually exclusive
assertions of the canon; exactly one may stand.** Also note #2583's guard *removes* the
"forbidden sliders icon" prohibition and re-defines the canon as "sliders is now canonical" —
a deliberate canon change, not a bug fix. This is a Product decision to be taken by the
integration owner, with the AuditRepo reverify doc as the reference.

**F6 — RETRACTED (corrected 2026-12-22): the settings sheet IS integrated with
`OverlayRuntime`.** The original claim ("no registration while open") was wrong on two
counts, both now disproved from source at `c0200e456`:

1. *Misreading:* there is no separate `register()` step to miss. The controller's
   `openOverlay()` (`js/floating-cluster-controller.js:1806-1824`) calls
   `runtime.open(owner, { element, opener, focusTarget, onRequestClose, closeOnEscape,
   trapFocus, lockScroll })`, and `openOverlayOwner()` (`js/site-utils.js:539`) builds the
   record on demand via `overlayRecord()` (`site-utils.js:361-387`), which auto-creates the
   record and copies `element`/`opener`/`focusTarget`/`onRequestClose` and the
   close/trap/lock flags from options. Registration is implicit in `open()` by API design.
2. *Measurement-order artifact:* the `topLayer(): null` reading in the evidence JSON was
   taken by the probe **after** the backdrop close, i.e. with the sheet already closed —
   it proves nothing about the open state.

Positive proof instead: with `hasRuntime: true` measured in the same run, the controller's
Escape fallbacks are hard-disabled (`if (getOverlayRuntime() || e.key !== 'Escape') return;`
at `:1956` and `:2060`), and the only `Escape` handlers in `site.js` close unrelated
widgets (`owHide`, one-shot `dismiss`, image viewer) — none touch `#gillSettingsOverlay`.
Therefore the observed Escape-close (6/6 contexts, §2) could only have come from
`site-utils.js`'s capture listener: `topOverlayRecord()` non-null → `requestOverlayClose`
→ the sheet's `onRequestClose` → `closeGillSheet`. The sheet was on the runtime top layer
while open; focus trap, scroll lock and `pagehide` recovery all cover it. No defect, no
recommendation — finding closed.

**F7 — the three Gill handle implementations have drifted.**

| surface | implementation | geometry |
|---|---|---|
| `#gillSettingsOverlay` | product CSS (unlayered base + `!important` pill) | 48 × 3.77 (pristine) → 48 × 28 (#2575) |
| `#partTocOverlay` | **component `<style>`** (`GillPartTocOverlay.astro:250`) | 48 × 28, `height:28px !important` |
| `#seriesTocOverlay` | product CSS (unlayered base + `!important` pill) | 48 × 5 (unchanged) |

Three sources of truth for one class; the settings sheet is the only one with a *layered*
fix. Recommend a single canonical handle rule in `@layer components` consumed by all three
(Product-side, owner decision).

**F8 — toolchain note (reproducibility).** Node ≥22.23.4 is required (`astro` contract);
the sandbox ships 22.22.3 → `node-linux-x64@22.23.4` from the npm registry. Playwright 1.62.1
expects `~/.cache/ms-playwright/chromium-{1234,chromium_headless_shell-1234}`; symlink the
`@sparticuz/chromium` binary there. Chromium needs `LD_LIBRARY_PATH=/tmp/al2023/lib`
(al2023 tarball decompressed with Node's brotli; no `brotli` CLI in the sandbox) and the
sparticuz args minus `--single-process`/`--no-zygote`. Without these, `gill:mobile-layout:audit`
fails with "Executable doesn't exist" and the first two Chromium launches may SIGSEGV.

## 6. Reproduction

```bash
git clone --filter=blob:none https://github.com/FedorMilovanov/gb-is-my-strength.git /home/user/gbs-work
cd /home/user/gbs-work && git checkout c0200e456
gh pr diff 2575 -R FedorMilovanov/gb-is-my-strength > /tmp/pr2575.diff
git apply --check /tmp/pr2575.diff && git apply /tmp/pr2575.diff
node scripts/css-layer-validator.js css/floating-cluster.css --single   # 523/524, 10.3%
node scripts/css-layer-baselines-contract-test.js                       # PASS
node scripts/cache-bust.js                                              # synchronized (98d372c6)
PATH=/path/to/node22/bin:$PATH npm run strangler:build:production-like   # exit 0
LD_LIBRARY_PATH=/tmp/al2023/lib node measure2.mjs dist out.json          # 44×44 / 48×28 / 105→100
```

Scripts used (workspace, read-only): `/home/user/.tools/verify/measure.mjs` (6 contexts ×
interaction), `/home/user/.tools/verify/measure2.mjs` (4 parts × 3 widths), part-TOC/series-TOC
probe in the same directory. Evidence JSONs copied to
`reverify/evidence/2026-12-22-gill-2575-*.json`.

## 7. Disposition

- **#2575: recommended carry-forward** — exact-head browser proof + governance PASS on
  current `main`. Stale donor citation (F2) should be corrected in the PR body or the PR text
  should simply drop the blob claim.
- **Series-TOC handle (F3): open** — same defect class; addendum prepared in
  `repairs/2026-12-17/gill-reader-settings-touch-targets/B-PRIME-ADDENDUM-series-toc-handle.patch`.
- **Guard canon (F5): owner decision** — F1-patch vs #2583-guard; both prepared, neither applied.
- **Handle single-sourcing (F7): Product-side recommendation.** F6 retracted
  (corrected §5) — no action; the settings sheet is covered by `OverlayRuntime`.
- **Defect `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` stays OPEN** until integration
  into `main` and re-verification on the resulting head (owner directive 2026-12-16).
