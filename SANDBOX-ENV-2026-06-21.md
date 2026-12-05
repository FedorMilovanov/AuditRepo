> **Внимание (15.11.2026): исторический снимок, не универсальная инструкция для текущей Arena.** Ниже сохранены факты среды июля 2026 года (Debian 13, открытый egress, сохранение /tmp, apt). Эти возможности необходимо заново проверять в каждой сессии. Для ограниченной Arena Sandbox подтверждён другой вариант восстановления браузера:

### Arena Sandbox: актуальный проверенный запасной путь для Chromium

На Debian 12/x86_64 успешно запускался Chromium 153.0.8010.0 с `@sparticuz/chromium@153.0.0` и Playwright 1.64.1. Инструменты устанавливались **вне репозитория**, без изменения зависимостей:

```bash
npm install --prefix /tmp/arena-browser --no-audit --no-fund @sparticuz/chromium@153.0.0 playwright@1.64.1
```

Использовать публичный экспорт пакета, а не внутренний путь `build/index.js`. Установка с `--prefix` не добавляет модули в разрешение импортов текущего репозитория. Минимальный smoke-test из каталога установки (изолированная одноразовая среда, только локальный HTML):

```bash
(
  cd /tmp/arena-browser || exit 1
  timeout 60s node --input-type=module <<'JS'
import Chromium from '@sparticuz/chromium';
import { chromium } from 'playwright';
const executablePath = await Chromium.executablePath();
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
try {
  const page = await browser.newPage();
  await page.setContent('<title>Arena smoke</title><p>ready</p>');
  if (await page.title() !== 'Arena smoke' ||
      await page.locator('p').textContent() !== 'ready') {
    throw new Error('Chromium smoke failed');
  }
  console.log('Chromium smoke PASS', browser.version());
} finally {
  await browser.close();
}
JS
)
```

При отсутствии библиотек NSS проверить наличие `/tmp/arena-browser/node_modules/@sparticuz/chromium/bin/al2023.tar.br`; только если этот архив действительно присутствует, распаковать его (Brotli → tar) в отдельный `/tmp/arena-browser/libs` и добавить фактический каталог библиотек в `LD_LIBRARY_PATH` с сохранением прежнего значения, затем повторить smoke-test. Не копировать весь `Chromium.args`: содержит `--disable-web-security`. Патчи NSS и `LD_PRELOAD` в исторически подтверждённой конфигурации не требовались. Флаги без sandbox допустимы только в изолированной одноразовой среде, не на рабочем компьютере. Smoke-test подтверждает запуск, не продуктовую приёмку.

Не полагаться на сохранность `/tmp`, проверять запуск smoke-test. При блокировке CDN не повторять безрезультатно `playwright install`; внешние запросы подменять только адресно с явной отчётностью. Chromium не заменяет WebKit/Firefox и реальные устройства. Это **проверенный альтернативный способ**, а не требование ко всем средам, особенно не к GitHub Actions.

---

> **Ниже — исторический архив, не действующие правила Git/безопасности.** Приоритет имеют [ENGINEERING FIRST](AUDITREPO_OPERATING_MODEL.md), [RESOURCE SMART](LOCAL_EXECUTION_RESOURCE_PROTOCOL.md) и текущие правила Product. Не помещать токены в remote URL, не печатать credentials, не применять исторический пример push напрямую в main или force-push как общий рецепт. Использовать авторизованный connector/credential helper и текущую защищённую рабочую ветку.

## 🛠 ТЕХНИЧЕСКИЙ ПАСПОРТ СРЕДЫ (Verified 2026-07-04)

**Архитектура:** E2B / Firecracker microVM  
**ОС:** Debian GNU/Linux 13 (trixie)  
**Ресурсы:** 2 vCPU, ~2 GB RAM, ~22 GB Disk  
**Права:** Полный root через sudo (без пароля)  
**Сеть:** Исходящий трафик открыт, localhost доступен  
**Маркер:** `E2B_SANDBOX=true`

