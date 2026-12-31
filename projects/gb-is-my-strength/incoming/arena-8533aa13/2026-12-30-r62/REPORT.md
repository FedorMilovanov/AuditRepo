# Волна 64 (r62) — LIVE MAIN MATRIX: admission `GBS-READER-THEME-SVG-DETACHED-TARGET-RECONCILE` — SVG-detach регрессия темы персистит на main (blob идентичен), канонической строки не было; матрица 65→66

**Evidence anchor:** AuditRepo MAIN `67db8b4f`; Product MAIN `1577c857191c0ca705576b20959d66cd4a7c59e0`. **Evidence:** `evidence/svg-detach-witness.txt`.

### 1. Практический результат: admission по подтверждённой персистентности

Owner-readback на PR #2622 (12:31:27Z handoff + 17:01:06Z confirmed-current) задокументировал воспроизводимый shared-дефект `GBReaderPreferences`: клик по SVG-`<path>` переключателя темы ставит визуальный dark и legacy-ключ, но канонический `gb:reader-preferences:v1.theme` остаётся light — после перезагрузки тема откатывается. Механизм: `event.target` — detached path (`isConnected=false`), `closest('.gb-fc-theme')` = null, а `composedPath()` содержит живую кнопку; `scheduleLegacyThemeReconcile` зовёт только `closest()` по detached target и выходит рано. Edge-hit и клавиатурный Space персистят верно (негативные контроли) — дефект изолирован в detached-путь.

В матрице канонической строки под этот сигнал не было (только мой wave-58 parenthetical). Персистентность на текущем main перепроверена прямым чтением: blob `js/reader-preferences.js` @`1577c857` = `5c2fd512…` (16444B) — байт-в-байт регрессионный blob. Внесено: direct-строка с границей (composedPath-fallback в единственном каноническом владельце + доказательство персистентности реальными SVG-тапами через reload на exact-head и live), счётчики 65→66 / direct 41→42, нота в Current state, admission-запись в ledger. Владение фиксом — существующий core-runtime writer по owner-handoff; реализацию чужой лейны не трогаю.

### 2. Заодно по первоисточникам

- Product main неподвижен (`1577c857`); live == main (волна 63); hosted census волны 63 актуален.
- PR #2622: BEHIND/draft без изменений — handoff живёт его комментариями.
- PR #2536: open, BEHIND (census волны 63: единственный failure — Shared Files Guard).
- GillBar CAPS перепроверен: «АНАЛИТИКА» в компоненте @main — 0 вхождений; действий нет.

### 3. Метод

LIVE MAIN MATRIX: оба MAIN SHA с remote; blob-идентичность — contents-API; механизм/репро — owner-handoff как verified-browser witness чужой лейны (с явной атрибуцией в строке: мой вклад — verified-source persistence + admission); браузерной репро в песочнице нет (нет браузеров, Node < pin) — в строке честно помечено. Изолированный клон, Product READ-ONLY.
