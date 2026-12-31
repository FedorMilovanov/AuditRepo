# ADDENDUM 2 — добор скан-поверхностей, доказательная база, live /map/ + /rodosloviye/

Второе продолжение волн (АГЕНТ ФОКАРИЙ / Phocarius, slot 9, anchor `b3b054c`). Дополняет `REPORT.md` и `ADDENDUM_WAVES_2026-12-01.md`.

---

## 1. Добор собственных пробелов скана: `map/`, `src/`, `js/`, весь `data/`

Ранее скан mixed-script покрывал `karty/`, `data/{atlas,genealogy,karty}`, glossary. Досканированы остальные публикуемые поверхности. Итог:

**Реальные токены (в fixtures-пакет systemic-строки):**
- `data/bible/public-domain-russyn.json` — **23 вхождения** (лицoм ×12, Eто, kоторого, Cтефана, cтоишь, cубботу, вo, всe, кo, познаeм, преимуществeнной, узнаeм). Независимый пересчёт **точно совпал с C4-12 Климента IV (23)** — их счёт подтверждён. Важное уточнение claim-boundary: `data/bible` = INTERNAL_SOURCE_DIRS и **не раздаётся** из dist сырьём, но с 2026-11-09 встраивается в билд в тултипы читателя → это **final-publication поверхность** в смысле §20 (то, что видит читатель), просто не по прямому URL. Для гарда это обязывает сканировать build-embed-корпус, а не только раздаваемые файлы.
- `data/term-links.json` (conform* ×2), `data/genealogy/v2/name-etymology.json` (началo) — уже в моём P9-06.

**Ложные срабатывания — таксономия для негативных фикстур §20 (вклад в closure-spec, не дефекты):**
| Паттерн | Пример | Причина |
|---|---|---|
| URL-кодирование mailto | `AОписание` ×21 в `src/components/**` | `%0A` + кириллица в `mailto:…&body=…%0A%0AОписание%3A` (ссылки «сообщить о неточности») |
| escape-последовательности | `nЕсли`, `nЧто`, `nЯ` (`js/site.js:143`) | `\n` + русское слово в минифицированном JS |
| adjacency в regex-классах | `zа` (`js/nagornaya-mobile-toc.js:12` = `[^a-zа-я0-9]`), `яёa`/`яa`/`хx`/`яЁёA` (`js/glossary.js`, `js/vosk-tts-worker.js`, `src/lib/bible-reference-core.mjs`) | диапазоны `a-zа-я`, `а-яёa-z` склеивает токенизатор |
| минифицированные идентификаторы | отдельные `n…`-токены | код, не читательский текст |

Эти четыре класса должны попасть в negative-fixture набор владельца гарда, иначе новый сканер начнёт срабатывать на коде (требование §20 «negative fixtures»).

## 2. P9-08 (новая, P3): self-consistency архео-реестра — mapScopes не объявляет `avraam`

`karty/_data/archaeology-source-registry.json`: `mapScopes` = 13 записей `kind:"runtime-scope"` (david, early-church, ierrihon, ierusalim, iisus, ishod, maccabim, pavel, plenenie, qumran, shoftim, tsari, vozvrashchenie). При этом **11 claims** ссылаются на `map:"avraam"` (avraam-chronology-yec, beersheba-regional-context, bethel-beitin-candidate, euphrates-corridor-context, hebron-tell-rumeida, mari-amorite-context, no-personal-abraham-artefact, shechem-tell-balata, sodom-southern-basin-candidate, tall-el-hammam-airburst-rejected, ur-ancient-city-context) — scope `avraam` в реестре не объявлен. Остальные claims-скоупы резолвятся. Интерпретация «другой namespace» не проходит: остальные karty-слаги (ishod, maccabim, pavel, shoftim, early-church) в mapScopes есть — отсутствует ровно **одна опубликованная** карта-семья.
- **Свидетели:** W2 (python cross-check @ b3b054c). **proof-state:** FAIL (несогласованность подтверждена); вред для рантайма — UNPROVEN (не проверялось, читает ли runtime mapScopes).
- **Класс/приоритет:** DEFECT (data self-description) / borderline OPTIONAL, **P3**. **semantic-owner:** archaeology registry data authority.
- Сильные стороны того же реестра (PASS): `evidenceSources` всех 23 claims резолвятся (0 битых); registry↔provenance **94↔94** ID совпадают идеально.

## 3. INFO: placeholder в meta.stats

`karty/shvatim/route.json` `meta.stats.years: -1` — единственный отрицательный/placeholder-счётчик среди 11 карт (недельный, т.к. карта withheld и не рендерится; отметить при возврате на витрину).

## 4. Live W1: `/map/` и `/rodosloviye/` — PASS с наблюдениями

- **`/map/` (Атлас исследований):** живой, «61 материалов · 85 уникальных связей · 8 тем», доступное список-представление, фильтры. Карты чтения и описания на месте.
- **`/rodosloviye/`:** живой; явная методология трёх статусов («Редакторски проверено / Интерпретация / На проверке») + «В интерактивный runtime поступает сертифицированное publishable-ядро… Незавершённые данные полного исследовательского корпуса не публикуются как установленный факт» + счётчик «Показано 3 из **154**» — **точно соответствует** моим аудитам (publishable subset 154/3056, runtime boundary PASS). Модель честности данных выдержана; противоречий с source-аудитом нет.

## 5. Кросс-дедупликация: пересечение нумерации Гилла III/IV — НЕ новая находка

Заметил на `/map/`: «Часть III: Экзегет» → `dzhon-gill-chast-4-ekzeget`, «Часть IV: Наследие» → `dzhon-gill-chast-3-nasledie`. Проверил peer-отчёт **slot3-group3** — они уже задокументировали это в точности (их таблицы строк 221–225: «I, II, III=`chast-4-ekzeget`, IV=`chast-3-nasledie`»). **Дубль, строку не завожу**; моё атлас-наблюдение — независимая корроборация их находки. (Их же тема — reading-time контрадикции Гилла; к моим не отнесена.)

## 6. Сводка новых/обновлённых пунктов

| Пункт | Статус |
|---|---|
| P9-08 mapScopes↔claims (`avraam`) | **новый**, DEFECT/OPTIONAL, P3 |
| 23 токена public-domain-russyn | подтверждение C4-12 + уточнение boundary (build-embed = final-publication поверхность) |
| Таксономия ложных срабатываний ×4 класса | вклад в negative-fixtures §20 |
| shvatim `years:-1` | INFO |
| `/map/`, `/rodosloviye/` | W1 PASS |
| Gill III/IV слаги | дубль slot3 — снят |

Неизменные границы: W4/браузер (fail-closed), тяжёлые build, locator-сверка 94 архео-claims (research-lane), `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` (supporting-only).
