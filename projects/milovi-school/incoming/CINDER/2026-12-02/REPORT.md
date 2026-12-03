# CINDER — независимый аудит Milovi School / Patisserie Russe

- Agent: **CINDER** (независимый аудитор; не MAX, без подчинённых ролей и субагентов)
- Date: **2026-12-02**
- Проект: **Milovi School** — `FedorMilovanov/Milovi_School`
- AuditRepo branch: `arena/3eef4934-auditrepo`, base `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Точный Product SHA: **`9a0b52e6bcfda5635694b83cf2ec88150b7901e6`**
- Live `https://french.milovicake.ru/release.json` = **`9a0b52e6…`** — прод совпадает с проверенным коммитом, дрейфа нет.
- Product-репозиторий **не изменялся**: ни ветки, ни коммита, ни issue/PR не создано.

## 1. Что проверено

`npm ci` → 380 пакетов. Затем полный штатный конвейер `npm run validate`:

| Шаг | Итог |
|---|---|
| `tsc --noEmit`, `eslint .` | 0 |
| `audit:content` | 0 — 155 статей, 15 Canon-маршрутов ≥1000 слов, 0 слабых ссылок, 0 mixed-script |
| `audit:security` | **1 — 10 advisories (1 critical, 9 high)** |
| `build` | 0 — 169 страниц, 4.6 с |
| `audit:build` | 0 — 172 HTML, 18 728 130 байт, строгий UTF-8, 725 srcset |
| `audit:site` | 0 — SEO 31 030 проверок / 168 страниц; no-JS 16 317 проверок; canon, canon-gateway, research, render, history, indexnow |
| `audit:privacy` | 0 — 172 документа |

`npm run validate` падает ровно на `audit:security`, поэтому остальные шаги запускались отдельно — покрытие полное, а не усечённое. С исправленным lock (в одноразовом worktree) весь `validate` проходит с кодом 0.

## 2. Находки

**MS-SUPPLY-DEPSEC-001 — красный `audit:security` на точном head (только dev-цепочка).**
`npm audit --audit-level=moderate` → 10 advisories: `cross-spawn@7.0.6` critical (GHSA-ghv9-86vm-4v8m / CVE-2026-137199, патч 7.1.0), `minimatch@11.0.1` high (GHSA-cf2h-pxjq-68xw / CVE-2026-140008, патч 11.0.7) и moderate (GHSA-c859-jr93-m5j4, патч 11.0.8). `npm ls cross-spawn minimatch --omit=dev` пуст: уязвимости достижимы только через `eslint`/`typescript-eslint`, к читателям сайта отношения не имеют. CI был зелёным 2026-11-28, а advisories опубликованы **2026-12-01** — база обновилась после прогона, гейт не «обходится». Открытый Dependabot PR #83 проблему **не решает**: на его ветке `npm ci` + `audit:security` по-прежнему exit 1 (в `overrides` остаётся `minimatch: 11.0.1`, для `cross-spawn` override отсутствует). Минимальная достаточная правка проверена вне Product: `overrides.minimatch = "^11.0.9"`, `overrides.cross-spawn = "^7.1.2"` → в lock 11.0.10 / 7.1.2, `npm audit` = 0 уязвимостей, `npm run validate` = 0.

**MS-A11Y-LANDMARK-001 — два безымянных `contentinfo` на 161 из 168 маршрутов.**
На странице одновременно рендерятся `src/components/Footer.tsx:16` (`<footer id="about">`) и `src/components/PolicyFooter.astro` из `BaseLayout.astro:222`. Оба top-level, без доступных имён → `landmark-no-duplicate-contentinfo` и `landmark-unique`. Плюс на всех **158** статьях три `<aside>` лежат внутри `<main>` (`ArticleView.tsx:128, 618, 866`) → `landmark-complementary-is-top-level`. Все три правила в axe имеют тег `best-practice`, а не WCAG A/AA — это дефект семантики для скринридеров, а не формальное нарушение соответствия. Прогон axe покрывал 9 маршрутов в двух вьюпортах; `landmark-no-duplicate-contentinfo` сработал на 5 из них (`/about/`, `/materials/`, три статьи) и корректно не сработал на `/`, `/canon/`, `/history/`, `/privacy/` — это совпадает с DOM-переписью. `/methodology/` имеет ту же DOM-структуру по переписи и проверен отдельно в `school-disposition-verification.json`, но в эти 9 маршрутов не входил. Тот же компонент даёт и третий симптом: на тех же 161 маршрутах оба футера повторяют **оба** nav-ярлыка, то есть дублируется не только безымянный футер, но и названный «Редакционные и правовые документы»; причина и правка одни.

