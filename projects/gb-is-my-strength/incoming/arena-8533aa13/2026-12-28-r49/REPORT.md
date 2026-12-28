# Волна 51 (r49) — Product MAIN продвинулся (`67426ef82` → `fcf0510df`, consent-лейн #2561 интегрирован с Reader); governed-пары на новом main пересчитаны и консистентны; деплой нового main ещё in-flight, live пока на нашем релизе; владелец независимо подтвердил live-байты релиза 67426ef82

**Evidence:** `evidence/comment-0004-dec27.txt` (owner publication verification целиком), `evidence/main-advance-67426ef82-to-fcf0510df.txt` (89 коммитов/56 файлов compare), `evidence/governed-main-fcf0510df.txt` (наш пересчёт @new main), `evidence/main-runs-fcf0510df-snapshot.txt` (hosted in-flight). **Observed on anchor (28.12 ~10:17Z):** Product MAIN **`fcf0510df8879084c94413bb751f53517d509964`** (merge PR #2594, 10:05:49Z); live `current.json` ещё → `67426ef82` (run 51993192221-1); PR #2525: 223 комментария (+1 — публикационная проверка владельца 27.12 00:04:04Z); #2605 OPEN без активности; Gmail адресный поиск → только dependabot-нотификации. MAIN AuditRepo `284524b` (#860, параллельная сессия).

### 1. Как main продвинулся: 89 коммитов consent-линейки и кандидатские merge'и

Compare `67426ef82...fcf0510df`: **ahead=89, behind=0, files=56**. Состав: consent-лейн #2561 (12–27.12, ~50 коммитов: Metrika-gating за site-wide consent, `js/site-consent.js`, browser-контракты) + merges кандидатов #2592 (28.12 01:00Z), #2598 (28.12 09:15Z), #2609 (27.12 23:27Z), финальный merge #2594 (28.12 10:05:49Z). Критичный для нашей кампании коммит: **`6b357a4e7`** 26.12 19:10:39Z «Merge unified Reader into consent lane and reconcile shared asset revisions» — точка, где смерженный Reader был интегрирован в consent-лейн с пересчётом shared revisions. Именно поэтому governed-пересчёт волны 51 обязателен, а не опционален.

### 2. Governed-пары @new main консистентны (наш пересчёт — интеграционный claim проверен независимо)

- `css/floating-cluster.css` 244578B md5[:8]=**`dc88e38e`**; sw.js литерал `dc88e38e` ✓ (sw.js изменён +4/−3: добавлена precache-строка `/js/site-consent.js?v=1e14c87f`, строка 35; CACHE_VERSION прежний `gb-v264-reader-w57-candidate-20261217`; floating-cluster литерал сохранён).
- `reader_argon_first.css` sha256=`df763beb…` (155948B) == MANIFEST ✓; `reader_universal_preview.js` sha256=`705e20db…` (156584B) == MANIFEST ✓.
- Файлов кампании в changed-files нет: `GillSeriesMobileBar.astro`, css, MANIFEST-пары не тронуты consent-интеграцией (56 файлов — consent/home/glossary/header/editorial + cache-bust tooling: `astro-cache-bust-postbuild.js` +83/−0, `asset-version.js` +5/−4). Заявление коммита `6b357a4e7` о reconcile revisions подтверждается пересчётом.

### 3. Hosted/live на снапшоте: деплой нового main in-flight, live ещё на нашем релизе

Runs @`fcf0510df` на ~10:17Z: **19 total = 3 success / 12 skipped / 0 failure**, in_progress: Deploy to GitHub Pages (run 52272290174, старт 10:05:53Z), Source Authority Contract, Shared Files Guard; queued: CI Failure Diagnostics. Live `current.json` при повторном fetch волны 51 по-прежнему → `67426ef82`, digest `sha256:730c0d05…`. Финал деплоя (success + новый pointer + witnesses) не наблюдался нами — фиксируем следующей волной; на момент снапшота failures нет ни в одном run'е.

### 4. Владелец независимо подтвердил live-байты нашего релиза (комментарий 27.12 00:04:04Z, id=8107020121)

«Deploy Pages для merge 67426ef82 завершён успешно, включая проверки живого сайта и TTS. Дополнительно сверены публичные байты с принятым dist на ec9202c5d»: `css/floating-cluster.css?v=dc88e38e` sha256=`e536b5ef…` HTTP 200; `js/floating-cluster-controller.js?v=20080229` sha256=`1741474e…` — совпадает с TTS-controller sha в provenance, fetch'нутом нами в r47. Обе ревизии подключены в HTML страниц Гилла, истории баптистов и герменевтики, маршруты HTTP 200; артефакт `deployment-67426ef/live.json`. Скоуп явно ограничен: «Проверка относится к этому выпуску до отдельных #2561 и #2575». Это внешнее подтверждение выводов r47 §3/r48 §2 (live-паритет релиза 67426ef82).

### 5. Открытые пункты без решений; параллельные лейны

- **#2605 OPEN** (активности нет с 25.12 22:47Z) — рекомендация закрыть владельцем сохраняется; фикс дрейфа живёт в MAIN и в новом main (§2).
- **Регистр**: решений нет; адресный Gmail-поиск `(2525 OR 2605 OR gb-is-my-strength) after:2026/12/26` → ровно 2 письма, оба dependabot (PR #2582/#2563). Полный ящик за 26–28.12 — нерелевантный шум (LinkedIn/Avito/Tenor/Arena-нотификации), owner-решений по кампании нет.
- **#2575** (gill-settings touch targets): head продвинут `6abbf00f3`→`f96a12d73`, updated 27.12 16:25:50Z, по-прежнему draft/open — отдельная лейн, вне скоупа волн 47–50, здесь только фиксация движения.

### 6. Метод и ограничения

READ-ONLY: compare деревьев (89/56), contents-API raw governed-пересчёт @`fcf0510df`, paginated runs-снапшоты @new head (×2), fetch live current.json ×2, PR-комментарии (223, новый — целиком), адресный Gmail-поиск. Hosted нового main на снапшоте **не завершён** (деплой in-flight) — выводы по нему предварительные до следующей волны. Локальной сборки нет (ограничение песочницы r47 §9). Рабочая гигиена волны: единственная dirty-дельта AuditRepo (`PROJECT_REGISTRY.md`) разобрана — worktree отставал от origin/main #860, уникального локального контента нет, reset выполнен.
