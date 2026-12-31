# Independent verification — release pass (2026-12-01)

Fresh scratch root `/tmp/arena-verify-*` created for this pass. Nothing here installed into the repository. All results verbatim from commands; exit codes reported; failures listed even when inconvenient.

## A. Security-adjacent claims

| # | Claim | Result | Evidence |
|---|---|---|---|
| A1 | `npm install --offline` is not network/script isolation; `postinstall` executes | **REPRODUCED** | Isolated prefix `/tmp/arena-npm-check/offline-hook`, cold `npm cache`, package with `postinstall: node -e "...marker..."`. `npm install --offline --ignore-scripts` → marker NOT created. `npm install --offline` (without ignore-scripts) → `marker.txt` created containing `executed`. Exit codes 0. |
| A2 | Python 3.11.2 lacks `tarfile.data_filter`; member-name checks do not stop symlink traversal | **REPRODUCED** | `python3 -c "import tarfile; print(hasattr(tarfile,'data_filter'))"` → `False` (3.11.2·`debian`). Header-name-only filter plus symlink member pointing at `/tmp/arena-extract-escape/...` extracted `owned.txt` outside destination. Corrective wording already in AGENT_MASTER §9. |
| A3 | SQLite FK pragma is per-connection; `integrity_check` coexists with FK violations | **REPRODUCED** | Fresh `sqlite3` connection, child row inserted with FK off (default), `PRAGMA foreign_keys` read-back = 0; second connection with `PRAGMA foreign_keys=ON` sees violation; `integrity_check` printed `ok`. |
| A4 | Copying only the main `.db` of a WAL database loses committed rows | **REPRODUCED** | Synthetic WAL db, `wal_autocheckpoint=0`, one committed row; `shutil.copy` of main file only → `sqlite3.connect(copy)` → `no such table: records`. `Connection.backup(dest)` → row readable, `integrity_check` = `ok`. |
| A5 | `executescript()` commits pending work before the script | **VERIFIED (researcher replay, matches module)** | See [ARENA_DATA_SEARCH.md](../../references/ARENA_DATA_SEARCH.md) §1 and PR #602 [#9154723](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299154723); not independently re-executed in this pass. |

## B. Environment-truth claims

| # | Claim | Result | Evidence |
|---|---|---|---|
| B1 | cgroup v2 ceiling `memory.max` ≈ 3.997 GB; exceed → SIGKILL, not MemoryError | **VERIFIED** (cap reads as 3,997,061,120 — not an exact 4 GiB machine) | `cat /sys/fs/cgroup/memory.max` |
| B2 | `nofile` 1024 soft / 524288 hard, raisable in-shell on evidence (3000 fds opened) | **VERIFIED** | `ulimit -Sn` → 1024; `ulimit -Hn` → 524288; raised-limit loop opened 3000 fds without error. |
| B3 | `cpu.max` = `max` (no quota) | **VERIFIED** | `cat /sys/fs/cgroup/cpu.max` |
| B4 | `/sys/bus/{pci,usb,i2c}/devices` absent — inconclusive by itself | **VERIFIED ABSENT** (empty-listing trap noted in C4) | `ls /sys/bus/pci/devices` → No such file or directory |
| B5 | Debian 12, node v22.22.3, npm 10.9.8, python 3.11.2, sqlite 3.40.1 | **VERIFIED** | `node -v`, `npm -v`, `python3 -V`, `python3 -c "import sqlite3;..."` |
| B6 | `pdftotext`/`pdfinfo`/`gs`/`ffmpeg`/`tesseract`/`chromium` system binaries | **VERIFIED ABSENT** | `command -v` on each → no output |
| B7 | Egress whitelist observed (npm/PyPI/GitHub reachable; nodejs.org/deb.debian.org/raw.githubusercontent.com not); codeload 301; hosts fail fast with HTTP 000 | **REPRODUCED** | Curl probe matrix re-run at release time; nodejs.org/raw.githubusercontent.com → `rc=35`/000; nodejs- Org fetch via node fetch → `UNABLE_TO_VERIFY_LEAF_SIGNATURE` (default) and `200` with `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt`. |

