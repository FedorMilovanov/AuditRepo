> **Successor boundary:** This is the preserved same-day `c02678a` record. The later exact merged-head recheck is `CURRENT_HEAD_REVERIFY_2026-12-02_025b9b2.md`; no claim here is retroactively upgraded to current-head or production-DOM evidence.

# Current Head Reverify — Milovi Cake (`c02678a`)

## Project
- Project: `milovi-cake`
- Source repo: `FedorMilovanov/Milovi_Cake`
- Current HEAD SHA: `c02678ae8229ccae88116e71231e2d97c0748b7b`
- Audited anchor: `FedorMilovanov/Milovi_Cake@c02678ae8229ccae88116e71231e2d97c0748b7b`
- Evidence anchor: local Chromium/Playwright render of that exact checkout on `/` and all 14 suburb catalog pages, plus Product Pages deployment `8230687652`
- Source commits: Product `c02678ae8229ccae88116e71231e2d97c0748b7b`; VCM `8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`; AuditRepo base `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Artifact identity: Product `js/main.js` SHA-256 `4bd8d7dba217968109afcf7119d4c3e690686dba21212ad988a1f4bf866cca93`; 15-route probe SHA-256 `2e50434a9910cde4eb8c7ad99ae9569fc5d6f66e94714cf5db7993866fe8a589`
- Live snapshot: `https://milovicake.ru/js/main.js` fetched 2026-12-02; successful exact-SHA Pages deployment recorded separately
- Date: `2026-12-02`
- Verifier: SABLE (`../verification/2026-12-02-sable-current-head/REPORT.md` and `../incoming/SABLE/2026-12-02/REPORT.md`)
- Signal class: Product + control-plane + historical
- Semantic owner and overlap check: Product `js/main.js` catalog renderer; Product PR `#200` does not own a repair; Product `#100` remains the performance owner; KESTREL `#622` is open evidence-only and ARGENT `#621` is closed/withdrawn

## Compared against

- verified ledger: `../verified/MASTER_BUG_MATRIX.md`, `../verified/MATRIX_ID_ALIASES.json`, `../verified/CLOSURE_LEDGER.md`
- previous current-head record: `CURRENT_HEAD_REVERIFY_2026-11-21_8c67865.md`
- current intake: `../incoming/SABLE/2026-12-02/`
- source/runtime: exact Product checkout and VCM `main@8b6f94b1`

## Status changes

| Work ID | Previous status | Proof state | Current status | W1–W6 evidence used | Claim boundary |
|---|---|---|---|---|---|
| `MC-CATALOG-ATTR-ESCAPE-001` | absent | `FAIL` | `current-confirmed-for-work` | W1 + W2 + W3 + W4 + W6: exact quoted product name and unescaped `alt`/`aria-label` interpolation; 15/15 routes have 3 truncated alts + 2 truncated arrow names + 5 stray attributes; independent CDP accessibility tree confirms 45 truncated image names + 30 truncated arrow names; exact-SHA Pages deployment success and same live JS source | Local rendered DOM of the exact Product head; production source association only; not XSS, not direct production DOM |
| `MC-MOBILE-PERF-BUDGET-001` | narrowed residual | `UNPROVEN` for closure; `PASS` for retaining the residual | `still-confirmed` | W3 + W6: A/B `46932555667` completed `success`, artifact `15635893547` exists, but both ZIP downloads failed with `EOF`; local unthrottled diagnostics are non-causal | No performance closure/regression/CrUX/production field claim; owner acceptance boundary unchanged |

## Current disposition

- direct current defect: `MC-CATALOG-ATTR-ESCAPE-001`, one bounded row only;
- narrowed residual: `MC-MOBILE-PERF-BUDGET-001`, unchanged;
- retired/alias IDs remain retired/aliased and are not double-counted;
- production rendered DOM remains unobserved due sandbox network failure; no outage is inferred;
- KESTREL Telegram duality is intentional Product contract behavior; categorical VK absence claims are narrowed by current VCM CLI/modules/runbooks and historical accepted writes; no current standing Milovi VK scheduler or new provider write authority is claimed;
- ARGENT `#621` is closed/withdrawn and is not current peer verification.
- CALIPER `#623` is open at `3d28576a`; SABLE corroborates its pre-choice consent-state mechanism only, does not admit its privacy/CRO/grammar/revision-gate/polish candidates, and does not count it as SABLE peer verification.
- A fresh-profile CDP accessibility-tree capture independently confirms the truncated accessible names on all 15 routes; this is another evidence angle, not another agent’s peer acceptance, a screen-reader transcript, or production rendered DOM.

Detailed evidence, limitations, reproduction and repair boundaries: `../verification/2026-12-02-sable-current-head/REPORT.md`.
