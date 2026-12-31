# VERIFICATION — stale-gate patches G1/G2

Product anchor: `main` = `e86fac109`.

## Applicability

Both patches apply cleanly to a clean checkout of `e86fac109`:

```bash
git apply --check G1-gill-chrome-guard.patch   # OK
git apply --check G2-dist-smoke-astro-test.patch # OK
```

## G1 — `gill-canonical-chrome-guard.js`

| state | result |
|---|---|
| before patch | `❌` ×6 (theme toggle, `data-fc-action="theme"`, `theme-icon-sun`, `theme-icon-moon`, `r="4.5"`, moon path) + gear missing → **exit 1** |
| after patch | 23/23 ✅ → **exit 0** |

With `node_modules` installed (Node 22.23.4), the **whole** `npm run engine:guard` was run with the
patch applied: `engine:contracts` + `gill:chrome:guard` + `engine:sweep` → **exit 0**
(`Static relationship panel contract: 9/9 passed`, `Unified navigation engine sweep completed`).

Dead-code check after the patch: `grep -n "mobGillThemeBtn\|theme-glyph"` on
`GillSeriesMobileBar.astro` → no hits; the surviving `syncGillThemeSegment` work (sepia attribute
on `[data-gill-v16]`, `aria-pressed` on `[data-gill-theme-btn]`) is unchanged. `git apply --check`
clean on `e86fac109`; the patch was reverted afterwards and `git status` is clean.

## G2 — `dist-smoke-audit.js` / `data/route-profiles/dev-astro-test.json`

- `node --check scripts/dist-smoke-audit.js` → OK after the patch.
- The removed entry is gone from `BASE_ROUTES`; the two remaining `dev/astro-test` mentions are
  the `PRODUCTION_LIKE` safety net at `:202-203` (kept deliberately).
- The orphaned profile is deleted by the patch.
- **Live run (Node 22.23.4, full build):** plain `npm run strangler:build` (no `dist/dev/`), then
  `node scripts/dist-smoke-audit.js --no-build`:
  - before patch → **exit 1**, all failures on `/dev/astro-test/` (404, canonical empty, h1
    missing, noindex missing, 404 console error);
  - after patch → **exit 0**, "dist smoke passed — representative strangler output is healthy".

The `PRODUCTION_LIKE` mode was already green before and after (the route is filtered out there by
design). The patch is reverted afterwards; `git status` clean.

## 4. Combined run — Gill B′ + G1 + G2 together

All three patches applied to `e86fac109` at once and the full gate set re-run on the resulting
production-like build (`floating-cluster.css?v=ef65a8d2`), all exit 0:

| gate | result |
|---|---|
| `gill-canonical-chrome-guard.js` | ✅ 23/23 |
| `css-layer-validator --single` | ✅ 523/524, layered 10.2% |
| `css-layer-baselines-contract-test.js` | ✅ 15 groups |
| `cache-bust.js` (read-only) | ✅ synchronized |
| `gill:mobile-layout:audit` | ✅ passed |
| `gill:mobile-play:smoke` | ✅ passed |
| `overlay:browser:test` | ✅ 9/9 |
| `dist-smoke-audit --no-build` (plain) | ✅ passed |
| `dist-smoke-audit --no-build --production-like` | ✅ passed |
| `page-ownership:dist:production-like` | ✅ passed |
| `sw:dist:audit` | ✅ passed |
| live page (`site.mjs`, 320/390/430 × light/dark) | ✅ handle 48×28, `::before` 40×4, steps 44×44, A+/A− 105/100, Escape/outside close, 0 errors |

The packages are independent (different files) and mutually compatible. Product tree restored
clean afterwards.

## Sandbox artifacts

`/tmp/g1.patch`, `/tmp/g1b.patch`, `/tmp/g2.patch`, `/tmp/bprime-full.patch` (same content as the
committed patches); `/tmp/dsa.bak`; `/tmp/verify/{site-results.json,site-all.json,site-pristine.json}`.
