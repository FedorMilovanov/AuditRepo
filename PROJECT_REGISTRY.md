# Project Registry

Список проектов, для которых AuditRepo накапливает мультиагентные аудиты и evidence.

Registry хранит только стабильную ориентацию. Текущие source HEAD, deploy SHA, counts, открытые PR и выбранные repair lanes живут в соответствующих source-репозиториях и project-scoped документах, а не дублируются здесь.

Для многоразовых инструкций и инструментов Arena начните с [README.md](README.md) → [Environment & Capability Guide](references/ARENA_AGENT_MASTER_PROMPT.md) §5.2 → [Capability Matrix](references/CAPABILITY_MATRIX.md). W17 добавил такие же минимальные ссылки в каждый `projects/*/DOC_MAP.md`; полные инструкции в проекты не копируются.

## Projects

| Project folder | Source repo | Status | Start here |
|---|---|---|---|
| `projects/auditrepo/` | `FedorMilovanov/AuditRepo` | **active** | [`DOC_MAP.md`](projects/auditrepo/DOC_MAP.md) |
| `projects/video-channel-manager/` | `FedorMilovanov/video-channel-manager` | **active** | [DOC_MAP.md](projects/video-channel-manager/DOC_MAP.md) · [MASTER BUG MATRIX](projects/video-channel-manager/verified/MASTER_BUG_MATRIX.md) |
| `projects/mp3telegrambot/` | `FedorMilovanov/mp3telegrambot` | **active** | [`DOC_MAP.md`](projects/mp3telegrambot/DOC_MAP.md) |
| `projects/gb-is-my-strength/` | `FedorMilovanov/gb-is-my-strength` | **active** | [`DOC_MAP.md`](projects/gb-is-my-strength/DOC_MAP.md) |
| `projects/the-legendary-poet/` | `FedorMilovanov/TheLegendaryPoet` | **active** | [`DOC_MAP.md`](projects/the-legendary-poet/DOC_MAP.md) |
| `projects/milovi-cake/` | `FedorMilovanov/Milovi_Cake` | **active** | [`DOC_MAP.md`](projects/milovi-cake/DOC_MAP.md) |
| `projects/milovi-school/` | `FedorMilovanov/Milovi_School` | **active** | [`DOC_MAP.md`](projects/milovi-school/DOC_MAP.md) |
| `projects/bible-bot/` | `FedorMilovanov/bible-bot` | **active** | [`DOC_MAP.md`](projects/bible-bot/DOC_MAP.md) |
| `projects/deep-movie-review/` | `FedorMilovanov/DeepMovieReview` | **active** | [DOC_MAP.md](projects/deep-movie-review/DOC_MAP.md) · [MASTER BUG MATRIX](projects/deep-movie-review/verified/MASTER_BUG_MATRIX.md) |
| `projects/code-audit/` | `3stoneBrother/code-audit` | `paused` | [`DOC_MAP.md`](projects/code-audit/DOC_MAP.md) |

## Cross-cutting product audit

- [OpenAI product audit and support cases](projects/openai-audit/DOC_MAP.md) — public-safe evidence navigation; external product, not an engineering repair lane. Instant autonomy remains in PromptRepo.

## Status glossary

- `active` — AuditRepo принимает новые проходы, verification waves и closures;
- `intake-only` — есть сырые отчёты, но нет устойчивого synthesis;
- `synthesizing` — выполняется пакетная дедупликация/root-cause analysis;
- `paused` — evidence сохраняется, активная работа временно не выбрана;
- `archived` — проект больше не ведётся активно, история сохранена.

Статус проекта не меняется автоматически из-за движения source HEAD.

## Adding a project

```bash
python3 scripts/scaffold_project.py <project-folder> --source-repo <owner/repo> [--production-url <url>]
```

После создания проект должен объяснить:

- где лежит raw intake;
- где active backlog;
- где system themes;
- где optional work queue;
- какой build/runtime context важен для предотвращения ложных findings.
