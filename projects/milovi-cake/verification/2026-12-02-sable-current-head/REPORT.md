# SABLE current-head verification — Milovi Cake — 2026-12-02

## Meta

- Project: `milovi-cake`
- Source repo: `FedorMilovanov/Milovi_Cake`
- Verifier/Agent: SABLE (self-verification of this bounded package; independent peer verification remains required where the intake contract asks for it)
- Date: 2026-12-02
- Evidence anchor: `FedorMilovanov/Milovi_Cake@c02678ae8229ccae88116e71231e2d97c0748b7b` and the 15-route Chromium probe of that exact checkout
- Source commits: Product `c02678ae8229ccae88116e71231e2d97c0748b7b`; VCM `8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`; AuditRepo base `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Artifact identity: Product `js/main.js` SHA-256 `4bd8d7dba217968109afcf7119d4c3e690686dba21212ad988a1f4bf866cca93`; probe SHA-256 `2e50434a9910cde4eb8c7ad99ae9569fc5d6f66e94714cf5db7993866fe8a589`; Product Pages deployment `8230687652`
- Live snapshot: `https://milovicake.ru/js/main.js` fetched 2026-12-02
- Signal class: Product + control-plane + historical
- Proof state: `FAIL` for the new defect; `UNPROVEN` for production rendered DOM and performance closure
- Claim boundary: current local browser/source proof and production-source association; no direct production-DOM or field-performance claim
- Preservation boundary: Product remains unmodified; one existing narrowed residual remains; Telegram and VK boundaries remain intact
- Semantic owner: Product `js/main.js` catalog rendering; AuditRepo owns admission and matrix counters

## Verdicts

| Work ID | Previous status | Proof state | Current status | W1–W6 evidence used | Claim boundary |
|---|---|---|---|---|---|
| `MC-CATALOG-ATTR-ESCAPE-001` | absent / new candidate | `FAIL` | `current-confirmed-for-work` (proposed for one direct defect row) | W1 DOM accessibility/attribute census + W2 exact source + W3 exact-SHA Pages deployment + W4 Chromium 15/15 routes + W6 interpolation and false-green test history | Local rendered DOM on exact Product head; production association by successful exact-SHA deployment and same served JS; no production rendered DOM claim, no XSS claim |
| `MC-MOBILE-PERF-BUDGET-001` | narrowed residual | `UNPROVEN` for closure; `PASS` for continued need to preserve the row | `still-confirmed`, narrowed | W3 run/artifact metadata + W6 prior exact-head evidence and owner issue; unreadable artifact is a negative/access result | A/B artifact could not be downloaded/read; local unthrottled diagnostics are non-causal; no performance closure or regression |
| `MC-WEBKIT-RESILIENCE-001` | retired | `N/A` | remains retired | W6 alias/closure ledger | Not reopened by this package |
| `MC-LIGHTHOUSE-TBT-DIVERGENCE-001` | alias of `MC-MOBILE-PERF-BUDGET-001` | `N/A` | remains alias | W6 alias registry | Not counted separately |

## W1 — Surface witness

On `/` and all 14 suburb catalog pages, product id `5` renders:

- three `IMG` alts as `Пирожное ` instead of `Пирожное "Павлова"`;
- two carousel `BUTTON` aria-labels as `Предыдущее фото — Пирожное ` / `Следующее фото — Пирожное ` (the source prefix is `Пирожное`; observed truncation is after the first quote);
- one empty stray attribute named `Павлова""` on each of those three images and two buttons — five per route, 75 total;
- correct visible `h3#name-5` text `Пирожное "Павлова"` as the control.

Raw runtime records: `../incoming/SABLE/2026-12-02/evidence/pavlova-escape-probe.json` and `all-suburbs-pavlova-console.json`. The independent computed-accessibility-tree summary (`../incoming/SABLE/2026-12-02/evidence/ax-tree-independent-summary.json`) confirms the accessible-name impact directly: 45 truncated image names and 30 truncated arrow names across the same 15 routes, with 75 malformed DOM attributes and 15 correct visible headings.

## W2 — Source witness

At Product `c02678a`:

- `js/main.js:255` defines the quoted name;
- `js/main.js:285` interpolates `p.name` into `alt="${p.name}"` without escaping;
- `js/main.js:289-290` interpolates it into two `aria-label` values without escaping;
- `js/main.js:480` repeats the unescaped `variant.name` pattern in a variant `alt` sink;
- `js/main.js` SHA-256 is `4bd8d7dba217968109afcf7119d4c3e690686dba21212ad988a1f4bf866cca93`.

Open Product PR `#200` at exact head `39d1a4a59a58ae17e75d34f1661b11f426117b14` still has `name:'Пирожное "Павлова"'`, `alt="${p.name}"`, and both aria-label interpolations. It is not a repair owner for this finding.

## W3 — Artifact/control-plane witness

