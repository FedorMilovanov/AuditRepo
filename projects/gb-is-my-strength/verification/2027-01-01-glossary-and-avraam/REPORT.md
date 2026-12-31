# Glossary recovery and the Abraham map at GB `432063d6`

Audited anchor: [GB main 432063d607300a99597cfe74584b48e1426ab8ce](https://github.com/FedorMilovanov/gb-is-my-strength/commit/432063d607300a99597cfe74584b48e1426ab8ce)

Rechecked on 2027-01-01. This is a source and browser-fixture decision. The public domain, a production rollout and physical devices were outside the check.

## Glossary recovery is fixed on the merged source

Retire `GBS-GLOSSARY-HYDRATION-NETWORK-FAILURE-NO-RECOVERY`. [GB #2619](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2619) merged on 2026-12-31. The earlier failed request could leave the article without glossary hints until reload.

The [Chromium and WebKit job](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53026915106/job/164193597594) checked out `c1179acfa02aa4997c2fc13c697c74208aeae544`, the test merge of `44d7c767` into `65f2a5e3`. Both the test merge and the resulting main commit changed the same 17 paths relative to that parent. All 17 Git blob IDs match across the candidate, test merge and resulting main. The job log contains 20 successful scenarios per engine, including HTTP 503 followed by online, stalled requests, late responses, coalescing, scrolling during outages, and duplicate prevention.

An independent run of [the unchanged browser contract](https://github.com/FedorMilovanov/gb-is-my-strength/blob/432063d607300a99597cfe74584b48e1426ab8ce/scripts/glossary-recovery-browser-test.js) passed all 20 scenarios with Node 24.24.0 and headless Chromium 158.0.8127.0. The test script, shipped JS bundle, dictionary and policy matched the four Product blobs. The first three attempts stopped on a hydration wait, a crashed browser target and a navigation timeout respectively. The successful run used the same assertions and time limits with a local Chromium executable, GPU disabled and a renderer process limit of three. WebKit evidence comes from the linked job.

## Two W13 actions fail in the same scope

Keep `GBS-W13-ARTWORK-GLUE-UNBOUND-MAP` open under its existing ID. The [W13 component](https://github.com/FedorMilovanov/gb-is-my-strength/blob/432063d607300a99597cfe74584b48e1426ab8ce/src/components/karty/avraam/AvraamMap.astro) loads engine blob `09b63f4371d4ea382d364c3bbc928979f6734209`.

| Action | Observation in Chromium | Binding |
|---|---|---|
| Switch from H to B | Theme becomes B, then `map is not defined` | [Artwork callback](https://github.com/FedorMilovanov/gb-is-my-strength/blob/432063d607300a99597cfe74584b48e1426ab8ce/public/karty/avraam/atlas-w13/66c6ad36a9d15d33-map-engine.js#L4208) registered in `mapOptions(data)` |
| Dispatch beforeprint and afterprint | B → F → B, no exception | [Print callback](https://github.com/FedorMilovanov/gb-is-my-strength/blob/432063d607300a99597cfe74584b48e1426ab8ce/public/karty/avraam/atlas-w13/66c6ad36a9d15d33-map-engine.js#L5345-L5348) inside [the function receiving map](https://github.com/FedorMilovanov/gb-is-my-strength/blob/432063d607300a99597cfe74584b48e1426ab8ce/public/karty/avraam/atlas-w13/66c6ad36a9d15d33-map-engine.js#L4232) |
| Reload, open «8 этапов» and click «Ур Халдейский» | Dialog closes, `endJourney is not defined`, no dossier | [Place button](https://github.com/FedorMilovanov/gb-is-my-strength/blob/432063d607300a99597cfe74584b48e1426ab8ce/public/karty/avraam/atlas-w13/66c6ad36a9d15d33-map-engine.js#L4218) registered outside the scope that defines [endJourney](https://github.com/FedorMilovanov/gb-is-my-strength/blob/432063d607300a99597cfe74584b48e1426ab8ce/public/karty/avraam/atlas-w13/66c6ad36a9d15d33-map-engine.js#L4291) |
| Select «Ур Халдейский» from «Досье» | Dossier opens without an exception | Same place and data, different handler |

The itinerary failure survives a fresh page load without first touching the palette. The previous description of two unbound label-refresh calls is superseded. Print restoration is a control. The place button fails before reaching the call that would open the dossier.

### Reproduce the baseline

Use a checkout at the audited GB commit with Playwright and its Chromium executable installed. Run `node reproduce-w13.cjs /path/to/gb-is-my-strength` from this report directory. The [probe](reproduce-w13.cjs) asserts the historical failures and controls. [Recorded result](w13-chromium.json). It mounts the original component markup, engine, stylesheet, route and base SVG in an intercepted local page at 1440 × 900. Other requests are blocked. The probe tests event handlers, not visual fidelity, a native print dialog or external image delivery.

### Handoff to the existing atlas work

[GB #2638](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2638) at [`99453d0f`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/99453d0febf8d8e84d8ac679a3c5d3b78b384766/karty/avraam/atlas-edition.js#L40-L64) places both handlers within `attachEdition(map, data, study)`. This candidate was inspected in source only. On the integrated version, check both controls and require working palette/label updates and an open dossier for the actual place, without page errors. Use the resulting edition's entry point. The baseline probe intentionally targets the older frozen W13 asset.
