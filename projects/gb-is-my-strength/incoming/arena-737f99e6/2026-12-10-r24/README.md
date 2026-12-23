# R24 · Menu-contract reproduction at 8c68656e + flake differential

## Identity

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`, branch `arena/737f99e6-auditrepo`.
- Evidence anchor: Product #2583 head `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`, workflow `site-sections-menu.yml` run `51309712469` (attempt1 failure 2026-12-23T10:29Z, attempt2 in_progress at packaging); local reproduction on the exact head with node 22.23.4 (npm node-linux-x64) — identity test/cache-bust/markers/build 120 pages/entrypoints 19/19 and all three browser contracts' chromium legs PASS; harness = @sparticuz/chromium v158 + al2023 libs symlinked into playwright registry, contract scripts unmodified; runs differential: menu check success at `b9f10dd8ce7` (checkpoint+2), `1fc27564c42`, `78a85d0dcd3`, `fc4b72ca3c1`, failure only at `8c68656e4ef` whose sole delta from green `b9f10dd8` is the unrelated `scripts/reader-share-browser-outcome-contract.cjs`; other WebKit checks at the head: 20 success.
- Role provenes: autonomous continuation after two failed CI-log retrieval attempts (job logs + artifact = blob-host EOF); method switched to full local reproduction + runs forensics; Product read-only, no CI reruns triggered by this agent.

## Files

- `REPORT.md` — step-by-step local reproduction table, flake differential, external attempt2 witness, row status, directions.
- `evidence/menu-contract-reproduction-8c68656e.json` — machine-readable pins.

## Method (one paragraph)

Exact-head blobless clone, node pinned via npm node-linux-x64, sequential replay of every non-browser workflow step, then browser legs on unmodified contract scripts using an npm-sourced Chromium (Playwright CDN blocked; webkit legs honestly marked harness-limited), cross-checked against the workflow's per-head run history for the differential — no Product mutation, no CI rerun initiated, no script patches.

## Status

All locally reproducible steps green at the integrated head; failure classified as flake-candidate pending attempt2 of run 51309712469; attempt2 of run 51309712469 = SUCCESS 2026-12-23T16:32Z → failure classified FLAKE (confirmed); row `GBS-READER-OWNER-VISUAL-BATCH` stays OPEN on owner visual acceptance + five-fix re-verify.