**MS-A11Y-TARGET-001 — кнопки «+ сохранить» и «Печать статьи» 198×15 px при 23 px между центрами (WCAG 2.2 SC 2.5.8 AA).**
`ArticleView.tsx:876-877`: полноширинные текстовые кнопки без вертикального padding, высота равна строке `line-height: 15px` (`text-[10px]`). Расстояние между центрами 23 px — исключение по интервалу тоже не выполняется. Видно только на ≥1024 px (aside `hidden lg:block`); проверено на 1024/1280/1440/1920 — везде 198×15, зазор 8 px. При заблокированных Google Fonts и при пустом font-стиле высота осталась 15 px, т.е. это не метрика веб-шрифта. Добавление `py-1.5` в одноразовой копии полностью убирает `target-size`.

**MS-A11Y-LABEL-001 — «Label in Name» это сквозной дефект, а не курьёз Canon (WCAG 2.1 SC 2.5.3 A) — исправленная находка.**
**Поправка к первой версии отчёта.** Там было сказано, что реальны только 2 ссылки-перехода Canon, а остальные 15 узлов Lighthouse — не дефекты. Это неверно, и причина моя собственная: правило `label-content-name-mismatch` имеет тег `wcag21a`, а в моём основном прогоне axe списка тегов `wcag21a` не было, поэтому правило там не выполнялось. Я прочитал частичный результат как полную картину.

Явный прогон правила на всех 168 маршрутах: кнопка поиска в шапке — видимое «Поиск ⌘K», имя «Открыть поиск», **164 маршрута** (`Header.tsx:98-107`); кнопка копирования ссылки в статье — видимое «ссылка», имя «Скопировать ссылку», **158 маршрутов** (`ArticleView.tsx:875`); 2 ссылки-перехода Canon («ACTE I / ACTE II / LA SIGNATURE ↓» против «Перейти к акту II: LA SIGNATURE»); 15 карточек Canon, где в имени нет номера и подзаголовка. Два частотных случая важнее всего: пользователь речевого ввода, произносящий «Поиск» или «Ссылка», не попадает в эти элементы практически на любой странице. Обратный пример: ссылка «Milovi Cake →» с именем «Перейти на основной сайт Milovi Cake» нарушением **не** является — видимый текст входит в имя; записана как наблюдение.

**MS-A11Y-GATE-001 — собственный axe-гейт продукта пропускается и слеп к трём классам (false-green).**
В `scripts/audit_ui_interactions.mjs:496-519` есть настоящий axe-гейт, но он запускается только при заданной `UI_AUDIT_AXE_MODULE`, а её не задаёт ни один workflow (`.github/workflows/deep-polish-audit.yml:162-167` передаёт только `BASE_URL` и `UI_AUDIT_FULL`); `axe-core` в зависимостях отсутствует. Скрипт печатает `axe not requested…` и **выходит с кодом 0** — 38 проверок вместо 40, зелено в обоих случаях. Я запустил его без изменений против того же статического `dist`, что и CI, и добавил модуль: как есть — 40/40 и **ноль нарушений**; `target-size` появляется только при **одновременном** добавлении тега `wcag22aa` и desktop-вьюпорта 1440 (в гейте 390 px, а затронутая панель — `hidden lg:block`); `label-content-name-mismatch` — только с тегом `wcag21a` и на `/canon/`, который гейт вообще не посещает; landmark-правила — только с `best-practice`. Три независимые слепые зоны: набор тегов, вьюпорт, охват страниц. Для сравнения: гейт зависимостей структурно корректен — нет opt-out, нет `postinstall`, `npm ci` падает с `EUSAGE` при расхождении lock и `package.json`, поэтому там нужна правка override, а не гейта.

## 3. Проверено и чисто (повторно не сообщать)

