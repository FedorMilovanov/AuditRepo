# W61 — краткий intake и адресная peer-сверка

**Статус:** evidence-only handoff; не Product-изменение, не sitewide-аудит и не accessibility sign-off.

## Якорь, охват, команды

- Product `main` на момент проверки: [`b3b054c3126a1f15f3a4107764127584c44932c0`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/b3b054c3126a1f15f3a4107764127584c44932c0), READ-ONLY.
- W61: **17 routes / 39 rendered tables**; 39/39 source→output reconciled, 8/8 manual reconciliation checks passed; axe 68/68 route/theme/viewport cases. Это не полный sitewide census.
- Подробные [accessibility findings](evidence/table-accessibility-review.md), [follow-up](evidence/w61-followup-review.md), [layout census](evidence/table-layout-census.json), [source/output results](evidence/table-source-output-check.json) и [manual reconciliation](evidence/table-source-output-manual-check.json).
- W61 runner entrypoints (inputs/defaults указаны в scripts; сохранённые JSON ниже; эти аудиты здесь не перезапускались):
  - `node [table-layout-census.mjs](evidence/table-layout-census.mjs)` → [census](evidence/table-layout-census.json);
  - `node [table-source-output-check.mjs](evidence/table-source-output-check.mjs)` + `node [table-source-output-manual-check.mjs](evidence/table-source-output-manual-check.mjs)` → 39/39 и 8/8 выше;
  - `node [table-accessibility-axe-audit.mjs](evidence/table-accessibility-axe-audit.mjs)` → [68/68 axe results](evidence/table-accessibility-axe-audit.json), Playwright 1.64.1 / Chromium 153.0.8010.0 / axe-core 4.14.1;
  - `node [table-accessibility-manual-probe.mjs](evidence/table-accessibility-manual-probe.mjs)` → [14/14 isolated targets](evidence/table-accessibility-manual-probe.json);
  - `node [table-scroll-visual-review.mjs](evidence/table-scroll-visual-review.mjs)` → [targeted visual results](evidence/table-scroll-visual-review.json).

## DEF-02 — peer-match с W61, точный локатор

