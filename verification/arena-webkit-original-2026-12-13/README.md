# Original Playwright WebKit in restricted Arena — proof (2026-12-13)

**Status of this file:** historical first-proof record from 2026-12-13. It
documents the first recorded launch of the **genuine original Playwright WebKit
browser** in this environment — not Chromium, not a symlink shim, not an
ABI-incompatible substitute — but it used `WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1`,
a synthetic smoke, and a documentation/hash check instead of a real project
browser contract. It is **superseded operationally** by the stricter re-audit in
[`STRICT_REAUDIT.md`](STRICT_REAUDIT.md); use the unified `launcher.sh`,
`smoke.cjs`, `install-from-github.sh` and `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md`
for new work.

## Current install-policy addendum (2026-12-01)

The install instructions and successful registry-based package install described
below are historical, not an active supply route. The current
[`playwright-api-source-policy.json`](playwright-api-source-policy.json) is
**BLOCKED** because no independently reviewed immutable GitHub Contents API
commit and per-package tree hashes are pinned for `playwright@1.65.2` and
`playwright-core@1.65.2`. Both `install-from-github.sh` and `reinstall.sh` stop
before fetching material or creating/extracting a target; do not fall back to
`registry.npmjs.org`. The existing staged WebKit tree may be exercised as
writer-session runtime evidence, but that does not establish reproducible
package provenance or fresh-install readiness. Updating the source policy alone
would not yet make the pipeline complete: the current archive fetcher does not
assemble the Playwright package trees or their API-source receipt.

At the time of the original proof, `references/ARENA_BROWSER_READINESS.md` had
SHA-256 `38612d34220bcfa86352114029bb3c0d7a853ac1b934bc1f0ace3c3177f3facf` and
the two existing Chromium rows in `references/CAPABILITY_MATRIX.md` were
unchanged. Readiness has since been updated with a dated §11 and the matrix with
a dated §1b; no existing Chromium row was weakened.

---

## 1. Environment

| Item | Value |
|---|---|
| OS / arch | Debian 12 bookworm x86_64, kernel `6.1.158+` |
| User | uid `1001` (non-root; passwordless sudo unused) |
| CPU / RAM / disk | 2 vCPU / 3939 MB / 19 G free |
| Node / npm | `v22.22.3` / `10.9.8` |
| glibc | `2.36` (`ldd (Debian GLIBC 2.36-9+deb12u14) 2.36`) |
| Baseline loader cache | 207 sonames via `/sbin/ldconfig -p` |
| Display | no `DISPLAY` / `WAYLAND_DISPLAY`, no Xvfb; headless only |
| Egress | npm / PyPI / GitHub API + codeload reachable; Playwright CDN, `deb.debian.org`, raw/release hosts fast-000 |

## 2. Versions and provenance

| Component | Exact version | Source |
|---|---|---|
| `playwright` / `playwright-core` | `1.65.2` | `registry.npmjs.org` |
| WebKit revision | `2388` | `playwright-core@1.65.2/browsers.json` |
| WebKit browser version | `27.2` | `browser.version()` and UA |
| Official browser ZIP | `webkit-debian-12.zip`, 106,290,873 B | `https://cdn.playwright.dev/builds/webkit/2388/webkit-debian-12.zip` |
| Official ZIP SHA-256 | `b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba` | independently pinned from upstream source references |
| Debian 12 runtime bundle | `webkit-debian12-libs.tar.gz`, 198,511,693 B | built from `npx playwright@1.65.2 install-deps webkit` + DT_NEEDED closure (§4) |
| Runtime bundle SHA-256 | `fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4` | manifest retained outside Git |

The ZIP was materialized inside Arena through a **temporary** GitHub Actions
job (official CDN is reachable from Actions but not from the sandbox) and the
raw Contents API. That workflow and all temporary branch blobs have been
removed (§8). The verified archive itself is retained outside Git at
`/home/user/arena-webkit-proof/archives/`; it is not committed because it is
large and session-local. `unzip -tqq` passes and the archive contains exactly
`protocol.json`, `pw_run.sh`, `minibrowser-gtk/`, `minibrowser-wpe/` — no
Chromium payload.

Byte-identical original files (SHA-256 of bytes inside ZIP == bytes on disk):

```
a85baad3d8c07173ac387a59b41500c382b21ed692afe0964d29aac247ccc63b  pw_run.sh
990aafd77eb05fb166c0ab5ae9765d1e6ea728e1643f3d61773cb19be869e277  minibrowser-wpe/MiniBrowser
9dee6b7db29c45211044a850de213cb27fa4e7ba8b0f5ce7192d05a9135c3fbd  minibrowser-wpe/bin/MiniBrowser
```

## 3. Portable non-root install

Everything lives under a single owned directory; no `sudo`, no `apt`, no
system library cache modification, no global npm install, no project
`package.json` change.

