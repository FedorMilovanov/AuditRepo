# Arena tooling & profiling — zero/low-install diagnosis of processes, memory and performance

**Status:** reusable operational instruction, module of the Arena environment set (see [ARENA_AGENT_MASTER_PROMPT.md](ARENA_AGENT_MASTER_PROMPT.md))
**Verified on:** Debian 12 (x86_64), Python 3.11.2, SQLite 3.40.1, Node v22.22.3, npm 10.9.8 (2026-12-01). All results are `SESSION-SPECIFIC` to this image unless noted; re-verify per instance (see [ARENA_ENVIRONMENT_PASSPORT.md](ARENA_ENVIRONMENT_PASSPORT.md)). Synthetic fixtures only — no claim about production workloads, arbitrary data or attachment to foreign processes.

## 1. What does not exist here (do not plan around it)

| Capability | Status | Note |
|---|---|---|
| `strace`, `perf`, `bpftrace`, `py-spy` binaries | ABSENT (2026-12-01) | `command -v` empty; ptrace-class attach is policy-sensitive anyway. Do not try to bypass. Profiling own processes only. |
| Display server / `Xvfb` / `Xorg` | NOT ESTABLISHED — checked `DISPLAY` and `WAYLAND_DISPLAY` unset, `Xvfb`/`Xorg` not on PATH | headful launches unverified, not disproven; headless is the verified path. Do not claim headful works or is impossible — say it was not established. |
| `ffmpeg`, `sqlite3` CLI, `pdftotext`, `tesseract`, `convert` present | mixed | `convert` (ImageMagick 6.9) present but policy-blocks PDF; `sqlite3` CLI absent — use Python's module or Node's built-in. |
| `sudo` | passwordless, but **apt is unusable** | every configured apt repo fails; dependency bootstrap goes through npm/PyPI or isolated prefixes. |

## 2. Zero-install recipes (own process only)

Classify claims by what they measure; none of these is full-system RSS.

### Python: `cProfile` + `tracemalloc` (stdlib)

```python
import cProfile, io, pstats, tracemalloc

def hot():
    return sum(i * i for i in range(25000))

prof = cProfile.Profile()
tracemalloc.start()
before = tracemalloc.take_snapshot()
prof.enable()
result = hot()
prof.disable()
after = tracemalloc.take_snapshot()

s = io.StringIO()
pstats.Stats(prof, stream=s).sort_stats('cumulative').print_stats(3)
print(s.getvalue())
diff = sum(x.size_diff for x in after.compare_to(before, 'lineno'))
print('tracemalloc delta bytes:', diff)  # Python-traced allocations, NOT RSS
```

`tracemalloc` tracks Python-allocated memory only; native/extension memory is invisible to it. `/proc/self/smaps_rollup` gives Rss and Pss for comparison — when inspecting multi-process trees (e.g. Chromium), **sum Pss, not Rss**; summed Rss overcounts shared pages (~4× inflation observed on browser process trees). Point-in-time values, not benchmarks.

### Node: built-in V8 CPU profiler (no ptrace, no install)

```bash
scratch=$(mktemp -d)
cat > "$scratch/fixture.cjs" <<'JS'
function ownBusyWork(ms) { const end = Date.now() + ms; let acc = 0;
  while (Date.now() < end) { for (let i = 0; i < 10000; i++) acc = (acc + i) % 1000003; } return acc; }
console.log('finite:', Number.isFinite(ownBusyWork(350)));
JS
node --cpu-prof --cpu-prof-dir="$scratch" --cpu-prof-name=synthetic.cpuprofile "$scratch/fixture.cjs"
node - "$scratch/synthetic.cpuprofile" <<'JS'
const p = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'));
console.log('nodes:', p.nodes.length, 'samples:', p.samples.length);
JS
```

(VERIFIED_SESSION_SPECIFIC, independently re-executed.) Profile files may embed source paths/function names — treat as sensitive; keep in owned scratch, delete only when authorized.

### Node permission model (assessment, not a sandbox)

`node --experimental-permission --allow-fs-read=<dir> script.cjs` → outside-tree reads fail with `ERR_ACCESS_DENIED` before execution (VERIFIED_SESSION_SPECIFIC). It is an experimental guardrail for your own scripts, not isolation from malicious code and not a production security boundary.

