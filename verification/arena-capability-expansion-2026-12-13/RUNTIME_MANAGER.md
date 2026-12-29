# Arena Runtime Manager — W11+ (2026-12-13)

The Runtime Manager is a small, evidence-first restore and smoke layer. It is **not** a package manager for arbitrary software, a system installer, a CI workflow, or a persistence guarantee.

## What is durable

- [`scripts/arena-runtime-manager/runtime-catalog.json`](../../scripts/arena-runtime-manager/runtime-catalog.json): versioned catalog `2026-12-13-w11-1`, 28 artifacts with exact version, source URL, SHA-256 and byte size. 25 artifacts come from approved npm/PyPI hosts; 3 special entries record session-recovered WebKit material and blocked official Firefox.
- [`scripts/arena-runtime-manager/build_catalog.py`](../../scripts/arena-runtime-manager/build_catalog.py): rebuilds the catalog by downloading exact artifacts from approved hosts, verifying SHA/size, and writing a receipt. It follows no redirects and executes no package lifecycle scripts.
- [`results/catalog-build.json`](results/catalog-build.json): exact download/verification receipt.
- [`results/durable-storage.json`](results/durable-storage.json): read-only GitHub API proof that the catalog bytes at immutable pushed commit `b5c49dfecfdd86decc688e1e7ab44ac405c39626` match the local catalog SHA-256 `9d2bcf4144b5ba6f8f3cd07e713c02bc19ad9982c82d9b7e6f969c5342cde72a`.
- [`results/final-validation.json`](results/final-validation.json): internal consistency validation of all JSON receipts and status vocabulary.
- All JSON/Markdown receipts in this verification directory are Git-tracked. The `/tmp` runtime prefixes and `/home/user/arena-webkit-clean3` are **reconstructible session state**, not durable storage.

## Canonical W12 restore point

`restore` installs pinned npm/PyPI artifacts into an owned prefix with `--ignore-scripts`, a private `TMPDIR`, and SHA-verified downloads. It never uses sudo, apt, a blocked CDN, a new Actions workflow, or a browser installer download. A fresh session reruns restore **only for the profiles the assigned task needs**; `detect` runs only after reset/compaction or when environment facts are material. The full `smoke` command is a research harness, not a task-specific smoke test.

### Working recipe — exact command

```bash
# 1. Set PROFILES from the exact task table below; do not restore all profiles by default.
PROFILES="media"
PREFIX=/tmp/arena-w12-runtime
python3 scripts/arena-runtime-manager/arena_runtime_manager.py \
  restore --profiles $PROFILES --prefix "$PREFIX" --out /tmp/arena-w18-restore.json

# 2. Only when environment facts are needed after reset/compaction:
python3 scripts/arena-runtime-manager/arena_runtime_manager.py \
  detect --prefix "$PREFIX" --out /tmp/arena-w18-detect.json
```

Copy the exact `PROFILES` assignment from this table into the command above. Use one task-relevant smoke test from the named module, not the full W11+ matrix:

| Future MAX task | Exact `PROFILES` assignment | Ready working recipe / task-specific smoke | Hard limits |
|---|---|---|---|
| Source-only work, host tools, GitHub API/CI, zero-install profiling, plain C/C++ | no restore; applicability `NOT_REQUIRED` | existing tool + module recipe | no Runtime Manager call needed |
| Chromium UI, screenshots, `ariaSnapshot()`, regression | `PROFILES="chromium"` | [ARENA_BROWSER_READINESS.md](../../references/ARENA_BROWSER_READINESS.md) §13 | no WebKit/Firefox/GPU/device claim |
| WebKit-specific contract | `PROFILES="webkit"` | [ARENA_WEBKIT_UNIFIED_INSTRUCTION.md](../../references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md) + browser module | point 05 `PARTIAL`; point 08 external gate `PENDING`; clean3 is reconstructible |
| FFmpeg/codecs, audio, images | `PROFILES="media"` | [ARENA_MEDIA_AV.md](../../references/ARENA_MEDIA_AV.md) §7 | software codecs, synthetic fixtures, no capture/playback claim |
| PDF/DOCX/XLSX/PPTX/OCR | `PROFILES="documents ocr"` | [ARENA_DOCUMENTS_PDF_OCR.md](../../references/ARENA_DOCUMENTS_PDF_OCR.md) §9; W12 section appended outside PR #608 hunks | connector text ≠ local raw PDF; OCR fixture only |
| Node/WASM/Node-API | `PROFILES="node-runtime"` | [ARENA_TOOLING_PROFILING.md](../../references/ARENA_TOOLING_PROFILING.md) §7 | Python C extension `BLOCKED`; Rust/Go `NOT_TESTED` |
| Full W11+ local stack reproduction | `PROFILES="media documents ocr node-runtime"` | research reproduction only; run all five harnesses | not a routine task profile; ~4 GB cgroup, one heavy job |

