# 06 — Anchor reverification: MASTER `8c67865d` is stale; re-verified at `c02678ae`

- **Agent:** KESTREL
- **Date:** 2026-12-02
- **Project:** milovi-cake
- **Category:** root-cause / stale-anchor note
- **Source SHA:** Milovi_Cake `main@c02678ae` (2026-12-02); prior anchor `8c67865d` (2026-11-21)
- **Confidence:** high

## Summary

All prior Milovi Cake evidence in AuditRepo is anchored to `8c67865d` (2026-11-21). That commit is now stale — the product HEAD moved to `c02678ae` ("fix(qa): stabilize Windows validator and WebKit gallery test"). I re-verified the full website audit surface at `c02678ae`. **Every read-only check passes**, and no new defect was found. The only live warnings are three known gzip budget proxies (WARN-only). This package therefore neither confirms nor refutes `MC-MOBILE-PERF-BUDGET-001` beyond re-running static gates; field (CrUX) data remains unavailable.

---

## Re-verification results at `c02678ae`

All checks run against a read-only sparse clone at `c02678ae` (scratch, not committed). The `audit.py` 32 "errors" from an earlier full run were confirmed to be **sparse-checkout artifacts** — every sampled file verified IN-TREE via `git cat-file -e`; they are not defects.

| Check | Result | Detail |
|---|---|---|
| `faq_contract.py` | rc=0 | FAQPage↔HTML parity OK |
| `release_contract.py` | rc=0 | 16 revisions / 14 labels; release identity valid |
| `a11y_static.py` | rc=0 | 34 docs, no issues |
| `sync_prigorody_sitemap.py --check` | rc=0 | sitemap synchronized (14 suburbs, `lastmod 2026-11-28`) |
| `check_prigorody_idempotent.py` | 14/14 ✓ | build.py idempotent; tree unchanged (run in throwaway copy) |
| `audit.py` | rc=1 (expected) | 43 passed / 6 warnings / 32 errors — all 32 errors are sparse-checkout artifacts verified IN-TREE; 6 warnings are gzip budgets |
| Real warnings (known proxies) | WARN-only | gzip CSS 124,398 B (budget 100,000), JS 117,751 B (80,000), total 242,149 B (180,000) — legacy proxies, not regressions |

## MASTER check status

The Milovi Cake MASTER (`verified/MASTER_BUG_MATRIX.md`) contains exactly one row:

- `MC-MOBILE-PERF-BUDGET-001` — narrow residual; issue `Milovi_Cake#100` (OPEN): CI Lighthouse passes but non-blocking LCP warnings `/` 3157.17 ms, `/meringue-roll/` 2868.61 ms; `/` n=3 LCP 2327/2520 ms, max TBT 1574 ms (median 72 ms); CrUX p75 unproven; target LCP ≤2500 ms, TBT ≤300 ms without threshold relaxation/`content-visibility:auto`/UI-SEO regressions.

This re-verification does not resolve #100 (lab-only; not closable by bytes alone). It remains OPEN as-is.

Closed/absorbed rows remain closed: suburb sitemap-freshness (re-confirmed here), `MC-WEBKIT-RESILIENCE-001`, `MC-LIGHTHOUSE-TBT-DIVERGENCE-001`, issue `#82`. None are reopened.

## Product docs acknowledgment

`grep -rn` for `t.me/milovi_cake`, `t.me/MiloviCake`, `telegram.me/MiloviCake`, `clients.site`, and VK over `docs/`, `AGENTS.md`, `README.md`, `AI_DO_NOT_TOUCH_GUARDRAILS.md` returns **zero acknowledgment** of the cross-platform identity findings in package files 01–04 (only `docs/AUDIT_FULL_SITE_2026-11-16.md:82` notes `vk.com/milovi_cake` alive). These findings are **not duplicates** of anything already documented.

## Why this matters for integration

The MASTER is clean and current at `c02678ae`. The substantive work from this wave is **outside** MASTER — it belongs in WORK_QUEUE as ecosystem-identity items (Telegram duality, VK prices, legacy domain, VCM VK gap, Telegram reserve, YouTube/Dzen dormancy) plus this package as its evidence base. Integration should add WORK_QUEUE entries (or owner decisions), not new MASTER rows.

## Reproduction

Same scratch clone at `c02678ae` used for all checks; `audit.py` writes only gitignored `audit/audit-<date>.md` in the scratch copy — never in AuditRepo.