* * *

# ARENA SESSION MANUAL — выживание в песочнице (v9 — 2026-07-04)

## 0. ЭКСПЕРИМЕНТАЛЬНО ПРОВЕРЕНО

```
✅ Файлы СОХРАНЯЮТСЯ при падении сессии (ext4, не tmpfs)
✅ git remote СОХРАНЯЕТСЯ (токен в URL — да, в ~/.git-credentials — нет)
✅ git log/history СОХРАНЯЕТСЯ
⚠️ node_modules — НЕ сохраняется в снапшоте (исключён из персистентности); в пределах ЖИВОЙ
   песочницы остаётся, между ходами может исчезнуть. Ставь заново, не полагайся.
⚠️ npm cache (~/.npm/) — то же: исключён из снапшота (2026-12-05, расходится с записью июля).
✅ Токен в remote URL сохраняется между сессиями
❌ /tmp/ файлы НЕ сохраняются между ходами — /tmp исключён из снапшота.
   Проверено 2026-12-05: деревья, распакованные в /tmp в предыдущих ходах, к началу
   следующего отсутствуют. Правило: любой Product-тарбол распаковывать заново КАЖДЫЙ
   ход, где он нужен; никогда не ссылаться на /tmp-путь из прошлого хода.
✅ ~/.cache/ (Playwright, fontconfig) сохраняется
✅ python3, sed -i — надёжны для правок кода
❌ global git config (user.name/email) НЕ сохраняется — ставь заново
❌ ~/.git-credentials НЕ существует
❌ SSH keys НЕ сохраняются
❌ Терминальная история/aliases НЕ сохраняются
❌ Фоновые процессы НЕ сохраняются
❌ Переменные окружения НЕ сохраняются
❌ Текущая рабочая директория НЕ сохраняется
❌ npm ci/node_modules НЕ переживают если не в workspace (в workspace — да)
❌ edit_file иногда ПАДАЕТ на крупных блоках (используй sed -i или python3)
❌ read_file файлов >500KB может упасть
❌ Vision/изображения — зависит от МОДЕЛИ, не от платформы
❌ Токен в открытом чате = СКОМПРОМЕТИРОВАН
```

### ⚠️ Ловушка №2: «грязный worktree» после сброса — это призрак твоих же коммитов

**Симптом.** Начало хода: `git status` чистый по HEAD, но 2–3 файла вне твоего пакета показаны как
`M` (modified). Похоже, что кто-то правил их параллельно, и хочется либо закоммитить их, либо снести
через `git reset --hard`.

**Причина.** Песочница сбрасывает HEAD на **базовый коммит ветки**, а файлы в рабочем дереве сохраняют
**более позднее** содержимое (снапшот снимается с файлов, не с индекса). Если между базой и головой ветки
есть коммиты, менявшие эти файлы, они немедленно выглядят изменёнными — хотя это ровно то состояние,
которое уже закоммичено выше по ветке.

Проверка (2026-12-05, реальный случай):

```
git merge-base --is-ancestor <commit> <base>   # NO — коммит только на ветке
git diff --stat <base> HEAD -- <those files>   # те же 2 файла, +27/−1
```

То есть «чужая правка» = собственный коммит выше базы.

**Почему это опасно.** `git reset --hard` в этот момент не «очищает мусор», а **уничтожает работу**.
`git add -A` ещё хуже: он возвращает эти файлы в коммит, который к ним отношения не имеет.

**Безопасная последовательность (проверена):**

```bash
# 1. НЕ reset --hard. Сначала сохранить то, что «грязно»:
cp <file> /tmp/preserve_<name>          # или git stash push -- <files>
# 2. Синхронизировать на голову ветки:
git fetch -q origin && git reset --hard origin/<branch>
# 3. Вернуть, если это твоя работа и она не должна потеряться:
git stash pop                            # или сверь с /tmp/preserve_*
# 4. Убедиться, что файл совпал с тем, что уже в HEAD:
diff -q /tmp/preserve_<name> <file> && echo "identical to HEAD content"
```

