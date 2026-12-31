# Волна 67 (r65) — LIVE MAIN MATRIX: witness PR #2633 (TTS speed label) — governed целы, sw-ротация корректна, единственный red — известный guard-блокер

**Evidence anchor:** AuditRepo MAIN `78bcd7a9`; Product MAIN `1577c857191c0ca705576b20959d66cd4a7c59e0`. **Evidence:** `evidence/pr2633-witness.txt`.

### 1. Что сделано

Независимый witness открытого PR #2633 (`fix(a11y): TTS speed button accessible name…`, head `622202b16`, база == текущий main):

- **Файлы (9):** `js/site.js`, `sw.js`, `src/lib/asset-version.js`, `404.html`, offline-matrix, sw-baseline json, новый контракт `scripts/tts-speed-label-contract.cjs`, workflow reader-controls-a11y. Зона — Reader/TTS, смежная с governed-поверхностью через sw.js.
- **Governed прямым пересчётом @head:** css `9719796a` == sw precache-литерал; argon неизменен; `CACHE_VERSION` ротирован `gb-v265… → gb-v266-tts-speed-label-20261230` с синхронным baseline-json — штатная ротация под смену site.js, пара не рассинхронизирована.
- **Hosted снапшот @head:** runs 29 = 25S/1F/3 in-flight; checks 52 = 46S/1F/2sk/3 pending. Единственный failure — `Shared Files Guard` (`guard`), известный cross-PR ownership blocker линии #774 (общие поверхности sw.js/site.js). Финальные 3 прогона и guard-адъюдикация — за интеграционным владельцем; TTS-строки (HEB-ланe) не трогал.

В матрицу — датированная witness-нота; счётчики без изменений (66, parse == summary по актуальному MAIN).

### 2. Заодно

- Product main/live неподвижны с волны 63 (`1577c857`, pointer == main).
- #2632 (folio lab, волна 66) и #2536/#2622 без изменений.

### 3. Метод

Непрерывная автономия по протоколу §2: PR #943 подтверждён merged по GitHub (`b9482f35b`), remote-ветка лайны отсутствует, недоставленной дельты нет; работа в чистом изолированном клоне от `78bcd7a9`. Product READ-ONLY; hosted — paginated API; governed — прямой пересчёт contents-API raw.
