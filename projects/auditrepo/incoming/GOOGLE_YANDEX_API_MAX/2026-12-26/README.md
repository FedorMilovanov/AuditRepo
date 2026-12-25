# Production API Inventory — 2026-12-26

This intake records a read-only production inventory of the Google and Yandex API surfaces used by SitesAnalytics, together with current Windsor.ai and Supermetrics connection metadata.

## Files
- [REPORT.md](REPORT.md) — scope, outcome, and acceptance boundaries.
- [PRODUCTION_API_INVENTORY.md](PRODUCTION_API_INVENTORY.md) — detailed source map, live production evidence, intermediary connector status, and bounded next steps.

## Safety
No provider credentials or token values are included. No credentials, account settings, campaigns, products, or permissions were changed. No connector was authorized. The existing Yandex_APP_METRIC credential was not read or modified.

## Evidence boundary
Direct local API clients, live production reads, and intermediary connector authentication are classified separately. A connector marked not authenticated does not prove that the underlying provider account does not exist.

Live snapshot: SitesAnalytics last-run.json — 2026-12-25T21:01:28.199488Z; log 20261225T210128199488Z.log; Combined Report schema 2, end 2026-12-22.
