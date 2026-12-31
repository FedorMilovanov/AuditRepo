# Current-main Atlas gate recheck

This is a read-only executable recheck of the existing canonical row `GBS-ATLAS-LABEL-MARKER-COLLISIONS-AND-GATE-UNWIRED`. It updates governance; it is not a Product change and it does not claim browser, live-route, or owner acceptance.

- **AuditRepo main at audit:** `c2da9a3d9beaba4fd66b5fb5614fab75013b5b19`
- **Product main at audit:** `6bc57ac44278699898bb8bca739a5b6462beefb1`
- **Product source:** an archive of the exact Product `origin/main`; no Product worktree or branch was modified.
- **Runtime:** Node `v22.22.3`; no Chromium/Chrome executable was installed, so no browser result is claimed.
- **Durable machine-readable receipt:** [`evidence/atlas-current-main.json`](evidence/atlas-current-main.json).

## Executable result

`node scripts/atlas-gate.js <slug>` was run for every canonical `karty/<slug>/route.json` on Product `main@6bc57ac44278699898bb8bca739a5b6462beefb1`.

| Map | Places | Gate | Dot-overlap pairs | Decoration-clash pairs | Independent pile classification |
|---|---:|---|---:|---:|---:|
| `avraam` | 22 | PASS | 0 | 0 | 0 / 0 |
| `early-church` | 11 | FAIL (3 marker pairs) | 3 | 0 | 3 / 0 |
| `ishod` | 11 | PASS | 0 | 0 | 0 / 0 |
| `maccabim` | 12 | FAIL (3 marker pairs) | 1 | 2 | 3 / 0 |
| `melachim` | 17 | FAIL (7 marker pairs) | 3 | 4 | 7 / 0 |
| `nachalo` | 9 | PASS | 0 | 0 | 0 / 0 |
| `pavel` | 10 | PASS | 0 | 0 | 0 / 0 |
| `revelation` | 7 | PASS | 0 | 0 | 0 / 0 |
| `shoftim` | 12 | FAIL (4 marker pairs) | 1 | 3 | 4 / 0 |
| `shvatim` | 18 | FAIL (1 marker pairs) | 0 | 1 | 1 / 0 |
| `yeshua` | 15 | FAIL (25 marker pairs) | 19 | 6 | 25 / 0 |

The direct gate result is **5/11 PASS and 6/11 FAIL at G2**. The six red maps contain **43 marker pairs: 27 `dot-overlap` and 16 `decoration-clash`** under the current structural model. G1, G4, G6, G7, G5a and all embedded contract legs reported green for the runs; only the per-map G2 result made those six invocations red.

## Important classification boundary

The independent `node scripts/atlas-marker-pile-audit.mjs --check` result is **PASS: 43 intentional, 0 unintentional piles**. The same `labelBox` geometry says there are **0 label↔label, 0 label↔marker, 0 clipped-label, and 0 safe-area findings** in this structural pass. Therefore the current evidence proves a **structural G2 policy mismatch / unresolved intentional-pile handling**, not that all 43 marker-centre pairs are already user-visible label defects.

Four close pairs have no explicit `labelAnchor` or `leader` on either member and must not be silently waived by the future policy:

- `melachim`: `shechem_kings × samaria` (`d=10.6`), `megiddo_kings × jezreel` (`d=15.5`)
- `shoftim`: `timnah × sorek` (`d=8.1`)
- `yeshua`: `nazareth × nain` (`d=10.3`)

They need either explicit intent metadata plus a validated layout/tap proof, or a real placement/label repair. The remaining intentional piles have explicit anchor/leader separation according to the independent audit.

## CI and route-scope decision

The current `.github/workflows/map-archaeology-source-registry.yml` has an `atlas-gate.js` **syntax check** and runs `atlas-gate-enrich-contract-test.js`, but contains no live `node scripts/atlas-gate.js <slug>` execution (`live_gate_execution_lines=[]`). The separate `atlas-placement-browser-contract.mjs` dynamically inventories all route fixtures, but mounts them on the shared `/karty/ishod/` host; this source-scope fact is not a native browser run and does not prove every live `/karty/<slug>/` page.

## Disposition and engineering decision

- **Existing row stays OPEN; no new ID, closure, retirement, or arithmetic change.**
- Treat the six red G2 results as a reproducible current-main gate failure until Product defines the intentional-pile policy.
- Product should split the policy explicitly: preserve historically co-located places only with a machine-readable intent/allowlist and non-overlapping labels plus cycle-tap proof; keep unannotated close pairs red until annotated or repaired.
- Wire the per-map `atlas-gate.js` invocation across all 11 maps into CI, then add native-route browser coverage separately. Do not substitute the shared fixture contract for native-route acceptance.

The matrix and closure ledger now carry this boundary; `MATRIX_ID_ALIASES.json` is unchanged because the canonical disposition is unchanged.
