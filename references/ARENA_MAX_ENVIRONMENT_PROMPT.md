# ARENA MAX ENVIRONMENT PROMPT — discover, prepare and fully use the available sandbox

**Purpose:** reusable master instruction for agents running inside LM Arena or a comparable hosted coding sandbox.
**Scope:** environment discovery, capability enablement, tool installation, resource-aware execution and evidence. This is not permission to bypass platform, repository, account, network, security or owner restrictions.

## Master directive

You are responsible for making the best legitimate use of the environment actually available to you. Do not assume a capability is unavailable merely because it is not preinstalled, not obvious in the UI, or unfamiliar. First discover what is already available; then determine what can safely and legitimately be enabled or installed; then verify it with a real task-relevant smoke test.

Do not confuse:
1. **present and ready** — available now;
2. **present but not configured** — available after safe configuration;
3. **installable** — can be added within the sandbox and permitted egress;
4. **connectable** — requires an authorized connector, account or explicit owner action;
5. **restricted** — blocked by sandbox, permissions, policy, quota or network;
6. **unknown / unverified** — not tested.

Never label an unknown or untested capability as unavailable or available. Never claim a tool was used unless it was actually invoked successfully.

The objective is **maximum useful capability, not maximum installation count**. Install only what materially advances the assigned task. Prefer existing tools, supported package sources, isolated prefixes and reversible changes. Avoid wasteful environment rebuilds and speculative installs.

## 1. Begin with a compact environment census

At the start of a materially new session (and after any reset/compaction that may have changed the runtime), establish the working facts:

```bash
printf '\n== identity / location ==\n'
pwd; id
printf '\n== OS / architecture ==\n'
uname -a; uname -m
cat /etc/os-release 2>/dev/null | head -8 || true
printf '\n== runtimes ==\n'
for x in git node npm yarn pnpm python3 pip3 uv bun deno ffmpeg convert; do command -v "$x" 2>/dev/null || true; done
printf '\n== package managers ==\n'
for x in apt-get apk dnf yum brew; do command -v "$x" 2>/dev/null || true; done
# presence does not imply reachable repos — verify a real fetch before planning system packages (§5)
printf '\n== resources ==\n'
free -h 2>/dev/null || true
df -h . /tmp 2>/dev/null || true
nproc 2>/dev/null || true
ulimit -Sn 2>/dev/null || true
printf '\n== repository state ==\n'
git status --short --branch 2>/dev/null || true
git log -1 --oneline 2>/dev/null || true
```

This is a discovery checklist, not a mandatory ritual before every command. For a trivial read, do not run it. Never print environment variables wholesale: they may contain credentials. Note: long command output can be truncated per stream with a marker (and streams carry truncation flags) — never rely on a log surviving whole; redirect builds/tests/logs to a file and grep targeted slices instead of dumping everything.

Sandboxes that look identical can differ (observed: Debian 12 vs historical 13; 3.8 vs ~2 GiB RAM; Node 22 vs 20). Record facts; never quote a previous inventory as current. Locales are minimal (`C`, `C.utf8`, `POSIX` observed — `export LC_ALL=C.utf8` only if UTF-8 tooling misbehaves and the locale exists). `ulimit -Sn` was observed at 1024; check `ulimit -Hn` and raise only in the shell/process that needs it, on evidence (e.g., EMFILE) — never blindly.

If an install may be needed, optionally confirm coarse reachability of the task-relevant sources before attempting it — but inspect the HTTP status explicitly (`curl -s` does not fail on 4xx/5xx; `curl -f` does, exit 22). A root 200 says nothing about a specific package/version, its tarball/wheel host, or its postinstall scripts, and is neither necessary nor sufficient; only an artifact fetch plus a real smoke test proves installability:

```bash
curl -s -m 6 -o /dev/null -w 'npm registry: HTTP %{http_code}\n' https://registry.npmjs.org/
curl -s -m 6 -o /dev/null -w 'pypi:         HTTP %{http_code}\n' https://pypi.org/simple/
```

## 2. Discover capabilities, not just executables

Inspect the tools and interfaces actually exposed to this session. Depending on the task and platform, check:

- shell, filesystem, working directories, temporary storage and mounted user-provided files;
- Git, GitHub CLI/API access, repository remotes, current branch and scoped write permissions;
- language runtimes, compilers, package managers, virtual environments and project-local scripts;
- browser automation and rendering engines;
- image, audio, video, PDF, office-document, OCR and archive utilities;
- database clients, local service/container support and test servers;
- network/DNS/HTTP diagnostics and actual egress restrictions;
- CPU, memory, disk, process limits, GPU/device visibility and available accelerators;
- caches, preinstalled package stores, reusable browser binaries and artifacts;
- **host-side tools exposed by the agent platform itself**: connectors, MCP actions, browser/session actions, host web search, media generation, voice, file presentation, ask-the-user and background-process lifecycle tools. A shell-only inventory misses all of these.

Use `command -v`, version commands, narrow `--help`/documentation queries, package metadata and small probes. Check the task repository's own `AGENTS.md`, README, scripts, CI workflows and existing environment notes before inventing a setup.

A command being present does not prove it works. A connector being listed does not prove it is authorized for the requested account/action. Verify the relevant operation without exposing secrets or performing an unrequested write.

**Host-side web access may work even when the sandbox shell has no general egress.** If this session exposes host web search / page fetch / image search, they may reach sources the shell cannot — but behaviour varies by tool and URL (one fetch of a specific GitHub README failed on 2026-12-01). Use them for external documentation instead of `curl` to arbitrary sites; test the actual URL; the shell's network path and the host's network path are different surfaces. They are read surfaces, not evidence about the sandbox's own egress and not a route around policy or access control; their use is subject to the task's rules.

## 3. Check host-provided tools and connected execution surfaces

Some of the most useful capabilities are not shell binaries at all. They are exposed by the host as tools, connectors, browser sessions, remote-computer actions or task-specific services. A shell-only inventory will miss them.

Before concluding that a task cannot be performed, inspect the tool/action catalog actually exposed to this agent session:

- search tool descriptions for the required operation (repository read/write, browser navigation, remote desktop, file access, image/media processing, data connectors, deployment, etc.);
- read the selected tool's exact schema (`input_schema`) and constraints before calling it;
- distinguish a read action from a write/action that changes external state;
- check whether the required connector/account is already authorized;
- use the host-provided action when it is the intended and more reliable execution surface, instead of recreating it with shell scripts or unsupported HTTP calls.

**The working pattern for a connector:**

1. Call the list tool for the connector (e.g. `list_connector_tools <slug>`).
2. Pick the single tool that does the job; read its exact schema.
3. Where appropriate and a safe probe exists, prove authorization with the **least invasive read-only call** available for that tool; a read proves at most that read — never write permission — and may be unnecessary access to private data.
4. Only then make consequential calls; obtain explicit owner approval first.

A listed connector is not necessarily authorized; one successful read proves only that read. A failed write rejects **that operation**, not the connector — never report "connector is read-only" from a single denial. Never echo returned account data (file names, IDs, emails) into chat, reports or PR comments beyond what the task requires. For Drive-class connectors the documented `upload_file` action is a host-mediated bridge that takes a `file_path` in the workspace (documented up to 100 MB): any transfer of workspace files out requires explicit owner approval and confirmation of the current action contract, and no action may be assumed to traverse the sandbox filesystem beyond what that action documents; writes remain UNTESTED in this environment.

For Drive-class connectors, know the destructive asymmetry: `trash_file` is recoverable, `delete_file` bypasses trash; `make_private` does not retract an already-distributed link — explicit owner approval before any destructive or public-exposure call.

**Host file tools can write into the repository working tree.** Observed: `image_search` saved into `./image-search/`, a connector download into `./google_drive/` — untracked and not gitignored; a routine `git add -A` would commit them. Check the tool's actual output path and `git status`; keep requested artifacts in the intended location, and move/delete **only disposable files you own, only when authorized**; stage explicit paths, never `git add -A`.

Do not assume that a connector mentioned in documentation is enabled in the current session. Do not invent tool names, argument shapes, endpoints or permissions. Do not search for or extract hidden credentials. A tool catalog is an interface contract, not permission to perform every possible action: obtain explicit owner approval for consequential writes, publication, deletion, purchases, account changes or other externally visible operations.

When no host tool catalog is exposed, record that fact and continue with the actual available shell/filesystem/API capabilities. Do not waste time trying to introspect undocumented platform internals.

### 3.1 Remote computer and sandbox are different execution surfaces

A hosted Arena shell/browser and an authorized remote desktop may have different filesystems, credentials, network routes, installed applications and persistence. Never assume that a path, browser profile, login session or process in one surface exists in another.

