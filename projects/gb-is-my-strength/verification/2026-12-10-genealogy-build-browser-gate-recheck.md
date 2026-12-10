# Genealogy production-build and browser-gate recheck

## Identity and method

- Project: `gb-is-my-strength`
- Product source anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- AuditRepo branch: `arena/e550618b-auditrepo`
- Method: exact Product checkout, pinned Node `22.23.4`, static Astro build, then the existing genealogy browser contract with Chromium selected
- Rerunnable checker: [`2026-12-10-genealogy-build-browser-gate-check.cjs`](2026-12-10-genealogy-build-browser-gate-check.cjs)
- Machine result: [`2026-12-10-genealogy-build-browser-gate-check.json`](2026-12-10-genealogy-build-browser-gate-check.json)
- The Node runtime and `dist` were created only outside AuditRepo; no Product or Research files were written

## Result

The Node-version precondition was satisfied with the exact required runtime and the Product static build completed. The next browser gate remains blocked because the Playwright Chromium executable is not installed.

### Static build witness

- Node: `v22.23.4`
- Astro 7 Satteri contract: **PASS**
- Astro check: **0 errors**, 6 hints
- Static pages built: **113**
- Generated `dist` files: **280**
- `dist/rodosloviye/index.html`: **332,593 bytes**
- Built route contains the `genealogy-tree` marker and the `Интерактивный атлас` landmark.

This confirms that the exact Product source can pass its build gate when the required Node version is available. It does not confirm that a browser can launch or that the rendered scene is accepted.

### Browser gate

The existing browser contract was run with:

- browser: Chromium;
- viewport: `390x844`;
- production `dist` present.

It stopped before page interaction because Playwright reported its expected missing executable under `/home/user/.cache/ms-playwright/`. Therefore:

- browser status: `BLOCKED_BROWSER_BINARY`;
- no browser page witness was produced;
- no screenshot, interaction, mobile or accessibility result is claimed.

## Exact source witnesses

- `package.json`: `b6eb6c2733d88b1416ec7e1003763942108d04df`
- `scripts/astro7-satteri-contract.mjs`: `5f49cdeb14ab39b4153f7ffd015d3d931b783a06`
- `scripts/genealogy-browser-contract.mjs`: `bffbca61af51b6dfa58964752692dcd27d7dcb16`

The Product engine requirement remains `Node >=22.23.4`. The build result is therefore not evidence for weakening or bypassing that requirement.

## Disposition

**KEEP the successful build result; REVERIFY the existing browser contract after installing the approved Playwright browser binary.**

Do not treat the successful static build as visual acceptance, and do not replace the Product browser contract with a different ad hoc browser script. The next evidence step is narrowly defined:

1. provide the approved Playwright Chromium binary in the test environment;
2. rerun the existing browser contract at its declared matrix;
3. retain any page errors, interaction failures, screenshot/geometry facts and reduced-motion results;
4. compare interactive output against the already recorded static/source authorities without promoting the result to owner acceptance automatically.

## Validation boundary

- **PASS:** exact Product build gate; Astro check; static genealogy route emission; prerequisite boundary for browser contract.
- **BLOCKED:** browser binary unavailable.
- **UNPROVEN:** browser rendering, runtime/static visual parity, semantic zoom quality in a live page, keyboard/accessibility behavior, mobile/landscape behavior, performance, owner acceptance and release readiness.
- **No promotion:** no MASTER, WORK_QUEUE, Product, Research or owner-contract mutation was made.
