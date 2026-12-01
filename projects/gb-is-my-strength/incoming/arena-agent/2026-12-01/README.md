# wave 8 intake — reading order

1. `REPORT.md` — the report (start here).
2. `comments/` — two comments on admitted rows (research-scaffold, dateline slots).
3. `proposals/ledger-wording.md` — proposed ledger text for four new observations + one extension.
4. `evidence/measure_wave8.py` — single reproduction script (stdlib only).
5. `artifacts/measure-output.json` — the dump every figure in the report is read from.
6. `RECONCILIATION.md` — dedup/reconciliation with the four overlapping peer PRs (owner commission in #613).
7. `SELF_AUDIT.md` — mandatory post-publication self-check: identity, push verification, threads read, overlaps, corrections.
8. `ADMISSION_HANDOFF.md` — final handoff: existing MASTER row / owner decision, one next owner and a closure criterion per item.

Evidence anchor: Product main SHA `b3b054c3126a1f15f3a4107764127584c44932c0` (2026-11-30T22:07:51Z, merged as #2407), production-like `dist/` at build exit 0.

**AuditRepo side of the anchor (does not move):** the intake was first published at `1055064`, the reconciliation at `0dfe195`, the admission handoff at `144856b8`; later commits on `arena/d27f8683-auditrepo` are corrections to the same package. The branch tip SHA is deliberately **not** written here, because a self-referential tip would be stale on every commit.

**Scope of the anchor:** every number in this intake is read from the built artifact at that Product SHA. No live-site claim is made (`gospod-bog.ru` was unreachable — TLS `SSL_ERROR_SYSCALL`). The Product checkout and `buildenv/dist` were lost in a sandbox recreation after the audit, so `evidence/measure_wave8.py` is **not re-run** in later revisions; figures are verifiable from the committed `artifacts/measure-output.json`. Two Product source facts were re-verified later through the GitHub contents API rather than a browser or a checkout, in line with the API-first rule in `LOCAL_EXECUTION_RESOURCE_PROTOCOL.md` §1.1.