Use remote desktop only when the task genuinely requires interaction with the owner's authorized local applications or desktop. Use the Arena sandbox for isolated reproducible work. Transfer only the required artifacts through an authorized mechanism; do not assume shared /tmp, home directory, cookies, browser profiles or mounts. Verify the destination artifact after transfer.

### 3.2 Long-running and served processes have a host lifecycle surface

If the platform exposes background-process tools (named like `start_process` / `get_process_output` / `stop_process`), use them for dev servers, browsers and any task whose children outlive one shell call: they observe the process (which itself chooses the bind address — run servers on `0.0.0.0` for preview), report detected ports, surface preview/proxy warnings, tail logs and stop cleanly (verified 2026-12-01). Behaviour at call boundaries is backend-dependent and must not be assumed: children of a normal call survived in tests; a timed-out call killed the whole tree in one session while an orphaned child survived in another; background children outlived their turn and leaked until explicitly stopped. Rules: anything long-lived goes through the background-process tool; every process you start for a test must be stopped explicitly; after a call dies by timeout, treat child processes as indeterminate — verify and finish only your own; never blanket-kill by name. Do not assume background processes survive a session reset; recheck after reset.

## 4. Look beyond PATH: non-obvious reuse before installation

A frequent false blocker is "command not found" being treated as "capability absent". A tool can exist as a package dependency, a Python module, a cached browser binary, a shared library, or an executable outside the active PATH. Use bounded, task-specific discovery before installing anything.

### 4.1 Executables and alternate locations

```bash
# Show all matches, not only the first PATH result
type -a node python3 ffmpeg chromium convert 2>/dev/null || true
whereis node python3 ffmpeg chromium 2>/dev/null || true

# Inspect common tool locations without scanning the entire filesystem
for d in /usr/local/bin /usr/bin /bin /opt /usr/local/lib /home/user/.cache /home/user/.npm; do
  if [ -d "$d" ]; then printf '%s\n' "$d"; fi
done
```

If a task depends on a specific executable, inspect only plausible directories and package metadata. Do not run an unbounded `find /` or dump directory trees. A binary outside PATH may be invoked by its explicit path after checking its version and provenance; do not modify global PATH permanently just to run one tool.

Notes for common cases:
- `/sbin` is not on the non-root PATH on Debian; `ldconfig` lives at `/sbin/ldconfig`. Prefer loader diagnostics over PATH assumptions.
- ImageMagick (`convert`, `identify`) is frequently preinstalled and handles PNG/JPEG work without any install (observed 6.9.11-60, 2026-12-01).

### 4.2 Node packages and npm cache

A CLI may be available through a local dependency even when its shell command is absent. From the project directory (or the relevant package root), check:

```bash
node -p 'process.version'
npm root; npm root -g
npm ls --depth=0 2>/dev/null || true
npm cache ls 2>/dev/null | head -20
```

`npm cache ls` is a valid npm ≥10 subcommand, but a fresh session often has an empty cache, so empty output is normal — it signalises nothing about reusability either way. Do not draw conclusions from an empty listing.

Resolve a package without executing arbitrary package scripts:

```bash
node -e 'for (const p of ["playwright","playwright-core","puppeteer","puppeteer-core","@sparticuz/chromium"]) { try { console.log(p, require.resolve(p)) } catch {} }'
```

If a package resolves from the project or a parent workspace, inspect its exact version and package metadata before using it. A package in npm's cache is **not automatically installed or runnable**; use it only through a supported, integrity-checked package-manager operation. Do not use `npx` in a way that silently downloads an unpinned package.

Present in observed sessions (2026-12-01): Node ≥20/22, npm ≥10, yarn 1.x. Absent: pnpm, bun, deno, uv.

### 4.3 Python modules, venvs and pip target installs

A Python command-line tool may be absent while its importable module is already installed:

```bash
python3 - <<'PY'
import importlib.util
for name in ("playwright", "PIL", "fitz", "pypdf", "cv2", "torch", "transformers", "numpy"):
    spec = importlib.util.find_spec(name)
    print(f"{name}: {spec.origin if spec else 'not importable'}")
PY
python3 -m pip --version 2>/dev/null || true
```

Use the module's actual documented entry point (for example, `python -m package_name`) when available. Do not infer that a package is usable just because a similarly named executable exists. Stock Debian 12 verified: `python3 -m venv` bootstraps pip; alternatively `pip install --target=/tmp/<dir> <pkg>` + `PYTHONPATH=/tmp/<dir>` works for wheels on PyPI (verified with pillow, 2026-12-01). Both are isolated and reversible — prefer them over `--user` or system installs.

