# SitesAnalytics OAuth token persistence — staging implementation and concurrency tests

Date: 2026-12-24. Device: DESKTOP-O3FDOA4. Staging directory: `%LOCALAPPDATA%\SitesAnalytics\_staging_stdout_redaction_20261224`.

## Audit finding

Source scan found two active token persistence paths:

1. `authorize_and_probe.py` first-time OAuth consent wrote `google-token.json` via a fixed `google-token.tmp` path with no shared lock.
2. `migrate_personal_oauth.py` already took `daily.lock` then `collector.lock`, but implemented its own fixed temporary-file write and backup logic.

The two paths therefore did not share one persistence contract. Historical `.w05`/`.w12` snapshots were not treated as active writers.

## Staging implementation

Added `token_store.py` as the single persistence path and changed staging copies of both OAuth entry points to use it.

`persist_credentials()`:

- accepts only a token path directly inside the configured SitesAnalytics base directory;
- uses the established lock order `daily.lock` then `collector.lock`, consistent with Daily orchestration and the migration path;
- waits up to 30 seconds for an existing lock rather than failing immediately;
- backs up an existing token under a unique UUID filename while holding both locks;
- writes serialized credentials to an exclusive, unique temporary file;
- flushes and `fsync`s the temporary file before atomic `os.replace`;
- removes any leftover temporary file on failure;
- does not log token contents.

Also corrected staging `authorize_and_probe.py` diagnostics: only fixed allowlisted auth status codes may be emitted; arbitrary exception text is not logged; refresh-token presence is no longer printed.

## Tests

Added `test_token_store.py`; `python -m unittest -v test_token_store` passed 5/5:

1. Atomic replacement and backup correctness.
2. Injected `os.replace` failure preserves the original token and cleans temporary files.
3. Token path escape is rejected.
4. Writer waits while another thread holds the existing Daily lock.
5. Twelve separate Python processes concurrently persist synthetic credential JSON; all 12 exit successfully, final token and all 11 backups parse correctly, and no temp files remain.

Also reran `test_staging_redaction.py`: 6/6 PASS.

All 16 staged Python modules compile.

## Important interpretation

The existing `run_lock.exclusive()` is intentionally nonblocking and reports a lock conflict. The new token-store wrapper performs bounded retry around lock acquisition. An initial direct lock contention probe confirmed the nonblocking behavior; the token-store retry test then verified that persistence waits and succeeds after the Daily lock is released.

## Not done

- No actual OAuth consent flow was launched.
- No real Google token was read, refreshed, copied, backed up, or written.
- No provider API was called.
- No production source, token, lock, report, schedule, or historical log was modified.
- No claim is made yet that all API clients are safe to refresh concurrently; this stage only serializes credential persistence.

## Next stage

Review all token reads/refreshes and any import-time execution in the two OAuth entry points; add mocked tests proving both entry points call the shared persistence helper without opening a browser or contacting Google. Then test lock ordering against the Daily/collector process boundaries, run the full staging regression suite, and prepare a reviewed patch. Production deployment remains HOLD.