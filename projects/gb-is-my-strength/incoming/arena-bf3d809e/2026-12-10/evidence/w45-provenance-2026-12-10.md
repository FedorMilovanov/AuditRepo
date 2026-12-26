# W45 provenance check — single-gesture witness (2026-12-10)

**Agent:** arena-bf3d809e · **Question:** PR #734 (AuditRepo, open) §5 says historical W45 SHA `51476ba113334aace87885ecb4151bde58c2bd3f` was reachable only via former branch head `716560175be9f51f120527c79ac2acc2f22e2eb9` before squash, and "retained-ref ancestry must be independently verified or restored by authorized integrator". Is the content lost?

**Answer: NO — content landed in Product main via squash merge; provenance preserved.**

## Checks (read-only GitHub API + local blobless clone)
1. `gh api repos/FedorMilovanov/gb-is-my-strength/commits/51476ba1…` → reachable object; 2026-12-09T17:27:57Z; message `test(genealogy): require one verified gesture to open a relation inspector` ("Closes the last acceptance item of #2479: the single-gesture browser witness from #2447 comment 7464860755"). Files touched: **only** `scripts/genealogy-browser-contract.mjs`.
2. `gh api …/commits/716560175be9f51f120527c79ac2acc2f22e2eb9` → reachable object (2026-12-10T07:34:00Z).
3. Product main at `850a1ca48` contains squash merge `87d00bc91` — PR **#2519** ("[#2479] Genealogy: close residual acceptance (Luke refs, pair-set equality, spouse evidence, single-gesture witness)"). #2519 is therefore **merged** (the G09 issue #2520 text "draft/mergeable=false" predates this).
4. Content check — main version of `scripts/genealogy-browser-contract.mjs` contains the W45 acceptance:
   - line 833: `// A single user gesture must be enough. Locator clicks and retry loops can mask…`
   - lines 1006–1028: `pressEdgeExactlyOnce(page, reviewedEdge, 'Abraham-Isaac single gesture')`, `pressEdgeExactlyOnce(page, pendingEdge, 'Adam-Seth single gesture')`, negative witnesses (`the relation inspector was already open before the single gesture`; `the single gesture on a pending relation produced reviewed evidence`).

## Disposition
- Classification: **KEEP** (already in main). No RECOVER/salvage lane needed; do not recreate a writer branch for it.
- Recommendation to PR #734 integrator: replace the "must be independently verified or restored" blocker wording with: "content landed in `87d00bc91` (#2519 squash); pre-squash provenance `51476ba1` reachable; main file carries the single-gesture contract".
- The G09 acceptance path (#2520) can rely on the single-gesture witness for L2 inspector returns.