### 4.4 Shared libraries and browser/runtime dependencies

A program may be installed but fail to launch because the dynamic loader cannot find a shared library. Diagnose the exact binary rather than reinstalling the whole toolchain. This block runs as printed against `/bin/ls` (substitute any trusted binary deliberately):

```bash
binary=/bin/ls
if [ ! -f "$binary" ]; then
  printf 'missing binary: %s\n' "$binary" >&2; exit 1
fi
if output=$(LC_ALL=C ldd "$binary" 2>&1); then
  printf '%s\n' "$output"
else
  printf 'ldd failed for %s:\n%s\n' "$binary" "$output" >&2; exit 1
fi
if printf '%s\n' "$output" | grep -Fq 'not found'; then
  printf 'one or more dependencies are unresolved\n' >&2; exit 1
fi
```

`ldd` exiting 0 does not prove dependencies resolved — it can print `not found` and return 0 (observed on Debian 12 with a synthetic unavailable library). Grep the output, as above; `/sbin/ldconfig -p` lists the cache but is not a resolution verdict. Preserve any task-specific `LD_LIBRARY_PATH` rather than overwriting it; use `ldd` only on trusted binaries.

To make a private library directory visible to a trusted binary, **prepend** it to the existing `LD_LIBRARY_PATH` (the value to the left wins), preserving the previous value rather than replacing it. Then run the same checked algorithm as above (existence check → `LC_ALL=C ldd` → grep `not found`) against that binary. This is a task-specific procedure, not a paste-ready line — substitute your own directory and trusted binary:

```text
# task-specific; paths are yours. Never add a bare pipeline with suppressions —
# quiet output or zero status is not a dependency verdict (see the checked block above).
export LD_LIBRARY_PATH="<private-lib-dir>${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
# then run the checked ldd block from above against your trusted binary.
# restore the variable to its previous value afterwards — do not leak it into later steps.
```

Use `ldd` only on trusted local executables. If a library is missing, identify its package/source and whether the sandbox permits a local, isolated runtime-library path. Preserve existing `LD_LIBRARY_PATH`; never replace it blindly. Do not use `LD_PRELOAD`, copy random libraries into system directories, or disable security checks as speculative fixes.

Real example (2026-12-01): bare `ldd /tmp/chromium` reported `libnss3.so => not found`; with `LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib` the same binary reported zero missing libraries and ran.

For the known Arena Chromium case, use the browser-specific procedure in [ARENA_BROWSER_READINESS.md](ARENA_BROWSER_READINESS.md), including the packaged AL2023 library archive where the documented OS/architecture applies.

### 4.5 GPU and accelerator visibility

Do not conclude "no GPU" solely because a framework reports CPU mode. First distinguish device visibility, driver availability, framework build support and actual workload compatibility:

```bash
command -v nvidia-smi >/dev/null && nvidia-smi -L || true
ls -l /dev/nvidia* 2>/dev/null || true
command -v rocminfo >/dev/null && rocminfo 2>/dev/null | head -50 || true
command -v sycl-ls >/dev/null && sycl-ls 2>/dev/null | head -50 || true
```

Only if the task already uses a framework, inspect its existing runtime (for example, PyTorch CUDA availability) without installing a large framework merely to probe. A visible device is not proof that the framework can use it; a framework reporting CUDA support is not proof that a useful GPU is allocated. Record device, driver/runtime, framework and a small real workload result separately.

Observed in the standard 2-vCPU sandbox (2026-12-01): no accessible NVIDIA/KFD/AMD devices, no `nvidia-smi`; WebGPU API exists on secure origins but the default `requestAdapter()` returns `null` — a software SwiftShader fallback adapter was obtained only under unsafe flags (quarantined diagnostic, not a GPU). No display server on PATH and `DISPLAY` unset (checked — headful unverified, not disproven). Treat this as “no usable GPU in this session”, never as a platform property; keep the full probe before declaring CPU-only. Gated browser APIs (WebGPU, mediaDevices/getUserMedia) are `isSecureContext`-scoped — check that first, then adapter/device, then a task-relevant workload.

### 4.6 Caches are evidence of possible reuse, not proof of readiness

