# MASTER BUG MATRIX — bible-bot

> SSOT for current verified necessary work only.
>
> The former Render control-plane root was closed by the Product owner on 2026-09-16. Its closure receipt remains in `CLOSURE_LEDGER.md` and the bounded reverify package; it is not retained as an active row.

## Current state

| Field | Value |
|---|---:|
| Active work units | **1** |
| Direct current defects | **1** |
| Verified necessary improvements | **0** |
| Narrowed residuals | **0** |
| System verification lanes | **0** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 1

| ID | Current problem | Boundary |
|---|---|---|
| `BB-LOCK-PILLOW-ADVISORY-001` | **OPEN — verified on Product `main@cff0708e71` (2026-12-30 wave-18).** `requirements.txt:6` and `constraints.txt:5` pin `Pillow==13.0.0`, which PyPI OSV reports under `GHSA-rr9w-vmjp-9cg9` (`CVE-2026-137940`, `ImageMath` `INT32_MIN / -1`, `fixed_in: []`; `0` `ImageMath` references in repo). Blocking CI workflow `.github/workflows/security-audit.yml` (`python -m pip_audit -r requirements.txt`) fails on current PRs (`PR #213`, run `52055268119`), while lacking a `schedule` trigger leaves `main@cff0708e71` with a stale green check from `2026-12-10`. | Upgrade `Pillow` once an upstream patch ships (or apply a policy-reviewed ignore/exception for `GHSA-rr9w-vmjp-9cg9` while `ImageMath` remains unused) and restore green `Security Audit / pip-audit` on `main`; add scheduled runs if continuous drift detection on `main` is required. Evidence: `../verification/2026-12-30-wave18-bb-main-cff0708e-security-audit/REPORT.md`. |

## VERIFIED NECESSARY IMPROVEMENTS — 0

| ID | Needed implementation | Why |
|---|---|---|

## NARROWED RESIDUALS — 0

| ID | Current residual |
|---|---|

## SYSTEM VERIFICATION LANES — 0

| ID | Verified work package | Next boundary |
|---|---|---|

## OWNER DECISIONS — 0

| ID | Missing decision |
|---|---|

## Terminal disposition

Product issue `bible-bot#128` closed the former Render health-check and CI-gated deployment admission root (historical closure preserved in `CLOSURE_LEDGER.md`, not revived). On `2026-12-30` (wave-18 at `main@cff0708e71`), `BB-LOCK-PILLOW-ADVISORY-001` was admitted as `1` active direct defect (`Pillow==13.0.0` `GHSA-rr9w-vmjp-9cg9`), while static/release/JS checks (`check_supply_chain_policy.py`, `check_secrets.py`, `validate_1peter_release.py`, `tests/js/lifecycle.test.js`, `tests/js/flow_guard.test.js`) pass on `main@cff0708e71`.
