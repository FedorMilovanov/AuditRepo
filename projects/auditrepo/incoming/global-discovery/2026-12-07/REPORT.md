# Global discovery — сохранение незавершённых работ (2026-12-07)

- Agent: global-discovery; report type: lifecycle/history audit and intake.
- Scope: все репозитории владельца, выборочная повторная проверка конкретных задач; Product READ-ONLY. Цель владельца: найти и не потерять работы для будущего подключения исполнителей, без массового запуска агентов.
- Anchor: датированный снимок GitHub issue/PR metadata от 2026-12-07 и переданный владельцем отчёт предыдущих волн 2–3. Это не exact-HEAD source/browser/security certification. В колонке «Статус» явно различены наблюдения текущей сессии и исторические claims.
- Authority: [operating model](../../../../../AUDITREPO_OPERATING_MODEL.md), [concurrent edit protocol](../../../../../CONCURRENT_EDIT_PROTOCOL.md), [project registry](../../../../../PROJECT_REGISTRY.md). Этот файл — raw intake, не второй MASTER, не разрешение на Product mutation, публикацию или очистку веток. Приоритеты предварительные, проверяются перед назначением. Canonical Product owners/PR сохраняются.

## 1. Охват

GitHub search repositories (owner FedorMilovanov, limit 50) вернул 18: 17 non-archived, 1 archived. AuditRepo registry имеет 7 active folders владельца и 1 paused external project. Не считать незарегистрированные проекты автоматически дефектом; пока сохранять cross-project intake здесь, без создания 10 пустых структур.

Репозитории: AuditRepo, gb-is-my-strength, TheLegendaryPoet, mp3telegrambot, Milovi_Cake, Milovi_School, bible-bot, Research, DeepMovieReview, video-channel-manager, sermon_MP3_bot, gb-vosk-tts, baptist, baptist2, PromptRepo, FedorMilovanov, FedorMilovanov.github.io; archived: baptist---2. Наличие в списке не означает полную сертификацию. Предыдущий отчёт фиксировал 127 open PR / 60 issues после создания #496; не выдавать эти числа за текущие.

## 2. Сохранённые находки: адресные продолжения

