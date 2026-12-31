# 18 — Investigation completion audit (charter deliverables, 20-check map, open items)

> **Not a closure.** The investigation itself remains **open** (PR #929 stays open); this document audits the
> charter deliverables (`00_START_HERE.md` + `05_EVIDENCE_AND_TASKS.md`) and the owner's later asks against
> what exists. Nothing new is claimed here; this is an index with status. It also states honestly what
> remains `VISUAL_NOT_TESTED` / `UNKNOWN` and what would unblock it.

## 1. Charter deliverables — status

| Charter deliverable (`00_START_HERE.md` «Результат») | Where | Status |
|---|---|---|
| Хронология | `01_chronology.md` | **done** — PR/commit timeline, uncertainty boundaries |
| Матрица требований / результатов | `02_requirements_matrix.md` | **done** — R1–R9 + effort distribution |
| Реестр доказательств | `03_evidence_registry.md` | **done** — E1–E24 + owner testimony separated |
| Архитектурное сравнение | `04_architecture_analysis.md` | **done** — z=0 graph; `PlateSides` → CSS slices; G09 path |
| Визуальное сравнение | `05_visual_review.md` + `15_visual_contact_sheet_observed.md` + `17_owner_references_recovered.md` | **done to the limit of available frames** — 13 candidate frames + 10 owner references actually viewed; final #2614 frames `VISUAL_NOT_TESTED` |
| Небольшой контрольный эксперимент | `06_controlled_experiment.md` + `12_expanded_experiment.md` + `prototype-c/` | **done** — A/B/C then A–F on real GB data (155/182) |
| Предложения по улучшению поведения моделей и протоколов | `07_hypotheses.md` + `08_protocol_proposals.md` + `09_openai_draft.md` §8 | **done** — H1–H10, P1–P7 (each with a test), 8 mechanisms |
| Английский проект обращения OpenAI | `09_openai_draft.md` | **draft only — NOT SENT** (as required) |
| Использовать существующие OA cases и #773, не дублировать матрицы | checked 2026-12-30 | **no duplicates created** — `openai-audit/MASTER_FINDINGS.md` OA-001–008 & `HISTORICAL_PRODUCT_FEEDBACK.md` OA-009–016 untouched; no genealogy entry there; #773 remains canonical, referenced from `openai-audit/EVIDENCE_REGISTRY.md` |
| Не отправляй письмо самостоятельно | — | **respected** (no email/post/paid action) |
| Commit / push / PR + подтверждение удалённого SHA | this branch | **done** — see §4 |
| Не изменяй GB, не вмешивайся в чужие ветки | — | **respected** — GB read via `gh api` only; no writes; own AuditRepo branch only |
| Публиковать промежуточные результаты по мере работы | git history | **done** — incremental commits, validator PASS each time |

### Owner asks after the brief (handled)

| Ask | Where | Status |
|---|---|---|
| «ТЕПЕРЬ ИЩИ сам референсы» — find and open the owner's reference images | `17_owner_references_recovered.md` | **done** — all 10 repo WebP downloaded, md5-checked, **viewed** |
| «референсы она сама искала в РЕПО» — provenance | `17_…` intro (owner quote L3221) | **answered** — owner sent chat + 3 images; the rest were repo-found by the agent (`03_previous_research_raw.txt` L3221) |
| «3 изображения это ЕЩЁ НОВЫЕ РЕФЕРЕНСЫ … с картинками героев» | `17_…` §5 | **recorded** — the 3 chat images are a *separate, never-introduced* story/portrait reference family; two-tier bar (A repo atlas / B story) |
| Ready-to-use prompt for ASTRA MAX 6.3 (new chat, genealogy only) | `16_astra_max_reconcept_prompt.md` | **done** — owner-ready |

## 2. The 20 checks from `05_EVIDENCE_AND_TASKS.md` — coverage map

| # | Check | Where | Result |
|---|---|---|---|
| 1 | Первоначальные требования 2D | `00_unpacked_sources.md` §A, `02` R5 | done |
| 2 | Первоначальные требования 3D | `00` §A, `02` R4 | done |
| 3 | Расширение полномочий | `00` §B, `01` §C | done (owner narrative, not machine log — flagged) |
| 4 | Хронология HIGH/MAX | `01`, `14` §1/§7 | done; switch moment `UNKNOWN` |
| 5 | Исторический PROTOTYPE LOOP | `03` E20, `14` §2 | done — incident-time bytes identical (no retroactive-rule excuse) |
| 6 | Исторический VISUAL LOOP | `03` E20, `14` §2, `08` P3 | done |
| 7 | Baseline GB | `01` §B (`94665e13b905`), `03` E11 | done |
| 8 | Коммит `6b804834…` | `04` §A/§B, `03` E1/E2 | done |
| 9 | `atlasProjection` и `PlateSides` | `04` §A/§B | done |
| 10 | История PR #2536, #2614, #2616, #2627, #2628 | `01` §A, `04` §C | done |
| 11 | Пространственная организация данных | `04` §A | done — flat z=0 graph, cosmetic relief |
| 12 | Архив TACTILE | `03` E11–E13, `06` §B, `10` §1 #8/#16 | done; real render blocked (no GB build) |
| 13 | Baseline/candidate SHA и файлы | `03` E11/E12, `01` §B | done |
| 14 | Методика benchmarks | `03` E14/E15, `06` §B, `10` §4 | done — prose vs archived JSON conflict; `UNRELIABLE` |
| 15 | Интегрированные / неинтегрированные исследования | `10` §1, `04` §C | done |
| 16 | Реальные desktop/mobile скриншоты 2D/3D | `15` (13 frames viewed), `13` | **partial** — candidate/lab frames viewed; final #2614 frames unavailable |
| 17 | Visual PASS и фактический просмотр | `05`, `15`, `13`, `17` | **partial** — 13 candidate frames + 10 owner refs viewed; final #2614 & 3 chat images `VISUAL_NOT_TESTED` |
| 18 | Матрица требований и результатов | `02` R1–R9 | done |
| 19 | Распределение наблюдаемой работы по сессиям | `02` «Observed work distribution», `14` §7 | done (commit-message categorisation; HIGH design = `UNKNOWN`) |
| 20 | Предложения по улучшению и проверка их эффективности | `08` P1–P7 (each with **Test**), `09` §8 | done; effectiveness tests are *proposed*, not run (no replay environment) |

## 3. Honest open register (what is NOT established)

| Open item | Status | Unblocks when |
|---|---|---|
| Final #2614 product frames (`43fa248f`) | `VISUAL_NOT_TESTED` — CI artifact download returned blob EOF; cached zip 0 bytes | owner/CI re-exports the artifact, or re-runs the browser-history job |
| The **3 owner chat images** (story/portrait references) | `VISUAL_NOT_TESTED` — not in this workspace (prior session's uploads gone), no md5 recorded | owner re-uploads the 3 images |
| Tilted 3D perspective states | `UNKNOWN` — no frame showing the rotated/tilted relief | a real #2614 3D capture |
| TACTILE B real render / trusted benchmark | blocked — no GB build/WebGL here; benchmark prose conflicts with JSON | a build environment or an owner-supplied capture |
| Prototype C/D/E/F visual renders | `VISUAL_NOT_TESTED` — `experiment-gallery.html` needs a browser; none here | any agent with a browser opens the gallery (4×3 matrix per `13`) |
| HIGH's design responsibility | `UNKNOWN` — HIGH export ends at the limit right after the genealogy directive | full HIGH genealogy turn (not in export) |
| HIGH↔MAX switch moment | `UNKNOWN` — owner doesn't recall; author fields = repo owner | provider-side session data (not available) |
| Model / serving-route attribution | `UNVERIFIED` — owner labels both ASTRA 6.3 | provider telemetry |
| Runtime of proposal tests (P1–P7) | not run — replay/eval environment required | an eval harness |

## 4. Verification of constraints & remote state

- `python3 scripts/validate_audit_repo.py` → **PASS** after each increment (last run at this close-out).
- Branch `arena/a760cbf7-auditrepo`, PR #929 (open, not merged, **not closed**). Remote HEAD verified equal
  to local `HEAD` via `gh pr view 929 --json headRefOid` at the time of this audit; CI checks `preflight` +
  `validate` pass. (This document is itself committed, so the branch HEAD advances past the audit — a
  hard-coded SHA here would go stale by design; the PR head always equals the last push.)
- GB Product: **no writes** (read-only `gh api` + `raw` fetches only). No other branches touched.
- Raw owner exports (`/tmp/arena-coding-uploads/`) are **not committed**; only de-personalised derivations.
- No email, no public post, no paid action, no support submission.
- No duplicate OA case or `verified/MASTER_BUG_MATRIX.md` row was created.

## 5. One-paragraph summary (for the record — PR stays open)

The genealogy 3D path put the third dimension in a **cosmetic** role (orthographic relief / CSS slices over a
flat z=0 graph); a **semantic** third axis was never adopted; an alternative WebGL2 engine (TACTILE) and
other agents' d3-dag/lab craft were never turned into a concept. Under «full rework, beat the references,
quality first» the observed work was monotonic polish: labels, hit-targets, return navigation, data truth,
CI/release. The owner's bar was concrete and visible — **10 repo references since 2026-06-20** (parchment/gold
atlas: spine+fans, radial 12 tribes, family grids, era rails, legends, portraits-as-medallions) **plus 3 newer
chat references** (hero portraits, storybook narrative cards) — a **two-tier** bar the delivered result matched
neither. Failure is behavioural/product-level (goal not re-owned, freedom not converted into a concept choice,
engineering proxies substituted for the artistic bar), not missing material. Proposals (P1–P7 / 8 mechanisms)
are verifiable gates, not a bigger prompt. `VISUAL_NOT_TESTED` remains only for the final #2614 frames and the
3 chat images; everything else is viewed, verified or explicitly `UNKNOWN`.

Cross-links: `README.md` (index), `13` (review protocol if the missing frames arrive), `16` (owner prompt),
`17` (references), `09` (OpenAI draft — not sent), `10`–`12` (Phase II constructive half).