Inspect relevant caches only when they can materially avoid a blocked download or repeated setup: npm, pip, package-manager caches, browser caches and project build caches. Check exact package/version, integrity, architecture and runtime compatibility. Never treat a cache listing as an installed dependency, never copy an opaque cache blob into the product, and never delete shared caches to "clean up" without ownership and impact checks. Note that node/V8 compile caches under `/tmp` are auto-created per session and caches are typically empty on fresh sessions. npm can reuse its content-addressable cache offline for already-cached packages (fast `ENOTCACHED` otherwise); pip's cache is not a wheelhouse — prebuild one (`pip download` → `--find-links`) for offline installs (both observed 2026-12-01).

## 5. Capability decision and installation policy

**Package sources are whitelisted, not "the internet".** Observed 2026-12-01 in one Arena/E2B session: `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org`, `github.com`, `api.github.com`, `codeload.github.com` are reachable; `nodejs.org`, `deb.debian.org`, the Playwright browser CDN and general web endpoints fail fast (observed instant HTTP 000, ~30–60 ms); DNS may still resolve. In that session `apt-get update/install` failed even with passwordless sudo, Node could not be re-fetched from nodejs.org and `npx playwright install` could not work — dated observations, not universal rules. Verify each endpoint you actually need, individually, and record the exact error; never infer a single cause for all failures. If your task's required endpoint is blocked, use a suitable permitted isolated source or fallback when it actually exists; otherwise report the blocker. npm/pip do not replace arbitrary system packages, kernels or services. Bootstrap OS-level needs through npm/pip package sources or isolated prefixes only insofar as the observation above applies to your session. 
For every missing capability that materially affects the task, decide:

- Is there already a working equivalent?
- Is installation allowed in this sandbox?
- Is the package source reachable?
- Does it require root, external credentials, a paid service or owner authorization?
- Can it be installed outside the project?
- What is the smallest reliable install?
- How will success be tested?
- How will the installation be cleaned up or reused?

Preferred order:

1. reuse a working preinstalled tool;
2. reuse an existing project/tool cache if compatible;
3. install into an isolated temporary prefix or virtual environment;
4. use an approved system package manager only if permissions, scope and network allow;
5. use an existing hosted CI/remote execution surface if it is more reliable or resource-efficient;
6. if blocked, report the exact failure and continue with independent work.

Do not use `sudo`, alter system-wide packages, change security settings, install daemons, open ports publicly, add project dependencies, or modify CI merely to make a local task easier unless the task and authority explicitly require it. Passwordless sudo (`sudo -n true`) is common but does not grant a working package mirror when the repos are egress-blocked.

Do not install an entire toolchain "just in case". Do not repeatedly retry a known blocked CDN, registry or endpoint. After one clear failure, identify the failure class and choose a different legitimate path. If media/document tooling is missing, prefer npm/pip wheels (e.g. `@ffmpeg-installer/ffmpeg` — verified to transcode WAV→FLAC, 2026-12-01, an older static build; `pip install --target=… pillow`) over apt.

## 6. Browser is a capability module, not the whole environment

When rendered/interactive browser evidence is required, follow [ARENA_BROWSER_READINESS.md](ARENA_BROWSER_READINESS.md). Both stacks were verified 2026-12-01 on a fresh Debian 12 x86_64 session (pinned 153.0.8010.0 + playwright 1.64.1; and `@sparticuz/chromium@158.0.0` + `playwright-core@1.65.1` → 158.0.8127.0). Note: `Chromium.executablePath()` reuses `tmpdir()/chromium` if present — prefer a per-job TMPDIR and assert `browser.version()`; never delete a shared `/tmp/chromium` you do not own. Without the AL2023 libs `ldd` reports `libnss3.so => not found`.

Do not install a browser for source-only work that does not need it. Do not claim Firefox, WebKit, mobile Safari or physical-device coverage from Chromium-only tests. Capability-specific setup lives in focused modules linked here — not in this file.

## 7. Use the best execution surface

Choose the execution surface that provides the best combination of correctness, evidence fidelity, reliability, time and resource cost:

- shell/container for bounded filesystem, scripts and local reproducibility;
- host-side process tools for dev servers and anything long-running or port-serving (§3.2);
- GitHub/API connectors for bounded repository metadata, diffs, issues, PRs and CI;
- hosted CI for expensive builds and platform-specific matrices;
- browser automation for rendered and interactive claims;
- host-side web search/fetch for external documentation where exposed and permitted (may reach sources the shell cannot; test the actual URL);
- authorized desktop/remote execution for tasks that genuinely require the user's local applications or files;
- specialist media/document tools for their native formats.

