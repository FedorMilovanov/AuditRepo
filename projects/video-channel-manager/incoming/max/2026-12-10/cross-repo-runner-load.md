# Cross-repository GitHub Actions load — read-only snapshot

**Observation window:** 2026-12-10, approximately 06:30 UTC  
**Method:** read-only Actions API query across all 18 repositories returned by the connected GitHub account; then fetched job lists for each in-progress run. No workflow was dispatched, rerun, cancelled or modified.

## Active jobs observed outside VCM

| Repository | Active jobs | In-progress runs | Run IDs |
|---|---:|---:|---|
| TheLegendaryPoet | 11 | 9 | 48481615463, 48481615394, 48476089624, 48476089463, 48475235375, 48475235431, 48475235359, 48472807156, 48472807303 |
| gb-is-my-strength | 3 | 3 | 48477406587, 48477406530, 48477046905 |
| Milovi_Cake | 1 | 1 | 48484704682 |
| DeepMovieReview | 1 | 1 | 48479524981 |
| **Total** | **16** | **14** | |

The other 14 repositories in the connected account returned no in-progress workflow runs in this snapshot.

### TheLegendaryPoet long-polling jobs

Workflow: [`.github/workflows/merge-certification.yml`](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/main/.github/workflows/merge-certification.yml)  
Polling implementation: [`scripts/wait-for-workflow-certification.mjs`](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/main/scripts/wait-for-workflow-certification.mjs)  
Lane contract: [`docs/merge-certification.json`](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/main/docs/merge-certification.json)

Six of the 11 active TheLegendaryPoet jobs were explicit wait/observe jobs. The implementation starts separate Ubuntu runner jobs, polls the Actions API and sleeps between requests:

| Lane | Poll timeout | Poll interval |
|---|---:|---:|
| Hall Pushkin offline exhibit | 7,200 s | 20 s |
| Hall Pushkin visual remediation | 8,400 s | 20 s |
| Hall web runtime proof | 5,400 s | 15 s |
| Brand painted contrast | 10,200 s | 20 s |
| Site browser release | 8,400 s | 20 s |

The active jobs included:
- Run 48481615394: painted-contrast wait and full browser-QA wait.
- Run 48476089463: full browser-QA wait.
- Run 48475235359: Hall offline wait and full browser-QA wait.
- Run 48472807303: full browser-QA wait.

These are long-lived runner consumers, not instantaneous event subscriptions. The remaining five TheLegendaryPoet active jobs were actual browser, offline-exhibit or brand-audit work.

### Other active jobs

- GB: Print Paper Contract, production-like Deploy Candidate build, Visual Parity pixel-diff.
- Milovi Cake: Cake Sanity browser QA.
- DeepMovieReview: Swift CodeQL native test harness.

## VCM queue at the same observation window

VCM had four queued workflow runs across PR #1221 and #1222 and no in-progress runs in the repo-scoped query. One earlier PR #1221 CI run subsequently started and failed a single Ruff formatting check; that formatting was fixed in a later head. This demonstrates that queue state can change and that one snapshot is not sufficient to infer cause.

## Interpretation

- **Proven:** 16 jobs were actively consuming runners in other repositories; six active TheLegendaryPoet jobs were long-polling exact-head certification.
- **Strongly consistent:** cross-repository activity materially contributes to VCM's runner wait. If the account uses a 20-concurrent-job cap, 16 active jobs leaves only four slots, consistent with the VCM queued runs.
- **Not proven:** the connected GitHub account's actual plan/concurrency cap, or that the cap was exactly saturated at this instant. No billing-plan evidence or explicit runner-queue reason was available.
- **Scope:** this is a VCM diagnostic only. No changes were made to TheLegendaryPoet, GB, Milovi Cake or DeepMovieReview. A separate owner-authorized audit is needed before changing their workflows.

## Second observation

A follow-up read-only query of TheLegendaryPoet at approximately 06:35 UTC found 8 in-progress runs and **9 active jobs** (down from 11):
- Five remaining jobs were explicit long-polling certification jobs.
- Four were actual brand/browser work.
- One earlier Hall offline-exhibit run had completed.

If the previously observed GB (3), Milovi Cake (1) and DeepMovieReview (1) jobs remained active, the cross-repo total at this second observation was approximately 14 jobs. This confirms the load is transient and falling, while the long-polling jobs remain material runner consumers.
