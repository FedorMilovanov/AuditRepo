# Arena Environment — Research Archive (2026-12-01, PR #602 research wave)

> **Archive status: historical evidence, not pre-task reading.** The authoritative baseline remains `ARENA_MAX_ENVIRONMENT_PROMPT.md` (PR #602); this branch only adds verified lookup/recipes alongside it: [`../../references/CAPABILITY_MATRIX.md`](../../references/CAPABILITY_MATRIX.md) and [`../../references/arena-runtime/`](../../references/arena-runtime/README.md). This directory preserves *how we know* — reconciliations, counterexamples, and the independent 5th-sandbox verification dossier — so future sessions can audit or re-verify claims without redoing the research.

- **Audited anchor (PR):** `FedorMilovanov/AuditRepo` PR **#602** (`docs/arena-browser-readiness`, HEAD `ecca7c167e79135574cb7aa25ecaf214cd6f6b79`), investigated 2026-11-30 → 2026-12-01 (172 issue comments, 5 reviews, 5 inline review comments through 2026-12-01T03:35:07Z).
- **Audited anchor (repo):** `main` @ `ddf48828015661414fd1c2a1c44776ca3fe5823f`; candidate branch `origin/arena/9bb850b5-auditrepo` @ `53afbf70891ebc991f710735d8227305d0a72072` (7 commits ahead of PR HEAD; **not merged**).
- **5th-sandbox session:** `arena/fda2ede7` (this branch) — all high-risk claims re-verified independently; results in [`INDEPENDENT_VERIFICATION_FDA2EDE7.md`](INDEPENDENT_VERIFICATION_FDA2EDE7.md).
- **Nothing in this archive is merged into the product code, dependencies, or any candidate branch.** Adoption/integration decisions remain with the repository owner.

## Contents

| File | What it is |
|---|---|
| [`FOUR_RESEARCHERS_TECHNICAL_AUDIT.md`](FOUR_RESEARCHERS_TECHNICAL_AUDIT.md) | Reconciliation of the four research tracks in the PR #602 thread, the K1–K11 capability-registry ledger, and what was promoted (and *not* promoted) into the master prompt/matrix. |
| [`NEGATIVE_RESULTS_AND_COUNTEREXAMPLES.md`](NEGATIVE_RESULTS_AND_COUNTEREXAMPLES.md) | Negative results, disproven assumptions and counterexample fixtures (the most reusable output of the wave). |
| [`INDEPENDENT_VERIFICATION_FDA2EDE7.md`](INDEPENDENT_VERIFICATION_FDA2EDE7.md) | 5th-sandbox independent verification dossier: exact environment, commands, measured values, positive/negative controls, and what was deliberately not re-run. |

## Evidence rules honored here

- Every claim carries a scope tag: `[V5]` 5th-sandbox replay · `[PEER]` PR #602 peer sessions (not re-run by `arena/fda2ede7`) · `[EXP]` expectation. Where peers disagreed with each other, both positions and the resolution are recorded — nothing was smoothed over.
- Comment IDs (`729…`) refer to PR #602 issue comments; SHAs refer to this repository.
- No secrets, tokens or personal data are included; fingerprints only where needed.
