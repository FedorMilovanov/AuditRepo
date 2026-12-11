# Provenance — g09-vertical-slice inputs

Все входы скопированы read-only из Product `FedorMilovanov/gb-is-my-strength` на
**main `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`** (2026-12-10) blobless sparse-клоном.
`originals/` — immutable; любая регенерация сцен делается из них.

| Файл в `originals/` | Product путь | Git blob SHA | SHA-256 содержимого |
|---|---|---|---|
| `persons.json` | `data/genealogy/v2/publishable/persons.json` | `18a746e0cec96f8f0d0f5468fc6fd23532900a65` | `573cca27f2ffce3f7f6c42561c6f6afcd68b2941a066cad4d38823753ed08022` |
| `relations.json` | `data/genealogy/v2/publishable/relations.json` | `a7a9ba0b9790b679508275c541bc1c95c7fb0fb9` | `544901b8afc6709ba0e872a5124b6bf8d6d9688f65e40b6cb0c91aecfaf8e8e2` |
| `groups.json` | `data/genealogy/v2/groups.json` | `4c03c44e2ed98632874ef01190cfb542c91bbd93` | `2dd4f1dc29f01bc266d1e962e9c0963a1bd3a625bbffc517f86bfe4782af7eba` |
| `layout-l0.json` | `data/genealogy/v2/build/layout-l0.json` | `ab042205784cc9f732c243e65fc50501e948798e` | `6e836bb55a8973c75a7211723a30a2b55fa17961e6d1966b7080753e5fabfee8` |
| `layout-l1-tribes-12.json` | `data/genealogy/v2/build/layout-l1-tribes-12.json` | `8207513b9b24cfd62ec1be8a5e82a93758f632b8` | `76d28ed2698e52119d70673fcedfdc2c65fd24d0defba4638d343e7f36559b9a` |

Права: производные данные корпуса — CC BY 4.0 (STEPBible.org / Tyndale House Cambridge,
см. Product `data/genealogy/v2/VALIDATION.md` и `meta.json`); русский Синодальный текст —
public domain; геометрия/кластеризация — проектная (CC как у Product-данных). Копии в
AuditRepo служат доказательством/входом эксперимента, не вторым источником данных.

Рендер PNG просмотра выполнялся вне репозитория (`@resvg/resvg-js`, npm, scratch /tmp) —
в репозиторий не входит; PNG не являются evidence, evidence — SVG + metrics.json.

Сверка blob SHA с пакетами коллег: arena-084415e4/2026-12-10 §1 указывает те же
`18a746e0cec9…`, `a7a9ba0b9790…`, `4c03c44e2ed9…`, `ab042205784c…`, `8207513b9b24…` —
эксперимент и их пересчёт работают на байт-в-байт тех же данных.

## Дополнение волны 3 (2026-12-10)

| Файл | Источник | SHA-256 |
|---|---|---|
| `reference/ref06-original.webp` | `docs/design-references/selected/01_genealogy_references/06_genealogiya-12-kolen-izrailevyh.webp`, Product `850a1ca48…`, blob `d39cacb9a738d…`; закреплён как визуальный эталон сравнительного листа (слот `reference/` по PROTOTYPE_LAB.md) | `837d8a8cb28558d890b9edc9dc6801d3ff2d553259a94db7df43338c699dde5d` |

Эмблемы в `research/build-g09-ref06-v2.mjs` (лев/менора/корона/древо) — RECOVER из
`scripts/genealogy-build/lib/icons.mjs` (Product `850a1ca48…`); атрибуция — в комментарии
генератора. Сравнительный лист ссылается на `reference/ref06-original.webp` относительным путём.

## Мотивация хранения originals/ (по CLEANUP_RETENTION_POLICY.md, ред. #740)

`originals/` (5 JSON, 318 КБ) остаются в Git по исключению «необходимо для
воспроизведения и сопоставления»: (а) генераторы волн 2–3 работают zero-dep именно из
этих снимков; (б) пересборка `build-atlas.mjs` доказала дрейф (47/253 массивов) —
снимки = стабильный эталон фактов; (в) чтение Product-репо из среды ограничено
(был доступен только blobless-клон) — ссылка без копии не обеспечивает воспроизведения.
Новых bulk-копий не добавляем: PNG-рендеры и временные выгрузки остаются вне Git;
REF06 (76 КБ) добавлен один — как эталон сравнения в предусмотренный структурой
лаборатории слот `reference/`.

## Дополнение волны 5 (2026-12-10)

| Файл | Product путь | Product blob SHA | Размер | SHA-256 |
|---|---|---|---:|---|
| `reference/ref09-original.webp` | `docs/design-references/selected/01_genealogy_references/09_genealogiya-semi-avraama.webp` | `9ae4e0fdddee95d76efaaec27733d26d11df2b0a` | 100 518 B | `444872cb633dd8574f764893cd36bdc92e47a77bc2e971cc58e0258d770494a1` |

Оригинал REF09 проверен визуально, не по имени; `evidence/comparison-ref09.svg` ссылается на него относительным путём `../reference/ref09-original.webp` и показывает рядом pre-change L1 и новый лабораторный кандидат. Оговорка: `@resvg/resvg-js` не декодирует webp в `<image>` — A-панель пустая в растровом resvg-превью; оригинал открыт отдельно.

Никакая копия Product данных не менялась. Волна 5 применяет уже доказанный #739/#737 отрицательный результат (8 reviewed mother edges; четыре остальных не распределять по строковым labels «Валла/Зелфа») к visual candidate; не является повторной relation-audit.

REF09 хранится как одна целевая копия (≈100 KB), необходимая для закреплённого
A/B/C-сравнения по обязательному Visual Reference Loop; это не bulk-архив и не
дублирование PNG/других экспортов.
