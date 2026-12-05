# SABLE current-head verification — Milovi Cake — 2026-12-02

## Meta

- Project: `milovi-cake`
- Source repo: `FedorMilovanov/Milovi_Cake`
- Verifier/Agent: SABLE (self-verification of this bounded package; independent peer verification remains required where the intake contract asks for it)
- Date: 2026-12-02
- Evidence anchor: `FedorMilovanov/Milovi_Cake@025b9b241c0d51156157f54f7f65320918dc7179` and exact-SHA 15-route Chromium/CDP accessibility probes of that clean checkout; predecessor `c02678ae8229ccae88116e71231e2d97c0748b7b` remains recorded as the earlier audit/deployment anchor
- Source commits: Product `025b9b241c0d51156157f54f7f65320918dc7179` (current `main` after merged PR `#200`); VCM `8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`; AuditRepo base `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Artifact identity: Product `js/main.js` SHA-256 `5228900af38543c87ac41cb67d5a5ffbc375aede446af38071c62a9d356414c6`; current DOM probe SHA-256 `973cde678a54454e1175e1917c5e813e3e2d444c3c22f77f62fa3e412f5a69bf`; current probe script SHA-256 `4c9a49bbaa37fcb630d2bc988ee8a3afd8bcf65a307cfbe824edd03385de2756`; Product Pages deployment `8230687652` (`c02678a` predecessor)
- Live snapshot: `https://milovicake.ru/js/main.js` fetched 2026-12-02 at the predecessor boundary; not a current rendered-DOM witness
- Signal class: Product + control-plane + historical
- Proof state: `FAIL` for the new defect; `UNPROVEN` for production rendered DOM and performance closure
- Claim boundary: exact current-head local browser/source proof plus successful current-head deployment and CI live-release/transport-smoke; SABLE direct production rendering remains unobserved; no field-performance claim
- Preservation boundary: Product remains unmodified; one existing narrowed residual remains; Telegram and VK boundaries remain intact
- Semantic owner: Product `js/main.js` catalog rendering; AuditRepo owns admission and matrix counters

## Verdicts

| Work ID | Previous status | Proof state | Current status | W1–W6 evidence used | Claim boundary |
|---|---|---|---|---|---|
| `MC-CATALOG-ATTR-ESCAPE-001` | absent / new candidate | `FAIL` | `current-confirmed-for-work` (one direct defect row) | W1 DOM accessibility/attribute census + W2 exact source + W3 exact-current-SHA Pages deployment `8234699753` and CI live-release/transport-smoke + W4 Chromium/CDP AX 15/15 routes at current `025b9b2` + W6 merge and false-green test history | Local rendered DOM/AX on exact current Product head and exact-current deployment/CI association; SABLE direct production rendered DOM unconfirmed; no XSS claim |
| `MC-MOBILE-PERF-BUDGET-001` | narrowed residual | `UNPROVEN` for closure; `PASS` for continued need to preserve the row | `still-confirmed`, narrowed | W3 run/artifact metadata + W6 prior exact-head evidence and owner issue; raw artifact unreadable in three attempts; owner reports TBT improvement but keeps LCP/p75 boundary | No SABLE-verified performance closure or regression; owner acceptance boundary unchanged |
| `MC-WEBKIT-RESILIENCE-001` | retired | `N/A` | remains retired | W6 alias/closure ledger | Not reopened by this package |
| `MC-LIGHTHOUSE-TBT-DIVERGENCE-001` | alias of `MC-MOBILE-PERF-BUDGET-001` | `N/A` | remains alias | W6 alias registry | Not counted separately |

## W1 — Surface witness

On `/` and all 14 suburb catalog pages, product id `5` renders:

- three `IMG` alts as `Пирожное ` instead of `Пирожное "Павлова"`;
- two carousel `BUTTON` aria-labels as `Предыдущее фото — Пирожное ` / `Следующее фото — Пирожное ` (the source prefix is `Пирожное`; observed truncation is after the first quote);
- one empty stray attribute named `Павлова""` on each of those three images and two buttons — five per route, 75 total;
- correct visible `h3#name-5` text `Пирожное "Павлова"` as the control.

Current raw runtime records: `../incoming/SABLE/2026-12-02/evidence/current-025b9b2/pavlova-escape-probe.json`, `malformed-cart-probe.json`, and `ax-tree-summary.json`; predecessor `c02678a` records remain alongside them under `evidence/`. At exact merged head `025b9b2`, both DOM and independent computed-accessibility-tree captures found 45 truncated image alts/names and 30 truncated arrow names across the same 15 routes, with 75 malformed DOM attributes and 15 correct visible headings.

## W2 — Source witness

At current Product `025b9b2` and identically at `c02678a`:

- `js/main.js:255` defines the quoted name;
- `js/main.js:285` interpolates `p.name` into `alt="${p.name}"` without escaping;
- `js/main.js:289-290` interpolates it into two `aria-label` values without escaping;
- `js/main.js:480` repeats the unescaped `variant.name` pattern in a variant `alt` sink;
- current `js/main.js` SHA-256 is `5228900af38543c87ac41cb67d5a5ffbc375aede446af38071c62a9d356414c6` (the predecessor hash was `4bd8d7db…ca93`).

