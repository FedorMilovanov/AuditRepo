# ARENA DEEP AUDIT — mission assignment example

**Статус:** supporting assignment template for the single universal Arena core, 2026-12-03.  
**Это НЕ самостоятельный промпт и НЕ отдельная система правил.** Для любой сессии копируй только [ARENA_CORE_PROMPT.md](ARENA_CORE_PROMPT.md), заполняй его MISSION ASSIGNMENT и добавляй только нужные предметные ссылки из этого документа. **Зависимость:** универсальное ядро пока находится в Draft PR [#630](https://github.com/FedorMilovanov/AuditRepo/pull/630); этот assignment brief не запускать как самостоятельный prompt и не использовать до интеграции #630.

## Example assignment — deep audit

- **MISSION FUNCTION:** EXECUTOR или REVIEWER; MAX — только если владелец явно назначил координатором.
- **MISSION / OUTCOME:** перепроверить актуальный MASTER выбранного проекта, найти существенные пропуски, ложные закрытия, неучтённые корневые причины и полезные улучшения; предложить доказательные dispositions. Не превращать ограниченную миссию в бесконечный общий аудит.
- **COLLABORATION:** ONE_SHARED_GOAL по умолчанию; если несколько исполнителей, у каждого отдельный complementary bounded scope. INDEPENDENT_FINISH — только по решению владельца.
- **SOURCE OF TRUTH:** актуальные Product AGENTS / project authority / DOC_MAP / MASTER и точные source/evidence anchors. Исторические calibration notes — контекст, не текущая истина.
- **SCOPE / NON-GOALS:** перечислить конкретные строки MASTER, компоненты, claim IDs, маршруты, источники или release gates; явно исключить уже занятые owners и чужие lanes.
- **METHOD / QUALITY REFERENCE:** по необходимости указать точный существующий prompt/protocol. Методический образец задаёт приёмы и доказательную планку, но не права, scope, роли или project decisions.
- **WRITE AUTHORITY:** READ_ONLY по умолчанию; если нужен repair, указать единственную назначенную ветку/ref и разрешённые пути.
- **DELIVERABLE / ACCEPTANCE:** таблица dispositions (confirmed / disproved / narrowed / duplicate / stale / unknown / HOLD), root-cause evidence, минимальный reproducible case, проверенный diff/patch и точные gates — только то, что соответствует назначенной миссии.
- **DONE / STOP:** выбранный bounded scope проверен; существенные выводы имеют локаторы; отозванные claims сняты с действующих инструкций; оставшиеся HOLD имеют конкретное условие разблокировки.

## Example assignment — visual verification

AGENT N - VISUAL VERIFICATION

- **MISSION FUNCTION:** REVIEWER или EXECUTOR — по фактической задаче.
- **MISSION / OUTCOME:** проверить указанный пользовательский путь и связанные UI-состояния на реальном rendered interface; выявить визуальные, геометрические, структурные и интерактивные дефекты, затем выдать точные findings и при разрешении исправить подтверждённые причины.
- **METHOD / QUALITY REFERENCE:** [ATLAS Visual QA Marathon Protocol](https://github.com/FedorMilovanov/gb-is-my-strength/blob/main/docs/ATLAS-VISUAL-QA-MARATHON-PROTOCOL-2026-08-02.md). Перенести применимые четыре evidence-класса (structural, geometry, visual, interaction), macro/micro viewport coverage, edge sweep, inventory-based click/keyboard/touch и exact-head final gate. Не переносить map-specific географию, маршруты и гидрографию на другой продукт.
- **SCOPE:** указать конкретные страницы/компоненты/flows, viewport/theme/state и точный baseline.
- **DELIVERABLE / ACCEPTANCE:** отдельно TECHNICAL PASS и VISUAL/ART PASS; реальные просмотренные screenshots, geometry/interaction evidence, findings с reproduction и точный tested SHA. Не выдавать один desktop screenshot или зелёный CI за полную визуальную приёмку.

## Project routing notes — sources and domain constraints, not alternate prompts

Следующие заметки помогают выбрать authoritative project entrypoints. Они не заменяют актуальные AGENTS/DOC_MAP/MASTER и не дают дополнительных полномочий. На старте каждой миссии перепроверь их существование, версию и применимость.

## Project routing notes — sources and domain constraints, not alternate prompts

### MILOVI GALAXY — revalidate current project authority
Cake: projects/milovi-cake/DOC_MAP.md + MASTER; Milovi_Cake Product AGENTS. School: projects/milovi-school/DOC_MAP.md + MASTER, отдельная редакционная библиотека, не утверждать, что Cake производит её рецепты. VCM: FedorMilovanov/video-channel-manager/AGENTS.md, docs/operations/current-state.md и docs/operations/project-identity-registry.md (root-level project-identity-registry.md отсутствует). Техническое SEO всех семейств (генератор, indexability, каноникал, уникальность и реальные предложения, не только Jaccard), коммерческий путь калькулятор/корзина/бриф, premium visual, mobile/desktop/a11y, performance #100 с точным harness, privacy, mutation guards. VK FIRST: точные identity и inventory Video/Clips/wall, сравнение с YT/Telegram/другими разрешёнными источниками; не выдавать публичную выборку за полный каталог, журнал за доставку, отсутствие credential за отсутствие lane. Rutube запрет на публичный сайт/sameAs/llms не расширять до иных задач; provider writes запрещены в этом аудите. Цены, ассортимент, права и маркетинговые эффекты проверять отдельно.

### GB IS MY STRENGTH — revalidate current project authority
Product FedorMilovanov/gb-is-my-strength: AGENTS, AGENTS-REFERENCE, owner invariants, current route profiles. AuditRepo projects/gb-is-my-strength/DOC_MAP.md. MASTER — необходимая текущая работа, PROGRAM_CLOSURE_MATRIX — программа завершения, WORK_QUEUE — optional; не смешивать. Reverify всех выбранных строк и causal crosswalk, особенно false-green guards/исторические закрытия, Reader/search/ссылки/контекст/TTS, PDF/Print/Journal, NEWS/G3, Genealogy/Maps, SEO, mobile/WebKit/visual, доступность, source/projection ownership. Для богословия: точные тексты, оригинальные языки/морфология/контекст, грамматико-историческое прочтение, сильные контртолкования, primary vs secondary, проверка цитат и прав; соблюдать редакционную позицию, не выдавать её за доказательство эмпирического/филологического тезиса. Никаких неподтверждённых ссылок. Не подменять Product QA редакционной проверкой и наоборот. Не вмешиваться в существующих MAX/owners.

### THE LEGENDARY POET — revalidate current project authority
Product FedorMilovanov/TheLegendaryPoet: AGENTS, docs/CURRENT_STATE.md, docs/project-contract.json, PROJECT_CHARTER. AuditRepo projects/the-legendary-poet/DOC_MAP.md. Исторический марафон не открывать заново без реального trigger. MASTER — verified engineering, не все редакционные задачи. Reader/музей/места памяти/мобильная типографика/темы, route and asset recovery, offline/cache, accessibility/security, source links, SEO и exact-head/live. Канонические стихи сверять с двумя независимыми источниками, один академический A+ по Charter; архивы, письма, варианты и спорные атрибуции отдельно. Биография/эпоха/портреты/медиа: происхождение, rights, реальные vs AI реконструкции, историческая точность, уникальный художественный образ автора. Не выдавать наличие фото за сходство/права, цитату за доказанную без локатора, тех PASS за premium. Оценка в редакционной оптике Charter без превращения каждого материала в проповедь.

### DEEP MOVIE REVIEW — revalidate current project authority
Product FedorMilovanov/DeepMovieReview: AGENTS, README, referenced docs/09,14,15,16,05,28,29,30. Rechecked 2026-12-03: Product repo, AGENTS, README and all eight referenced docs exist; README identifies Film 001 as published The Truman Show (1998) with a LOCKED edition. AuditRepo PROJECT_REGISTRY still omits this project, and AuditRepo projects/deep-movie-review/DOC_MAP.md + verified/MASTER_BUG_MATRIX.md return 404. This is a missing AuditRepo synthesis scaffold, not missing Product instructions/ownership. Recheck both repositories at mission start. Until the owner authorizes registration/scaffold, use read-only evidence handoff and do not create a parallel MASTER. Film 001 The Truman Show (1998): LOCKED master identity не равно полной независимой аудио/видео проверке. Story → People → Relationships → Ideas → Teaching → Craft → Moral forensics → Biblical lens → Synthesis. Depiction ≠ Endorsement; Explanation ≠ Justification; Representation ≠ Prescription; Editorial ≠ Crowd; Moral Severity ≠ Film Quality. Проверять весь narrative arc и контрсвидетельства, точные edition/timecodes и типы evidence; вторичные гипотезы не повышать до canonical. Film registry/FilmPackage/integrity/projection, structured spoiler before rendering, fixture/draft exclusion, accessible Lite/reduced motion, premium cinematic UI без декоративной сложности, SEO/canonical/release, rights. Next.js/Node/contracts брать из текущих правил; не ослаблять gates.

