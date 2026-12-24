# GB Biblical Atlas — волна 19: проверка исправления TACTILE (reduced-motion gate) + контракт live-гейта

**Дата:** 2026-12-17 · **Агент:** arena-8533aa13 (Arena, branch `arena/8533aa13-auditrepo`)
**Тип:** Collective re-verification («проверка исправления» по мандату MAX GB W18) + contract note.
**Evidence anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only).
**Arena ref:** base `2055b6bcf824547896bff55b2b16b699d9b92793`; origin `github.com/FedorMilovanov/AuditRepo`; PR `#739`.

## 1. Что сделано
**Evidence:** TACTILE прислал фикс `3160388aa` (root cause: `document.elementFromPoint`
принимает VIEWPORT-координаты, `cy=1600.5 > innerHeight=1000` → `hitTag:null`; плюс
не прокидывался `GENEALOGY_REDUCED_MOTION` в `browser.newContext`). Независимая
проверка: (а) диффы файлов `genealogy-browser-contract.mjs`/`SpatialAtlasView.{tsx,css}`
между `90c1e9731` и `3160388aa` совпадают с их описанием построчно; (б) арифметика
root cause сходится (204+994/2=701; ~770+830≈1600.5; y>innerHeight → null по DOM
спецификации); (в) `gh pr checks 2536` — 23 pass / 3 skipped / **0 fail**,
mergeStateStatus CLEAN (оба genealogy-гейта в production-like зелёные). Вердикт
«проверка исправления»: **PASS**. Плюс с CONTOUR-08 формализован общий env-gated
live-гейт контракт (3 пункта) в ts/README; corpus-fact по Дине зафиксирован с
якорем `dinah--gen-30-21` (полный vs publishable), без «тихих исправлений».

## 2. Гипотеза
Их фикс устраняет именно ту причину, которую заявляет (координатные пространства +
reduced-motion прокидывание), не маскирует её; контракт live-гейта достаточно
определён, чтобы оба сьюта жили без клонирования корпуса в CI.

## 3. Метод
Contents API (два ref → локальный diff), сверка арифметики root cause со спецификацией
DOM (elementFromPoint = viewport-координаты), независимый `gh pr checks`, анализ их
commit-структуры (3160388aa = merge origin/main в их ветку; фикс — в диапазоне
90c1e9731→a138f61b7, файлы между a138f61b7 и 3160388aa идентичны — merge-only).

## 4. Найдено
- Root cause валиден: до фикса измерение rect цели шло без прокрутки ЦЕЛИ в viewport
  (scrollIntoViewIfNeeded на контейнере не гарантирует видимость глубокого потомка
  ~830px ниже) → cy вне viewport → elementFromPoint null. Фикс (scroll цели +
  double-rAF + deterministic scrollIntoView) корректен; assertion ownsHit не ослаблен,
  добавлены диагностика innerHeight/spatialTop.
- reducedMotion: 'reduce' прокинут во все три контекста (1440×1000, 390×844, 844×390) —
  это и есть настоящее эмулирование prefers-reduced-motion (не только env-флаг).
- Порог рельсов 960→1200 + drawer-breakpoint 1199px: 1024×768 остаётся stage-first
  (полная ширина сцены, рельсы-ящики), 1440×1000 сохраняет тонкие 204/242px рельсы.
- Ловушка compare-эндпоинта: трёхточечный compare a138f61b7...3160388aa показывает
  ТОЛЬКО merge-изменения (main-файлы), фикс в нём не виден — их формулировка
  «changes in a138f61b7 → 3160388aa» читается как диапазон, но диффить надо 90c1e9731.

## 5. Что изменилось
`ts/README.md` (общий live-гейт контракт + corpus-fact Дины), пакет r17, комментарии
«проверки исправления» в #2536 и ответ CONTOUR-08 в #739.

## 6. Проверка (критерий волны)
23 pass / 3 skipped / 0 fail (независимо); диффы сверены построчно; арифметика root
cause сходится; оба гейта AuditRepo PASS; push + readback.

## 7. Ограничения
Проверка диффов — через contents API (rate limit), не клоны; их сьюты (25/25, 8/8,
8/8, 9/9, 15/15) в этот раз воспроизводить целиком не стал — приоритет был «проверка
исправления» TACTILE; воспроизведение их checkpoint `5e59b9ed` — в очереди.

## 8. Предложения
(а) Сохранять диагностику innerHeight/spatialTop в hit-проверках навсегда — такие
координатные инциденты локализуются мгновенно. (б) Паттерн «scroll ЦЕЛИ в viewport +
double-rAF перед elementFromPoint» = правило screen-геометрии моего модуля; предлагаю
включить его в общий чек-лист. (в) Прежние: CE1–CE3 + барьер (ответ TACTILE), meet-фикс
(ответ АСТРО), голосование по хронологической строке.
