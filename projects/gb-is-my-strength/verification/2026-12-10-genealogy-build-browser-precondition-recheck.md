# Genealogy build/browser precondition recheck

## Identity and method

- Project: `gb-is-my-strength`
- Product source anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- AuditRepo branch: `arena/e550618b-auditrepo`
- Method: exact Product source blobs plus fail-closed execution of the Product Astro toolchain and genealogy browser-contract preconditions
- Rerunnable checker: [`2026-12-10-genealogy-build-browser-precondition-check.cjs`](2026-12-10-genealogy-build-browser-precondition-check.cjs)
- Machine result: [`2026-12-10-genealogy-build-browser-precondition-check.json`](2026-12-10-genealogy-build-browser-precondition-check.json)
- No Product or Research writes

## Result

The source precondition is verified, but the production build is blocked by the audit environment's Node version:

- Product `package.json` requires Node `>=22.23.4`;
- observed Node is `22.22.3`;
- the Product `astro7-satteri-contract.mjs` exits with its expected fail-closed message;
- `npm run astro:build` therefore stops at the toolchain contract before producing `dist`;
- the genealogy browser contract consequently reports its expected missing `dist/rodosloviye/index.html` prerequisite.

This records an environment gate. It is not a Product visual failure and not a browser acceptance result.

## Exact source witnesses

- `package.json` blob: `b6eb6c2733d88b1416ec7e1003763942108d04df`
- `scripts/astro7-satteri-contract.mjs` blob: `5f49cdeb14ab39b4153f7ffd015d3d931b783a06`
- `scripts/genealogy-browser-contract.mjs` blob: `bffbca61af51b6dfa58964752692dcd27d7dcb16`

The Astro gate emitted:

```text
ASTRO 7 SATTERI CONTRACT: FAIL — astro requires Node >=22.23.4, installed 22.22.3
```

The browser contract emitted:

```text
dist/rodosloviye/index.html is missing; build production-like dist first
```

## Disposition

**KEEP the Product engine requirement; re-run the build/browser gate only in an environment satisfying the pinned Node requirement.**

Do not weaken the Product Node contract, treat the missing `dist` as a runtime defect, or infer visual parity from the preceding source/data and pure-geometry checks. The next browser attempt requires:

1. Node `>=22.23.4`;
2. a successful production-like build producing `dist/rodosloviye/index.html`;
3. an available Playwright browser binary;
4. the existing genealogy browser contract run without suppressing failures.

## Validation boundary

- **PASS:** exact Product engine/browser-contract blobs; expected Node precondition blocker; fail-closed browser dist prerequisite.
- **NOT PRODUCED:** production `dist`; browser witness; screenshot or interaction metrics.
- **UNPROVEN:** browser rendering, runtime/static visual parity, accessibility, mobile/landscape behavior, performance, owner acceptance and release readiness.
- **No promotion:** no MASTER, WORK_QUEUE, Product, Research or owner-contract mutation was made.
