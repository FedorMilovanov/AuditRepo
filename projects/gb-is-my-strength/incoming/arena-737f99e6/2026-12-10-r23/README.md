# R23 · MAIN integration of R22 + CI admission fix + Reader tracking

## Identity

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`, branch `arena/737f99e6-auditrepo`.
- Evidence anchor: AuditRepo PR #782 `state=MERGED`, merge commit `37fabe66a297fc5868afb2edf10e730836169409` (main CI 2/2 green; matrix on main = row ×2, arithmetic 55/30, 23 intake folders present); branch merge commits `0eede425` (first sync) and `ab480e26` (second sync after main 9356776→2c2e8235), admission-fix commit `6e164049`; CI failure root = strict changed-intake gate via `AUDITREPO_CHANGED_PATHS_FILE` (9 REPORTs + wave-1 README fixed with honest observed-on-anchor lines); Product tracking pins: #2583 head `8c68656e4ef` = checkpoint `5695c98b55e9135238b72a8b04366b366a58f5ff` + `1fc27564`/`b9f10dd8`/`8c68656e`, CI 23/1fail (`Chromium + WebKit full-site menu contract`, green at `78a85d0d` and `7fd57bba`, job logs blob-EOF), #2536 head `adf0efa1be6` fail=2, #2525 `7fd57bba`, #2561 `6685a32e`.
- Role provenance: R23 instruction (actualize main, merge R22, continue Reader tracking, autonomous follow-ups); Product strictly read-only; matrix edits limited to own row/note/arithmetic on top of wholesale main versions.

## Files

- `REPORT.md` — main history actualization (34→54→ arithmetic chain), double sync protocol + seam repair receipt, PR #782 CI forensics and honest admission fix, merge receipt, Reader integration tracking, open directions.
- `evidence/r23-main-integration-and-reader-tracking.json` — machine-readable pins.

## Method (one paragraph)

Git forensics (unshallow, history/diff after `d925768`, two content conflicts resolved by wholesale-main + four-piece reapplication, byte-seam verification via `git diff origin/main`), CI reproduction locally by replaying the exact changed-paths capture (`HEAD^1→HEAD` semantics) against every validator/admission/coverage gate, then GitHub API for PR/check/job states and compare-API ancestry for checkpoint integration — no Product mutation, no CI reruns, no browser.

## Status

R22 delivered to MAIN (PR #782 merged, main green); row `GBS-READER-OWNER-VISUAL-BATCH` updated with integration truth and stays OPEN (owner acceptance + menu-contract red + log inaccessibility pending); next: local menu-contract reproduction and acceptance watches.
