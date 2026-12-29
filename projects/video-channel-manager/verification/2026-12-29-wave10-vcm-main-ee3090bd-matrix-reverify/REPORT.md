# Wave 10 Matrix Drift Audit — `video-channel-manager` (`main@ee3090bd`)

- **Date**: 2026-12-29
- **Product anchor**: `FedorMilovanov/video-channel-manager` `main@ee3090bd375053e0ba29385415f2b85d82f8745f` (`PR #1492`)
- **Previous matrix anchor**: `8d39e3c744e4478ed5a2fa6be557149cc03f19ca` (`PR #1488`)
- **Automated witness**: `audit_wave10_vcm_facts.py` → `evidence/wave10-vcm-facts.json`
- **Hosted runs on exact `ee3090bd`**:
  - `Quiz schedule / 5 12 * * *` (`52600842230`), `Quiz schedule / 11 10 * * *` (`52579927831`) — `success`
  - `Quote schedule / 0 12 * * *` (`52596608595`), `Quote schedule / 0 10 * * *` (`52578308278`) — `success`
  - `Charnock schedule / 11 10 * * 2,5` (`52579598397`), `Charnock schedule / 37 9 * * 2,5` (`52575275734`) — `success`
  - `Milovi Telegram feed quality` (`52572314458`) — `success`
  - `HymnsForGod scheduled hymn-study poster`: `52573839567` (`success`, `manual-control`), followed by `52579788451` (`failure` in `scheduled-publish` step `Prepare strict-next scheduled dispatch with fresh target proof` because `state/lordchrist-telegram` `content/telegram/hymnsforgod/cycle-2027-01-redated-v3/ledger.json` holds `hymnsforgod-adeste-fideles` in `state: "unknown"`, `provider_effect: "may_exist"` from pre-`#1492` run `52565198720` with `last_error: "Telegram returned rich text that differs from the exact provider payload"`).

## Verified changes against `MASTER_BUG_MATRIX.md`

1. **`VCM-INTENT` (`8d39e3c7` → `ee3090bd`)**:
   - `PR #1489` (`8efe2334`, Wave 9) is now **merged on `main`**, adding Shorts-4 materialization hardening, atomic outcome writes in `telegram_lordchrist_quiz_outcome_artifact.py` and `telegram_milovi_outcome_artifact.py`, and explicit subprocess timeouts across `lordchrist_shorts.py`, `milovi_telegram_*`, and `vk_video_prepare.py`. V6 lost-confirmation recovery verification remains open.
2. **`VCM-PRESENTATION` & `VCM-SCHEDULE-DELIVERY` (`8d39e3c7` → `ee3090bd`)**:
   - `#1490` (`7ad0bddd`), `#1491` (`358a4a39`), and `#1492` (`ee3090bd`, adding `_paragraphize_rich_html`, `<p>`/`<br>` handling in `telegram_html_entities.py`, and `unicodedata` normalization in `telegram_multichannel_transport.py`) are merged on `main`.
   - Scheduled `Quiz`, `Quote`, and `Charnock` runs on `ee3090bd` succeeded, while `HymnsForGod scheduled hymn-study poster` had one failure (`52579788451` at `Prepare strict-next scheduled dispatch with fresh target proof`), keeping `VCM-SCHEDULE-DELIVERY` and `VCM-PRESENTATION` active (`8 = 4 direct + 3 improvements + 0 residual + 1 system`).
