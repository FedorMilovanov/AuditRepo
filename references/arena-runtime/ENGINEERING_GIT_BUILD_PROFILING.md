# Engineering, Git, Build, ABI & Resource Profiling — Verified Recipes

**Scope:** archives, git internals, supply chain, native ABI and hard resource ceilings. The authoritative master prompt `ARENA_MAX_ENVIRONMENT_PROMPT.md` governs policy; this module is the runnable detail, scoping claims to what this sandbox measured.

**Verification legend:** `[V5]` 5th-sandbox replay (2026-12-01) · `[PEER]` PR #602 peer sessions · `[EXP]` expectation, not executed.

## 1. Safe archive extraction (Python 3.11 — no PEP 706 `data_filter`)

`tarfile.data_filter` landed in Python **3.12**; this sandbox runs **3.11.2** (`hasattr(tarfile, 'data_filter')` → `False`). Naive member-name checks (`'..' in name`) are **insufficient** because of the two-step symlink/hardlink escape:

```
member 1: type=SYMTYPE name='link'            linkname='..'     # passes ".."-in-name check
member 2: type=REGTYPE name='link/payload.sh'                   # resolves to outside the target dir
```

Observed on 3.11.2: `extractall()` follows the symlink and writes **outside** the destination even with zero `..` in any member name. `[V5]`

**Policy (consistent with the baseline tooling module):** on 3.11 there is no supported safe extraction — `data_filter` does not exist and even 3.12 `filter='data'` is not a complete defense (archive-bomb/TOCTOU). Therefore:

1. For **untrusted archives, refuse extraction by default**. Inspect members instead: `tarfile.open(fileobj=src)` listing; stream only the members you explicitly need, after review.
2. For **trusted archives you still must extract**, isolate in a fresh owned `TemporaryDirectory`, apply size/count limits, pre-validate every member (reject `SYMTYPE`/`LNKTYPE`/device/FIFO; enforce `realpath` containment under the destination), and treat any containment failure as a hard error. A pre-validation pass is containment hygiene, not a license to extract hostile input.
3. Never extract over user paths; never run extracted executables until verified.

Why name-checking is theater: member 1 (`SYMTYPE` `link -> ..`) passes `'..' in name`; member 2 (`link/payload.sh`) passes it too — only the resolved target is outside the root.

- `zipfile` has no symlink concept; still enforce `realpath` containment and use `ZipFile.testzip()` before trusting archives. `[EXP]`

## 2. Git discipline in shallow/filtered clones

- `git rev-parse --is-shallow-repository` → **`true`** here. `git log`, `blame`, `merge-base`, `rev-list --count` all silently lie on shallow clones (truncated history reports as "all of it"). Before any history audit: unshallow (`git fetch --unshallow`) if network allows, or state the boundary explicitly. `[V5]`
- Blobless/partial clones (`--filter=blob:none`, `--sparse`): member objects fetch on demand — a `git grep` over "all history" may lazily pull the world. The peer measured ~866 KB sparse vs ~3.57 MB/25 390 objects for no-checkout — different operations, not contradictions. `[PEER]`
- **Shell placeholder trap**: pasting `git clone <repo-url>` with angle brackets triggers bash redirection (`<repo-url>` → stdin-from-file `repo-url`, then stdout redirect). Always quote/copy literal URLs; if you see `bash: repo-url: No such file or directory`, that is this trap. `[V5]`
- Session branch discipline: work only on the branch the session assigned; never `git push`/`git reset --hard`/`git clean -fdx` outside it; never `git add -A` over unverified files. `git status` before every commit.

## 3. ABI compatibility & native modules

- Host `glibc` ceiling is **2.36** (`getconf GNU_LIBC_VERSION`); `libc.so.6` max symbol observed `GLIBC_2.36`. `[V5]`
- Prebuilt binaries needing `GLIBC_2.38+` fail with `version 'GLIBC_2.38' not found (required by …)`. Pre-flight any ELF you download:
  ```bash
  # keep the patch level ([0-9.]*); GLIBC_2\.[0-9]* silently truncates e.g. GLIBC_2.2.5 → GLIBC_2.2
  readelf --version-info <binary> | grep -o 'GLIBC_2\.[0-9.]*' | sort -uV | tail -1
  ```
