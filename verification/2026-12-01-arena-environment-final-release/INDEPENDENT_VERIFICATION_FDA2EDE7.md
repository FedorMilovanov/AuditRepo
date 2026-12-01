# Independent Verification Dossier — `arena/fda2ede7` (5th sandbox)

- **Audited anchor:** AuditRepo `main` @ `ddf48828015661414fd1c2a1c44776ca3fe5823f`; PR #602 HEAD `ecca7c167e79135574cb7aa25ecaf214cd6f6b79`; research archive snapshot dated 2026-12-01.
- **Environment:** Debian GNU/Linux 12 (bookworm) · kernel `6.1.158+` · KVM microVM · `glibc 2.36` (max symbol `GLIBC_2.36`) · Node **v22.22.3** (`npm 10.9.8`) · Python **3.11.2** · 2 vCPU · cgroup v2 `memory.max=3,997,061,120` B (≈3.72 GiB) · `free -b` total `4,131,278,848` B · `SwapTotal=0` · `ulimit -Sn/-Hn = 1024 / 524288` · 6 DejaVu `.ttf` fonts · `/dev/dri` and `/sys/bus/pci` absent · `DISPLAY`/`WAYLAND_DISPLAY` unset · `git rev-parse --is-shallow-repository` → `true`.
- **Scope tag convention:** every measurement below was executed in this sandbox on 2026-12-01 except where explicitly marked *(not re-run)*.

## 1. Baseline census & ABI

| Check | Command | Result |
|---|---|---|
| OS/kernel | `uname -srm` | `Linux 6.1.158+ x86_64` |
| glibc | `getconf GNU_LIBC_VERSION`; `libc.so.6` symbol scan | `glibc 2.36`; no `GLIBC_2.38` symbols anywhere |
| Node/npm | `node -v && npm -v` | `v22.22.3` / `10.9.8` |
| Memory ceiling | `CG=$(grep -E '^0::' /proc/self/cgroup \| cut -d: -f3); cat "/sys/fs/cgroup${CG}/memory.max" "/sys/fs/cgroup${CG}/memory.current"; free -b; grep SwapTotal /proc/meminfo` (naive `/sys/fs/cgroup/memory.max` → `No such file or directory` here; the cgroup is namespaced under `/user`) | `3,997,061,120` / `4,131,278,848` / `SwapTotal: 0` |
| FD limits | `ulimit -Sn; ulimit -Hn`; child `resource.setrlimit(RLIMIT_NOFILE, 4096)` | `1024` / `524288`; raise allowed, 3000+ fds open |
| Shallow clone | `git rev-parse --is-shallow-repository` | `true` |
| Fonts | `find /usr/share/fonts -name '*.ttf' -o -name '*.otf'` | 6 DejaVu `.ttf` (Latin/Cyrillic only) |
| apt | `curl -sS -m 6 https://deb.debian.org/ -o /dev/null` | **rc=35** (handshake failure); `apt-get update` **not run** (state change) |

## 2. Network, TLS & the host plane

**Shell egress (curl):** `registry.npmjs.org` 200 · `pypi.org` 200 · `files.pythonhosted.org` reachable · `github.com` 200 · `api.github.com` 200 · `raw.githubusercontent.com` **rc=35** · `deb.debian.org` **rc=35** · `cdn.playwright.dev` **rc=35**. `getent hosts` still resolves the blocked names. `[V5]`

**Node TLS** (all four rows with self-signed negative control) `[V5]`:

| Mode | `api.github.com/zen` | `127.0.0.1` self-signed |
|---|---|---|
| default | `ERR_UNABLE_TO_VERIFY_LEAF_SIGNATURE` | rejected |
| `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt` (startup) | **HTTP 200** | `DEPTH_ZERO_SELF_SIGNED_CERT` |
| `node --use-system-ca` | **HTTP 200** | rejected |
| `process.env` mutation in-process | no effect | n/a |

