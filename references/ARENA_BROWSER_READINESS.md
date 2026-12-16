# Arena Browser Readiness — bootstrap, smoke test and evidence contract

**Status:** reusable operational instruction  
**Scope:** browser setup and browser-based verification in LM Arena sandboxes only. This document does not define the rest of the Arena environment/toolchain.

## Purpose

An agent must not assume that browser tooling is unavailable merely because Playwright, Chromium, Firefox or WebKit is not preinstalled. When the task requires browser evidence, the agent must inspect the current sandbox, bootstrap the supported browser stack when feasible, run a real smoke test, and then use it for the assigned work.

Do not install browser tooling for tasks that do not need it. Do not modify the target repository's `package.json`, lockfiles, dependencies or CI merely to obtain a local Arena browser. Keep the bootstrap isolated under `/tmp/arena-browser`.

## 1. Decide whether a browser is required

A browser is required when the requested claim depends on rendered or interactive browser behavior, including:

- layout, responsive behavior, typography, visual hierarchy or screenshots;
- navigation, routing, forms, dialogs, menus, overlays or client-side state;
- keyboard operation, focus order, accessibility tree or screen-reader-relevant semantics;
- browser console errors, runtime exceptions, network requests or loading behavior;
- print rendering, PDF generation, no-JavaScript behavior or hydration;
- end-to-end user journeys or reproduction of a browser-only defect.

A browser is normally unnecessary for isolated backend logic, source-only review, data transformations or static content checks unless the task's acceptance criteria explicitly require rendered evidence.

If browser work is necessary, include a browser-readiness step in the agent prompt itself. Do not assume another agent or the owner will install it.

## 2. Inspect before installing

Start with a short capability check:

```bash
uname -a
uname -m
cat /etc/os-release 2>/dev/null | head -12 || true
node --version
npm --version
command -v chromium || command -v chromium-browser || command -v google-chrome || true
command -v playwright || true
test -d /tmp/arena-browser/node_modules/playwright && echo "PLAYWRIGHT_PRESENT" || true
test -d /tmp/arena-browser/node_modules/playwright-core && echo "PLAYWRIGHT_CORE_PRESENT" || true
test -d /tmp/arena-browser/node_modules/@sparticuz/chromium && echo "SPARTICUZ_CHROMIUM_PRESENT" || true
```

Reuse an already working browser and Playwright installation if versions and a smoke test confirm they work. Both `playwright` and `playwright-core` can provide the Playwright API; `playwright-core` is appropriate when the browser executable is supplied explicitly (as with `@sparticuz/chromium`). Inspect the actual installed package and version rather than assuming which package is present. Do not reinstall blindly. If a browser exists but cannot launch, capture the exact launch error before choosing a repair.

### 2.1 Find an existing browser stack that is not on PATH

A missing `chromium` shell command does not prove that no browser is available. The browser may be supplied by an npm package and launched only through its resolved executable path.

Check the known isolated prefix and package resolution before installing:

```bash
npm ls --prefix /tmp/arena-browser --depth=0 2>/dev/null || true
node -e 'for (const p of ["playwright","playwright-core","@sparticuz/chromium"]) { try { console.log(p, require.resolve(p, { paths: ["/tmp/arena-browser"] })) } catch {} }'
for d in /tmp/arena-browser /tmp/al2023libs /ms-playwright /root/.cache/ms-playwright /home/oai/share; do
  [ -e "$d" ] && ls -ld "$d"
done
```

Only inspect these bounded locations; do not recursively scan the entire filesystem. If the package resolves, inspect its exact installed version and run the smoke test. Do not infer the browser version from the package version.

## 3. Supported Arena Chromium bootstrap

The reproducible pinned fallback below was verified for **Chromium 153.0.8010.0** using `@sparticuz/chromium@153.0.0` and `playwright@1.64.1` in the Arena sandbox. It is a known-good fallback, not a requirement to downgrade a newer working installation.

A later Arena session has also reported a successful smoke test with **Chromium 158.0.8127.0 + `@sparticuz/chromium` + `playwright-core`**, using `LD_LIBRARY_PATH=/tmp/al2023libs/lib` and the same two launch flags. The exact npm package versions and full smoke-test artifact were not included in that report, so treat this as a successful session observation, not yet as a fully reproducible pinned baseline. If this newer stack is already present and passes the smoke test, reuse it; do not reinstall or downgrade it.

Install the pinned fallback separately from the project only when no working compatible stack is already present:

```bash
# A fresh per-job temp directory owned by this job. Export TMPDIR before any
# Node process calls Chromium.executablePath(); setting it later is too late.
JOB_TMPDIR="$(mktemp -d /tmp/arena-browser-job.XXXXXX)"
export TMPDIR="$JOB_TMPDIR"
npm install --prefix /tmp/arena-browser --no-audit --no-fund @sparticuz/chromium@153.0.0 playwright@1.64.1
```