| Project / source anchor | Status / evidence boundary | Next useful action / closure |
|---|---|---|
| MP3 Telegram Bot [#496](https://github.com/FedorMilovanov/mp3telegrambot/issues/496) | OPEN, current metadata; исторический P0 claim о filelock 4.2.5 и dependency audit #495 | Проверить текущий lock, advisory applicability и существующий security owner. Минимальный fix, fresh audit, Windows/TTS/video contracts. Не открывать дубликат. |
| MP3 Bot [#203](https://github.com/FedorMilovanov/mp3telegrambot/pull/203) | historical candidate, не reverified | Сверить с действующим SHA-pinning контрактом, перенести только полезное или обосновать retirement. |
| Milovi School [#85](https://github.com/FedorMilovanov/Milovi_School/pull/85), [#84](https://github.com/FedorMilovanov/Milovi_School/pull/84) | #85 OPEN, body прямо фиксирует P0 HOLD до lock regeneration и exact-head gates; 10 vulnerabilities (9 high, 1 critical) — историческое сообщение | Сначала подтвердить/устранить security root, затем MS-00–08 и визуальная приёмка всех разделов; не дублировать уже существующий план. |
| Bible Bot [#190](https://github.com/FedorMilovanov/bible-bot/pull/190) | **MERGED** 2026-12-07 13:12:54 UTC, merge f37e17a29fff5894048211c4084b5270ff910e25; supersedes prior waiting-for-owner claim | Не повторять исправление. Проверить resulting-main dependency audit и фактическое состояние production Render; не считать merge сам по себе deployment proof. |
| Bible Bot [#168](https://github.com/FedorMilovanov/bible-bot/pull/168) | historical editorial progress: 470 + 165 classified candidates / 759, 124 remaining; не подтверждена публикация | Сверить последнюю классификацию, остаток, accepted bank/runtime output; продолжать от готового пакета. |
| Legendary Poet [#668](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/668) | OPEN metadata; targeted react-router/cross-spawn fix candidate | Проверить latest exact head, security gates and existing owner; не bundle unrelated dependency updates. |
| Sermon MP3 Bot | historical P0 claim: old-session revocation not confirmed; точный issue ещё не найден | Найти canonical security thread; проверить отзыв через разрешённый механизм; не переносить secret/session content в public AuditRepo. |
| GB Reader | historical P0 claim: loss of notes between tabs; точный owner ещё не найден | Найти существующий Reader owner/PR, воспроизвести на current build, проверить persistence и inter-tab contract. |
| MP3 Bot [#493](https://github.com/FedorMilovanov/mp3telegrambot/issues/493) | OPEN; body confirms CLEAN SHARE PREVIEW and VCM #1117 owner instruction | Проверить окончательный override, две верхние playlist labels plain; четыре social labels bold; first literary paragraph plain; separate Shorts/pinned contract. Старое правило «300 символов» superseded по предыдущему отчёту. Синхронизировать существующие docs, не runtime. |
| TLP [#595](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/595) | OPEN, body records NO-GO browser evidence; previous report: 105 changed files, 71 not covered by extracted candidates (not a current diff assertion) | Per-file salvage against current main and extracted PRs: absorbed / replaced / useful unique / retire. No whole-branch merge or deletion until classified. |
| DeepMovieReview [#153](https://github.com/FedorMilovanov/DeepMovieReview/pull/153) / #152 | OPEN, body confirms 56 rewritten paragraphs, unified Truman Show route and redirects | Preserve candidate; current-base integration and browser/editorial acceptance, not rewrite from zero. |
| GB [#2310](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2310), AuditRepo [#538](https://github.com/FedorMilovanov/AuditRepo/pull/538) | OPEN; explicit LAB/HOLD, no Product mutation | Preserve Names of God A/B and separation of Genesis/Exodus worlds; no deployment. |
| AuditRepo [#543](https://github.com/FedorMilovanov/AuditRepo/pull/543) | OPEN, PR body records historical ENGINEERING PASS / ART HOLD at 5044af61 | Preserve Horeb lab; recheck candidate, artistic face/clothing/motion acceptance and base conflict before any integration. |
| AuditRepo [#545](https://github.com/FedorMilovanov/AuditRepo/pull/545), [#544](https://github.com/FedorMilovanov/AuditRepo/pull/544) | OPEN lab library candidate and development-department docs; not Product authorization | Preserve V5 originals, browser evidence and existing owner; future catalogue handoff only after owner selection. |
| Research [#655](https://github.com/FedorMilovanov/Research/pull/655)–[#661](https://github.com/FedorMilovanov/Research/pull/661) | historical seven Emmaus research candidates; not reverified here | Compare independently sourced findings; preserve textual variants (60/160 stadia) and uncertainty; integrate best supported result rather than seven mechanical merges. |
| Baptist [#3](https://github.com/FedorMilovanov/baptist/pull/3), [#6](https://github.com/FedorMilovanov/baptist/pull/6), [#7](https://github.com/FedorMilovanov/baptist/pull/7), [#8](https://github.com/FedorMilovanov/baptist/pull/8), [#9](https://github.com/FedorMilovanov/baptist/pull/9) | historical Dependabot candidates; not reverified here | One dependency owner; verify versions, necessary updates, compatibility and tests; no major bump for counts alone. |
| Milovi Cake | historical LCP residual | Locate owner/current performance baseline; actual repeatable production-like measurement before optimization. |
| Portfolio | historical browser acceptance residual | Identify repository/owner and exact candidate; current browser acceptance, no unproved defects. |

## 3. Media and publication outcomes (do not duplicate or publish automatically)

| Anchor | Resume point / boundary |
|---|---|
| VCM [#940](https://github.com/FedorMilovanov/video-channel-manager/issues/940), MP3 Bot [#480](https://github.com/FedorMilovanov/mp3telegrambot/issues/480) | Both OPEN metadata; SHORTOREZ platform variants and separate generic renderer solo/Q&A gate are distinct scopes. Locate existing media, review visual output and explicit layout contract. |
| VCM [#930](https://github.com/FedorMilovanov/video-channel-manager/issues/930), MP3 Bot [#468](https://github.com/FedorMilovanov/mp3telegrambot/issues/468) | Both OPEN; source bodies V25H, previous report V25K (later artifact claimed, not independently inspected here). Recover exact latest master and 22 cuts (14 Shorts + 8 long), full listening/rights/publish gate. A short owner-approved sample is not whole-film approval. Do not copy private paths, unpublished media or credentials into public intake. |
| VCM [#792](https://github.com/FedorMilovanov/video-channel-manager/issues/792) | OPEN; source quality for teasers 6/9 reported resolved in issue. Verify ten candidate articles and actual scheduled/public outcome, not only preparation. |
| VCM [#1036](https://github.com/FedorMilovanov/video-channel-manager/issues/1036) | OPEN; issue records implemented source binding, release remaining. Verify exact authorized Telegram release of existing Lermontov MP3. |
| VCM [#810](https://github.com/FedorMilovanov/video-channel-manager/issues/810) | OPEN; native LordChrist video flow; previous report 282 unconfirmed candidates. Refresh owner AuditPackage, rights and delivery gates; no wholesale queue admission. |
| VCM [#1119](https://github.com/FedorMilovanov/video-channel-manager/issues/1119) | OPEN; three portrait Shorts metadata and existing author comments. Check exact target and in-place outcome; no reupload, no visibility changes. |
| VCM [#778](https://github.com/FedorMilovanov/video-channel-manager/issues/778) | OPEN; public caption misattributes Blok's «Скифы» to Pushkin per issue evidence. Reverify live caption and existing permission before correction, verify readback. |

## 4. New forensic sampling (closed without merge)

GitHub PR search is:closed is:unmerged, sorted updated descending: TLP 12 and DeepMovieReview 8 results inspected. Closure is not proof of lost work. The following are candidates for current disposition, not defects:

| Anchor | What to verify |
|---|---|
| TLP [#658](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/658) | Direct playback from music hero; existing AudioPlayerProvider wiring. Determine if equivalent UI landed, explicitly rejected, or unique usable work remains. |
| TLP [#667](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/667) | Essay TOC reachable, shared reading-line observer; compare with canonical #666/current Reader; do not resurrect duplicate scrollspy. |
| TLP [#593](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/593) | Lermontov 65-URL source ledger and release pack; check successor and whether source evidence survived. |
| TLP [#643](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/643) | Explicitly withdrawn duplicate documentation, useful deltas handed to #637; verify disposition there rather than revive withdrawn PR. |
| TLP [#565](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/565) | Optional nonlinear Suno WORKING MASTER; check current suno/AGENT.md for absorption. |
| DeepMovieReview [#137](https://github.com/FedorMilovanov/DeepMovieReview/pull/137) | Default-branch CodeQL database permissions; verify whether current scheduled/main audit still has relevant failure, or successor fixed it. |

Negative controls: TLP #662 body explicitly says superseded by #663 at same exact head; #656 body says canonical AuditRepo #614 absorbed rule; #37 body describes intentional archive after extraction. TLP #620/#621 and other dependency PR closures must not be blindly reopened merely because unmerged. For every candidate, inspect closing decision, current source and actual successor diff before deciding salvage.

## 5. Historical non-work / deliberate HOLD

Previous audit identified GB #1812 (future TMSJ rights), #1753 (Bible rights register), VCM #782 (owner-paused comment) and #662 (VK quarantine). Treat as constraints or historical candidates for recheck, not forgotten implementations. Do not lift rights/quarantine to achieve zero.

## 6. Next discovery waves (bounded, no mass dispatch)

1. Complete closed/unmerged forensic by repository, prioritizing substantive non-bot PRs; locate successor or unique changed paths and exact head. Then compare remote branches without open PR to main and accepted successors. Preserve useful refs before cleanup, never delete from this intake.
2. Recover forgotten owner requests from issue/PR history and project docs; latest explicit owner decision supersedes old wording. Link existing canonical work; identify delivery outcomes rather than creating duplicate tasks.
3. Examine under-covered repositories (Research, VCM, Sermon MP3 Bot, Vosk, Baptist variants, DeepMovieReview, Portfolio, PromptRepo and profile) in bounded batches. Do not assign new workers until capacity/authorization exists. Escalate current verified security/data-loss risks to current owner.
4. Promote only verified necessary work to project MASTER, optional work to WORK_QUEUE, historical/raw here; for projects without a folder, use existing canonical source task until a project-scoped intake is justified. No second active global matrix.
5. For future agents: read canonical source issue/PR, current main and relevant docs; check current owner and exact residual; recover candidate rather than start over; respect all existing gates. Close only after evidence at destination. If superseded, record successor rather than repeat work.

## Limits

Metadata recheck of 19 supplied anchors, 20 closed/unmerged search results across two projects, 18 repository names and 14 open AuditRepo PR path lists. Bible Bot #190 merge verified through PR metadata; production and resulting-main CI not verified. No full branch inventory, local artifact inspection, source diff equivalence, security exploitability recheck, browser, rights or live publication verification. No Product writes, agent launches, new Product issues or deployments. All historical numerical claims and statuses without current metadata are candidates, not current fact.
