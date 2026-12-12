# W31 TLP comment archive — evidence bundle

Canonical verification report: [2026-12-10-tlp-comment-archive-w31.md](../../2026-12-10-tlp-comment-archive-w31.md).

`w31-evidence-bundle.zip` preserves the underlying row-level evidence that was previously retained only in the local VCM `data/reports` directory. It is a read-only evidence snapshot; it does not authorize or perform any YouTube writes.

## Contents

- The original 342-row provenance snapshot, with SHA-256 `f120f0fc107734717af6598897a8f504b45d275167f2627f4052194fd10799cb`.
- The 235-row exact guarded plan/receipt verification output and all 235 referenced plan files plus 235 receipt files (470 files total).
- The 107-row residual exact-ID/API readback audit, including parent verification, owner author IDs, publication timestamps, and text hashes.
- The short-record content-screen outputs and the exact live readback for the one date-precision correction candidate.
- `MANIFEST.json`, containing each archived file path, byte size, and SHA-256.

## Integrity

- Source archive: 342 records.
- Exact guarded pairs: 235/235, all 470 referenced files present.
- Residual API readbacks: 107/107; exact IDs 107/107; owner-authored 107/107; text matches 104/107; text changes 3/107.
- The embedded source snapshot hash matches the hash recorded by the residual audit JSON.
- Credential-key scan across the bundle inputs: zero matches.
- ZIP SHA-256: `fb2f0d17d5ce68e488af43f95f6ea114685c1af7f28d624ba526758dcf4fee65`.
- ZIP size: 653539 bytes.

The ZIP has a matching `.artifact.json` sidecar for AuditRepo artifact admission. Preserve this bundle unchanged alongside the report.
