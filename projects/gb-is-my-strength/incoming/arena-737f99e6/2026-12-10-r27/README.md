# R27 · Cross-check of A07 §CM — W37 donor breaks Tab-close of nested export menu

## Identity

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`, branch `arena/737f99e6-auditrepo`.
- Evidence anchor: A07-SIFT §CM at Product `65667499d14` (`audit/arena-cohort/2026-12-05/A07-SIFT.md` §CM + `w37/w37-donor.b64.json` decoded → 1217 B, sha256 `8f7b1229f9ac4e8ecdc8af2750c0d5ea277a6dac3c4b1beb409a91defee6148d` byte-identical to the claimed hash; `w37-real-route-results.json` original Tab → `hmSheetClose` vs donor Tab → `A` reproduced from JSON; contract `reader-controls-residual-browser-contract.mjs:221-222` @ `8c68656e4` press→waitForFunction timeout mechanics read from source; probe `w37-real-route-probe.mjs` method matches §CM; donor diff shows the exact epoch-abort mechanism `overlayRestoreInputEpoch` in `restoreOverlayOpener`).
- Role provenes: read-only cross-check of a colleague's fresh finding (blobless `git show`, base64 carrier decode, JSON structure read); no Product mutation, no CI trigger, no matrix rows added, no other agent file edited.

## Files

- `REPORT.md` — check table (7 independent verifications), tightened mechanism from the donor diff, honest residual (no dynamic epoch trace), verdict CORROBORATED, no-row rationale, status pins (#2536 6 failures incl Candidate Merge Gate; #2583 green, owner acceptance absent → row OPEN).
- `evidence/w37-donor-crosscheck.json` — machine-readable pins.

## Method (one paragraph)

Decode the base64 patch carrier and verify its sha256 against the claim, read the contract line-222 context and probe source at exact SHAs, reproduce the original-vs-donor focus results from the results JSON, and derive the missing mechanism from the donor diff itself — all without a browser rerun, all Product read-only.

## Status

Finding CORROBORATED (evidence integrity + mechanics + traces); mechanism tightened to the `overlayRestoreInputEpoch` abort shown in the diff, with the dynamic-trace residual stated; no matrix change (donor not integrated — pre-integration gate finding of lane #2576).