Do not copy these restore commands into profile modules or mission prompts. Modules own applicability, task-specific smoke and limits; this file owns restoration.

### Provenance lock — exact versions / SHA-256

- Catalog version `2026-12-13-w11-1`, 28 artifacts. Catalog SHA-256 `9d2bcf4144b5ba6f8f3cd07e713c02bc19ad9982c82d9b7e6f969c5342cde72a`. Verify before restore with `sha256sum scripts/arena-runtime-manager/runtime-catalog.json` and compare to that exact value.
- Every artifact has an exact version, approved source URL, `expectedSha256` and `expectedSize` in [`runtime-catalog.json`](../../scripts/arena-runtime-manager/runtime-catalog.json). Do not hand-copy per-artifact hashes into modules. Exact profile versions: `chromium` = `@sparticuz/chromium@153.0.0` + `playwright@1.64.1`; `media` = `@ffmpeg-installer/linux-x64@4.1.0`, `@ffprobe-installer/linux-x64@5.2.0`, `imageio-ffmpeg@0.6.0`, `pillow@11.3.0`, `espeak-ng@1.0.2`; `node-runtime` = `node-linux-x64@22.22.3`; `ocr` = `tesseract.js@5.1.1` + `@tesseract.js-data/eng@1.0.0`; `documents` = 13 exact pins in the catalog.
- Special WebKit material is not a registry artifact: official ZIP r2388 / 27.2 SHA-256 `b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba`, 106,290,873 bytes, recovered from 19 immutable `api.github.com` blobs. `/home/user/arena-webkit-clean3`, its launcher and bundled `bwrap 0.8.0` are reconstructible session state, not durable binaries.
- Approved install hosts: `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org`, `api.github.com`, `codeload.github.com`; `github.com` metadata/redirect only. Blocked CDN/OCI/apt/release-asset hosts are in [`SOURCE_AVAILABILITY.md`](SOURCE_AVAILABILITY.md); no redirect outside the allowlist is followed.
- Resource preflight before a heavy restore: `nproc`, `free -h`, `df -h . /tmp`, `ulimit -Sn`, and the cgroup-v2 `memory.max` path from [`results/environment.json`](results/environment.json). W11+ observed 2 vCPU, `memory.max=3997061120`, 21G disk / 14G available; recheck per session. Restore uses a 1200 s per-command timeout; one heavy job at a time. Blocked hosts fail fast; never bypass network, TLS, system or platform restrictions.

### Research harnesses — separate from working recipes

These reproduce dated W11+ evidence. They are **not** routine task acceptance and must not be invoked after a partial restore expecting a generic PASS:

```bash
# Full W11+ aggregate smoke; only when every required profile and harness is available.
python3 scripts/arena-runtime-manager/arena_runtime_manager.py \
  smoke --prefix /tmp/arena-w12-runtime \
  --results-dir /tmp/arena-w12-smoke/results \
  --work /tmp/arena-w12-smoke/work

# Re-probe permitted/blocked sources and regenerate the availability table.
python3 scripts/arena-runtime-manager/arena_runtime_manager.py sources

# Read-only CI metadata/annotation recovery; creates no run or artifact download.
python3 scripts/arena-runtime-manager/arena_runtime_manager.py ci-evidence

# Prove the catalog bytes are recoverable at an immutable pushed commit.
python3 scripts/arena-runtime-manager/arena_runtime_manager.py durable-check --ref <commit-sha>

# Render the canonical capability report from capability-status.json + receipts.
python3 scripts/arena-runtime-manager/arena_runtime_manager.py report
```

| Research script / command | Purpose | Classification |
|---|---|---|
| `smoke` + `browser_capability_test.cjs`, `media_stack_test.py`, `document_stack_test.py`, `node_stack_test.cjs`, `native_build_test.py` | reproduce the 2026-12-13 W11+ receipt matrix | dated evidence harness; aggregate `PARTIAL` |
| `sources`, `source_probe.py` | 42 approved/blocked host probes | dated source table, not current egress proof |
| `ci-evidence`, `ci_evidence.py` | read-only run/check/annotation/artifact-size recovery | metadata only; raw log/artifact bytes `BLOCKED` |
| `durable-check`, `build_catalog.py`, `report` | catalog provenance and report regeneration | reproducible research artifact; no new CI/workflow |

