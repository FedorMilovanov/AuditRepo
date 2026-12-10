# MAPS Product contract-suite recheck — exact-anchor non-browser witnesses

## Identity and method

- Project: `gb-is-my-strength`
- Product anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- AuditRepo branch: `arena/e550618b-auditrepo`
- Method: run the existing Product-owned non-browser map contract/regression scripts from an exact external Product checkout
- Rerunnable checker: [`2026-12-10-map-product-contract-check.cjs`](2026-12-10-map-product-contract-check.cjs)
- Machine result: [`2026-12-10-map-product-contract-check.json`](2026-12-10-map-product-contract-check.json)
- No Product or Research writes

## Result

All seven selected Product-owned non-browser map checks passed:

1. `validate-map-routes.js` — 11 route files validated;
2. `map-engine-p0-regression-test.js` — shared MapEngine and route lifecycle guards passed;
3. `map-layers-theme-regression-test.js` — layer/theme/runtime/authored-route/projection/geometry/story-ID guard passed for 11 routes;
4. `map-initial-state-regression-test.js` — initial state, deep-link and Avraam heading lifecycle guard passed;
5. `map-init-source-contract-test.js` — direct legacy init remains fail-closed and live routes delegate to the shared fail-visible bootstrap;
6. `check-map-publication-status.js` — publication status consistency passed;
7. `avraam-map-audit.js` — 56/56 Avraam source/data checks passed.

## What this proves

The Product's existing source and route contracts are internally green at this exact anchor. In particular, the result reinforces that:

- the shared MapEngine boundary is guarded by source-level regression tests;
- all 11 route JSONs pass the Product route validator;
- authored-route, projection and geometry helper contracts are covered by an existing regression suite;
- Avraam's native source apparatus, route data, retraction boundaries, shared runtime bootstrap and no-JS fallback all pass their existing checks.

## What this does not prove

These are source/data and pure-runtime contract checks. They do **not** prove:

- browser rendering or map interaction;
- interactive/static sheet pixel parity;
- that interactive `route.regions` rendering exists;
- that static sheet geometry equals interactive authored stage geometry;
- mobile/landscape behavior, accessibility or performance;
- owner visual acceptance or release readiness.

The browser witness remains a separate gate and was intentionally not included in this checker.

## Disposition

**KEEP existing contracts; REVERIFY projection parity in a browser/owner witness.**

The passing suite does not erase the previously recorded projection-source differences. It means those differences are not currently contradicted by the Product's own non-browser guards. No MASTER admission or Product implementation follows from this run.