Use `Chromium.executablePath()` to extract/resolve the executable. Do not hardcode a guessed Chromium binary path. `@sparticuz/chromium` resolves `os.tmpdir()/chromium`; use the fresh owned `TMPDIR` above so a stale shared or foreign `chromium` entry cannot be accepted silently. Do not delete, overwrite or quarantine shared `/tmp/chromium`; remove only `$JOB_TMPDIR` after the browser and its child processes have exited.

### Debian 12 / x86_64 runtime libraries

For Debian 12 on x86_64, also unpack the library archive shipped in the installed package:

```bash
mkdir -p /tmp/arena-browser/libs
node --input-type=module -e '
import fs from "node:fs";
import zlib from "node:zlib";
const src = "/tmp/arena-browser/node_modules/@sparticuz/chromium/bin/al2023.tar.br";
const dst = "/tmp/arena-browser/al2023.tar";
fs.writeFileSync(dst, zlib.brotliDecompressSync(fs.readFileSync(src)));
'
tar -xf /tmp/arena-browser/al2023.tar -C /tmp/arena-browser/libs
```

Launch with the additional library path while preserving any existing value:

```bash
# Reuse the same owned JOB_TMPDIR for the Node/browser child processes:
LD_LIBRARY_PATH="/tmp/arena-browser/libs/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" node /tmp/arena-browser/smoke.mjs
# If your extraction directory is /tmp/al2023libs, substitute /tmp/al2023libs/lib above.
```

Use the directory actually created by the extraction; `/tmp/arena-browser/libs/lib` and `/tmp/al2023libs/lib` are two observed layouts, not interchangeable assumptions. Preserve the existing `LD_LIBRARY_PATH` as shown. Do not apply the Debian-specific archive step indiscriminately to other distributions or architectures. First inspect `/etc/os-release` and `uname -m`. If the archive layout differs, inspect it rather than guessing paths.

### Minimal Playwright smoke test

The example below uses `playwright` to match the pinned fallback command above. If the sandbox already has `playwright-core` instead, change only the import to `from "playwright-core"`; both packages use the same Playwright API, and `playwright-core` does not download a browser. Do not mix package names without checking which one is actually installed. Create `/tmp/arena-browser/smoke.mjs` (outside the repository):

```js
import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";

// For a deliberately reused newer stack, replace this with that exact
// explicitly selected expected version; never compare against a guessed value.
const expectedVersion = "153.0.8010.0";

const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.setContent("<!doctype html><title>Arena smoke</title><main id='ok'>Arena browser ready</main>");
  const title = await page.title();
  const text = await page.locator("#ok").textContent();
  await page.screenshot({ path: "/tmp/arena-browser/smoke.png" });
  const browserVersion = browser.version();
  if (browserVersion !== expectedVersion) {
    throw new Error("Unexpected browser version: expected " + expectedVersion + ", got " + browserVersion);
  }
  if (title !== "Arena smoke" || text !== "Arena browser ready") {
    throw new Error("Browser smoke assertion failed");
  }
  console.log(JSON.stringify({ ok: true, browserVersion, expectedVersion, title, text, screenshot: "/tmp/arena-browser/smoke.png" }));
} finally {
  await browser.close();
}
```

Run it with the same owned `TMPDIR` and `LD_LIBRARY_PATH` prefix shown above. A successful package installation alone is **not** a successful browser setup: the executable must launch, the page must render, the version assertion and the page/screenshot assertions must pass, and the browser must close cleanly. After the browser and its children have exited, remove only the owned `$JOB_TMPDIR`; do not delete shared `/tmp/chromium`.

The supported launch configuration is intentionally narrow:

- use the resolved `executablePath`;
- `headless: true`;
- args exactly `["--no-sandbox", "--disable-dev-shm-usage"]` unless a separately evidenced requirement justifies a narrowly scoped addition;
- do **not** copy all of `Chromium.args`: that set includes `--disable-web-security`, which must not be enabled as a convenience;
- NSS patches and `LD_PRELOAD` were not required in the verified setup; do not add them speculatively.

## 4. Use the browser for the actual task

After smoke-test success, navigate to the actual local or authorized target. Do not stop at the smoke page and report browser verification as complete.

Use task-relevant viewports and states. For UI work, typical checks include:

- desktop and mobile widths that exercise actual breakpoints, including widths immediately around a breakpoint when relevant;
- direct navigation and reload of target routes;
- actual interaction paths, not only DOM presence;
- keyboard-only navigation, focus visibility and Escape/Tab behavior when relevant;
- console errors, failed requests and runtime exceptions;
- screenshots at equivalent viewport, route, state and scroll position for visual comparisons;
- print/no-JS/slow-network cases only when required by the task.

