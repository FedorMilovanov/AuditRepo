# Yandex reader — read-only source audit

Date: 2026-12-24
Source inspected on DESKTOP-O3FDOA4: `%LOCALAPPDATA%\SitesAnalytics\collect_yandex_report.py` (64 lines).

## Confirmed architecture

- Reads the existing `Yandex_APP_METRIC` setting from `%USERPROFILE%\Projects\mp3telegrambot\.env`.
- Uses the same token value for Yandex Webmaster API v4 and Yandex Metrica Reports API.
- Sends it as an OAuth Authorization header through a requests.Session.
- Uses the shared bounded `api_retry.read_json` helper with 20-second request timeout.
- Webmaster calls GET user, GET hosts, then GET query history for four configured site aliases (Cake, School, Poet, GB).
- Metrica calls GET `/stat/v1/data` for six configured counter aliases (Cake, School, Poet, GB, GB legacy, Maps), with `accuracy=full`.
- Uses current and previous 30-day windows; writes a local dated report via a temporary file followed by replace.

## Findings and risks

1. **Cross-project credential coupling confirmed.** SitesAnalytics depends on a credential stored in MP3Bot's `.env`. This is a real filesystem/configuration dependency, not merely a shared naming convention. Do not move, duplicate, rotate, or change the token without owner approval and a migration/rollback plan.
2. **Effective OAuth scopes and app ownership are not established by source.** The source does not introspect scopes; no `.env` content, token value, OAuth app record, or Yandex account was opened.
3. **Read-only API use confirmed in this script.** The inspected calls are GET requests; no write endpoint is present.
4. **Report output is private.** The script writes per-provider data under the local SitesAnalytics report directory and prints host identifiers and aggregate report values to stdout. Do not upload report files or logs to public GitHub.
5. **Credential parsing is simplistic.** The script manually parses `.env` lines and strips quotes. This should not be changed without testing the actual file format and compatibility; do not inspect or disclose the secret value.
6. **No live API/auth verification performed in this audit.** Historical success elsewhere in the handoff does not certify current token validity or access to every configured host/counter.

## Next safe steps

- Ask owner to confirm whether the shared MP3Bot `.env` location is intentional and which account/app lifecycle governs it.
- If owner authorizes a live check, use a single bounded read-only request during a low-load window, suppress all identifiers and metric values, and record only endpoint class/status and whether required permissions were accepted.
- Inspect Yandex OAuth app metadata/scopes through the owner account without exposing token contents. Do not request new scopes or create another app pre-emptively.
- Keep VOT LiveDub credentials separate; this reader's `Yandex_APP_METRIC` is not the VOT token.

## Boundary

Source-only audit. No `.env`, token, local report, account, provider API, collector, scheduled task, or production source was accessed or changed.