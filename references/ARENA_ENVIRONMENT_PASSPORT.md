# Arena Environment Passport — dated, session-specific machine records

**Status:** append-only log of *one measured environment at a time*, module of the Arena environment set (see [ARENA_AGENT_MASTER_PROMPT.md](ARENA_AGENT_MASTER_PROMPT.md)).
**Rule:** every entry below was observed on a specific date on a specific instance. **Never quote these rows as "the" environment.** Re-verify in your own session (see `ARENA_AGENT_MASTER_PROMPT.md` and `ARENA_TOOLING_PROFILING.md`). If your instance disagrees, your instance is the fact; append a new dated section rather than editing history.

**W12 navigation:** this file is dated observation history, not a readiness gate. Current task routing is [ARENA_AGENT_MASTER_PROMPT.md](ARENA_AGENT_MASTER_PROMPT.md) §5.2, the reconciled three-generation status vocabulary is §0.1 there, and the single restore-command source is [RUNTIME_MANAGER.md](../verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md). Do not turn a dated passport row into a current platform guarantee.

## 2026-12-01 — two consecutive Arena/E2B instances in one research thread

Context: capability research for PR #602 (browser bootstrap, TLS/CA, offline package reuse, persistence). Two **different** instance IDs/templates were observed within ~4 hours of the same conversation; the sandbox was recreated between turns. This documents what happened on **those** instances — it does not prove every session recreates or that reset behavior is uniform; recheck persistence claims each session.

| Fact | Observed |
|---|---|
| Platform | Debian 12 bookworm, x86_64, kernel `6.1.158+`, VM (KVM), 2 vCPU Xeon @ 2.6 GHz |
| Memory | ~3.8 GiB RAM (sibling ~3.9), 0 swap; ~21 GB disk |
| Limits | `ulimit -Sn` = 1024, hard = 524288; locales C, C.utf8, POSIX; `/sbin` NOT on PATH (real `ldconfig` path) |
| Runtimes | node v22.22.3 · npm 10.9.8 · yarn 1.22.22 (no pnpm/bun/deno/uv) · python 3.11.2 · git 2.39.5 · gh 2.23.0 |
| Preinstalled | ImageMagick 6.9.11-60 (PDF blocked by policy) · jq · curl · wget · `/sbin/ldconfig` · passwordless sudo (but apt repos all unreachable) |
| Absent | `ffmpeg` · `tesseract` · `chromium` · `pdftotext/pdfinfo/gs` · `sqlite3` CLI (Python module OK) · `fc-list` · `strace` · `perf` · `bpftrace` · `py-spy` · `Xvfb`/`Xorg` · `/sbin` on PATH |
| apt usable | **No** — present with passwordless sudo, but every configured repo fails (fast failures, instant HTTP 000); Node cannot re-fetch from nodejs.org; Playwright CDN blocked |
| Egress whitelist | `registry.npmjs.org` · `pypi.org` · `files.pythonhosted.org` · `github.com` · `api.github.com` · `codeload.github.com` · `raw.githubusercontent.com` **blocked** |
| TLS | fresh proxy CA provisioned per instance (E2B Proxy CA); the issuer/fingerprint **rotates with the instance** — any fingerprint or notBefore/notAfter dated from another instance is stale by definition |
| Persistence across turns/instances | **instance recreation observed mid-thread** on the tested instances: `/tmp` fully wiped; `~/.cache`, `~/.npm`, `~/.local` wiped; repository **workspace persisted including untracked files**; `.git` config/remotes intact. **These observations describe those instances only — they do not prove every recreation wipes the same paths or rotates the same state.** Workspace snapshot is the only persistence boundary you can plan on; treat caches and CA identity as changeable and recheck. |
| Package caches | npm offline cache reuse works for warmed packages (fast `ENOTCACHED` otherwise); pip cache is not a wheelhouse; both lost on recreation → re-warm every session |
| Browser | Chromium 153.0.8010.0 + playwright 1.64.1 (pinned fallback, `/tmp/arena-browser`); a Chromium 158.0.8127.0 + playwright-core stack was also observed working in a sibling session — both require fresh bootstrap after recreation |
| GPU | none usable: device-enumeration surfaces (`/sys/bus/pci`, `/sys/bus/usb`, `/sys/class/drm`) were **absent (not empty)** on the tested instances — supports, but does not physically prove, absence of an accelerator; `/sys/bus/platform/devices` existed with entries; no devices/tools/`nvidia-smi`; WebGPU API present on secure origins, default `requestAdapter()` → `null`; software SwiftShader diagnostic only under unsafe flags; headless-only |
| Audio/mic | synthetic audio works headless (OfflineAudioContext / MediaRecorder→opus); **no microphone device was found in the tested configuration**; API availability on secure contexts is not device capture |
| SQLite | Python module 3.40.1 with FTS5; WAL backup via `Connection.backup` (see tooling module) |

### Recreation checklist (do this at the start of every session)

1. `uname -a; cat /etc/os-release | head -3; nproc; free -m | head -2` — confirm identity and resources.
2. Re-warm only what the task needs: `npm install`/`pip` into isolated prefixes (project tree untouched).
3. If browser is required, follow `ARENA_BROWSER_READINESS.md` from scratch; do not trust a previous `/tmp/arena-browser`.
4. Never quote CA fingerprints, instance IDs or cache states from this file or its predecessors as current.
5. If the workspace is missing expected untracked files, say so explicitly — the sandbox may have been recreated.

*Append new dated sections below this line. Do not edit or delete prior entries; they are the audit trail.*

## 2026-12-13 — W11+ Runtime Manager environment receipt

