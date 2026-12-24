# Windows OAuth credential ACL preflight

Date: 2026-12-24. Device: DESKTOP-O3FDOA4.

## Read-only ACL inspection

Inspected the ACL metadata of the existing `%LOCALAPPDATA%\SitesAnalytics\google-token.json` without reading file contents. The file owner is the current Windows user. Its effective allow rules are inherited from the parent SitesAnalytics directory: SYSTEM FullControl, BUILTIN\Administrators FullControl, and current user FullControl. The parent directory has inheritance enabled and the same three inherited principals.

## Implication

A same-directory temporary file created with normal Windows inheritance would likely receive the same inherited access rules, but this has not yet been proven by a replace experiment. The production token file was not modified. Do not claim ACL preservation from the POSIX 0600 experiment.

## Test execution status

Two Desktop Commander processes were started: (1) existing `test_auth_health.py`, (2) a synthetic-only Windows experiment for atomic replace, write failure, cleanup and 12 concurrent writers. Both calls remained pending at the time of this report; no output or exit code was available. They must not be reported as passing. Original Call IDs: `3fc8be20-311b-466c-894a-e6c9efa4cdd3`, `ba38312f-615e-43a6-9a40-9188ae08f190`.

## Current verified evidence

- Isolated POSIX synthetic atomic-write experiment: 4/4 PASS; not Windows evidence.
- Windows production token ACL metadata: read-only inspected.
- Windows synthetic atomic replace and existing auth tests: pending, unverified.
- No credentials were read, refreshed, written, or uploaded. No provider API request was sent.

## Next gate

Recover Desktop Commander process results. If the Windows synthetic test completed, compare ACLs of a synthetic file before and after same-directory replacement and inspect cleanup/concurrency outcomes. If not, do not repeat until the remote process/session state is understood. Only after Windows evidence exists should a minimal production helper change be considered.