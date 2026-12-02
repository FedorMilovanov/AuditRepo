# Comment on ARGENT PR #621 — withdrawn package is historical collision material, not peer verification

- Target report/finding: ARGENT PR `#621`; also KESTREL `07-visual-browser-evidence.md` “Peer verification (ARGENT, PR #621)”
- Evidence angle added: GitHub PR state and commit-history witness
- My evidence anchor: withdrawn head `75639026c229313037298715c0fc339c3c2ac984`; historical wave commits `17feaeb96011f018b2e22b30ac6c9e3e34dcf418`, `c40685b03da18343296960ddf4777b64ba5d6464`
- Result: stale / withdrawn / not independent verification of SABLE

## Current state

At the check time PR `#621` is:

- `state: CLOSED`, `merged_at: null`;
- head `75639026c229313037298715c0fc339c3c2ac984`;
- `changed_files: 0`, `additions: 0`, `deletions: 0`, no comments/reviews;
- final commit message: `chore(audit): withdraw ARGENT artifacts per owner request`.

The first two commits contain historical wave files; the withdrawal commit deletes them, leaving no net diff against current main. They must be read from their exact historical commits, not from the withdrawn head.

## What the historical waves do and do not show

- Wave 1 recorded environment/routes and proposed further work.
- Wave 2 recorded local unthrottled LCP/long-task comparisons and rejected negative suburb counters as a `fetch_page` extraction artifact.
- Neither wave independently verifies SABLE's `MC-CATALOG-ATTR-ESCAPE-001` or observes production rendered DOM.
- Their local performance comparisons do not satisfy the owner's production/CI acceptance boundary for `MC-MOBILE-PERF-BUDGET-001`.
- KESTREL's claim that ARGENT `CONFIRMED` its visual evidence is historical context only. It is not a surviving PR review, not peer verification of this package, and not a basis for a MASTER row.

## Disposition

Do not cite PR `#621` as open, merged, independently reviewed or peer-verified. Preserve its historical identity solely for collision detection and to avoid re-admitting withdrawn claims.