### node:test — coverage thresholds flip the exit code

`node --test --experimental-test-coverage --test-coverage-branches=90` exits **1** when coverage is below the threshold **even if every test passes** (VERIFIED_SESSION_SPECIFIC). When a CI/agent stage fails despite green tests, check the threshold flags before touching the tests. Mock timers are available via `node:test` (`mock.timers.enable({apis:['Date','setTimeout']})`) — VERIFIED_SESSION_SPECIFIC (fake-timer replays pass).

## 3. SQLite through the Python module (no CLI needed)

`python3 -c "import sqlite3"` works; FTS5 is available (`CREATE VIRTUAL TABLE x USING fts5(body)`; `WHERE x MATCH '…'`). VERIFIED_SESSION_SPECIFIC, independently re-executed.

For a **live** WAL database, never copy only the `.db` file — already-committed data may live in `live.db-wal`. Note what this means for the API: `sqlite3.connect()` can create a missing file, a read-write connection is inappropriate for an unauthorized source, writing `backup.db` **overwrites** an existing destination, and a WAL-aware backup can still return a snapshot missing uncommitted rows you expect. `integrity_check` verifies internal consistency, not that business data survived — verify expected tables/rows after restore.

Safe, as-printed synthetic demonstration (own fresh TemporaryDirectory; touches no user files):

```python
import shutil, sqlite3
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix='arena-wal-demo-') as t:
    p = Path(t)
    src = sqlite3.connect(p / 'live.db')          # creates OUR fixture, not user data
    assert src.execute('pragma journal_mode=wal').fetchone()[0] == 'wal'
    src.execute('pragma wal_autocheckpoint=0')
    src.execute('create table records(val text)')
    src.execute('insert into records values (?)', ('COMMITTED synthetic 2026',))
    src.commit()
    assert (p / 'live.db-wal').exists()
    shutil.copyfile(p / 'live.db', p / 'unsafe-main-only.db')
    bad = sqlite3.connect(p / 'unsafe-main-only.db')
    try:
        print('main-only result:', bad.execute('select val from records').fetchall())
    except sqlite3.OperationalError as e:
        print('main-only query failed:', e)       # observed: 'no such table: records'
    good = sqlite3.connect(p / 'backup.db')
    src.backup(good)                               # consistent snapshot incl. WAL content
    print('backup row:', good.execute('select val from records').fetchall())
    print('integrity_check:', good.execute('pragma integrity_check').fetchone())
    src.close(); bad.close(); good.close()
```

Negative control (VERIFIED_SESSION_SPECIFIC, independently replayed): the main-file-only copy opened but returned `no such table: records`; the backup API copy returned the row with `integrity_check: ok`. Note `PRAGMA journal_mode=WAL` on `:memory:` databases returns `memory` (expected — in-memory cannot WAL); test WAL on a file database. Do not delete live `-wal`/`-shm` files; never open user databases "for a smoke test".

For a **real** database this procedure is task-specific and is a template, not a paste-ready block — authorization, read-only source and a non-overwriting destination are your responsibility:

```text
Requirements before running: source access authorized; source opened read-only; destination path is owned by you and either does not exist or overwriting it is explicitly approved; you verify expected business data (tables/rows) after restore, not only integrity_check.
src = sqlite3.connect('file:live.db?mode=ro', uri=True)   # read-only source
dst = sqlite3.connect('backup.db')                        # no non-clobber URI mode exists (ro/rw/rwc/memory only); ensure the path is yours and verify it before running
src.backup(dst)
assert dst.execute('pragma integrity_check').fetchone() == ('ok',)
# then verify expected tables/row counts/sample rows against the source
```

## 4. npm / pip offline and lifecycle scripts