Save screenshots and concise machine-readable evidence under a task-specific temporary or designated evidence directory. Keep large generated artifacts out of the product repository unless the task explicitly requires committed evidence.

## 5. Network and external-resource failures

The Playwright browser CDN is outside the permitted egress in the verified Arena environment. If the supported package bootstrap above fails because of that network restriction, do not repeat `playwright install` or retry the same blocked CDN path.

External resources may also be unavailable from the sandbox. Distinguish:
- application defect;
- browser/tooling failure;
- sandbox egress restriction;
- third-party service outage;
- intentionally blocked resource.

Use narrowly scoped substitutions only when needed to test an application behavior independently of the unavailable dependency. Record the exact URL/pattern intercepted, the substitute response, and which claim the test can and cannot establish. Never silently stub all network traffic, authentication, APIs or application behavior. A stubbed test is not evidence that the real external integration works.

Do not weaken browser security flags, disable TLS/security checks, bypass authentication, or invent successful external responses to make a test green.

## 6. Persistence and cleanup

`/tmp` may be cleared between Arena sessions. At the start of each new session, check whether the executable, packages and libraries still exist and rerun the smoke test. Reinstall only when missing or unusable.

Keep bootstrap artifacts outside the repository. Do not add a dependency, lockfile change, workflow, cache mechanism or reusable project script for this local-only setup unless the project owner separately requests a product-level change.

Evidence note — 2026-12-01: the pinned fallback was re-run from a clean owned prefix with a fresh owned `TMPDIR`; the smoke test asserted `browser.version() === "153.0.8010.0"` together with the page/screenshot assertions rather than merely printing the version. Do not reuse any shared `/tmp/chromium` left by another job.

## 7. Browser coverage limits

The verified setup provides Chromium only.

- Chromium evidence does not establish Firefox or WebKit compatibility.
- Headless desktop Chromium does not establish physical-device behavior, touch behavior, mobile Safari behavior or real GPU rendering.
- Do not claim cross-browser or physical-device PASS unless those engines/devices were actually tested.
- Mark unavailable coverage explicitly as `NOT_TESTED` or `ENVIRONMENT_LIMITATION`, with the attempted method and exact failure.

### 7.1 Headless capability limits (observed 2026-12-01, session-specific)

- **WebGPU:** the API is present on secure origins, but the default `requestAdapter()` returns `null`. A software SwiftShader fallback was obtained only under unsafe flags and used only as a quarantined diagnostic — it is not a GPU and not a workaround to copy into configs. No hardware workload has been demonstrated in this environment.
- **Display server not established:** in the tested session `DISPLAY`/`WAYLAND_DISPLAY` were unset and `Xvfb`/`Xorg`/`weston` were not on PATH. Headful launches are unverified, not impossible; headless is the verified path — report headful attempts as `NOT_TESTED`/unverified instead of claiming either outcome.
- **Audio:** synthetic audio works (OfflineAudioContext, MediaRecorder→opus). No microphone device was found in the tested configuration; API availability on secure contexts is not device capture and this is not proof that no audio-input surface exists on every host/configuration.
- **Playwright 1.64 accessibility:** `page.accessibility` is gone — use `ariaSnapshot()` instead (both `page.ariaSnapshot()` and `locator.ariaSnapshot()` verified working on playwright 1.64.1 + Chromium 153.0.8010.0, 2026-12-01, independently executed; an old script calling `page.accessibility` will throw). Not a screen-reader audit; `page.getByRef(...)` from 1.64 resolves against the latest frame snapshot — regenerate refs after DOM changes.

### 7.2 Deterministic fixtures and storage boundaries (Chromium 153.0.8010.0 / playwright 1.64.1)

Verified by two independent executions (2026-12-01, synthetic localhost fixtures). Session-specific reproductions, not a cross-browser or production claim:

- **HAR replay with misses rejected:** record `POST /api` with `recordHar:{path,mode:'minimal'}`, then replay in a fresh context with `routeFromHAR(...,{notFound:'abort'})` — the same POST replays, a changed body is rejected, and **zero requests reached the real server**. Deterministic regression fixtures when no backend exists; a mock, not real integration. HAR/traces may contain cookies, headers and private payloads — synthetic data only; protect and never commit authentic artifacts.
- **Service Workers bypass `page.route`:** a controlled page-route mock got 0 hits on an SW-controlled `/sw-api`. Use `serviceWorkers:'block'` when route coverage is the claim, or test both paths explicitly — blocking changes application behavior and cannot stand in for testing the app's real caching/offline logic.
- **OPFS storage snapshots:** `context.storageState({opfs:true})` round-trips OPFS files on a secure origin. Default `storageState()` excludes OPFS (restore yields `NotFoundError`) and excludes credentials; `{opfs:true,credentials:true}` may include a virtual-passkey `privateKey` field. Plaintext search of the serialized state proves nothing (content may be encoded). Never share or commit authentic storage state; treat any captured state as sensitive by default.

