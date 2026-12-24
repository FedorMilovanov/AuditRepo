# Google OAuth helper — existing test coverage audit

Date: 2026-12-24
Local source: `%LOCALAPPDATA%\SitesAnalytics\test_auth_health.py` (27 lines).

## Existing tests found

The local test module defines six tests:

- valid credentials do not trigger refresh;
- expired credentials refresh successfully in memory;
- missing refresh token is rejected;
- invalid_grant is classified as AUTH_REQUIRED_INVALID_GRANT;
- transport failure is classified as AUTH_NETWORK_UNAVAILABLE;
- diagnostic log classifier recognizes fixed auth status codes and ignores unrelated text.

## Coverage gap

No test in this module verifies that refreshed credentials are persisted to the existing token file. No test covers atomic replacement, preservation of the prior file on serialization/write failure, restrictive permissions/ACLs, or concurrent refresh writers.

## Execution status

A first attempt to invoke the module by unittest module name failed because the remote shell working directory was not the SitesAnalytics directory (`ModuleNotFoundError: test_auth_health`). A second invocation used the absolute script path; Desktop Commander returned a running call, but its output retrieval remained pending. Therefore the suite's pass/fail status is **not established**. Do not report it as passing until a completed process result is obtained.

## Safe next action

Run the existing test file from its own directory or invoke its absolute path with a known Python interpreter, then capture the completed exit status. Add isolated persistence tests only after reviewing the complete `authorize_and_probe.py` helper. Use synthetic credentials and temporary files; never load or serialize the live token in tests.

## Boundary

Read-only test-source audit. No test source, production source, token, credential file, report, or scheduled task was changed.