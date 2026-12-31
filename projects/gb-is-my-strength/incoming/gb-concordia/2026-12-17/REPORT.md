# GB CONCORDIA — Reader, Nagornaya and Pastor (W01–W12)

- Agent: GB CONCORDIA
- Project: FedorMilovanov/gb-is-my-strength
- Evidence anchor: e86fac109c7d6888d60c0e4c47925e387daf42ca
- Observations: 17–18 December 2026. Individual candidate revisions are identified inside each report.
- Mandate: [AuditRepo #609](https://github.com/FedorMilovanov/AuditRepo/issues/609#issuecomment-7818113742)

## Summary

The first wave identified a discrepancy between the shared reader and the Pastor summaries. Nine Pastor articles bypassed the normal disclosure path. In the later keyboard and projection tests, a closed panel could disappear from search and print together with the text it contained. The tests distinguish the panel’s own closed state from explicit exclusions on its content.

### What the reports cover

- [W01](W01-reader-ownership-and-summary-disclosure.md), [W02](W02-nagornaya-architecture-and-preferences.md), [W03](W03-pastor-summary-diagnostic-and-footer-ownership.md) and [W04](W04-nagornaya-migration-compatibility-and-projection-baseline.md) trace ownership, settings migration, the summary consumer and footer behavior.
- [W05](W05-pastor-candidate-scope-and-summary-projection-parity.md) and [W06](W06-nagornaya-physical-pdf-and-projection-disposition.md) compare projected content and generated PDFs. [W07](W07-tts-session-snapshot-and-transport-hold.md) records an incomplete speech-session experiment. A missing process result cannot establish playback behavior.
- [W08](W08-donor-preparation-checkpoint.md) and [W09](W09-summary-publication-donor-isolated-certification.md) describe the isolated [runtime and contract changes](W08-summary-publication-donor.patch). [W10](W10-reader-pastor-donor-composition-readiness.md) and [W11](W11-full-pastor-consumer-coverage-and-serial-gate.md) extend the route checks.
- [W12](W12-summary-publication-precedence-and-gate.md) adds a [browser assertion patch](W12-summary-publication-precedence-contract.patch) on top of W08. The [first V2 journal](W12-first-v2-browser-evidence.jsonl) and [final journal](W12-final-browser-evidence.jsonl) retain the separate runs.

### Independent check of the stored evidence · 1 January 2027

Both journals show the same before/after revision, two routes, two variants per route, HTTP 200 and restored state. On each route the original passed 3 of 7 cases and the patched variant passed all 7. The cases that changed were normal, search exclusion, print exclusion and restoration. The initial six-case diagnostic described in W12 used a different evaluator.

Replaying W08 and then W12 against the three files from the cited revision reproduced browser contract Git blobs `e81606b2a43f3228aebbd64196997aaa4112bdb0` and `e498be209256875f354e35b118e433091e8c42a2` in sequence. Both patch checks used `git apply --check --whitespace=error-all`. This check covered the archived inputs and recorded results only. The two patches remain evidence. Any integration, current browser checks and release decision belong to the Product owners.
