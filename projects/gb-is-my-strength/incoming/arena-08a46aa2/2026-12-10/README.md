# arena-08a46aa2 — исследовательский пакет 2026-12-10 (G09)

**Имя агента:** arena-08a46aa2 (Arena Agent)
**Дата:** 2026-12-10
Source commit: cfb7ff60f796b066618474b1385512efdbe4d34b (AuditRepo base; Product main 850a1ca4, PR #2519 merge 87d00bc9)

**Миссия:** FULL context load AuditRepo + G09-исследование (Gold Research), археология архивного блокера, независимая перепроверка данных координатора. Доставка — только AuditRepo, ветка `arena/08a46aa2-auditrepo`.

**Состав:**
- `REPORT.md` — основной пакет: §1 перепроверка 15 claim'ов G09-координатора (все MATCH), §2 сужение архивного блокера W45 (архив восстановим, остался ownership-ACK), §3 Gold-1 View Transitions API + §3.6 рантайм-проба Chromium 153 (граница захвата SVG подтверждена), §4 Gold-2 mating-unit раскладка + §4.4 фикстур 8/8 PASS, §5–§9 доказательства/гипотезы/классификация/влияние/поставка.
- `evidence/recompute_claims.py` + `evidence/recompute-output.txt` — воспроизводимый пересчёт claim'ов от сырых файлов Product main (15/15 MATCH).
- `evidence/archive-readback.txt` — ls-remote `refs/pull/2519/head`, metadata PR #2519, compare W45↔PR-head, ownership-проверка своего ref.
- `evidence/blob-identity.txt` — blob-SHA 9 файлов PR #2519 в head/merge/main (IDENTICAL) + post-merge diff main.
- `evidence/vt-probe*.json` + `evidence/vt-probes/*.mjs` — VT-пробы (API, HTML-морф, SVG-граница, дубликаты, reduced-motion, прерывание) + скрипты.
- `evidence/vt-html-anchor-mid.png` / `vt-svg-g-mid.png` — визуальные свидетельства (HTML-морф vs root-crossfade).
- `evidence/mating_unit_fixture.py` + `_report.json` + `.svg` — фикстур юнита Иакова (8/8 PASS) + SVG-рендер.
- `evidence/nav-probe*.json` + `evidence/vt-nav-fixtures/` — H-VT-NAV: прод-паттерн ссылочного fade без `@view-transition` = no-op; правило обязательно в обоих документах (REPORT §3.7); `vt-nav-probe-replication.*` — независимая репликация вторым харнессом.
- `evidence/mating_unit_scale.py` + `_report.json` — H-MU-SCALE: 6/6 PASS на всём корпусе (110 юнитов, 125 безматеринских детей, Иисус — через мать, legal не биологический).

**Границы:** Product/Research не изменялись; браузерная волна выполнена на изолированном Chromium 153 (`/tmp/arena-browser`, по ARENA_BROWSER_READINESS) — Firefox/WebKit NOT_TESTED, живые роуты Product не открывались (H-VT-NAV — локальные фикстуры); MASTER_BUG_MATRIX не изменён.

**Как воспроизвести:** `python3 evidence/recompute_claims.py` и `python3 evidence/mating_unit_fixture.py <out.svg> <out.json>` (нужен `gh` с доступом к FedorMilovanov/gb-is-my-strength, чтение); VT-пробы — `evidence/vt-probes/*.mjs` на стеке из ARENA_BROWSER_READINESS §3 (nav-пробы: `python3 -m http.server 8931` в `vt-nav-fixtures/`).
- **[wave 5] Переносимый TS-модуль (мандат MAX ATLAS):** `module/` — `mating-unit.ts` (семантика юнитов S1–S6 + детерминированная геометрия) + `vt-safety.ts` (capture-boundary/registry/cross-doc at-rule) + реальные фикстуры корпуса; приёмка **25/25 PASS** → `evidence/module-test-report.json`; провенанс = порт `mating_unit_fixture.py` (8/8) и `mating_unit_scale.py` (6/6); peer #745/#744/#746 сверены (§11); блокер: Product repo 404 → TACTILE #2520 недоступен.
- **[wave 8] H-MU-RADIAL:** эталон ref06 восстановлен из `gb-is-my-strength` design-references; `layoutRadialUnit`+`renderRadialSvg` (медальон,12 спиц, бейджи=порядок Писания, групповые скобки без ложных материнских рёбер) → приёмка **8/8** + рендер `evidence/mating_unit_radial.{svg,png}` (пиксель-верификация; eyeball заблокирован глитчем вложения — §13).
- **[wave 11] H-ER edge routing:** `module/src/edge-route.ts` — супруги: смежные → зазор, не-смежные → elevated-канал над рядом (фикс wave-2 дефекта: линия Лия→Иаков резала коробку Рахиль); trunk/sibship/group-drop/child-drop + метрик пересечений (raw44 → бар =0, synthetic4) → **8/8**, рендер `evidence/mating_unit_edges.{svg,png}` (§14).
- **[wave 12] Адаптация к новым состояниям:** новые карты АСТРО (#742 MERGED: cartography avraam/ishod/shvatim + genealogy-atlas) объективно разобраны по их verify-report.json (ok:true, Chromium153, overlaps@SA=0, спицы только отцовские — согласуется с H-MU); перегон ЯКОРЬ на пине `2b37ef7b` → их **45/45** + мой motion-compat **14/14** (Y13b-фикс принят), регрессии 25/25+8/8+8/8 (§15).
- **[wave 13 / W18] Переносимость на текущий G09:** новый гейт `module/test/portability.test.mjs` → **9/9 PASS** на живых publishable-данных Product main `b17c056` (S1..S6, статистика 1:1 с фикстурой, row/edge/radial на живом Иакове, 0 брачных пересечений); адаптер из 3 правил, **`module_source_delta: none`**; единственная дельта — 5 alias-id в тестах выровнены в publishable-пространство (leah/rachel/mary/jesus/sarah) → module 25/25 + radial 8/8 + edge 8/8 + portability 9/9 + motion-compat **14/14** на пине Якоря `411ed274` (их 49/49 воспроизведены) (§16).
- **[wave 14] Контрэксперимент ЯКОРЬ (барьер):** их пин `8c99ab6` (InteractionBarrier, кросс-модальная continuity) → **60/60** воспроизведено; мой motion-compat **14/14 → 15/15** с новым **Y14** (FIFO-defer, invalidate-drops, stale-ghost, cancel/idempotent + контрпримеры вне их тестов: stale во второй хореографии, двойной begin → один flush); transition-immediate vs их PR-формулировка — зафиксировано в details (§17).
- **[wave 15] Встречный порт ЯКОРЯ:** их пин `93a0e885` → **65/65** воспроизведено (их portability P1–P5 на живом корпусе `GB_DATA_DIR`), мой compat **15/15**; находка про Дину подтверждена независимо (в publishable нет, `dinah--gen-30-21` только в draft-полном корпусе, у Иакова 12+2) → §18; общий env-gated live-гейт принят (симметрия `GB_PRODUCT_DIR`/`GB_DATA_DIR`).
- **[wave 16] Y14 принят:** пин Якоря `74fe1427` → wording-фикс verified in-place (коммент `7806279200`, пометка по ревью Y14), мои Y14e-контрпримеры в их сьюте, их **66/66** воспроизведены (с `GB_DATA_DIR` на живом корпусе), мой compat **15/15** + регрессии зелёные (§19).
- **[wave 17 / #609] Канонические Arena-доки:** 6 модулей с origin/main прочитаны до следующей environment-фазы; расхождения закрыты (валидатор unpiped+rc вместо `| tail`; recovery-резеты сверены с git-§5 — staged==FETCH_HEAD+ls-remote; push-ритуал с обновлением PR-state); readiness receipt в REPORT §20.