## 8. Required evidence in the agent handoff

When browser verification was required, report:

```text
BROWSER_REQUIRED: YES | NO
BROWSER_SETUP: REUSED | INSTALLED | BLOCKED | NOT_REQUIRED
OS / ARCH:
PLAYWRIGHT_PACKAGE: playwright | playwright-core
PLAYWRIGHT_VERSION:
SPARTICUZ_CHROMIUM_PACKAGE_VERSION:
CHROMIUM_VERSION:
LD_LIBRARY_PATH_USED:
EXECUTABLE_RESOLVED: YES | NO
SMOKE_TEST: PASS | FAIL
TARGET_ROUTES / STATES:
VIEWPORTS:
INTERACTIONS:
CONSOLE / NETWORK:
SCREENSHOTS / EVIDENCE:
STUBS OR SUBSTITUTIONS:
NOT_TESTED / ENVIRONMENT_LIMITATIONS:
CLAIM BOUNDARY:
```

Do not write `BROWSER_SETUP: PASS` based only on package installation. Do not report browser-based visual or interaction acceptance when the browser smoke test failed.

## 9. Prompt-authoring requirement for MAX and other coordinators

When drafting an agent prompt, the coordinator must:

1. decide from the acceptance criteria whether a browser is required;
2. if required, paste or reference this browser-readiness protocol and explicitly instruct the agent to execute it before browser-dependent investigation;
3. tell the agent to inspect/reuse existing tools before installing;
4. state that installation belongs under `/tmp/arena-browser`, outside the project;
5. require the real smoke test and task-specific browser evidence;
6. state which engines/devices are actually required and prohibit claiming unavailable coverage;
7. require exact environment limitations and network substitutions in the handoff.

Suggested prompt block:

> **ARENA BROWSER — REQUIRED WHEN THIS TASK NEEDS RENDERED/INTERACTIVE EVIDENCE.** Read AuditRepo `references/ARENA_BROWSER_READINESS.md`. First inspect the current OS, architecture, Node/npm, existing Playwright and browser. Reuse a working installation; otherwise install the supported isolated Arena stack under `/tmp/arena-browser` using the documented known-good Chromium 153 / Playwright 1.64.1 fallback only when no newer working stack is present; reuse a smoke-tested Chromium 158 + playwright-core setup when already available. Apply the Debian 12 x86_64 library step only when applicable. Resolve the executable through `Chromium.executablePath()`. Run and pass the documented real smoke test before browser-dependent work. Do not modify project dependencies, do not retry the blocked Playwright CDN, do not copy `Chromium.args` wholesale or enable `--disable-web-security`. Then verify the assigned real routes/states and provide screenshots, console/network findings, versions and exact coverage limits. Chromium does not count as Firefox, WebKit or physical-device testing. If bootstrap is blocked, report the exact failure and continue only with work that does not falsely depend on browser evidence.

**Proportionate Preview guidance:** for choosing/presenting local routes, pages, responsive views or concepts, follow `references/VISUAL_LOOP_PROTOCOL.md` §6. Prefer the existing application/Preview and exact route(s); for related pages provide direct navigation, and separate independent concepts only when useful. No fixed server count, Preview gallery or extra infrastructure is required. State exactly what the owner should open and where; do not describe an internal-only Preview as externally available.

## 10. Scope boundary

This document covers browser readiness only. Do not expand it into a general Arena environment bootstrap, system-package installer, GPU setup, font setup, database/service provisioning or network proxy framework. Those topics require separate evidence and a separate owner decision.

## 11. Dated append 2026-12-13 — original Playwright WebKit 2388 / 27.2 (strict re-audit)

**Status:** `PARTIALLY_VERIFIED`. This append does **not** change or weaken the Chromium rows above. The existing Chromium readiness protocol (§§1–10) remains the default browser path. Use this section only when acceptance criteria explicitly require WebKit/Safari engine evidence.

