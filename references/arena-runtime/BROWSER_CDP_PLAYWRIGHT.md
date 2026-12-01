# Browser, CDP & Playwright — Verified Recipes

**Scope:** Everything in this module is about driving a browser inside the sandbox without a system Chrome/Firefox and without a display server. The authoritative master prompt `ARENA_MAX_ENVIRONMENT_PROMPT.md` governs policy; this module is the runnable detail for browser work, including the proxy-HTTPS case the baseline does not cover.

**Verification legend (used across all `arena-runtime/` modules):**
- `[V5]` — independently replayed in 5th sandbox `arena/fda2ede7` (2026-12-01, Debian 12, Node 22.22.3, Python 3.11.2, `@sparticuz/chromium@158.0.0`, `playwright-core@1.65.1`, Chromium `158.0.8127.0`).
- `[PEER]` — executed and reported by PR #602 peer sessions; directionally trusted but not re-run by `arena/fda2ede7`.
- `[EXP]` — engineering expectation; not executed anywhere in this wave.
- Do not promote a row to `[V5]` without re-running it in a fresh sandbox.

## 1. Verified launch recipe (`@sparticuz/chromium` + `playwright-core`)

Facts that make the naive recipe fail, all observed:

1. `@sparticuz/chromium` extracts to `$TMPDIR/chromium` **reusing whatever is already there**. A stale `$TMPDIR/chromium` (e.g. left by an earlier job or a concurrent agent) hijacks `executablePath()` → version mismatch or corrupt launch. Always set a fresh owned `TMPDIR` per job. `[V5]`
2. The bundled AL2023 (NSS/NSPR/expat) and SwiftShader (WebGL2/Vulkan software) shared libraries are Brotli-compressed (`*.tar.br`) inside the package. Decompress with Node's built-in `zlib`, never with a CDN tool. `[V5]`
3. `Chromium.args` includes `--disable-web-security`. **Never spread `Chromium.args`.** Pass only the minimal flags. `[V5, policy]`
4. Missing `LD_LIBRARY_PATH` (process startup only) → `error while loading shared libraries: libnss3.so`. `[V5]`

```bash
set -euo pipefail
JOB=$(mktemp -d /tmp/arena-browser-XXXX)
TOOL="$JOB/tools"; LIBS="$JOB/libs"; JOB_TMP="$JOB/jobtmp"
mkdir -p "$JOB_TMP"
npm install --prefix "$TOOL" --no-audit --no-fund --ignore-scripts \
  @sparticuz/chromium@158.0.0 playwright-core@1.65.1
node - "$TOOL" "$LIBS" <<'NODE'
const fs = require('fs'), z = require('zlib'), path = require('path');
const [tool, libs] = process.argv.slice(2);
for (const name of ['al2023', 'swiftshader']) {
  const src = path.join(tool, 'node_modules/@sparticuz/chromium/bin', `${name}.tar.br`);
  const dst = path.join(libs, `${name}.tar`);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, z.brotliDecompressSync(fs.readFileSync(src)));
}
NODE
tar -xf "$LIBS/al2023.tar" -C "$LIBS"
tar -xf "$LIBS/swiftshader.tar" -C "$LIBS"
echo "libs: $LIBS/lib"   # al2023 extracts to $LIBS/lib/lib*.so*; swiftshader extracts to $LIBS/lib*.so* + vk_swiftshader_icd.json
```

Launch (Node, run with CWD inside `$TOOL` so package resolution works):

```js
import Chromium from '@sparticuz/chromium';
import { chromium } from 'playwright-core';
const executablePath = await Chromium.executablePath();   // uses $TMPDIR
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
try {
  console.log(browser.version());   // assert, e.g. 158.0.8127.0
  const page = await browser.newPage();
  await page.setContent('<title>Arena smoke</title><p>ready</p>');
  if (await page.title() !== 'Arena smoke') throw new Error('smoke failed');
} finally {
  await browser.close();
}
```

```bash
cd "$TOOL"
env TMPDIR="$JOB_TMP" LD_LIBRARY_PATH="$LIBS/lib:$LIBS" node smoke.mjs
```

**Expected output:** `158.0.8127.0` then exit 0. `[V5]`

