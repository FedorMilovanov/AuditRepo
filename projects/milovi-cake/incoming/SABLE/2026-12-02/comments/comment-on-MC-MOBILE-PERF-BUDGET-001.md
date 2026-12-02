# Comment on MC-MOBILE-PERF-BUDGET-001 — preserve narrowed residual; A/B artifact unreadable

- Target report/finding: `MC-MOBILE-PERF-BUDGET-001` (owner tracker `Milovi_Cake#100`)
- Evidence angle added: control-plane status and bounded negative evidence only
- My evidence anchor: A/B run `46932555667`, head `91da12c82f4e0dc9de1a1b344d8ce756c26c90d8`, artifact `15635893547`; Product current head `025b9b241c0d51156157f54f7f65320918dc7179` (merged PR `#200`)
- Result: same open residual; no narrowing toward closure and no regression claim

## Observation

The `Lighthouse trace` workflow completed with `conclusion: success` at `2026-12-02T17:40:09Z` and exposed one artifact, `paired-pr200-46932555667-1` (`75,829,520` bytes). Three ZIP retrieval attempts, including `gh run download`, failed with an upstream Azure blob-storage `EOF` (latest sanitized error: `evidence/current-025b9b2/ab100-artifact-download-third-attempt.err`). The artifact contents were never inspected.

The owner's `2026-12-02T17:52:40Z` issue comment reports TBT improvement in 8/8 pairs, home median `326.976→282.308 ms` and Pushkin `320.745→268.398 ms`, while explicitly keeping `#100` open and disclaiming field p75 and stable simulated LCP acceptance (`evidence/current-025b9b2/owner-issue100-latest-comment.json`). Those are owner-reported values; SABLE's raw artifact remains unread after three `EOF` failures.

Therefore:

- workflow `success` is control-plane metadata, not proof of owner budget compliance;
- the artifact's existence, name and size do not supply LCP/TBT values to this verifier;
- owner-reported TBT improvements do not erase the open LCP/field-p75 boundary;
- no `#100` closure, independent performance improvement proof or performance regression may be inferred from this package.

SABLE's local unthrottled baseline/no-`main.js` diagnostics (`evidence/ab100-local-diagnostic.json`) are likewise non-causal. They do not emulate the owner's cold mobile production gate, and omitting `main.js` changes the page's behavior/feature set, so the difference cannot identify a production bottleneck or authorize a threshold/UI change.

## Disposition

Keep `MC-MOBILE-PERF-BUDGET-001` as one narrowed residual. Do not alter its acceptance boundary. A future verifier may read the A/B artifact if it becomes retrievable, or use a fresh exact-head artifact with a clear production/CI identity; only then should the row be narrowed or closed.

- Recommended result: preserve open residual; no MASTER counter change attributable to performance
- What this evidence does not prove: SABLE-inspected raw A/B contents, production field CrUX p75, stable simulated LCP acceptance, causal main-thread ownership, or a SABLE-verified performance closure after merged PR `#200`
