# PROBIT — Milovi School intake, 2026-12-02

| Field | Value |
|---|---|
| Project | milovi-school |
| Source repo | FedorMilovanov/Milovi_School |
| Agent | PROBIT (independent auditor) |
| Date | 2026-12-02 |
| Audited anchor | `9a0b52e6bcfda5635694b83cf2ec88150b7901e6` |
| Live snapshot | `https://french.milovicake.ru/release.json` -> same SHA (production == audited anchor) |

Scope: read-only. The site could not be built (Node v22.22.3 vs `engines: >=22.23.4`),
so all conclusions are source/static plus live-page reads. Findings are in `REPORT.md`.
No Product change and no provider write was made.

## Post-anchor recheck

`Milovi_School main` is still `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`
(2026-11-28T10:11:07Z) — the School findings are at the current head, not a stale one.
