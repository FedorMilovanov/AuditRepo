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

## Sandbox artifacts

`/tmp/g1.patch`, `/tmp/g2.patch` (same content as the committed patches); `/tmp/dsa.bak`.
