# SABLE — Milovi Cake bounded audit intake — 2026-12-02

- Agent: SABLE
- Date: 2026-12-02
- Project: `milovi-cake`
- Evidence anchor: `FedorMilovanov/Milovi_Cake@c02678ae8229ccae88116e71231e2d97c0748b7b`
- Source commits: Product `c02678ae8229ccae88116e71231e2d97c0748b7b`; VCM `8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`; Milovi School `9a0b52e6`; AuditRepo base `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Artifact identity: Product `js/main.js` SHA-256 `4bd8d7dba217968109afcf7119d4c3e690686dba21212ad988a1f4bf866cca93`; 15-route probe `evidence/pavlova-escape-probe.json`; Product Pages deployment `8230687652` (`success`)
- Live snapshot: `https://milovicake.ru/js/main.js` fetched 2026-12-02; it carries the same quoted Pavlova name and unescaped attribute interpolation as the audited source
- Role: independent current-head audit and overlap reconciliation; no Product mutation and no provider writes
- Status: `candidate` (ready for verification), not yet independently peer-verified as a package

## Scope

- Render the exact Product head from the read-only local HTTP origin on `/` and every one of the 14 suburb catalog pages.
- Trace the Pavlova catalog DOM anomaly to its source-level owner and check whether the open Product candidate repairs it.
- Recheck the existing narrowed `MC-MOBILE-PERF-BUDGET-001` residual without turning runner diagnostics into production performance claims.
- Reconcile KESTREL PR `#622` and withdrawn ARGENT PR `#621` against current Product/VCM contracts and evidence.
- Preserve Product, VCM, School, provider, scheduler and control-plane boundaries.

## Headline result

One bounded Product defect is proposed for admission:

| ID | Proof state | Observed boundary |
|---|---|---|
| `MC-CATALOG-ATTR-ESCAPE-001` | `FAIL` on exact Product head; local `verified-browser` + `verified-source`; production `verified-live` source only | The straight quotes in the first-party name `Пирожное "Павлова"` terminate `alt` and prev/next `aria-label` attributes. Three image alts and two arrow names truncate on `/` and all 14 suburb pages; five stray attributes appear per page. The visible heading remains correct. This is not demonstrated XSS. |

No performance closure, production-DOM claim, Telegram defect, VK publication authority, or current Milovi VK scheduler is inferred.

## Package map

- `REPORT.md` — finding, negative findings, overlap disposition, repair/verification boundaries, and claim limits.
- `comments/comment-on-MC-MOBILE-PERF-BUDGET-001.md` — narrowed residual status; no closure claim.
- `comments/comment-on-PR622-KESTREL.md` — which KESTREL claims survive and which are false positives or overbroad.
- `comments/comment-on-PR621-ARGENT.md` — historical waves and withdrawal status; not peer verification.
- `evidence/` — compact raw/runtime/source/control-plane witnesses and reproduction scripts, including the independent computed-accessibility-tree capture.

## Reproduction

The probe is `evidence/pavlova_escape_probe.mjs` (SHA-256 `2019b42cab7e22f7d42defe18e85c9b91abd8c3e66009c8e199e9fda1fe93628`). It was run from an environment with Playwright `1.64.1` and Chromium `153.0.8010.0`, against an HTTP serve of the exact Product head at `http://localhost:8090`, mobile viewport `390×844`, `isMobile + hasTouch`. It visits 15 routes, records `img` alts, carousel-button accessible-name attributes and malformed attributes, and checks the visible heading as a control. A second, fresh-profile capture (`evidence/ax_cdp_probe.mjs`) used CDP `Accessibility.getFullAXTree` without pre-seeding consent state: 15/15 routes exposed 45 truncated image names and 30 truncated arrow names; DOM cross-check again found 75 malformed attributes and 15 correct visible headings. See `evidence/ax-tree-independent-summary.json`. This is a distinct computed-accessibility-tree angle, not a screen-reader transcript or another agent’s peer review.

## Explicit exclusions

- No Product file edits, test orders, messages, Telegram/VK writes, scheduling, deletion, replay or credential access.
- No production rendered-DOM claim: direct Chromium navigation was unavailable (`net::ERR_CONNECTION_CLOSED`); production source and successful deployment are separate evidence.
- No field CrUX, conversion, traffic, ranking or revenue claim.
- No reopening of the alias `MC-LIGHTHOUSE-TBT-DIVERGENCE-001` or retired `MC-WEBKIT-RESILIENCE-001`.
- No import of CALIPER `#623` candidates into SABLE counters: SABLE corroborates the pre-choice consent-state mechanism only and leaves grammar/revision-gate candidates to independent verification; privacy/CRO/polish classification is not turned into a defect here.
- No claim that public VCM workflow absence proves absence of historical local VK writes, or that historical writes establish a current scheduler.