Если после шага 4 содержимое **идентично** — «грязный» файл был призраком, и ничего делать не нужно.

**Правило:** перед любым `reset --hard` в песочнице — посмотри, есть ли коммиты между базой и головой,
и назови их. Призрачные `M` исчезают сами после шага 2.

### ⚠️ Главная ловушка: «новая сессия» ≠ новый разговор

Когда пользователь пишет новое сообщение (даже «продолжай») — Arena может **начать новую сессию**.  
Это 100% означает:

1. **git commit без `-c` упадет** — global git config user.name не установлен.  
   Фикс: поставь `git config user.name "..." && git config user.email "..."` в каждом репо.
2. **Путь может быть не `/home/user/work/repo`** — проверь `pwd` и `ls` сначала.
3. **Токен в remote URL живёт** — только если ты явно прописал `git remote set-url origin https://oauth2:TOKEN@github.com/...`.
4. **node_modules живы** — только если ты в той же workspace директории.
5. **Playwright бинарники живы** (в ~/.cache/).

**Правило:** каждый новый раунд → проверь `git log --oneline -1`, `git status`, `pwd` сразу.

* * *

## 1. Версии и обходные пути

| Компонент | По умолчанию | Нужно | Workaround |
|---|---|---|---|
| Node.js | 20.20.2 | 22.12.0+ (Astro 6) | `wget -q https://nodejs.org/dist/v22.12.0/node-v22.12.0-linux-x64.tar.xz -O /tmp/node22.tar.xz && tar -xf /tmp/node22.tar.xz -C /tmp/ && export PATH="/tmp/node-v22.12.0-linux-x64/bin:$PATH"` |
| npm | 10.x | 10.9.0 (с Node 22) | идёт с Node 22 |
| git global config | не установлен | user.name + email | `git config --global user.name "Arena Agent" && git config --global user.email "agent@arena.ai"` |
| git credentials | нет | токен в URL | `git remote set-url origin https://oauth2:TOKEN@github.com/owner/repo.git` |

### Speed/quality gate discipline

```
FAST loop (после мелкой правки):
  git diff --check
  npm run guard:shared-files  
  npm run data:consistency
  npm run migration:metadata:check

FULL gate (перед commit/merge/push production-impact lane):
  npm run validate:static-publication
  npm run guard:shared-files
```

**НЕ гоняй полный validate:static-publication после каждой правки** — 2 CPU/2GB RAM, Astro build жрёт ресурсы.

### CI-регрессии (факт: 7 из 8 коммитов)

**Паттерн:** Каждый агент ломает CI хотя бы раз за сессию.  
**Причина:** агенты не гоняют Playwright локально перед push.  
**Правило:** Перед push всегда запускай локальные быстрые тесты:
```bash
npm run gill:mobile-play:smoke      # ~30 сек
npm run gill:mobile-layout:audit    # ~60 сек  
```

* * *

## 1.5 Когда инструмент врёт: пять проверенных случаев (2026-12-05)

Все пять — из одной сессии аудита. В каждом я был готов опубликовать вывод, и в каждом **виноват был
инструмент, а не система**.

### 1. Проваленный grep ≠ отсутствие

```
grep -oE '.{40}8 мин.{20}' file   -> пусто   (вывод: "нет NBSP или строки нет")
grep -n "8 мин" file              -> строка 20, точное совпадение
```

`.{40}` требует 40 символов **до** совпадения. В короткой строке их нет → пусто. Это не факт о файле.

**Правило:** прежде чем записать «отсутствует», перепроверь **самым узким** шаблоном (`grep -n`, `grep -c`).
Отсутствие результата у сложного шаблона — утверждение о шаблоне, не о файле.

### 2. Литерал в исходнике может быть шаблонной строкой