Product PR `#200` was merged at `2026-12-02T17:52:20Z` as `025b9b241c0d51156157f54f7f65320918dc7179`. Its exact head and the merged `main` produce byte-identical `js/main.js` (both SHA-256 `5228900a…414c6`), and the catalog/escape lines above are unchanged from `c02678a`. The merged PR did not repair this defect.

## W3 — Artifact/control-plane witness

Product Pages deployment `8230687652` for predecessor `c02678ae8229ccae88116e71231e2d97c0748b7b`, ref `main`, reached terminal `success` at `2026-12-02T15:49:36Z`. The same-day fetch of `https://milovicake.ru/js/main.js` contained the quoted name and unescaped interpolation.

Current Product Pages deployment `8234699753` for exact head `025b9b241c0d51156157f54f7f65320918dc7179` reached `success` at `2026-12-02T18:41:28Z`. Deploy run `46935923316` completed `success`; its `Prove live release, smoke production, notify IndexNow` job succeeded at `18:42:23Z`, and Repository hygiene `46935923309` also succeeded. This is current-head deployment/control-plane and CI live-release/transport-smoke proof.

It is not SABLE direct production rendering. A post-deployment curl at `18:47:52Z` failed with `SSL_ERROR_SYSCALL` (`evidence/current-025b9b2/production-live-fetch-attempt.err`), and earlier Chromium navigation failed with `net::ERR_CONNECTION_CLOSED`. Neither is treated as an outage proof. The exact-head local DOM/AX evidence and exact-current deployment/CI evidence therefore remain distinct from production rendered DOM.

## W4 — Browser/runtime witness and reproduction

- Runtime: Chromium `153.0.8010.0`, Playwright `1.64.1`, mobile `390×844`, `isMobile + hasTouch`
- Origin: `http://localhost:8091`, clean detached read-only Product worktree at exact head `025b9b2`; earlier origin `8090` served predecessor `c02678a`
- Routes: `/` and all 14 suburb pages at each exact head
- Current probe: `../incoming/SABLE/2026-12-02/evidence/current-025b9b2/pavlova_escape_probe.mjs`; raw result `pavlova-escape-probe.json`
- Independent angle: `../incoming/SABLE/2026-12-02/evidence/current-025b9b2/ax_cdp_probe.mjs` used CDP `Accessibility.getFullAXTree` plus a DOM cross-check in fresh browser profiles with no consent pre-seed. The compact relevant-name summary is committed; the 204,808-byte full-tree raw capture stayed outside the compact packet and its SHA-256 is recorded in `current-025b9b2/ax-tree-summary.json`. Computed AX names confirmed the same 45 truncated image names, 30 truncated arrow names, 75 malformed DOM attributes, and 15 correct visible headings.
- Result: deterministic counts in the current DOM and independent AX-tree captures; no dependence on third-party galleries, analytics, or production network

A current-head representative malformed-attribute scan (`current-025b9b2/malformed-cart-probe.json`) called `addToCart(5,{})` and checked the whole document: five malformed attributes on each of `/` and `/prigorody/gatchina/`, and none on `/gallery/`, `/svadebnye-torty/` or `/meringue-roll/`. The latter three routes had no hydrated `#card-5`; the scan does not claim a cart-wide fix or failure. This was not an open-cart visual inspection, order submission, or full cart test; it did not demonstrate script execution. Static first-party data and the observed token boundaries support accessibility/DOM-integrity classification, not a security-XSS classification.

## W5 — Lifecycle/root-cause witness

The vulnerable interpolation is not introduced by Product PR `#200`: line history shows the unescaped `alt="${p.name}"` in the extracted `js/main.js` at `be708bb`, through later carousel/accessibility changes, through the PR candidate and into merged head `025b9b2`. The current suburb Pavlova regression test (`tests/landing-smoke.spec.js:1612-1631`) verifies URL, visible text, image `naturalWidth`, and absence of page errors; it never asserts the image alt, button accessible name, or attribute-name set. This explains the false-green persistence.

A bounded repair should cover the shared attribute boundary and add a discriminating attribute-integrity assertion, rather than special-casing one product name or claiming a site-wide sanitizer is necessary.

## W6 — History / overlap witness

- KESTREL PR `#622` remains an open overlapping intake at latest snapshot `acbfb294ca88f581d8c0cbb61bb4995214c59cb2` (earlier comparison `db1ef381`); its Telegram duality is disproved by Product contract tests, and its categorical VK absence claims are narrowed by current VCM sources. Its “no website defect” result is superseded only for this specific attribute boundary.
- ARGENT PR `#621` is closed and withdrawn with zero net files. Historical waves `17feaeb` and `c40685b` remain collision evidence only; they are not independent peer verification of this package and do not prove production DOM or performance closure.
- Product issue `#100` remains the existing narrowed performance residual. A/B `46932555667` completed `success`; artifact ZIP retrieval failed three times with `EOF`, so SABLE did not inspect raw results. The owner's latest issue comment reports 8/8 TBT pair improvements and merged PR `#200`, while explicitly retaining open LCP/field-p75 boundaries.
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