- npm can reuse its content-addressable cache offline for already-cached packages (`--offline`); a cache miss fails fast with `ENOTCACHED`. npm's cache is not a wheelhouse: pip's cache likewise is **not** an offline install source — prebuild one with `python3 -m pip download <pkgs> -d <dir>` and install with `--no-index --find-links=<dir>` when a wheelhouse is required.
- `npm install --offline` constrains npm's own package-fetch behavior; it is **not** a network sandbox for the commands npm runs as lifecycle scripts (VERIFIED_SESSION_SPECIFIC, independently re-executed the same day): with a fresh prefix/cache/HOME and a synthetic local package whose `postinstall` performs a loopback HTTP request, `npm install --offline <local-dir>` exited 0 **with the request reaching the server**; the same install with `--ignore-scripts` made zero requests. Only run where the lifecycle scripts are trusted; if isolation is required, own the environment accordingly (e.g., an OS/network sandbox or a reviewed package policy) — `--ignore-scripts` is an execution filter for scripts, not a boundary.
- `npm install --ignore-scripts` skips lifecycle scripts (VERIFIED_SESSION_SPECIFIC: local fixture with a `postinstall` marker — marker present by default, absent with the flag, both exit 0). Assessment convenience, **not** a sandbox: later `require()`/command execution still runs code, and packages that need lifecycle scripts will not work correctly. Test, don't assume.
- `python3 -m venv` bootstraps pip in this image; `pip install --target=<dir> <pkg>` + `PYTHONPATH=<dir>` works for PyPI wheels without touching project/system environments (verified with pillow).

## 5. Python 3.11.2 tar extraction is unsafe with untrusted archives

`tarfile.data_filter` does **not exist** on this interpreter (docs describe the 3.11.4 API; feature-check: `python3 -c "import tarfile; print(hasattr(tarfile,'data_filter'))"` → `False`). Two distinct controlled results on 3.11.2 (VERIFIED_SESSION_SPECIFIC, independently re-executed): (a) a member with `../` escaped the extraction root under `extractall()`; (b) a member named `inside-link` of type symlink with `linkname='../outside'`, followed by member `inside-link/marker` — every member *name* passes absolute-path and `..` checks, yet extraction wrote the marker **outside** the target directory. Member-name filtering alone does not stop symlink/hardlink traversal. Precondition for the (b) escape: the out-of-root directory the symlink points at must exist for the write to land outside; otherwise `extractall()` dies at `os.makedirs` with `FileExistsError` — an exception is not an access-control decision either way.

Rules: never call `extractall()` on untrusted input unchecked. Check for `tarfile.data_filter` or another supported safe handler first; if none is available, refuse the archive, or use a vetted external extractor with an explicitly reviewed, documented extraction policy. When extraction is authorized, isolate it in a fresh owned TemporaryDirectory, apply size/resource limits and sandbox isolation. Even `filter='data'` is not a complete defense (archive-bomb/TOCTOU). There is deliberately **no** ad-hoc "manual sanitize" fallback in this guidance.

## 6. Claim boundary

Every "VERIFIED" above is against this dated session and its installed versions. When instances recreate, `/tmp` and caches have been wiped and the proxy CA rotated in observed cases — **this may not hold for every recreation**; treat file availability, caches and certificate identity as changeable and re-check them. Re-verify the specific recipe before relying on it. Synthetic fixtures prove the mechanism, not fitness for arbitrary user data, scale, concurrency or cross-version behavior. Where an agent cannot verify, it must say so — see the evidence states in the master prompt.

*Keep this module session-accurate: append dated observations; do not overwrite earlier ones.*


## 7. W12 routing — native builds, execution surfaces and hard limits

This section does **not** repeat restore commands. Use [RUNTIME_MANAGER.md](../verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md) as the single canonical restore point when a profile is genuinely needed; use the existing zero-install recipes above otherwise.

| Task | Execution surface | Profile need | Status / limit |
|---|---|---|---|
| cProfile, tracemalloc, `node --cpu-prof`, SQLite, process/memory inspection | existing Python/Node stdlib | no restore | ready recipe; no capability claim beyond this session |
| Plain C/C++ compile and run | existing `gcc`/`g++` | no restore | `VERIFIED_SESSION_SPECIFIC` in W11+ receipt |
| Node-API addon, WASM instantiation, Node headers | isolated `node-runtime` prefix | `node-runtime` | `VERIFIED_SESSION_SPECIFIC` in W11+ receipt |
| Python C extension | system Python headers | no supported profile | `BLOCKED`: `Python.h` absent; do not fabricate a system install |
| Rust / Go toolchains | none established | not cataloged | `NOT_TESTED` |

### Task-specific smoke (plain C and empty WASM)

