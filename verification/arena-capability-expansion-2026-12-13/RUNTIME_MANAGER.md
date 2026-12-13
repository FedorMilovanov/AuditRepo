# Arena Runtime Manager — W11+ (2026-12-13)

The Runtime Manager is a small, evidence-first restore and smoke layer. It is **not** a package manager for arbitrary software, a system installer, a CI workflow, or a persistence guarantee.

## What is durable

- [`tools/arena-runtime-manager/runtime-catalog.json`](../../tools/arena-runtime-manager/runtime-catalog.json): versioned catalog `2026-12-13-w11-1`, 28 artifacts with exact version, source URL, SHA-256 and byte size. 25 artifacts come from approved npm/PyPI hosts; 3 special entries record session-recovered WebKit material and blocked official Firefox.
- [`tools/arena-runtime-manager/build_catalog.py`](../../tools/arena-runtime-manager/build_catalog.py): rebuilds the catalog by downloading exact artifacts from approved hosts, verifying SHA/size, and writing a receipt. It follows no redirects and executes no package lifecycle scripts.
- [`results/catalog-build.json`](results/catalog-build.json): exact download/verification receipt.
- [`results/durable-storage.json`](results/durable-storage.json): read-only GitHub API proof that the catalog bytes at immutable pushed commit `b5c49dfecfdd86decc688e1e7ab44ac405c39626` match the local catalog SHA-256 `9d2bcf4144b5ba6f8f3cd07e713c02bc19ad9982c82d9b7e6f969c5342cde72a`.
- [`results/final-validation.json`](results/final-validation.json): internal consistency validation of all JSON receipts and status vocabulary.
- All JSON/Markdown receipts in this verification directory are Git-tracked. The `/tmp` runtime prefixes and `/home/user/arena-webkit-clean3` are **reconstructible session state**, not durable storage.

## What is reconstructible

`restore` installs pinned npm/PyPI artifacts into an owned prefix with `--ignore-scripts`, a private `TMPDIR`, and SHA-verified downloads. It never uses sudo, apt, a blocked CDN, a new Actions workflow, or a browser installer download. A fresh session must rerun `restore`, `detect`, and the needed smoke tests.

```bash
python3 tools/arena-runtime-manager/arena_runtime_manager.py \
  restore --profiles media documents ocr node-runtime \
  --prefix /tmp/arena-w11-runtime

python3 tools/arena-runtime-manager/arena_runtime_manager.py \
  detect --prefix /tmp/arena-w11-runtime

python3 tools/arena-runtime-manager/arena_runtime_manager.py \
  smoke --prefix /tmp/arena-w11-runtime \
  --results-dir verification/arena-capability-expansion-2026-12-13/results \
  --work /tmp/arena-w11-runtime-smoke
```

Additional subcommands:

```bash
# Re-probe permitted/blocked sources and regenerate the availability table.
python3 tools/arena-runtime-manager/arena_runtime_manager.py sources

# Read-only CI metadata/annotation recovery; creates no run or artifact download.
python3 tools/arena-runtime-manager/arena_runtime_manager.py ci-evidence

# Prove the catalog bytes are recoverable at an immutable pushed commit.
python3 tools/arena-runtime-manager/arena_runtime_manager.py durable-check --ref <commit-sha>

# Render the canonical capability report from capability-status.json + receipts.
python3 tools/arena-runtime-manager/arena_runtime_manager.py report
```

## Profiles

| Profile | Purpose | Status |
|---|---|---|
| `media`, `documents`, `ocr`, `node-runtime` | 20 verified artifacts; restore + real smoke receipts | `VERIFIED_SESSION_SPECIFIC` |
| `chromium`, `webkit`, `firefox-alt` | browser matrix material; Chromium/WebKit launches PASS, vanilla Firefox negative control | `PARTIAL` |
| `firefox` | official Playwright r1572/159.0 source | `BLOCKED` |
| `documents-optional` | `fpdf2` artifact verified, but `defusedxml`/`fonttools` dependencies not cataloged | `PARTIAL` |

## Evidence rules

- Status vocabulary: `VERIFIED`, `VERIFIED_SESSION_SPECIFIC`, `PARTIAL`, `BLOCKED`, `NOT_TESTED`, `UNSAFE`. A zero exit code alone is not a generic PASS; the aggregate smoke status reflects the strictest per-operation receipt.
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