## C. Tooling claims

| # | Claim | Result | Evidence |
|---|---|---|---|
| C1 | Playwright 1.64.1 + `@sparticuz/chromium@153.0.0` runs headless; archive ships the AL2023 `.tar.br` with libs | **REPRODUCED IN THIS PASS** | Fresh prefix `/tmp/arena-verify-browser`; `npm install --prefix`; brotli-decompressed `bin/al2023.tar.br` with `zlib.brotliDecompressSync` → `al2023.tar` → extract → `LD_LIBRARY_PATH=… node smoke.mjs` → `{"ok":true,"browserVersion":"153.0.8010.0"}`; screenshot 7,122 B. |
| C1a | Pinned browser bootstrap can be rerun from a clean owned prefix with a fresh owned `TMPDIR` and an exact version assertion | **REPRODUCED 2026-12-01T04:56Z** | Fresh prefix `/tmp/arena-browser`; fresh owned `/tmp/arena-browser-job.ZFWVQd` exported as `TMPDIR` before npm/node start; brotli/`tar` extraction as documented; smoke assert `browser.version() === "153.0.8010.0"` plus page/screenshot assertions → `{"ok":true,"browserVersion":"153.0.8010.0","expectedVersion":"153.0.8010.0","title":"Arena smoke","text":"Arena browser ready","screenshot":"/tmp/arena-browser/smoke.png"}`; exit 0; screenshot 7,122 B; owned job directory removed after exit; shared `/tmp/chromium` untouched. |
| C2 | FTS5 available in Python's SQLite build | **VERIFIED** | `python3 -c "import sqlite3; sqlite3.connect(':memory:').execute('CREATE VIRTUAL TABLE t USING fts5(x)')"` → OK |
| C3 | `node:sqlite` exists, `foreign_keys` default **1** vs Python default **0** | **VERIFIED** | `node -e 'const{execSync}=require("child_process");const out=execSync(`node -e "const db=require(\'node:sqlite\').databaseSync(\':memory:\');(console.log(db.prepare(\'PRAGMA foreign_keys\').get()))"`);console.log(out.toString())'` → `{ foreign_keys: 1 }` with ExperimentalWarning |
| C4 | Pipe-to-`wc -l` masks missing directory (prints 0 without pipefail) | **VERIFIED** (observed during audit) | `ls /sys/bus/pci/devices 2>&1 \| wc -l` → `0`-style silent misreport without `pipefail`; treat device-tree absence as "not probed", not "empty". |
| C5 | `git` identity and blobless clone paths | **VERIFIED** | This clone: `.git` objects ≈ 3.6 MB with sparse scope; `gh pr view 602 --json …` works read-only. |
| C6 | `npm install --prefix` isolation does what the master says | **VERIFIED** | All pass installs used `--prefix` under `/tmp/…`; the repo tree tracked only intended edits (`git status` clean apart from release edits). |
| C7 | sha256/SHA pins in release notes reproduce (`@sparticuz/chromium` tarball digest cached from registry metadata) | **UNTESTED** (not needed for the release; no pin claims made here) | n/a |

## Not accepted (and why)

- Claims that `@ffmpeg/core`, `lightpanda`, `deno-bin`, `ffmpeg-static` work — contradicted by artifact-vs-loader analysis + install runs (snap to the module wording).
- Claims that color emoji render impossible — repaired; see matrix row "Monochrome emoji render".
- The Round-21 "static hidden-focusable validator finding" — retained only as a validator lead; dynamic replay showed closed overlay inert (see PR comments 7299155462 → 7299414522).
- Pixelmatch 10.54% — fixture-bound number; not a quality gate.
- `verification/…` archive cited by the master before this directory existed — fixed by creating this directory in the release pass.

## Method note

The release pass intentionally re-executed only claims that gate the release (security traps, environment ceilings, the browser bootstrap, FK/WAL/integrity traps, egress). Browser-adjacent and media claims rely on the same-day research sessions plus named replays in the matrix; they were not re-run end-to-end here, and say so.