Use the same owned prefix/work directory convention as the canonical restore point; no restore command is repeated here:

```bash
export PREFIX=/tmp/arena-w12-runtime
export WORK=/tmp/arena-w12-smoke/native
mkdir -p "$WORK"
printf 'int main(void){return 0;}\n' > "$WORK/smoke.c"
gcc -O2 -o "$WORK/smoke" "$WORK/smoke.c" && "$WORK/smoke"
node -e 'const bytes=new Uint8Array([0,97,115,109,1,0,0,0]); const m=new WebAssembly.Module(bytes); const i=new WebAssembly.Instance(m); console.log(JSON.stringify({ok:true,status:"VERIFIED_SESSION_SPECIFIC",wasm:!!i}));' | tee "$WORK/native-task-smoke.json"
```

For Node-API work, restore only the `node-runtime` profile at the canonical point and compile against the exact restored headers; the W11+ `native_build_test.py` receipt is a research harness, not a substitute for a task-specific addon smoke.

### Boundaries that must not be collapsed

- **External isolation ≠ internal browser sandbox.** Bundled `bwrap 0.8.0` / `unshare -Urpf` provide whole-command OS namespace containment with `--share-net`, `Seccomp=0`, `CapEff=0`, `NoNewPrivs=1`; they are not WebKit's own process sandbox. See [ARENA_BROWSER_READINESS.md](ARENA_BROWSER_READINESS.md) §13.
- **Software rendering ≠ GPU.** WPE/Mesa surfaceless and `LIBGL_ALWAYS_SOFTWARE=1` prove CPU rendering. No `/dev/dri`, NVIDIA, DISPLAY/WAYLAND or Xvfb was observed; GPU offload and real-device coverage are `NOT_TESTED`.
- **API presence ≠ physical device.** A WebGPU adapter result, `mediaDevices` object or connector schema is an interface observation, not camera/GPU/device availability.
- **Session resets and `/tmp`.** Workspace files are the planning persistence boundary; `/tmp`, caches, credentials and processes may vanish. Recheck only the capabilities this task needs after reset/compaction; do not repeat the whole W11+ audit.
- **No bypass.** Do not disable TLS, alter system trust stores, use `LD_PRELOAD`, install system-wide, add project dependencies for a local tool, or route around network/platform restrictions. If incomplete, record the exact blocker, capability status, applicability, any external-gate `PENDING` marker, evidence path and minimum owner action.
- W11+ observed 2 vCPU, cgroup `memory.max=3997061120`, 21G disk / 14G available. Recheck `nproc`, `free -h`, `df -h . /tmp` and `memory.max` per session; one heavy job at a time.


## 8. W13 native, recovery and parallel execution — dated append 2026-12-13

**Ownership:** appended after W12 §7; no open-PR owner for this file. The canonical Runtime Manager restore point is unchanged; W13 extension packages are research evidence, not a second restore system.

| Direction | Exact version / source | Result | Boundary |
|---|---|---|---|
| C/C++, native linking | gcc/g++ 12.2.0, `-lm` | real executables `VERIFIED_SESSION_SPECIFIC` | session-specific |
| Zig | `ziglang==0.17.1` PyPI wheel | `build-exe` + `zig cc` real executables | portable binary in isolated prefix |
| WASM runtimes | Node 22 built-in; `wasmtime==51.0.0` PyPI wheel | module instantiate and exported `add(2,3)=5` | no browser/WASI filesystem claim |
| Node-API | restored `node-linux-x64@22.22.3` headers | compiled `.node` addon loaded by Node | Python C extension remains `BLOCKED` (`Python.h` absent) |
| Build systems | `cmake==4.5.1`, `ninja==1.13.2`, `meson==1.12.1` PyPI wheels | real configure/build/run | no system install |
| Profilers | stdlib `cProfile`, `tracemalloc`, `psutil==7.2.2`, `node --cpu-prof` | real profile artifacts | no `gdb/lldb/valgrind/perf/strace`; those are `NOT_TESTED` |
| Offline recovery | `uv==0.13.15`, 14-wheel wheelhouse, `npm ci --offline` | `pip --no-index` and `uv pip --offline` installs verified | wheelhouse/cache are reconstructible |
| Parallel CPU | 2 vCPU, `memory.max=3997061120` | relative throughput 1.00 / 1.70 / 1.87 for 1 / 2 / 4 workers | 4 processes oversubscribe 2 CPUs; one heavy job |
| Background process | local `python3 -m http.server` on `127.0.0.1:8765` | 24/24 local HTTP requests; process terminated with rc `-15` | no long-lived preview left |