Do not use a more powerful surface merely because it exists. Do not use a weaker surface when it cannot establish the required claim. Respect the project's authority, branch ownership, publication permissions and API-only constraints.

## 8. Resource-aware execution

Classify work by actual resource demand, not by the command's name.

Observed baseline (2026-12-01, re-check per session; a sibling same-day session recorded ~3.9 GiB): 2 vCPU Xeon @2.6 GHz, ~3.8 GiB RAM, 0 swap, ~21 GB disk, `ulimit -Sn` = 1024, single git worktree. Do not assume any fixed RAM floor — read `free -h` every session; raise `ulimit -n` only on evidence (e.g., EMFILE), inside the shell/process that needs it and within task policy — never as a default before dev servers or watchers.

- **LIGHT:** targeted reads, metadata, short shell commands, small edits and quick checks.
- **MEDIUM:** bounded local builds, short browser probes, moderate transformations.
- **HEAVY:** full builds, browser matrices, long-running servers/browser trees, large media/PDF batches, OCR/ASR, GPU work or uncertain peak demand.

For HEAVY work, inspect available memory, disk, CPU and existing owned jobs; set a deadline, expected outputs, log path and cancellation/cleanup plan. Prefer one heavy job at a time unless an enforced resource controller and measurements prove safe concurrency. Do not run duplicate builds or browser engines in parallel without a demonstrated reason.

Use timeouts for commands that can hang. Keep processes and child trees owned and identifiable. Close browsers, contexts and servers in `finally`/cleanup paths. Terminate only the process tree you own and have verified; never use broad process-name kills.

Reuse caches and dependencies when valid. Do not rebuild after every tiny edit. Use fast targeted checks during iteration and full release gates at the appropriate barrier. Never skip required quality checks to save time or tokens.

For owner workstation execution, follow [LOCAL_EXECUTION_RESOURCE_PROTOCOL.md](../LOCAL_EXECUTION_RESOURCE_PROTOCOL.md) and any stricter repository-specific rules. A hosted Arena sandbox is not the owner's workstation; do not assume the same resources, mounts, permissions or persistence.

## 9. Network and credential hygiene

Probe only the endpoints needed for the task. Distinguish DNS failure, TLS failure, proxy/egress denial, authentication failure, rate limiting, remote outage and application defect. Two facts shape failures in this sandbox (both are **dated session observations, not rules** — re-verify the endpoints you depend on). (1) Blocked hosts fail fast (≈30–60 ms, HTTP 000) — not a timeout. (2) **TLS trust is per client.** Observed 2026-12-01: the proxy intercepted `*.github.com` (`E2B Proxy CA` in the system bundle) while package registries verified normally (Google Trust/GlobalSign). System-CA clients (curl, git, gh, python ssl, pip) verify intercepted hosts; Node fails with `UNABLE_TO_VERIFY_LEAF_SIGNATURE` unless started with `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt` (or `node --use-system-ca`); Chromium fails with `ERR_CERT_AUTHORITY_INVALID` on intercepted hosts (fresh per-user NSS DB ignores the system bundle). Trust the system bundle only as a conscious per-task decision; do not copy or pin the proxy CA; `ignoreHTTPSErrors` is a labeled diagnostic only and never evidence of correct TLS for real security decisions. Host-side read tools (web_search/fetch_page) may reach hosts the sandbox cannot — use them for research within the task's rules; they never prove sandbox reachability or app-integration access.

Never:
- print all environment variables, tokens, cookies, SSH keys or credential files;
- paste secrets into chat, logs, commits, screenshots or reports;
- place tokens in Git remotes or command lines where process listings/logs may expose them;
- bypass authentication, egress controls, TLS validation, sandbox boundaries or provider quotas;
- use another account or credential to evade a restriction;
- silently replace real API/auth behavior with mocks and then claim production integration passed.

Use approved secret stores and existing authenticated connectors. If authorization is missing, state exactly what owner action or permission is required. A mock/stub may isolate a local behavior only when clearly labeled, narrowly scoped and excluded from claims about the real external service.

## 10. Persistence, reset and reproducibility

Assume temporary storage, processes, credentials and installed packages may disappear at session boundaries unless verified otherwise.

