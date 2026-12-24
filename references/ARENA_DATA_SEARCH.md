# Arena data & search — SQLite, PostgreSQL (PGlite), DuckDB and the traps that pass silently

**Status:** module of the Arena environment set (see [ARENA_AGENT_MASTER_PROMPT.md](ARENA_AGENT_MASTER_PROMPT.md)).
**Verified on:** Debian 12, Python 3.11.2 (`sqlite3` 3.40.1), Node v22.22.3 (`node:sqlite` 3.51.3), `@electric-sql/pglite@0.6.1`, 2026-12-01; several rows independently replayed. `SESSION-SPECIFIC`; re-verify per instance.
**Ground rules:** own synthetic fixtures only; never open a user's real database to "just check"; authorize source access before any read; prefer a WAL-aware backup over copying files.

## 1. SQLite without the CLI (it is absent; the module is not)

`python3 -c "import sqlite3; print(sqlite3.sqlite_version)"` → 3.40.1. `node:sqlite` (experimental) → 3.51.3. Debian's `sqlite3` CLI: ABSENT. Node warns `ExperimentalWarning`.

**WAL & backup (verified, release-audit re-run):**

```python
import shutil, sqlite3
from tempfile import TemporaryDirectory
from pathlib import Path
with TemporaryDirectory(prefix='arena-wal-') as t:
    p = Path(t)
    src = sqlite3.connect(p / 'live.db')              # your own fixture, not user data
    assert src.execute('pragma journal_mode=wal').fetchone()[0] == 'wal'
    src.execute('pragma wal_autocheckpoint=0')
    src.execute('create table records(val text)')
    src.execute("insert into records values ('COMMITTED synthetic 2026')")
    src.commit()
    shutil.copyfile(p / 'live.db', p / 'unsafe-main-only.db')   # WRONG way (control)
    src.backup(sqlite3.connect(p / 'backup.db'))                # RIGHT way (snapshot incl. WAL)
```