## Profiles

| Profile | Purpose | Status |
|---|---|---|
| `media`, `documents`, `ocr`, `node-runtime` | 20 verified artifacts; restore + real smoke receipts | `VERIFIED_SESSION_SPECIFIC` |
| `chromium`, `webkit`, `firefox-alt` | browser matrix material; Chromium/WebKit launches PASS, vanilla Firefox negative control | `PARTIAL` |
| `firefox` | official Playwright r1572/159.0 source | `BLOCKED` |
| `documents-optional` | `fpdf2` artifact verified, but `defusedxml`/`fonttools` dependencies not cataloged | `PARTIAL` |

## Evidence rules

- Status reconciliation follows [ARENA_AGENT_MASTER_PROMPT.md](../../references/ARENA_AGENT_MASTER_PROMPT.md) §0.1: three historical generations are read contextually; `NOT_REPRODUCIBLE` is never automatically `BLOCKED`; `NOT_REQUIRED` is applicability; `PENDING` is an external gate. W11+ receipts use the capability-status values `VERIFIED`, `VERIFIED_SESSION_SPECIFIC`, `PARTIAL`, `BLOCKED`, `NOT_TESTED`, `UNSAFE`; point 08 `PENDING` is not a capability status. A zero exit code alone is not a generic PASS; the aggregate smoke status reflects the strictest per-operation receipt.
- Every nontrivial claim records command, version, output, observed/inferred distinction, and coverage not established.
- No software Mesa/headless result is reported as GPU or real-device coverage. No real-device, headful, mobile, accessibility, or print coverage was established.
- External `bwrap` is whole-command OS containment with `--share-net` and `Seccomp=0`; it is **not** WebKit's internal sandbox.
- Dangerous browser flags (`WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1`, `--disable-web-security`, `--allow-running-insecure-content`) were excluded and are classified `UNSAFE`.

## Key receipts

- Environment / resources: [`results/environment.json`](results/environment.json), [`results/container-probe.json`](results/container-probe.json).
- Source availability: [`SOURCE_AVAILABILITY.md`](SOURCE_AVAILABILITY.md), [`results/sources.json`](results/sources.json).
- Browser matrix: [`results/browser-capability.json`](results/browser-capability.json), [`results/browser-chromium.json`](results/browser-chromium.json), [`results/browser-webkit.json`](results/browser-webkit.json), [`results/browser-firefox.json`](results/browser-firefox.json).
- Documents / OCR / WASM: [`results/document-stack.json`](results/document-stack.json), [`results/node-stack.json`](results/node-stack.json), [`results/drive-document-probe.json`](results/drive-document-probe.json).
- Media: [`results/media-stack.json`](results/media-stack.json).
- Native / compute: [`results/native-build.json`](results/native-build.json).
- CI: [`results/ci-evidence.json`](results/ci-evidence.json).
- WebKit sandbox source and rebuild estimate: [`results/webkit-sandbox-source.json`](results/webkit-sandbox-source.json), [`WEBKIT_REBUILD_ESTIMATE.md`](WEBKIT_REBUILD_ESTIMATE.md).
- W12 integration package and PR #608 handoff: [`manifest.json`](../arena-w12-integration/manifest.json), [`REPORT.md`](../arena-w12-integration/REPORT.md).
- W13 autonomous capability discovery: [`REPORT.md`](../arena-w13-capability-discovery-2026-12-13/REPORT.md), [`manifest.json`](../arena-w13-capability-discovery-2026-12-13/manifest.json), [`dependency-recovery.json`](../arena-w13-capability-discovery-2026-12-13/results/dependency-recovery.json).


## W13 capability-discovery extensions — dated 2026-12-13

The W11+ catalog `2026-12-13-w11-1` remains the canonical source for routine task profiles. W13 did **not** add these research packages to that catalog and did not create a second restore system. Exact pinned extensions were installed into an isolated `site-packages-w13` prefix and an npm lockfile, then proven offline from a local wheelhouse/cache:

