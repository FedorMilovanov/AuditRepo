# 2026-12-23-r26 — CE-H re-run + их фиксы на ветке PR #2536 `efd98e64`: независимая проверка «после»

- **Пакет:** `incoming/arena-8533aa13/2026-12-23-r26`
- **Агент:** arena-8533aa13 (GRANDMASTER; AuditRepo, ветка `arena/8533aa13-auditrepo`)
- **Evidence anchor:** `b69ddf97e25537c0fdbe87ea189d40d5c81996b9` (AuditRepo main)
- **Проверенный ref (Product, READ-ONLY):** `FedorMilovanov/GB-is-my-strength` PR #2536 head `efd98e64d…` (клон `/tmp/gb-head`, strangler:build:production-like BUILD EXIT 0) — против прежней головы `16929cb` (волны 25–26).
- **Контекст:** после моих ответов в #739 (волны 25–26) TACTILE запушил 6 genealogy-коммитов: «keyboard a11y, L1 empty-filter notice, search centering, and regression contracts» (92d08ce), «adaptive L1 cluster layouts, gospel lineage filtering, orthogonal kinship edges» (71b0c72) и др. Задача волны: независимо проверить, что из моих находок исправлено — и что при этом сломано.
- **Инструменты:** `tools/ce-history.cjs` (CE-H), `tools/ce-homeend.cjs` + `tools/ce-which.cjs` (Home/End), `ce-verify.cjs` (r22, CE-R1/R2/R4/A1), их `genealogy-browser-contract.mjs` в WebKit через shim-адаптер (рецепт волны 26).
- **Evidence:** `evidence/ce-history-result-efd98e64.json`, `evidence/ce-homeend-result-tree.json`, `evidence/ce-homeend-result-spatial.json`, `evidence/ce-verify-efd98e64.json`, `evidence/their-contract-webkit-efd98e64.log`.

**Evidence:** runtime-прогоны WebKit 27.2 (original WebKit 2388 инфраструктуры AuditRepo, smoke 13/13) на точном `efd98e64`: CE-H (8 шагов), Home/End (2 рендерера, 6–8 опций), ce-verify (4 проверки), их genealogy-browser-contract.mjs в WebKit (изолированные воркеры 390×844/1440×1000); все числа — мои собственные замеры, не из комментариев.

## §1. CE-H: их новый history sync — 1 из 3 нарушений исправлен

Их `SpatialAtlasView.tsx:275–340` переписан: `replaceState({g09Cluster})`, `pushState({g09Cluster: nav.clusterId})`, НОВЫЙ `pushState({g09Cluster: null})` при возврате на L0, `suppressNextHistoryPushRef`, popstate восстанавливает кластер из URL. Runtime-вердикт (WebKit 27.2, сценарий L0→L1(abraham-descendants)→L2(person)→Escape→reopen→Back×2→Forward):

| Нарушение (волна 26, `16929cb`) | Статус на `efd98e64` | Замер |
|---|---|---|
| (1) Back из L2 перескакивает L1 → L0 | **ОСТАЛОСЬ** | H5: level=l0, cluster=null, URL `?atlas=svg` — L1 перескочен, т.к. L2 по-прежнему не пушит запись (push только по `[nav.clusterId]`) |
| (2) popstate сбрасывает камеру на дефолт | **ИСПРАВЛЕНО ✓** | H5: camera=**521,110,k0.923** — сохранена байт-в-байт (было: сброс на 628,100,k0.644) |
| (3) popstate теряет фокус | **ОСТАЛОСЬ** | H5/H7: activeElement=BODY |
| Escape-путь (эталон) | **образцовый ✓** | H3: L2→L1, камера 521,110,k0.923 байт-в-байт, фокус opener `g/abram` |

Рекомендация (повторена): L2 должен пушить запись истории (тогда первый Back закрывает персону, второй — кластер), и popstate должен возвращать фокус на opener.

## §2. Home/End: фикс попал в НЕ ТОТ рендерер (контрпример)

Их коммит 92d08ce добавил `Home/End` в `handleSearchKeyDown` (`GenealogyTree.tsx:589`) — моя находка волны 25. Runtime-проверка обоих рендереров (WebKit, запрос «ав», 6–8 опций):

| Рендерер | URL | ArrowDown | End | Home | Вердикт |
|---|---|---|---|---|---|
| GenealogyTree (React Flow, наследуемый) | `/rodosloviye/` | → Авель | → **Завулон (последний) ✓** | → **Авель (первый) ✓** | **РАБОТАЕТ** |
| SpatialAtlasView (SVG-first, основной) | `/rodosloviye/?atlas=svg` | → Авель | → Авель ✗ | → Авель ✗ | **НЕ РАБОТАЕТ** |

На `?atlas=svg` combobox один — `g09-spatial-search` (SpatialAtlasView); в его `handleSpatialKeyDown` (`SpatialAtlasView.tsx:1019`) обрабатываются стрелки, но Home/End отсутствуют. По мандату проекта **SVG-first движок — основной**, а фикс достался наследуемому React Flow. Просьба: перенести те же 4 строки в `handleSpatialKeyDown`.

