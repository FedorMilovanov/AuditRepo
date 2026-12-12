# W31 TLP comment archive — evidence index

Canonical verification report: [2026-12-10-tlp-comment-archive-w31.md](../../2026-12-10-tlp-comment-archive-w31.md).

## Retention and integrity

The original raw W31 evidence bundle is retained locally in VCM's canonical data/reports store under the name `tlp-viewer-w31-evidence-bundle-private.zip`. Its bytes match the previously admitted archive:

| Check | Value |
|---|---|
| Source archive | 342 historical records |
| Guarded plans and receipts | 235 + 235 |
| Residual API readbacks | 107 |
| Source evidence files | 476 |
| Embedded manifest | 1 |
| ZIP size | 653539 bytes |
| ZIP SHA-256 | `fb2f0d17d5ce68e488af43f95f6ea114685c1af7f28d624ba526758dcf4fee65` |
| Source snapshot SHA-256 | `f120f0fc107734717af6598897a8f504b45d275167f2627f4052194fd10799cb` |

W38 independently re-read the local ZIP, checked the exact SHA-256 and verified ZIP integrity. The raw archive includes full viewer text and operator plans, so it is not appropriate to retain it in the current public tree merely to demonstrate audit completeness. The aggregate evidence index and canonical report are sufficient for public tracking. Preserve the local original; do not overwrite or republish it.

The original ZIP is still present in historical Git commits. This change does not constitute a history purge or claim that all copies are removed. A wider deletion requires separate coordinated owner authorization.

The detailed research records and original retirement journal remain separate local evidence; they were not included in this archive.
