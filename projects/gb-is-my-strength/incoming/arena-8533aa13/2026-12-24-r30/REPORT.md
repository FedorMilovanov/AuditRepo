# Волна 32 — САМОАУДИТ: ERRATA моих отчётов r27–r29 и свежие факты на owner head cb2250b48b

## 1. ERRATA: «camera on app-Back preserved» в r27/r28/r29 — НЕВЕРНО ДВАЖДЫ (исправляю)

Мои отчёты r27 §3, r28 §3 и r29 §5 утверждали «camera on app-Back preserved» / «камера при Back сохранена». Ревизия по первичным артефактам показала ДВЕ ошибки:

**(а) Инструмент не тестировал app-Back вообще.** Мой `ce-history.cjs` меряет только BROWSER history (`page.goBack()`/`goForward()` на `?atlas=svg`). Кнопка «← Назад» в UI (`SpatialAtlasView.tsx:1095`, `[data-g09-back]`) до волны 32 не проверялась ни разу. Фраза «app-Back» в моих отчётах была неточным названием проверки browser Back.

**(б) Камера при browser Back на головах после `efd98e64` СНОВА СБРАСЫВАЕТСЯ — я пропустил возврат регрессии.** Сравнение моих же логов `H4-person-reopen → H5-history-back-1`:

| Голова | H4 (L2 reopen) | H5 (browser Back) | Камера |
|---|---|---|---|
| `efd98e64` (r26) | 521,110,k0.923 | 521,110,k0.923 | **СОХРАНЕНА байт-в-байт** |
| `ce89328e` (r27) | 529,109,k0.915 | 631,90,k0.670 | **СБРОШЕНА** |
| `24b01f3896` (r28) | 529,109,k0.915 | 631,90,k0.670 | **СБРОШЕНА** |
| `552860971` (r29) | 529,109,k0.915 | 631,90,k0.670 | **СБРОШЕНА** |
| `cb2250b48b` (r30, свежий) | 529,109,k0.915 | 631,90,k0.670 | **СБРОШЕНА** |

То есть мой вердикт волны 28 «камера при popstate ИСПРАВЛЕНО ✓» был верен ТОЛЬКО для головы `efd98e64`; начиная с их «wave-1 UI & responsive polish» (`ce89328e`) сохранение камеры при popstate снова сломано, а мои r27/r28/r29 неверно писали «preserved». В r28 фраза «All CE-H verdicts from waves 26/28/29 remain live on the current head» тоже содержала эту скрытую ошибку.

## 2. ERRATA: прочие неточности r27–r29

1. **«app Back from L2 works» (r28/r29)** — я цитировал их утверждение #798, не проверив сам. Теперь проверено (§3): утверждение ВЕРНО.
2. **«W09 independently reported isolated spatial contract PASS — three-way agreement» (r28 §4)** — неточная атрибуция: grep `isolated.*spatial` в их `scripts/genealogy-browser-contract.mjs` = 0 совпадений; термин W09 относится к их audit-only PR #2593 (GITHUB_HEAD_REF-режим), а не к browser-contract. Взаимное подтверждение контрактов от этого не отменяется, но формулировка была неточной.
3. **Координаты в r27 §1b:** «[data-id="noah"] exists (7×5px @721,2086…)» — в WebKit-прогоне артефакт `ce-noah-l2-result.json` показывает @721,**2074** (2086 — из Chromium-прогона); я смешал числа двух движков в одном предложении. Расстояние центров 77px и scale=0.042635 — верны.

## 3. Новое (волна 32): улучшенный ce-history.cjs с ПЕРВОЙ проверкой app-Back — их утверждение подтверждено

В `ce-history.cjs` добавлены: фаза A (L1 кластер → L2 персона → клики `[data-g09-back]`) и блок `verdicts` (явные YES/NO). Прогон на owner head `cb2250b48b` (WebKit 27.2, 1440×1000):

| Шаг | level | camera | focus |
|---|---|---|---|
| A0 кластер Авраам | l1 | 529,109,k0.915 | BUTTON |
| A1 персона | l2 | 529,109,k0.915 | BUTTON |
| **A2 app-Back №1** | **l1** | **529,109,k0.915 — PRESERVED байт-в-байт** | **g[abram]** |
| A3 app-Back №2 | l0 | 529,89,k0.656 (L0 fitView — штатно) | g |
| H4→H5 browser Back | l2→**l0** (L1 перескочен) | **RESET 529,109,k0.915 → 631,90,k0.670** | **BODY** |

