# Arena tooling & profiling — zero/low-install diagnosis of processes, memory and performance

**Status:** reusable operational instruction, module of the Arena environment set (see [ARENA_MAX_ENVIRONMENT_PROMPT.md](ARENA_MAX_ENVIRONMENT_PROMPT.md))
**Verified on:** Debian 12 (x86_64), Python 3.11.2, SQLite 3.40.1, Node v22.22.3, npm 10.9.8 (2026-12-01). All results are `SESSION-SPECIFIC` to this image unless noted; re-verify per instance (see [ARENA_ENVIRONMENT_PASSPORT.md](ARENA_ENVIRONMENT_PASSPORT.md)). Synthetic fixtures only — no claim about production workloads, arbitrary data or attachment to foreign processes.

## 1. What does not exist here (do not plan around it)

| Capability | Status | Note |
|---|---|---|
| `strace`, `perf`, `bpftrace`, `py-spy` binaries | ABSENT (2026-12-01) | `command -v` empty; ptrace-class attach is policy-sensitive anyway. Do not try to bypass. Profiling own processes only. |
| X server / `Xvfb` / `Xorg` | ABSENT | headful launches impossible; browser is headless-only. |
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

For a **live** WAL database, never copy only the `.db` file — uncommitted-looking data may live in `live.db-wal`. Use the backup API and verify the restore:

```python
import sqlite3
src = sqlite3.connect('live.db')
dst = sqlite3.connect('backup.db')
src.backup(dst)                       # consistent snapshot incl. WAL content
assert dst.execute('pragma integrity_check').fetchone() == ('ok',)
```

Negative control (VERIFIED_SESSION_SPECIFIC, independently replayed): a main-file-only copy of an open WAL database opened but returned `no such table: records`; the backup API copy returned the row with `integrity_check: ok`. Note `PRAGMA journal_mode=WAL` on `:memory:` databases returns `memory` (expected — in-memory cannot WAL); test WAL on a file database. Do not delete live `-wal`/`-shm` files; do not assume file-by-file copies are a consistent live snapshot. Never open user databases "for a smoke test" — run fixtures in a TemporaryDirectory.

## 4. npm / pip offline and lifecycle scripts

- npm can reuse its content-addressable cache offline for already-cached packages (`--offline`); a cache miss fails fast with `ENOTCACHED`. npm's cache is not a wheelhouse: pip's cache likewise is **not** an offline install source — prebuild one with `python3 -m pip download <pkgs> -d <dir>` and install with `--no-index --find-links=<dir>` when a wheelhouse is required.
- `npm install --ignore-scripts` skips lifecycle scripts (VERIFIED_SESSION_SPECIFIC: local fixture with a `postinstall` marker — marker present by default, absent with the flag, both exit 0). Assessment convenience, **not** a sandbox: later `require()`/command execution still runs code, and packages that need lifecycle scripts will not work correctly. Test, don't assume.
- `python3 -m venv` bootstraps pip in this image; `pip install --target=<dir> <pkg>` + `PYTHONPATH=<dir>` works for PyPI wheels without touching project/system environments (verified with pillow).

## 5. Python 3.11.2 tar extraction is unsafe with untrusted archives

`tarfile.data_filter` does **not exist** on this interpreter (docs describe the 3.11.4 API; feature-check with `python3 -c "import tarfile; print(hasattr(tarfile,'data_filter'))"`). A controlled `extractall()` on a member with `../` **escaped the target directory** on 3.11.2 (VERIFIED_SESSION_SPECIFIC, independently re-executed). Rules: never `extractall()` untrusted archives here; if unavoidable, sanitize members manually (reject absolute paths and `..` components), extract inside a fresh TemporaryDirectory, and apply resource limits — or refuse and report. This class of defect is not fixed by `filter='data'` alone (archive-bomb/TOCTOU remain).

## 6. Claim boundary

Every "VERIFIED" above is against this dated session and its installed versions. A recreated instance has an empty `/tmp` and a rotated proxy CA; binaries disappear, caches are per-VM-lifetime. Re-verify the specific recipe before relying on it. Synthetic fixtures prove the mechanism, not fitness for arbitrary user data, scale, concurrency or cross-version behavior. Where an agent cannot verify, it must say so — see the evidence states in the master prompt.

*Keep this module session-accurate: append dated observations; do not overwrite earlier ones.*
