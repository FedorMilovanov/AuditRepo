# Wave 18 Audit — `bible-bot` (`main@cff0708e71`) Security Audit & Current-Main Check

- **Date:** 2026-12-30
- **Product repo:** `FedorMilovanov/bible-bot`
- **Verified Product `main` SHA:** `cff0708e7136c2a12c00112d6c1e68977c5c4ca9`
- **Automated witness:** `audit_wave18_bb_facts.py` → `evidence/wave18-bb-facts.json`

## Key Findings on `main@cff0708e71`

1. **`BB-LOCK-PILLOW-ADVISORY-001` (ADMITTED — `+1 direct`):**
   - `requirements.txt:6` and `constraints.txt:5` pin **`Pillow==13.0.0`** across `29` constrained packages.
   - PyPI OSV metadata reports **`GHSA-rr9w-vmjp-9cg9` (`CVE-2026-137940`)** on `Pillow==13.0.0` (`ImageMath` `INT32_MIN / -1`, **`fixed_in: []`**).
   - Blocking workflow `.github/workflows/security-audit.yml` runs `python -m pip_audit -r requirements.txt --progress-spinner off` (`pip-audit`), which **already fails on current PRs** (`PR #213`, run `52055268119`). Because `security-audit.yml` triggers only on `push: [main]` and `pull_request` (no `schedule` trigger), `main@cff0708e71` retains a stale green check from `2026-12-10` even though `requirements.txt` fails `pip-audit` today.
   - Exact source scan confirms **`0` `ImageMath` references** across all `.py` files in `bible-bot` (`PIL` uses `Image`, `ImageDraw`, `ImageFont` in `utils.py` only).

2. **Static, Release, JS & Open PR Check on `main@cff0708e71`:**
   - Local static/release/JS checks pass (`exitCode: 0`): `scripts/check_supply_chain_policy.py`, `scripts/check_secrets.py`, `scripts/validate_1peter_release.py` (`330` ch1 / `78` ch2 / `12+165` ch3 / `52` ch4 / `72` ch5), and `node --test tests/js/lifecycle.test.js tests/js/flow_guard.test.js` (`5/5`).
   - Open PRs on `bible-bot`: `#209` (Actions bump, all checks green), `#208` (Python `3.15.2` Docker bump, fails `test`), `#213` (Python deps bump, fails `Install` + `pip-audit`), `#204` (`8416a258`, draft, failing `release-integrity`, `test`, `research-contract`).

## Matrix Disposition

- **Admitted:** `BB-LOCK-PILLOW-ADVISORY-001` (`+1 direct`).
- **Active work units:** `0 → 1` (`1` direct + `0` improvements + `0` residual + `0` system).
