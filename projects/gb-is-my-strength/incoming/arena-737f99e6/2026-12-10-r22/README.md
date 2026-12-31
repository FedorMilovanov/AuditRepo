# R22 · Reader checkpoint forensics + matrix admission

## Identity

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`, branch `arena/737f99e6-auditrepo`.
- Evidence anchor: gb-is-my-strength checkpoint `checkpoint/max-gb-reader-2525-2583-20261222` = `5695c98b55e9135238b72a8b04366b366a58f5ff` (main+45/−0, ⊇ #2525 `7fd57bba81f` +21/−0, +6 commits/+27 files over #2583 `78a85d0dcd3`), 0 check-runs; PR states #2561 `6685a32e7e2` fail=2 (guard, G3/JOURNAL firefox), #2536 `19b752f5ab0` fail=1 (Home Chromium WebKit contract); differential markers: main `css/floating-cluster.css:4753` gbEmberBreathDark 2.8s live, `lining-nums` 0 at main/`78a85d0d` vs ×2 at checkpoint `reader_argon_first.css:2652/:2843`, «last letter» 0→1 in `reader-controls-a11y-browser-contract.mjs:960`, `GillAnalyticsStudy.astro` 5,863→10,786 B flex `column-reverse` dock, quiz contract `:241-315` 900/500px+checkLastCard, W57 `reader-w57-browser-visual-qa.mjs:114/:272/:357`.
- Role provenance: auditor wave ordered by owner («ПРОДОЛЖАЙ в режиме АУДИТОРА и в МАТРИЦУ ПИШИ») after GB MAX SOLO hit her weekly limit; matrix admission follows the file's own dated-note + row + arithmetic convention, surgical single-row edit on top of `origin/main` `d925768`; no Product mutation, no PR/branch writes, no edits to other agents' rows.

## Files

- `REPORT.md` — tree/CI state, five-bug differential table, contract coverage-gap observation, delivered matrix changes, direction.
- `evidence/reader-checkpoint-forensics.json` — machine-readable pins for every claim.
- Matrix diff (in this commit): `verified/MASTER_BUG_MATRIX.md` — new row `GBS-READER-OWNER-VISUAL-BATCH`, dated note 2026-12-22, arithmetic 9→10 direct / 34→35 active, section header `CURRENT DEFECTS — 10`.

## Method (one paragraph)

Read-only forensics: ls-remote for the checkpoint, compare APIs (checkpoint vs #2583 head, vs #2525 head, vs main), check-runs API per PR head, raw contents greps at four refs (main, `78a85d0d`, `7fd57bba`, `5695c98b`) for each fix marker, per-commit file listing of the final checkpoint commit, and diff of `GillAnalyticsStudy.astro` main vs checkpoint — every matrix claim maps to one of these pins; no execution, no browser, no mutations.

## Status

Investigation delivered into MASTER_BUG_MATRIX per AuditRepo admission rules (single new defect row + arithmetic); checkpoint integration, full CI on the resulting tree and owner visual acceptance remain open on the Product side; #2561/#2536 failures stay on their own lanes.
