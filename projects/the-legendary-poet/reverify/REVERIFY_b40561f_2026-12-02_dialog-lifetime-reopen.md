# REVERIFY — dialog lifetime/focus root reopened after contrary Safari evidence

Date: 2026-12-02
Status: the historical W34 closure remains valid at its tested tree, but one active P2 root is reopened. A separate poem-picker P2 is also active; this is not Product ZERO.

## Current Product main and completed Museum scope

- Product main is `cbcedf33d47ba16d87514a704aff48c2fdc61b66`, the merge commit for #654.
- #654 exact-head gates completed and the PR was merged. Pages deployed that exact SHA; the live `/site-source.txt` marker matched before and after the post-deploy browser run.
- Automatic [museum-production-smoke run 46919437764](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46919437764), job [143596459299](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46919437764/job/143596459299), completed SUCCESS on the exact deployed SHA.
- Production diagnostic: 16/16 author routes, real exhibits, module imports, revisioned JSON, hydration events, gallery open/close and canonical payload/rendered ID/title parity; 30/30 image decodes; zero loading/fallback states, runtime errors, failed requests, asset response issues, console/page errors, preload errors or unhandled rejections.
- Evidence artifact [15628668541](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46919437764/artifacts/15628668541) includes the original 1280×720 Lermontov and Yesenin screenshots. Both show the closed floating poem picker painted over Memory Places prose. That is the separate active #659 root, not a Museum data/hydration failure. The #654 production data/runtime scope is closed; the visual overlap is not.

The resulting-main Manual Browser QA run [46912281864](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46912281864) was still in progress at this readback: Premium Home and Premium iPhone Critical passed; Browser QA was running; Analytics Route and WebKit Home Reveal were queued. Do not claim a complete resulting-main Browser QA matrix until that run finishes.

## Historical bounded dialog closure