| Ecosystem | Exact versions | Provenance / receipt |
|---|---|---|
| Python / PyPI | `uv==0.13.15`, `ziglang==0.17.1`, `wasmtime==51.0.0`, `duckdb==2.0.1`, `pyarrow==26.0.1`, `opencv-python-headless==5.1.0.95`, `zstandard==0.26.0`, `psutil==7.2.2`, `lxml==6.2.1`, `defusedxml==0.7.1`, `cmake==4.5.1`, `ninja==1.13.2`, `meson==1.12.1` | [`dependency-recovery.json`](../arena-w13-capability-discovery-2026-12-13/results/dependency-recovery.json) with 14 wheel SHA-256 values |
| npm | `puppeteer-core@26.1.0`, `sharp@0.35.6`, `three@0.187.0`, `pixelmatch@8.0.0`, `pngjs@7.0.0` | [`npm-lock-w13.json`](../arena-w13-capability-discovery-2026-12-13/results/npm-lock-w13.json), exact tarballs and `npm ci --offline` receipt |
| Browser video shim | `@ffmpeg-installer/linux-x64@4.1.0` copied to `~/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux` | [`browser-deep.json`](../arena-w13-capability-discovery-2026-12-13/results/browser-deep.json); no blocked CDN or system install |

Reproduction of the W13 research package, not a routine task restore: `python3 verification/arena-w13-capability-discovery-2026-12-13/scripts/dependency_recovery.py`. Use only the packages a concrete task needs; do not install the whole W13 set by default. Full report: [`REPORT.md`](../arena-w13-capability-discovery-2026-12-13/REPORT.md), [`manifest.json`](../arena-w13-capability-discovery-2026-12-13/manifest.json).

## W16 accessibility and canonical root-layout fix — dated 2026-12-14

**Ownership:** additive W16 section after the W13 extensions; historical W11+ restore point above is unchanged except for the current code path. No second restore system, registry or prompt was created.

- **Current canonical path:** `scripts/arena-runtime-manager/` holds the manager, catalog and harnesses. Root `tools/` was outside [`validate_audit_repo.py`](../../scripts/validate_audit_repo.py)'s `ALLOWED_ROOT_DIRS`; recreating it makes the validator FAIL by design. All active commands and links above now use `scripts/arena-runtime-manager/...`.
- **Historical path:** W11–W15 patches, manifests and JSON receipts are immutable and retain `tools/arena-runtime-manager/...`; at their exact historical commits that path is correct. Do not rewrite those historical bytes to make them look current. For `durable-check` against a pre-W16 commit, pass `--remote-path tools/arena-runtime-manager/runtime-catalog.json`; the default is `scripts/arena-runtime-manager/runtime-catalog.json`.
- **Cold start without history:** [`README.md`](../../README.md) → [Guide §5.2](../../references/ARENA_AGENT_MASTER_PROMPT.md) → [CAPABILITY_MATRIX.md](../../references/CAPABILITY_MATRIX.md) → one focused module → this file only when a profile restore is needed. This file remains the **single canonical restore-command source**; no other Markdown file should copy that command.
- **Fresh-agent replay:** W16 extracted the current tree, followed that route, restored only `ocr` into a fresh isolated prefix with `--out` outside the repository, verified catalog SHA-256 `9d2bcf4144b5ba6f8f3cd07e713c02bc19ad9982c82d9b7e6f969c5342cde72a` and loaded `tesseract.js` from `NODE_PATH`. Receipt: [`cold-start-restore.json`](../arena-w16-tooling-accessibility-2026-12-14/results/cold-start-restore.json). This is one narrow route, not the full W11+ matrix or general readiness.
- **MAIN admission:** after the move, three historical ZIP `.artifact.json` sidecars and removal of one byte-identical duplicate PNG, validator and artifact-admission checks PASS from the current MAIN base. Merge/review remains an authorized-integrator gate. Receipt: [`main-integration.json`](../arena-w16-tooling-accessibility-2026-12-14/results/main-integration.json).
- Preserved boundaries: general readiness `PARTIAL`, project acceptance `NOT_REQUIRED`, WebKit point 05 `PARTIAL`, point 08 `PENDING`, official Playwright Firefox `BLOCKED`. W16 did not repeat already proven capability probes.

## W18 dated correction — safety and honest status boundaries (2026-12-15)

After the independent PR #762 audit, the active manager was hardened. This section does not rewrite historical W11+–W17 receipts.

