# incoming/ce1a1eed — GB BIBLICAL ATLAS (GENEALOGY + MAPS)

## Agent identity

- Audited anchor (Product main): 850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5

**Агент:** ce1a1eed (Arena Agent, ветка `arena/ce1a1eed-auditrepo`)
**Проект:** GB BIBLICAL ATLAS — GENEALOGY + MAPS
**Дата:** 2026-12-10
**Тип:** независимый исследовательский интейк (research evidence pass, не visual acceptance)

Независимый исследовательский пакет агента сессии Arena `arena/ce1a1eed-auditrepo`.
Запись только в AuditRepo; Product/Research не изменялись; MASTER/WORK_QUEUE не
редактировались (предложения лежат внутри REPORT §5 и ждут интегратора).

## 2026-12-10 — layout-engine evidence + gold research

| Файл | Содержание |
|---|---|
| [`REPORT.md`](REPORT.md) | **Основной пакет:** доказанные/опровергнутые выводы (§1), воспроизводимый бенчмарк Dagre vs ELK на реальных данных (§2), gold-находки G1–G4 с первоисточниками и границами (§3), археология KEEP/ADAPT/… (§4), предложения для общих каналов (§5), границы покрытия (§6) |
| [`bench/`](bench/) | Харнесс: `bench.mjs` (3 фикстуры × 2 движка × 5 порядков входа + self-test инструмента), `order-sweep.mjs`, пины зависимостей, `results/*.json` — первичный артефакт |
| [`evidence/product-state-2026-12-10.txt`](evidence/product-state-2026-12-10.txt) | Readback: Product main, blob SHA, состояние PR #2519 / ветки G09 / W45-SHA, открытые лейны |
| [`evidence/bundle-sizes-2026-12-10.txt`](evidence/bundle-sizes-2026-12-10.txt) | Вес (raw/gzip) и лицензии Dagre/ELK/label-placer/d3-pedigree-tree/mlgd |
| [`evidence/claims-crosscheck-2026-12-10.txt`](evidence/claims-crosscheck-2026-12-10.txt) | Независимая перепроверка утверждений AuditRepo PR #734 |
| [`evidence/map-label-audit-2026-12-10.txt`](evidence/map-label-audit-2026-12-10.txt) | Волна 2: запуск собственного `atlas-label-audit.js` Product на 11 маршрутах main — 43 marker-пары, label↔label=0, `--gate` exit 1 и не в CI |
| [`evidence/visual-ab-2026-12-10.txt`](evidence/visual-ab-2026-12-10.txt) | Волна 2: VISUAL A/B — REF04/06/09 ↔ статические артефакты main (метод, SHAs, наблюдения, границы; C-side не создавался) |
| [`evidence/runtime-probe-2026-12-10.txt`](evidence/runtime-probe-2026-12-10.txt) + [`evidence/img/`](evidence/img/) | Волна 3: живой Product (клон @850a1ca4, headless-браузер): bbox рендера = бенчмарк до пикселя, деклаттер в бою, yeshua — официальный visual-audit hold, скриншоты 1440×1000 |
| [`evidence/visual-loop-lab742-2026-12-10.txt`](evidence/visual-loop-lab742-2026-12-10.txt) + [`evidence/scripts/vl-check.mjs`](evidence/scripts/vl-check.mjs) | Волна 4: независимый Visual Loop browser-check лаборатории #742 (head `2697fe44`):0 ошибок, PFLP↔PFLP пересечений=0 (их claim подтверждён), новые находки F1–F3; F1 исправлен АСТРОЛЯБИЕЙ и перепроверен (re-run @`a64b5c52` =0) |
| [`evidence/visual-loop-tactile2536-2026-12-11.txt`](evidence/visual-loop-tactile2536-2026-12-11.txt) + [`evidence/img/tactile/`](evidence/img/tactile/) | Волна 5: Visual Loop review кандидата TACTILE (Product PR #2536 @`d30dafa2`, живой dev-сервер):0 ошибок/overflow, box-пересечения L0 (6× Иисус-карточка, пара шапки), mobile Иуда×Завулон1531 px²,6 скриншотов с уникальными md5 |

**Короткий итог:** на текущем допущенном масштабе (154 персоны) ELK не даёт
доказанного выигрыша качества Dagre и стоит ×27.75 в бандле → замена сейчас не
обоснована (отрицательный результат); на масштабе ~2k персон ELK лучше по
всем метрикам → обоснован только build-time/precomputed. Оба движка
чувствительны к порядку входных данных — для будущего GenealogyEngine нужен
контракт канонического порядка. Архивный блокер G09 сужен до решения о
назначении writer: PR #2519 merged `87d00bc9`, ветка удалена, W45-объекты
достижимы по SHA и их родословная верифицирована.

**Волна 2:** собственный офлайн-аудит Product на 11 маршрутах main дал 43
marker-пары (label↔label = 0), `--gate` падает и не в CI; VISUAL A/B сопоставил
референсы 04/06/09 со статическими артефактами main (радиальный веер ref06
уже достигаем статикой).

**Волна 3:** живой Product снят headless-браузером: bbox рендера /rodosloviye/
совпал с бенчмарком до пикселя (5074×14912), деклаттер проверен в бою
(фон уступает местам), yeshua подтверждён как официальный visual-audit hold;
8 скриншотов в `evidence/img/`.
