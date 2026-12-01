# Historical Gitleaks finding disposition — 2026-12-01

Source: scheduled AuditRepo Workflow Preflight run `46449392224` on `main` (`ddf48828015661414fd1c2a1c44776ca3fe5823f`), Gitleaks `8.24.3`. The scan examined 3,265 commits and approximately 55.22 MB, reporting 40 findings. Each finding was reviewed by exact fingerprint, source line, field semantics and value shape. Secret values are intentionally not reproduced here.

## Disposition

- 27 `generic-api-key` findings: 40-hex Git commit identifiers stored in `api_merge_base` fields in the branch-forensic JSON evidence. These are revision identifiers, not credentials.
- 7 `generic-api-key` findings: 17-character `PREFS_KEY` constants in the Sozvezdie prototype/reference versions. They name browser-local preference storage, not a provider credential.
- 1 `generic-api-key` finding: a 64-hex SHA-256 digest for `yaml/tokens.py` in the vendored PyYAML integrity manifest.
- 3 `generic-api-key` findings: distinct media-record identifiers in the Mayakovsky media verification report. The report separately records SHA-256 content hashes and provenance; these keys are asset identifiers, not authentication material.
- 2 `sourcegraph-access-token` findings: 40-hex `HEAD Commit` / `Source HEAD` Git revision identifiers in historical evidence headers, not Sourcegraph access tokens.

No live credential was identified among these 40 findings. This disposition does not claim that every historical object in the repository is universally free of secrets; it resolves only the exact findings from the cited scan.

## Suppression scope

`.gitleaksignore` contains only the 40 exact Gitleaks fingerprints from the cited run. No path-wide, rule-wide, entropy-wide or regex-wide suppression was added. A changed commit, path, rule or line produces a different fingerprint and remains eligible for detection.

The Preflight workflow also gains `workflow_dispatch` so the owner can explicitly rerun the full-history scan after a baseline change. Push/PR checks remain event-scoped; the weekly scheduled run remains the recurring full-history check.