- `restore` fails closed before any npm/pip/chmod when artifact verification fails or a required profile member has no verified direct route. Direct artifacts are installed from their `localVerifiedPath`; the full transitive dependency lock is explicitly `NOT_TESTED`, not silently assumed.
- The documented working recipe now always passes `--out` outside the tracked historical tree. All other manager commands also default to fresh `/tmp` receipt directories; writing into tracked historical `results/` requires an explicit override.
- A fresh private prefix is required. Existing non-empty prefixes, symlinked child directories and symlinked executables are rejected; downloads use a private temporary file and atomic replace.
- `detect` distinguishes host-probe completion from runtime readiness; `smoke` requires the exact expected operation receipts. Empty, missing, `NOT_TESTED`, `UNSAFE`, `BLOCKED` or `PARTIAL` inputs cannot produce an aggregate `VERIFIED_SESSION_SPECIFIC`.
- `durable-check` requires successful immutable-ref resolution, curl rc=0, HTTP 200, TLS verification, HTTPS and zero redirects; a stale body from an earlier run is not evidence.
- `webkit` restore remains `PARTIAL` until every requested browser/library component has a verified route. See [`W18 REPORT.md`](../arena-w18-audit-response-2026-12-15/REPORT.md) and [`findings-map.json`](../arena-w18-audit-response-2026-12-15/results/findings-map.json).

## W20 dated correction — unsafe W13 replay retired (2026-12-15)

The W13 reproduction command in the dated W13 section above is **retired from active supply** and must not be run: `dependency_recovery.py`, four W13 smoke scripts and `run_media_graphics.sh` deleted fixed shared `/tmp/arena-w13-*` paths and now fail closed before side effects. Historical W13 receipts, patches and manifests remain immutable; this section does not rewrite them. `dependency_recovery.final_status()` also requires a real uv binary and successful uv commands before any `VERIFIED_SESSION_SPECIFIC` status.

Active manager changes: `fresh_private_dir()` checks the original path chain before `resolve()`, requires a nonexistent prefix and exclusive owner marker; `cmd_smoke` requires a fresh run-owned results directory and per-receipt creation provenance; `native_build_test.py` uses exclusive temp files/directories and cleans up only its own objects. `ci_evidence.py` derives its conclusion from the selected run, `build_catalog.py` enforces HTTPS/allowlist before the first `open()`, and `source_probe.py` compares the same semantic payload for every observation. Exact controls: [`W20 REPORT.md`](../arena-w20-real-agent-validation-2026-12-15/REPORT.md) and [`code-controls.json`](../arena-w20-real-agent-validation-2026-12-15/results/code-controls.json). This is a narrow correction, not general W18 acceptance or a platform guarantee.

## W20C dated correction — dependency recovery replay (2026-12-15)

The W20 retirement note above remains historical at its exact commit. After serialized W20C integration, `dependency_recovery.py` is re-enabled only through the safe `w13-extension` contract described in [`W20C REPORT.md`](../arena-w20c-serialized-integration-2026-12-15/REPORT.md); the four W13 smoke scripts and `run_media_graphics.sh` remain retired. `check_cold_start.py` also accepts `--out` outside the checkout. Historical receipts and the single canonical restore-command ownership are unchanged. Full online W13 restore and independent W16-AUDIT-03 acceptance remain `NOT_TESTED`/`PARTIAL`.

## W21 dependency closure implementation (current branch work; acceptance open)

The current catalog `2026-12-16-w21-2` carries a platform-scoped npm/PyPI lock under `dependencyClosureLock`. Current `restore` builds and verifies the selected transitive closure before package-manager invocation, installs npm only through a generated local-file lock with `npm ci --offline --ignore-scripts`, installs explicit wheels using `pip --isolated --no-index --no-deps`, and gives installers/inventory probes a rebuilt minimal environment rather than inherited startup/configuration variables. Archive transfers use the same fixed executable path and a minimal HOME/TMPDIR/locale environment, with proxy, CA override, curl-home and loader variables dropped; `curl --disable` ignores user curlrc files, and HTTPS host/port, TLS verification and no-redirect checks remain fail-closed. It then compares installed paths/versions/lock metadata to the expected closure. Target support is Linux x86_64 / CPython 3.11.2 marker environment only. Profiles with missing special components remain `PARTIAL` and are never silently certified. Full per-profile coverage, environment-poisoning controls, independent negative controls, and status boundaries are documented in the additive [W21 closure report](W21_DEPENDENCY_CLOSURE.md); this writer-side implementation is not independent acceptance and does not close W16-IA-001.

