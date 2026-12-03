# SAFFRON gallery repair-boundary addendum

## Purpose and claim state

This addendum extends `SAFFRON-MC-GALLERY-FILTER-CLS-001` with controlled, local repair-mechanism evidence. It does **not** change the original defect claim, Product CI ownership, or the requirement for a Product owner decision. No Product source was changed. All variants are temporary copies of the exact Product Pages artifact outside the Product Git tree.

- Product repository: `FedorMilovanov/Milovi_Cake`
- Exact Product head and remote `main` at packaging: `025b9b241c0d51156157f54f7f65320918dc7179`
- Product artifact `gallery/index.html` SHA-256: `a532cece9651fbdcbeb4c1239c437c3fde442ddba2b3b1fc780b6db1c8732af0`
- Product `js/gallery/main.js` SHA-256: `91359361b78fcfc07838b68ba881ed67426b5466a214e370f1904f9d6d94f9cd`
- Product `css/gallery/gallery-2026.css` SHA-256: `f907f331ba25cdbc1615fad4e1ce2cf3fd818bd228625948066438c4654fb93b`
- Machine-readable summary: `artifacts/gallery-responsive-reserve-v2-summary.json`
- Detailed files: `evidence/gallery-cls-ab/responsive-reserve-v2/`

## What changed during verification

The earlier candidate `filters-run{1,2,3}` (single `#gxFilters { min-height:160px }`) is retained as **proof that reserving geometry removes the measured shift at 390px**, not as a release-ready patch. A subsequent width sweep found two reasons it must not be shipped as-is:

1. Exact filter geometry changes at **303px, 411px and 545px**, not at the initial 401px/501px guesses.
2. Below 303px the real filter row is **202px**, so a universal 160px default is also incomplete.

The initial reserve at mismatch widths could produce a second small movement (for example 160→202px at 280–302px, or 76→118px at 501–544px). Direct rAF traces record those transitions; the earlier post-load-only matrix did not capture them. This addendum corrects that limitation instead of treating the first zero-CLS result as universally sufficient.

## Exact measured filter geometry

The 280–900px width sweep used the static-filter SSR arm as the geometry source because its server-rendered chips are present before hydration; the corrected reserve arm was then compared at every integer width. Spot checks extended to 1024px and 1440px. Evidence: `width-sweep-v2.json`, `rejected-v1-width-sweep.json`, `mismatch-v2.log`, `rejected-v1-transitions.log`.

| Width | Actual post-hydration filter height | Rows at sampled width |
|---|---:|---:|
| 280–302px | 202px | 6 at 280px |
| 303–410px | 160px | 5 at 390px |
| 411–544px | 118px | 4 |
| 545–900px | 76px | 3 |
| 1024px / 1440px | 76px | 3 |

These are observations of this exact artifact, browser and font stack. They are not universal responsive constants.

## Controlled arms

### Rejected v1 — incomplete breakpoint guesses

`#gxFilters {min-height:160px}` with guessed breakpoints at 401px and 501px. At Product's 412px CI profile it produced CLS 0 in three runs and was useful as a first proof of mechanism. The 280–900px sweep then proved the breakpoints and <303px default incomplete. **Rejected as a patch candidate.**

### Corrected v2 — exact sampled reserve

Experimental rule set only:

```css
#gxFilters { min-height: 202px; }
@media (min-width: 303px) and (max-width: 410px) { #gxFilters { min-height: 160px; } }
@media (min-width: 411px) and (max-width: 544px) { #gxFilters { min-height: 118px; } }
@media (min-width: 545px) { #gxFilters { min-height: 76px; } }
```

Index SHA-256: `3fcd1f3da70e0950926eac9a3e7c08e47bcc9b99f03054281915f7b26caee94d`.

Results:

- At 280, 295, 302, 303, 400, 401, 405, 410, 411, 500, 501, 520, 544 and 545px, the rAF trace showed the filter row and grid already at their final geometry; the direct layout-shift observer recorded 0. See `mismatch-v2.log`. The direct observer is supporting mechanism evidence only, not an independent field-CLS witness.
- The full 280–900px sweep found no width where v2's reserve differed from the actual filter height. See `width-sweep-v2.json`.
- Cold-delayed fonts (1.4s route delay, then continue) at 280, 320, 340, 360, 375, 390, 400, 401, 412, 430, 480, 500, 501, 600, 767, 768, 1024 and 1440px: final heights matched the reserve and the direct layout-shift observer sum was 0 (mechanism evidence, not an independent field-CLS witness). See `corrected-v2-font-cold.json` (v2), `rejected-v1-font-cold.json` (v1), `baseline-font-warm.json` (baseline) and `ssr-font-cold.json` (SSR).
- Product CI-profile runs at 412×915 DPR1.75: CLS **0 in 3/3**, LCP 1505–1506ms. See `ci-profile-lhr-run{1,2,3}.json` and summaries. Baseline on the same harness was CLS 0.0688179135 in 3/3.
- Font-size override at 390px (standard 16/20/24/32px): filter height stayed 160px and the direct layout-shift observer sum was 0. This is a limited robustness probe, not proof for every accessibility setting.

### SSR arm — viable geometry, rejected in this form

The existing nine buttons (4,336 bytes of generated `innerHTML`) were inserted into the static `#gxFilters`. This also yielded CLS 0 in 3/3 CI-profile runs and exact natural geometry at all widths. It is not preferred in this form because:

- It duplicates filter definitions/markup already owned by `main.js`.
- Without JS, or when `main.js` fails, the nine visible controls are inert.
- Speed Index was worse than the reserve arm in all three runs, with TBT 274–332ms versus baseline 9–157ms; this is local variability, but it prevents a performance-win claim.
- The experiment did not implement a shared source-of-truth or progressive enhancement.

### Naive `min-height:0` arm — already rejected

Removing the existing `100svh` hydration reserve produced CLS **0.5110159193** in 3/3 runs. It must not be used as a fix. See `evidence/perf/gallery-ab-minheight0-variant-run1.summary.json` and the original A/B artifact.

## Failure and accessibility boundaries

`failure-matrix.json` at 390px records:

| Arm | Normal JS | JS disabled | `main.js` blocked | Fonts blocked |
|---|---|---|---|---|
| Product baseline | 9 filters, 160px, 44 cards | 0 filters, 0px; static LCP card remains | 0 filters, 0px; static LCP card remains | 9 filters, 160px, 44 cards |
| Reserve v2 | 9 filters, 160px, 44 cards | **Blank 160px reserved band**; static LCP card remains | **Blank 160px reserved band**; static LCP card remains | 9 filters, 160px, 44 cards |
| SSR filters | 9 filters, 160px, 44 cards | **Nine visible but inert controls** | **Nine visible but inert controls** | 9 filters, 160px, 44 cards |

This is why the addendum does not declare v2 production-ready. A robust Product patch should avoid an empty reserved band on JS failure and should not present inert controls. Static markup needs real progressive enhancement or a shared generated source plus a fallback decision.

## Performance calibration and uncertainty

At Product's 412×915 DPR1.75 CI profile:

| Arm | CLS | LCP | FCP | Speed Index | TBT | Performance score |
|---|---:|---:|---:|---:|---:|---:|
| Same-harness baseline run 1/2/3 | 0.068818 each | 1642 / 1502 / 1580ms | 1171 / 1052 / 1193ms | 1308 / 1052 / 1193ms | 157 / 9 / 118ms | 0.97 / 0.99 / 0.98 |
| Reserve v2 run 1/2/3 | 0 each | 1506 / 1506 / 1505ms | 1209 / 1262 / 1187ms | 1489 / 1408 / 1228ms | 474 / 136 / 240ms | 0.88 / 0.99 / 0.95 |

Only the CLS/geometry conclusion is stable across these runs. TBT, Speed Index and performance score vary enough that this package does **not** claim a net performance improvement, and does not replace Product #100 or any Product CI verdict. The baseline's original 0.0688 CLS remains below Product's hard 0.1 gate.

## Recommendation to the verifier/Product

- Keep the original finding as a real, local, sub-threshold geometry defect.
- Do not apply the initial 160px-only rule as a hotfix.
- Prefer a single source of truth for filter definitions, or generate static filter markup with a deliberate no-JS/module-failure behavior; otherwise derive a stable reservation from the actual rendered row geometry rather than scattered hard-coded heights.
- Add a regression test at the exact transition widths (302/303, 410/411, 544/545) and at <303px, plus Lighthouse 3-run CLS checks at 390 and Product's CI profile, JS/module failure checks, and WebKit/Firefox coverage.
- No production/CrUX, real-user frequency, Safari/Firefox, or pixel-review claim is made. Product source and provider state remain untouched.
