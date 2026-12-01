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

At the start of a materially new session, and after any reset/compaction that may have changed the runtime, establish the working facts:

```bash
printf '\n== identity / location ==\n'
pwd
id
printf '\n== OS / architecture ==\n'
uname -a
uname -m
cat /etc/os-release 2>/dev/null | head -15 || true
printf '\n== runtimes ==\n'
for x in git node npm pnpm yarn python3 pip3 uv bun deno ruby go rustc cargo java ffmpeg; do
  command -v "$x" 2>/dev/null || true
done
printf '\n== package managers ==\n'
for x in apt-get apt apk dnf yum brew; do command -v "$x" 2>/dev/null || true; done
printf '\n== resources ==\n'
free -h 2>/dev/null || true
df -h . /tmp 2>/dev/null || true
nproc 2>/dev/null || true
printf '\n== repository state ==\n'
git status --short --branch 2>/dev/null || true
git log -1 --oneline 2>/dev/null || true
```

This is a discovery checklist, not a mandatory ritual before every command. For a trivial read, do not waste time on a full census. Never print environment variables wholesale: they may contain credentials.

Record only facts relevant to the task. Recheck resource counters before sustained/heavy jobs and recheck tool availability after session resets.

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
- platform-provided tools, connectors, MCP actions, command wrappers and documented sandbox features.

Use `command -v`, version commands, narrow `--help`/documentation queries, package metadata and small probes. Check the task repository's own `AGENTS.md`, README, scripts, CI workflows and existing environment notes before inventing a setup.

A command being present does not prove it works. A connector being listed does not prove it is authorized for the requested account/action. Verify the relevant operation without exposing secrets or performing an unrequested write.

## 3. Check host-provided tools and connected execution surfaces

Some of the most useful capabilities are not shell binaries at all. They are exposed by the Arena/ChatGPT host as tools, connectors, browser sessions, remote-computer actions or task-specific services. A shell-only inventory will miss them.

Before concluding that a task cannot be performed, inspect the tool/action catalog actually exposed to this agent session:

- search tool descriptions for the required operation (repository read/write, browser navigation, remote desktop, file access, image/media processing, data connectors, deployment, etc.);
- read the selected tool's exact schema and constraints before calling it;
- distinguish a read action from a write/action that changes external state;
- check whether the required connector/account is already authorized;
- use the host-provided action when it is the intended and more reliable execution surface, instead of trying to recreate it with shell scripts or unsupported HTTP calls.

Do not assume that a connector mentioned in documentation is enabled in the current session. Do not invent tool names, argument shapes, endpoints or permissions. Do not search for or extract hidden credentials. A tool catalog is an interface contract, not permission to perform every possible action: obtain explicit owner approval for consequential writes, publication, deletion, purchases, account changes or other externally visible operations.

When no host tool catalog is exposed, record that fact and continue with the actual available shell/filesystem/API capabilities. Do not waste time trying to introspect undocumented platform internals.

### 3.1 Remote computer and sandbox are different execution surfaces

A hosted Arena shell/browser and an authorized remote desktop may have different filesystems, credentials, network routes, installed applications and persistence. Never assume that a path, browser profile, login session or process in one surface exists in another.

Use remote desktop only when the task genuinely requires interaction with the owner's authorized local applications or desktop. Use the Arena sandbox for isolated reproducible work. Transfer only the required artifacts through an authorized mechanism; do not assume shared /tmp, home directory, cookies, browser profiles or mounts. Verify the destination artifact after transfer.

## 4. Look beyond PATH: non-obvious reuse before installation
A frequent false blocker is "command not found" being treated as "capability absent". A tool can exist as a package dependency, a Python module, a cached browser binary, a shared library, or an executable outside the active PATH. Use bounded, task-specific discovery before installing anything.

### 3.1 Executables and alternate locations

```bash
# Show all matches, not only the first PATH result
type -a node python3 ffmpeg chromium 2>/dev/null || true
whereis node python3 ffmpeg chromium 2>/dev/null || true

# Inspect common tool locations without scanning the entire filesystem
for d in /usr/local/bin /usr/bin /bin /opt /app /workspace /root/.cache /home/oai/share; do
  [ -d "$d" ] && printf '%s\\n' "$d"
done
```

If a task depends on a specific executable, inspect only plausible directories and package metadata. Do not run an unbounded `find /` or dump directory trees. A binary outside PATH may be invoked by its explicit path after checking its version and provenance; do not modify global PATH permanently just to run one tool.

### 3.2 Node packages and npm cache

A CLI may be available through a local dependency even when its shell command is absent. From the project directory (or the relevant package root), check:

