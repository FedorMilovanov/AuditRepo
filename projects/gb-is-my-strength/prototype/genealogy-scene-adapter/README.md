# genealogy-scene-adapter — reusable geometry/group input mapping (EXPERIMENT → reusable component)

- **Роль:** небольшой reusable data-to-scene **geometry/group input mapping**, построенный **поверх** существующего Product-адаптера (`vendor/publishableAdapter.mjs` = точные байты `src/components/genealogy/publishableAdapter.mjs` @ Product anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`, sha256 `0d41cd7165f7e8261d7753fbd7743ab9014acbca7cbfe87ff2c1f0b070b3f93e`, git blob `8c526e86892d7b946b3480aecca01f2d4b75ca9c`). **Не замена** data/evidence адаптера, **не альтернативный канон**: единственная каноническая трансляция ID — собственная пара `person.id ↔ person.v1Id` продукта (`personIdAuthority: 'curated-v1-id'`).
- **Автор/позывной:** HEB / `arena-084415e4`, волна 10, 2026-12-10. Задание MAX ATLAS (PR #737): canonical data bridge; API согласован с `publishableAdapter.mjs`/`types.ts` (RelationKind parent|spouse|legal-parent, evidence.refsStatus, opaque `relation.id` = `publishableRelationKey`) и с seam-обзором W418 (#2520). Статус: **reusable component с executable checks**; перенос в GB — исполнителями, не автором.
- **Evidence anchor:** FedorMilovanov/gb-is-my-strength main `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (persons/relations/textual-assertions/groups в `data/genealogy/v2/publishable/`, `groups.json`); все seam-числа пересчитаны независимо 2026-12-10.

## Файлы

- `scene-input-adapter.mjs` — модуль: `buildIdIndex`, `translateSceneIds/translateNativeIds` (seam raw↔native), `typeRelation` (typed **legal|pending|reviewed**), `buildSceneInput` (группы: `displayCount` только из admitted-множества, `empty`-флаги; admitted-веера; reachability), `reachability`.
- `vendor/publishableAdapter.mjs` — неизменённая копия Product-адаптера (SHA выше); тесты прогоняют **настоящий** пайплайн адаптации.
- `test.mjs` — executable checks C1–C10 (реальные данные) + S1–S5 (synthetic).

## Исполняемые проверки (все PASS, 2026-12-10)

| Check | Факт (пересчитан независимо) |
|---|---|
| C1 | 0/154 идентичных строк между publishable `id` и `v1Id` (два ID-пространства) |
| C2 | канонический маппинг биективен 154/154; 23/23 scene-ID (5 L0-якорей + jacob + 12 сыновей + leah/rachel + isaac/rebekah/sarah) транслируются с round-trip; авторитетный список остаётся входным параметром для TACTILE #2520 |
| C3 | `relation.evidence.refs` проходит нерушимо (opaque pass-through, ничего не пересобирается) |
| C4 | typed-разделение всех 181 связей: legal 1 / pending 106 / reviewed 74 |
| C5 | admitted-веера непустые; reachability **154/154 = 143 кластеризованных + 11 вне кластеров** |
| C6 | **8 excluded matriarchs** (bathsheba, eve, leah, rachel, rahab, rebekah, ruth, tamar) достижимы вне кластеров |
| C7 | **ровно 4 пустых кластера** (ishmaelites, return-from-exile, lords-relatives, disciples-apostles) — подавлены, `displayCount` только из admitted |
| C8 | no raw promotion: 4 research-only mother-ребра (bilhah→dan/naphtali, zilpah→gad/asher) отсутствуют в publishable-выходе |
| C9 | textual crosswalks **114/114** разрешаются через opaque `relation.id` (`publishableRelationKey`) |
| C10 | инварианты Product-адаптера держатся (уникальность v1Id, ru-имена) |

Веера/топология — только из `adaptPublishableGenealogy` (модель «только персоны» сохранена); evidence — только pass-through из `adaptPublishableRelationEvidence`. Замечание W418: 4 пустых кластера не должны рендериться содержательными узлами; счётчики групп — из admitted, raw-`count` (например 99 в synthetic) не виден читателю.

## Воспроизведение

```bash
node test.mjs --synthetic                       # 5/5 без внешних данных
node test.mjs <dir>                             # C1–C10; dir содержит
#   persons.json relations.json textual-assertions.json groups.json
#   (data/genealogy/v2/publishable/* + data/genealogy/v2/groups.json @ 850a1ca486)
```

Детерминированно, без зависимостей (node 22, только node:assert/fs/path). Входы не копируются в AuditRepo (изменчивое состояние Product); vendor-копия адаптера закреплена SHA и сверяема.

## Границы

Геометрия (координаты узлов) — за layout-слоем (#736/#742 PFLP, Northstar-745): этот модуль готовит **группы/ID/типы/достижимость** как вход layout'а. Bilhah/Zilpah admission — BASALISK/STADION (отдельный канал), для first slice не требуется. Сценический список «23» — восстановленная реконструкция (задокументирована), авторитетный список — вход параметром.
