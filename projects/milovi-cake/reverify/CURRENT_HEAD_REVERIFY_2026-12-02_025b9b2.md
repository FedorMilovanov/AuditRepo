# Current Head Reverify — Milovi Cake (`025b9b2`; predecessor `c02678a`)

## Project
- Project: `milovi-cake`
- Source repo: `FedorMilovanov/Milovi_Cake`
- Current HEAD SHA: `025b9b241c0d51156157f54f7f65320918dc7179`
- Audited anchor: `FedorMilovanov/Milovi_Cake@025b9b241c0d51156157f54f7f65320918dc7179` (current `main`, merged PR `#200`), with predecessor `c02678ae8229ccae88116e71231e2d97c0748b7b` retained for exact comparison
- Evidence anchor: local Chromium/Playwright and CDP accessibility-tree renders of the exact current checkout on `/` and all 14 suburb catalog pages, plus predecessor Product Pages deployment `8230687652`
- Source commits: Product `025b9b241c0d51156157f54f7f65320918dc7179`; VCM `8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`; AuditRepo base `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Artifact identity: Product `js/main.js` SHA-256 `5228900af38543c87ac41cb67d5a5ffbc375aede446af38071c62a9d356414c6`; current 15-route probe SHA-256 `973cde678a54454e1175e1917c5e813e3e2d444c3c22f77f62fa3e412f5a69bf`; current probe script SHA-256 `4c9a49bbaa37fcb630d2bc988ee8a3afd8bcf65a307cfbe824edd03385de2756`
- Live snapshot: `https://milovicake.ru/js/main.js` fetched 2026-12-02; successful exact-SHA Pages deployment recorded separately
- Date: `2026-12-02`
- Verifier: SABLE (`../verification/2026-12-02-sable-current-head/REPORT.md` and `../incoming/SABLE/2026-12-02/REPORT.md`)
- Signal class: Product + control-plane + historical
- Semantic owner and overlap check: Product `js/main.js` catalog renderer; Product PR `#200` is merged and did not repair this sink; Product `#100` remains the performance owner; KESTREL `#622` is open at `acbfb294` and ARGENT `#621` is closed/withdrawn

## Compared against

- verified ledger: `../verified/MASTER_BUG_MATRIX.md`, `../verified/MATRIX_ID_ALIASES.json`, `../verified/CLOSURE_LEDGER.md`
- previous same-day exact-head record: `CURRENT_HEAD_REVERIFY_2026-12-02_c02678a.md`
- previous earlier record: `CURRENT_HEAD_REVERIFY_2026-11-21_8c67865.md`
- current intake: `../incoming/SABLE/2026-12-02/`
- source/runtime: exact Product checkout and VCM `main@8b6f94b1`

## Status changes

| Work ID | Previous status | Proof state | Current status | W1–W6 evidence used | Claim boundary |
|---|---|---|---|---|---|
| `MC-CATALOG-ATTR-ESCAPE-001` | absent | `FAIL` | `current-confirmed-for-work` | W1 + W2 + W3 + W4 + W6: exact quoted product name and unescaped `alt`/`aria-label` interpolation at merged `025b9b2`; 15/15 routes have 3 truncated alts + 2 truncated arrow names + 5 stray attributes; independent CDP accessibility tree confirms 45 truncated image names + 30 truncated arrow names; exact-current Pages deployment `8234699753` and CI live-release/transport-smoke succeed | Exact current-head local rendered DOM/AX plus exact deployment/CI association; SABLE direct production DOM unconfirmed; not XSS |
| `MC-MOBILE-PERF-BUDGET-001` | narrowed residual | `UNPROVEN` for closure; `PASS` for retaining the residual | `still-confirmed` | W3 + W6: A/B `46932555667` completed `success`, artifact `15635893547` exists, but all three ZIP download attempts failed with `EOF`; owner reports TBT improvement while explicitly preserving open LCP/p75 boundaries; local unthrottled diagnostics are non-causal | No SABLE-verified performance closure/regression/CrUX/production field claim; owner acceptance boundary unchanged |

## Current disposition

- direct current defect: `MC-CATALOG-ATTR-ESCAPE-001`, one bounded row only;
- narrowed residual: `MC-MOBILE-PERF-BUDGET-001`, unchanged;
- retired/alias IDs remain retired/aliased and are not double-counted;
- PR `#200` is merged as the current Product head; it changed scroll/dock behavior and asset revisions, not the catalog attribute boundary;
- Product deployment `8234699753` for exact `025b9b2` reached `success` at `2026-12-02T18:41:28Z`; deploy run `46935923316` and its live-release/transport-smoke job succeeded. SABLE direct production fetch still failed (`SSL_ERROR_SYSCALL`), so production rendered DOM remains unobserved; no outage is inferred;
- KESTREL Telegram duality is intentional Product contract behavior; categorical VK absence claims are narrowed by current VCM CLI/modules/runbooks and historical accepted writes; no current standing Milovi VK scheduler or new provider write authority is claimed;
- ARGENT `#621` is closed/withdrawn and is not current peer verification.
- CALIPER `#623` is open at `3d28576a`; SABLE corroborates its pre-choice consent-state mechanism only, does not admit its privacy/CRO/grammar/revision-gate/polish candidates, and does not count it as SABLE peer verification.
- A fresh-profile CDP accessibility-tree capture independently confirms the truncated accessible names on all 15 routes; this is another evidence angle, not another agent’s peer acceptance, a screen-reader transcript, or production rendered DOM.

Detailed evidence, limitations, reproduction and repair boundaries: `../verification/2026-12-02-sable-current-head/REPORT.md`.

## Evidence continuity

The earlier `CURRENT_HEAD_REVERIFY_2026-12-02_c02678a.md` remains the exact predecessor record. It is not rewritten as if it had tested the merged head. This record captures the subsequent exact current-head recheck after Product PR `#200` merged. Current raw probes, source excerpts, hashes, merged state and deployment boundary are under `../incoming/SABLE/2026-12-02/evidence/current-025b9b2/`.
