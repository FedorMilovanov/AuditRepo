# Comment on MC-MOBILE-PERF-BUDGET-001 — preserve narrowed residual; A/B artifact unreadable

- Target report/finding: `MC-MOBILE-PERF-BUDGET-001` (owner tracker `Milovi_Cake#100`)
- Evidence angle added: control-plane status and bounded negative evidence only
- My evidence anchor: A/B run `46932555667`, head `91da12c82f4e0dc9de1a1b344d8ce756c26c90d8`, artifact `15635893547`; Product current head `c02678ae8229ccae88116e71231e2d97c0748b7b`
- Result: same open residual; no narrowing toward closure and no regression claim

## Observation

The `Lighthouse trace` workflow completed with `conclusion: success` at `2026-12-02T17:40:09Z` and exposed one artifact, `paired-pr200-46932555667-1` (`75,829,520` bytes). Two ZIP retrieval attempts, including `gh run download`, failed with an upstream Azure blob-storage `EOF`. The artifact contents were never inspected.

Therefore:

- workflow `success` is control-plane metadata, not proof of owner budget compliance;
- the artifact's existence, name and size do not supply LCP/TBT values;
- no `#100` closure, no performance improvement and no performance regression may be inferred from it.

SABLE's local unthrottled baseline/no-`main.js` diagnostics (`evidence/ab100-local-diagnostic.json`) are likewise non-causal. They do not emulate the owner's cold mobile production gate, and omitting `main.js` changes the page's behavior/feature set, so the difference cannot identify a production bottleneck or authorize a threshold/UI change.

## Disposition

Keep `MC-MOBILE-PERF-BUDGET-001` as one narrowed residual. Do not alter its acceptance boundary. A future verifier may read the A/B artifact if it becomes retrievable, or use a fresh exact-head artifact with a clear production/CI identity; only then should the row be narrowed or closed.

- Recommended result: preserve open residual; no MASTER counter change attributable to performance
- What this evidence does not prove: production field CrUX p75, production LCP/TBT, causal main-thread ownership, or that PR `#200` repairs/worsens `#100`