| Item | Verified value |
|---|---|
| Engine / version | Original Playwright WebKit revision `2388`, `browser.version()` `27.2` |
| Playwright | `1.65.2` in an isolated `<install>/node` prefix |
| Official ZIP | `b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba` |
| Permitted source | `api.github.com` raw Contents API reads of immutable branch-history blobs; no new GitHub Actions, no CDN, no apt |
| Unified launcher | `verification/arena-webkit-original-2026-12-13/launcher.sh` copied to `<install>/launcher.sh` |
| Unified smoke | `verification/arena-webkit-original-2026-12-13/smoke.cjs` — 13 real-interaction checks, 14 inside external bwrap |
| Clean install | `verification/arena-webkit-original-2026-12-13/install-from-github.sh --material <dir> --target <fresh dir>` |
| Full project contract | Unchanged `projects/gb-is-my-strength/prototype/spatial-atlas-lab/verify_lab.mjs` at exact HEAD `c2aee70995ffd48c8fa1a5a9f088a990810156f5` PASS on WebKit `27.2` |
| Chromium compatibility | Chromium `153.0.8010.0` smoke + unchanged project contract PASS after WebKit install |
| Dependency audit | 582 declared sonames audited; 8 optional pulseaudio/SDL/fluidsynth sonames pruned because `libpulsecommon-16.1.so` was missing; 0 missing `ldd` libs, GLIBC ≤ 2.36 |

### 11.1 Sandbox — read before claiming security

`WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1` is **not** used by the unified launcher. The original WPE build has no usable internal OS process sandbox in Arena: bubblewrap support is compiled off, Flatpak portal / `flatpak-spawn` are absent, WebKit children share the launcher namespaces, and `Seccomp=0`. An external `bwrap` wrapper (`sandbox-run.sh`) is separately verified with 9 negative controls and a 14/14 sandboxed smoke, but it is **OS-level containment, not WebKit's own browser sandbox**. Its network namespace is intentionally shared and no seccomp filter is applied. Report internal WebKit sandbox as `NOT_ESTABLISHED`; point 05 of the strict re-audit remains `PARTIAL`.

### 11.2 Single instruction for MAX / SUPER MAX / ASTRO

Use `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` as the single instruction for all MAX, SUPER MAX, and any future ASTRO coordinator/agent. AuditRepo currently defines no ASTRO agent role; do not invent one. Coordinators must still follow §9 for the Chromium path, and must additionally require the WebKit-specific fields in the handoff when WebKit is required.

### 11.3 Open items

- Point 05: internal WebKit process sandbox NOT ESTABLISHED; external bwrap PASS only → `PARTIAL`.
- Point 08: independent second-agent clean-session reproduction remains an external-gate `PENDING`; see `verification/arena-webkit-original-2026-12-13/SECOND_AGENT_INSTRUCTION.md`.
- Evidence: `verification/arena-webkit-original-2026-12-13/STRICT_REAUDIT.md` and `results/strict-reaudit-results.json`.

## 12. Dated append 2026-12-13 — W11+ browser capability matrix

**Status:** `PARTIAL`. This section does not replace §§1–11 or the finalized strict WebKit re-audit. Point 05 remains `PARTIAL` (external bwrap PASS, WebKit internal sandbox NOT ESTABLISHED); point 08 remains an external-gate `PENDING`.

- [`browser-config.json`](../verification/arena-capability-expansion-2026-12-13/browser-config.json) pins Chromium `@sparticuz/chromium@153.0.0` + `playwright@1.64.1`, WebKit r2388/27.2 from the clean3 install, and blocked official Firefox r1572/159.0.
- [`browser-chromium.json`](../verification/arena-capability-expansion-2026-12-13/results/browser-chromium.json): 10/10 common local-fixture checks, exact `153.0.8010.0`, safe args only. `--disable-web-security`, `--allow-running-insecure-content` and `--disable-site-isolation-trials` were excluded as `UNSAFE`.
- [`browser-webkit.json`](../verification/arena-capability-expansion-2026-12-13/results/browser-webkit.json): 10/10 common local-fixture checks, exact `27.2`, no `WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1`. WPE software Mesa surfaceless; internal sandbox NOT ESTABLISHED.
- [`browser-firefox.json`](../verification/arena-capability-expansion-2026-12-13/results/browser-firefox.json): official Playwright Firefox `BLOCKED` (CDN outside approved egress); vanilla `firefox-binary@60.7.0` lacks Juggler and fails with missing GTK3/`libdbus-glib-1.so.2`/`libXt.so.6`.
- All engines used one synthetic local HTML fixture with zero external requests. No unchanged project browser contract was rerun in this W11+ matrix; the earlier strict re-audit contract evidence remains the baseline.
- Coverage not established: real devices, headful browsers, GPU offload, mobile emulation, accessibility, print/PDF parity, arbitrary web content. See [`CAPABILITY_REPORT.md`](../verification/arena-capability-expansion-2026-12-13/CAPABILITY_REPORT.md).


## 13. W12 ready recipe — task routing, smoke and limits

This section assumes the `chromium` profile has already been prepared through the single canonical restore point, [RUNTIME_MANAGER.md](../verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md). It deliberately does **not** repeat restore commands. Use this path only for a task that actually needs rendered/interactive browser evidence; source-only work needs no browser.

