# MASTER BUG MATRIX — mp3telegrambot

> SSOT for current verified necessary work only. Current Product code, branches, CI and runtime remain owned by `FedorMilovanov/mp3telegrambot`.

## Current state

| Field | Value |
|---|---:|
| Active work units | **3** |
| Direct current defects | **2** |
| Verified necessary improvements | **0** |
| Narrowed residuals | **1** |
| System verification lanes | **0** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 2

| ID | Current problem | Closure boundary | Evidence |
|---|---|---|---|
| `MP3-LOCK-FILELOCK-VULN-001` | **OPEN — verified on Product `main@ff6c731b` (2026-12-30 wave-14; open fix candidate [`PR #501`](https://github.com/FedorMilovanov/mp3telegrambot/pull/501)).** `requirements-lock.txt:26` pins vulnerable `filelock==4.2.5`, while `requirements.txt` specifies no `filelock>=4.3.0,<5.0.0` floor. Scheduled `Dependency audit` (`.github/workflows/dependency-audit.yml` -> `tools/audit_requirements_lock.py`) failed twice consecutively on `main@ff6c731b` ([`52532405849`](https://github.com/FedorMilovanov/mp3telegrambot/actions/runs/52532405849), [`52315079004`](https://github.com/FedorMilovanov/mp3telegrambot/actions/runs/52315079004)) at `Fail on known vulnerabilities in the resolved lock`. | Pin `filelock>=4.3.0,<5.0.0` (e.g. `4.3.0`) in `requirements.txt` and `requirements-lock.txt`, add floor/lock regressions, and pass `Dependency audit` (`tools/audit_requirements_lock.py`) on resulting `main`. | [`wave 14`](../verification/2026-12-30-wave14-mp3-main-ff6c731b-audit/REPORT.md) |
| `MP3-NAME-SPROUL-CANONICAL-001` | **OPEN — runtime-reproduced on Product `main@ff6c731b` (2026-12-30 wave-14; open fix candidate [`PR #500`](https://github.com/FedorMilovanov/mp3telegrambot/pull/500)).** `core/prompts.py` instructs `'Р.Ч. Спрол'` / `'Спрол'` at `6` lines (`2336`, `2373`, `2375`, `2377`, `2380`, `2504`), and live execution of `core.person_names.normalize_person_names('Р.Ч. Спрол')` returns `'Р. Ч. Спрол'` (wrong surname) because `("Р. Ч. Спрол", "Р. Ч. Спроул")` (`core/person_names.py:11`) runs before initials spacing polish (`:107`). | Update `core/prompts.py` to canonical `'Р. Ч. Спроул'` / `'Спроул'` and move/add `("Р.Ч. Спрол", "Р. Ч. Спроул")` in `core/person_names.py` so both spaced and unspaced variants normalize to `'Р. Ч. Спроул'`, backed by regression tests. | [`wave 14`](../verification/2026-12-30-wave14-mp3-main-ff6c731b-audit/REPORT.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 0

| ID | Needed implementation | Why | Evidence |
|---|---|---|---|

## NARROWED RESIDUALS — 1

| ID | Current residual | Next boundary | Evidence |
|---|---|---|---|
| `MP3-REFACTOR-CANARY-001` | Deterministic exact-head evidence strongly rejects a wholesale rollback, but current-SHA real-provider end-to-end behavior is not independently witnessed. | Reuse sanitized current-SHA production telemetry or run an operator-safe canary across Telegram, Local Bot API, media, provider, publication/delivery and restart boundaries. Never store credentials or user media here. | [`wave 1`](../verification/2026-10-29-wave-1-baseline/REPORT.md) |

## SYSTEM VERIFICATION LANES — 0

| ID | Verified work package | Next boundary | Evidence |
|---|---|---|---|

## OWNER DECISIONS — 0

| ID | Missing decision | Evidence |
|---|---|---|

## Current disposition

2026-12-30 (wave-14 exact-head reverify at Product `main@ff6c731b`): `MP3-LOCK-FILELOCK-VULN-001` and `MP3-NAME-SPROUL-CANONICAL-001` admitted as direct current defects (`1 → 3` active work units: `2` direct + `0` improvements + `1` residual `MP3-REFACTOR-CANARY-001`). See [`wave 14`](../verification/2026-12-30-wave14-mp3-main-ff6c731b-audit/REPORT.md).

2026-11-27: nine previously active engineering rows retired after current-source reconciliation at Product `0ad3cd4a` and source/test/CI proof of the corrective chain; see [closure ledger](CLOSURE_LEDGER.md#2026-11-27--current-source-reconciliation-of-nine-repaired-roots). The latest successful full CI was `b137382a`, with only two documentation paths changed afterward. The remaining real-provider canary is not proven by this deterministic evidence.


The recent refactor is not a rollback candidate on available evidence. Product mutation must remain collision-aware because another agent is active; re-read current Product heads and owners before every repair or merge decision.