**Status:** `VERIFIED_SESSION_SPECIFIC`. Recheck in every new session; this is one dated instance, not a platform property.

- Exact receipt: [`results/environment.json`](../verification/arena-capability-expansion-2026-12-13/results/environment.json), SHA-256 `a18a10aa0c630230a48423eb3b991428650c02d737b08753ae1bc87f5f3cc8e1`.
- Debian 12 bookworm x86_64, kernel `Linux e2b.local 6.1.158+ #1 SMP PREEMPT_DYNAMIC Mon May 11 18:48:24 UTC 2026`, glibc 2.36, Intel Xeon 2.60 GHz, `nproc=2`.
- Identity `Uid/Gid 1001`, `CapEff=0`, `CapBnd=000001ffffffffff`, `Seccomp=0`, `NoNewPrivs=0`.
- cgroup v2 resolved base `/sys/fs/cgroup/user`; `cpu.max=max 100000`, `memory.current=3697311744`, `memory.max=3997061120`, `pids.max=max`, controllers `cpuset cpu io memory hugetlb pids`. Disk 21G with 14G available at probe time.
- No `/dev/dri`, `/sys/class/drm`, NVIDIA, DISPLAY/WAYLAND or Xvfb; software Mesa/headless runs are not GPU or real-device coverage.
- PATH tools include bash, gcc/g++, make, git, gh, node, npm, pip, python3, unshare and bundled `bwrap 0.8.0`; no system `bwrap`, Docker, Podman, runc, crun or systemd-nspawn.
- Real launches: [`container-probe.json`](../verification/arena-capability-expansion-2026-12-13/results/container-probe.json) records `unshare -Urpf --mount-proc` and bundled `bwrap --ro-bind / / --unshare-all --share-net --die-with-parent --new-session --clearenv` with PID/user namespace isolation, `CapEff=0`, `NoNewPrivs=1`, `Seccomp=0`.
- Durable catalog proof: [`durable-storage.json`](../verification/arena-capability-expansion-2026-12-13/results/durable-storage.json). Runtime prefixes under `/tmp` remain reconstructible.


## W13 dated navigation note — 2026-12-13

Historical records above are not rewritten. A fresh session observation is [`environment.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/environment.json): Debian 12 x86_64, kernel `6.1.158+`, 2 vCPU, `memory.max=3997061120`, UID/GID 1001, no `/dev/dri`/NVIDIA/DISPLAY/WAYLAND/Xvfb. W13 additionally recorded TLS peer certificates issued by `E2B Proxy CA`, 58 matching local executables, six caches and a local Playwright FFmpeg compatibility shim; see [`hidden-capabilities.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/hidden-capabilities.json) and [`network.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/network.json). Re-verify per session; a dated passport is not a current guarantee.

## W14 dated observation — 2026-12-13/14

Another session-specific receipt, not a current guarantee: Debian 12 x86_64, Python 3.11.2, Node 22.22.3, npm 10.9.8, `psutil` reported 2 logical / 1 physical CPU, 3,939.9 MiB total memory, 3,577.3 MiB available, 20.3 GiB workspace disk with 16.1 GiB free at probe time. No `/dev/dri` and no `/usr/share/vulkan/icd.d`; software SwiftShader Vulkan came from approved npm/PyPI packages. A full clean W14 Python prefix was ~1.18 GiB; use a task-specific subset. Re-verify per session. Receipts: [`resource-parallel.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/resource-parallel.json), [`clean-rebuild.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/clean-rebuild.json).

## W15 dated observation — 2026-12-14

A fresh `/tmp/arena-w15-clean-replay` prefix was built from 6 pinned wheels and 14 npm tarballs without reading W13/W14 `/tmp` runtimes. It ran Tesseract 5.5.2 with six npm language models, `tesseract.js@5.1.1` WASM, wasmtime 51 WASI file/stdio, Zig 0.17.1 cross-target objects, and a portable Chromium 158.0.8127.0 launched from the full `@sparticuz/chromium` npm binary with isolated AL2023 libraries. Google Drive was enabled for read-only connector probes; temporary exports were parsed locally and deleted. Software WebGL without unsafe flags stayed `PARTIAL`, Firefox recovery `BLOCKED`, hardware GPU/browser WebGPU and noisy multilingual scans `NOT_TESTED`. `/tmp` remains non-durable; see [`REPORT.md`](../verification/arena-w15-capability-continuation-2026-12-14/REPORT.md) and [`clean-rebuild.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/clean-rebuild.json). This is a session observation, not a platform guarantee.

## W16 dated observation — 2026-12-14

Session-specific observation, not a current guarantee: the branch was reattached from local `d2f77cb` to remote `95b5c127` by `git reset --mixed FETCH_HEAD` after a 4956/4956 blob tree comparison; a fresh `ocr` restore and `tesseract.js` module load succeeded from the canonical docs. `python3 scripts/validate_audit_repo.py` changed from the expected W14/W15 FAIL (`unexpected root directory: tools/`) to PASS after moving Runtime Manager to `scripts/`, adding three ZIP sidecars and removing one duplicate PNG. Google Drive `list_drives` returned 0 shared drives; `list_comments(page_size=100)` was transport-truncated while `page_size=1` pagination succeeded. Receipts: [`cold-start-restore.json`](../verification/arena-w16-tooling-accessibility-2026-12-14/results/cold-start-restore.json), [`connector-surfaces.json`](../verification/arena-w16-tooling-accessibility-2026-12-14/results/connector-surfaces.json), [`main-integration.json`](../verification/arena-w16-tooling-accessibility-2026-12-14/results/main-integration.json). Re-verify per session; `/tmp` prefixes remain non-durable.