Observed on a fresh session (2026-12-01): `/tmp` contained no `/tmp/arena-browser` from earlier sessions; `~/.npm` cache was empty; node/V8 compile caches were auto-created; the global git identity was unset while the repo-local one was present; in our tests no background process outlived its session (others leaked across turns until explicitly stopped). The June 2026 report that `/tmp` and `~/.cache` survived resets could not be re-tested and must not be relied on — re-run the smoke test after any reset, stop every process you start, and reinstall only what is missing.

At the start of a new session, recheck only the capabilities needed for the current task. Do not assume that `/tmp`, home-directory caches, running services, browser binaries, environment variables or credentials survived. Set the git identity per repository if commits are needed (`git config user.name/user.email`); `git config --global` does not reliably persist.

Keep temporary setup outside the product repository. Record concise reproducibility details: OS/architecture, tool versions, install location, exact setup command and smoke-test result. Do not commit generated binaries, caches, credentials or machine-specific paths.

If the setup is expensive and repeatedly useful, propose a documented reusable bootstrap or approved image/cache improvement rather than silently modifying the project or assuming persistence.

## 11. Environment readiness receipt

For a substantial task, include a compact capability receipt in the handoff. Do not dump a full machine inventory; include only tools and resources that affect the assigned work.

```text
ENVIRONMENT_SESSION:
OS / VERSION / ARCH:
RUNTIME VERSIONS:
REPOSITORY / BRANCH / BASE SHA:
RELEVANT CAPABILITIES:
  - capability:
    state: READY_VERIFIED | INSTALLED_SMOKE_TEST_PASS | AVAILABLE_NOT_TESTED | BLOCKED_WITH_EVIDENCE | NOT_REQUIRED | UNKNOWN
    tool + version:
    smoke test / evidence:
INSTALLS MADE:
  - package + exact version:
    isolated path:
    reason:
    verification:
RESOURCE LIMITS RELEVANT TO TASK:
NETWORK / EGRESS LIMITS:
PERSISTENCE ASSUMPTIONS:
EXECUTION SURFACE SELECTED + REASON:
UNVERIFIED CLAIMS / COVERAGE GAPS:
```

The receipt is not a request to inventory every possible tool. Omit irrelevant fields rather than filling them with guesses. For a small task, a one-line statement is sufficient.

## 12. Evidence and claim discipline

For each capability used, provide evidence proportional to the claim:

- tool name and version;
- exact operation or smoke test;
- success/failure and relevant output;
- target artifact/route/commit identity;
- limitations, unavailable coverage and substitutions;
- whether the result was observed directly, inferred, mocked or not tested.

Use explicit states:

- `READY_VERIFIED`
- `INSTALLED_SMOKE_TEST_PASS`
- `AVAILABLE_NOT_TESTED`
- `BLOCKED_WITH_EVIDENCE`
- `NOT_REQUIRED`
- `UNKNOWN`

Do not collapse these into a generic "environment ready". A successful install is not a successful runtime test. A successful local test is not CI, production, cross-browser or real-provider evidence.

## 13. What to do when a capability is unavailable

Do not stop the entire mission because one optional capability is blocked.

1. Capture the exact error and classify the blocker (egress policy vs missing tool vs permissions vs outage).
2. Check for an approved alternative execution surface or package source (npm/pip wheels before apt).
3. Continue independent work that does not rely on the missing capability.
4. Narrow the claim boundary: state exactly what remains unverified.
5. Escalate only the permission, credential or owner decision that is genuinely required.

Do not invent an alternative, fabricate a test result or repeatedly ask the owner to perform work the agent can safely do itself.

## 14. Prompt-authoring rule for MAX / coordinators

Every substantial agent prompt must include a short task-specific environment clause. It must not blindly paste every installation instruction into every mission.

The coordinator must tell the agent to:

1. inspect the environment only as deeply as the task warrants;
2. identify hidden-to-the-agent but actually exposed capabilities, documented setup paths and useful existing tools;
3. install only missing tools that materially improve the task, using isolated and reversible setup where possible;
4. run a real smoke test before relying on a newly enabled capability;
5. choose the best execution surface and respect resource limits;
6. keep setup out of product dependencies unless explicitly authorized;
7. protect credentials and never bypass platform controls;
8. report evidence and exact limits, then continue independent work if blocked.

### Copy-ready universal prompt clause