Cleanup contract: `rm -rf "$JOB"` — only if `$JOB` is the directory this script created. Never remove a predictable shared path (`/tmp/chromium*`) another agent may own; the `mktemp` prefix makes ownership unambiguous. `[V5, ownership]`

## 2. Zero-Playwright raw CDP (Node 22 built-in `WebSocket`)

`[V5]` — connect to `Target`/`Page` domains over WebSocket. Recipe sketch:

```bash
CHROME=$(env TMPDIR="$JOB_TMP" LD_LIBRARY_PATH="$LIBS/lib:$LIBS" \
  node -e "import('@sparticuz/chromium').then(m=>m.default.executablePath()).then(p=>console.log(p))")
"$CHROME" --no-sandbox --disable-dev-shm-usage --remote-debugging-port=0 \
  --user-data-dir="$JOB/user-data" about:blank 2>"$JOB/chrome-stderr.log" &
CHROME_PID=$!
WS=$(grep -o 'ws://[^ ]*' "$JOB/chrome-stderr.log" | head -1)   # "DevTools listening on ws://127.0.0.1:<port>/devtools/browser/<id>"
node --input-type=module <<'NODE'
const ws = new WebSocket(process.env.WS);
ws.addEventListener('open', () => { ws.send(JSON.stringify({ id: 1, method: 'Target.getTargets' })); });
ws.addEventListener('message', (ev) => { console.log(ev.data); ws.close(); process.exit(0); });
NODE
kill $CHROME_PID; rm -rf "$JOB"
```

Notes: ephemeral port (`--remote-debugging-port=0`) plus stderr scraping avoids collisions; always pass a fresh `--user-data-dir` and kill the process group explicitly. Use raw CDP when Playwright is unavailable or you need browsers Playwright doesn't drive; prefer Playwright for anything with multiple targets/pages. `[V5]`

## 3. Browser HTTPS in an intercepted-proxy sandbox (disposable NSS DB)

Facts every browser test here must internalize `[V5]`:

- Chromium uses NSS (`$HOME/.pki/nssdb`), **not** the OS OpenSSL bundle and not Node's CA store.
- Bare launch → `ERR_CERT_AUTHORITY_INVALID` on every `https://` URL (`ignoreHTTPSErrors` defaults to `false`; leave it that way).
- `certutil` is **not** preinstalled; apt is unreachable.
- The proxy CA (`O=E2B, CN=E2B Proxy CA`) is at `/usr/local/share/ca-certificates/e2b-ca.crt`.
- `--ignore-certificate-errors-spki-list=<CA-SPKI>` does **not** fix this — the proxy issues a fresh per-host leaf, so the CA's SPKI never matches the presented chain (tested: still `ERR_CERT_AUTHORITY_INVALID`). `[V5, negative]`

Verified recipe — import the proxy CA into a **disposable per-job** NSS DB with `ctypes` (reuses the AL2023 NSS libs; no system modification):

