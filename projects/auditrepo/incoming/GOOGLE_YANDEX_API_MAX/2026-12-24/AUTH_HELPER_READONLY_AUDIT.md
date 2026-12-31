# Sites Analytics auth helper — read-only source audit

Date: 2026-12-24
Device: DESKTOP-O3FDOA4, Desktop Commander account Milovi.
Scope: read-only inspection of local source files. No credentials, token values, private reports, or .env contents were opened. No API requests, refreshes, collectors, scheduled tasks, or production writes were run.

## Files inspected

Canonical directory: `%LOCALAPPDATA%\SitesAnalytics\`

### `api_retry.py` (36 lines)

- Retries at most three attempts.
- Retries HTTP 429, 500, 502, 503, 504 only.
- Honors numeric or HTTP-date Retry-After, capped at 20 seconds; otherwise exponential delay capped at 8 seconds.
- Request timeout defaults to 25 seconds.
- Logs caller-provided label, attempt, HTTP status, and exception class only; does not print URL, authorization header, response body, or token.
- On HTTP 200, accepts only a JSON object; invalid JSON or wrong shape is returned as a fixed error.
- Non-retryable HTTP statuses return immediately.
- Network exceptions are reduced to exception class.

Assessment: bounded retry and redacted transport diagnostics are present. Caller-supplied labels still need review to ensure they never contain private identifiers or URLs.

### `auth_health.py` (22 lines)

- Requires a refresh token.
- Refreshes only when credentials are not valid.
- Maps invalid_grant to AUTH_REQUIRED_INVALID_GRANT; other refresh failures to fixed status codes.
- Maps transport errors to AUTH_NETWORK_UNAVAILABLE.
- Verifies credentials are valid after refresh.
- Does not persist refreshed credentials; it returns the in-memory credentials object.
- Log classifier recognizes only a fixed allowlist of auth status codes.

Assessment: error handling is intentionally redacted and fail-closed. The lack of persistence is confirmed by source, not a credential failure. Repeated process startup may refresh again while the on-disk expiry remains stale.

## Safe next steps

1. Inspect the complete `authorize_and_probe.py` implementation, especially token loading, refresh invocation, HTTP session creation, and error handling. Do not read token/client-secret files.
2. Add isolated unit tests for refresh persistence using synthetic credentials and temporary files only; test atomic replacement, restrictive permissions/ACL preservation, concurrent writers, and failure preserving the prior file.
3. Do not modify the live helper or token until the complete implementation and tests are reviewed.
4. Keep any later change confined to the SitesAnalytics owner-controlled local project; do not copy credentials or private reports into AuditRepo.

## Verification boundary

This is a source-level audit only. It does not certify current Google or Yandex authentication, property access, or provider availability. No production code was changed.