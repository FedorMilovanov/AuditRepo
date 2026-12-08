# Arena Capability Release — 2026-12-01 archive

**Status:** release archive. Not mandatory reading. The sole copy-ready universal instruction is [`references/ARENA_CORE_PROMPT.md`](../../references/ARENA_CORE_PROMPT.md); [`references/ARENA_AGENT_MASTER_PROMPT.md`](../../references/ARENA_AGENT_MASTER_PROMPT.md) is a reference-only capability guide. The claims index is [`references/CAPABILITY_MATRIX.md`](../../references/CAPABILITY_MATRIX.md). This directory holds the evidence and the release-pass provenance behind them.

## What is here

- `INDEPENDENT_VERIFICATION.md` — every claim re-executed (or deliberately not re-executed and why) during the final release pass, 2026-12-01, in a fresh sandbox, with exact commands and observed output.
- `RELEASE_DISPOSITION.md` — what was preserved/removed/corrected, per researcher session, during the release merge; the single place that records the four researchers' contributions.

## What is NOT here (and where it lives)

- Researcher chat history and working files (`FIELD_MANUAL.md`, `CAPABILITY_MATRIX.md` proposals, `FINAL_REPORT.md`, appendices 1–18, ~80 KB dossiers) live in the research sessions themselves and in the PR #602 conversation (`https://github.com/FedorMilovanov/AuditRepo/pull/602`). The master prompt and modules cite those comments by their `issuecomment-` anchors; the archive does not duplicate them.
- `google_drive/` and `reports/` in the repository root are **not** part of this release and remain out of scope pending owner decision.

## Claim boundary

Everything in this directory is dated 2026-12-01 and `SESSION-SPECIFIC`. It establishes that these operations ran on that date on that instance class. It does not establish platform properties; recheck before reuse; do not cite this directory as proof that any other instance behaves the same way.
