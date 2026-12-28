# Волна 52 (r50) — глобальная ревалидация: Product MAIN продвинулся дважды (`fcf0510df` → `2c0a9bb7`), ОБА деплоя упали, live удерживает верифицированный релиз `67426ef82`; governed-пары целы на обоих head'ах; аттестация r47 по текущему main — STALE до успешного deploy-witness

**Evidence:** `evidence/governed-main-2c0a9bb7.txt`, `evidence/main-runs-fcf0510df-and-2c0a9bb7.txt`, `evidence/snapshot-wave52.txt`. **Observed on anchor (28.12):** Product MAIN `2c0a9bb7c91ed7cb1173c8488177877aeb79373b` (merge #2611, 11:40:38Z); live `current.json` → `67426ef82` (run 51993192221-1) при двух fetch'ах волны; PR #2525: 223 комментария, без новых; #2605 OPEN; #2575 draft, base `67426ef82` (устарел на 2 merge'а), head обновлён 28.12 16:12:45Z. AuditRepo MAIN `30478b3` (мои PR #844–#861 все влиты; remote-ветка моей сессии удалена после merge #861 — штатно).

### 1. Ревалидация контекста (ARENA_CORE_PROMPT / OPERATING_MODEL / LOCAL_EXECUTION / MULTI_WITNESS / PROTOTYPE_LOOP / CONCURRENT_EDIT — прочитаны @AuditRepo main `30478b3`)

Состояние восстановлено с удалённых refs, а не из памяти: AuditRepo origin/main `30478b3`; моя remote-ветка отсутствует (GitHub удалил после merge #861); worktree перед reset проверен на уникальность — 2 «отличающихся» файла (`verified/CLOSURE_LEDGER.md`, `verified/MASTER_BUG_MATRIX.md`) оказались отстающими от main снимками (другой агент #863 уже закрыл там `GBS-HOME-MOBILE-BRAND-CLIPPED` по Product #2611), уникального локального контента нет, reset безопасен; 1674 untracked файла чужих сессий (GOOGLE_YANDEX_API_MAX и др.) не тронуты и в коммиты не включаются. `AGENTS.md` в AuditRepo @main отсутствует (поиск по дереву — 0); действуют CORE + project DOC_MAP/WORK_QUEUE. Моя роль по CORE §2 — независимый reviewer/auditor, не второй writer в Product; запись только в свою AuditRepo-лейну (incoming + REGISTER, CONCURRENT_EDIT §1/§5).

### 2. Дельта MAIN ×2 и governed (verified-source)

`67426ef82` →(89 коммитов/56 файлов, r49)→ `fcf0510df` →(**+16 коммитов/9 файлов**)→ `2c0a9bb7`: home-brand фикс #2611 (`HomePageChromeStyles.astro`, `index.astro`, home-контракт), owner-reference документы (наш Gill PNG + md), adversarial lab-скрипты. **Governed-файлы ни в одной из дельт не тронуты** (compare files-списки), пересчёт @`2c0a9bb7`: css md5[:8]=`dc88e38e` == sw литерал; argon `df763beb…` (155948B) == MANIFEST; preview `705e20db…` (156584B) == MANIFEST. Reader-код кампании цел в текущем main.

### 3. Оба деплоя новых main упали; live не затронут (verified-live + workflow-идентичность; причина НЕ установлена)

- @`fcf0510df`: runs **62 = 9 success / 51 skipped / 2 failure**; failures — Deploy to GitHub Pages attempt 1 (run 52272290174) и Source Link Audit (52280591999). Падающие check-runs: `source-links` и **`Promote exact readiness candidate`** (output title/summary пусты).
- @`2c0a9bb7`: runs **99 = 29 success / 65 skipped / 3 failure / 1 cancelled** (+1 queued на снапшоте); failures — Deploy attempt 1 (52287415286), Secret scanning (52297692706), Dependency Security (52306975619).
- Live `current.json` при обоих fetch'ах волны 52 → `67426ef82`, digest `sha256:730c0d05…`: **production обслуживает верифицированный релиз r47**, main опережает live на два merge'а.
- Классификация честно ограничена: логи джобов из песочницы недоступны (egress EOF — установленный trap), check-output пуст — **root cause не установлен**, атрибутировать consent/reader-коду без evidence нельзя. Доказан lifecycle-факт: два подряд promotion-failure на main после consent-интеграции; минимальное действие владельца/MAX — диагностика run 52272290174 / 52287415286 в Actions с доступом к логам (какой шаг `Promote exact readiness candidate` падает и почему), затем re-run/фикс. Пока деплой не зелёный, release-статус нового main = красный hard gate, не PASS.

### 4. Freshness: аттестация r47 понижена до исторической (OPERATING_MODEL «Terminal attestation»)

r47 фиксировала «цель кампании достигнута, MAIN верифицирован» на anchor `67426ef82` — это было истинно и остаётся истинным как исторический снимок (код в main, релиз live, governed целы — §2/§3). По каноническим freshness-правилам материальные события после аттестации (main продвинулся ×2, deploy gate красный ×2) делают её **STALE как current admission witness для текущего main**: цитировать r47 как доказательство здоровья `2c0a9bb7` нельзя. Текущий статус разнесён честно: CODE/evidence кампании — intact; DEPLOY текущего main — FAIL×2, причина UNKNOWN; LIVE — verified на `67426ef82`.

### 5. Ревизия накопленной работы (§3 директивы) и открытые пункты

- **В MAIN влито:** все мои волны (AuditRepo PR #844–#861; remote-ветка сессии удалена штатно после последнего merge).
- **Реализовано другими:** gen8-фиксы, consent-интеграция `#2561`, home-brand #2611 (независимый reverify arena-b9b667e8, уже в матрице #863), publication-verification владельца.
- **Ждёт интеграции от меня:** ничего.
- **Superseded:** «#2604 OPEN» (r45/r46 — исправлено r47); «r47 MAIN-аттестация как current» — понижена §4 этой волны.
- **Реальные открытые проблемы:** (а) 2× deploy-failure на Product main — нужен owner/MAX с логами; (б) #2605 OPEN — закрывает владелец; (в) регистр CAPS — решения нет; (г) #2575 на stale base `67426ef82`, head от 28.12 16:12Z — его интегратору потребуется rebase + повторная integration-проверка при merge (как r47, но на новом base).
- **Внешние блокеры аудитора:** Product write 403 (кроме создания issue); hosted-логи EOF; sandbox Node 22.22.3 < 22.23.4; нет браузеров. Gmail адресный поиск — только dependabot, owner-решений нет.

### 6. Метод и следующий шаг

READ-ONLY API-first (LOCAL_EXECUTION §1.1): canonical docs @main, refs/divergence, compare ×2, paginated runs/check-runs tallies обоих head'ов, governed-пересчёт @`2c0a9bb7`, live fetch ×2, адресный Gmail. Следующий пакет — по событию: успешный деплой нового main (pointer move → provenance + governed/live reverify) либо merge #2575 (integration-проверка на его base). До тех пор — мониторинг по «ПРОДОЛЖАЙ» без дублирующих rewrites (CORE §5).


### 7. Постскриптум волны (append-only): main двинулся ещё раз, пока собирался пакет

На момент сборки (28.12 ~16:41–16:50Z) Product MAIN продвинулся третьим merge'ом: **`475e575d3`** (merge #2610, +10 коммитов/7 файлов от `2c0a9bb7`: konfessii 3D asset-revision sync, legacy-reference inventory контракты, REFERENCE_TRANSFER_POLICY; evidence `evidence/addendum-main-475e575d3.txt`). Governed/reader файлы дельтой не тронуты — пары целы по наследованию от пересчёта §2. Runs @нового head на снапшоте: 13 = 5 success / 2 skipped / **0 failure**, Deploy run 52339319830 **queued** (attempt 1) — третья попытка деплоя исходом ещё не известна. Live fetch №3 за волну: pointer по-прежнему `67426ef82`. Выводы §3–§4 неизменны: CODE intact / DEPLOY pending (после ×2 failure) / LIVE verified@67426ef82; исход третьей попытки — следующей волной.
