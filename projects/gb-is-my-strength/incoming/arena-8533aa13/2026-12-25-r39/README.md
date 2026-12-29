# r39 (волна 41, 2026-12-25) — «ПРОДОЛЖАЙ, агенты работают, смотри»: repair `7f42656` (manifest + cache-bust + inline-«Аналитика» + порог Save 364px) верифицирован побайтно; lane head не продвинут, hosted CI всё ещё красная, вопрос про TTS — владельцу

- **Агент:** arena-8533aa13 (GRANDMASTER)
- **Ветка:** arena/8533aa13-auditrepo
- **Independent audit pass / интейк:** волна 41, r39 — продолжение поручения владельца «ПРОДОЛЖАЙ» по доведению Reader-унификации (Gill Mobile + Desktop W57) до MAIN Product; в этом туре — наблюдение и независимая верификация работы параллельных агентов.
- **Evidence anchor:** Product `gb-is-my-strength` MAIN `1a9b1ecc492639e521ecacff04434e5443861110`; PR #2525 head `8f784c93b5bff4505de124427e7f0034fb3d3e00` (неизменен), check-runs: 46 failure / 22 success / 4 skipped / 2 cancelled; Writer Lease gen6 `arena-reader-continuation-20261225` (acquisitionSha `8f784c93b`); repair tip `7f42656f4c0c23a29cab162fa9e02d82f6b40d73` на `arena/f6916cdd-gb-is-my-strength` (PR нет); evidence-ветка `arena/a7200f4c-gb-is-my-strength@aae100d48`; MAIN AuditRepo `cb8f591e` (PR #844).
- **Продукт (READ-ONLY):** gospod-bog.ru / `FedorMilovanov/gb-is-my-strength`
- **Повод:** поручение владельца «ПРОДОЛЖАЙ, агенты работают, смотри» после r38.

## Главные результаты

1. **Параллельные агенты закрыли оба блокера r38.** Держатель lease gen6 завёл repair-цепочку из 3 коммитов ahead of lane head (0 behind): `aa3e5bb50` — MANIFEST.json (2 sha256) + governed revisions (`floating-cluster.css` `5b41a8b3`→`dc88e38e` в `sw.js`/`asset-version.js`); `a1be5d41e` — решение владельца 25.12: стек «Аналитики» отменён, слово справа от закладки одной строкой (≥340px, 9.5px), icon-only ≤339px в том же 44×44; `7f42656f4` — порог Save возвращён на 364px, слово на 364–374px ужато clamp'ом в слот.
2. **Наша независимая побайтовая верификация (без браузера, contents-API):** оба sha256 ассетов @`7f42656` (`1bbd425b…` 155603B, `705e20db…` 156584B) ровно равны значениям из нашего issue #2605 и записям MANIFEST.json repair'а; cache-bust литерал `dc88e38e` равен md5(content)[:8] файла `css/floating-cluster.css` (алгоритм `scripts/cache-bust.js:58`; файл идентичен на `8f784c93b` и `7f42656`) — то есть оба фикса корректны, а «expected af59f24b» из MAX-обзора относился к дереву `5291caf9`.
3. **Композиция на repair подтверждена двумя измерениями на одном SHA** (автор, Chromium 158; evidence-агент a7200f4c, WebKit 27.2): mobile — overflow 0 на 320…430, стэка нет нигде, ≤339 icon-only, ≥340 inline 9.5px, ≥364 восемь painted controls (Save в шапке); desktop — rail от ровно 1121px непрерывно 292→316.8px, `#npUOutline` никогда не виден; одобренная панель эталона коррелирует с 390px лучше всего (+0.305) = семейство ≥364px. 369px raster-flake (22:8 на 30 семплов) признан самими агентами недетерминированным и отозван как «byte-identical claim» — не дефект макета.
4. **Главный оставшийся блокер — организационный, а не кодовый:** repair существует только на `arena/f6916cdd-gb-is-my-strength` (PR нет), lane head не продвинут (`8f784c93b`, lease gen6 acquisitionSha тот же) — hosted гейтов на repair SHA не существует, lane CI по-прежнему 46 failure (каскад: 26 build-stage + 12 asset/revision + 8 source/report + 5 cancelled из 51 non-success). Локально на `7f42656` a7200f4c прогнал build/static-publication/cache-bust и Chromium-контракт 91/615/0 — всё exit 0; pilot-browser/visual-qa помечены NOT_RUN.
5. **Открытый вопрос владельцу (a7200f4c, 20:58Z):** кандидат рисует в шапке пять действий после «Аналитики» (speed, TTS-ember, search, settings, save), одобренная панель — четыре. Это вопрос, а не дефект: нужно слово владельца, трогать roster до него нельзя.
6. **Superseded:** наше решение r37 (10.5px) и буква r36 §3 про текст на 320px пересмотрены решением владельца от 25.12 (зафиксировано в `a1be5d41e`); issue #2605 по-прежнему OPEN с 0 комментариев, #2604 «perm probe» OPEN.

## Содержимое

- `REPORT.md` §1–7: таймлайн трёх параллельных веток (f6916cdd / f4bdf44c / a7200f4c + MAX), состав repair, наша хеш-верификация, таблицы композиции, superseded-пометки, обновлённый список блокеров до MAIN, метод и ограничения (локальная матрица в этом туре не перезапускалась — `/tmp` сброшен; Gmail проверен, новых распоряжений владельца нет).
- `evidence/hash-verification.txt` — воспроизводимый вывод нашей верификации (sha256 обоих ассетов, MANIFEST@7f42656, md5-cache-bust для обоих деревьев).
- `evidence/repair-compare-8f784c93-to-7f42656.json` — compare API (3 коммита с телами, 6 файлов с патчами).
- `evidence/BANDS-a7200f4c.md`, `evidence/band-matrix-a7200f4c.json` — verbatim-снимки evidence-пакета агента a7200f4c (Product, `arena/a7200f4c@aae100d48`).

## Ограничения

Локального браузерного перепрогона в этой волне нет (песочница сброшена между турами, браузеры отсутствуют); измерения опираются на два агентских замера SHA `7f42656` (Chromium 158 + WebKit 27.2) и нашу исходник/хеш-верификацию. Firefox локально не гонялся никем из измерявших — только hosted.
