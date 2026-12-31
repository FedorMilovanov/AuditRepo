# R13 · Проверка выпуска карты «Путь Авраама» (W15/W13, /karty/avraam/)

## Identity

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`, branch `arena/737f99e6-auditrepo`.
- Evidence anchor: AuditRepo PR #759 exact-head `32005e310b2079ff372100c889a41a1e9b750af2` + Product PR #2557 exact-head `488b13aeaffb94bdbd0b94160ba605591a80de35`, `evidence.json` claims (324/324 dossier, 8 viewports, search success, publicationAudit PASS), engine lineage pins `karty/_engine/map-engine.js` blob `213fe2b7` (main ↔ #2557 identical) vs edition bundle `223ffd39d077438a` `0.61.0/buildDate 2026-12-05`, release-md doc `docs/atlas/avraam-release.md:9`, page load `AvraamMap.astro:141/:120/:148`.
- Role provenance: verification-only wave on the owner's instruction («АСТРО ввела новые карты — проверяй») — independent re-verification of a colleague's delivery before MAX ATLAS integration (#2570); final art/integration acceptance is not mine.

## Files

- `REPORT.md` — integrity 3/3 MATCH (gb1440/gb390/bundle sha256), MapEngine lineage verdict (documented edition snapshot, 0.60↔0.61 divergence + version-sync contract coverage gap), evidence.json claims confirmed, eyes-on PASS on 2 frames, G09/L0→L2 status note.
- `evidence/avraam-w13-release-checks.json` — machine-readable pins, sha256s, version markers, claims statuses, eyeball verdicts, G09 scratch-fix state.

## Method (one paragraph)

Pinned-head fetch of evidence.json + release screenshots + integrity.json + AvraamMap.astro + canonical engine + edition bundle; sha256 cross-checks of both screenshots and the bundle; blob-identity comparison of the canonical engine across main↔#2557; version-marker grep establishing 0.60.0↔0.61.0 divergence and its documentation in release-md; direct viewing of gb1440 and gb390 — no Product writes, no new visual cycle, no matrix.

## Status

W13 release verified as museum-grade and internally consistent; open items are theirs (full shared run + publication unconfirmed, 38 photos test-response only) and the contract-gap wording is kept inside this package for the integrator; owner/MAX ATLAS decide integration (#2557/#2570) and the final art verdict; G09 awaits owner art pass with L0→L2 patch staged in scratch.