Rust, Go, JVM and .NET portable toolchains remain `NOT_TESTED`: absence from PATH is not a `BLOCKED` verdict. `apt`/sudo system installation is `UNSAFE` for the agreed isolated-prefix policy and was not attempted. Exact SHA-256 values are in [`dependency-recovery.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/dependency-recovery.json); full receipts: [`native.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/native.json), [`parallel.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/parallel.json), [`hidden-capabilities.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/hidden-capabilities.json).

## 9. W14 clean replay, resources and CoreCLR recovery — dated append 2026-12-13

**Ownership:** appended after W13 §8; no open-PR owner for this file. The canonical Runtime Manager restore command remains only in [`RUNTIME_MANAGER.md`](../verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md).

`scripts/rebuild_clean_prefix.sh <fresh-work-dir>` and `scripts/run_all.sh <fresh-work-dir>` under [`verification/arena-w14-capability-exhaustion-2026-12-13/`](../verification/arena-w14-capability-exhaustion-2026-12-13/) reproduce 34 pinned wheels, 10 npm tarballs, DjVu fixtures and all core W14 smokes from `pypi.org`, `files.pythonhosted.org`, `registry.npmjs.org` and `gh api`/`api.github.com`. They refuse a non-empty work directory, never read an earlier `/tmp` prefix, use `--ignore-scripts`, `--no-deps`, `--no-index`, `python3 -S`, and write only compact JSON receipts. Re-run [`verify_clean_replay.py`](../verification/arena-w14-capability-exhaustion-2026-12-13/scripts/verify_clean_replay.py) after a reset; it checks 25 assertions including honest `PARTIAL`/`BLOCKED` rows.

Bounded Tesseract benchmark with `OMP_THREAD_LIMIT=1`, 12 tasks and 2 logical CPUs: 1 / 2 / 4 workers gave 1.00 / 1.75 / 1.75 speedup; peak child RSS was 38.4 / 75.3 / 150.2 MiB. Four workers add memory without further speedup. A deterministic ~846 KB text payload compressed to 35.56% with `zstandard` level 3 and 37.47% with `brotli` quality 5, both with verified round trips. These are session observations; OS page-cache warm/cold state was not controlled. Do not install all wheels for a small task: W14's full Python prefix was ~1.18 GiB.

`wasmtime==51.0.0` WAT→module→`add(2,3)=5`, `ziglang==0.17.1` `zig cc` native C executable and `tesseract-bin` OCR all worked in the isolated prefix. A legitimate CoreCLR recovery route also works: `dotnetcore2==3.1.23` provides `dotnet`/`hostfxr`/`libcoreclr`; with `DOTNET_ROOT="$PREFIX/dotnetcore2/bin"`, `pythonnet==3.2.1`, `clr_loader==0.3.1` and an explicit `netcoreapp3.1` `runtimeconfig.json` containing `System.Globalization.Invariant=true`, `pythonnet.load()` + `System.String` returned `w14-dotnet-ok`. Missing ICU otherwise aborts the process. This is `VERIFIED_SESSION_SPECIFIC` for basic hosting but general .NET remains `PARTIAL`: .NET 3.1 is end-of-life; no SDK/compiler, NuGet restore, culture-sensitive behavior or external download. Do **not** call `dotnetcore2.ensure_dependencies()` unless its `azuremldownloads.azureedge.net` fallback is explicitly allowed. Receipts: [`runtime-smokes.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/runtime-smokes.json), [`resource-parallel.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/resource-parallel.json), [`clean-rebuild.json`](../verification/arena-w14-capability-exhaustion-2026-12-13/results/clean-rebuild.json).

## 10. W15 WASI, cross-target objects and clean replay — dated append 2026-12-14

**Ownership:** appended after W14 §9; no open-PR owner for this file. The single canonical Runtime Manager restore command remains only in [`RUNTIME_MANAGER.md`](../verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md).

