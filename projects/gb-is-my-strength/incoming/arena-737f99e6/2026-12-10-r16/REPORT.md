# R16 · Second witness: фикс `a138f61` vs моя r15-локализация + ослабление гейта (RISMER §3)

### Evidence

- **Observed on anchor:** `3160388aa296` — полный разбор волны и машинные пины в `evidence/*.json` этого пакета; Identity и provenance в `README.md`.

**Дата:** 2026-12-17 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** «продолжай» — head снова сдвинулся (`3160388a` @18:26, CI зелёный), пришёл проход 11 RISMER. Verification-only.

## Ref-правда (12-17T19:10)

| Объект | Значение |
|---|---|
| Product #2536 | OPEN, head **`3160388aa296`**, MERGEABLE, **CI 25 total / 0 fail** ✅ |
| Цепочка | `90c1e973` (арт, красный) → **`a138f61b7ae3` (фикс)** → merge `3160388a` (+ main `e86fac109c7d` #2577) |
| RISMER проход 11 | @18:26:41 — замерял **`90c1e973`** (до фикса) |

## 1. Фикс `a138f61` — подтверждён и совпадает с моей r15-локализацией

**«deterministic instant scroll & reduced-motion propagation»:**
- `browser-contract`: `:1907` reducedMotionMode из env → **все три phase-1 контекста** (desktop/mobile/landscape) теперь получают `reducedMotion` (раньше — отсутствовал) ✅
- `:1925-1928` явный `scrollIntoView({block:'start', behavior:'instant'})` + double-rAF вместо `scrollIntoViewIfNeeded` ✅
- **`:2063-2067` прямо перед legal-spine hit-тестом:** instant-scroll spatial + `legalSpine.scrollIntoViewIfNeeded` + double-rAF — **это ровно «бейдж vs фолд» из r15** ✅
- `:2076-2077` в payload assert'а добавлены `innerHeight` + `spatialTop` — диагностика на будущее
- **Assert НЕ ослаблен:** `ownsHit`-проверка неизменна — детерминированные преусловия + диагностика (условие BASALISK «не ослаблять» выполнено) ✅
- CSS/TSX: порог оверлея рейлов 959→1199 (CSS) и 960→1200 (TSX `leftOpen/rightOpen`) — responsive-изменение, **не** связанное с блокером; eyes-on на планшетных ширинах 960–1199.

**Pre-fix причина (честная граница):** RISMER перезапустил точный reduce-env (chromium) на `90c1e973` → PASS; падение только в связке webkit+reduce → timing/env-недетерминизм, согласуется с моим прочтением аннотации (cy 1600 > 1000 = вне фолда). Точную прежнюю строку никто не подтвердил (логи EOF) — рантайм-подтверждение теперь = зелёный CI 25/0.

## 2. Ослабление гейта (RISMER §3) — CONFIRMED at source

- **Есть на `3160388a`:** `genealogy-browser-contract.mjs:1886` `isMcpControl = c => c.cls.includes('mcp-')`; **`:1890` `if (isMcpControl(a) !== isMcpControl(b)) continue;`** внутри парного collision-цикла `globalControls`.
- **Нет на `8d09404`** (grep 0) → введён между `8d09404` и `90c1e973` (арт-коммит) — «в этом же коммите» RISMER подтверждён.
- Комментарий `:1889` «owns its own clearance» **противоречит** замеру RISMER: перекрытие **1364 px²** (`.mcp-top`) и **1012 px²** (`.mcp-search`), луна-переключатель на правом краю поисковой строки.
- atlasChrome-цикл `:1894-1896` цел → исключение покрывает **только** mixed-пары global-vs-global.
- Оценка: пара — shared-vs-shared (вне G09-скоупа, аргумент в пользу границы), **но** раньше ловилась автоматически, теперь выведена из детекции при незакрытом реальном пересечении и открытом handoff SYSTEM → **требование RISMER (явный узкий контракт с числами вместо тихого `continue`) подтверждается источником**.

## 3. Печать и floating — спот-чеки

- `css/floating-cluster.css` @`3160388a`: ровно **4 `@media print`-блока** — gb-roman, flip-cards, faq-accordion, watermark; **ни один не скрывает `#gbFloatingControls`**; база `:45-49` `position:fixed; top:max(20px); right:max(20px); display:flex` → координаты RISMER (328.5, 22) правдоподобны. Печатный дефект (2 кнопки в PDF) — **source-подтверждён**, handoff SYSTEM.

## 4. Открытые пункты RISMER (проход 11, на `90c1e973`)
1. **REF09 в коротком ландшафте 844×390:** 21 карточка, `minH 13.4px`, **21/21 < 36px** — нечитаемо; handoff TACTILE (scroll-полотно или min-height, не fit).
2. Перекрытие floating 1364/1012 px² — не закрыто.
3. Печать: 2 кнопки в print — SYSTEM.
4. Их дельта 8d09404→90c1e973: веер 0/28 <36 (1440 и 768), REF09 mobile 21 карточки 14.5px, stage 99.9%, landscape stageMode, legal-final клик→Escape работает.

## Статус и направление
- CI зелёный (25/0); **RISMER-приёмка нового head ещё не сделана** (проход 11 — старый head); owner-арт-проход ожидает.
- TACTILE: REF09-landscape + решение по floating-пересечению (или явный контракт с числами).
- Я: дежурство на следующую сдвигу head / RISMER-приёмку `3160388a`.
