# Report — Production Google/Yandex API Inventory

**Checkpoint:** 2026-12-26  
**Device evidence:** DESKTOP-O3FDOA4  
**Scope:** Read-only production source review and intermediary connector metadata review.

## Result

- Confirmed direct production readers for Google Search Console, GA4 Data API, GA4 Admin API, YouTube Data API, YouTube Analytics API, Yandex Webmaster API v4, and Yandex Metrica Reporting API.
- Latest Daily run completed successfully: Google Sites, YouTube and Yandex stages passed; Combined schema-2 report and Anomaly Report were produced.
- Google OAuth token refresh/persistence was confirmed by changed expiry metadata, changed current token hash, and one new backup whose SHA-256 matched the pre-refresh token.
- GEO health passed from a valid cache; no new GEO provider API request was made in that check.
- No repository-owned Google Ads or Merchant API client was confirmed.
- Windsor.ai has no connected Google Ads, Google Merchant, or Yandex Metrica account in the inspected metadata.
- Supermetrics marks Google Ads, Google Merchant Center, Google Search Console, Yandex.Direct and Yandex.Metrica as NOT_AUTHENTICATED. Google Analytics and PageSpeed Insights are AUTHENTICATED.
- These connector states are not proof that provider accounts do not exist.

## Disposition

Documentation-only intake. No production source, provider credential, account, permission, campaign, or product was changed. Do not create duplicate OAuth clients or connect accounts until the owner confirms the corresponding provider accounts and use case.

See [PRODUCTION_API_INVENTORY.md](PRODUCTION_API_INVENTORY.md) for detailed evidence and boundaries.