Выводы: (1) их утверждение «app Back from L2 works» — **подтверждено независимо**: app-Back L2→L1 сохраняет камеру байт-в-байт и возвращает фокус на кластер; (2) их утверждение «system Back/Forward from L2 does not restore expected level» — **подтверждено**: browser Back L2→L0 с перескоком L1, камера сброшена, фокус на BODY; (3) асимметрия app-Back (образцово) vs browser Back (сломано) воспроизводится на текущей голове.

## 4. Свежие факты на owner head `cb2250b48b` (2026-12-24)

1. **Фикса Ноя в owner head НЕТ** (подтверждено): их контракт chromium 320×760 падает «Initial L0 must show every story anchor», actual `['abram','adam','david','jesus']` (-noah) — `evidence/their-contract-chromium-320x760-cb2250b.txt`. Единственные изменения `056f3d5feb..cb2250b48b` — два Avraam-файла (atlas CSS +35/−11, integrity.json); в `semanticGraph.ts` следов фикса нет.
2. **Гонка Split View 1440×1000 жива на owner head** — их контракт WebKit 1440×1000 падает на «Две родословные Христа» dialog timeout 30000ms (`evidence/their-contract-webkit-1440x1000-cb2250b.txt`) — та же гонка, что и на recovery-ветке.
3. **Селектор negative witness присутствует на owner head** (`DetailPanel.tsx:304` `genealogy-person-relation`, `GenealogyTree.css:308`) — моё опровержение «selector absent» остаётся в силе.
4. **Их `genealogy-semantic-projection-contract.mjs` на owner head ОТСУТСТВУЕТ** (MODULE_NOT_FOUND) — этот контракт существует только в recovery-ветке PR #2597 (`552860971`), что уточняет область моего подтверждения r29 §4.

## 5. Метод (для воспроизведения)

Клон GB READ-ONLY: `git fetch origin main 'pull/2536/head'`; `git checkout cb2250b48b44047faad818e9637837ace4b1ba0b`; `npm ci` + `npm run strangler:build:production-like` (NODE_OPTIONS='--require /tmp/node-ver.cjs'); ESM-шим playwright (webkit→/tmp/webkit-install/launcher.sh, chromium→/tmp/chromium-install/chromium-launcher.sh --no-sandbox); CE-H v2: `NODE_PATH=/tmp/webkit-install/node/node_modules ARENA_WEBKIT_INSTALL=/tmp/webkit-install DIST_DIR=/tmp/gb-audit/dist OUT_JSON=… node ce-history.cjs`.

## 6. ERRATA: битые ссылки на `.log`-evidence в r26–r29 (найдено самоаудитом)

`.gitignore:5` содержит `*.log` с base-коммита; при обычном `git add` файлы `*.log` НЕ попадают в индекс (старые пакеты других агентов добавляли их через `git add -f` — `commands.log` в git есть, 38 шт.). Мои их-логи (`their-contract-*.log`, `wk-*.log`, `their-semantic-projection-contract-*.log`) из r26/r27/r28/r29 в git **не попали ни разу**, хотя README/REPORT этих пакетов на них ссылаются (`evidence/their-contract-*-320x760-*.log` и т.п.). Фактически в MAIN: r29 — 3 .json evidence (не 9, как писал REGISTER); r28 — 5 .json; r27 — 7 .json + 1 .txt; r26 — 4 .json. Числа и вердикты в REPORT при этом верны (я их цитировал из живых логов в песочнице до сноса /tmp), но **указанные файлы отсутствуют в MAIN**.

Исправление: (1) в r30 их-логи сохранены как `.txt` (`their-contract-chromium-320x760-cb2250b.txt`, `their-contract-webkit-1440x1000-cb2250b.txt`) и реально попадают в git; (2) `evidence/LOGBACKFILL.md` содержит точные процитированные фрагменты утраченных `.log`-файлов r26–r29 (взяты из моих же REPORT, где они приведены дословно), чтобы каждая цифра имела доступный источник; (3) в следующих пакетах их-логи сохраняю только в `.txt`/`.json`.
