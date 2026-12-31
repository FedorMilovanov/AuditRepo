# Unified instruction — original Playwright WebKit 2388 / 27.2 in restricted Arena

**Audience:** every MAX, SUPER MAX, and any future ASTRO coordinator/agent that needs rendered or interactive WebKit evidence.  
**Status:** `PARTIALLY_VERIFIED` (strict re-audit 2026-12-13): 8/10 PASS, point 05 PARTIAL, point 08 PENDING.  
**Owner:** Arena environment release. Read with `ARENA_BROWSER_READINESS.md` and `CAPABILITY_MATRIX.md`.

> AuditRepo currently defines **no ASTRO agent role**. `ASTRO` matches in this repository refer to the Astro framework. This instruction applies to the existing MAX / SUPER MAX coordinator roles and to any ASTRO role the owner adds later; do not invent a role or claim one was tested.

## 1. Decide whether WebKit is actually required

Chromium remains the default verified browser path in `ARENA_BROWSER_READINESS.md`. Use this WebKit path only when the acceptance criteria explicitly require WebKit/Safari engine evidence. Chromium evidence does not establish WebKit coverage, and WebKit evidence here does not establish Firefox, physical-device, GPU, or headful coverage.

Do **not** substitute Chromium, fake WebKit symlinks, system WebKitGTK/WPE, or ABI-incompatible libraries. Do not modify a project's `package.json`, lockfile, dependencies, or CI merely to obtain an Arena browser.

## 2. Permitted install source

Use only `api.github.com` raw Contents API reads of the immutable chunk blobs already present in branch `arena/c13e3c10-auditrepo` history. Verify every chunk against its stored `SHA256SUMS` and both final archives against the pinned SHA-256 values before installation.

```text
webkit-debian-12.zip          b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba
webkit-debian12-libs.tar.gz   fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4
```

Forbidden for this procedure: new GitHub Actions runs, the temporary mirror workflow, `cdn.playwright.dev`, `playwright install`, `apt`/`deb.debian.org`, `raw.githubusercontent.com`, release/artifact hosts, and retained local archive copies as the final acceptance source. The old Actions bridge is a documented historical experiment, not an approved or required step.

## 3. One-shot clean install and audit

From the repository checkout:

```bash
cd verification/arena-webkit-original-2026-12-13
./install-from-github.sh \
  --material /home/user/arena-webkit-material-github \
  --target   /home/user/arena-webkit-clean3
```

The script deletes **only** the separate `<target>` experimental runtime. It never deletes the material, the repository, durable receipts, or unrelated work. It performs:

1. `fetch-material-from-github.py` — GitHub-API material rebuild + checksum verification;
2. `reinstall.sh` — clean extraction, `prepare-runtime.py`, isolated `npm install playwright@1.65.2`, unified launcher, `audit-dependencies.py`, 10-part `acceptance.cjs`, 13-check `smoke.cjs`;
3. `sandbox-run.sh` + `sandbox-negative-controls.cjs` — external bwrap OS containment negative controls;
4. sandboxed `smoke.cjs` — 14 checks including namespace isolation;
5. `run-internal-sandbox-audit.sh` — WebKit internal-sandbox diagnostics;
6. `run-project-contract-webkit.sh` — unchanged full project browser contract on WebKit at exact HEAD;
7. `run-chromium-compatibility.sh` — existing Chromium runtime + unchanged project contract;
8. `summarize-results.py` — `results/strict-reaudit-results.json`.

Expected key results:

```text
browser.version()                 27.2
playwright / playwright-core      1.65.2
revision                          2388
acceptance                        10/10 PASS
clean interaction smoke           13/13 PASS
sandboxed interaction smoke       14/14 PASS
dependency audit                  ok=true, 0 missing ldd libs, GLIBC <= 2.36
project contract on WebKit        ok=true, browserVersion 27.2
Chromium contract                 ok=true, browserVersion 153.0.8010.0
```

## 4. Launcher and Playwright usage