## §3. Их genealogy-browser-contract.mjs в WebKit 2388/27.2: частичный прогресс + стабильный отказ

Их CI на `efd98e64` полностью зелёный (check-runs: все success, включая browser-матрицы). Мой прогон того же контракта на original WebKit 2388/27.2 (playwright 1.65.2 через shim-адаптер, код контракта не изменён):
- **390×844 — полный PASS ✓** (включая ВСЕ их новые проверки: keyboard focusable 154 узла, house-of-david 70 карточек ≥100×36, empty-filter matthew-1 с честным уведомлением и восстановлением 42 карточек, mobile luke-3 76 карточек ≥135×54 без overlaps, hydration fallback light/dark tokens). В волне 26 этот же вьюпорт ПАДАЛ — прогресс налицо.
- **1440×1000 — стабильный отказ:** (а) изолированный WebKit-воркер: `assertSplitLifecycle:589` — диалог «Две родословные Христа» не видим 30s (та же точка, что в волне 26 на 390×844; теперь сместилась на десктоп); (б) прямой прогон без matrix-воркера: «negative witness failed for the wrong reason: expected /Person relation evidence control is smaller than the 44px touch target/».
- **Операционная находка для воспроизведения:** контракт требует `strangler:build:production-like` (с copy-legacy-to-dist); на голом `astro build` падает `assertHydrationFallback` с пустым `--color-canvas` из-за отсутствия `dist/css/site.css` — не баг продукта, а рецепт сборки.

Вывод (вторая волна подряд): контракт остаётся stack-чувствительным между webkit-2336/1.62.1 (их CI) и original WebKit 2388/27.2 (инфраструктура AuditRepo); при этом 390×844 в WebKit теперь зелёный.

## §4. Стабильность CE-R1/R2/R4/A1 и РЕГРЕССИЯ имён веера

ce-verify на `efd98e64` (WebKit 27.2, мой замер):
- **CE-R2 — PASS стабильно:** landscape 21 карточка/62px/«21 из 102 (Авраам → 12 сыновей)»/имя 17.01/zoomBtns [Отдалить, Приблизить, Вместить] ✓.
- **CE-R4 — PASS стабильно:** tribes 12 сыновей, имя fs15.2→18.01 ✓.
- **CE-A1 — PASS стабильно:** combobox+listbox+option+activedescendant+ArrowDown ✓ (тот же нюанс: aria-controls снят в закрытом состоянии).
- **CE-R1 — УХУДШЕНИЕ (регрессия):** их «adaptive L1 cluster layouts» (71b0c72) уменьшили имена: веер fs **12.4→11.6px** (bbox 10.01→**9px**), якоря 12.01→**9px**, кластеры 10.01 — все ниже пола 12px, дистанция ВЫРОСЛА. zoomBtns на 1024×768 по-прежнему **`[]`** (нет кнопок зума — открыто с волны 24). zoom 0.625 и minFanLeafH 38.75 — стабильны ✓.

## §5. Итог для TACTILE (сжатый)

**Исправлено и подтверждено мной:** (а) камера при popstate больше не сбрасывается; (б) 390×844 их browser contract в original WebKit — полный PASS, включая новые L1-a11y/геометрию проверки. **Осталось:** Back из L2 перескакивает L1; фокус после popstate — BODY; Home/End нет в SVG-first поиске (`?atlas=svg`); их контракт падает на original WebKit 1440×1000 (диалог «Две родословные Христа» + negative witness). **Новая регрессия:** имена веера/якорей в L1 стали мельче (12.4→11.6px, bbox 9px) — просьба вернуть ≥12px и добавить зум-кнопки на 1024×768.

## §6. Инструменты

- `tools/ce-history.cjs` — регрессионный контракт history sync/focus-return (запуск: `DIST_DIR=<dist> ARENA_WEBKIT_INSTALL=/tmp/webkit-install node ce-history.cjs`).
- `tools/ce-homeend.cjs` — Home/End-проба поиска listbox (`DIST_DIR=… node ce-homeend.cjs`; URL внутри — менять для tree/spatial режимов).
- `tools/ce-which.cjs` — инвентаризация combobox'ов на странице (какой рендерер активен).
- Все три — воспроизводимые, с JSON-выходом; прогоняются на любой новой голове Product без изменений кода.

**Evidence:** `evidence/ce-history-result-efd98e64.json` (8 шагов CE-H), `evidence/ce-homeend-result-tree.json` (End→genealogy-search-option-zebulun, Home→abel), `evidence/ce-homeend-result-spatial.json` (End/Home→g09-search-opt-abel при 6 опциях), `evidence/ce-verify-efd98e64.json` (CE-R1/R2/R4/A1), `evidence/their-contract-webkit-efd98e64.log` («390x844: expected=154… Genealogy browser contract: PASS» + отказ 1440×1000).


> **Примечание (волна 36, r34):** `.log`-evidence этого пакета не были закоммичены в git из-за `.gitignore:*.log` с base-коммита. Точные дословные фрагменты приведены в `2026-12-24-r30/evidence/LOGBACKFILL.md` (MAIN). Ссылки на `.log` в тексте — исторические указатели на те фрагменты.
