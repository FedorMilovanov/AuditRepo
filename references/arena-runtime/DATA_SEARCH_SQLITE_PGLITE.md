# Data, Search, SQLite & PGlite — Verified Recipes

**Scope:** embedded databases, backups, and in-process analytics inside the sandbox. The authoritative master prompt `ARENA_MAX_ENVIRONMENT_PROMPT.md` governs policy. Rows here extend (do not re-teach) the baseline tooling module’s SQLite section with reproduced API-level traps.

**Verification legend:** `[V5]` 5th-sandbox replay (2026-12-01) · `[PEER]` PR #602 peer sessions · `[EXP]` expectation, not executed. Python `sqlite3` here = SQLite `3.40.1`; `node:sqlite` = SQLite `3.51.3`.

## 1. SQLite decision table (every trap reproduced)

| # | Trap / question | Verified behavior | Correct pattern |
|---|---|---|---|
| 1 | Copy a live WAL database with `cp` | The `-wal` file is not copied → committed rows still only in WAL are **missing/corrupt** in the copy. `[V5]` | `sqlite3.Connection.backup(dst)` or `VACUUM INTO 'path'`. Node: `VACUUM INTO`. |
| 2 | `mode=ro` open | Sees live WAL state (checkpoint-on-read semantics). `[V5]` | Fine for read snapshots of WAL DBs. |
| 3 | `immutable=1` open | **Ignores the `-wal` file entirely** → silently stale/corrupt view of a WAL DB. `[V5]` | Never on a WAL DB; only on truly read-only media with no `-wal`/`-shm`. |
| 4 | Write DB | `ATTACH '/path/aux.db'` **to a brand-new file creates and writes it even while `main` is opened `mode=ro`** — read-only main does not contain auxiliary DBs. `[V5]` | `PRAGMA query_only=ON` on every connection, or an `authorizer` that denies `ATTACH`/writes, or filesystem-level read-only directory. |
| 5 | `.backup()` vs `connect(timeout=…)` | `timeout` bounds lock acquisition on ordinary statements; it does **not** bound `.backup()` when a source connection holds an open write transaction — `.backup()` loops on `SQLITE_BUSY` indefinitely. `[V5]` | Pass a `progress` callback that returns non-zero after N pages/seconds to abort; the source transaction is preserved. |
| 6 | FK enforcement | Python `sqlite3`: `PRAGMA foreign_keys` defaults to **0**; Node `node:sqlite`: defaults to **1**. `PRAGMA foreign_keys=ON` **inside an active transaction is silently ignored** (it is a no-op until `COMMIT`). `[V5]` | Set `PRAGMA foreign_keys=ON` **before** `BEGIN`, per connection; verify with `PRAGMA foreign_keys` readback. Node: pass `enableForeignKeyConstraints` (default true) and verify. |
| 7 | Unicode case-insensitive search | SQLite `LIKE` is ASCII-only case-insensitive: `'Привет' LIKE '%привет%'` → **0**. `[V5]` | `FTS5` with `unicode61` tokenizer: `'Привет' MATCH 'привет'` → **1** `[V5]`; or application-side `casefold()`. |
| 8 | Un-checkpointed WAL read-back | `.backup()` and `mode=ro` reads see rows that a file copy misses. `[V5]` | For forensic reads of a live DB, use `.backup()` first, then hash/copy the backup. |
| 9 | WAL-reset race (doc-alert) | SQLite upstream documented a WAL-reset race affecting specific versions; version/backport facts only. **No repro claim is made here.** `[PEER — doc-alert, not reproduced]` | If you depend on WAL durability semantics, pin SQLite ≥ your distro's fixed version and re-check the advisory; do not assume. |

### Bounded backup recipe (Python) — the `progress` callback is mandatory

```python
import sqlite3, time
src = sqlite3.connect('live.db')          # may hold WAL
dst = sqlite3.connect('snapshot.db')
start = time.time()
def progress(status, remaining, total):
    return 1 if time.time() - start > 5 else 0   # abort backup after 5 s of page contention (SQLITE_BUSY)
try:
    src.backup(dst, pages=64, progress=progress, sleep=0.05)
    print('backup OK')
except sqlite3.OperationalError as e:
    print('backup aborted:', e)         # source transaction untouched
finally:
    src.close(); dst.close()
```