```
grep -rn 'source-LAW-12' src/   -> пусто
```

Искомый элемент **есть**, но создаётся интерполяцией:

```astro
<li id={`source-${source.id}`}>
```

**Правило:** если строка собирается из частей, искать надо **префикс** (`id={\`source-`) или шаблон
(`source-\$\{`), а не готовое значение. То же для путей, форматов дат, CSS-классов с подстановкой.

### 3. Полезная нагрузка, придуманная вместо взятой из системы

Я воспроизводил чужую находку синтетическими случаями и **придумал строку сообщения**. Реальный текст
оказался другим, и мой прогон показал «находка не подтверждается» — на самом деле ошибся я.

```
придумано:  'Ignored attempt to cancel a touchstart event...'
реально:    'Viewport argument key "interactive-widget" not recognized and ignored.'
```

**Правило:** тестовые данные для проверки утверждения о системе берутся **из файлов этой системы**
(`grep` по существующим фильтрам, фикстурам, ожидаемым строкам), а не из головы. Придуманная нагрузка
проверяет воображение проверяющего.

### 4. Регэксп без якоря обвиняет лишних; с якорем — пропускает

Один предикат `^…yandex…` (якорь) и другой `interactive-widget` (без якоря) применялись к **склеенной**
строке из нескольких сообщений. Разное поведение — не случайность, а следствие привязки.

**Правило:** если проверка применяется к агрегату, задай вопрос: «что произойдёт, если рядом окажется
посторонняя ошибка?» и прогони **обе** перестановки (A+B, B+A).

### 5. Многострочный якорь в `python`-замене — хрупкий локатор

Три раза за сессию `replace(old,new)` не находил цель из-за переноса строки в документе, и я откатывался
к правке по номеру строки.

**Правило:** для длинных правок в перенесённом тексте — либо правка **по номеру строки** с проверкой
`assert` до записи, либо якорь в одну строку. После записи — `grep` на уникальный фрагмент, чтобы
подтвердить, что правка легла.

### Общий вывод

Во всех пяти случаях правильная реакция на «результат не совпал с ожиданием» — **усомниться в
инструменте, а не в системе**. Проверка, которая дала неожиданный результат, — это гипотеза о твоём
инструменте, и её надо проверить прежде, чем публиковать.

## 2. Build-mode trap (КРИТИЧНО для gb-is-my-strength)

Production-артефакт = **strangler-build**: `astro build` + `node scripts/copy-legacy-to-dist.js`.  
НЕ plain `astro build`, НЕ `npm run build`.

Проверяй на production-like dist, иначе получишь ложные «404 / файл не существует» (как C-08).

```
npm run strangler:build:production-like   # правильный продакшн-билд
```

* * *

## 3. Git survival guide

```
# Перед commit (если global config не стоит):
git -c user.name="Arena Agent" -c user.email="agent@arena.ai" commit -m "msg"

# ИЛИ один раз на репозиторий:
git config user.name "Arena Agent" && git config user.email "agent@arena.ai"

# Если push rejected — rebase:
git pull --rebase origin main && git push origin main

# Если rebase конфликт:
# 1. почини конфликт в файлах
# 2. git add <files>
# 3. GIT_EDITOR=true git rebase --continue

# Если rebase сломался и коммит уже был — не паникуй:
git rebase --abort   # отменить rebase
# или
git push --force-with-lease   # если ты уверен, что твоя версия правильная
```

* * *

## 4. Playwright

```bash
# Установка (однократно, ~114MB):
npx playwright install chromium

# Если не хватает библиотек:
sudo apt-get install -y libnspr4 libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2

# Smoke test:
node scripts/dist-smoke-audit.js --no-build --production-like
```

* * *

## 5. Что ещё важно

### 5.1 Vision/изображения
Способность видеть скриншоты зависит от **модели**, а не от платформы.  
Обходные пути: OCR (tesseract), PIL-анализ, Playwright + pixelmatch.

