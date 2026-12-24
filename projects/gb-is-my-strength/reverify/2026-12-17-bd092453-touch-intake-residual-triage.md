# Триаж остатков touch-интаке `bd092453` (W34) + текущее состояние Product

Дата: 2026-12-17. Ветка AuditRepo `arena/72846757-auditrepo`. Продуктовый клон
`/home/user/gbs-work` на `origin/main` = `c0200e456`.

## 0. Почему этот документ

SUPER MAX W34 (комментарий к [PR #769](https://github.com/FedorMilovanov/AuditRepo/pull/769),
2026-12-17T20:40Z) требует для интаке `bd092453` «сохранить оригинальный отчёт/харнес и любые
уникальные находки» и для текущей сессии — «triage only nonduplicate residuals against authorized
current scope; no competing writer, no reopening resolved issues, no automatic MASTER additions».
Документ выполняет именно это: никаких правок Product, MASTER, референсов и повторного открытия
закрытых вопросов.

## 1. Хранительство интаке (без копирования 79 путей)

- Ветка: `arena/bd092453-auditrepo`, tip `b2d5a127` («Check library panel swipe from content areas»).
- Отчёт: `projects/gb-is-my-strength/incoming/arena-touch-mobile-controls/2026-12-16/REPORT.md`
  (319 строк), 28 probe-json + `harness/` + скрины, анкер Product
  `7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f`.
- Границы, заявленные автором и **сохраняемые**: Chromium-эмуляция (Pixel 7, 390×844), не физический
  телефон; local production-like `dist`, не live; «reproduced-by-agent; candidate findings only, not
  verifier-admitted»; без правок Product/MASTER.
- В этой сессии ветка только читалась (`git fetch origin arena/bd092453-auditrepo`, `git show`).

## 2. Актуальное состояние Product (проверено 2026-12-17)

- `origin/main` = `c0200e456` («docs(editorial): уточнить проверку исторических выводов в §6.1 (#2562)»).
  От `e86fac109` единственный коммит `c0200e456` меняет только
  `docs/ARTICLE-STANDARD-CHARTER.md` и `docs/EDITORIAL-SOURCE-POLICY.md` (+11 строк).
  `css/floating-cluster.css`, `src/lib/asset-version.js`, `sw.js`, `scripts/gill-canonical-chrome-guard.js`,
  `scripts/dist-smoke-audit.js` и `src/components/article-pilots/gill-series/` **не менялись**.
- Gill-фикс в Product **не интегрирован**: маркеров B′ нет
  (`grep 'gill-settings-overlay .toc-sheet__handle'` → только `:1540` display:none и `:5005`),
  ревизия `css/floating-cluster.css` в `asset-version.js` и `sw.js` — по-прежнему `c6b46f62`.
- Все три подготовленных патча применимы к `c0200e456` (`git apply --check` → OK):
  `B-PRIME.patch`, `G1-gill-chrome-guard.patch`, `G2-dist-smoke-astro-test.patch`.
- Следствие: красные гейты G1/G2 на `main` остаются красными (код не менялся), дефект
  `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` на `main` остаётся открытым.

## 3. Триаж наблюдений `bd092453`

| ID наблюдения | Класс | Дубликат моей полосы? | Надёжность на `c0200e456` | Решение |
|---|---|---|---|---|
| `TOUCH-MOBILE-SWIPE-PREV-DIRECTION` | defect | нет | корроборирована источником | خارج полосы → series-nav owner |
| `TOUCH-NAGORNAYA-SWIPE-NAV-NOOP` | candidate | нет | корроборирована источником | вне полосы → Nagornaya owner |
| `TOUCH-LIBRARY-HANDLE-DRAG-NOOP` | candidate | нет, **другой класс** | корроборирована источником | вне полосы → library owner; контракт жеста |
| `TOUCH-GILL-CHROME-PARTIAL-AUTOHIDE` | defect | нет, **семья Gill** | корроборирована источником | Gill mobile chrome owner; канон v2.9 |
| `TOUCH-ARTICLE-IMAGE-VIEWER-GESTURE-LIMIT` | improvement | нет | источник | park (нет контракта) |
| `TOUCH-ATLAS-PHOTO-MODAL-GESTURE-LIMIT` | improvement | нет | источник | park (нет контракта) |

Мой `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` в отчёте `bd092453` **не встречается**:
там Gill разобран только как auto-hide chrome, а не как размеры тач-таргетов листа настроек.
Это самостоятельная находка, а не дубликат.

### 3.1 `TOUCH-MOBILE-SWIPE-PREV-DIRECTION` — подтверждено источником

`js/floating-cluster-controller.js:3264-3275` (`resolveSeriesLink`): сначала
`a[rel="prev|next"]` в body, иначе первая `.gbs2-next-card[href]`, у которой
`/дальше/i.test(textContent)` совпадает с направлением. Для `noch-na-kure` правый свайп
(`prev`) выбирает первую карточку без «дальше» — это «Через две главы» с href на будущую часть,
что ровно наблюдено (`probe12`, `probe10`, peek-кадр). Корректно.

### 3.2 `TOUCH-NAGORNAYA-SWIPE-NAV-NOOP` — подтверждено источником

Тот же `resolveSeriesLink` читает только body-`a[rel]`/`.gbs2-next-card`. У Нагорной соседние
цели живут в `<head>` `link[rel]`, поэтому резолвер возвращает `null` → no-op, как и наблюдено
(`probe15`). Работающая альтернатива (мобильное меню, 6 из 8 направлений с ссылками в конце
статьи) — тоже в отчёте. Корректно.

### 3.3 `TOUCH-LIBRARY-HANDLE-DRAG-NOOP` — другой класс, важно для триажа

`#gb-hl-handle` — `aria-hidden="true"` (`js/reader-library-presenter.js:357`), размер
34×4 (`css/highlights-runtime.css:131`), и **ни одного** listener'а на него нет
(`grep 'hl-handle' js/reader-library-presenter.js` → только разметка и экспорт). Это
декоративный affordance, а не управляющий элемент: к нему не применяются ни порог 24×24, ни
требование «тап двигает значение». Ожидание «тянуть handle» — вопрос дизайн-контракта, а не
саб-минимального тач-таргета. Контраст с handle'ами листов Gill, которые являются
`<button aria-label="Закрыть">` с обработчиком `click → closeOverlay`
(`floating-cluster-controller.js:1950`) и потому действительно тач-таргеты. Поэтому это
**не** дубликат моего дефекта и не должен попасть в одну строку MASTER с ним.

### 3.4 `TOUCH-GILL-CHROME-PARTIAL-AUTOHIDE` — семья Gill, подтверждено источником

На `c0200e456`:
- `GillSeriesMobileBar.astro:201` — `world.classList.toggle('gbs2-tbhidden', hidden && canAutoHide())`,
  где `world` = `.gbs2-world[data-gill-v16]`;
- `css/floating-cluster.css:3268` — `[data-gill-v16].gbs2-tbhidden .mobile-top-bar {…}` — только
  верхний бар;
- `canAutoHide()` (`:197-199`) возвращает `!hasOpenGillSheet() && !speedRailOpen() && !ttsActive && …`,
  а `apply()` трёт только класс `gbs2-tbhidden`;
- tap-to-toggle по телу статьи в `initGillMobileTopBarAutoHide` отсутствует (только `scroll` и
  `MutationObserver` на `data-state` плеера).

Канон `references/gill-mobile/README.md` помечает `gill-mobile-bars-v2.9.html` как **CANONICAL**
(«reconcile to this»), и v2.9 прячет оба бара + tap-to-toggle. Значит расхождение реальное, но
это **вопрос соответствия канону**, а не ремонта тач-таргета: нижний бар содержит
`#mobSettingsBtn`/`#mobPartTocBtn`, поэтому его автоскрытие — продуктовое решение владельца.
Иду к Gill mobile chrome owner, не открывая новый дефект в своей полосе.

### 3.5 Негативные находки `bd092453` — согласен, действия не нужны

`GBS2-LANDSCAPE-PANEL-OFFCANVAS` (замер закрытого состояния), `MAP-PHOTO-LOADING-GATE`
(on-demand consent, не сбой), `MAP-PHOTO-MODAL-SWIPE-DOWN-INITIAL-PROBE` (начальный замер по
backdrop, снят focused-retest'ом) — корректно сняты автором. Подтверждаю.

## 4. Новая находка из проверки собственной полосы (не из `bd092453`)

При проверке покрытия B′ по всей семье листов Gill на реальном сборе найден братский
саб-минимальный handle: `#seriesTocOverlay .toc-sheet__handle` (лист «Содержание серии»,
кнопка «Закрыть») — **48×5** на мобильном, тогда как `#partTocOverlay` уже починен (48×28),
а `#gillSettingsOverlay` чинится B′. Добавлен
`repairs/2026-12-17/gill-reader-settings-touch-targets/B-PRIME-ADDENDUM-series-toc-handle.patch`
(+23 строки, `<style is:global>` в `GillSeriesOverlay.astro`), проверен живым замером
48×5 → 48×28 на 320/390/430 × light/dark, плюс гейты. Подробности:
`../repairs/2026-12-17/gill-reader-settings-touch-targets/VERIFICATION.md` §2.4.

## 5. Границы

- Правок Product, MASTER, `references/`, веток и PR нет; только чтение и этот документ.
- В MASTER ничего не добавлялось (W34 прямо это запрещает).
- Ни один пункт `bd092453` не объявлен закрытым или принятым; это триаж и маршрутизация.
- Все номера строк — `c0200e456`; браузерные замеры — Chromium-эмуляция, не физическое устройство.
