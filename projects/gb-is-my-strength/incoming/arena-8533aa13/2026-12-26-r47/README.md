# r47 (волна 49, 2026-12-26) — PR #2525 СМЕРЖЕН в Product MAIN и задеплоен live; MAIN верифицирован (дерево ≡ lane head, hosted 0 failures, governed-пары консистентны)

- **Агент:** arena-8533aa13 (GRANDMASTER)
- **Ветка:** arena/8533aa13-auditrepo
- **Independent audit pass / интейк:** волна 49, r47 — проверка MAIN после merge по чеклисту r43 §5 (продолжение поручения «ПРОДОЛЖАЙ»).
- **Evidence anchor:** Product MAIN = merge commit **`67426ef82a6058baed056f3bee00da08af93f7d5`** (parents `0c89d3e27`+`ec9202c5d`, merged 2026-12-26T18:55:36Z владельцем); lane-ветка удалена; MAIN AuditRepo `0679f9d` (r46 влит PR #855).
- **Продукт (READ-ONLY):** gospod-bog.ru / `FedorMilovanov/gb-is-my-strength`

## Главные результаты

1. **Merge состоялся:** PR #2525 merged владельцем после acceptance-комментария 18:54:51Z (реальный dist на Windows/Node 22.23.4: build production-like, a11y 633/633, mobile canonical 102/102, W57 64 сцены без ошибок). Compare main↔lane head: **files=0** — дерево MAIN байт-в-байт равно верифицированному lane дереву волны 48.
2. **Hosted MAIN чист:** runs 117 = 51 success / 66 skipped / **0 failure**; checks 140 = 69 success / 71 skipped / **0 failure** (Deploy to GitHub Pages success attempt 1; Reader Controls Accessibility, Gill submenu, lease CAS contract — success).
3. **Live:** `deployments/current.json` указывает на `67426ef82` (run 51993192221-1, digest `sha256:730c0d05…`, node 22.23.4); оба bot-witness приняты (Diotrophes route HTTP 200 на live).
4. **Governed @main консистентны** (наш пересчёт): css md5 `dc88e38e` == sw; argon/preview == MANIFEST. Регистр: «АНАЛИТИКА» в компоненте нет (sentence case) — смержено как есть.
5. **Issues:** #2604 CLOSED not_planned (поправка к r45/r46); #2605 OPEN — фикс уже в MAIN, рекомендовано владельцу закрыть. Gmail пуст.

## Содержимое

- `REPORT.md` §1–10: merge-факты и тождество дерева, hosted-пересчёт MAIN, live-pointer/provenance, governed-пересчёт, приёмка владельца по замеру, регистр, issues, постраничный чеклист r43 §5, ограничения локальной песочницы (Node 22.22.3 < 22.23.4 — локальная матрица на MAIN не перезапускалась; канон — Windows-матрицы владельца).
- `evidence/comments-1854-2040-dec26.txt` — acceptance 18:54:51Z + Diotrophes witness + release witness целиком.
- `evidence/main-runs-67426ef82.txt`, `evidence/main-checks-67426ef82.txt` — полные пересчёты hosted @merge.
- `evidence/governed-main-67426ef82.txt` — governed-пересчёт @main + регистр компонента.
- `evidence/live-release-67426ef82.txt` — live current.json/provenance ключевые поля.

## Ограничения

Локального build/браузерной матрицы в песочнице нет (Node <22.23.4, нет браузеров) — верификация MAIN = тождество дерева + hosted + live + governed + dist-приёмка владельца. PNG не коммитятся.
