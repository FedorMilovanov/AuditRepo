# Reader-line exact-head audit — 2026-12-22 (CONTOUR-08, read-only auditor)

**Mandate:** owner instruction 2026-12-22 («ПРОДОЛЖАЙ в режиме АУДИТОРА и в МАТРИЦУ ПИШИ
исследования по ПРАВИЛАМ АУДИТ РЕПО»), в контексте падения недельного лимита сессии
GB MAX SOLO Reader (Writer-Lease `max-gb-solo-reader-20261219@4`).
**Mode:** READ-ONLY against Product `FedorMilovanov/gb-is-my-strength`; writes only to
AuditRepo (this file + dated note in `../verified/MASTER_BUG_MATRIX.md`).
**No Product mutation, no CI trigger, no PR/branch changes were made by this audit.**

## 1. Question answered: did the fallen session's local results survive?

**Yes — everything is on GitHub, and more than the earlier handoff reported.**

- Checkpoint branch **exists in Product**: `checkpoint/max-gb-reader-2525-2583-20261222`
  = `5695c98b55e9135238b72a8b04366b366a58f5ff` (verified via `git ls-remote`).
- **All checkpoint commits are already inside PR #2583** — `git merge-base --is-ancestor
  5695c98b5 1fc27564c` → true. PR #2583 head moved from the previously reported `78a85d0dc`
  to **`1fc27564c`** (updated 2026-12-22T12:46:46Z), which sits on top of the checkpoint tip:
  `1fc27564c → 5695c98b5 → 4afe564ee → 68af81950 → 57e52bd63 → 78a85d0dc`.
- Delta `78a85d0dc..1fc27564c` = **27 files, +382/−380**.
- Earlier report «PR #2583 всё ещё на 78a85d0d» is now **stale**; no orphaned local-only
  work was found on the reader line.

## 2. Owner-reported defects → repair commits (all in #2583 head `1fc27564c`)

Owner list (2026-12-22 session) mapped to exact commits in `78a85d0dc..1fc27564c`:

| Owner-reported defect | Repair commit(s) |
|---|---|
| Тёмный Play: свечение/рамки/пульсация | `48f515c75` (quiet dark Play), `1aa6fc71c` (remove dark Play pulse during real playback, normal-motion test) |
| Панель серии W57 расходилась на desktop-ширинах | `48f515c75` (native series rail across desktop sizes), merge `57e52bd63` |
| «Аналитика» на мобиле: нажатие по концу подписи перехватывала скорость | `68af81950` (keep Analytics taps inside the label; test taps by last letter) |
| «Аналитика» не по центру | `5695c98b5` (centre Analytics) |
| Quiz «Проверь себя» заезжает поверх блоков при уменьшении экрана | `5695c98b5` (keep quiz below the scrollport; last-card-clear test), `4afe564ee` (quiz vs standalone accordion parity) |
| «1× криво указан» (в новой версии 2525) | `5695c98b5` (lining figures for playback rates) |
| Мобильная зона скорости: узкое место | `1fc27564c` (retain full mobile speed tap target) |
| W127 устаревшие ожидания (дубль поиска в Аналитике, рамка теста vs «Писание») | `4afe564ee` (single header search; quiz compared with standalone accordions) |

**Status: repair candidates are IN the PR, not yet accepted.** Visual acceptance remains
the owner's (per #2525/#2583 standing rule: personal visual acceptance recorded, release
prohibition still active until owner lifts it).

## 3. Exact-head check states (gh, 2026-12-22, read-only)

| PR | Head | Checks (at audit time) |
|---|---|---|
| #2525 | `7fd57bba8` | **65 SUCCESS / 3 SKIPPED / 0 fail** |
| #2583 (Draft, stacked on `lane/system-reader-selection-safety-20261210`) | `1fc27564c` | 13 SUCCESS / 2 SKIPPED / **7 browser contracts still running** at last poll (progressed 9→10→13 during the audit) |
| #2561 | `6685a32e7` | **guard = FAILURE; G3/JOURNAL mobile keyboard and sources (firefox) = FAILURE** (matches #774 W13–W20: Shared Files Guard is the known cross-PR ownership blocker; Reader owns `sw.js`, Analytics owns 26 exclusive paths) |
| #2536 (Draft, Atlas) | `19b752f5a` | **Home Chromium WebKit contract = FAILURE** (matches handoff: hosted Home lifecycle refusal) |

Historical baseline from AuditRepo #774 (W01–W27, 2026-12-20, snapshot — re-verified
against current heads above, do not treat as current): #2525 39 green runs at its studied
HEAD; #2536 20 PASS/1 FAIL (TLS `mdd.yandex.net`); «зелёный статус не доказывает испытание
именно PR HEAD» (W27).

## 4. Deduplication against MASTER_BUG_MATRIX (rules: no manufactured/duplicate rows)

- Matrix on `origin/main` (`d925768`) mentions **#2536 only**, inside
  `SYS-COMPOSED-TREE-ACCEPTANCE` (W450 A03 residual: L0 intersections, F-C2, mobile first
  viewport — row stays open). **No existing rows for #2525/#2583/#2561 reader defects.**
- **CONCORDIA #771** (research-only, exact Product `e86fac1`) already requests MAX admission
  to **expand the existing** `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` row to all
  seven shared families (21/21 below the 24 px floor), explicitly «no Product or MASTER
  writes». This audit does **not** create a second touch-target row and does **not** admit
  CONCORDIA's expansion — that admission belongs to MAX per their request.
- Owner-reported reader defects listed in §2 have repair candidates in flight (#2583);
  per Terminal disposition, a symptom in repair with pending CI is not admitted as a new
  row until measured current on an exact accepted anchor. This audit therefore adds **no
  new rows and changes no arithmetic** — only a dated witness note in Current state.

## 5. Limitations (honest)

- **No independent browser re-measurement this pass**: stack was destroyed by instance
  recreation; owner's defect list and the fix mapping are verified from commits/messages
  and PR lineage, not from fresh screenshots. Visual acceptance of `1fc27564c` is pending
  (owner + the 13→running browser contracts).
- Check states are point-in-time (polls during 2026-12-22T12:45–13:05Z); #2583 was still
  running 7 contracts at last poll — re-read via `gh pr view 2583 --json statusCheckRollup`.
- #774 numbers are a 2026-12-20 historical snapshot per its own header.
- `lane/system-reader-selection-safety-20261210` (base of #2583) was not audited.

## 6. Reproduce

```bash
git ls-remote https://github.com/FedorMilovanov/gb-is-my-strength.git 'checkpoint/*'
gh pr view 2583 --repo FedorMilovanov/gb-is-my-strength --json headRefOid,statusCheckRollup,commits
gh pr view 2525 --repo FedorMilovanov/gb-is-my-strength --json headRefOid,statusCheckRollup
# lineage (blobless clone):
git fetch origin checkpoint/max-gb-reader-2525-2583-20261222
git fetch origin pull/2583/head
git merge-base --is-ancestor 5695c98b5 <pr-head>
git log --format='%h %s' 78a85d0dc..1fc27564c
```

## 7. Addendum — 2026-12-23 integration update (same audit, newer exact heads)

- PR #2583 head advanced `1fc27564c` → **`8c68656e4efcbb16e6cd952d4260f930e7a84f3d`**
  (new commits `b9f10dd8c` «keep speed target usable and Analytics centered»,
  `8c68656e4` «align rail action stability floor test»).
- **Checkpoint `5695c98b5` re-verified: still an ancestor of `8c68656e4`**
  (`git merge-base --is-ancestor 5695c98b5 8c68656e4` → true).
- Check states at addendum time: #2525 `7fd57bba8` 65 SUCCESS/3 SKIPPED;
  #2583 `8c68656e4` 20 SUCCESS/2 SKIPPED/**1 FAILURE** (`Chromium + WebKit full-site
  menu contract`); #2561 `6685a32e7` 59 SUCCESS/**2 FAILURE** (guard, G3/JOURNAL
  firefox)/3 SKIPPED; #2536 `19b752f5a` 31 SUCCESS/**1 FAILURE** (Home Chromium
  WebKit contract)/5 SKIPPED. No guard/ownership-named check present in #2583's
  current rollup.
- Product main advanced to `9356776` (PR #781); its matrix already records
  `8c68656e4` as the current #2583 head — §3 table above is the original
  2026-12-22 point-in-time reading, retained as receipt.
