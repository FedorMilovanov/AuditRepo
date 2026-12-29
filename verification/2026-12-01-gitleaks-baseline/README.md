# Historical Gitleaks finding disposition — 2026-12-01

Source: scheduled AuditRepo Workflow Preflight run `46449392224` on `main`, Gitleaks `8.24.3`. The scan examined 3,265 commits and approximately 55.22 MB, reporting 40 findings. Each finding was reviewed by exact fingerprint, source line, field semantics and value shape. Secret values are intentionally not reproduced here.

## Disposition of the baseline run

- 27 `generic-api-key` findings: 40-hex Git commit identifiers stored in `api_merge_base` fields in the branch-forensic JSON evidence. These are revision identifiers, not credentials.
- 7 `generic-api-key` findings: 17-character `PREFS_KEY` constants in the Sozvezdie prototype/reference versions. They name browser-local preference storage, not a provider credential.
- 1 `generic-api-key` finding: a 64-hex SHA-256 digest for `yaml/tokens.py` in the vendored PyYAML integrity manifest.
- 3 `generic-api-key` findings: distinct media-record identifiers in the Mayakovsky media verification report. The report separately records SHA-256 content hashes and provenance; these keys are asset identifiers, not authentication material.
- 2 `sourcegraph-access-token` findings: 40-hex `HEAD Commit` / `Source HEAD` Git revision identifiers in historical evidence headers, not Sourcegraph access tokens.

No live credential was identified among those 40 findings. This disposition does not claim that every historical object in the repository is universally free of secrets; it resolves only the exact findings from the cited scan.

## Additional disposition — PR #897

Preflight run `52518142062` failed with a generic Gitleaks annotation. Runner logs could not be retrieved, and SARIF upload was disabled for this workflow. A local review of added lines in the nine non-merge PR commits, using the upstream Gitleaks `8.24.3` default `generic-api-key` rule, reproduced seven candidates; this rule-level replay is not a full execution of Gitleaks or a substitute for the CI rerun.

- Four candidates are the `ownerToken` / handoff owner-identity values at lines 289, 294, 296 and 1357 of `projects/gb-is-my-strength/reverify/evidence/2026-12-10-reader-w57-b9/product-live-status-refresh.json`. The Product protocol at `FedorMilovanov/gb-is-my-strength@077097203acb57556fc18fbc50c70e0763cafb4c` (`docs/LANE_LOCK_POLICY.md`) defines an owner token as a public, opaque concurrency identity, not a credential or secret; `scripts/writer-lease.mjs` uses it for lease ownership and transition checks.
- Three candidates are 64-hex source digests at lines 456–458 of `verification/arena-capability-expansion-2026-12-13/results/w21/browser-runtime-replay.json`. Each digest was independently matched to the SHA-256 of its corresponding tracked source file (`check-playwright-api-source.py`, `playwright-api-source-policy.json`, and `playwright_api_source_test.py` under `verification/arena-webkit-original-2026-12-13/`). They are integrity hashes, not credentials.

The seven exact findings are the only additional fingerprints added to `.gitleaksignore`; no values are reproduced here. The PR preflight must be rerun and pass before concluding that the scan has no other findings. This disposition resolves these seven candidates only and is not a blanket claim that repository history is secret-free.

## Suppression scope

The original 40 entries in `.gitleaksignore` correspond to the exact fingerprints from the cited baseline run; the seven PR #897 entries above are separate, individually reviewed fingerprints. No path-wide, rule-wide, entropy-wide or regex-wide suppression was added. A changed commit, path, rule or line produces a different fingerprint and remains eligible for detection.

The Preflight workflow also gains `workflow_dispatch` so the owner can explicitly rerun the full-history scan after a baseline change. Push/PR checks remain event-scoped; the weekly scheduled run remains the recurring full-history check.