| Task | Use when | Do not claim |
|---|---|---|
| UI analysis, screenshots, layout regression | local/authorized HTML needs rendered viewport, interaction, console/network findings or equivalent-state screenshots | WebKit, Firefox, real device, headful, GPU or arbitrary-web coverage |
| Accessibility-tree inspection | `ariaSnapshot()` on the current DOM is the required API-level tree | screen-reader audit, WCAG compliance or full accessibility certification |
| WebKit-specific contract | task explicitly names WebKit; follow [ARENA_WEBKIT_UNIFIED_INSTRUCTION.md](ARENA_WEBKIT_UNIFIED_INSTRUCTION.md) | whole-environment readiness; point 05 `PARTIAL`, point 08 external gate `PENDING` |
| Firefox | not available as original Playwright Firefox r1572/159.0: `BLOCKED` | vanilla `firefox-binary@60.7.0` as a substitute; it lacks Juggler and host libraries |

### Task-specific smoke (Chromium)

Use the same owned prefix selected in the canonical restore point. The command extracts the pinned AL2023 libraries from the restored `@sparticuz/chromium` package, launches with safe args only, asserts the exact version, renders one local fixture and saves a machine-readable receipt plus screenshot:

```bash
export PREFIX=/tmp/arena-w12-runtime
export WORK=/tmp/arena-w12-smoke/browser
mkdir -p "$WORK/chromium-libs" "$WORK/tmp"
node -e 'const fs=require("fs"),zlib=require("zlib"),p=process.env; fs.writeFileSync(`${p.WORK}/al2023.tar`, zlib.brotliDecompressSync(fs.readFileSync(`${p.PREFIX}/node_modules/@sparticuz/chromium/bin/al2023.tar.br`)))'
tar -xf "$WORK/al2023.tar" -C "$WORK/chromium-libs" --no-same-owner
NODE_PATH="$PREFIX/node_modules" TMPDIR="$WORK/tmp" \
LD_LIBRARY_PATH="$WORK/chromium-libs/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" \
node -e '
const fs = require("fs");
const { chromium } = require("playwright");
const mod = require("@sparticuz/chromium");
const Chromium = mod.default || mod;
(async () => {
  const browser = await chromium.launch({
    executablePath: await Chromium.executablePath(),
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });
  try {
    const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
    await page.setContent("<!doctype html><title>W12 smoke</title><main id=ok>browser ready</main>");
    const title = await page.title();
    const text = await page.locator("#ok").textContent();
    const screenshot = process.env.WORK + "/browser-task-smoke.png";
    await page.screenshot({ path: screenshot });
    const browserVersion = browser.version();
    if (browserVersion !== "153.0.8010.0" || title !== "W12 smoke" || text !== "browser ready") {
      throw new Error("Chromium task smoke assertion failed");
    }
    const receipt = { ok: true, status: "VERIFIED_SESSION_SPECIFIC", browserVersion, title, text, screenshot };
    fs.writeFileSync(process.env.WORK + "/browser-task-smoke.json", JSON.stringify(receipt, null, 2) + "\n");
    console.log(JSON.stringify(receipt));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
'
```

For accessibility-tree work, add `await page.locator("body").ariaSnapshot()` to this smoke and save the snapshot with the receipt; that proves the API works, not screen-reader behavior. For regression work, capture equivalent viewport/route/state/scroll screenshots in the task's evidence directory. Keep generated screenshots out of Git unless the task explicitly requires committed evidence.

### Boundaries

- W11+ `browser_capability_test.cjs` and the 10/10 Chromium/WebKit matrix are **dated research harnesses**, not this task-specific smoke. Do not run the full matrix after restoring only one profile and do not report its aggregate `PARTIAL` as a generic PASS.
- External `bwrap` is whole-command OS containment with `--share-net` and `Seccomp=0`; it is **not** WebKit's internal browser sandbox. Software Mesa/surfaceless WPE is not GPU acceleration; an API such as WebGPU or `mediaDevices` is not a physical device.
- No `/dev/dri`, NVIDIA, DISPLAY/WAYLAND or Xvfb was observed in the W11+ passport. Headful, mobile, real-device, GPU-offload, print/PDF-parity and full accessibility coverage remain `NOT_TESTED`.
- The finalized strict WebKit re-audit is a separate independent-certification package: `PARTIAL — 8 PASS, 1 PARTIAL, 1 PENDING`. Point 05 remains `PARTIAL`; point 08 remains an external-gate `PENDING`. Never present it as whole-environment readiness.


## 14. W13 deep browser engineering — dated append 2026-12-13