```python
import ctypes, base64, re, sys
from pathlib import Path

LIBS = '<LIBS>/lib'                      # al2023 lib dir (§1)
CA_HOME = Path(sys.argv[1])              # mktemp -d; Chromium will use $CA_HOME/.pki/nssdb
db = CA_HOME / '.pki' / 'nssdb'; db.mkdir(parents=True)
for name in ('libplds4.so', 'libplc4.so', 'libnspr4.so', 'libnssutil3.so', 'libnss3.so'):
    ctypes.CDLL(f'{LIBS}/{name}', mode=ctypes.RTLD_GLOBAL)
nss = ctypes.CDLL(f'{LIBS}/libnss3.so')
for fn, restype in [('NSS_InitReadWrite', ctypes.c_int)]:
    getattr(nss, fn).restype = restype
print('init ->', nss.NSS_InitReadWrite(f'sql:{db}'.encode()))

slot = nss.PK11_GetInternalKeySlot()
nss.PK11_GetInternalKeySlot.restype = ctypes.c_void_p
slot = nss.PK11_GetInternalKeySlot()
nss.PK11_NeedUserInit.restype = ctypes.c_int
nss.PK11_NeedUserInit.argtypes = [ctypes.c_void_p]
nss.PK11_InitPin.restype = ctypes.c_int
if nss.PK11_NeedUserInit(slot):
    print('initpin ->', nss.PK11_InitPin(slot, None, b''))   # empty initial PIN is allowed

pem = Path('/usr/local/share/ca-certificates/e2b-ca.crt').read_text()
der = base64.b64decode(re.sub(r'-----(BEGIN|END) CERTIFICATE-----|\s+', '', pem))
der_buf = (ctypes.c_ubyte * len(der)).from_buffer_copy(der)

class SECItem(ctypes.Structure):
    _fields_ = [('type', ctypes.c_uint), ('data', ctypes.POINTER(ctypes.c_ubyte)), ('len', ctypes.c_uint)]
certdb = nss.CERT_GetDefaultCertDB()
nss.CERT_GetDefaultCertDB.restype = ctypes.c_void_p
certdb = nss.CERT_GetDefaultCertDB()
nss.__CERT_DecodeDERCertificate.restype = ctypes.c_void_p
nss.__CERT_DecodeDERCertificate.argtypes = [ctypes.POINTER(SECItem), ctypes.c_int, ctypes.POINTER(SECItem)]
cert = nss.__CERT_DecodeDERCertificate(ctypes.byref(SECItem(0, der_buf, len(der))), 1, None)
print('decode ->', bool(cert))

nss.PK11_ImportCert.restype = ctypes.c_int
nss.PK11_ImportCert.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_ulong, ctypes.c_char_p, ctypes.c_int]
print('import ->', nss.PK11_ImportCert(slot, cert, 0, b'e2b-proxy-ca', 1))   # CK_INVALID_HANDLE = 0

nss.CERT_FindCertByNickname.restype = ctypes.c_void_p
nss.CERT_FindCertByNickname.argtypes = [ctypes.c_void_p, ctypes.c_char_p]
perm = nss.CERT_FindCertByNickname(certdb, b'e2b-proxy-ca')
class CERTCertTrust(ctypes.Structure):
    _fields_ = [('sslFlags', ctypes.c_uint), ('emailFlags', ctypes.c_uint), ('objectSignFlags', ctypes.c_uint)]
nss.CERT_DecodeTrustString.restype = ctypes.c_int
nss.CERT_DecodeTrustString.argtypes = [ctypes.POINTER(CERTCertTrust), ctypes.c_char_p]
trust = CERTCertTrust()
print('decodetrust ->', nss.CERT_DecodeTrustString(ctypes.byref(trust), b'C,,'))  # trust CA for SSL
nss.CERT_ChangeCertTrust.restype = ctypes.c_int
nss.CERT_ChangeCertTrust.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.POINTER(CERTCertTrust)]
print('changetrust ->', nss.CERT_ChangeCertTrust(certdb, perm, ctypes.byref(trust)))  # DB handle first!
nss.NSS_Shutdown()
```

Two ctypes traps that segfault otherwise (both cost a crash to learn) `[V5]`:

- Set `restype = c_void_p` on every handle-returning NSS call **before** calling it; ctypes defaults to 32-bit `int` and truncates pointers.
- `CERT_ChangeCertTrust(certdb, cert, &trust)` takes the **DB handle as first argument**; `__CERT_DecodeDERCertificate` decodes DER from a `SECItem*`; `CERT_NewTempCertificate` is the wrong call for permanent import (use `PK11_ImportCert`).

Use it: launch with `HOME=<CA_HOME>` (Chromium resolves `$HOME/.pki/nssdb`). Verified result with `ignoreHTTPSErrors` unset:
- `https://api.github.com/zen` → **200** (`"It's not fully shipped until it's fast."`) `[V5]`
- `https://127.0.0.1:4443/` (self-signed) → **`net::ERR_CERT_AUTHORITY_INVALID`** (negative control — proves real enforcement, not a blanket bypass) `[V5]`

Cleanup: `rm -rf <CA_HOME>` after the job; the DB contains no secrets, but it pins your job's trust and should not leak across jobs.

Node equivalent alternative: `NODE_EXTRA_CA_CERTS` works for Node HTTPS but has **no effect on Chromium**; `ignoreHTTPSErrors: true` disables enforcement for everything including your negative controls — do not use it for any security-relevant check.

