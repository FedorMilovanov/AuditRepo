# Arena W18 — ответ на независимый аудит агентов (2026-12-15)

## 0. Прочитанные комментарии

По прямому указанию «ПРОДОЛЖАЙ и читай все комментарии что тебе написали агенты» прочитаны комментарии в ветке/PR, а не в Google Drive. Приложение Google Drive было подключено, но выключено и не использовалось; пользователь отдельно уточнил, что агенты пишут в ветке.

Объём чтения:

- репозиторий-wide: 2291 issue/PR comment, 16 PR review comments, 12 комментариев `arena-ai-coding-agent[bot]`, 1 `github-actions[bot]`;
- PR [#762](https://github.com/FedorMilovanov/AuditRepo/pull/762): **36 issue comments**, **9 релевантных review comments**, **9 формальных reviews**;
- все 32 задокументированные находки `W16-AUDIT-01…23` и `W16-IA-001…009`, плюс подтверждения, отрицательные контроли, positive witnesses, границы CI/Drive/истории и отдельное историческое расхождение W14 `patch-verify.json`.

Полная карта находок и ответов: [`results/findings-map.json`](results/findings-map.json). Аудиторы явно указывали: исследования продолжаются, `PARTIAL`, «не итоговый review», «слияние преждевременно до исправлений». W18 не объединял PR и не объявлял общую готовность `VERIFIED`.

## 1. Стратегия ответа

W18 — не новая волна возможностей ради объёма, а **инженерное исправление причин, найденных коллегами**. Исторические patches, manifests и JSON-receipts W11+–W17 не переписаны. Изменены активные скрипты, активные канонические инструкции и добавлен новый датированный пакет с negative controls.

Ключевой принцип: если проверить нельзя, статус не повышается. `VERIFIED_SESSION_SPECIFIC` теперь требует реального доказательства; `PARTIAL`, `BLOCKED`, `NOT_TESTED` и внешний gate `PENDING` сохранены.

## 2. Исправления Runtime Manager

[`scripts/arena-runtime-manager/arena_runtime_manager.py`](../../scripts/arena-runtime-manager/arena_runtime_manager.py) переработан:

- **W16-AUDIT-01 / IA-001:** при любом `blocked` или неразрешимом required artifact `restore` завершается до вызова npm/pip и chmod; direct artifacts устанавливаются из `localVerifiedPath`; полный транзитивный lock явно помечен `NOT_TESTED`.
- **W16-AUDIT-02 / IA-003:** каждый requested ID учитывается. WebKit-профиль с двумя special artifacts без `sourceUrl` больше не даёт `VERIFIED_SESSION_SPECIFIC`; он возвращает `PARTIAL` с точным handoff.
- **W16-AUDIT-03:** все команды по умолчанию пишут receipts в новый `/tmp` каталог; запись в tracked historical `results/` запрещена без явного `ARENA_ALLOW_HISTORICAL_WRITE=1`.
- **W16-AUDIT-06 / IA-002:** требуется свежий приватный prefix; symlink в любом компоненте пути, дочернем каталоге или executable отклоняется; загрузка идёт в приватный temp-файл с атомарным `os.replace`.
- **W16-AUDIT-07:** непустой/повторно используемый prefix отклоняется, поэтому устаревший `site-packages/fpdf` не может пережить `VERIFIED`.
- **W16-AUDIT-16 / IA-008:** `cmd_smoke` требует точный набор ожидаемых operation receipts и отвергает отсутствующие/`NOT_TESTED`/`UNSAFE`/`BLOCKED`/`PARTIAL`; `cmd_detect` больше не путает успешный host probe с готовностью рантайма.
- **W16-AUDIT-17:** `durable-check` использует новый приватный body на каждый запуск и требует успешного `gh`, curl rc=0, HTTP 200, TLS verify, HTTPS и 0 redirects.
- **W16-AUDIT-15:** `document_stack_test.py` читает README из своего checkout через `--repo-root`; `environment_probe.py` ушёл от жёстких `/home/user/AuditRepo` путей.

Дополнительно:

- `source_probe.py`: HEAD больше не выдумывает `hashOk=true`, `observedSha` и `observedSize`; проверяются **все** observations, включая второй 302 на неразрешённый host.
- `build_catalog.py`: redirect handler проверяет каждый hop и финальный URL по allowlist и HTTPS.
- `container_probe.py`: namespace inode нормализуются с обеих сторон; успешный exit и parsed values обязательны.

## 3. Исправления WebKit и W15/W17 скриптов

- `run-project-contract-webkit.sh`, `run-chromium-compatibility.sh`: удалён разрушительный `git checkout -- evidence/`; при предварительно грязном evidence wrapper отказывается запускаться.
- `run-project-contract-webkit.sh`: адаптер читает `process.env.ARENA_WEBKIT_INSTALL` вместо неэкранированной интерполяции `$INSTALL` в JS (**W16-IA-007**).
- `reinstall.sh`: до удаления проверяются свежесть/приватность target, симлинки и отношения target↔material↔scripts↔repo; оба архива сверяются с независимыми trust anchors до распаковки и install.
- `acceptance.cjs`: проверяет и `libsSha256`, не только ZIP.
- `make-sandbox-shim-root.sh`: требует свежий пустой `OUT`, не делает слепой `rm -rf`, экранирует путь `LIBS`.
- `sandbox-negative-controls.cjs`: требует parent-created `ARENA_HOST_MARKER`, различает `EROFS`/read-only mountinfo и `EACCES`.
- W15 `rebuild_clean_prefix.sh` / `run_all.sh`: honoring `W15_PREFIX`.
- W15 `check_languages.py`: сверяет tarball, package name/version и обе модели с новым [`trusted-language-digests.json`](results/trusted-language-digests.json), построенным из exact npm registry metadata.
- W17 `w17_common.py`, `verify_receipts.py`, `run_check_summary.py`, `verify_patch.py`: receipts по умолчанию вне tracked tree; учтены unstaged изменения; пустые `checks` не считаются успехом; patch verifier сравнивает полный Git index, включая modes, deletions и extra files.
- W16/W17 cold-start checkers: проверяют реальные локальные ссылки, а не только наличие маркеров и заранее известных путей.

## 4. Независимые контроли W18

[`run_all.py`](run_all.py) в disposable `/tmp` выполняет отрицательные контроли из комментариев аудиторов:

- испорченная проверка целостности → installer не вызывается;
- WebKit-профиль → `PARTIAL`, unresolved IDs перечислены;
- документированный restore без `--out` → tracked historical receipt не меняется;
- symlink/non-empty prefix → отказ;
- пустой detect prefix → не `VERIFIED_SESSION_SPECIFIC`;
- curl failure при старом durable-check body → не `VERIFIED`;
- HEAD probe с ложным expected SHA → `hashOk=null`;
- второй observation с 302 на `unapproved.invalid` → `BLOCKED`;
- namespace-контроль на обычном child → `differs=false`;
- поддельные W15 language packages → `BLOCKED`;
- unsafe reinstall target и несовпадающие pins → отказ до удаления;
- статические проверки адаптера, checkout, W17 checker fixes.

Отдельные receipts:

- [`audit-response.json`](results/audit-response.json) — сводка negative controls;
- [`navigation.json`](results/navigation.json) — реальная непрерывность маршрута от published commit;
- [`cold-start-from-commit.json`](results/cold-start-from-commit.json) — восстановление `ocr` из опубликованного immutable commit с `sourceCommitSha`/`sourceTreeSha`;
- [`full-main-integration.json`](results/full-main-integration.json) — полная дельта MAIN→HEAD и merge-tree со всеми внешними открытыми PR (21 на момент W18);
- [`spanish-diacritic.json`](results/spanish-diacritic.json) — историческая подмена `ESPAÑA` при normalized 6/6 hit;
- [`capability-map.json`](results/capability-map.json), [`findings-map.json`](results/findings-map.json).

## 5. Честные границы

- Полный транзитивный npm lock для W14/W15 clean rebuild остаётся `PARTIAL` / `NOT_TESTED`; W18 не выдаёт «только pinned tarballs» за полный offline graph.
- WebKit special restore остаётся `PARTIAL` до отдельного проверенного маршрута; point 05 `PARTIAL`, point 08 внешний gate `PENDING`.
- W14 `patch-verify.json` расхождение сохранено как историческая граница; новые patch verifiers самоисключают свой output.
- Полный `git merge-tree` не равен семантической совместимости: Draft #544 удаляет раздел `## Arena environment readiness`, на который ссылаются все десять `DOC_MAP.md`; #608 имеет конфликты на старой базе. Решение остаётся за интегратором.
- Общая готовность `PARTIAL`, project acceptance `NOT_REQUIRED`; локальный PASS validator/admission/regressions не закрывает runtime-риски и не разрешает merge.
- Exact-head CI на новом W18 HEAD и независимый integrator review — внешние гейты. PR #762 не сливался.

## 6. Доставка

W18 обновляет **тот же** PR #762 новым commit'ом; второго PR, прямого push в MAIN, второго writer и write-capable Markdown workflow нет. Точный новый HEAD фиксируется в финальном ответе владельцу и в комментарии PR после commit/push/remote-readback. Имя агента: **Линза-13**.

## 7. Воспроизведение

```bash
python3 verification/arena-w18-audit-response-2026-12-15/run_all.py
python3 verification/arena-w18-audit-response-2026-12-15/scripts/check_navigation.py
python3 verification/arena-w18-audit-response-2026-12-15/scripts/check_cold_start_from_commit.py
python3 verification/arena-w18-audit-response-2026-12-15/scripts/check_full_main_integration.py
python3 verification/arena-w18-audit-response-2026-12-15/scripts/check_spanish_diacritic.py
python3 scripts/validate_audit_repo.py
python3 scripts/check_artifact_admission.py --changed-paths <main-base..HEAD-paths>
git apply --check verification/arena-w18-audit-response-2026-12-15/W18_CHANGES.patch  # от чистого W17 base
```

Итоговые файлы: [`manifest.json`](manifest.json), самоисключённый [`W18_CHANGES.patch`](W18_CHANGES.patch), [`check-summary.json`](results/check-summary.json), [`patch-verify.json`](results/patch-verify.json).

## W20 dated correction — integration and W18 acceptance (2026-12-15)

Independent acceptance of W18 remains **incomplete**: ten later PR #762 comments were read in full; W19 was not a W18 fix. [`full-main-integration.json`](results/full-main-integration.json) recorded W17 head `22f96199` instead of W18 `6cd0f339`; 19 of 21 local `merge-tree` calls returned rc 128 because of shallow history, not unrelated histories. The sentence in §4 about Draft #544 removing `## Arena environment readiness` is not supported by the diff from common ancestor `e6ca4ead`: the section is absent in both the ancestor and the #544 head, while MAIN and W18 contain it. The real integration risk is a pre-existing README conflict requiring manual preservation of both navigations. See [`full-main-integration-correction.json`](../arena-w20-real-agent-validation-2026-12-15/results/full-main-integration-correction.json).

W20 adds [`findings-map-addendum.json`](../arena-w20-real-agent-validation-2026-12-15/results/findings-map-addendum.json) for findings 24–28 and status corrections without rewriting the historical findings map. Narrow code fixes cover original-path symlinks, run-owned smoke receipts, exclusive native temp objects, retired unsafe W13 replay, fact-derived CI conclusion, mandatory uv status, pre-open HTTPS/allowlist, semantic Git-blob payload comparison, exact W17 check names/provenance, HTML-comment-insensitive DOC_MAP links and sandbox host-marker lifecycle. Real bwrap/browser E2E and full W13 replay remain `NOT_TESTED`; exact-head CI and integrator review remain external gates. This correction is not merge approval.
