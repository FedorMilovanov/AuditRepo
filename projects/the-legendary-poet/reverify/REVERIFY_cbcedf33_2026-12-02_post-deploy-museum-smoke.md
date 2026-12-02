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