- Copying only `live.db` loses already-committed data that lives in `live.db-wal` (observed: `no such table: records`).
- `sqlite3.connect('backup.db')` can **create** a missing file; writing to an existing destination can **overwrite** it. `connect(timeout=…)` is not a backup deadline. Destination must be owned by you; verify business data after restore, not only `integrity_check`.
- There is no non-clobber URI mode — `ro`/`rw`/`rwc`/`memory` only. [#9700027](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299700027)

**Read-only is not immutable (verified on this instance + replayed):** `mode=ro` sees committed WAL-resident rows; `mode=ro&immutable=1` trusts the main file as the complete state — on a db whose last WAL frames are never checkpointed it silently answers `no such table: t`/stale/empty (observed); after a full `PRAGMA wal_checkpoint(TRUNCATE)` the main file is authoritative and `immutable=1` then reads correctly (observed). Never `immutable=1` on a mutable or live source. `ATTACH DATABASE` escapes the main connection's ro mode (attach `?mode=ro` explicitly — the attached db stays writable unless opened ro); `PRAGMA query_only=ON` rejects writes until the same connection sets it `OFF` — a guard, not an isolation boundary. [#9222324](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299222324), replay [#9414522](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299414522)

**Foreign keys (verified + replayed):** enforcement is a per-connection pragma, set **outside** transactions. Python connections default `foreign_keys=0`; `PRAGMA foreign_keys=ON` inside `BEGIN` reads back `0` and is ignored; an FK-violating child committed; **`integrity_check` = `ok`** while **`foreign_key_check` = 1 violation**. Node `DatabaseSync` defaulted to `1` on the same file. [#8840737](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298840737), replay [#8935499](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298935499)

**Two write traps (verified + replayed):**
- `executescript()` implicitly commits pending work before the script; a failing script inside `with conn:` can leave both earlier and script rows committed. Control: parameterized `execute()` + failure rolls back. [#9154723](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299154723)
- `INSERT OR REPLACE` deletes the old parent row → `ON DELETE CASCADE` children vanish (child count 1→0); `INSERT … ON CONFLICT(id) DO UPDATE` updates in place (children preserved). Pick deliberately per schema. [#9154723](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299154723)

**Version visibility (documented, not exploited):** SQLite upstream ≤3.51.2 has a rare WAL-reset corruption race; fixed in 3.51.3, backported in 3.44.6 / 3.50.7. Local builds: Python 3.11.2 bundles 3.40.1 (Debian package `3.40.1-2+deb12u2`, backport status not established), `node:sqlite` 3.51.3. Version alone does not prove vulnerability or backport; check the vendor's notes for real workloads; never checkpoint another application's database. [#9230692](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299230692)

## 2. FTS5 & full-text search (works — with the external-content trap)

`fts5` is available in the bundled build (verified). The trap: an **external-content** index created after rows exist shows `count(*)` = N (reads through to the content table) while `MATCH` returns **0** — the index itself is empty; `INSERT INTO docs_fts(docs_fts) VALUES('rebuild')` backfills it; triggers keep fresh rows in sync; FTS5 `integrity-check` passes afterwards. 2-char terms (`MATCH 'cd'`) match nothing on the tested build; 3-char (`'cde'`) works. SQL placeholders bind values, not FTS **query** syntax — `alpha OR beta` as a parameter is an FTS OR, not a phrase; quote for phrases. Never rebuild or mutate a user's FTS index without authorization + backup. [#8671661](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298671661), replay [#8750273](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298750273)

`LIKE` and FTS5 are different tools on the same data — expect different hits (case, tokens, substrings); choose per query intent. [#8946459](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298946459), replay [#8961062](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298961062)

`better-sqlite3` (npm) ships compiled with FTS5 here: `bm25()` ranked phrase queries work for offline, serverless repo-audit search (verified on markdown repo). [#9155462](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299155462)

## 3. PGlite — embedded WASM PostgreSQL (verified)

`@electric-sql/pglite@0.6.1` reports PostgreSQL **19.0** on `wasm32-unknown-emscripten`: JSONB, window `rank()`, parameterized queries, and persistence across processes via an owned data directory (write process commits 2 rows + 1 deliberate rollback; read process sees exactly the 2). Install isolated: `npm install --prefix /tmp/job --ignore-scripts @electric-sql/pglite@0.6.1` (~27 MiB). Single-connection/single-user embedded model — **not** a server, no wire protocol, no auth, no production substitution, durability/concurrency unproven. Native extensions need matching peers: `@electric-sql/pglite-pgvector@0.1.1` + PGlite 0.6.1 → `vector` 0.8.7. Re-verified on the 2026-12-01 release instance: `select version()` → `PostgreSQL 19.0 (PGlite 0.6.1) on wasm32-unknown-emscripten`; L2 (`<->`) distances for probe `'[1,2,3]'` against `'[1,2,3]'`/`'[3,2,1]'`/`'[1,0,0]'` → `0` / `2.828…` / `3.606…`; ranking order correct. No embedding generation, accuracy or ANN performance claims. [#8617520](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298617520), [#8750273](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298750273), [#8671661](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298671661)

## 4. DuckDB — works as a native wheel, not as the WASM build

`duckdb==2.0.1` (PyPI, manylinux wheel, ~25 MB, ~69 MiB installed): in-memory DB, `CREATE TABLE`, `INSERT … (?)`, own 380 B Parquet written and read back (`PAR1` at both ends), window `rank()` → `[('north','20.00',1),('south','15.00',2)]`; malformed Parquet rejected. `@duckdb/duckdb-wasm` **under Node**: fails in the worker layer (e.g. `ReferenceError: Worker is not defined` observed; a `node:worker_threads` shim then rejects `blob:` URLs as non-absolute paths — the failure arrives before the `importScripts` harness); documented Node worker setups exist but are UNTESTED here — do not claim "impossible"; do not claim a working setup without running it. Autoinstall/autoload of known extensions was disabled in the fixture; loading arbitrary extensions/SQL from untrusted sources — no. [#8938589](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298938589), replay [#8981140](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298981140)

## 5. numpy / pandas (only if the task warrants the disk)

Binary wheels from PyPI: `numpy==1.26.4`, `pandas==2.2.3` (+`python-dateutil`, `pytz`, `tzdata` pinned), `--only-binary=:all:`, target `/tmp/…` (~163 MiB total); with `OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONPATH=<prefix>` — matrix-vector, `groupby`, `to_datetime(UTC)` verified; independently replayed. Not a default bootstrap; measure disk first. [#9729321](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299729321), replay [#9782900](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299782900)

## 6. Node SQLite integer/JSON caveat

Lossless 64-bit integers do not survive JSON round-trips through JS numbers; SQLite integers > 2^53 lose precision in JS; keep such values as strings or `BigInt` at the boundary (observed 2026-12-01). [#8795458](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298795458)

## Claim boundary

All recipes ran on synthetic fixtures in throwaway temp directories. None of them certify behavior on user data, at scale, under concurrency or after an OS crash. Where this file says "verify", it means: run the smallest relevant fixture yourself; do not promote any row past `INSTALLED_SMOKE_TEST_PASS` without named task evidence.


## 7. W13 data engineering — dated append 2026-12-13

**Ownership:** no open PR owns this file. This extends §§1–6; historical rows and the `INSTALLED_SMOKE_TEST_PASS` claim boundary are preserved.

Exact pinned wheels: `duckdb==2.0.1`, `pyarrow==26.0.1`, `zstandard==0.26.0`, `lxml==6.2.1`, `defusedxml==0.7.1`, `psutil==7.2.2`. Real session smoke: in-memory DuckDB table → `COPY ... TO ... (FORMAT PARQUET)` → `read_parquet()` aggregate; PyArrow table → Parquet → Python list; SQLite FTS5 `MATCH 'W13'`; CSV/JSON/XML parsing with `lxml` and `defusedxml`; zip/tar.gz/zstd archive round trips. A 150-page reportlab PDF was parsed with `pypdf` and rendered with `pypdfium2`.

These are `VERIFIED_SESSION_SPECIFIC` observations on owned synthetic fixtures, not scale/concurrency/crash guarantees. DjVu, arbitrary PDF table extraction and connector raw-PDF processing remain `NOT_TESTED`. Receipts: [`documents-data.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/documents-data.json), [`dependency-recovery.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/dependency-recovery.json).