### Existing-browser smoke gate (inventory is not readiness)

`detect` remains inventory-only and reports `browserLaunchStatus: NOT_TESTED`. To test an already restored Chromium runtime without installing or downloading anything, pass an explicit engine and existing prefix:

```bash
python3 scripts/arena-runtime-manager/arena_runtime_manager.py \
  browser-smoke --engines chromium --prefix /tmp/arena-w21-runtime \
  --work /tmp/arena-w21-browser-work --results-dir /tmp/arena-w21-browser-results \
  --out /tmp/arena-w21-browser-results/browser-capability.json
```

`--work` and `--results-dir` must be fresh, private, nonexistent paths. The command never restores packages or browser binaries. A Runtime Manager-owned prefix must carry the matching successful restore attestation and exact closure result; an unattested partial prefix is not reused. Every explicitly selected engine must pass the package/revision, ELF dependency, real launch, local DOM/JS/interactions/screenshot/diagnostics, and repeat-launch checks for an aggregate `VERIFIED_SESSION_SPECIFIC`. Failure to launch is `BLOCKED`; a failed assertion after launch is `PARTIAL`. Firefox remains `BLOCKED` without an approved immutable browser route. WebKit's internal process sandbox remains `NOT_ESTABLISHED`; headless software rendering is not GPU/device coverage. Passing this local gate is not independent W21 acceptance and does not close W16-IA-001 or the project-specific browser contract.

### WebKit package-source gate (2026-12-01 session addendum)

`verification/arena-webkit-original-2026-12-13/playwright-api-source-policy.json` is intentionally `BLOCKED`: no independently reviewed immutable GitHub Contents API commit and per-package tree SHA-256 pins are available for `playwright@1.65.2` and `playwright-core@1.65.2`. `install-from-github.sh` and `reinstall.sh` enforce this gate before fetching material or creating/extracting a target. Do not substitute the npm registry route. The existing staged WebKit tree can still be exercised by `browser-smoke` as writer-session runtime evidence, but neither the old ready receipt nor a smoke pass establishes reproducible package provenance or fresh-install readiness. See the dated [W21 source-policy recheck](W21_DEPENDENCY_CLOSURE.md#2026-12-01-source-policy-recheck-and-final-session-replay).

`browser-smoke` also uses fixed `/usr/local/bin:/usr/bin:/bin` executable search and `C.UTF-8` locale rather than inheriting caller `PATH`/locale. It does not pass through `NODE_OPTIONS` or `LD_PRELOAD`; regression tests exercise hostile caller values. This hardens the runner boundary but does not claim defense against hostile concurrent filesystem mutation.

### 2026-12-01 Runtime Manager self-audit follow-up

The current working source further isolates archive-transfer curl to a fixed executable path and a minimal HOME/TMPDIR/locale environment, drops inherited proxy/CA/curl-home/loader settings, disables curlrc, and rejects URL userinfo and non-default HTTPS ports before invoking curl. Aggregate `smoke` children also receive a fixed minimal environment. Its receipt-freshness proof relies on expected paths being absent at the start of a fresh private run directory and safe regular files appearing afterward; filesystem mtime is diagnostic only because timestamp resolution can be coarser than `time.time_ns()`.

**Scope limit:** these curl controls cover `restore` archive transfers through `safe_download`; they do not establish equivalent controls for the separate `cmd_durable_check`, `source_probe.py`, or `build_catalog.py` network paths. Those tools retain separate curl/urllib callers and were not exercised by this follow-up. `detect` remains an inventory-only command and its host probes were not covered by these environment-isolation tests. Treat those surfaces as separate audit work; this note does not generalize the `safe_download` hardening to every network-capable helper.

This follow-up ran `arena_runtime_manager_test.py` against current Runtime Manager source SHA-256 `51afe7016af48ffd15a8d52a67cf094fd77d696d722a639a98511c0d7ba2fcaa` (13/13 passed), not a real archive transfer or browser launch. The saved [W21 browser replay](results/w21/browser-runtime-replay.json) records Runtime Manager source SHA-256 `abc1131a57dc16637e7d24546a4916b6f8e41b9f719b69088795bae9901bd4b8`; the current file differs. Therefore its Chromium/WebKit runtime outcomes remain valid only for the exact previously hashed source and do not verify the latest Runtime Manager source. No fresh browser replay was performed after these manager edits. W21 independent acceptance and W16-IA-001 remain open.
