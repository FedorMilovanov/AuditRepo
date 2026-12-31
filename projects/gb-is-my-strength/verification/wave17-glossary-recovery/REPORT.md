# Wave 17 — glossary recovery current-MAIN recheck and candidate boundary

## Anchors and scope

- AuditRepo baseline: `main@8bc86f6ffd554f5ff3b821b1a1b7ecead3b3ace5` (after merged PR #945).
- Product baseline: `main@1577c857191c0ca705576b20959d66cd4a7c59e0`.
- Focus: the existing `GBS-GLOSSARY-HYDRATION-NETWORK-FAILURE-NO-RECOVERY` finding and its current Product fix candidate. No Product files were changed.

## Exact-main reproduction

The saved probe `audit_wave17_glossary.mjs` executes the checked-in Product sources in a deterministic Node VM with stubbed fetch, timers, and DOM event listeners. It records source Git blob IDs and SHA-256 values in `evidence/current-main-runtime-probe.json`.

On Product main `1577c857`:

- Two injected transient glossary fetch failures produce two requests, no dictionary, and a cleared runtime promise.
- The runtime registers zero `window.online` and zero `document.visibilitychange` listeners. Dispatching `online` leaves the fetch count at two: `autoRetriedOnOnline: false`.
- The map-engine positive control shows the previously closed interval lifecycle issue remains fixed: after `touchcancel`, the 120 ms hold interval is gone; after destroy, no intervals remain and no zoom tick runs. This is a closure-preservation check only; the map finding is not reopened.

The glossary finding remains **OPEN on Product main**. This probe is not a browser, physical-device, production-build, or live-deployment test and does not claim bounded automatic retry behavior.

## Candidate status — Product PR #2619

At candidate head `3e7b690c85cf4f6570a246b0da15d79af6387fee`, hosted recovery evidence is positive but candidate-only:

- `Chromium + WebKit user recovery`: PASS (run `52715528184`); the dedicated Glossary Contract browser and source jobs also pass (run `52715528219`).
- `Dependency Security` / `npm-audit`: FAIL (run `52715528207`); `Shared Files Guard`: FAIL (run `52715528720`). PR state is OPEN / BLOCKED. The failed-run logs could not be retrieved in this check (Actions log endpoint returned EOF), so this report does not diagnose the failures or infer their causes.
- These checks do not change Product main. No candidate fix is treated as integrated, and no gate is bypassed.

## Matrix disposition

- Preserve `GBS-GLOSSARY-HYDRATION-NETWORK-FAILURE-NO-RECOVERY` as **OPEN**; do not count manual hydration as event-driven recovery.
- Preserve the map-engine closure; no closed finding is revived.
- No new finding, closure, retirement, alias change, or arithmetic change. Canonical GB matrix remains **66 active IDs**.

## Reproduction

From this repository, pass a clean Product checkout pinned to `1577c857191c0ca705576b20959d66cd4a7c59e0`:

```sh
AUDIT_PRODUCT_SHA=1577c857191c0ca705576b20959d66cd4a7c59e0 \
  node projects/gb-is-my-strength/verification/wave17-glossary-recovery/audit_wave17_glossary.mjs /path/to/product-checkout
```
