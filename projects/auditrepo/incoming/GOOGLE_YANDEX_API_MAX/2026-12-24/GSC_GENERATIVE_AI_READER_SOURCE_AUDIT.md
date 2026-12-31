# GSC Generative AI reader — read-only source audit

Date: 2026-12-24
Local source: `%LOCALAPPDATA%\SitesAnalytics\research_gsc_ai_w04.py` (68 lines).

## Scope and implementation

- Defines exactly four configured properties: Milovi Cake, Milovi School, The Legendary Poet (domain property), and Господь Бог.
- The on-demand `--fetch` path first requires `scheduled_health(end).scheduled_ok` and acquires the existing `collector.lock`.
- It reuses `authorize_and_probe.py`'s existing `api` function; no separate OAuth client is created.
- It issues 20 bounded Search Console query combinations: for each of four properties, previous-window total; current-window total, page, country and device.
- Queries use web search type, `scope=generativeAi`, final data, 25,000 row limit.
- A partial report is written after each response to a local `-incomplete.json`; the accepted report is replaced only after full validation.
- Validation checks exact windows, project/dimension shape, unique dimension keys, numeric metrics, row limits, and country/device reconciliation to total.

## Important finding: this is not a social-property inventory

The four hard-coded entries are website properties, not a discovery of social-platform properties. This script cannot establish which `sc-creator-profile:` or other platform properties are available to the Google account. It also does not call the GSC `sites.list` endpoint. Therefore the requested social-property inventory remains open.

## Error-handling observation

The shared `api()` helper in `authorize_and_probe.py` returns only `r.get('data', {})`, discarding the status/error envelope produced by `api_retry.read_json`. In this GSC reader, failures consequently appear as empty objects and are caught later as an incomplete report rather than retaining per-request HTTP/error classification. This is a diagnosability gap; it does not by itself prove incorrect metrics or data loss. Any fix should preserve the current incomplete-report safety behavior while retaining redacted status/error metadata.

## Safety boundary

Source-only audit. The `--fetch` option was not run; no Google API calls, token refresh, report generation, credentials, or scheduled tasks were accessed or changed.

## Next step

Use the existing authorized Google session for one bounded, read-only `sites.list` inventory only after a deliberate low-load window and explicit operational approval. Record property URLs and permission levels in a private local result; publish only a redacted count/category summary to AuditRepo. Do not infer platform access from website aliases.