Product [#627](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/627) was release-certified at tested head `45f3abfaa4c0cfc7d6cc954e886ccae7ac764208`, resulting main `d1952d56b7116547b12c60c6275509895a97f4e9`, identical tested/resulting tree `a8ab6449eb5ebf0508df4283054685cd5d6dfe15`. All nine resulting-main workflows succeeded, including all five Browser QA jobs and Pages. W34 closed the root for that exact tree. The historical closure remains valid for its anchor; the contrary-evidence reopen gate still applies.

## Reopen trigger — 2026-12-01

- Product #653 earlier head `44f00ed4bc4a0a0ad0863c009f3eece5ca98410c`, [Manual Browser QA run 46682713588](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46682713588): fresh-process iPhone Safari kept the immersive dialog connected beyond the unchanged five-second Escape/unmount gate.
- Product #653 earlier head `eb3ac339077e802847d43007713fa9dbe9bfa009`, [run 46709666872](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46709666872): lost-native-completion exceeded the same five-second gate on the first attempt, passed on retry, and correctly recorded one flaky test.
- Positive counter-witness: head `a6b0ac562ffc4e100015e7d6f70ad9291012df96`, [fresh-process Safari run 46711879045](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46711879045), passed all 29 serial WebKit contours, including both earlier cases. This did not close the root because later contrary evidence occurred and the integrated post-#661 main witness is still pending.

The same existing root `SYS-TLP-DIALOG-LIFETIME-AND-FOCUS` was reopened. Product [issue #343](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/343) remains open. This is not a new defect or authorization for a parallel implementation. Product #661 is merged and strengthens shared accessibility isolation, but it does not by itself prove native immersive exit completion and React unmount.

## Current #653 release candidate — exact head and open QA boundary

- Current PR #653 head: `de8e7c311a6d0e8654f33f3f907beec8b4e1ffbe`; base is pre-#661 `e37ebfed253202a4aba365e6c2fe39235b6724b1`. PR remains Draft.
- Route integrity run [46913694278](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46913694278) passed; project contracts, secret scanning, content model, raster QA and several publication gates passed. Hall Pushkin and Simonov source gates were still in progress; Brand Deep Audit [46913693846](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46913693846) was in progress.
- Current Manual Browser QA [46913694361](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46913694361): Analytics Route passed; WebKit Home Reveal and Premium Home were in progress; Premium iPhone Critical passed; full Browser QA was queued.
- The new exact Fet release case is a real UI-click/native-playback witness: it opens `/music/fet-siyala-noch`, clicks the accessible Play control, captures the exact `/audio/fet-siyala-noch.tlp-2026.mp3` response (200/206 and audio MIME), verifies `currentSrc`, loaded duration >190s, and real `currentTime >= 0.5` while not paused. The WebKit process-isolated runner includes `qa/audio-completion.spec.mjs`; this is an exact release witness, not a synthetic media event.
- **Open test-bound concern:** the natural entrance paint-ready precondition in `qa/reader-journeys.spec.mjs` is still 15,000 ms on this head. It was widened from 5,000 ms without measured need. Restore the original 5,000 ms during reconciliation. Current-main #654 entrance measurements were 3.214 s and 2.492 s; earlier WebKit maximum was 2.805 s. Keep the independent five-second post-Escape dialog-unmount gate, real frame evidence, focus/lease assertions and `failOnFlakyTests` unchanged.
- #653 also changes `scripts/validate-site-route-audit.ts`. After #654, preserve both additive contributions: #654's `deployPath`/source-marker/deploy-smoke checks and #653's dynamic route patterns, canonical Fet route, indexability, Play control, exact MP3 source and essay video citation. Regenerate derived sitemap/discovery outputs; do not hand-edit generated files.

## Current #659 poem-picker candidate — production counterexample and exact-head verification

- Current PR #659 head: `613fa92ae115fba970cb8ad9ee9386c8fe89f0c2`, rebased onto `main@cbcedf33d47ba16d87514a704aff48c2fdc61b66`, behind=0, four changed files, Draft.
- It preserves the raw rectangle-intersection witness for Memory Places prose on both Lermontov and Yesenin, separate hidden-state assertions and the intentionally-open menu exception.
- The Safari alpha-plane harness now awaits native `HTMLImageElement.decode()` before canvas sampling. This is valid decode synchronization; the 0/255 alpha assertions and source asset remain unchanged.
- Exact-head Manual Browser QA [46925986039](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46925986039), Project Contracts [46926264325](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46926264325), Route Audit [46926269861](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46926269861) and Brand Deep Audit [46926272308](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46926272308) were queued at this readback. The failed Browser QA on old head `94cd066b` remains historical; do not count it as current-head acceptance.
- The post-#654 production screenshots prove the closed picker still overlays prose on both routes. After #659 passes exact-head gates, its resulting-main deployment must be followed by fresh Lermontov and Yesenin captures proving the closed picker is absent on Memory Places prose, returns in biography, and remains operable when open/focused.

## Dependent lanes and umbrella disposition

- #650 current head `93fe854df4302908fd141a71829f7fdf1c96fa77`, base `5bef366223738caed0b6b96c6410c624e278591c`, Draft. It shares `src/index.css` with #653 and depends on both #653 and #659. Do not update it until those dependencies are integrated.
- #657 current head `7ae99ae6be4c48c1c21f73ab8f893d535939e5a7`, base `ae7e0507aad38a1cb6530f60c3a36c49cd20ed25`, Draft. It overlaps #653 in `qa/home-polish.spec.mjs` and #659 in `qa/poets-status.spec.mjs`; update only after both are integrated, preserving each test contribution.
- #595 remains a historical 105-file Draft umbrella. The changed-path census found 34 paths also changed on the main line since its old base, direct overlap with #650/#653/#657/#633/#628, and 71 unique residual paths after those bounded lanes. Do not merge it wholesale or declare those 71 paths fixed; each requires separate current-main evidence and disposition.

## Required terminal outcome

1. Complete current #653 exact-head Browser QA/Brand/source gates, preserve their results, then reconcile onto the resulting #654 main; restore the 5,000 ms entrance-readiness precondition and keep all close/focus/lease assertions.
2. Complete current #659 exact-head Manual Browser QA, Project Contracts, Route Audit and Brand Deep Audit. Then trigger CI and Merge Certification for the exact ready-for-review head; merge only with behind=0, no unresolved threads and all required checks green.
3. After #659 deployment, inspect fresh production screenshots on both Lermontov and Yesenin and close the picker P2 only if the hidden picker no longer intersects prose, returns in biography, and remains operable when opened/focused.
4. Reconcile #650 and #657 only after their stated dependencies are integrated; do not merge #595 as a substitute.
5. Close #343 only after the integrated current-main/#653 exact head passes fresh-process iPhone Safari natural-exit and lost-native-completion contours with zero flakes, including resulting-main evidence.

No physical iPhone certification, Product issue #343 closure, whole-project ZERO or claim that all 105 files of #595 are resolved is made by this report.