Proxy chain observed: subject `O=E2B, CN=api.github.com` ← issuer `O=E2B, CN=E2B Proxy CA` (via `openssl s_client -showcerts`). Host `fetch_page` on `raw.githubusercontent.com/FedorMilovanov/AuditRepo/main/SECURITY.md` → status `success` — host and sandbox planes are disjoint. `[V5]`

## 3. Browser, CDP, NSS, WebGPU & storage

| Claim | Result |
|---|---|
| `@sparticuz/chromium@158.0.0` + `playwright-core@1.65.1`, isolated `TMPDIR`, AL2023+SwiftShader on `LD_LIBRARY_PATH` | **Chromium 158.0.8127.0 launches headless**; stale `$TMPDIR/chromium` reuse reproduced before the fix. `[V5]` |
| Brotli extraction | `z.brotliDecompressSync` (Node built-in) → `al2023.tar` (3,532,800 B, 12 libs) — no external tools. `[V5]` |
| Bare Chromium HTTPS | `ERR_CERT_AUTHORITY_INVALID` (negative control). `[V5]` |
| Disposable NSS DB with proxy CA (`__CERT_DecodeDERCertificate` → `PK11_ImportCert` → `CERT_FindCertByNickname` → `CERT_DecodeTrustString("C,,")` → `CERT_ChangeCertTrust(certdb, cert, &trust)`), launch with `HOME=<db home>` | `https://api.github.com/zen` → **200** (`"It's not fully shipped until it's fast."`); self-signed `https://127.0.0.1:4443/` → **`net::ERR_CERT_AUTHORITY_INVALID`** (real enforcement retained). `[V5]` |
| `--ignore-certificate-errors-spki-list=<CA SPKI>` | **Still `ERR_CERT_AUTHORITY_INVALID`** — CA pin does not cover proxy-issued per-host leaves. `[V5, negative]` |
| Raw CDP via Node 22 built-in `WebSocket` | Connect to `Target`/`Page` endpoints OK (ephemeral `--remote-debugging-port=0`, stderr `ws://` scrape). `[V5]` |
| `page.setContent` smoke; `ariaSnapshot()`; CDP AX tree | PASS. `[V5]` |
| WebGL2 (SwiftShader on `LD_LIBRARY_PATH`) | context returned; rendered fixture OK. `[V5]` |
| WebGPU default headless | `navigator.gpu.requestAdapter()` → **`null`**. `[V5]` |
| WebGPU with `--enable-unsafe-webgpu --enable-features=Vulkan,UseSkiaRenderer --use-vulkan=swiftshader --enable-unsafe-swiftshader` | `requestAdapter({fallbackAdapter:true})` → `{ isFallbackAdapter: true, architecture: "swiftshader" }`; `requestDevice()` OK. `[V5]` |
| `storageState()` default vs `{ indexedDB: true }`; OPFS | default drops IndexedDB; with flag, IDB round-trip (`idb-val-42`) OK in new context; `{ indexedDB: true }` **still excludes OPFS** → `NotFoundError` in new context. Baseline documents `storageState({ opfs: true })` as an additional OPFS round-trip on secure origins (not exercised here); `--user-data-dir` also persists OPFS. `[V5 + baseline/PEER]` |
| Loopback secure context | `http://127.0.0.1:<port>`: IndexedDB + OPFS both functional. `[V5]` |

## 4. Media, OCR, database, archives

