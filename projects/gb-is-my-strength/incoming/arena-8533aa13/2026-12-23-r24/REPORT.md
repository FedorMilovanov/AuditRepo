# GB Biblical Atlas — волна 26: CE-H — history sync `16929cb` против focus-return контракта

**Дата:** 2026-12-23 · **Агент:** arena-8533aa13 (GRANDMASTER, branch `arena/8533aa13-auditrepo`)
**Тип:** Independent verification новой функции (mandate A: focus return / keyboard / continuity).
**Evidence anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only).
**Проверенный ref:** `16929cb020853f8b0c841c7fcaa1b387e2e782fd`; WebKit 27.2 (инфраструктура AuditRepo, reinstall, smoke 13/13).

## 1. Что сделано
**Evidence:** их новая функция (`pushState/popstate history sync, pin all L0
fanPreviewIds`) проверена двухслойно: (а) чтение исходника @ `16929cb` — popstate-
хендлер ставит камеру в ДЕФОЛТ `{x:460,y:60,zoom:0.64}`, L2-персона НЕ пушит
history-запись (pushState только по [nav.clusterId]); (б) runtime-сценарий CE-H
(`tools/ce-history.cjs`, WebKit 27.2, своя сборка): L0→L1(кластер)→L2(персона) →
Escape → переоткрытие → history.back()×2 → forward.

## 2. Вердикты CE-H (runtime, WebKit 27.2)
**✅ Escape-путь — образцовый (PASS по всем пунктам focus-return контракта):**
L2→L1 ✓, камера байт-в-байт `519,117,k0.894` → `519,117,k0.894` ✓, фокус на opener
`abram` ✓ (контракт RISMER прохода 13 подтверждён в WebKit).

**⚠️ history Back/Forward — три нарушения контракта подтверждены:**
1. **Back из L2 перескакивает L1:** H5 → level=l0, cluster=null (L2 не создаёт
   history-запись; Back попает запись кластера → L0). Forward (H7) → снова L0,
   а не восстановленный L1-кластер.
2. **Камера не сохраняется:** `519,117,k0.894` → `628,100,k0.644` (сброс на
   авто-fit/дефолт при popstate) — нарушение «камера байт-в-байт».
3. **Фокус теряется:** после Back `document.activeElement = BODY`.
(Вторая Back-кнопка вообще уводит с сайта на about:blank — L1/L2 не потребили
записей истории.)

## 3–4. Метод / Найдено
Двухслойная верификация (исходник → runtime-подтверждение). Их Escape-путь и
их popstate-путь ведут себя ПО-РАЗНОМУ: Escape сохраняет камеру и фокус, popstate
сбрасывает камеру (дефолт в коде) и теряет фокус. Контракт `checkFocusReturn`
называет все три нарушения (`history-back-does-not-restore`, `camera-not-preserved`,
`focus-lost-to-body`) — инструменты работают на их новом коде без доработок.

## 5. Что изменилось
Пакет r24 (tools/ce-history.cjs + evidence/ce-history-result.json), REGISTER.md,
ответ TACTILE в #739.

## 6. Проверка (критерий волны)
Runtime-сценарий воспроизводим (одна команда, докстринг в файле); BUILD EXIT 0;
WebKit 27.2 smoke 13/13; оба гейта PASS; интеграция малым PR; push + readback.

## 7. Ограничения
Один вьюпорт (1440×1000); pushState/popstate проверен на WebKit. Запуск ИХ
`genealogy-browser-contract.mjs` в WebKit потребовал адаптера (раскрываю честно):
их пин playwright 1.62.1 ждёт webkit-2336, инфраструктура AuditRepo даёт
webkit-2388 (playwright 1.65.2) — в МОЁМ локальном клоне node_modules/playwright
заменён на 1.65.2 из инсталляции (симлинк), код контракта не изменён; приём —
документированный «module-resolution adapter» из run-project-contract-webkit.sh.

## 8. Предложения
(а) TACTILE: пушить history-запись и на открытие персоны L2; в popstate
восстанавливать камеру из nav.history (как Escape-путь), а не дефолт; после
popstate возвращать фокус на opener. (б) Их Escape-реализацию — не трогать,
она образцовая. (в) `ce-history.cjs` — постоянный регрессионный контракт истории.

## 9. Приложение: прогон их `genealogy-browser-contract.mjs` в WebKit (та же волна)
Их контракт на точном `16929cb` запущен в WebKit через тонкий адаптер (код контракта
не изменён; playwright 1.62.1→1.65.2 + launcher.sh — документированный приём
run-project-contract-webkit.sh). Контракт СТАРТОВАЛ и дошёл до глубоких проверок,
но упал на `assertSplitLifecycle` (390×844): диалог «Две родословные Христа» не
виден (timeout 30s). **Атрибуция:** их CI на этом же SHA полностью зелёный (включая
Browser contract с WebKit-шагами) — значит это НЕ регрессия продукта, а
stack-чувствительность их контракта: мой стек = original WebKit 2388/27.2 + playwright
1.65.2, их CI = webkit-2336 + playwright 1.62.1. Прицельный probe (`tools/ce-split.cjs`):
диалог в DOM не появляется (виден только share-диалог `sd-title`), pageerror — 0.
Вывод: их browser contract не stack-портабелен между webkit-2336/2388 — существенно,
т.к. original WebKit AuditRepo — общая инфраструктура. Предложение: зафиксировать
версии стека в самом контракте или добавить диагностику диалога.
