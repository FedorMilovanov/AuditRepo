# Re-verification of Editorial Wave E8 on Exact Current Product Main

**Date:** 2026-12-24 *(revalidated 2026-12-28 against current `main`)*  
**Product repo:** `FedorMilovanov/gb-is-my-strength` (strictly READ ONLY)  
**Historical E8 audit anchor:** `5427d47bc345c7d4cdccd7a6f28f16ceceed89ef`  
**Current Product `main` HEAD:** `2c0a9bb7c91ed7cb1173c8488177877aeb79373b`  
**Content/data/public diff (`5427d47b..2c0a9bb7c`):** `28` changed files under `src/` and `data/` (mostly Reader/Home updates + `podrostok-za-kadrom-roditelyam-posle-razoblacheniya.mdx`); `0` of the `41` tracked E8 editorial checks were resolved.

## Executive Summary

1. **Current-HEAD validity across the E8 corpus (`115/115` static routes, `71` MDX files):** between `5427d47b` and `2c0a9bb7c`, Reader/Home/Consent updates modified 28 files in `src/` and `data/` (including `Updates.astro` and a 1-line `<span class="reader-atomic-citation">` wrap around `Еф. 6:4` in `podrostok-za-kadrom-roditelyam-posle-razoblacheniya.mdx:231`, leaving `(Кол. 3:21)` plain text on the same line). None of the 41 tracked E8 findings were fixed.
2. **Reproducible programmatic re-check (`41 / 41` confirmed):** `evidence/verify_e8_on_head.py` re-verified all 41 representative E8 findings across Research #1–#19 directly against `2c0a9bb7c91ed7cb1173c8488177877aeb79373b` (`41/41` `Confirmed`, `0` fixed on `main`, file SHA-256 and exact line numbers recorded in `evidence/e8-current-head-candidates.jsonl`).
3. **Critical PR-lane status change (`PR #2292` MERGED):** `FedorMilovanov/gb-is-my-strength#2292` is **MERGED** (`7e22c2248`). Its former open-PR lock on `BaptistyRossii*` is lifted on `main@2c0a9bb7c`, yet `E8-BCH-01` (`Николая Воронина`), `E8-BCH-02` (`А. М. Деляков` + `в всю историю`), and `E8-BCH-03` (backlog leaks) remain live on current `main`.
4. **Active open-PR collisions (`4 / 41` checks overlap active open PRs):**
   - `PR #2580` (`18806face`) touches `AntisovetovBody.astro` (`E8-ANT-01`) and all 8 Pastor MDX files (`E8-PAS-01`);
   - `PR #2509` (`fa15ae40f`) touches `BiografiiRecentSection.astro`, `BiografiiAwakeningSection.astro`, `BiografiiMain.astro` (`E8-HUB-03`);
   - `PR #2507` (`dfd8a4c2c`) touches `PastorSeriesCardsSection.astro` (`E8-PAS-03`);
   - `PR #2591` (`81613227a`) touches `js/nagornaya-mobile-toc.js` and layouts (does **not** touch `NagornayaChast*MainShell.astro` for `E8-NAG-01..03`);
   - `PR #2615` (`lane/home-editorial-brief-20261228`) touches `HomePageChrome.astro`, `Directions.astro`, and `Updates.astro` (does **not** touch `Publications.astro` for `E8-HUB-01..02`).

## Artifacts & Reproduction

- Script: [`evidence/verify_e8_on_head.py`](evidence/verify_e8_on_head.py)
- Summary receipt: [`evidence/e8-current-head-summary.json`](evidence/e8-current-head-summary.json)
- Candidate records (41 JSONL rows, schema aligned with `AGENT_PROTOCOL.md` in AuditRepo PR #787): [`evidence/e8-current-head-candidates.jsonl`](evidence/e8-current-head-candidates.jsonl)
- Corpus log & full 19-study crosswalk: [`../2026-12-10-editorial-corpus-inventory-and-research-log.md`](../2026-12-10-editorial-corpus-inventory-and-research-log.md)
- Decision index: [`../2026-11-11-editorial-evidence-decision-index.md`](../2026-11-11-editorial-evidence-decision-index.md)

## Candidate Disposition Summary (No Second MASTER)

| Category | Count in 41-check sample | Disposition rule |
|---|---:|---|
| Duplicate / existing `MASTER_BUG_MATRIX.md` owner (`GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`, `GBS-HERMENEUTIKA-TRANSLATION-AND-COPY-QUALITY`, `SYS-SERIES-DISCOVERY-CURRENT-AUTHORITY`, `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE`) | 9 | Crosswalked to existing `MASTER` owners; do not create duplicate engineering rows. |
| Active open Product PR overlap (`#2580`, `#2509`, `#2507`) | 4 | **Hold / handoff** to active PR lane to avoid merge collision (`E8-ANT-01`, `E8-PAS-01`, `E8-PAS-03`, `E8-HUB-03`). |
| Unblocked editorial / primary-source / UI defects on `main@2c0a9bb7c` (incl. former `#2292` Baptist chapters `E8-BCH-01..03`, `E8-KIS-*`, `E8-GILL*`, `E8-RIM7-02`, `E8-DIO-01`, `E8-NAG-01..02`, `E8-HRT-02`, `E8-PAS-02`, `E8-APO-01/03`, `E8-TEEN-01`, `E8-JRN-01`, `E8-KON-02`) | 24 | **Admit (editorial / primary-source / UI)** into owner-approved content cleanup / `WORK_QUEUE.md` without conflating with runtime/accessibility `MASTER`. |
| Optional / owner decision (`E8-GILL-02` quiz shuffle, `E8-JRN-02` orthography, `E8-KDV-01` placement, `E8-HUB-02` `/` card duplication) | 4 | **Optional / Owner decision** (`WORK_QUEUE.md`), non-blocking. |

## Limitations

- This re-verification establishes **source-file currency** (`src/`, `data/`, `karty/`, `_build-tools/`) at `2c0a9bb7c91ed7cb1173c8488177877aeb79373b` for 41 representative checks from the 115-route E8 log; it does not run an Astro production-like build or live browser render pass (covered separately by `MASTER_BUG_MATRIX.md` runtime lanes).
- `MASTER_BUG_MATRIX.md` was intentionally **not** modified by this read-only editorial re-verification.