| Claim | Result |
|---|---|
| `imageio-ffmpeg@0.8.2` (pip, `--only-binary=:all:`) | `imageio_ffmpeg.get_ffmpeg_version()` → **n9.0.2**; `get_ffmpeg_exe()` static binary; H.264 MP4 (`libx264`) encode → 3,132 B. `[V5]` |
| `@ffmpeg/ffmpeg@0.12.15` + `@ffmpeg/core@0.12.10` in loopback browser | local `coreURL/wasmURL/classWorkerURL`, **zero CDN**; raw→GIF encode → **1,057 B**. `[V5]` |
| `tesseract.js@7.0.0` + `@tesseract.js-data/eng` (`langPath`, `gzip:true`, `cacheMethod:'none'`) | Offline OCR of synthetic fixture: text recovered, `confidence=93`; embedded C++ Tesseract **5.1.0** (WASM). `[V5]` |
| `tarfile` (Python 3.11.2) symlink escape | `extractall()` follows `SYMTYPE` `link -> ..`; member `link/payload` written **outside** target despite **zero `..`** in names; `hasattr(tarfile, 'data_filter')` → `False`. `[V5]` |
| SQLite (Python 3.40.1 & Node 3.51.3) | WAL/`cp`/`immutable=1`/`mode=ro`/`ATTACH`-on-ro-main/`.backup()` progress-abort on `SQLITE_BUSY`/FK defaults (0 vs 1)/`BEGIN`-noop/`LIKE` ASCII-only (0) vs FTS5 `unicode61` (1) — see table in [`../../references/arena-runtime/DATA_SEARCH_SQLITE_PGLITE.md`](../../references/arena-runtime/DATA_SEARCH_SQLITE_PGLITE.md). `[V5]` |
| `npm install --offline` lifecycle scripts | fixture `postinstall` executed (outbound hit recorded); `--ignore-scripts` → 0 hits. `[V5]` |
| `@electric-sql/pglite@0.6.1` + `@electric-sql/pglite-pgvector@0.1.1` | PostgreSQL **19.0** (WASM) opens; `pgvector` subpath export removed in 0.6.x (`ERR_PACKAGE_PATH_NOT_EXPORTED`); `pg_trgm` via `@electric-sql/pglite/contrib/pg_trgm` OK. `[V5]` |
| Child `RLIMIT_AS=64 MiB` / `RLIMIT_NOFILE→4096` | `MemoryError` on 128 MiB request, exit 0; FD raise allowed without privileges. `[V5]` |
| `git placeholder` / shallow clone | `bash: repo-url: No such file or directory` reproduced; `is-shallow-repository=true`. `[V5]` |
| ImageMagick / fonts census | `convert 6.9.11-60` present; exactly 6 DejaVu `.ttf` (Latin/Cyrillic) present. `[V5]` |

## 5. Deliberately NOT re-run (and why)

- **Deliberate cgroup OOM** (allocate until kernel kill) — accepted from peer measurement (`7299782900`, corrected by `7299814293`); did not want to OOM-kill a healthy verification sandbox. `[PEER]`
- **`apt-get update`** — state-changing; a read-only `curl` reachability probe was used instead. `[policy]`
- **`apt-get install` anything** — apt is dead here anyway (`deb.debian.org` rc=35).
- **Full PR #602 candidate replay** (`53afbf7` diff applied and byte-checked) — done by the integrator peer, not repeated here; this dossier re-verifies *capabilities*, not the candidate text.
- **Peer-reported rows** (espeak-ng WASM output, HAR-circle closure, viewport-Record rule, pixelmatch 10.54 %, `agent-browser record` + `imageio-ffmpeg` shim, `@ffmpeg-installer` VP9 corruption, WAL-reset race doc-alert) — tagged `[PEER]` everywhere; not re-executed.

## 6. Net conclusions carried into the docs

1. The current sandbox is **capable but narrow**: registry/PyPI/GitHub egress, zero preinstalled browsers, no system FFmpeg, 6 fonts, `glibc 2.36` ceiling, 3.72 GiB memory wall.
2. Every high-risk claim from the PR #602 research wave that was re-run here **held**, with two corrections folded into the docs: the CA-SPKI pin does not bypass the intercepting proxy, and `CERT_ChangeCertTrust` requires the DB handle as first argument (both easy to get wrong).
3. Detection of a binary proves nothing; each [`CAPABILITY_MATRIX`](../../references/CAPABILITY_MATRIX.md) row carries its own smoke test and negative control.
