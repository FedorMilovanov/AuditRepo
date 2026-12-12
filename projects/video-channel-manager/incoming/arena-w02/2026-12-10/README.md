## Identity

- Project: video-channel-manager
- Agent: arena-w02
- Date: 2026-12-10
- Evidence anchor: 966403bd9f87349e3adab60a1ce076b6dbc004ec
- Scope: Wave 2 archive index. 
- [Verification and corrections](../../../verification/2026-12-10-publication-delivery-wave2.md) · [Current assessment](../../../verification/2026-12-12-astro-delivery.md)

# VCM W02 raw evidence index — 10 December 2026

This directory preserves the original Arena research artifacts. The files are raw evidence snapshots, not accepted conclusions and not merge instructions. The consolidated, corrected interpretation is in [the Wave 2 verification report](../../../verification/2026-12-10-publication-delivery-wave2.md).

## Archived sources

| Arena ref | Source commit | Preserved artifacts | Treatment |
|---|---|---|---|
| `arena/7a1525ae-video-channel-manager` | `437898a0f38a785c4a0577fb9c38fe8076c13be4` | [architecture audit](../../arena-7a1525ae/2026-12-10/publication-delivery-architecture-audit.md), [latency JSON](../../arena-7a1525ae/2026-12-10/publication-delivery-latency-report.json), [measurement script](../../arena-7a1525ae/2026-12-10/audit_publication_delivery_latency.py), [tests](../../arena-7a1525ae/2026-12-10/test_audit_publication_delivery_latency.py) | Raw research and provider-inert measurement artifacts; independently recheck denominators and percentile calculations. |
| `arena/64fd411b-video-channel-manager` | `13f88402bfaf6c8212eb25cca987a34e13176aa5` | [FAST PUBLISH Wave 1 report](../../arena-64fd411b/2026-12-10/fast-publish-simplicity-performance-wave1.md) | Independent report; compare its cohorts with the other audits rather than merging medians. |
| `arena/77bc30ef-video-channel-manager` | `2619f5fcf391a05bd3b31703fd06698fd9fa8493` | [latency root-cause report](../../arena-77bc30ef/2026-12-10/publish-latency-root-cause-and-simplification.md), [receipt integrity report](../../arena-77bc30ef/2026-12-10/receipt-integrity-and-on-time-evidence.md) | Raw report snapshots. Corrections and resolved contradictions are recorded in the verification report and VCM issue #997. |
| `arena/715fc945-video-channel-manager` | `e2e6c8e2761d5bc8930bc10570a464da991d4444` | [latency report](../../arena-715fc945/2026-12-10/publish-latency-root-cause-and-simplification.md), [measurement JSON](../../arena-715fc945/2026-12-10/schedule-lag-measurement-2026-12-10.json), [simulation script](../../arena-715fc945/2026-12-10/sim.py) | **Unaccepted raw evidence.** This branch also contains Product workflow/source/test edits despite the read-only assignment. Those Product edits were not copied, cherry-picked or merged. Treat its claims as untrusted until independently verified. |

- [Cross-repository runner-load snapshot](../../max/2026-12-10/cross-repo-runner-load.md): 16 active jobs across four other repositories; six TheLegendaryPoet long-polling jobs. Plan cap remains unverified.

## Coordination

- Canonical discussion and corrections: [VCM issue #997](https://github.com/FedorMilovanov/video-channel-manager/issues/997).
- Product changes are integrated only by the single responsible writer through ordinary PR review and exact-head CI.
- No second bug matrix is created here. Current work is tracked only in `verified/MASTER_BUG_MATRIX.md`.