- Матрица 6 маршрутов × 2 viewport: HTTP 200, **нулевой горизонтальный overflow страницы**, один `<h1>`, нет битых изображений и JS-исключений. Единственный неудавшийся запрос во всех ячейках — `fonts.googleapis.com` (нет egress из sandbox), поэтому best-practices 96 — артефакт среды.
- CLS: **0.00000** во всех 18 ячейках axe-сессии и **0** во всех трёх прогонах Lighthouse.
- Lighthouse mobile: `/` 98/100/96/100, `/canon/` 99/100/96/100, статья 94/100/96/100 (perf/a11y/best-practices/SEO); LCP 2.1 / 1.8 / 2.9 с, TBT 50/0/0 мс. Только lab.
- Контраст на главной: **не дефект**. Первый замер во время reveal-анимации дал 2 узла; с reduced motion, полным скроллом и паузой 3 с — 8/8 прогонов чисто (`rgb(107,76,6)` на `#f4efe6`, `rgb(232,198,112)` на `#161412`). Записано как шум измерения.
- Sitemap: 168 URL, 0 отсутствующих в `dist`; 172 HTML-файла, 169 страниц.
- Блокеров по переменным окружения/кредам нет: сборка использует только `PUBLIC_*` со рабочими значениями по умолчанию.

## 4. Root causes

1. Два компонента-футера с одной ролью `contentinfo`; layout рендерит оба, отключаются только 3 маршрута.
2. `<aside>` используется как контейнер вёрстки внутри `<main>` — визуальная роль подменила семантику `complementary`.
3. В колонке управления у двух кнопок нет вертикального padding (у «Копировать ссылку» он есть — 28 px).
4. `aria-label` на контейнерной ссылке перекрывает видимый текст: оправдано для 15 досье, ошибочно для 2 переходов.
5. **axe-гейт опционален и узок**: env-переменная + набор тегов + один вьюпорт + три страницы; его зелёный результат описывает гораздо меньшую поверхность, чем продукт.
6. Закреплённый `overrides.minimatch = "11.0.1"` (прошлый фикс `dd4d98e`) теперь внутри уязвимого диапазона; для cross-spawn override отсутствует.

## 5. Что делать / чего не делать

Делать: (1) поднять два `overrides` и перегенерировать lock — минимальная правка, проверенная сквозным зелёным `validate`; (2) дать кнопкам вертикальный padding; (3) сделать policy-footer именованным регионом либо дать сайт-футеру отдельное имя, снять `aria-label` с двух переходов Canon; (4) сделать a11y-гейт настоящим: объявить `@axe-core/playwright` в devDependencies, всегда выполнять axe-блок (падать при отсутствии модуля, а не печатать заметку), добавить `wcag22aa` + `best-practice`, один desktop-вьюпорт и страницы `/canon/` и статические. Это самая важная из четырёх правок — именно она не даёт трём остальным вернуться.

Не делать: не считать 15 карточек Canon нарушениями 2.5.3; не сообщать контраст главной; не заявлять production/CrUX-производительность по lab-прогону (локальный несжатый preview); не заявлять покрытие Firefox/WebKit — загрузка Firefox упала с `ECONNRESET`, всё браузерное — Chromium 153.

## 6. Доказательства

`README.md`, `IDENTITY.md`, `REPORT.md`, `product-head.txt`; JSON: `school-dependency-security.json`, `school-route-matrix.json`, `school-lighthouse.json`, `school-axe-target-size.json`, `school-axe-full.json`, `school-wcag-theme-axe.json`, `school-reading-controls-target-size.json`, `school-landmark-census.json`, `school-landmark-dom.json`, `school-canon-accessible-names.json`, `school-disposition-verification.json`, `school-home-reveal-contrast-noise.json`, `school-home-contrast-settled.json`, `school-axe-gate-blindness.json`, `school-label-in-name-census.json`, `school-class-guard-census.json` (калибровка наивного класс-гейта — как доказательство ложных срабатываний, а не список находок); скриншот `shots/school-article-reading-controls-1440.png`.

## 7. Не проверено

Firefox/WebKit и поведение Safari; реальные продакшн-байты, сжатие и CDN-заголовки, field Core Web Vitals; сетевой опрос цитат (`audit:source-links:strict --require-network`) — нет общего egress; отдельная сборка с включённой аналитикой (`PUBLIC_GA_ID`) не перезапускалась; влияние на реальных пользователей ассистивных технологий не проверялось.