```bash
node -p 'process.version'
npm root
npm root -g
npm ls --depth=0 2>/dev/null || true
npm cache ls 2>/dev/null | head -80
```

Resolve a package without executing arbitrary package scripts:

```bash
node -e 'for (const p of ["playwright","playwright-core","puppeteer","puppeteer-core","@sparticuz/chromium"]) { try { console.log(p, require.resolve(p)) } catch {} }'
```

If a package resolves from the project or a parent workspace, inspect its exact version and package metadata before using it. A package in npm's cache is **not automatically installed or runnable**; use it only through a supported, integrity-checked package-manager operation. Do not use `npx` in a way that silently downloads an unpinned package.

### 3.3 Python modules and pip cache

A Python command-line tool may be absent while its importable module is already installed:

```bash
python3 - <<'PY'
import importlib.util
for name in ("playwright", "PIL", "fitz", "pypdf", "cv2", "torch", "transformers", "numpy"):
    spec = importlib.util.find_spec(name)
    print(f"{name}: {spec.origin if spec else 'not importable'}")
PY
python3 -m pip --version 2>/dev/null || true
python3 -m pip cache list 2>/dev/null | head -80 || true
```

Use the module's actual documented entry point (for example, `python -m package_name`) when available. Do not infer that a package is usable just because a similarly named executable exists. A pip cache listing does not prove a compatible wheel is available or installed.

### 3.4 Shared libraries and browser/runtime dependencies

A program may be installed but fail to launch because the dynamic loader cannot find a shared library. Diagnose the exact binary rather than reinstalling the whole toolchain:

```bash
ldd /path/to/actual/binary 2>/dev/null | grep -E 'not found|=>' || true
ldconfig -p 2>/dev/null | head -80 || true
```

Use `ldd` only on trusted local executables. If a library is missing, identify its package/source and whether the sandbox permits a local, isolated runtime-library path. Preserve existing `LD_LIBRARY_PATH`; never replace it blindly. Do not use `LD_PRELOAD`, copy random libraries into system directories, or disable security checks as speculative fixes.

For the known Arena Chromium case, use the browser-specific procedure in [ARENA_BROWSER_READINESS.md](ARENA_BROWSER_READINESS.md), including the packaged AL2023 library archive where the documented OS/architecture applies.

### 3.5 GPU and accelerator visibility

Do not conclude "no GPU" solely because a framework reports CPU mode. First distinguish device visibility, driver availability, framework build support and actual workload compatibility:

```bash
command -v nvidia-smi >/dev/null && nvidia-smi -L || true
ls -l /dev/nvidia* 2>/dev/null || true
command -v rocminfo >/dev/null && rocminfo 2>/dev/null | head -50 || true
command -v sycl-ls >/dev/null && sycl-ls 2>/dev/null | head -50 || true
```

Only if the task already uses a framework, inspect its existing runtime (for example, PyTorch CUDA availability) without installing a large framework merely to probe. A visible device is not proof that the framework can use it; a framework reporting CUDA support is not proof that a useful GPU is allocated. Record device, driver/runtime, framework and a small real workload result separately.

### 3.6 Caches are evidence of possible reuse, not proof of readiness

Inspect relevant caches only when they can materially avoid a blocked download or repeated setup: npm, pip, package-manager caches, browser caches and project build caches. Check exact package/version, integrity, architecture and runtime compatibility. Never treat a cache listing as an installed dependency, never copy an opaque cache blob into the product, and never delete shared caches to "clean up" without ownership and impact checks.

## 5. Capability decision and installation policy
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
4. use an approved system package manager only if permissions and scope allow;
5. use an existing hosted CI/remote execution surface if it is more reliable or resource-efficient;
6. if blocked, report the exact failure and continue with independent work.

Do not use `sudo`, alter system-wide packages, change security settings, install daemons, open ports publicly, add project dependencies, or modify CI merely to make a local task easier unless the task and authority explicitly require it.

Do not install an entire toolchain "just in case". Do not repeatedly retry a known blocked CDN, registry or endpoint. After one clear failure, identify the failure class and choose a different legitimate path.

## 6. Browser is a capability module, not the whole environment

When rendered/interactive browser evidence is required, follow [ARENA_BROWSER_READINESS.md](ARENA_BROWSER_READINESS.md). It contains the verified Chromium 153 / Playwright 1.64.1 isolated bootstrap, Debian 12 x86_64 library handling, smoke test, network restrictions and evidence contract.

Do not install a browser for source-only work that does not need it. Do not claim Firefox, WebKit, mobile Safari or physical-device coverage from Chromium-only tests.

