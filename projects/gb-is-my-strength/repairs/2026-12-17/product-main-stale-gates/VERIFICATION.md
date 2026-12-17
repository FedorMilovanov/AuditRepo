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

Also re-run with the patch applied: `npm run engine:contracts` → **exit 0**.
`npm run engine:sweep` could not run in the audit clone (requires `node_modules`, absent) — it is
not affected by the patch (it does not read the guard or the mobile bar).

Dead-code check after the patch: `grep -n "mobGillThemeBtn\|theme-glyph"` on
`GillSeriesMobileBar.astro` → no hits; the surviving `syncGillThemeSegment` work (sepia attribute
on `[data-gill-v16]`, `aria-pressed` on `[data-gill-theme-btn]`) is unchanged. `git apply --check`
clean on `e86fac109`; the patch was reverted afterwards and `git status` is clean.

## G2 — `dist-smoke-audit.js` / `data/route-profiles/dev-astro-test.json`

- `node --check scripts/dist-smoke-audit.js` → OK after the patch.
- The removed entry is gone from `BASE_ROUTES`; the two remaining `dev/astro-test` mentions are
  the `PRODUCTION_LIKE` safety net at `:202-203` (kept deliberately).
- The orphaned profile is deleted by the patch.
- **Not run:** `npm run strangler:smoke` — it invokes `npm run strangler:build` (Astro build,
  requires Node ≥ 22.23.4; audit clone has 22.22.3 and no `node_modules`/`dist`). The claim
  "smoke is green after the patch" is therefore **not** verified here; the change is the minimal
  removal of the only reference that produces the 404, and `scripts/dist-publication-audit.js:344`
  already tolerates the route as absent.

## Sandbox artifacts

`/tmp/g1.patch`, `/tmp/g2.patch` (same content as the committed patches); `/tmp/dsa.bak`.
