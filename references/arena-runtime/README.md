# Arena Runtime — Verified Addendum Modules

**Status:** verified addendum to `ARENA_MAX_ENVIRONMENT_PROMPT.md` (the authoritative baseline, promoted by PR #602 onto `docs/arena-browser-readiness`) and to the lookup table in [`../CAPABILITY_MATRIX.md`](../CAPABILITY_MATRIX.md).
**What these modules are:** independently re-executed recipes, measured values and negative controls from the 5th-sandbox verification (`arena/fda2ede7`, 2026-12-01), added on top of the baseline — not a rewrite of it.
**What they are not:** a second master prompt, a second active matrix, or permission to skip the baseline's census/receipt/evidence discipline. Where a module disagrees with the baseline, the baseline wins and the module's failure mode is under verification.

## Selective Reading Rule

Do **not** load all modules into context before starting a task. Apply `ARENA_MAX_ENVIRONMENT_PROMPT.md` first, check [`../CAPABILITY_MATRIX.md`](../CAPABILITY_MATRIX.md) when testing tool availability, and open **only** the module matching your active workload:

| Workload | Module | What It Adds Beyond the Baseline |
|---|---|---|
| Headless browser, UI/a11y QA, CDP, Chromium HTTPS through the intercepting proxy, WebGPU/WebGL | [`BROWSER_CDP_PLAYWRIGHT.md`](BROWSER_CDP_PLAYWRIGHT.md) | Disposable NSS `ctypes` DB recipe with exact symbol order and a self-signed negative control; proof that `--ignore-certificate-errors-spki-list` does **not** fix proxy-intercepted HTTPS; exact WebGPU SwiftShader flag set; storageState/OPFS semantics as measured |
| PDF extraction, scanned PDFs, OCR, redaction, Office/markup docs | [`DOCUMENTS_PDF_OCR.md`](DOCUMENTS_PDF_OCR.md) | Runnable offline `tesseract.js@7.0.0` (Tesseract `5.1.0`) recipe with local `langPath`; Pandoc-WASM `-o` trap; redaction verification order |
| Video/audio transcoding, raster/SVG images, CJK/RTL/emoji fonts | [`MEDIA_AUDIO_VIDEO_FONTS.md`](MEDIA_AUDIO_VIDEO_FONTS.md) | `imageio-ffmpeg` (`n9.0.2`) static binary vs loopback `@ffmpeg/ffmpeg` WASM (zero CDN); font census (6 DejaVu, no CJK/emoji) and explicit-font loading; tofu prevention |
| SQLite WAL/backups, FTS5, foreign keys, Postgres/vector/Parquet | [`DATA_SEARCH_SQLITE_PGLITE.md`](DATA_SEARCH_SQLITE_PGLITE.md) | Bounded `progress` callback for `sqlite3.backup()`; `mode=ro` vs `immutable=1` vs `ATTACH`-escape; Python-0 vs `node:sqlite`-1 FK default and the `BEGIN` no-op; Unicode FTS5 `unicode61`; `@electric-sql/pglite` + `@electric-sql/pglite-pgvector` split |
| Archives, Git, `npm` supply chain, `glibc` ABI, memory/CPU limits | [`ENGINEERING_GIT_BUILD_PROFILING.md`](ENGINEERING_GIT_BUILD_PROFILING.md) | glibc `2.36` ABI ceiling + `objdump -T` pre-flight; `RLIMIT_AS` vs V8 cages; cgroup-`memory.max` vs `free`; shallow-clone guard |
| Sandbox egress, Node TLS, `start_process` previews, app connectors | [`HOST_TOOLS_CONNECTORS_NETWORK.md`](HOST_TOOLS_CONNECTORS_NETWORK.md) | Host-plane vs sandbox-proxy split with a measured `rc=35` matrix; startup-only `NODE_EXTRA_CA_CERTS` + negative control; per-operation connector grants; CWD artifact hygiene (`google_drive/` vs `reports/`) |

## Relationship to PR #602 modules (owner decision pending)

PR #602's candidate branch (`arena/9bb850b5-auditrepo`) carries parallel modules authored by the integrator peer: `ARENA_BROWSER_READINESS.md`, `ARENA_TOOLING_PROFILING.md`, `ARENA_GIT_WORKFLOW.md`, `ARENA_ENVIRONMENT_PASSPORT.md`. These addendum modules deliberately **avoid re-teaching** what those cover (e.g., SQLite inspection in `ARENA_TOOLING_PROFILING.md §3`, tarfile symlink escape there as well), and are scoped to what the 5th sandbox independently measured or corrected. Which set merges is the owner's call; do not "unify" them by editing either side here.

## Evidence

5th-sandbox dossier: [`../../verification/2026-12-01-arena-environment-final-release/INDEPENDENT_VERIFICATION_FDA2EDE7.md`](../../verification/2026-12-01-arena-environment-final-release/INDEPENDENT_VERIFICATION_FDA2EDE7.md). Negative results: [`../../verification/2026-12-01-arena-environment-final-release/NEGATIVE_RESULTS_AND_COUNTEREXAMPLES.md`](../../verification/2026-12-01-arena-environment-final-release/NEGATIVE_RESULTS_AND_COUNTEREXAMPLES.md). K-ledger and reconciliation: [`../../verification/2026-12-01-arena-environment-final-release/FOUR_RESEARCHERS_TECHNICAL_AUDIT.md`](../../verification/2026-12-01-arena-environment-final-release/FOUR_RESEARCHERS_TECHNICAL_AUDIT.md).
