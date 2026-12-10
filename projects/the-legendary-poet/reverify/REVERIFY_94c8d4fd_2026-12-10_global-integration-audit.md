# Targeted current-main integration reverify — 2026-12-10

**Source authority:** `FedorMilovanov/TheLegendaryPoet`  
**Exact Product main:** `94c8d4fdce61ad9954e7cff2fccc32d0faf94f5f`  
**Scope:** post-#659 picker release evidence, merge-certification input coverage, shared iPhone Safari immersive-player failures, and the historical #595 hover geometry defect.

This is a bounded reverify triggered by a materially changed Product main and new exact-head/browser evidence. It is not a restart of the broad audit marathon. No production mutation, branch-protection bypass, timeout increase, threshold reduction or required-job waiver was performed.

## 1. Picker overlap — remediation merged; production interaction proof still incomplete

Product #659 merged into the exact current main `94c8d4fd`. Its terminal PR evidence records 11/11 applicable workflows, full Manual Browser QA 5/5, exact PR/head/job inventory certification, Brand Deep Audit and Hall web-runtime evidence.

The post-deploy artifact was independently read back:
- artifact ID `16341617683`, ZIP SHA-256 `f6263f5087ca802bc3d98fa8ae40c86b8fe71c30e0446b974b0b2fa46abb446`;
- before/after site-source files both identify exact Product `94c8d4fd`;
- Lermontov and Yesenin original 1280×720 production screenshots were opened and hashed;
- 16/16 real exhibits and gallery open/close; 30/30 images decoded; zero runtime errors;
- both screenshots show exhibit/photo/caption and the beginning of prose; the picker is closed and no overlap is visible.

**Limit:** the production screenshots do not show the picker open/focused, nor its return-to-biography interaction. The specific open/focus interaction is covered by exact-main hosted-preview QA, not by this production smoke. Therefore `TLP-POEM-PICKER-OVERLAP-001` remains active until the production interaction witness is captured. Do not mark the row closed from a closed-picker screenshot.

Evidence: [Product #659 post-deploy readback](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/659#issuecomment-7574999999), [production artifact](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/48417991042/artifacts/16341617683).

## 2. New confirmed release-certification input-coverage defect

The exact current-main implementation of `classifyChangedFiles` was executed against the current `docs/merge-certification.json` and actual `package.json` npm command graph.

Canonical graph:
- production build/SEO/paint: 10 roots, 19 npm script nodes, 17 directly referenced script files;
- browser acceptance validators: 6 roots, 9 directly referenced script files;
- five explicit shared workflow/build inputs;
- 31 unique inputs after deduplication.

On current main, **28/31** inputs did not require their owning conditional evidence lanes. Confirmed omissions include:
- `scripts/gen-sitemap.mjs`, `scripts/prerender-og.mjs`, `scripts/gen-essay-search-index.ts`, `scripts/gen-feed.mjs`;
- `scripts/validate-image-integrity.mjs`, `scripts/validate-build-output.ts`, `scripts/validate-seo-output.mjs`, `scripts/validate-discovery-artifacts.mjs`;
- browser acceptance validators including `validate-app-shell`, `validate-interaction-runtime`, `validate-hover-stability`, `validate-site-route-audit` and premium reader certification;
- `.github/workflows/ci.yml`, `scripts/lib/image-metrics.mjs`, `scripts/validate-project-contracts.mjs`, and the music waveform generator/data.

This is a certification-scope defect: changing these production build or evidence-owner scripts could bypass the corresponding Browser QA and/or painted-contrast waiter even though the canonical workflows exist.

Product #685 is the bounded two-file repair candidate at exact head `dceeb0041f20b4cf277225c8b1d72a7bf3256a47`. The updated graph-derived validator reports zero uncovered inputs; a future unregistered prebuild script fails both lanes, a future browser-gate script fails Browser QA, and four docs-only negative controls remain outside conditional lanes. No workflow trigger, required-job inventory, timeout or threshold was weakened.

**Not yet closed:** the full native `npm run validate:merge-certification`, CLI fixture and hosted exact-head checks remain mandatory. The row stays active until Product #685 is merged and the resulting main is rechecked.

Evidence: [Product #685](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/685).

## 3. Shared iPhone Safari immersive-player failures — inherited contour, not four separate product bugs

Four unrelated Product PR heads (#668, #669, #672 and #676) failed the same shared `reader-journeys` iPhone Safari contour. The observed manifestations were:
- the immersive dialog detached before the test's externally issued cancellation;
- the dialog remained after Escape in the deliberately stalled native-exit test;
- mini-player return/focus restoration timed out during the same immersive exit journey.

These failures are on older PR heads and do not establish four independent defects. Product #650 is the existing single Reader owner for this shared contour. Its current candidate contains two relevant protocol corrections: immediate topmost-guarded focus acquisition when the overlay lease is acquired, and an interruption test that injects cancellation/visibility change inside the page task after recording the connected dialog, overlay label, inert/aria-hidden root and fixed body. The 5-second product deadline and all terminal assertions remain unchanged.

At this reverify, #650's exact-head iPhone Safari run was still in progress. Do not create a second runtime repair or relax the deadline. Reassess the inherited failures only after #650's exact-head full Browser QA reaches terminal state and, if accepted, the resulting main is certified.

## 4. Historical #595 hover defect — isolated candidate, not yet promoted

Source review of current main `src/components/TiltCard.tsx` found a cached hit-surface `getBoundingClientRect()` retained from pointer entry. If the stationary hit wrapper moves while the pointer remains inside, later pointer coordinates are normalized against stale geometry.

A concrete 200px example: pointer at 90px is initially 45%; after the wrapper moves down 32px, the correct local position is 29%, while the cached rectangle still reports 45%.

Product #686 is a two-file draft candidate from exact main `94c8d4fd`: retain raw viewport pointer coordinates, sample the current hit rectangle once per painted frame, and add a real-browser layout-shift regression. JavaScript syntax and arithmetic counterexample were checked. No native Playwright execution or visual/browser witness is claimed yet; do not add a master-matrix defect row until exact-head Browser QA confirms the regression and fix.

The #686 QA file overlaps Reader #650's `qa/hover-stability.spec.mjs`; #686 is explicitly held until #650 integrates, then must be reconciled onto resulting main without dropping either test set.

Evidence: [Product #686](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/686), [historical donor #595](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/595).

## 5. Strict branch-protection behavior

Product #684 had eight successful workflow runs but was not mergeable because strict repository protection required current-base `verify` and `merge-certification` statuses. The PR base was stale at `0c846d11`; the branch was rebased to exact main `94c8d4fd` as `608acf21ca8b2b3e261017f99d3000b9753943d3`. New exact-head checks were queued. No protection bypass was attempted.

## Disposition

- Keep `TLP-POEM-PICKER-OVERLAP-001` active until production picker-open/focus/return evidence exists.
- Add `TLP-CI-BUILD-INPUT-COVERAGE-001` as a new active P2 until #685 is merged and resulting-main proof passes.
- Do not add a separate immersive-player row while the existing single-owner #650 acceptance is still active; do not weaken the native-exit deadline.
- Keep TiltCard as a bounded candidate, not a verified matrix row, until #686 receives real browser evidence.
- Keep the broad audit-marathon queue closed. This report records only the new, evidence-triggered reverify.

**No claim of absolute-zero closure or whole-project certification is made.**
