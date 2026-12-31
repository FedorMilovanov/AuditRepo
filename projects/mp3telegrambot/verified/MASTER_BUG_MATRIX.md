# MASTER BUG MATRIX — mp3telegrambot

> SSOT for current verified necessary work only. Current Product code, branches, CI and runtime remain owned by `FedorMilovanov/mp3telegrambot`.

## Current state

| Field | Value |
|---|---:|
| Active work units | **4** |
| Direct current defects | **3** |
| Verified necessary improvements | **0** |
| Narrowed residuals | **1** |
| System verification lanes | **0** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 3

| ID | Current problem | Closure boundary | Evidence |
|---|---|---|---|
| `MP3-LOCK-FILELOCK-VULN-001` | **OPEN — verified on Product `main@ff6c731b` (2026-12-30 wave-14; open fix candidate [`PR #501`](https://github.com/FedorMilovanov/mp3telegrambot/pull/501)).** `requirements-lock.txt:26` pins vulnerable `filelock==4.2.5` (`30` PyPI advisories fixed in `4.3.0`), while `requirements.txt` specifies no `filelock>=4.3.0,<5.0.0` floor. Scheduled `Dependency audit` (`.github/workflows/dependency-audit.yml` -> `tools/audit_requirements_lock.py`) keeps failing daily on `main@ff6c731b` (`52532405849`, `52315079004`, `52104289801`, `51942904610`, `51783960175`). | Pin `filelock>=4.3.0,<5.0.0` (e.g. `4.3.0`) in `requirements.txt` and `requirements-lock.txt`, add floor/lock regressions, and pass `Dependency audit` (`tools/audit_requirements_lock.py`) together with `MP3-LOCK-PILLOW-ADVISORY-001`. | [`wave 14`](../verification/2026-12-30-wave14-mp3-main-ff6c731b-audit/REPORT.md) · [`wave 18`](../verification/2026-12-30-wave18-mp3-main-ff6c731b-pillow-advisory-audit/REPORT.md) |
| `MP3-LOCK-PILLOW-ADVISORY-001` | **OPEN — verified on Product `main@ff6c731b` + `PR #501` (`52004868931`, 2026-12-30 wave-18).** `requirements-lock.txt:57` pins `Pillow==13.0.0`, which PyPI OSV reports under `GHSA-rr9w-vmjp-9cg9` (`CVE-2026-137940`, `ImageMath` `INT32_MIN / -1`, `fixed_in: []`). Because `tools/audit_requirements_lock.py` enforces `ALLOWED_ADVISORIES = {}`, `Dependency audit` and `Required PR Gate` STILL FAIL (`52004868931`) even on `PR #501` where `filelock==4.3.0` is fixed — blocking `PR #497` (`yt-dlp`), `PR #500` (`MP3-NAME-SPROUL-CANONICAL-001`), and `PR #501`. Exact repo scan confirms `0` `ImageMath` calls. | Upgrade `Pillow` once an upstream patch ships, or add a dated, justified `ALLOWED_ADVISORIES` entry for `GHSA-rr9w-vmjp-9cg9` in `tools/audit_requirements_lock.py` backed by the `ImageMath` non-usage invariant, restoring green `Dependency audit` on `main`. | [`wave 18`](../verification/2026-12-30-wave18-mp3-main-ff6c731b-pillow-advisory-audit/REPORT.md) |
| `MP3-NAME-SPROUL-CANONICAL-001` | **OPEN — runtime-reproduced on Product `main@ff6c731b` (2026-12-30 wave-14; open fix candidate [`PR #500`](https://github.com/FedorMilovanov/mp3telegrambot/pull/500), currently blocked on `Dependency audit`).** `core/prompts.py` instructs `'Р.Ч. Спрол'` / `'Спрол'` at `6` lines (`2336`, `2373`, `2375`, `2377`, `2380`, `2504`), and live execution of `core.person_names.normalize_person_names('Р.Ч. Спрол')` returns `'Р. Ч. Спрол'` (wrong surname) because `("Р. Ч. Спрол", "Р. Ч. Спроул")` (`core/person_names.py:11`) runs before initials spacing polish (`:107`). | Update `core/prompts.py` to canonical `'Р. Ч. Спроул'` / `'Спроул'` and move/add `("Р.Ч. Спрол", "Р. Ч. Спроул")` in `core/person_names.py` so both spaced and unspaced variants normalize to `'Р. Ч. Спроул'`, backed by regression tests. | [`wave 14`](../verification/2026-12-30-wave14-mp3-main-ff6c731b-audit/REPORT.md) · [`wave 18`](../verification/2026-12-30-wave18-mp3-main-ff6c731b-pillow-advisory-audit/REPORT.md) |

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

2026-12-30 (wave-18 exact-head & `PR #501` audit at Product `main@ff6c731b`): admitted `MP3-LOCK-PILLOW-ADVISORY-001` (`Pillow==13.0.0` `GHSA-rr9w-vmjp-9cg9` / `CVE-2026-137940`, `fixed_in: []`, blocking `PR #501`/`#500`/`#497` and daily `Dependency audit` despite `0` `ImageMath` calls); `3 → 4` active work units (`3` direct + `0` improvements + `1` residual `MP3-REFACTOR-CANARY-001`). See [`wave 18`](../verification/2026-12-30-wave18-mp3-main-ff6c731b-pillow-advisory-audit/REPORT.md).

2026-12-30 (wave-14 exact-head reverify at Product `main@ff6c731b`): `MP3-LOCK-FILELOCK-VULN-001` and `MP3-NAME-SPROUL-CANONICAL-001` admitted as direct current defects (`1 → 3` active work units: `2` direct + `0` improvements + `1` residual `MP3-REFACTOR-CANARY-001`). See [`wave 14`](../verification/2026-12-30-wave14-mp3-main-ff6c731b-audit/REPORT.md).

2026-11-27: nine previously active engineering rows retired after current-source reconciliation at Product `0ad3cd4a` and source/test/CI proof of the corrective chain; see [closure ledger](CLOSURE_LEDGER.md#2026-11-27--current-source-reconciliation-of-nine-repaired-roots). The latest successful full CI was `b137382a`, with only two documentation paths changed afterward. The remaining real-provider canary is not proven by this deterministic evidence.


The recent refactor is not a rollback candidate on available evidence. Product mutation must remain collision-aware because another agent is active; re-read current Product heads and owners before every repair or merge decision.