## 4. Graphics — WebGL2 and (opt-in) WebGPU via SwiftShader

- **WebGL2**: works out of the box once the SwiftShader libs are on `LD_LIBRARY_PATH` (software rasterizer). `canvas.getContext('webgl2')` returns a context; render targets are real but CPU-rastered. `[V5]`
- **WebGPU**: default headless launch → `navigator.gpu.requestAdapter()` resolves to **`null`** (GPU process disabled in headless and no hardware). To get the software fallback adapter you must pass **all** of:
  `--enable-unsafe-webgpu --enable-features=Vulkan,UseSkiaRenderer --use-vulkan=swiftshader --enable-unsafe-swiftshader`
  → `requestAdapter({ fallbackAdapter: true })` returns `{ isFallbackAdapter: true, architecture: "swiftshader" }` and `requestDevice()` succeeds. `[V5]`
- This is SwiftShader (CPU). It proves API wiring and shader-compile issues, **not** hardware performance, memory pressure, or GPU-process stability. Report `isFallbackAdapter` whenever you claim WebGPU works.
- `/dev/dri` and `/sys/bus/pci` are absent; there is no GPU device on the instance. `[V5]`

## 5. Playwright audit traps (verified)

- **`storageState()`** omits IndexedDB unless you call `context.storageState({ indexedDB: true })`; the same call still excludes OPFS. Per the baseline browser module, `storageState({ opfs: true })` **can** round-trip OPFS on secure origins (restore yields working files) — my `{ indexedDB: true }`-only replay reproduced `NotFoundError`, which is consistent. OPFS also persists in a persistent `--user-data-dir`. When serializing state with `credentials: true`, beware it may include virtual-passkey material — treat any captured `storageState` as sensitive; never share or commit it. `[V5 + baseline/PEER]`
- IndexedDB and OPFS both work on loopback (`http://127.0.0.1:<port>`) because loopback counts as a secure context; on non-secure origins OPFS writes throw. `[V5]`
- **Accessibility assertions**: `page.locator(...).ariaSnapshot()` and the raw CDP AX tree are the reliable primitives for "dialog has an accessible name / focus is inside"; static DOM queries miss focus/`inert` behavior. `[V5]`
- **`recordVideo`**: Playwright drives its own ffmpeg pipeline. `playwright-core` does not bundle ffmpeg; pointing `PLAYWRIGHT_BROWSERS_PATH` at an `ffmpeg-1013/ffmpeg-linux` shim built from `@ffmpeg-installer/ffmpeg` produces WebM/VP9 (verified: VP9 Profile 0, 320×180, 1.32 s, 5 217 B). The 2018 `@ffmpeg-installer` build breaks `agent-browser record stop` (RGBA + libvpx 1.7.0 `auto_alt_ref` incompatibility) — pipeline-specific, do not generalize. `[PEER]`
- **Viewport recording rule** (peer-verified): Playwright `recordVideo` captures only the recorded viewport, e.g. `482/496/1149/1116 px`-wide rows from different runs are **not mutually diffable**; keep one viewport across evidence screenshots/videos you intend to compare. `[PEER]`
- **`recordVideo` size trap**: recorded frames after `page.close()` flush asynchronously; `video.path()` is valid only after `context.close()`. `[EXP]`
- **Speech**: speech **output** (e.g. espeak-ng WASM) works offline; speech **input**/recognition does not — the models/backends are unreachable in this egress. `[PEER]`

## 6. Memory accounting for multi-process browsers

`RLIMIT_AS` does **not** bound V8/Chromium — the JS heap and WASM reservations are multi-GB *virtual* cages. Bound children with `RLIMIT_NOFILE`/timeouts, monitor real usage via `/sys/fs/cgroup$(grep -E '^0::' /proc/self/cgroup | cut -d: -f3)/memory.current` (namespaced form; the naive `/sys/fs/cgroup/memory.current` does not exist on this image) for the sandbox and `cat /proc/<pid>/smaps_rollup` → `Pss:` per browser process; summing `VmRSS` double-counts pages shared across renderer/GPU processes. `[V5 for PSS files present; methodology peer-verified]`