Product Pages deployment `8230687652` for `c02678ae8229ccae88116e71231e2d97c0748b7b`, ref `main`, reached terminal `success` at `2026-12-02T15:49:36Z`. The same-day fetch of `https://milovicake.ru/js/main.js` contains the quoted name and unescaped interpolation.

This supports source-level production association. It does not satisfy a production-rendered witness: direct Chromium navigation failed with `net::ERR_CONNECTION_CLOSED`, and curl failed TLS; neither is treated as an outage proof.

## W4 — Browser/runtime witness and reproduction

- Runtime: Chromium `153.0.8010.0`, Playwright `1.64.1`, mobile `390×844`, `isMobile + hasTouch`
- Origin: `http://localhost:8090`, read-only Product clone at the exact head
- Routes: `/` and all 14 suburb pages; two independent captures, 15/15 and 14/14 suburb coverage
- Probe: `../incoming/SABLE/2026-12-02/evidence/pavlova_escape_probe.mjs`
- Independent angle: `../incoming/SABLE/2026-12-02/evidence/ax_cdp_probe.mjs` used CDP `Accessibility.getFullAXTree` plus a DOM cross-check in fresh browser profiles with no consent pre-seed. The full relevant-name summary is committed; the 204,808-byte raw full-tree capture stayed outside the compact packet. Computed AX names confirmed the same 45 truncated image names, 30 truncated arrow names, 75 malformed DOM attributes, and 15 correct visible headings.
- Result: deterministic counts in the DOM captures and the independent AX-tree capture; no dependence on third-party galleries, analytics, or production network

A separate representative malformed-attribute scan called `addToCart(5,{})` and checked the whole document: the same five malformed attributes persisted on `/` and `/prigorody/gatchina/`, while `/gallery/`, `/svadebnye-torty/` and `/meringue-roll/` had no hydrated `#card-5` and no malformed attribute names. This was not an open-cart visual inspection, order submission, or full cart test; it did not demonstrate script execution. Static first-party data and the observed token boundaries support accessibility/DOM-integrity classification, not a security-XSS classification.

## W5 — Lifecycle/root-cause witness

The vulnerable interpolation is not introduced by Product PR `#200`: line history shows the unescaped `alt="${p.name}"` in the extracted `js/main.js` at `be708bb`, through later carousel/accessibility changes, to the current head and open candidate. The current suburb Pavlova regression test (`tests/landing-smoke.spec.js:1612-1631`) verifies URL, visible text, image `naturalWidth`, and absence of page errors; it never asserts the image alt, button accessible name, or attribute-name set. This explains the false-green persistence.

A bounded repair should cover the shared attribute boundary and add a discriminating attribute-integrity assertion, rather than special-casing one product name or claiming a site-wide sanitizer is necessary.

## W6 — History / overlap witness

- KESTREL PR `#622` remains an open overlapping intake at `db1ef381`; its Telegram duality is disproved by Product contract tests, and its categorical VK absence claims are narrowed by current VCM sources. Its “no website defect” result is superseded only for this specific attribute boundary.
- ARGENT PR `#621` is closed and withdrawn with zero net files. Historical waves `17feaeb` and `c40685b` remain collision evidence only; they are not independent peer verification of this package and do not prove production DOM or performance closure.
- Product issue `#100` remains the existing narrowed performance residual. A/B `46932555667` completed `success` but artifact ZIP retrieval failed twice with `EOF`; no result was inspected.
- Product issue `#792` in VCM is VK; VCM `#809` is Telegram-only. Historical VK writes are not current scheduler evidence or new write authority.
- CALIPER PR `#623` is open at `3d28576a` with five candidates and no MASTER mutation. SABLE corroborates only the pre-choice `denied` mechanism and consent overlay/body-lock surface; it does not convert privacy wording or CRO blocking into a defect and does not independently claim CALIPER's grammar or revision-gate candidates. They remain independent and are not peer verification of SABLE.

## Admission decision

Admit exactly one direct current defect:

- `MC-CATALOG-ATTR-ESCAPE-001` — `current-confirmed-for-work`, bounded Product accessibility/DOM-integrity defect, with the evidence and repair boundary above.

Preserve exactly one narrowed residual:

- `MC-MOBILE-PERF-BUDGET-001` — unchanged acceptance boundary and owner issue; no performance conclusion from the unreadable artifact.

Expected resulting MASTER counters: `2` active work units = `1` direct current defect + `1` narrowed residual. No new verified necessary improvement, system verification lane, owner decision, alias, retirement, or closed row is introduced. CALIPER's independent candidates are explicitly excluded from these counters.

## Independent verification still required

This package has multiple independent *evidence angles*, including DOM, source, deployment, and a computed accessibility tree, not a second agent's acceptance. It does not claim that KESTREL or ARGENT reviewed SABLE. A later independent verifier should reproduce the attribute census on the current head and inspect the Product repair when one exists; high-risk security/rights/performance claims are deliberately not made, so a broad multi-agent wave is not required for this bounded local defect.