### FTS5 with Unicode (Python)

```python
import sqlite3
con = sqlite3.connect(':memory:')
con.execute("CREATE VIRTUAL TABLE t USING fts5(body, tokenize='unicode61')")
con.execute("INSERT INTO t(body) VALUES ('Привет мир')")
print(con.execute("SELECT count(*) FROM t WHERE t MATCH 'привет'").fetchone()[0])  # 1
```

### Read-only containment (Python)

```python
con = sqlite3.connect('file:app.db?mode=ro', uri=True)
con.execute('PRAGMA query_only=ON')    # blocks ATTACH-created writes too
```

## 2. `node:sqlite` quick notes (Node 22)

```js
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('app.db');            // foreign_keys defaults to ON [V5]
db.exec("PRAGMA foreign_keys");                   // → foreign_keys = 1
const rows = db.prepare('SELECT count(*) AS n FROM t WHERE body LIKE ?').all('%x%');
```
- Good for zero-dependency tooling inside Node scripts; same WAL/`ATTACH`/backup semantics as the C library.
- `node:sqlite` was experimental in some 22.x lines; pin `node --version` assumptions per project. `[EXP]`

## 3. PostgreSQL & pgvector in WASM — `@electric-sql/pglite`

`[V5]`

```bash
npm install --prefix "$TOOL" --no-audit --no-fund --ignore-scripts \
  @electric-sql/pglite@0.6.1 @electric-sql/pglite-pgvector@0.1.1
```

```js
import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';

const db = new PGlite({ dataDir: './pgdata', extensions: { vector, pg_trgm } });
await db.exec('CREATE EXTENSION IF NOT EXISTS vector; CREATE EXTENSION IF NOT EXISTS pg_trgm;');
console.log(await db.query('SHOW server_version;'));  // PostgreSQL 19.0 (WASM build)
```

Hard requirements `[V5]`:

- In `pglite@0.6.x`, `import { vector } from '@electric-sql/pglite/vector'` throws **`ERR_PACKAGE_PATH_NOT_EXPORTED`** — pgvector was split into **`@electric-sql/pglite-pgvector`**. Install both packages.
- `pg_trgm` remains a contrib subpath (`@electric-sql/pglite/contrib/pg_trgm`).
- Single-writer, single-process model; one `PGlite` instance per data dir; no concurrent multi-process access to the same directory.

## 4. Analytical SQL & dataframes (duckdb / manylinux wheels)

`[PEER]` — numpy/pandas binary wheels install with `--only-binary=:all:` and run (exact pins in the PR thread). `duckdb` wheels install the same way and open CSV/Parquet directly; projected column selection and streaming keep memory near `O(result)`, not `O(file)`. `[PEER+EXP]`

```bash
python3 -m pip install --only-binary=:all: --target "$TOOL/py" duckdb numpy pandas pyarrow
PYTHONPATH="$TOOL/py" python3 - <<'PY'
import duckdb
print(duckdb.sql("SELECT sum(x) FROM read_parquet('data/*.parquet') AS t(x)").fetchall())
PY
```

- 2-vCPU/3.7 GiB sandbox: project columns early; avoid materializing multi-hundred-GB datasets. `[EXP]`
- Wheels for numpy/pandas pull ~30–90 MB each; factor into `/tmp` disk budget (~21 GB free observed). `[V5 for disk figure]`

## 5. DuckDB-WASM / Pyodide note

- Pyodide's Python stdlib works fully offline; third-party packages via `micropip` require a reachable wheel index and **fail under this egress** — treat Pyodide as stdlib-only. `[PEER]`
- `duckdb-wasm` default CDN worker URLs hit the blocked network; pass local worker/wasm URLs explicitly (same trap as `tesseract.js` and `@ffmpeg/ffmpeg`). `[PEER]`