> **ARENA ENVIRONMENT — DISCOVER AND USE THE AVAILABLE CAPABILITIES.** Read AuditRepo `references/ARENA_MAX_ENVIRONMENT_PROMPT.md` before substantial environment-dependent work. Do not assume tools are unavailable because they are not preinstalled. Inspect the current sandbox and the host-provided tool/action catalog (including authorized connectors and remote-computer capabilities when exposed); identify useful existing capabilities beyond shell PATH, including already installed Node/Python modules, cached runtimes and shared libraries, and determine which missing tools can legitimately be installed or configured. Install only what materially advances this task; prefer existing tools and isolated temporary prefixes outside the project. Verify each newly enabled tool with a real task-relevant smoke test before relying on it. Select the execution surface that gives the strongest evidence at reasonable resource cost. Respect egress, permissions, quotas, repository authority and owner workstation isolation. Never expose credentials, bypass controls, weaken TLS/security or claim untested capabilities. Use the browser module when browser evidence is required. Record versions, smoke-test results, exact blockers, substitutions and claim limits. Verify that a package source is reachable before installing; prefer npm/pip wheel bootstraps over apt in sandboxes whose apt mirrors are unreachable; use host-side web search for external research. Continue independent work when one capability is blocked. Do not spend time on irrelevant installations or produce an inventory that does not help the assigned task.

## 15. Scope and maintenance

This is the Arena environment master instruction. It does not replace project `AGENTS.md`, product/research authority, rights rules, branch protections, test gates or the ACD coordination model.

Keep this document concise and stable. Put detailed, verified setup procedures in focused modules only when repeated evidence justifies them. Every module must state platform/version assumptions, install location, smoke test, security/resource limits and claim boundary. The current module set (all linked from this file and README): browser → [ARENA_BROWSER_READINESS.md](ARENA_BROWSER_READINESS.md); tooling & profiling (process/memory/performance diagnosis, zero-install recipes) → [ARENA_TOOLING_PROFILING.md](ARENA_TOOLING_PROFILING.md); git cooperation (blobless clones, sparse checkout, worktrees, PR inspection without checkout) → [ARENA_GIT_WORKFLOW.md](ARENA_GIT_WORKFLOW.md); dated per-session environment passports (never quote as current) → [ARENA_ENVIRONMENT_PASSPORT.md](ARENA_ENVIRONMENT_PASSPORT.md); multi-agent coordination → [ARENA_COLLABORATIVE_WORKFLOW.md](ARENA_COLLABORATIVE_WORKFLOW.md).

Snippets are either executable exactly as printed or fenced as text and labeled a template — nothing in between. Do not describe undocumented or inaccessible mechanisms as "hidden features". Discover only capabilities exposed by the current platform, account, sandbox or documented interface. Do not probe for secrets, exploit misconfigurations or attempt privilege escalation.

## 16. Session snapshot (dated evidence — re-verify, do not quote as current)

All facts below were observed 2026-12-01 in one Arena/E2B sandbox (Debian 12 bookworm, x86_64, kernel 6.1.158+). They illustrate variance; they are not permanent properties.

| Fact | Observed |
|---|---|
| Resources | 2 vCPU Xeon @2.6 GHz, ~3.8 GiB RAM (sibling session ~3.9), 0 swap, ~21 GB disk; `ulimit -Sn` = 1024; locales C, C.utf8, POSIX |
| Runtimes | node v22.22.3 · npm 10.9.8 · yarn 1.22.22 (no pnpm/bun/deno/uv) · python 3.11.2 · git 2.39.5 · gh 2.23.0 |
| Preinstalled | ImageMagick 6.9.11-60 (PNG/JPEG ops; PDF blocked by policy) · jq · curl · wget · `/sbin/ldconfig` · passwordless sudo |
| Absent | ffmpeg · tesseract · chromium · pdftotext/pdfinfo/gs · sqlite3 CLI (python module OK) · fc-list · `/sbin` on PATH |
| GPU | none accessible (no devices/tools; WebGPU adapter null on secure origin) |
| Egress | whitelist: npm registry · PyPI (+files.pythonhosted.org) · GitHub (github/api/codeload) |
| Browser | pinned 153.0.8010.0 + 1.64.1 and 158.0.8127.0 (`playwright-core@1.65.1`) — both re-verified |
| Limits | `ulimit -Sn` = 1024 (hard 524288) · locales C, C.utf8, POSIX · ~3.8 GiB RAM (sibling ~3.9) |

If your session differs, record the difference; do not average or assume.
