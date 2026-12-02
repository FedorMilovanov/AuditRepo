# REVERIFY — dialog lifetime/focus root reopened after contrary Safari evidence

Date: 2026-12-02
Status: one active P2 root; not a Product ZERO.
Product main at readback: `b40561f908428ee2d1a07d95d302eba1ee7e3026` (includes merged #661).
Current #654 head: `2af2a8a06bf50d46a1a256afee147d80a5f475db`.
Current #653 candidate head: `6a00281a852d6970722e0e047b3b72b836965d64`.

## Historical bounded closure

Product #627 was release-certified at tested head `45f3abfaa4c0cfc7d6cc954e886ccae7ac764208`, resulting main `d1952d56b7116547b12c60c6275509895a97f4e9`, identical tested/resulting tree `a8ab6449eb5ebf0508df4283054685cd5d6dfe15`. All nine resulting-main workflows succeeded, including all five Browser QA jobs and Pages. W34 closed the root for that exact tree. The historical closure remains valid for its anchor; the contrary-evidence reopen gate still applies.

## Reopen trigger — 2026-12-01

- Product #653 earlier head `44f00ed4bc4a0a0ad0863c009f3eece5ca98410c`, Manual Browser QA run [46682713588](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46682713588): fresh-process iPhone Safari kept the immersive dialog connected beyond the unchanged five-second Escape/unmount gate.
- Product #653 earlier head `eb3ac339077e802847d43007713fa9dbe9bfa009`, run [46709666872](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46709666872): lost-native-completion exceeded the same five-second gate on the first attempt, passed on retry, and correctly recorded one flaky test.
- Positive counter-witness: head `a6b0ac562ffc4e100015e7d6f70ad9291012df96`, run [46711879045](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46711879045), passed all 29 serial WebKit contours, including both earlier cases. This did not close the root because later exact-head evidence was contrary.

The same existing root `SYS-TLP-DIALOG-LIFETIME-AND-FOCUS` was reopened. Product [issue #343](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/343) remains open. This is not a new defect or authorization for a parallel implementation.

## Current exact-head evidence — 2026-12-02

### Product #653 candidate

Exact head `6a00281a852d6970722e0e047b3b72b836965d64`, Manual Browser QA run [46883420087](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46883420087), browser-qa job [143470154913](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46883420087/job/143470154913), completed successfully:
- Fresh-process iPhone Safari reader-journeys: 22/22 passed, including both immersive exit scenarios.
- All 29 fresh-process base Safari contours passed.
- Chromium/Android core matrix: 655 passed.
- Final text-spacing gate: 2 passed.
- No flaky result appears in this exact #653 job log.

Correction for traceability: the `1 flaky` excerpt previously confused with #653 belongs to the older #650 run from 2026-11-28, not this current #653 run. #653 remains Draft and its base `e37ebfed253202a4aba365e6c2fe39235b6724b1` predates merged #661. Its old-head Merge Certification success is not a certificate for the future reconciled head.

### Current-main Product #654

Exact head `2af2a8a06bf50d46a1a256afee147d80a5f475db` is based on current main `b40561f908428ee2d1a07d95d302eba1ee7e3026`, which includes #661.
- CI, Project Contracts, Secret Scanning and Brand Deep Audit: PASS.
- Site Route Integrity: PASS on 35+ routes; live Memory Places diagnostic covered 16/16 author routes, exhibits, modules, hydration and gallery interactions, 30/30 image decodes, zero runtime/asset failures. See [run 46892987193](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46892987193) and [Issue #652](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/652).
- Premium iPhone Critical, Premium Home and Analytics Route QA: PASS.
- Manual Browser QA: still in fresh-process iPhone Safari at readback; job 143501777440 is in progress.
- Merge Certification is correctly waiting for the full exact-head Manual Browser QA result.
- No unresolved #654 review threads at readback; #654 has not been merged.

Do not merge #654 until its full exact-head Browser QA and Merge Certification complete successfully.

## Separate QA-boundary decision: 15s entrance readiness

In #653, the precondition `Natural exit entrance never became paint-ready` was widened from 5,000 ms to 15,000 ms. This is separate from the unchanged five-second post-Escape dialog-unmount assertion.

The completed #653 exact-head logs do not justify the wider precondition: Chromium natural entrance readiness was 452/456/288/85 ms with maximum frame gaps 52/52/58/22 ms; the slowest fresh-process WebKit entrance was 2.805 s with a 2.190 s frame gap. All observed samples are below the original five-second bound. W128 directs restoration of the original 5,000 ms entrance-readiness bound during post-#654 reconciliation. Do not add a new max-gap threshold without a measured requirement; do not widen the five-second close assertion.

## Separate #653 release acceptance gap: exact Fet native playback

- `qa/site-route-integrity.spec.mjs` currently proves that the Fet Play control assigns the expected `audio.src`; it does not prove native playback.
- Generic `qa/audio-completion.spec.mjs` uses the first available `/music` track and never selects `fet-siyala-noch`.
- After #654 promotion, add one exact-release browser case on `/music/fet-siyala-noch`: attach a native `playing` listener before the trusted Play click; assert exact source `/audio/fet-siyala-noch.tlp-2026.mp3`, no media error, `readyState >= HAVE_CURRENT_DATA`, finite duration consistent with manifest 197.64 s, `paused === false`, and real `currentTime` advancement of at least 0.5 s. Use a bounded wait and failure-state attachment. Do not synthesize media events, seek, fake `ended`, or alter the generic completion test.

## Integration dependencies and safe sequence

1. Complete #654 exact-head Manual Browser QA and Merge Certification. Preserve its deploy-path/source-marker assertions in `scripts/validate-site-route-audit.ts`, new deploy workflow and post-deploy `workflow_run` source-identity smoke.
2. Merge #654 only after all required gates pass; verify the main deployment and automatic post-deploy smoke against the actual resulting main SHA. The PR-event museum smoke being skipped is expected; only the main push can trigger the post-deploy witness.
3. Reconcile #653 onto resulting main. Preserve both sides of the shared route-validator file: #654's `deployPath`/source-marker/deploy-smoke checks and #653's dynamic route patterns, canonical Fet route, indexability, Play control, exact MP3 source and essay video citation. Regenerate sitemap/discovery outputs; do not hand-merge generated outputs.
4. Restore the 5,000 ms entrance-readiness precondition and add the exact Fet native playback witness. Keep the existing five-second close/unmount gate, real frame evidence, focus/lease assertions and `failOnFlakyTests`.
5. Run the full exact-head matrix on reconciled #653, including fresh-process iPhone Safari, then resulting-main verification. If the dialog failure reproduces, fix the proven cause in the existing shared dialog owner. If it does not reproduce, close #343 only with integrated resulting-main zero-flake evidence.
6. Keep dependent branches Draft until their actual integration points: #650 shares `src/index.css` with #653; #657 overlaps #653's `qa/home-polish.spec.mjs` and #659's `qa/poets-status.spec.mjs`.

No physical iPhone certification, Product issue closure, post-merge deployment, or whole-project ZERO is claimed by this report.
