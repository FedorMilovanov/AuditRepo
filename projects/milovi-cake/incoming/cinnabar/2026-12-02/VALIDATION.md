# CINNABAR validation record — 2026-12-02

## Audited package

- AuditRepo branch: `arena/023ac60f-auditrepo`
- Initial AuditRepo base: `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Product anchors: Cake `c02678ae8229ccae88116e71231e2d97c0748b7b`; current-head recheck `025b9b241c0d51156157f54f7f65320918dc7179`; School `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`
- Validation ran against the complete working-tree intake before commit and again after the final report edits.

## Gates

| Command | Exit | Result |
|---|---:|---|
| `python3 scripts/validate_audit_repo.py` | 0 | `AUDITREPO VALIDATION: PASS` |
| `python3 scripts/check_matrix_coverage.py` | 0 | 39 active ids, 0 closed rows, 39 open rows; 1,033 evidence files; 544 historical files; 1,124 legacy/archive ids; registry 90 (10 aliases, 9 informational, 66 retired, 5 false-positive); 1,899 evidence-only ids; compact active matrix checks passed |

## Artifact admission

- First CI run failed only because the 3.4 MB context screenshot `shots/gatchina-desktop.png` exceeded the 2 MiB sidecar threshold.
- It was not load-bearing evidence (dark-story proof is `data/settled-axe-suburbs.json` and `data/current-head-recheck.json`), so it was removed rather than adding binary metadata. The two no-JS PNGs are below 2 MiB and remain.
- Local `scripts/check_artifact_admission.py --changed-paths` passes on the final diff; the admission regression, structure, workflow preflight, validator, and matrix coverage gates also pass locally.
- CI on `2426f98` then reached `Validate repository rules` and failed only because the changed-intake contract requires an explicit labelled evidence anchor. The Cake README label was normalized to `Audited anchor (SHA / artifact / live snapshot)`; `AUDITREPO_CHANGED_PATHS_FILE=<final diff> python3 scripts/validate_audit_repo.py` now passes. School cross-package references now point to the exact Cake `data/school-gates.json` path.

## Additional consistency checks

- All `data/*.json` files parse.
- `git diff --check` passed before staging.
- Current-head matrix: 14 dark suburb pages ×3 contrast nodes; 14 light pages ×0.
- Current-head no-JS: certificates 5 cards / 0 visible; gallery 1 static card / `0 фото` / `0 видео`.
- Landmark structural-only matrix: certificates 5, meringue 46, call 4, 404 5, wedding 1; eight controls zero in both themes.
- Geo census: 14 suburbs, 125 total chips, 56 product-form accusative chips (4 per page), 27 pages carrying meta keywords.
- Handoff source/build parity: normal WA URL length 1,917 with one lead; long 1,928-char order has no WA URL, full recovery, no WA lead, while TG opens with one lead.
- Bounded light-contrast follow-up at `025b9b24`: rule-only axe light nodes meringue 3 / call 2 / 404 4 / home 0 / certificates 0 / wedding 0; dark nodes only 404 `.btn-home` 1; home mixed/source-tree observations explicitly not admitted.
- Validator with the CI changed-path environment is required for a truthful local result; running it without `AUDITREPO_CHANGED_PATHS_FILE` skips changed-intake strictness.
- No real order/message/provider write was performed.

## Claim boundary

A PASS validates repository structure and the compact active-matrix coverage gate. It does not verify Product runtime, production, field CWV, legal compliance, or durable MASTER admission. Those remain bounded as described in `REPORT.md`.