The single launcher is `<install>/launcher.sh`. It execs the original `minibrowser-wpe/bin/MiniBrowser` with the portable Debian 12 runtime prepended; it does **not** modify any file from the official ZIP and does **not** export `WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS`.

```js
const { webkit } = require('playwright');
const browser = await webkit.launch({
  executablePath: '<install>/launcher.sh',
  headless: true,
  env: {
    ...process.env,
    NODE_PATH: '<install>/node/node_modules',
    PLAYWRIGHT_BROWSERS_PATH: '<install>/browsers',
    ARENA_WEBKIT_LIBS_ROOT: '<install>/libs',
    ARENA_WEBKIT_BROWSER_DIR: '<install>/browsers/webkit-2388',
    ARENA_WEBKIT_STATE_DIR: '<install>/.cache',
  },
});
```

`EGL_PLATFORM=surfaceless`, software Mesa, and `__EGL_VENDOR_LIBRARY_DIRS` are required in this headless environment. Do not add speculative NSS patches, `LD_PRELOAD`, wholesale `Chromium.args`, `--disable-web-security`, `--insecure`, or `ignoreHTTPSErrors` as convenience.

## 5. Smoke test and real project evidence

Run the unified smoke test before browser-dependent work:

```bash
NODE_PATH=<install>/node/node_modules \
ARENA_WEBKIT_INSTALL=<install> \
ARENA_INTERACTIONS_OUT=interactions-clean.json \
node verification/arena-webkit-original-2026-12-13/smoke.cjs
```

For security-sensitive runs, wrap the whole command in the external OS sandbox:

```bash
ARENA_INTERACTIONS_OUT=interactions-sandboxed.json \
verification/arena-webkit-original-2026-12-13/sandbox-run.sh \
  --install <install> --material <material> -- \
  node /arena/repo/verification/arena-webkit-original-2026-12-13/smoke.cjs
```

This is **external OS-level containment, not WebKit's own browser sandbox**. It uses `--unshare-all --share-net`; the network namespace is intentionally shared for localhost fixtures and `Seccomp=0`. Never report WebKit's internal sandbox as enabled.

For a real project contract, run the existing unchanged verifier through `run-project-contract-webkit.sh`; do not replace it with a documentation check or a newly authored smoke test.

## 6. Reporting and limits

In every handoff, report:

```text
BROWSER_ENGINE: WebKit 27.2 | Chromium 153.0.8010.0 | BOTH
INSTALL_SOURCE: api.github.com historical blobs
ARCHIVE_SHA256_VERIFIED: YES | NO
LAUNCHER: <install>/launcher.sh
DISABLE_SANDBOX_FLAG: ABSENT
EXTERNAL_BWRAP: USED | NOT_USED
INTERNAL_WEBKIT_SANDBOX: NOT_ESTABLISHED
SMOKE: PASS | FAIL
PROJECT_CONTRACT: PASS | FAIL | NOT_RUN
SECOND_AGENT_REPRODUCTION: PENDING | PASS | FAIL
COVERAGE_LIMITS: headless WPE/software Mesa; no GPU/headful/device/mobile-Safari claim
```

Do not claim a production/security certification. Point 05 remains PARTIAL and point 08 remains PENDING until a second agent reproduces the clean install in a separate session and the owner accepts the result.

## 7. Cleanup

Delete only the separate experimental runtime directory when re-testing. Keep the material, receipts, repository, and the retained historical archives. `/tmp` may be cleared between sessions; re-run `install-from-github.sh` in a fresh target when the runtime is missing.

## W18 dated correction — recovery wrapper safety (2026-12-15)

The active recovery wrappers no longer run `git checkout --` on project evidence and refuse to start when that evidence has pre-existing staged, unstaged or untracked changes. Reinstall requires a fresh private target outside material/scripts/repo and verifies the independent ZIP/LIBS SHA-256 pins before deletion or extraction. The module-resolution adapter reads `ARENA_WEBKIT_INSTALL` from the environment. Historical strict-reaudit receipts are preserved; this correction does not close point 05 `PARTIAL` or point 08 external gate `PENDING`.