Other capability-specific setup should be documented in separate focused modules and linked here; do not turn this master prompt into a giant unmaintainable command dump.

## 7. Use the best execution surface

Choose the execution surface that provides the best combination of correctness, evidence fidelity, reliability, time and resource cost:

- shell/container for bounded filesystem, scripts and local reproducibility;
- GitHub/API connectors for bounded repository metadata, diffs, issues, PRs and CI;
- hosted CI for expensive builds and platform-specific matrices;
- browser automation for rendered and interactive claims;
- authorized desktop/remote execution for tasks that genuinely require the user's local applications or files;
- specialist media/document tools for their native formats.

Do not use a more powerful surface merely because it exists. Do not use a weaker surface when it cannot establish the required claim. Respect the project's authority, branch ownership, publication permissions and API-only constraints.

## 8. Resource-aware execution

Classify work by actual resource demand, not by the command's name.

- **LIGHT:** targeted reads, metadata, short shell commands, small edits and quick checks.
- **MEDIUM:** bounded local builds, short browser probes, moderate transformations.
- **HEAVY:** full builds, browser matrices, long-running servers/browser trees, large media/PDF batches, OCR/ASR, GPU work or uncertain peak demand.

For HEAVY work, inspect available memory, disk, CPU and existing owned jobs; set a deadline, expected outputs, log path and cancellation/cleanup plan. Prefer one heavy job at a time unless an enforced resource controller and measurements prove safe concurrency. Do not run duplicate builds or browser engines in parallel without a demonstrated reason.

Use timeouts for commands that can hang. Keep processes and child trees owned and identifiable. Close browsers, contexts and servers in `finally`/cleanup paths. Terminate only the process tree you own and have verified; never use broad process-name kills.

Reuse caches and dependencies when valid. Do not rebuild after every tiny edit. Use fast targeted checks during iteration and full release gates at the appropriate barrier. Never skip required quality checks to save time or tokens.

For owner workstation execution, follow [LOCAL_EXECUTION_RESOURCE_PROTOCOL.md](../LOCAL_EXECUTION_RESOURCE_PROTOCOL.md) and any stricter repository-specific rules. A hosted Arena sandbox is not the owner's workstation; do not assume the same resources, mounts, permissions or persistence.

## 9. Network and credential hygiene

Probe only the endpoints needed for the task. Distinguish DNS failure, TLS failure, proxy/egress denial, authentication failure, rate limiting, remote outage and application defect.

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

At the start of a new session, recheck only the capabilities needed for the current task. Do not assume that `/tmp`, home-directory caches, running services, browser binaries, environment variables or credentials survived.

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

1. Capture the exact error and classify the blocker.
2. Check for an approved alternative execution surface or package source.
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

> **ARENA ENVIRONMENT — DISCOVER AND USE THE AVAILABLE CAPABILITIES.** Read AuditRepo `references/ARENA_MAX_ENVIRONMENT_PROMPT.md` before substantial environment-dependent work. Do not assume tools are unavailable because they are not preinstalled. Inspect the current sandbox and the host-provided tool/action catalog (including authorized connectors and remote-computer capabilities when exposed); identify useful existing capabilities beyond shell PATH, including already installed Node/Python modules, cached runtimes and shared libraries, and determine which missing tools can legitimately be installed or configured. Install only what materially advances this task; prefer existing tools and isolated temporary prefixes outside the project. Verify each newly enabled tool with a real task-relevant smoke test before relying on it. Select the execution surface that gives the strongest evidence at reasonable resource cost. Respect egress, permissions, quotas, repository authority and owner workstation isolation. Never expose credentials, bypass controls, weaken TLS/security or claim untested capabilities. Use the browser module when browser evidence is required. Record versions, smoke-test results, exact blockers, substitutions and claim limits. Continue independent work when one capability is blocked. Do not spend time on irrelevant installations or produce an inventory that does not help the assigned task.

## 15. Scope and maintenance

This is the Arena environment master instruction. It does not replace project `AGENTS.md`, product/research authority, rights rules, branch protections, test gates or the ACD coordination model.

Keep this document concise and stable. Put detailed, verified setup procedures in focused modules (browser, media, PDF/OCR, GPU, database/service, etc.) only when repeated evidence justifies them. Every module must state platform/version assumptions, install location, smoke test, security/resource limits and claim boundary.

Do not describe undocumented or inaccessible mechanisms as "hidden features". Discover only capabilities exposed by the current platform, account, sandbox or documented interface. Do not probe for secrets, exploit misconfigurations or attempt privilege escalation.