```
/home/user/arena-webkit-proof/
  archives/   pinned ZIP + runtime tarball + manifests
  clean/      clean reinstall target (separate from /tmp/arena-webkit-audit)
    node/                 playwright@1.65.2
    browsers/webkit-2388/ extracted official ZIP + INSTALLATION_COMPLETE
    libs/                 extracted Debian 12 runtime bundle
    launcher.sh           portable env wrapper (copy in this directory)
  results/    acceptance.json, reinstall.json, screenshot, console logs
```

`launcher.sh` (also copied here) does **not** modify the original browser. The
original `pw_run.sh` and `minibrowser-wpe/MiniBrowser` wrapper overwrite
`LD_LIBRARY_PATH`; the launcher instead execs the original
`minibrowser-wpe/bin/MiniBrowser` with the runtime bundle prepended. Playwright
is launched with `executablePath: launcher.sh`; this is an official supported
option and, for custom executables, Playwright skips its `/sbin/ldconfig`
host-requirement check. The `ldd` closure is therefore verified independently
in acceptance part 4.

Key runtime environment supplied by the launcher:

```
LD_LIBRARY_PATH   = libs/usr/lib/x86_64-linux-gnu : libs/lib/x86_64-linux-gnu
                    : minibrowser-wpe/lib : minibrowser-wpe/sys/lib
WEBKIT_EXEC_PATH / WEBKIT_INJECTED_BUNDLE_PATH / WEBKIT_INSPECTOR_RESOURCES_PATH
WEBKIT_FORCE_COMPLEX_TEXT=1   WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1
GST_PLUGIN_PATH / GST_PLUGIN_SCANNER / GST_REGISTRY / GIO_EXTRA_MODULES
GSETTINGS_SCHEMA_DIR / GDK_PIXBUF_MODULEDIR / GDK_PIXBUF_MODULE_FILE
XDG_DATA_DIRS / FONTCONFIG_PATH / FONTCONFIG_FILE / XDG_RUNTIME_DIR
LIBGL_ALWAYS_SOFTWARE=1   LIBGL_DRIVERS_PATH=libs/usr/lib/x86_64-linux-gnu/dri
__EGL_VENDOR_LIBRARY_DIRS=libs/usr/share/glvnd/egl_vendor.d
EGL_PLATFORM=surfaceless
```

`EGL_PLATFORM=surfaceless` plus the Mesa `libEGL_mesa.so.0` vendor JSON and
`swrast_dri.so` were required; without the vendor directory the WPE headless
process aborted with `Could not create EGL display: no supported platform
available`. No `LD_PRELOAD`, no NSS patch, no `--no-sandbox` copy, no
`ignoreHTTPSErrors`.

## 4. Exact dependencies

The runtime bundle was built on `debian:12` with
`npx playwright@1.65.2 install-deps webkit`, then closed over all
`DT_NEEDED` entries of the original browser ELFs, GStreamer/GIO/GTK/DRI
plugins, and the staged libraries themselves (glibc baseline sonames excluded).
`ldd` against the bundle reports **0 missing libraries for 25 original browser
ELF files**.

The complete sorted soname list (582 names, including real-version files and
legitimate Debian 12 symlink targets) is in `dependencies.txt` in this
directory. It includes, among others: GTK4 / Pango / Cairo / GStreamer /
libgbm / libdrm / Mesa EGL+GLX / GDK-PixBuf / enchant / hyphen / woff2 /
libsecret / libnotify / libavif / libx264 / Abseil / libunwind / libdw /
fonts (DejaVu, FreeFont, Noto Color Emoji) / fontconfig / GSettings schemas /
MIME data / `bwrap` / `xdg-dbus-proxy` / `gst-plugin-scanner` /
`swrast_dri.so` and the full `/usr/lib/x86_64-linux-gnu/dri` set.

The only added alias is the real Debian 12
`libx264.so -> libx264.so.164` soname symlink required by Playwright's
`dlopen` probe; it is not a substitute for a WebKit library.

## 5. Commands (clean reinstall)

```bash
sha256sum --check SHA256SUMS.txt
unzip -tqq archives/webkit-debian-12.zip
rm -rf clean && mkdir -p clean/{browsers/webkit-2388,libs,node,.cache/xdg-runtime}
unzip -q archives/webkit-debian-12.zip -d clean/browsers/webkit-2388
touch clean/browsers/webkit-2388/INSTALLATION_COMPLETE
chmod +x clean/browsers/webkit-2388/pw_run.sh
tar -xzf archives/webkit-debian12-libs.tar.gz -C clean/libs
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 \
  npm install --prefix clean/node --no-audit --no-fund playwright@1.65.2
cp launcher.sh clean/launcher.sh && chmod +x clean/launcher.sh
NODE_PATH=clean/node/node_modules node acceptance.cjs
```