**Ownership:** appended after W12 §13 and outside PR #761's exact hunk `@@ -243,19 +243,11 @@`; PR #761 also owns `ARENA_CORE_PROMPT.md` and `VISUAL_LOOP_PROTOCOL.md`, which W13 did not touch. PR #608 hunks remain confined to other reference files. W11+ 10/10 matrix and strict re-audit were not repeated; the pinned WebKit clean install was reconstructed only as a prerequisite for these new cross-engine diagnostics. See [`pr-intersections.json`](../verification/arena-w13-capability-discovery-2026-12-13/pr-intersections.json).

| Engine | Exact version | Result | Alternative surface |
|---|---|---|---|
| Chromium | `153.0.8010.0`, Playwright `1.64.1`, `@sparticuz/chromium@153.0.0` | 18/18 deep checks `VERIFIED_SESSION_SPECIFIC` | `puppeteer-core@26.1.0` launch/click/title verified |
| WebKit | `27.2` / r2388, Playwright `1.65.2`, pinned clean3-equivalent WPE install | 17/17 deep checks `VERIFIED_SESSION_SPECIFIC` | no Puppeteer claim |
| Firefox | official r1572 / 159.0 | `BLOCKED` | vanilla Firefox 60.7 negative control is not a substitute |

Deep checks covered navigation, clicks, keyboard, focus, `ariaSnapshot()`, screenshots, video, multiple tabs/contexts, cookies and storage, inter-tab events, reload/session persistence, iframes, popups, drag-and-drop, network interception/abort, console and page errors, DOM inspection, `getBoundingClientRect()`, `elementFromPoint()`, `checkVisibility()`, computed styles, responsive viewport, mobile emulation, tracing, HAR, performance/layout-shift API observation and `pixelmatch` screenshot comparison. HAR and video worked after a local compatibility shim copied the restored `@ffmpeg-installer/linux-x64@4.1.0` binary into `~/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux`; `npx playwright install ffmpeg` was **not** used because its CDN is blocked.

Boundaries: software headless rendering only; Chromium WebGL reported SwiftShader, WebKit reported the software Mesa string `Apple GPU`. WebGPU API was absent in both engines, so WebGPU compute is `NOT_TESTED`, not `BLOCKED`. No GPU, physical device, headful, screen-reader or print coverage. WebKit internal sandbox remains `PARTIAL` at point 05 and point 08 remains an external-gate `PENDING`; external `bwrap` is not the browser internal sandbox. Full receipt: [`browser-deep.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/browser-deep.json), generator [`browser_deep.cjs`](../verification/arena-w13-capability-discovery-2026-12-13/scripts/browser_deep.cjs), reinstall receipt [`webkit-reinstall.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/webkit-reinstall.json).

## 15. W14 software Vulkan recovery and Firefox provenance — dated append 2026-12-13

**Ownership:** appended after W13 §14 and outside PR #761's `@@ -243,19 +243,11 @@` hunk; PR #761's other two files remain untouched. W14 did not repeat the blocked official Playwright browser install.

Two approved-host packages provide a software SwiftShader Vulkan ICD for `webgpu@0.6.2` Node Dawn bindings:

1. `@sparticuz/chromium@158.0.1` npm tarball: decode `package/bin/swiftshader.tar.br` with Node `zlib.brotliDecompressSync`, unpack with `tar`; set `LD_LIBRARY_PATH` to that directory and `VK_ICD_FILENAMES`/`VK_DRIVER_FILES` to `vk_swiftshader_icd.json`.
2. `world-engine-swiftshader==0.1.0` PyPI wheel: use its `world_engine_swiftshader/lib` directory and the same three environment variables.

Both routes passed WGSL compute `2+3=5` and texture readback `[64,128,191,255]` with adapter `google / swiftshader / SwiftShader driver 5.0.0`. Script: [`swiftshader_webgpu.mjs`](../verification/arena-w14-capability-exhaustion-2026-12-13/scripts/swiftshader_webgpu.mjs); receipts: [`swiftshader-sparticuz-chromium.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/swiftshader-sparticuz-chromium.json), [`swiftshader-world-engine-swiftshader.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/swiftshader-world-engine-swiftshader.json). This is **software Vulkan in Node**, not hardware GPU, browser `navigator.gpu`, WebKit or Firefox.

Firefox acquisition remains `BLOCKED`: `geckodriver@8.0.0` npm contains JS only and its postinstall fetches `raw.githubusercontent.com` metadata plus GitHub release assets; `playwright-firefox@1.66.0` is a launcher stub whose install script calls Playwright's browser downloader; `firefox-downloader==0.1.4` references `ftp.mozilla.org`/`download.mozilla.org`. Those hosts are outside the approved egress set. `@sparticuz/chromium` does bundle `chromium.br`, but W14 did not launch it and it is not a Firefox/WebKit substitute. WebKit W13 remains session-specific: point 05 `PARTIAL`, point 08 external gate `PENDING`; W14 retest `NOT_TESTED`. Hardware GPU is `BLOCKED` in this sandbox (no `/dev/dri`, no system Vulkan ICD). Full provenance: [`provenance-and-limits.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/provenance-and-limits.json).

