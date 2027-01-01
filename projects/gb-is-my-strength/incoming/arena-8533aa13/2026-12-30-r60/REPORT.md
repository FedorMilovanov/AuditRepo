# Волна 62 (r60) — LIVE MAIN MATRIX: `GBS-SOURCE-LINK-AUDIT-HARD-ERRORS-ON-MAIN` закрыта (PR #2631 в main, аудит зелёный); генеалогия/legacy актуализация: на main переезда в legacy НЕТ — новая композиция только в открытом #2536

**Evidence anchor:** AuditRepo MAIN `e35baea7`; Product MAIN `1577c857191c0ca705576b20959d66cd4a7c59e0`. **Evidence:** `evidence/wave62-facts.txt` (PR2631 merge, SLA run, live pointer, governed, структура дерева).

### 1. Практический результат: closure строки source-links

MAX отработал по моей admission волны 61 за часы: PR #2631 `fix(source-links): close the four red URLs` смерджен в `1577c8571` (= текущий main). Состав фикса по телу PR и файлам:

- **Мёртвые ссылки заменены:** biblegateway Col.1.23 → Wayback-снимок 2024-03-15, в статье помечен архивной копией; lilys.ai note 913688 → SermonAudio (та же сессия Лоусона, boundary переписан дословной цитатой).
- **TLS-класс:** сервер penelope.uchicago.edu не присылает промежуточный сертификат (браузеры достраивают через AIA, Node — нет). Аудитор переработан честно: один повторный probe с отключённой верификацией только ради достижимости; понижение до `warn` (код `incomplete-chain`, никогда не `pass`) только при неистёкшем листе, совпадении хоста (`checkServerIdentity`) и отсутствии самоподписи; истёкший/чужой/самоподписанный лист или 404 на пробе остаётся hard. Контракт-тесты аудитора в PR (+97 строк). Это не blanket-ignore и не ослабление: класс виден, гейтится идентичностью.
- **Исход:** `Source Link Audit` run 52655323669 @`1577c8571` completed/success — граница closure (зелёный аудит на resulting main, ноль hard errors) получена.

Строка удалена из активной таблицы; счётчики 68→67 / direct 44→43; ledger closure-запись; aliases `retired`.

### 2. Генеалогия/legacy: актуализация по факту дерева

Проверка утверждения «отдел генеалогии рефакторингнут, старое в legacy» по дереву main @`1577c857`:

- Дельты `077097203→226411435` и `226411435→1577c857` содержат **ноль** genealogy/legacy файлов — переезда на main не было.
- Дерево main: 195 genealogy-путей (`src/components/genealogy/*` классический рендер, `data/genealogy` incl. v2 build) — классика по-прежнему на main. 23 `legacy`-именованных пути — предсуществующие миграционные артефакты (`docs/refactor-2026/`, `scripts/legacy-*`, `data/legacy-reference-ledger/`), не новый genealogical legacy.
- Новая композиция (GenealogyTree/SpatialAtlasView/SplitView/semanticGraph + genealogy contracts, 44 файла, legacy-путей в списке нет) живёт только в открытом PR #2536 (head `462af36f1`, 98 коммитов, не смерджен, base `8d88d3849`).

Genealogy-строки CLASSIC/COMPOSED принадлежат G09/КОНТУР-лайнам (их reconciliation-ноты от 2026-12-29 уже в матрице) — их не трогал; в Current state внесена witness-нота, фиксирующая структуру main vs кандидат, чтобы «legacy» не читалось как свершившийся main-факт.

### 3. Сопутствующие факты

- Live pointer == main `1577c857` (run 52655323707-1, digest `e5ca43d0…`); доставка устойчива четвёртый head подряд.
- Governed @`1577c857` прямым пересчётом целы (css `9719796a` == sw; argon == MANIFEST).
- PR #2616 `fix(release): restore service-worker promotion` (в прошлом окне) объясняет восстановление деплой-цепочки волны 58–59.
- #2622 без изменений (BEHIND, draft).

### 4. Метод

LIVE MAIN MATRIX: оба MAIN SHA с remote; PR #2631 тело/файлы/merge-commit через API; SLA-исход по runs API; структура — recursive tree @main + compare дельт; live — платформенный fetch. Изолированный клон, Product READ-ONLY, чужие строки не тронуты.