- **WASI preview1 files and stdio:** with Zig 0.17.1, compile C with `zig cc -target wasm32-wasi` (`wasm32-wasip1` is not accepted by this Zig version). In `wasmtime==51.0.0`, `WasiConfig.argv`, `env`, `stdin_file` and `stdout_file` are property **setters**, not methods: `wasi.argv=[...]`, `wasi.env=[...]`, `wasi.stdin_file=str(path)`, `wasi.stdout_file=str(path)`, then `wasi.preopen_dir(...)`, `store.set_wasi(wasi)`, `linker.define_wasi()` and `_start`. W15 read `w15-ok\n` from a preopened file/stdin and wrote `wasi-read=w15-ok\n` to redirected stdout. This is a file/argv/env/stdin/stdout surface, not sockets, subprocesses or a general native ABI. Receipt: [`native-surfaces.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/native-surfaces.json).
- **Cross-target object emission:** `zig cc -target <triple> -c` produced five distinct objects for `aarch64-linux-gnu`, `x86_64-linux-gnu`, `x86_64-windows-gnu`, `x86_64-macos-gnu` and `wasm32-wasi`; ELF, Mach-O, COFF-like and WASM headers were verified. This is compile-only: no linker/sysroot, executable or runtime compatibility claim. Receipt: [`native-surfaces.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/native-surfaces.json).
- **Clean replay:** `export W15_PREFIX=/tmp/arena-w15-clean`; [`rebuild_clean_prefix.sh`](../verification/arena-w15-capability-continuation-2026-12-14/scripts/rebuild_clean_prefix.sh) and [`run_all.sh`](../verification/arena-w15-capability-continuation-2026-12-14/scripts/run_all.sh) rebuild 6 pinned wheels and 14 npm tarballs from approved hosts, use `python3 -S`, `--ignore-scripts`, explicit prefix `sys.path` insertion, and never read an earlier W13/W14 `/tmp` prefix. [`verify_clean_replay.py`](../verification/arena-w15-capability-continuation-2026-12-14/scripts/verify_clean_replay.py) checks 25 assertions including six-language OCR, WASI, cross-target objects, portable Chromium and honest `PARTIAL`/`BLOCKED` rows. Receipts: [`clean-rebuild.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/clean-rebuild.json), [`clean-replay.json`](../verification/arena-w15-capability-continuation-2026-12-14/results/clean-replay.json).

Limits: session-specific approved-host versions; no cross-platform guarantee. General .NET SDK/culture readiness remains `PARTIAL`; W15 did not change W14's resource/parallel or CoreCLR findings. Portable Chromium launch is documented in [ARENA_BROWSER_READINESS.md](ARENA_BROWSER_READINESS.md) §16 and is not hardware GPU or general browser readiness.

## 11. W16 tooling accessibility and root-layout admission — dated append 2026-12-14

**Ownership:** appended after W15 §10; no open-PR owner for this file. Additive audit, not a second restore system.

The accumulated Runtime Manager code was moved from root `tools/arena-runtime-manager/` to [`scripts/arena-runtime-manager/`](../scripts/arena-runtime-manager/) so the repository fits the existing canonical root allowlist without editing `scripts/validate_audit_repo.py` (owned by open PR #747). The empty root `tools/` directory was removed. Historical W11–W15 patches, manifests and JSON receipts keep the pre-W16 path at their immutable commits; current active docs and generators use the new path. `durable-check` defaults to the new path and accepts `--remote-path tools/arena-runtime-manager/runtime-catalog.json` for a pre-W16 ref.

After three ZIP sidecars and one duplicate-PNG removal, `python3 scripts/validate_audit_repo.py`, `python3 scripts/check_artifact_admission.py --changed-paths <main-base..HEAD>`, structure, workflow syntax and all regression suites PASS. A fresh tree also restored only the `ocr` profile and loaded `tesseract.js` from the isolated prefix, without replaying the full W14/W15 matrices. Receipts: [`main-integration.json`](../verification/arena-w16-tooling-accessibility-2026-12-14/results/main-integration.json), [`cold-start-restore.json`](../verification/arena-w16-tooling-accessibility-2026-12-14/results/cold-start-restore.json). General readiness remains `PARTIAL`; this fixes discoverability and admission, not platform guarantees.