### 5.2 SVG / self-closing tags
```bash
grep -rn '/>' dist/ | grep -v '/>\|data:image' | head
```
Если SVG теги не самозакрывающиеся — браузер парсит неверно.

### 5.3 Токены
Токен в open chat = СКОМПРОМЕТИРОВАН.  
Как только написал токен в сообщение — он виден в истории чата и Arena может его логировать.  
Держи токен ТОЛЬКО в `git remote url` — он там живёт между сессиями.

* * *


## 📚 Historical reference (archived content)

Следующие секции были удалены из основной части для сокращения файла, но содержат полезную информацию.

### 1.8 Why some agents survive — failure taxonomy

| Failure mode | What it looks like | Likely cause | Mitigation |
|---|---|---|---|
| Context rot / drift | Agent forgets constraints, repeats failed approach | Long noisy transcript, weak compaction | Write decisions to lane reports; use FAST loop; summarize with file paths |
| Compaction loss | After summary, agent forgets active branch/lane/rules | Compaction omitted exact state | Keep AGENTS.md, WORK_MODES.md, lane reports as durable memory; commit before breaks |
| Zombie/stalled tool call | Spinner continues, no output | Missing tool timeout or hung subprocess | bash timeouts, avoid long background jobs, verify output files |
| Subagent black hole | Parent waits forever | Subagent lifecycle bug, no output contract | Sequential work preferred; require output files; don't spawn many background agents |
| Resource/OOM kill | Process killed during Astro/build/browser install | 2 CPU / ~2 GB RAM, parallel builds | Don't parallelize Astro builds; FAST loop before FULL gate |
| Tool-output bloat | Context fills with huge logs | Reading giant files into chat | grep/sed targeted slices; write analysis to files |
| Environment reset | Node 20, dist missing, browser missing | PATH not persistent, ephemeral dirs | Prefix Node commands; run npm ci; document environment |
| Git/worktree confusion | Agent edits wrong branch | Missing git status, stale worktrees | Start with git fetch, git status, git worktree list |
| Over-broad prompt | Agent tries to fix everything and trips shared files | No lane scope, no forbidden files list | WORK_MODES, LANE_LOCK_POLICY, migration matrix |
| Model/runtime variance | One model works for hours, another fails quickly | Different context handling, tool-call reliability | Keep state in files so weaker agents recover |

### 1.9 Arena coding polish — 30 operational rules (shortlist)

**Топ-10 для выживания в Arena:**
1. Start every turn with `git status --short --branch` when changes exist.
2. Run `git fetch --all --prune` before lane/merge/conflict decisions.
3. Never rely on `export` persisting; prefix Node with `PATH=/tmp/node-v22.12.0-linux-x64/bin:$PATH`.
4. Use `npm ci` in fresh sessions, NOT `npm install`.
5. Use FAST loop during iteration; reserve FULL gate for release barrier.
6. Do not run two Astro builds in parallel (2 CPU / ~2 GB RAM).
7. Use targeted file reads (`sed -n`, `grep`) instead of dumping large files.
8. Write long analysis to lane reports, not only the conversation.
9. Use git commits as state checkpoints after verified changes.
10. If context feels noisy, write a checkpoint to a file and continue from that file.

**Полный список:** см. `git show de5d8a4:SANDBOX-ENV-2026-06-21.md | grep -A2 '^[0-9]'` (из оригинального файла в git history).

### 1.6 External reference pass (30+ links)

Original document had 40+ verified external links documenting:
- E2B sandbox lifecycle, timeout defaults, persistence
- npm ci vs install behavior, GitHub Actions caching
- Astro v6 Node 22+ requirement
- Playwright CI caching strategies
- Git worktree multi-agent hygiene
- Codex/Claude session management and compaction

Полный список: `git show de5d8a4:SANDBOX-ENV-2026-06-21.md | sed -n '/^## 1.6/,/^## 1.7/p'`