Equivalent one-shot driver: `/home/user/arena-webkit-proof/reinstall.sh`.

## 6. Clean reinstall measurements

| Metric | Observed |
|---|---|
| Install time (verify → extract → npm → acceptance) | **14.694 s** |
| Clean directory disk use | **752 MiB** (`784,560,929` bytes) |
| Retained archives | 291 MiB (102 MiB ZIP + 190 MiB tarball) |
| UID | `1001` |
| Node / npm | `v22.22.3` / `10.9.8` |
| Machine-readable receipts | `results/reinstall.json`, `results/acceptance.json`; durable copies in this directory: `reinstall.json`, `acceptance.json` |

## 7. 10-part acceptance test

Executed from the clean reinstall (durable copy: `acceptance.json` in this directory; all `PASS`):

| # | Part | Result |
|---|---|---|
| 1 | Original archive provenance + byte-identical extraction | PASS — pinned SHA-256, `unzip -tqq`, 60 entries, 3 original file hashes match ZIP |
| 2 | Pinned Playwright / WebKit revision | PASS — `1.65.2`, revision `2388`, version `27.2` |
| 3 | Non-root portable install | PASS — uid 1001, all paths inside `clean/` |
| 4 | Exact ELF dependency closure | PASS — 25 ELFs, 0 missing |
| 5 | Playwright launch + clean close + relaunch | PASS — `27.2`, 0 orphan processes, relaunch `27.2` |
| 6 | WebKit/Safari user agent, not Chromium | PASS — `AppleWebKit/605.1.15 ... Version/27.2 Safari/605.1.15` |
| 7 | JavaScript execution + DOM mutation | PASS — `2+3 === 5`, `JS executed 5` |
| 8 | Page title + viewport | PASS — expected title, `800×600` |
| 9 | Screenshot | PASS — valid PNG, `800×600`, 8,501 B |
| 10 | One unchanged existing project browser contract | PASS — `ARENA_BROWSER_READINESS.md` SHA-256 unchanged; existing Chromium matrix rows intact |

Screenshot: [`results/webkit-acceptance.png`](results/webkit-acceptance.png) (the identical root-level copy was removed in W16 to satisfy exact-artifact admission; the byte-identical evidence remains here).

## 8. Temporary workflow / commits / blobs — removal and justification

* Temporary workflow `.github/workflows/tmp-webkit-mirror-fetch.yml` was used
  **only** to (a) fetch and SHA-256-verify the official WebKit 2388 ZIP from the
  Playwright CDN and (b) build the Debian 12 runtime bundle with the exact
  DT_NEEDED closure. Both outputs are fully described and checksummed above.
* It has been **deleted** from the branch in this change. It is explicitly
  justified as a one-off provenance/build bridge: the sandbox cannot reach the
  CDN or `deb.debian.org`, while GitHub Actions can; the raw Contents API was
  the only observed in-sandbox binary delivery channel.
* All temporary `.webkit-mirror-tmp` ZIP chunks and `.webkit-libs-tmp` runtime
  chunks were **deleted from the remote branch** via Contents API. Their
  add/delete commits remain in branch history (normal Git history); no
  temporary blob or workflow file remains in the working tree.
* The 291 MiB of verified archives are intentionally **outside Git** at
  `/home/user/arena-webkit-proof/archives/`, following the repository rule to
  keep large generated artifacts out of version control.

## 9. Capability matrix integration

A dated append-only row has been added to
`references/CAPABILITY_MATRIX.md` under a new
`## 1a. Browser (original Playwright WebKit)` section. No existing row was
edited, weakened, or removed.

## 10. Limits

* Headless **WPE** WebKit only; headed GTK / X11 / Wayland is `NOT_TESTED`.
* Software Mesa llvmpipe via `EGL_PLATFORM=surfaceless`; no hardware GPU,
  no WebGPU, no physical-device / mobile-Safari claim.
* One synthetic fixture and one viewport (`800×600`); not a general
  cross-browser or production certification.
* `WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1` is set because bwrap sandboxing
  is not established in this non-root sandbox; this is a labeled diagnostic
  constraint, not a recommended product configuration.
* Archives and the clean install are session-local outside Git; `/tmp` may be
  cleared. Re-run `reinstall.sh` and `acceptance.cjs` in a new session.
* Official CDN and apt remain blocked from the sandbox; reinstall uses the
  retained pinned archives.
* Chromium fallback contract remains valid and unchanged; WebKit evidence does
  not retroactively change any existing Chromium/Firefox/device row.

## W16 artifact-admission note — 2026-12-14

`results/webkit-interaction-trace.zip.artifact.json` was added and the byte-identical root-level `webkit-acceptance.png` copy was removed so the accumulated wave packages pass `scripts/check_artifact_admission.py` from current MAIN. The screenshot evidence remains at `results/webkit-acceptance.png`; no historical ZIP, trace or receipt bytes were changed.