- Prefer pure-WASM packages (`mupdf`, `tesseract.js`, `pglite`, `pandoc-wasm`) or `manylinux_2_28`/`manylinux_2_35` wheels. `[V5 guidance; both used here]`
- `-dev` headers and `-l*` stubs are absent → source builds (`pip install` without wheels, `node-gyp` against system libs) generally fail; default to `--only-binary=:all:` and `--ignore-scripts`. `[V5 policy]`

## 4. npm supply chain — `--offline` does NOT mean safe

`[V5]` — installing a local tarball whose `postinstall` spawns HTTP:

```
npm install --offline ./pkg.tgz     →  postinstall executed, outbound request recorded (1 hit)
npm install --ignore-scripts ./pkg.tgz → 0 hits
```

- `npm --offline` resolves without network but still runs lifecycle scripts. Always pair `--offline` with `--ignore-scripts` unless a package *must* build natively and is vetted.
- Same for cached packages: `--prefer-offline`/`--offline` change resolution, not script execution.
- `npm_config_ignore_scripts=true` env var for recursive/guild invocations.
- After any install, treat unreviewed `postinstall` output as compromise; inspect `package.json` scripts of what you pulled. `[V5]`

## 5. Process limits, backpressure & memory accounting

- **cgroup v2 is the real ceiling**: `memory.max` = `3,997,061,120` B (≈3.72 GiB), `SwapTotal=0`; read it via the namespaced path (`CG=$(grep -E '^0::' /proc/self/cgroup | cut -d: -f3); cat "/sys/fs/cgroup${CG}/memory.max"` — the naive `/sys/fs/cgroup/memory.max` does not exist in this image). `free -m`/`MemTotal` (≈3.85 GiB) is the VM, not your allowance. Crossing `memory.max` → immediate `SIGKILL` (exit 137), no swap cushion. A large allocation may alternatively fail with `ENOMEM` *without* the OOM killer — a killed process is not automatically OOM (`memory.events` is hierarchical and won't attribute the kill). `[V5 + PEER narrowing]`
- `pids.max` and `cpu.max` show `max`, but that bounds nothing about ancestor quotas — treat them as informational, not as guarantees. `[PEER]`
- **`RLIMIT_AS`** (address space) applies to native allocations: a child with `RLIMIT_AS=64 MiB` requesting 128 MiB gets a catchable `MemoryError`. `[V5]` It does **not** stop V8/WASM from *reserving* multi-GB virtual cages — use cgroup RSS/PSS for JS/Chromium workloads instead. `[EXP]`
- **`RLIMIT_NOFILE`**: soft limit **1024**, hard **524288**; `setrlimit(NOFILE, 4096)` succeeds **without sudo** (verified by raising and opening 3000+ fds). Heavy parallel browser runs should raise the soft limit per-child. `[V5 + PEER]`
- **`RLIMIT_FSIZE`/pipe backpressure**: `execFileSync` with `maxBuffer` throws on large outputs (default ~1 MiB... set explicitly e.g. 64 MiB) and pipes stall when the child fills the pipe while the parent blocks — stream with `spawn` and drain `stdout`/`stderr` for anything unbounded. `[EXP]`
- **PSS accounting**: `cat /proc/<pid>/smaps_rollup | grep Pss` per process; sum for the process tree. Summing `VmRSS` double-counts shared pages (libnss, libc, Chromium). Chromium + SwiftShader commonly needs ≥1.5 GiB for multi-tab work. `[V5 for /proc files; methodology PEER]`
- **No `--single-process`** for Chromium as a general memory fix: it changes process semantics and stability, and crash isolation is lost. `[PEER]`
- Other hard numbers observed: disk ~21 GB (19 GB free), path component limit 255 chars (`Errno 36` at 300), stack soft limit 8 MB, core dumps 0. `[PEER]`
- **Exit-code trap**: `cmd || echo $?` and `cmd; echo $?` both report `0` for `echo` itself; capture `rc=$?` before any conditional. Masking exit codes with `|| true` on mandatory repository validators is never acceptable. `[V5, practice]`
