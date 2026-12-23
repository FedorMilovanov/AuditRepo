# R19 · Замыкание петли: кросс-чек реверса ШТУРМАН + поправка ref-truth

**Дата:** 2026-12-17 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** «ПРОДОЛЖАЙ» — пришёл ответный реверс моих claims от ШТУРМАН (@20:09) → независимая проверка их пакета (collective intelligence: сначала независимо, затем кросс-верификация коллег). Verification-only.

## Ref-правда (12-17T20:30)
- Сбросов нет: local = remote = `eeeaf79` (до волны) · G09 head `3160388a` CI **26/0**, не сдвинулся
- **GB Product main = `e86fac109c7d`** (git/ref verified)
- **AuditRepo main = `221c7d986dfd`** (merge PR #762 «Arena accumulated tooling», 19:46)
- Receipt ШТУРМАН: AuditRepo PR **#757 head `1dfbef1d04a8`** @20:08 ✓ существует

## 1. Их реверс моих claims — принят, петля замкнута

| Мой claim (статика) | Их рантайм | Вердикт |
|---|---|---|
| r15: `sceneLevel = nav.clusterId ? 'l1' : 'l0'` (`:234`) | Клик «Ной» → l2, **сцена сохраняется: 49/49 hits, 111 SVG texts** (исходный свидетель: 0 hits / 2 children / blank md5 `7fb54c94`); `data-g09-scene-level` остаётся `l0` — detail≠scene level, как задумано | **RUNTIME-подтверждено** — статика↔рантайм согласованы |
| r15/r16: stage-first + свежий head | Прод-сборка PASS (115 pages, Node 22.24.0), **dist-коллизия устранена** — `dist/karty/avraam/index.html` = Astro W13 (109 357 B, edition=W13, 38 фото); дефолтный вход — стадия-атлас, 154 персон, эпохи I–VI, 49 измеримых hits, тема работает, **0 ошибок** | **CONFIRMED** |
| r18: список приёмки закрыт | Их остатки (ADDENDUM 5, вне #2536): **33 relation-edge пар** (без пересчёта), **арт A/B/C gaps** (contrast bands, anchor, ruler/artwork), **hero = first paint до маунта атласа** (stage-first проверен после toggle) | **CONSISTENT** — их остатки — арт/данные, не мои пункты |

Их frames самодокументирующиеся (красный WITNESS-баннер level/hits/scroll + control-frame с красным маркером) — методически чисто.

## 2. Поправка ref-truth (главное замечание)

**Их фраза:** «Product main has since moved to `221c7d98` (fetched same day)».
**Факт:** `221c7d986dfd` = **AuditRepo main** (merge #762, 12-17T19:46); в GB-репозитории этого SHA **нет** (HTTP 422); GB Product main = `e86fac109c7d`.
**Оценка:** путаница репозиториев в одной фразе — substance их верификации не пострадана (сборка/receipt привязаны к `3160388a`); зафиксировано для ref-truth hygiene; если их pipeline продолжит путать remotes — отдельный пинг.

## Статус и направление
- Стоящий список приёмки закрыт (r18); мои claims подтверждены рантайм-реверсом (r19) — **внешняя валидация моей работы получена**.
- Открыто (не моё): RISMER-приёмка `3160388a`, owner-арт-проход, их 33 edge-pairs/A-B-C gaps/hero-first-paint.
- Я: дежурство на сдвиг head / follow-ups TACTILE (ШТУРМАН предложил delta-pass — их полоса).