## 16. W15 portable npm Chromium launch — dated append 2026-12-14

**Ownership:** appended after W14 §15; PR #761's earlier hunk stays untouched. W15 did not retry the blocked official Playwright browser download, Mozilla hosts, GitHub release assets or unsafe browser flags.

The **full** `@sparticuz/chromium@158.0.1` npm tarball — not `-min` — contains `bin/chromium.br`, `bin/al2023.tar.br`, `bin/swiftshader.tar.br` and `bin/fonts.tar.br`. Decode each with Node `zlib.brotliDecompressSync`, unpack the three `.tar` archives, `chmod +x` the 221,207,776-byte Chromium binary, and set `LD_LIBRARY_PATH` to the extracted `lib/lib` plus `swiftshader`, with `FONTCONFIG_PATH`/`FONTCONFIG_FILE` pointing at the extracted `fonts` directory. Launch through `playwright-core@1.66.0` with `executablePath` and only conservative flags (`--disable-dev-shm-usage`, `--disable-gpu`, `--no-first-run`, `--no-default-browser-check`, `--disable-extensions`, `--disable-background-networking`). W15 obtained Chromium `158.0.8127.0`, a real page title/text and a screenshot; `navigator.gpu` was false. Receipts: [`chromium-launch-clean.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/chromium-launch-clean.json), [`native-surfaces.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/native-surfaces.json); launcher: [`check_native_surfaces.py`](../verification/arena-w15-capability-continuation-2026-12-14/scripts/check_native_surfaces.py).

A separate SwiftShader WebGL attempt with `--use-gl=angle --use-angle=swiftshader` but **without** `--enable-unsafe-swiftshader` or `--no-sandbox` returned `webgl:false`; it is `PARTIAL`, not a software-WebGL success. W14's Node Dawn/SwiftShader Vulkan compute route is a different surface. Firefox acquisition remains `BLOCKED`: the npm Firefox packages are install stubs with no bundled binary, `@sparticuz/firefox`/`firefox-bin` returned 404, and the required external hosts are outside the approved egress set. WebKit point 05 remains `PARTIAL` and point 08 remains an external-gate `PENDING`; W15 WebKit retest is `NOT_TESTED`. General readiness remains `PARTIAL`; no hardware GPU, browser WebGPU, device or screen-reader claim is made. Receipts: [`chromium-webgl.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/chromium-webgl.json), [`package-provenance.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/package-provenance.json).

## W18 dated correction — WebKit recovery script boundaries (2026-12-15)

Independent PR #762 review found destructive evidence cleanup, unsafe reinstall targets, unchecked material pins and a shell-to-JS adapter injection in the supplied WebKit recovery scripts. W18 removed the destructive `git checkout --` paths, required fresh private targets, compared both official archive SHA-256 values to repository trust anchors before mutation, and replaced unescaped `$INSTALL` interpolation with `process.env.ARENA_WEBKIT_INSTALL`. These are script-safety corrections, not a new WebKit certification: point 05 remains `PARTIAL`, point 08 remains an external-gate `PENDING`, and official Playwright Firefox remains `BLOCKED`. See [`W18 REPORT.md`](../verification/arena-w18-audit-response-2026-12-15/REPORT.md).

## W20E dated correction — independent real external bwrap on exact W20D HEAD (2026-12-15)

Independent control `7749037021` reproduced a real external bubblewrap 0.8.0 negative-control on exact PR #762 head `8e492bafcba3108041700981e1af90902f2c8029`: trusted libs archive SHA-256 `fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4`, binary SHA-256 `85580dd52ed366ece8844e90fa75ac7c4de8802963071344e123221fb9f6f11e`, `sandbox-run.sh` + `sandbox-negative-controls.cjs` exit 0, 9/9 PASS, temporary receipt SHA-256 `cd8ac8a9bc31beb0f2ffd842316abe031e18e85ef3a165b479d099aa7734b38e`. Narrow external OS-level sandbox E2E is `VERIFIED_SESSION_SPECIFIC`. Network namespace was intentionally shared and no seccomp filter applied. This does **not** change WebKit point 05 `PARTIAL` or point 08 `PENDING`: no browser launch, WebKit internal process sandbox, project browser contract or full browser acceptance was established; those remain `NOT_TESTED`. Evidence: [`independent-bwrap-control.json`](../verification/arena-w20e-descriptor-ownership-2026-12-15/results/independent-bwrap-control.json).
