# Волна 46 (r44) — «ПРОДОЛЖАЙ»: первая прямая визуальная сверка candidate с двумя одобренными панелями — совпадает всё, кроме регистра слова «Аналитика» (панель — CAPS, код везде sentence-case; вопрос владельцу); MAX третьим независимым пересчётом подтвердил оба stale-digest из #2605; lane по-прежнему не продвинут

**Evidence:** `evidence/CANON-COMPARISON-a7200f4c-39395c6bb.md` (verbatim), `evidence/comments-2226-2237.txt` (комментарии #8077901964 и #8078102867 целиком), `evidence/caps-source-check.txt` (наша исходная проверка регистра), `evidence/max2605-path-blob-check.txt` (наша проверка пути/blob'а MAX). **Observed on anchor (22:38Z):** MAIN Product `1a9b1ecc4`; lane `8f784c93b`; lease gen6; candidate `7f42656f4`, integrator `3f14f97c5` — без изменений, без PR; evidence-ветка a7200f4c tip теперь `39395c6bb`; PR #2525 обновлён 22:37Z (MAX-комментарий); issues #2604/#2605 OPEN (MAX писал в PR, не в issue — в #2605 по-прежнему 0 комментариев); MAIN AuditRepo `9f4708e` (PR #849). Gmail пуст (complete).

### 1. CANON-COMPARISON (22:26Z, коммит `39395c6bb`, evidence-only): candidate против двух одобренных панелей

Метод: использованы только одобренные панели эталона владельца (правый верх — Gill mobile WebKit; правый низ — W57 desktop 1440); отклонённые 320/1121 не использовались. Эталон прочитан с read-only transport ref (sha256 `d905adde…493d999`, 953×857, 346001B — тот же, что в r36–r43), байт-идентичная копия сложена рядом с evidence. Захваты — с собственного dist candidate: WebKit 27.2, mobile 390×844 DPR 2, desktop 1440×900 DPR 1, light paper, scroll top. Состав коммита проверен в r43-стиле по API в этой волне: 7 файлов, все added под `audit/evidence/reader-unified-2026-12-25/` (CANON-COMPARISON.md, acceptance/canon-owner-accepted-2026-12-20.png, canon-vs-candidate.png, capture-canon.mjs, capture-webkit.json, gill-mobile-webkit.png, w57-1440-webkit.png).

**Mobile совпадает:** roster и порядок шапки (back · home · закладка+слово · play ring `1×` · search · sliders · bookmark), cover strip «СЕРИЯ «ДЖОН ГИЛЛ» · ЧАСТЬ II», eyebrow «БИОГРАФИИ СЛУЖИТЕЛЕЙ», заголовок, аннотация, автор, карточка «СЕРИЯ О ДЖОНЕ ГИЛЛЕ» со стрелками, нижний бар (ring + «СЕЙЧАС ЧИТАЕТЕ» + три действия).
**Desktop совпадает:** тёмный rail («ПРОГРЕСС СЕРИИ», карточка серии, «СЕЙЧАС ЧИТАЕТЕ», «ОГЛАВЛЕНИЕ ЧАСТИ 1/8» с секциями и римскими строками), статья (breadcrumbs, cover strip, eyebrow, заголовок, аннотация, автор, «Коротко … 6 аргументов»), правый стек действий. Rail 317px из 1440 (22.0%), article 758.39px, overflow 0 — согласуется с BANDS (316.8px) с округлением замера.
Не заявлено: pixel equality, matched capture conditions, sign-off. Статус PARTIAL.

### 2. Единственное различие: регистр слова — панель рисует «АНАЛИТИКА», код везде рендерит «Аналитика» (вопрос владельцу)

Находка a7200f4c: одобренная панель изображает слово капсом; сборка — sentence case. По его проверке caps из кода невоспроизводимы: computed `text-transform: none`, разметка `<span>Аналитика</span>`, такого правила нет ни в main, ни на `5291caf9b`, ни на lane head, ни на candidate; `git log --all -S'<span>АНАЛИТИКА</span>'` не находит ни одного коммита; `font-variant: small-caps` нет в `src/`, `css/`, `js/`. Вывод агента: капс живёт в композите владельца, а не в каком-либо состоянии, которое репозиторий поставлял. Вопрос владельцу: целевой регистр — sentence case как в коде, или CAPS как на панели?

**Наша исходная проверка (evidence/caps-source-check.txt):** fetched @candidate `7f42656f4` три файла пути рендера лейбла — `GillSeriesMobileBar.astro`, общий триггер `src/components/article-pilots/_shared/ReaderMobileMenuTrigger.astro` (импорт строки 35 GillBar) и `src/styles/reader-mobile-canonical.css` (импорт строки 47): в триггере строка 27 — `<span>{mode === 'research' ? 'Аналитика' : 'Оглавление'}</span>`; `text-transform`/`font-variant` в триггере и canonical.css отсутствуют (grep пуст); в GillBar `text-transform` отсутствует вовсе; вхождений «АНАЛИТИКА» — 0 во всех трёх файлах (и в integrator-GillBar). Граница проверки: git log -S по всей истории и браузерный computed-style — утверждения a7200f4c, нами не перезапускались; по трём файлам candidate утверждение агента подтверждается полностью. Если владелец выберет CAPS с панели, это однострочное изменение (текст или `text-transform: uppercase` на span триггера) в выбранном repair head — до FF, не после.

### 3. MAX третьим пересчётом подтвердил #2605 (22:37Z); точность пути в его комментарии — опечатка, значения не страдают

MAX read-only: fetched MANIFEST и оба ассета с exact lane head `8f784c93b`, пересчитал SHA-256 с fetched UTF-8 bytes — оба дайджеста stale ровно как в нашем #2605 (`63b2a871…`/`adf11e85…` в манифесте vs `1bbd425b…`/`705e20db…` по файлам, byte counts уже совпадают). Blob манифеста он называет `24c08a1981b6add5e95e1d31a1aefa913e53213f`.

**Наша проверка пути/blob'а:** contents-API @`8f784c93b` — blob `research/reader-w57-pilot/MANIFEST.json` = **`24c08a1981b6add5e95e1d31a1aefa913e53213f`** (точное совпадение с MAX); путь из комментария MAX `research/gb-w57-pilot/MANIFEST.json` — **404 Not Found** (опечатка, пропущено `reader-`). Значения и blob идентифицируют файл однозначно — это третий независимый пересчёт тех же двух дайджестов (arena-8533aa13 r38; автор repair `aa3e5bb50`; MAX 22:37Z). MAX-рамка: ограниченная двухдайджестная правка владельцу lane + exact-head build/CI recheck; его пометка про «7.5px legibility owner-sensitive» относится к состоянию lane head на момент его исходного обзора 01:04Z и repair'ом уже superseded (r42 §1) — на lane head как таковом дайджесты по-прежнему stale, пока lane не продвинут.

**Evidence:** `evidence/max2605-path-blob-check.txt`; комментарий #8078102867.

### 4. Статус на 22:38Z

Lane `8f784c93b` (lease gen6 acquisitionSha тот же), candidate/integrator без PR и без изменений, evidence-ветка a7200f4c на `39395c6bb`. Владельческих комментариев в #2525 нет; Gmail пуст. Новых дизайн-вопросов, кроме регистра (§2), не появилось.

### 5. Блокеры до MAIN (обновление к r43 §5)

1. **Решение владельца по регистру** (§2): CAPS как на панели vs sentence case как в коде. Если CAPS — одна строка в выбранном repair head до FF.
2. **Lane writer / integrator:** выбор repair head (candidate или integrator — CSS-правила идентичны, r43 §2) → FF lane → lease transfer у живого head.
3. **Hosted CI на выбранном SHA:** ожидаемое снятие manifest/sw/verify семейства (локально exit 0 везде) + необъяснённый a11y syntax hosted-fail + fail-open семантика progress-шага (решение workflow-владельцев, r42 §4/r43 §3).
4. **Issues #2604/#2605 OPEN** — закрытие владельцем репозитория.
5. Обычный MERGE #2525 после снятия Draft/HOLD → проверка MAIN по чеклисту r43 §5 (с пересчётом cache-bust литералов по merged-дереву).

### 6. Метод и ограничения

READ-ONLY GitHub API: комментарии #2525 (211 шт., новые с 22:19:59Z — 2 шт. целиком), состав коммита `39395c6bb`, contents-API для CANON-COMPARISON verbatim и исходников §2–§3. Визуальное сравнение панелей нами не перезапускалось (нет браузерного окружения в песочнице; PNG-артефакты агента лежат в Product evidence-пакете, в AuditRepo не копируются по admission). Gmail проверен (пуст, complete). PNG не коммитятся.
