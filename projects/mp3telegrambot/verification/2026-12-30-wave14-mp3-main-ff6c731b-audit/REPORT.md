# Wave 14 — `mp3telegrambot` `main@ff6c731b` Exact-Head Verification

- **Product repo:** `FedorMilovanov/mp3telegrambot`
- **Verified Product `main` SHA:** `ff6c731b11cbe18a410e5e8b7958305d398b26be`
- **Reproducer & machine evidence:** `audit_wave14_mp3_facts.py` -> `evidence/wave14-mp3-facts.json`

## Summary of reproduced defects on `main@ff6c731b`

While `MASTER_BUG_MATRIX.md` still reported `Direct current defects: 0` from its `2026-11-27` (`0ad3cd4a`) snapshot, two reproducible direct defects are active on current `main@ff6c731b`:

1. **`MP3-LOCK-FILELOCK-VULN-001` — Vulnerable `filelock==4.2.5` pin and red `Dependency audit` CI**
   - `requirements-lock.txt:26` pins `filelock==4.2.5`, and `requirements.txt` contains no `filelock>=4.3.0,<5.0.0` security floor.
   - Scheduled `Dependency audit` workflow (`.github/workflows/dependency-audit.yml` -> `tools/audit_requirements_lock.py`) failed twice consecutively on `main@ff6c731b` ([`52532405849`](https://github.com/FedorMilovanov/mp3telegrambot/actions/runs/52532405849), [`52315079004`](https://github.com/FedorMilovanov/mp3telegrambot/actions/runs/52315079004)) at step `Fail on known vulnerabilities in the resolved lock`.
   - Open fix candidate: Product [`PR #501`](https://github.com/FedorMilovanov/mp3telegrambot/pull/501) (`fix(deps): enforce patched filelock security floor`).

2. **`MP3-NAME-SPROUL-CANONICAL-001` — Non-canonical `'Р.Ч. Спрол'` / `'Спрол'` prompts and normalization ordering defect**
   - `core/prompts.py` instructs `'Р.Ч. Спрол'` / `'Спрол'` across **6** lines (`2336`, `2373`, `2375`, `2377`, `2380`, `2504`).
   - Direct execution of `core.person_names.normalize_person_names` on `ff6c731b` returns:
     - `'Р.Ч. Спрол'` -> `'Р. Ч. Спрол'` (wrong surname preserved because `("Р. Ч. Спрол", "Р. Ч. Спроул")` runs at line `11` *before* initials spacing polish at line `107`),
     - `'Спрол'` -> `'Спрол'`,
     - `'Р. Ч. Спрол'` -> `'Р. Ч. Спроул'`.
   - Open fix candidate: Product [`PR #500`](https://github.com/FedorMilovanov/mp3telegrambot/pull/500).

## Matrix disposition

- **Admitted (`+2 direct`):** `MP3-LOCK-FILELOCK-VULN-001`, `MP3-NAME-SPROUL-CANONICAL-001`.
- **Active work units:** `1 → 3` (`2` direct defects, `0` improvements, `1` narrowed residual `MP3-REFACTOR-CANARY-001`).
