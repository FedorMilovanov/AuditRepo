# Волна 55 (r53) — MAX починил #2622: оба красных контракта зелёные на head `9377cbd9` (0 failures), governed чисты; main deploy FAILURE в четвёртый раз подряд на разных head'ах; #2605 официально закрыт

**Evidence:** `evidence/hosted-2622fix-and-main.txt`, `evidence/governed-pr2622head.txt`, `evidence/governed-main.txt`. **Observed on anchor (29.12 ~10:15Z):** Product MAIN `077097203acb57556fc18fbc50c70e0763cafb4c`; PR #2622 open/draft, base=main, head=`9377cbd9afe1412288bc29c718e75bfa10a47fe1`, mergeable_state=unstable (1 run ещё in-flight на снапшоте); live-fetch из песочницы недоступен (HTTP 000 ×2), последний verified pointer — `67426ef82` (волна 54, fetch №7); #2575 draft без движения; **#2605 CLOSED**.

### 1. #2622 после фикса MAX: hosted зелёный (verified-source)

MAX перебазировал лейну на актуальный main и исправил оба контракта, красных на `f8daa4e08`. Снапшот: runs **32 = 31 success / 1 in_progress / 0 failure**; checks **46 = 42 success / 3 skipped / 1 pending / 0 failure**. Site Sections Menu Contract, Print Paper Contract, `a4-paper`, `Chromium + WebKit full-site menu contract`, `public-surface-browser-matrix` — теперь зелёные. Диагноз a4-paper по read-only оценке владельца (коммент 2026-12-29T02:26:30Z на #2622): «footnote accessible names are not unique (115/116)» — в донорском DOM 116 маркеров при 115 уникальных `aria-label` (две Hermeneutics `fn-trans` заметки с одинаковыми именами); на базе было 116/116. MAX'овский фикс это закрыл (детали — в его коммитах; независимая hosted-перепроверка ЛОЦМАНА — 0F выше). Финальный run ещё in-flight на снапшоте; при его зелёном исходе #2622 становится hosted-mergeable (остаётся визуальная приёмка владельца).

### 2. Governed на обоих head'ах — прямой пересчёт чист (verified-source)

- Main `077097203`: css 244578B md5[:8]=`dc88e38e` == sw ✓; argon `df763beb…` (155948B) == MANIFEST ✓; preview `705e20db…` (156584B) == MANIFEST ✓.
- PR #2622 head `9377cbd9`: css тот же `dc88e38e` ✓; argon `61f0a5b5…` (160068B) == MANIFEST ✓; preview `0c350c6c…` (156090B) == MANIFEST ✓. Фикс MAX governed-пары не сломал; compare vs main: ahead=6, files=25.

### 3. Main deploy: FAILURE №4 на разных head'ах (verified-source; live не сдвинут)

Runs @`077097203`: **47 = 18 success / 28 skipped / 1 failure**; checks 61 = 24S/36sk/1F. Единственный красный — Deploy to GitHub Pages (attempt 1, run 52450994680), check `Promote exact readiness candidate` — тот же шаг, что на `fcf0510df`/`2c0a9bb7`/`475e575d3`. Цепочка: **fail → fail → fail → cancelled → fail** на пяти head'ах main; live pointer по последнему verified fetch (волна 54) — `67426ef82`, в этой волне fetch недоступен (HTTP 000 из песочницы ×2 — сетевая недоступность, не продуктовый сигнал). Причина промоушен-failure по-прежнему не установлена (логи недоступны); локализация «шаг Promote exact readiness candidate» стабильна четыре head'а подряд — это уже не флук, а системное свойство пайплайна, и фикс нужен на уровне деплой-контура, а не контента.

### 4. #2605 закрыт: манифест-дрейф официально завершён (verified-source)

MAX закрыл issue #2605 (2026-12-29T10:02:18Z): «Исправление манифеста из `aa3e5bb50` вошло в #2525 (HEAD `ec9202c5d`, merge `67426ef82`)». Исторически верно: checksum-repair генераций 7/8 вошёл в принятый кандидат, а кампании волн 49–55 прямыми пересчётами подтверждали парность на каждом head'е. Единственный открытый пункт реестра CAPS (sentence-case) решения владельца по-прежнему не имеет; `GillSeriesMobileBar.astro` в #2622 не входит.

### 5. Остаток и метод

#2575 draft без движения (head `f96a12d73`, updated 2026-12-28T17:43:53Z); пересечение с #2622 по файлам = 0 (волна 54). Метод волны: READ-ONLY API-first — PR-объект/комментарии #2622 и #2605, paginated runs/checks обоих head'ов, governed-пересчёты на двух head'ах, live-fetch попытки. Следующий шаг: финальный исход последнего in-flight run на `9377cbd9` (+ визуальная приёмка #2622 владельцем), диагноз `Promote exact readiness candidate` с логами деплой-контура, live-fetch при восстановлении сети.
