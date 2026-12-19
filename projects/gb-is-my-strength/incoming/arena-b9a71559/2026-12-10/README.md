# G09 layout-library comparison — 2026-12-10

## Identity

- Project: `gb-is-my-strength`.
- Source repository: `FedorMilovanov/gb-is-my-strength`.
- Agent: `arena/b9a71559-auditrepo`.
- Date: `2026-12-10`.
- Audited anchor (Product): `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`.
- **Branch/session:** `arena/b9a71559-auditrepo`, based on AuditRepo `cfb7ff60f796b066618474b1385512efdbe4d34b`.
- **Type:** bounded, reproducible layout-engine comparison. Product and Research were read-only. No Product implementation, MASTER/WORK_QUEUE edit, Product-route/owner visual acceptance, G09 candidate visual comparison, or migration decision is included.
- **Purpose:** add an independent `d3-dag@2.0.0` comparison to the already-open Dagre/ELK experiment in AuditRepo #736. This package is evidence, not a new G09 writer assignment.

## Agent checkpoint — 2026-12-10 UTC

- **Callsign:** `Northstar-745` (self-assigned shorthand for this audit; not an official Arena label).
- **ARENA ID:** `b9a71559`, as scoped by the active branch `arena/b9a71559-auditrepo`.
- **Connected repository:** `FedorMilovanov/AuditRepo`.
- **Focus:** reproducible graph-layout benchmarking and evidence-led engineering review for MAPS, GENEALOGY, and Biblical Atlas work.
- **Current mission/status:** the bounded G09 Dagre/d3-dag comparison and read-only PR #742 peer recheck are documented in this package and published through PR #745. Product/Research stayed read-only; no G09 ownership or migration decision is claimed.

## Contents

- `REPORT.md` — scope, method, result, limits, and relationship to current G09 evidence.
- `artifacts/layout-benchmark.mjs` — portable harness; requires an exact Product checkout and a separate temporary dependency prefix.
- `artifacts/package.json` / `package-lock.json` — pinned benchmark dependencies and npm integrity records.
- `evidence/run-01.json`, `run-02.json` — two fresh-process measurements, including raw per-sample timing arrays and deterministic layout hashes.
- `evidence/pr742-peer-rerun.json` — read-only rerun of PR #742's source census and PFLP measurement script against the same exact Product anchor, preserving that run's timing and result metrics.
- `evidence/pr742-chromium-rerun.json` and `evidence/pr742-chromium/` — PR #742 head `70cc80e` Chromium recheck, including L0 fan-out, the TimeNet-style Gospel alignment view, Shvatim cross-link, mobile overflow/route, and deep-link assertions; pinned bootstrap metadata; raw verifier report; and SHA-256-identified smoke/ten page screenshots.
- `artifacts/assert-pr742-chromium-rerun.mjs` — dependency-free integrity and assertion checker for the saved browser report/screenshots; it does not launch Chromium.
- `evidence/pr742-pdf-multizoom-rerun.json` and `evidence/pr742-pdf-multizoom-rerun-output.json` — latest-head read-only rerun of PR #742's PDF/multi-zoom/Maps benchmark, with submitted-vs-rerun byte deltas and an independent pypdf object scan; large PDF binaries are not committed.
- `artifacts/assert-pr742-pdf-multizoom-rerun.mjs` — dependency-free check of the saved rerun counts, deltas, and object-scan evidence; it does not generate or parse PDFs.
- `evidence/pr742-track-c-shvatim-rerun.json` and `evidence/pr742-track-c-shvatim-rerun-output.json` — independent latest-head rerun of PR #742's Track C relation-compiler and Shvatim source audit at the fixed, read-only Product anchor.
- `artifacts/assert-pr742-track-c-shvatim-rerun.mjs` — dependency-free integrity and stable-field checker for the saved Track C/Shvatim output; it does not access Product or rerun the audit.
- `evidence/pr742-sheets-openbible-gospels-rerun.json`, `...-submitted.json`, and `...-rerun-output.json` — read-only replay of PR #742's new sheet/OpenBible/Gospel source audit at the same Product anchor, compared field-by-field apart from its timestamp.
- `artifacts/assert-pr742-sheets-openbible-gospels-rerun.mjs` — dependency-free saved-evidence integrity and comparison checker; it does not access Product or rerun the audit.
- `evidence/npm-layout-artifact-sizes.json` — Terser/gzip recheck of the cited npm package artifacts, with version and non-comparability caveats.

No Product input JSON or binary reference assets are copied into this package; the PNGs under `evidence/pr742-chromium/` are newly captured by the documented PR #742 lab recheck. The harness verifies SHA-256 for the four source files before measuring.

## Status

**EXPERIMENTAL only.** d3-dag preserves the same 75 distinct rank rows; it does not fix the scene-composition issue. No visual/browser/device comparison of the G09 layout-engine candidates was performed. Separate latest-head Chromium, PDF/multi-zoom, Track C/Shvatim, and sheet/OpenBible/Gospels source rechecks of PR #742 are documented in `REPORT.md` §7 and the `pr742-*-rerun` evidence files; they are not G09 engine evidence or Product acceptance. Do not treat the benchmark as a renderer recommendation, an FPS claim, or evidence that pending relation claims are correct.
