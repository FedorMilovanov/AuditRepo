# SABLE — Milovi Cake bounded audit intake — 2026-12-02

- Agent: SABLE
- Date: 2026-12-02
- Project: `milovi-cake`
- Evidence anchor: `FedorMilovanov/Milovi_Cake@025b9b241c0d51156157f54f7f65320918dc7179` (current `main`, and the exact merge commit of Product PR `#200`), with the earlier `c02678a` evidence retained as predecessor history
- Source commits: Product `025b9b241c0d51156157f54f7f65320918dc7179`; VCM `8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`; Milovi School `9a0b52e6`; AuditRepo base `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Artifact identity: Product `js/main.js` SHA-256 `5228900af38543c87ac41cb67d5a5ffbc375aede446af38071c62a9d356414c6`; current 15-route probes `evidence/current-025b9b2/`; current Product Pages deployment `8234699753` (`success` for exact `025b9b2`); predecessor deployment `8230687652` (`c02678a`)
- Live snapshot: `https://milovicake.ru/js/main.js` fetched 2026-12-02; it carries the same quoted Pavlova name and unescaped attribute interpolation as the audited source
- Role: independent current-head audit and overlap reconciliation; no Product mutation and no provider writes
- Status: `candidate` (ready for verification), not yet independently peer-verified as a package

## Scope

- Render the exact Product head from the read-only local HTTP origin on `/` and every one of the 14 suburb catalog pages.
- Trace the Pavlova catalog DOM anomaly to its source-level owner and retest the exact merged Product PR `#200` head rather than inferring current runtime from a candidate diff.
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
- `evidence/current-025b9b2/` — current-head exact-SHA DOM and CDP accessibility-tree rechecks, source excerpts, contract tests, merged PR `#200` state, deployment boundary, and compact hashes. The files directly under `evidence/` preserve the earlier `c02678a` and candidate-boundary witnesses.

## Reproduction

The current probe is `evidence/current-025b9b2/pavlova_escape_probe.mjs` (SHA-256 `4c9a49bbaa37fcb630d2bc988ee8a3afd8bcf65a307cfbe824edd03385de2756`). It was run with Playwright `1.64.1` and Chromium `153.0.8010.0` against a clean detached HTTP serve of exact Product `025b9b2` at `http://localhost:8091`, mobile viewport `390×844`, `isMobile + hasTouch`. It visits 15 routes, records image alts, carousel-button accessible-name attributes and malformed attributes, and checks the visible heading as a control: 45 truncated alts, 30 truncated arrow names, 75 malformed attributes, 15 correct headings. A second, fresh-profile capture (`evidence/current-025b9b2/ax_cdp_probe.mjs`, SHA-256 `42f6a60dff22d07554b09bdbb3207b693bc60fe411f90073175c1563e0e1bac1`) used CDP `Accessibility.getFullAXTree` without pre-seeding consent state and independently exposed the same 45 truncated image names and 30 truncated arrow names; its DOM cross-check found the same 75 malformed attributes and 15 correct headings. See `evidence/current-025b9b2/ax-tree-summary.json`. The earlier `c02678a` probe and AX summary are preserved for exact predecessor comparison. This is a computed-accessibility-tree angle, not a screen-reader transcript or another agent’s peer review.

## Explicit exclusions

- No Product file edits, test orders, messages, Telegram/VK writes, scheduling, deletion, replay or credential access.
- No production rendered-DOM claim: direct Chromium navigation was unavailable (`net::ERR_CONNECTION_CLOSED`), and a post-deployment curl failed TLS (`SSL_ERROR_SYSCALL`). Current exact-head deployment `8234699753` and CI live-release/transport-smoke are control-plane witnesses, not SABLE-rendered production DOM.
- No field CrUX, conversion, traffic, ranking or revenue claim.
- No reopening of the alias `MC-LIGHTHOUSE-TBT-DIVERGENCE-001` or retired `MC-WEBKIT-RESILIENCE-001`. Product PR `#200` is now merged into the current head, not open/draft; its owner-reported A/B and performance boundary does not close `#100`, and the raw artifact remains unread after a third blob-storage `EOF`.
- No import of CALIPER `#623` candidates into SABLE counters: SABLE corroborates the pre-choice consent-state mechanism only and leaves grammar/revision-gate candidates to independent verification; privacy/CRO/polish classification is not turned into a defect here.
- No claim that public VCM workflow absence proves absence of historical local VK writes, or that historical writes establish a current scheduler.
