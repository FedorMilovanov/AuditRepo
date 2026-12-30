# Волна 61 (r59) — LIVE MAIN MATRIX: admission `GBS-SOURCE-LINK-AUDIT-HARD-ERRORS-ON-MAIN` — Source Link Audit красный на main в двух прогонах подряд (2 мёртвые ссылки + 2 TLS-класса); матрица 67→68

**Evidence anchor:** AuditRepo MAIN `1da8c264`; Product MAIN `226411435dc5343749f000c1eb2e98833df13a8f`. **Evidence:** `evidence/source-link-annotations.txt` (CI annotations обоих прогонов + независимая fetch-корроборация).

### 1. Практический результат: расследование пассивного failure waves 60 → admission в матрицу

В волне 60 пассивно засвидетельствован failure `Source Link Audit` @`226411435` без атрибуции. Эта волна атрибутировала его по CI annotations (check-runs API отдаёт `source-link hard error` аннотации с URL и dist-путями):

| run | head | hard errors |
|---|---|---|
| 52553050843 | `63c832e92` | 7: nature.com ×2 + doi.org 404 (`lot-i-sodom`), biblegateway 404, lilys.ai 404, penelope.uchicago TLS ×2 |
| 52635047477 | `226411435` | 4: biblegateway 404, lilys.ai 404, penelope.uchicago TLS ×2 |

Nature/doi тройка на промежуточном head'е починены дельтой; остальные четыре персистентны. Независимая корроборация платформенным fetch: biblegateway и lilys.ai URL мертвы (fetch failed — согласуется с 404), а penelope.uchicago.edu/josephus/ant-4.html жив и отдаёт полный текст — класс `UNABLE_TO_VERIFY_LEAF_SIGNATURE` это TLS-chain verification на раннере, не смерть ссылки. Workflow: `.github/workflows/source-links.yml`, job `source-links`, `node scripts/source-link-audit.js --root dist` по production-like dist.

Предсуществующей строки на этот CI-сигнал в матрице нет (`GBS-JOURNAL-READER-SOURCE-LOCATORS-MISSING` — наличие локаторов, не живость внешних ссылок; `noopener`-граница сохранена отдельно). Внесено: direct-строка `GBS-SOURCE-LINK-AUDIT-HARD-ERRORS-ON-MAIN`, счётчики 67→68 / direct 43→44 (summary + заголовок секции, программная пересверка), датированная нота в Current state, admission-запись в CLOSURE_LEDGER. Closure boundary: зелёный `Source Link Audit` на resulting main с нулевыми hard-error annotations — без ослабления аудитора и без blanket-ignore хоста.

### 2. Заодно по первоисточникам

- Product main не двигался (`226411435`); live pointer == main (волна 60 ридбэк актуален, run 52635047473-1).
- PR #2622 без изменений: BEHIND, draft; SVG-регрессия — Reader-ланe.
- Арифметика матрицы на снапшоте перед admission: 43+3+1+20=67 (волна 60 фиксировала 42 direct — другая лайна с тех пор адмиттила ещё одну строку; мои счётчики пересчитаны от фактического MAIN).

### 3. Метод

LIVE MAIN MATRIX: оба MAIN SHA с remote; failure локализован по check-run annotations API (логи джобов недоступны, аннотации — нет); внешние URL корроборированы платформенным fetch как независимый канал; governed/pointer этой волной не пересчитывались (head не двигался с волны 60). Изолированный клон, Product READ-ONLY.
