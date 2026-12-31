# W132 — post-deploy Museum production smoke

Date: 2026-12-02  
Product repository: [FedorMilovanov/TheLegendaryPoet](https://github.com/FedorMilovanov/TheLegendaryPoet)  
Product source: `main@cbcedf33d47ba16d87514a704aff48c2fdc61b66`

## Scope and source identity

Product PR [#654](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/654), `test(museum): capture live production Memory Places runtime failures`, was merged by `FedorMilovanov` at 2026-12-02T15:15:03Z. Merge commit: `cbcedf33d47ba16d87514a704aff48c2fdc61b66`.

The exact-source Pages workflow [46912281726](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46912281726) built and deployed successfully. Its build artifact recorded the exact `cbcedf33` source.

The post-deploy production smoke [46919437764](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46919437764) completed SUCCESS. The live `https://thelegendarypoet.ru/site-source.txt` was fetched with cache-busting before and after the browser test; both witnesses equal:

```
cbcedf33d47ba16d87514a704aff48c2fdc61b66
```

## Production result

The smoke used Chromium against the live custom domain, checked every canonical author route, imported the deployed MemoryPlaces module, fetched revisioned JSON with no-store semantics, compared the full production payload against canonical source records, opened and closed the real gallery, and decoded every original and preview image.

| Check | Result |
|---|---:|
| Canonical author routes / real exhibits | 16/16 |
| HTTP 200 navigation | 16/16 |
| Hydration events | 16/16 |
| Deployed module import | 16/16 |
| Revisioned JSON canonical payload parity | 16/16 |
| Rendered exhibit / ID / title parity | 16/16 |
| Gallery open + close interaction | 16/16 |
| Original + preview images decoded | 30/30 |
| Loading/fallback states | 0 |
| Console, page, network, preload, unhandled errors | 0 |
| Asset response issues | 0 |

The job emitted `MUSEUM_PRODUCTION_DIAGNOSTIC` with these exact counts and uploaded the report and two production screenshots.

Evidence artifact: [museum-production-post-deploy — artifact 15628668541](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46919437764/artifacts/15628668541).

## Independent screenshot review — Reader P2 remains open

Both 1280×720 production screenshots were opened and visually inspected:

- `mikhail-lermontov.png`: the closed floating poem picker is visibly painted over the Memory Places prose line. A magnified crop confirms the prose continues behind the button.
- `sergei-yesenin.png`: the floating picker is also present on the Memory Places view.

This is a live production witness for the existing matrix root `TLP-POEM-PICKER-OVERLAP-001`. The Museum runtime itself is healthy; the smoke does **not** close the Reader defect.

## Current owner and next acceptance

Product [PR #659](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/659) remains the sole owner of the P2. At the initial W132 report readback its candidate was:

- HEAD: `613fa92ae115fba970cb8ad9ee9386c8fe89f0c2`
- base: `cbcedf33d47ba16d87514a704aff48c2fdc61b66`
- compare: 23 commits ahead, 0 behind
- Draft; four changed files.

That candidate waited for native `HTMLImageElement.decode()` before alpha-plane sampling in the Museum regression and retained the independent rectangle-intersection/open-menu tests. At that initial readback it had no check suites yet. A subsequent W132 control-plane update advanced the current candidate to `cb29e7bf5b04e7e5b2f8b4a54e228b514e12f72b` (24 ahead/0 behind); see the current MASTER row and MAX SOLO handoff for its latest check state. The preceding `94cd066b` run failed in an unchanged baseline Museum alpha sample and also had a 3-second Git comparison timeout; those historical results are not evidence for the current HEAD.

Terminal P2 acceptance still requires fresh exact-head Chromium/Android/iPhone browser, route, brand, verify, contracts, Gitleaks and merge certification; then a resulting-main Pages deployment and fresh Lermontov/Yesenin production screenshots proving:
1. the closed picker does not cover Memory Places prose;
2. the picker returns in the biography surface;
3. an already-open or focused picker remains operable during reading.

No P2 closure, no Product #659 merge and no new Product branch are authorized by this smoke result.

## Related release queue (status at this W132 snapshot)

- [#653 Fet release](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/653): exact head `de8e7c31`; active browser/brand certification; natural-entry timeout still 15 seconds (restore 5 seconds after active runs); V01 shell-grain alternative still needs exact Safari pixel proof.
- [#657 Visual QA](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/657): Draft; W130 A/B evidence establishes that removing the entire fixed `.noise-bg` owner removes the Safari RGB tile, while the raster replacement on that same owner also retains it. The combined #653/#657 candidate must remove the layer and orphan `public/shell-grain.png`, update `qa/shell-noise-singleton.spec.mjs` to assert zero, correct the isolated WebKit grep, and explicitly decode the cover before cold-load/after-scroll-reload pixel captures.
- [#633 SEO](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/633): Draft; discovery artifacts now validate, but CSS remains 300174/300000 bytes. It shares six changed paths with #653 and must integrate after it.
- [#650 share-selection UX](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/650): Draft; independent, exact-head failures remain.
- [#651 Pages artifact action update](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/651): one-file dependency update; required checks pending.

These are Product PR states, not additional MASTER bug rows. Keep the MASTER matrix at one active P2 until #659's resulting-main production proof closes it.

## Control-plane note

This is a bounded W132 verification report, not a whole-project completion claim and not a replacement for the Product repository's current HEAD/CI data. Re-read GitHub before any subsequent source change or merge.


## W133 checkpoint — current Product release gates (2026-12-02 16:58 UTC)

Product `main` remains `cbcedf33d47ba16d87514a704aff48c2fdc61b66`. No Product PR was merged or deployed in this checkpoint.

### Reader P2 — #659

- Latest head: `69b3eb65f4bfe4c8049592f767d4d175b2366d04`; base `cbcedf33`; compare **28 ahead / 0 behind**; Draft.
- This head adds a dedicated `webkit-reader-desktop` test project path and makes the Memory Places overlap regression eligible for desktop WebKit. The workflow invokes the same real geometry test used by Chromium and iPhone Safari; the test explicitly includes `webkit-reader-desktop` in its supported project set.
- Exact-head check readback at 16:58 UTC: **0 check runs, 0 Actions runs**. The previous `cb29e7bf` queue is historical and cannot certify `69b3eb65`. No merge/rebase/deploy until fresh exact-head checks exist and pass.
- The active MASTER remains exactly one P2; no new duplicate root is created.

### Fet release — #653

- Exact head `de8e7c311a6d0e8654f33f3f907beec8b4e1ffbe`, base `e37ebfed`, Draft.
- Manual Browser QA run [46913694361](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46913694361) completed with one iPhone Safari failure in `qa/audio-completion.spec.mjs:101`: the matching MP3 response observer returned `status() === 0`, not 200/206; the retry failed identically. The error-context snapshot shows the player still in `Буферизация`. This is **not** evidence of HTTP 404/403.
- The exact source tree contains `public/audio/fet-siyala-noch.tlp-2026.mp3` (blob `506d0aaefc2211704eff039012bc20aca449c8a5`, 4,882,822 bytes); the manifest and audio validator agree on the file hash, size and 197.64 s duration. Do not replace/re-encode the approved master or weaken the assertion.
- Next diagnostic after the current exact-head jobs finish: register request/response/request-failed listeners before navigation, capture every matching request's method/URL/status/headers/service-worker origin/failure text, and capture media `error`, `networkState`, `readyState`, `currentSrc`, duration, paused and currentTime. `FeaturedTrackPlayer` preloads metadata on mount, so distinguish a cancelled metadata request from the response actually used for playback; do not silently ignore status 0 without proving the subsequent media request.
- Dependent Merge Certification waiter [143601450690](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46913694265/job/143601450690) failed because the exact-head Browser QA run failed. Hall offline-exhibit/contrast/runtime jobs were still independently pending at this checkpoint.
- `qa/reader-journeys.spec.mjs` still has a 15,000 ms natural-entry deadline. The W132 iPhone Safari run measured 4.253 s to paint-ready and a 3.405 s maximum rAF gap: below 5 s but with narrow margin. Collect one more isolated fresh-process sample; restore 5,000 ms if it remains within that bound, otherwise repair the readiness measurement/scheduling stall before considering any narrowly justified bound. Preserve the separate 5,000 ms Escape-unmount gate.

### Visual Safari repair — #657

- Exact head `7ae99ae6be4c48c1c21f73ab8f893d535939e5a7`, Draft. W130 A/B evidence establishes the definitive no-layer repair: removing the entire fixed `.noise-bg` owner removes the historical Safari RGB tile; replacing its SVG background with raster `shell-grain.png` on the same fixed owner still retained the tile.
- Two independent test-contract issues remain: (1) `qa/shell-noise-singleton.spec.mjs` still requires exactly one persistent noise node while #657 removes the node and CSS; update it to assert zero across initial document, hydration and SPA navigation, preserving route-viewport/CLS checks. (2) the isolated runner's wrapper path is valid because `qa/mobile-home-webkit.spec.mjs` imports `mobile-webkit-isolated.spec.mjs`, but its `music-cold-no-grain` grep title is stale and does not match the actual imported test title. Correct only the grep, then prove the process log contains the START/PASS record and both cold-load and after-scroll/reload pixel samples.
- The combined #653/#657 candidate must remove `.noise-bg` from HTML/CSS and the now-unused `public/shell-grain.png` before the first Pages deployment. Do not deploy the raster variant as an intermediate state.

### Downstream queue

- #633 remains Draft: discovery artifacts are current; Verify and Analytics Route share the CSS overage `300174 / 300000` bytes. Six changed paths overlap with #653; reconcile only after the combined #653/#657 release tree is on main.
- #650 remains a separate Draft share-selection lane; #651 remains a one-file Pages artifact action update with required checks pending.

These are bounded Product release gates, not new MASTER bug rows. Preserve the single active Reader P2 and the MAX SOLO single-writer rule.


## W133.1 — subsequent source-head movement (2026-12-02 17:02 UTC)

The Product branches advanced again after the 16:58 checkpoint. Current `main` remains `cbcedf33d47ba16d87514a704aff48c2fdc61b66`; no PR has merged or deployed in this interval.

| PR | Current exact HEAD | Compare against current main | Exact-head checks |
|---|---|---:|---:|
| #659 Reader | `69b3eb65f4bfe4c8049592f767d4d175b2366d04` | 28 ahead / 0 behind | 0 |
| #653 Fet | `9ec4ec932b21d1482e624b711833c03f43bd0218` | 72 ahead / 2 behind | 0 |
| #657 Visual | `a6592b93c6a1c92c710175e34acce485261cf63d` | 15 ahead / 3 behind | 0 |

### #653 update

The new #653 commits restore the natural-entry readiness deadline to the measured **5,000 ms** (separate Escape-unmount gate remains 5,000 ms) and change the Fet audio response observer to wait for an exact-path GET with status 200/206 before checking MIME, exact `currentSrc`, duration and native playback advancement. This is a plausible correction for a cancelled status-0 metadata request, but the prior iPhone Safari failure on `de8e7c31` is historical only; `9ec4ec93` has no check runs yet. The MP3 remains unchanged and source-validated. The branch still contains the raster `.noise-bg` layer and is not the final release candidate; the no-layer #657 change must be integrated before the first Pages deployment.

### #657 update

The new #657 commits now correct the two previously identified test-contract defects: the singleton spec asserts zero noise owners through document boot/hydration/SPA navigation, and the isolated WebKit runner uses the actual imported cold-no-grain title (the wrapper entrypoint is valid). One pixel-capture precondition remains: the cold-load and after-scroll/reload captures wait for `complete && naturalWidth > 0` but do not await native `HTMLImageElement.decode()` for `.hero-cover` before either screenshot. Add the decode wait without changing the historical crop or `grayStd < 10` threshold. No exact-head checks yet.

### Integration constraint

#659 remains the only independently based candidate on current main and must be certified first. #653 and #657 are now diverged from current main by two and three commits respectively; do not merge their stale-base heads. After #659 is accepted, reconcile both against the resulting main and produce **one combined no-layer release candidate**: remove `.noise-bg` from HTML/CSS and the #653-only `public/shell-grain.png`; preserve #653's approved Fet release/home work and #657's Safari pixel regression plus zero-layer singleton contract. Run the full exact-head matrix on that combined tree and deploy it once. #633 remains downstream because of six shared paths with #653 and the 174-byte CSS overage.

No P2 closure, no merge, no Pages deployment and no check waiver is claimed by this checkpoint.


### W133 path-conflict refresh

Current changed-path API readback after the new #659 desktop-WebKit commit shows these exact overlaps:

| Pair | Shared changed paths | Integration rule |
|---|---|---|
| #653 ↔ #657 | `index.html`, `src/index.css`, `qa/home-polish.spec.mjs`, `qa/shell-noise-singleton.spec.mjs` | One combined no-layer release candidate; preserve both home-polish and zero-layer/shell viewport tests. |
| #653 ↔ #659 | `.github/workflows/manual-browser-qa.yml` | Merge #659 first; when rebasing #653, preserve the new desktop-WebKit picker step and #653's Safari-before-Chromium/timeout changes additively. |
| #657 ↔ #659 | `qa/poets-status.spec.mjs` | Preserve #659's Memory Places geometry/operability tests when reconciling #657 visual captures. |
| #653 ↔ #633 | `index.html`, `package.json`, `public/discovery-manifest.json`, `public/sitemap.xml`, `scripts/validate-library.ts`, `src/pages/PoetDetailPage.tsx` | Keep #633 downstream of the combined #653/#657 release and regenerate discovery outputs from canonical generators. |

This supersedes the earlier W132 statement that #659 had no changed-path overlap with #653: the new desktop-WebKit workflow step creates a real shared workflow-file seam. The safe order remains #659 first, then one combined #653/#657 no-layer candidate, then #633.


### #657 old-head WebKit runner failure is now directly confirmed

The old exact-head [Manual Browser QA run 46918114478](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46918114478), job `143591695949`, on `7ae99ae6` completed the first 13/15 isolated WebKit contours successfully, then failed at `music-cold-no-grain` with literal `Error: No tests found`; the process log records `FAIL 14/15`. This was the stale grep selection failure, not a pixel-threshold failure. Artifact: [15632484943](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46918114478/artifacts/15632484943). The newer #657 head `a6592b93` corrects the grep and zero-layer singleton contract, but has no fresh checks yet. Its screenshot test still needs native `.hero-cover.decode()` before both captures.