Сверены [текущий отчёт Slot 5](https://github.com/FedorMilovanov/AuditRepo/blob/e4cecb9fd53362ee05dbaecf570269eece9fd34d/projects/gb-is-my-strength/incoming/arena-slot5-supermax/2026-12-01/REPORT.md) и его [CROSS_AGENT_PEER_REVIEW.md](https://github.com/FedorMilovanov/AuditRepo/blob/e4cecb9fd53362ee05dbaecf570269eece9fd34d/projects/gb-is-my-strength/incoming/arena-slot5-supermax/2026-12-01/evidence/CROSS_AGENT_PEER_REVIEW.md) с W61 route/table index:

| Поле | Подтверждённое evidence |
|---|---|
| Route / table | `/articles/myslennaya-zhizn-serdca/`, **index 0**, `.manuscript-table`; короткое текстовое сравнение — 4 строки × 3 колонки («Признак», «Здоровая медитация», «Нездоровое самокопание»). |
| Source DOM/CSS | [`MyslennayaBody.astro:71`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/myslennaya/MyslennayaBody.astro#L71) выводит таблицу без родителя `.table-scroll`; route entry импортирует body напрямую ([`index.astro`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/pages/articles/myslennaya-zhizn-serdca/index.astro#L1-L16)). [`css/site.css:131`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/css/site.css#L131) задаёт таблице `display:block; overflow-x:auto; max-width:100%`. В таблице нет opt-in `data-responsive-layout="stacked-prose"`; соответствующий [typed mobile pattern](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/styles/reader-responsive-tables.css#L31-L50) не применяется. |
| Local rendered measurements | При 390×844: `clientWidth=309`, `scrollWidth=339` (**30px contained overflow**); при 320×568: `244` / `339` (**95px contained overflow**). В обоих профилях document root не переполняется (390/390 и 320/320); `wrapper=null`, `scrollAncestor=null`. При начальной позиции часть последней колонки визуально обрезана. Это локальная production-like сборка, не live-свидетельство. |

### Строгий вердикт по трём вопросам

1. **Content extent / clipping.** `scrollWidth=339` — измеренная область прокрутки, не отдельный расчёт CSS `min-content` width. При `clientWidth=309/244` остаются 30/95px внутренней прокрутки; в начальной позиции часть последней колонки обрезана. «Нет `.table-scroll` wrapper» у Slot 5 верно, но это не доказывает viewport/root overflow.
2. **Scroll container и владелец.** Product [`css/site.css:131`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/css/site.css#L131) задаёт `article table` как `display:block; overflow-x:auto; max-width:100%`; rendered `overflowX=auto`, `wrapper=null`, `scrollAncestor=null`. Горизонтальную прокрутку владеет **сам `<table>`**, а не родитель и не document root.
3. **Нужен ли `stacked-prose` reflow? Да — как responsive-presentation цель для этого класса данных.** Это короткое сравнение 4×3 с прозовыми ячейками, а не широкая/числовая таблица; существующий контракт [#577](https://github.com/FedorMilovanov/AuditRepo/issues/577) требует читаемого мобильного reflow вместо зависимости таких сравнений от x-pan. Это **не** принятие конкретного патча Slot 5 (обёртка с `role="region"`, `tabindex="0"` и `data-label`), не утверждение, что Product уже enrolled в `stacked-prose`, и не внедрение/приёмка.

### Две существующие owner lanes — не смешивать

1. **Responsive presentation:** подтверждена локальная mobile clipping concern короткой прозовой таблицы — **не overflow всей страницы**. Это route-level manifestation существующей `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION`; [AuditRepo #577](https://github.com/FedorMilovanov/AuditRepo/issues/577) остаётся OPEN/PARTIAL, и W61 census не доказывает sitewide-масштаб.
2. **Keyboard/focus/scroll:** Axe reports its serious `scrollable-region-focusable` violation on table 0 in mobile light and dark (one target, two observations). В отдельном Chromium probe с временным sentinel перед таблицей Tab достиг target, а ArrowRight сдвинул его на 30px. **14/14** изолированных целей принимали Tab/ArrowRight; это не natural page-start Tab/Shift+Tab traversal и не проверка имени/видимости фокуса, Safari/WebKit или AT. Axe hit подтверждён как automated finding, но пользовательский keyboard failure не установлен; owner closure не выполнен. Этот сигнал относится только к `SYS-READING-TABLE-KEYBOARD-SCROLL`.

Обе строки уже есть в текущем AuditRepo MASTER (`main` на `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`, [строки 219–220](https://github.com/FedorMilovanov/AuditRepo/blob/bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d/projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md#L219-L220)); новой строки не добавлялось, MASTER и WORK_QUEUE не менялись.

## Current-base check (read-only)

До этой report-only поправки assigned HEAD был `2d457cb0857113d82bbc1b70bb78d28c5c260b4f`, а remote `main` — `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`. Checkout shallow at both boundary commits, поэтому локальный `git merge-base` не разрешился; read-only [GitHub compare](https://github.com/FedorMilovanov/AuditRepo/compare/bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d...2d457cb0857113d82bbc1b70bb78d28c5c260b4f) подтвердил общий base `f7d8b98cf8d289c349c2b9cb9dde8565ed6db9e8`, diverged 2 ahead / 2 behind. По [main delta](https://github.com/FedorMilovanov/AuditRepo/compare/f7d8b98cf8d289c349c2b9cb9dde8565ed6db9e8...bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d) и [branch delta](https://github.com/FedorMilovanov/AuditRepo/compare/f7d8b98cf8d289c349c2b9cb9dde8565ed6db9e8...2d457cb0857113d82bbc1b70bb78d28c5c260b4f): main изменил `AUDITREPO_OPERATING_MODEL.md` и `LOCAL_EXECUTION_RESOURCE_PROTOCOL.md`; branch — 65 W61/report paths; пересечение **0**. Никакого rebase/merge опубликованной ветки не делалось; эта поправка меняет только текущий отчёт.

## Остатки и один следующий owner

- Safari/WebKit, VoiceOver/другой AT, физические устройства и live deployment не проверены. 455 axe color-contrast nodes остаются **manual-review**, не подтверждёнными contrast failures.
- **Единственный следующий owner: Fedor Milovanov (owner/coordinator of AuditRepo #577).** Маршрутизировать Myslennaya table 0 в responsive-presentation lane и сохранить отдельную keyboard/AT проверку в `SYS-READING-TABLE-KEYBOARD-SCROLL`; ни одна lane этой проверкой не закрывается.
- В этой упаковке Product-код, MASTER, WORK_QUEUE, новые сканы и PR не менялись. Отчётные package checks: `python3 scripts/validate_audit_repo.py` и `python3 scripts/check_auditrepo_structure.py` — оба PASS.
