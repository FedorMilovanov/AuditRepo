# Wave 18 Audit — `mp3telegrambot` (`main@ff6c731b`) `Pillow==13.0.0` Blocking Advisory

- **Date:** 2026-12-30
- **Product repo:** `FedorMilovanov/mp3telegrambot`
- **Verified Product `main` SHA:** `ff6c731b11cbe18a410e5e8b7958305d398b26be`
- **Automated witness:** `audit_wave18_mp3_facts.py` → `evidence/wave18-mp3-facts.json`

## Key Findings on `main@ff6c731b`

1. **`MP3-LOCK-PILLOW-ADVISORY-001` (ADMITTED — `+1 direct`):**
   - Full PyPI vulnerability scan across all `90` pinned distributions in `requirements-lock.txt` confirms **two** vulnerable packages on `main@ff6c731b`:
     - `filelock==4.2.5` (`30` advisories fixed in `4.3.0`, already tracked as `MP3-LOCK-FILELOCK-VULN-001`).
     - **`Pillow==13.0.0`** (`requirements-lock.txt:57`, `requirements.txt:45` `Pillow>=13.0.0,<14.0.0`), affected by **`GHSA-rr9w-vmjp-9cg9` (`CVE-2026-137940`)** (`ImageMath` `INT32_MIN / -1` integer division overflow, **`fixed_in: []`**).
   - `tools/audit_requirements_lock.py` enforces policy `resolved-lock-zero-known-vulnerabilities-v1` with **`ALLOWED_ADVISORIES = {}`**.
   - **Why `PR #501` alone does not restore green CI:** even though `PR #501` upgrades `filelock==4.2.5 → 4.3.0`, **`Dependency audit / Dependency audit` (`52004868931`) and `Required PR Gate` STILL FAIL on `PR #501`** because `Pillow==13.0.0` remains blocking! The same gate also blocks `PR #497` (`yt-dlp`) and `PR #500` (`MP3-NAME-SPROUL-CANONICAL-001`), while scheduled `Dependency audit` on `main` fails daily (`52532405849`, `52315079004`, `52104289801`, `51942904610`, `51783960175`).
   - Exact source scan confirms **`0` `ImageMath` references** across all `.py` files in `mp3telegrambot` (`PIL` uses `PIL.Image` in `core/globals.py`, `core/utils.py`, `services/shorts_video_impl.py`).

2. **Re-confirmation of existing Wave 14 direct defects:**
   - `MP3-LOCK-FILELOCK-VULN-001` (`filelock==4.2.5`, `PR #501` open) and `MP3-NAME-SPROUL-CANONICAL-001` (`normalize_person_names('Р.Ч. Спрол') -> 'Р. Ч. Спрол'`, `6` lines in `core/prompts.py`, `PR #500` open) remain reproduced on `ff6c731b`.

## Matrix Disposition

- **Admitted:** `MP3-LOCK-PILLOW-ADVISORY-001` (`+1 direct`).
- **Active work units:** `3 → 4` (`3` direct + `0` improvements + `1` narrowed residual `MP3-REFACTOR-CANARY-001`).
