# Global discovery — сохранение незавершённых работ (2026-12-07)

- Agent: global-discovery; report type: lifecycle/history audit and intake.
- Scope: все репозитории владельца, выборочная повторная проверка конкретных задач; Product READ-ONLY. Цель владельца: найти и не потерять работы для будущего подключения исполнителей, без массового запуска агентов.
- Evidence anchor: датированный снимок GitHub issue/PR metadata от 2026-12-07 и переданный владельцем отчёт предыдущих волн 2–3. Это не exact-HEAD source/browser/security certification. В колонке «Статус» явно различены наблюдения текущей сессии и исторические claims.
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


## 7. Wave 5 — lesser-covered repositories and orphan-ref sampling (2026-12-07)

Evidence anchor: GitHub compare snapshots, exact base commits Vosk `9a021926a44a0e3818962a0c544024b197083290`, Sermon MP3 `43ffe5b1c7d0a0a6d5295f54edfacdd3c4e82652`, portfolio `788b14c96cb6d2a61641c8d29946d14f94675677`; issue/PR searches on six repositories. Branch queries returned one page each, not a fully paginated inventory.

### Verified source residual: Vosk model provenance

Read [current LICENSING.md at exact base](https://github.com/FedorMilovanov/gb-vosk-tts/blob/9a021926a44a0e3818962a0c544024b197083290/LICENSING.md) and both older documentation branches. The main already contains the substance of the two historical provenance reports, including publisher MD5, size, GitHub/HF provider digests and a newer offline streaming verifier `tools/verify_model_release.py`. Do not remerge old licensing text: it would risk losing newer evidence. The documented outstanding gate remains model provenance PARTIAL / quantized model redistribution HOLD; no current byte/rights clearance asserted.

Future single bounded lane: locate existing four archive copies, use existing verifier rather than download redundant assets; establish official bytes and notices, recover exact quantization provenance, independently verify hosting attribution and rights. A successful integrity verifier alone explicitly does not clear rights. No heavy downloads/inference in discovery.

| Vosk ref compared to main | Ahead / behind | Disposition |
|---|---:|---|
| agent/local-execution-resources-20261124 | 1 / 1 | Relevant resource rules are already present in current AGENTS.md; compare remaining exact text before retirement. |
| agent/resource-smart-execution-20261124 | 3 / 0 | Newer LIGHT/MEDIUM resource clarification; existing open [#9](https://github.com/FedorMilovanov/gb-vosk-tts/pull/9) is the owner, not a forgotten lane. |
| docs/model-upstream-checksum-20261104 | 2 / 3 | LICENSING.md evidence substantively absorbed in main; verify exact remaining text before ref retirement. |
| docs/vosk-model-provenance-evidence-20261104 | 1 / 4 | LICENSING.md evidence substantively absorbed in main; same closure boundary. |
| security/gitleaks-baseline | 0 / 9 | No unique commits in compare; candidate for controlled retirement after reference/ownership checks. |

### Sermon MP3 Bot — exact owner and rejected implementation

[Issue #3](https://github.com/FedorMilovanov/sermon_MP3_bot/issues/3) OPEN: confirms historical session-revocation follow-up from merged #1. This supersedes the unidentified owner in section 2. Owner/authorized operator must verify revocation or expiry via official account tools; do not expose credentials or assume file removal revokes sessions. No credential material inspected.

[PR #2](https://github.com/FedorMilovanov/sermon_MP3_bot/pull/2) explicitly closed unmerged as wrong runtime, superseded by [mp3telegrambot #478](https://github.com/FedorMilovanov/mp3telegrambot/pull/478). Branch feat/lordchrist-1525-popup-callbacks is +6/-0 with four changed paths, but is NOT a valid reason to revive the wrong runtime. Confirm successor actual delivery before retirement; agent/remove-tracked-cookies is identical to main (+0/-0). No branch deletion.

### Portfolio — media refs require delivery/retention evidence

Open [#7](https://github.com/FedorMilovanov/FedorMilovanov.github.io/pull/7) is the existing bilingual cinema portfolio lane; preserve it and verify browser acceptance. Four other refs compare as divergent, each with one media file and one ahead commit. Git ancestry alone does not establish whether the same media bytes already exist on main or whether a provider still requires them.

| Ref | Ahead / behind | Next check |
|---|---:|---|
| chore/instagram-canary-media-642 | 1 / 9 | Determine if canary delivery/retention completed. |
| media/instagram-hooligan-20260912 | 1 / 8 | Match asset identity and actual publication/retention. |
| media/legendary-poet-blok-scythians-v1-e898bdab | 1 / 1 | Match publication and attribution evidence; coordinate VCM #778 only where exact target matches. |
| media/milovi-ig-20261114-exact | 1 / 2 | Match exact Milovi media and provider receipt. |

No media read/download, no public exposure change. Do not copy these assets to main automatically or delete refs until owner disposition.

### Baptist and other repositories

Baptist currently returned seven open PRs (#3, #6–9, #11–12), all dependency updates; old closed/unmerged #4 and #5 have newer candidates in the same dependency classes (#12 and #11). Avoid reactivating stale Dependabot batches. Verify applicability and existing project constraints; not every major bump is necessary. Baptist2 branch search returned main only; issue and PR searches returned no open work. PromptRepo returned no branches or open issues/PRs; this is a search boundary, not a proof of empty repository or completed product. Portfolio, Vosk, Baptist, Baptist2 and PromptRepo returned no open issues in this bounded search. Only Sermon MP3 returned an open issue (#3).

Wave 5 scope: six repositories, 11 branch comparisons across three, source read of Vosk main/older branches, three closed/unmerged PR hits across six (Baptist #4/#5 and Sermon #2). No new Product tasks or ref changes. No full coverage claim.

### Intake admission correction

Original AuditRepo Validate run [47831902175](https://github.com/FedorMilovanov/AuditRepo/actions/runs/47831902175) failed only at repository rule validation because the header used `Anchor:` instead of accepted `Evidence anchor:`. Workflow Preflight [47831902239](https://github.com/FedorMilovanov/AuditRepo/actions/runs/47831902239) passed. Correct the existing report header, not validator rules or CI gates. Recheck exact revised head before any merge.


## 8. Wave 6 — Research and publication lifecycle archaeology (2026-12-07)

Evidence anchor: GitHub PR/issue metadata and closing discussion read on 2026-12-07; exact Research donor SHAs below. Search windows: 25 latest-updated closed/unmerged PRs each for Research, Video Channel Manager and MP3 Telegram Bot (75 hits, not complete history); open issue searches returned 4, 18 and 4 respectively; Research open PR search returned 21. Current authority entrypoint read in Research. No current external publication, full diff or provider certification.

### Research — preserve evidence without reopening rejected or absorbed work

| Donor / source | Current disposition and next useful check |
|---|---|
| [#541](https://github.com/FedorMilovanov/Research/pull/541), `05a9bf702f64ad1accd68d584cfecdc61d1b6826` (52 files) | Closed unmerged. [27 Nov current-tree review](https://github.com/FedorMilovanov/Research/pull/541#issuecomment-7220110290) found no unapplied patch among 93 reviewed entries across all 18 drafts; applying again risks duplication. Historical evidence of absorption, not a fresh 93-item rerun. Do not revive whole donor. |
| [#555](https://github.com/FedorMilovanov/Research/pull/555), `f6d27e9ea6b8bcfeb94d95b56a78fe25df0698ac` | Explicitly rejected on scientific grounds: [MAX closure](https://github.com/FedorMilovanov/Research/pull/555#issuecomment-6969787897), ten disputed Latin quotations and overstated conclusions. Named evidence file absent on main by exact-path fetch. This absence is not a defect; preserve rejected artifact as historical reference only. Reuse an analytical schema only if independently warranted; no unverified quotations. |
| [#556](https://github.com/FedorMilovanov/Research/pull/556), `f525d048bf1746a87458d7f32e36e3b7062fefb8` | Explicitly superseded by #554 evidence per [closure decision](https://github.com/FedorMilovanov/Research/pull/556#issuecomment-6969749577), old donor CI failed and claimed C-17 change exceeded actual diff. CO 47:64–65, visual locator HOLD. Verify current canonical evidence before any correction, not the old standalone PR. |
| [#557](https://github.com/FedorMilovanov/Research/pull/557), `7f0dbbd34265a8c23e45fa8806974c48db23625b` | Closed review conduit for Calvin–Beza–Dort, one evidence file. Exact disposition/successor still needs examination; candidate only, no automatic integration. |
| [#206](https://github.com/FedorMilovanov/Research/pull/206), `2d44d31e33617929a89690e11f78c89a28564169` | Apostasy/Judas/Hebrews dossiers: [closure receipt](https://github.com/FedorMilovanov/Research/pull/206#issuecomment-5900438272) records exact salvage into main at `daaf12cc7ab5e9a554d5387d48bccf5d39b36873`, canonical lowercase apostasy spine. Verify Product handoff separately if selected; do not reopen old PR. |
| [#154](https://github.com/FedorMilovanov/Research/pull/154), `037f6a9636b1ba57b702a9485514134808680f0b` | Le Canon Sucré, 15 pastry dossiers: [closure receipt](https://github.com/FedorMilovanov/Research/pull/154#issuecomment-5234253233) identifies merged #164 as canonical terminal research (fail-closed, not Product release). Check actual downstream School usage only if owner selects work; preserve rights/visual custody. |
| [#655](https://github.com/FedorMilovanov/Research/pull/655), `fa2af2865509c7781df6ca7c9958457cc99bb02d`, and [#661](https://github.com/FedorMilovanov/Research/pull/661), `2ad57d5b721be58648a22f52812e4681c93cc35a` | Both retired 7 Dec by qualification decision. [#655](https://github.com/FedorMilovanov/Research/pull/655#issuecomment-7483639006): largely covered by stronger candidates. [#661](https://github.com/FedorMilovanov/Research/pull/661#issuecomment-7483640932): preserve EM-P1–P4 and source locators, not disproportionate 453-line JSON, 375-line validator and new workflow. Do not reactivate retired agents or delete branches. #656–660 remain open, plus current atlas #662. |

### Research — four open source tasks, not four new tasks

- [#647](https://github.com/FedorMilovanov/Research/issues/647): Charnock Windows path portability; issue records direct PureWindowsPath/PurePosixPath reproduction on source anchor `893760cff13bd7371df222d279bd53fd1c494319`. Use POSIX relative identifiers where applicable, preserve exact historical custody gate and test the actual Windows behavior. No bypass to make CI green.
- [#664](https://github.com/FedorMilovanov/Research/issues/664): six claim-scoped source-quorum gaps in 1 Peter 5, linked Bible Bot #168. Use exact claim IDs, fresh independent source review, reviewed immutable release then consumer handoff. No new corpus or blanket elevation of sources.
- [#186](https://github.com/FedorMilovanov/Research/issues/186): Simonov «Сын артиллериста» primary sources, known free route for 1966 «Отец артиллериста» and verified bibliographic page map. Continue remaining lawful free source routes; no paid copies/search/licenses per owner policy.
- [#352](https://github.com/FedorMilovanov/Research/issues/352): Polish AAN archive onsite-only research access; documentary evidence HOLD. Preserve institutional access boundary, do not claim inspected archival documents or upload private correspondence. Owner decision/onsite access, not an engineering defect.

Open research lanes also include #621 rights/custody selective integration (no whole merge), #585 primary texts, #574 journal/McLean, #546–547 Baptists chapters, #379 Names of God draft, #562 atonement and #629 Charnock. Already existing owners; no additional task assignment in discovery.

### Video Channel Manager — residuals not captured in previous intake

| Existing issue | Reported last checkpoint and future closure |
|---|---|
| [#774](https://github.com/FedorMilovanov/video-channel-manager/issues/774) | Historical 10 Nov: 154/164 original Poet sources public by derived mapping, 10 scheduled (3 clips + 7 videos); nine private duplicate IDs HOLD. Reconcile all exact IDs and current provider state, no automatic reupload/delete/reschedule. |
| [#795](https://github.com/FedorMilovanov/video-channel-manager/issues/795) | Lord God YouTube: 1,781 archived video records, historical counts only (1,358 shelf_id descriptions, 1,136 long without archived chapter markers, 813 shared descriptions). Recover existing local triage; fresh owner API evidence, selective edits and exact readback. Do not infer current defect count from August archive. |
| [#809](https://github.com/FedorMilovanov/video-channel-manager/issues/809) | Cake Telegram feed already resumed; 27 Nov checkpoint: 23 ledger entries, 3 provider verified, 20 pending/impossible partitioned into 15-video review reserve, 2 NO REPLAY, 3 holds. Fresh source/rights review and actual release only; do not resurrect duplicate or expired dates. |
| [#789](https://github.com/FedorMilovanov/video-channel-manager/issues/789) | Poet Instagram: ambiguous container-create and 13 authors to correct. Historical zero published-caption matches do not prove absent unpublished container. Reconcile provider/ledger with no blind replay; exact attribution review. |
| [#790](https://github.com/FedorMilovanov/video-channel-manager/issues/790) | Cake Instagram: 27 Nov issue records intended account missing from actual app system-user asset assignments; narrow owner-side Meta Business Settings correction, then identity/publishing-limit GET and actual scheduled delivery. No parallel publisher, token/app substitution or replay. |
| [#1009](https://github.com/FedorMilovanov/video-channel-manager/issues/1009) | Published Sardis quiz editorial incident, eight remaining quizzes need editorial review. Structural test cannot prove readable Russian, correct contextual paraphrase or quality distractors. Review original text and approved correction boundary; no provider writes from discovery. |
| [#997](https://github.com/FedorMilovanov/video-channel-manager/issues/997) | Charnock 06–13: #1107 already merged, recovery contracts prepared; proposed 8/11 December slots not approved at historical checkpoint. Reconcile current authority, №13 editorial HOLD and actual scheduler/provider result before reissue. |
| [#903](https://github.com/FedorMilovanov/video-channel-manager/issues/903) | Latest recorded owner instruction 6 Dec: mandatory en-US title/description for Russian-default videos/Shorts, preserve Russian and all other locales, no ten-language expansion, no audio-language changes to qualify. Reuse existing owner and actual per-video evidence. |
| [#1205](https://github.com/FedorMilovanov/video-channel-manager/issues/1205) | Existing historical Telegram Premium Stories workshop; issue notes 6 Dec correction supersedes prior instructions. Check exact current acceptance and rights before future handoff, not a new workflow. |

Closed/unmerged sampling: VCM #974/#975 explicitly superseded (contradictory 1619 popup proposals; follow latest owner decision); #1177 read-only YouTube Posts API pilot preparation archived, not implemented. Further forensic candidates #1180 (publication reconciliation), #1049 (three pending quote corrections), #797 (delayed Charnock readback), #639/#645/#628 (VK writer/backoff), #643 (Windows CLI Unicode). Verify successors/current source before revival. MP3 Bot sampled 25 closed/unmerged PRs, largely dependency churn; #362 and #272 formatting-only and #190 diagnostic transport are not evidence of forgotten user features. All four open MP3 issues already recorded in prior waves.

No new Product Issues, agent dispatch, branch deletion, external provider writes or publication. This wave records existing tasks and negative dispositions, not a new control plane. Before update, previous AuditRepo exact head `ef11ff22fe9087fe361182370f83f4a4cf253ce3` Validate passed; Preflight still in progress at last observed check. New report head requires normal CI.


## 9. Wave 7 — four Product sites: closure archaeology and residuals (2026-12-07)

Evidence anchor: GitHub search, PR metadata, final review comments, changed-path lists and source-blob reads, 2026-12-07. Search windows: 25 closed/unmerged PR hits each in TLP, DMR and GB, 24 in Cake (99 total; overlaps earlier waves; not 99 newly discovered defects). Open issues: TLP 4, DMR 8, Cake 3, GB 15 (30 returned). No browser/live/source reproduction of all claims in this wave.

### Legendary Poet — exact #595 residual changed-path census

Donor [#595](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/595) head `14293782e053958e541bd15948ea9fa6130aea19`, compare main `05a9deedc25eaf404e23c8c22a90a8197b2fb2fd`, merge base `9b6d7ff382b9cf0bf87effe64e7360295a847e70`: 15 ahead, 37 behind, 105 changed paths. Historical [W135](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/595#issuecomment-7351761377) reported 71 paths after subtraction of then-current focused lanes. Fresh exact changed-path list overlap (not semantic equivalence):

| Related PR | Head | Overlap with donor |
|---|---|---:|
| #650 | 93fe854d | 7 |
| #653 | 9ec4ec93 | 15 |
| #657 | 5a15dff1 | 2 |
| #633 | 92b23a3e | 7 |
| #628 | c8e8fd4e | 4 |
| #659 | 3f1f3464 | 2 |
| #615 (merged) | 3fb55dd3 | 0 |
| #666 | 74efce70 | 21 |

Union overlap 39; 66 donor paths outside that union. This does NOT prove 66 unique changes absent from main, nor that overlaps are fully absorbed. Four exact old paths returned 404 on main while donor blobs were present: src/utils/sharedPassage.ts (7b62faef), readingBookmark.ts (001bbad0), scrollHistory.ts (14b68cf4), dialogFocusReturn.ts (8cad7ead). src/components/essay/anchor.ts differs (main blob 2fcf578c, donor 1461d9cc). Verify renamed/replaced behavior, not filename presence alone. Preserve donor; no whole merge or blind extraction.

Residual list for later per-path classification, grouped without creating new ownership:
- docs: APP_SHELL_RUNTIME.md, ESSAY_ENGINE.md, MEDIA_OVERLAY_RUNTIME.md.
- qa: analytics-route.spec.mjs, cold-search.cases.mjs, command-index.cases.mjs, command-navigation.spec.mjs, hover-stability.spec.mjs, hover-surfaces.spec.mjs, rating-urlstate.spec.mjs, reader-dialog-return.spec.mjs, reader-history.spec.mjs, reader-navigation.mjs, reading-position.mjs, route-recovery.mjs, route-recovery.spec.mjs, shared-passage.spec.mjs.
- scripts: qa-github-failure-reporter.mjs, tests/manual-browser-build-step.test.mjs, tests/qa-github-failure-reporter.test.mjs, validate-citations.ts, validate-command-search.ts, validate-essay-browser-data.ts, validate-hover-stability.ts, validate-interaction-runtime.ts, validate-workflow-consolidation.mjs.
- src/components: AnalyticsConsent.tsx, ErrorBoundary.tsx, Header.tsx, KineticText.tsx, MagneticButton.tsx, MobileDock.tsx, PoetCard.tsx, ReaderLayoutPending.tsx, TiltCard.tsx, command/CommandResult.tsx, command/commandItems.ts, command/commandPaletteChrome.css, command/commandTrigger.ts, essay/EssayCard.tsx, essay/InlineCitations.tsx, essay/LightboxFigure.tsx, essay/anchor.ts, music/MusicArchiveBrowser.tsx, music/TrackAnnouncementCard.tsx, music/TrackReleaseCard.tsx, ui/Link.tsx.
- src/hooks: useAnchoredPanel.ts, useDialogSurface.ts, useSeo.ts.
- src: hover-stability.css, pages/NotFoundPage.tsx, routes/discoveryHead.ts, styles/essay-media.css, styles/poet-reading-index.css, styles/route-recovery.css.
- src/utils: accessibilityIsolation.ts, browserNavigation.ts, dialogFocusReturn.ts, overlayRuntime.ts, passageStamp.ts, pendingRouteScroll.ts, popover.ts, readingBookmark.ts, scrollHistory.ts, sharedPassage.ts.

TLP negative dispositions from closing comments (historical witnesses, not fresh runtime tests):
- [#598](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/598#issuecomment-7068753341) and [#604](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/604#issuecomment-7068780911): key source blobs 4/4 each match W92 #613, resulting main ad8d50cd. Blok and Simonov preserved; old shared generated files must not overwrite integrated versions.
- [#611](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/611#issuecomment-7068709806): W88 technical wave absorbed by W92.
- [#565](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/565#issuecomment-7133895914): exact suno/AGENT.md blob preserved via #614.
- [#593](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/593#issuecomment-7135950659): exact successor #615 retains documents and URL sets. #615 now confirmed merged by PR metadata, no publication claim.
- [#667](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/667#issuecomment-7360180429): duplicate of #666; #666 remains open.
- [#658](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/658#issuecomment-7328095417): optional direct-play hero CTA consciously deferred; failed generated discovery fingerprint and iPhone JS/CSS size budgets. Not a current defect, reconsider only if owner chooses budget-neutral feature.
- #643 withdrawn in favor of existing generation documentation/owner; no new evidence on integration here.

Existing TLP issues: [#630](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/630) SEO global poem pages/search visibility, FREE FIRST; [#343](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/343) iPhone immersive-player close failure (recheck existing Safari lane); [#674](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/674) Blok/Mayakovsky primary witnesses and accurate worldview references; [#642](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/642) Fet/New Year research/music/collection, existing partial releases #644/#649, no parallel catalog.

### DeepMovieReview — source/engineering and owner-selected UI lanes

- #137 CodeQL database permissions: [final postmerge receipt](https://github.com/FedorMilovanov/DeepMovieReview/pull/137#issuecomment-6618483728) reports #138/#139 delivered, exact-main CodeQL SUCCESS with database upload enabled, no 403. Do not reopen this stale donor. #131 → #132 → #133 successor chain recorded; historic native-iOS failures remain failures.
- [#161](https://github.com/FedorMilovanov/DeepMovieReview/issues/161): telescopic depth L0–L3; measured article evidence-link jump 62–96 screens, giant appended evidence panel. Existing audit/spec in VERNIER branch; future reader acceptance must verify inline access, accessibility, scroll/focus and evidence integrity; not merely hide a long table.
- [#154](https://github.com/FedorMilovanov/DeepMovieReview/issues/154): reusable cinematic motion covers; source asset not yet delivered per issue. Existing asset pipeline, static poster LCP, motion eligibility, reduced motion and resource budgets; no invented asset receipt.
- [#152](https://github.com/FedorMilovanov/DeepMovieReview/issues/152): Truman Show integrated article; existing #153, previously captured.
- [#168](https://github.com/FedorMilovanov/DeepMovieReview/issues/168): font self-host/preload experiment reduced Chromium CLS (reported 0.031 to 0) but broke WebKit; preserve rollback, no promotion of single-browser win.
- [#169](https://github.com/FedorMilovanov/DeepMovieReview/issues/169): Gitleaks false-positive reported for asset checksum field in historical .capture JSON; ensure actual secret classification, scoped exclusion only where proven, preserve history scan. No secret values reproduced here.
- [#166](https://github.com/FedorMilovanov/DeepMovieReview/issues/166): native iOS XCUITest timeout, separate simulator boot from gesture evidence; no blind timeout increase.
- [#167](https://github.com/FedorMilovanov/DeepMovieReview/issues/167): cold deep-link error ~450–740px, font swap/layout timing mechanism reported, 4/5 local failures. Verify actual post-font layout and exact target; no blanket scroll jumps.
- [#165](https://github.com/FedorMilovanov/DeepMovieReview/issues/165): historical WebKit contrast capture alpha 254 vs 255 failure, not a WCAG verdict. Recheck existing OCTANT/integration owner and latest resulting main; no reduced contrast threshold.

### Milovi Cake — finite closure, avoid rerunning disproven experiments

- [#198 rejection](https://github.com/FedorMilovanov/Milovi_Cake/pull/198#issuecomment-7334758009): all five workflows passed but paired Lighthouse evidence failed to establish benefit. Home LCP median 2306.695 → 2302.420 ms; Pushkin 2143.792 → 2148.362 ms. TBT medians increased 45.4% and 34.1% respectively. Separate VMs and n=3 limit causal inference, but no basis to accept. #199 preserves independent non-runtime fix.
- [#151 rejection](https://github.com/FedorMilovanov/Milovi_Cake/pull/151#issuecomment-6719786092): same-runner 16 LHR, home LCP −7.5ms; Gatchina bimodal with 3/4 >2500ms for both. Hero render delay remains; do not repeat offscreen review deferral as proven solution.
- #169 desktop premium layout and #171 accessibility fixes absorbed (closure [#169](https://github.com/FedorMilovanov/Milovi_Cake/pull/169#issuecomment-7013535366), [#171](https://github.com/FedorMilovanov/Milovi_Cake/pull/171#issuecomment-6984900307)); preserve current protected UI.
- [#100](https://github.com/FedorMilovanov/Milovi_Cake/issues/100): 7 Dec terminal execution plan explicitly STOP repeated read-only waves on unchanged evidence. Follow one authorized writer, already-evidenced diagnostic corrections, one bounded current-release DevTools batch; actual mobile LCP/TBT gates with no regressions. No additional performance framework.
- [#84](https://github.com/FedorMilovanov/Milovi_Cake/issues/84): wedding landing assessment window mature 12 Nov; blocked by GSC data access, not need to wait longer; use lawful existing free data route/manual export, no paid purchase without owner authorization.
- [#145](https://github.com/FedorMilovanov/Milovi_Cake/issues/145): GSC Product rich-result eligibility and availability warnings, no proof of deindexing or current affected URL list. Verify actual GSC and truthful markup; never invent stock/offers/ratings.

### GB — preserve publication-held work and avoid stale donor integrations

- [#2300](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2300#issuecomment-7256007218): complete 43-minute article «Рабство свободы», 10 placed illustrations from 35 selected, media evidence and source files preserved in closed donor; explicit publication HOLD, draft/noindex. Future editorial acceptance first. Independent sitemap-policy idea must be evaluated separately, not bundled to bypass publication gate.
- [#2368](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2368#issuecomment-7256008114): family 3+4 cycles replaced by more complete main implementation; old five contracts target obsolete architecture. Do not copy stale tests as mandatory.
- [#2371](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2371#issuecomment-7256011895) Diotrophes, [#2388](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2388#issuecomment-7256000506) Lawson/family editorial donors: closure reports more complete current content; no wholesale revival.
- [#2394](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2394#issuecomment-7256005335): hub work extracted into #2401 (18 files); preserved karty, biographies, hard-texts, Nagornaya, apostasy, confession hierarchy; deliberately obsolete GillLearningSheet not restored. Verify resulting current source before calling new work needed.
- #2474 closed with delivery discussion but historical Shared Files Guard collision #2466 and earlier false-pass witnesses; recheck current owner and exact version/matrix/geometry contracts before salvage; no gate bypass.

GB open-issue routing (existing owners, not new assignments): #2349 first cold-font PDF missing conclusion, #2290 owner visual STOP-SHIP Grok rail/library (owner screenshot approval), #2468 native Mobile Library marker/underline/quote fidelity, #2301 single public substantive-update history (no duplicate publication), #2470 mobile header no-init fallback, #2478 TTS route eligibility vs pagehide cancellation, #2483 release attempt provenance before Pages promotion (not active outage), #2484 exact Metrika transport isolation (not proven app defect), #2487 six actual Journal/G3 PDF page theme differences, #2479 G03 residual genealogy exact parent sets and Luke references, #2489 hosted LOT feedback failure (production cause unproven), #2476 authored ARIA label loss on overflow removal. #1812/#1753 rights constraints and #2310 lab HOLD already recorded. Recheck canonical MASTER and active owners rather than copy these volatile issue facts into another matrix.

No Product writes, new Product Issues, agent dispatch, ref deletion, publication or external provider actions. Previous AuditRepo head 3e45ae2f passed both Validate and Preflight (runs 47834847341/47834847345). This new evidence update requires its own normal CI.


## 10. Wave 8 — School, Bible Bot and Cake branch reconciliation (2026-12-07)

Evidence anchor: exact Bible Bot resulting-main `749aca697f09866e111f1069bcf1ace0d20391ae`, School candidate `13fb53f0e02c08fd869c90be0c263338ec060aff` and main `1d11abaec4f7e6ff7de34871c35f3d3efab588d3`, Cake main `1dd8e6720cf0dfba8d0c2c2b8331e9ec69b49264`; current GitHub metadata, source documents, workflow status and compare snapshots. School 23 and Bible Bot 30 closed/unmerged PR hits sampled, 53 total (mostly dependency churn), 0/1 open issues and 3/4 open PRs respectively. One branch page per repo, not complete global ref inventory.

### Bible Bot — superseding closure evidence; do not repeat cognitive-level admission

- [#168](https://github.com/FedorMilovanov/bible-bot/pull/168) now MERGED, final head c3106179. Its historical comment candidates for Chapters 3–5 were subsequently admitted by [#197](https://github.com/FedorMilovanov/bible-bot/pull/197), exact head ffd2e630bf4d4fbc343e060af482b4c94bd76a5d, merge 749aca697f09866e111f1069bcf1ace0d20391ae. Previous 635/759 or 687/759 candidate counts and 124/72 remaining are superseded for cognitive-level classification.
- [Resulting-main audit document](https://github.com/FedorMilovanov/bible-bot/blob/749aca697f09866e111f1069bcf1ace0d20391ae/docs/QUESTION_BANK_AUDIT.md) explicitly states 759/759 explicit individual levels, base 298, core 289, advanced 172, no audit proxy. Seven successful PR workflows (one stacked conditional skip), four successful push workflows: [CI](https://github.com/FedorMilovanov/bible-bot/actions/runs/47840899494), [Security Audit](https://github.com/FedorMilovanov/bible-bot/actions/runs/47840899635), [CodeQL](https://github.com/FedorMilovanov/bible-bot/actions/runs/47840899533), [release integrity](https://github.com/FedorMilovanov/bible-bot/actions/runs/47840899727). This is merged source/CI evidence, not independent human approval of every AI classification or live Render delivery.
- Distinct residual: six major metadata.source_quorum findings remain in the audit, with existing [Research #664](https://github.com/FedorMilovanov/Research/issues/664) authority. New reviewed release then repin; no source override or severity downgrade.
- [#137](https://github.com/FedorMilovanov/bible-bot/issues/137) is the sole returned open issue: Telegram/BotFather provider-side rotation remains outstanding per issue, MongoDB rotation/revocation already recorded complete. Verify authorized revocation, update exact alert disposition and production readiness; do not copy credentials/history contents. No provider actions here.
- Historical #165 superseded by merged #166 (06e7605b); #183 superseded by merged #185 (a6de03db) full-history pinned Gitleaks. Respective branches agent/reviewed-difficulty-context-da92 (+6/-20, 4 paths) and security/gitleaks-history-scan (+9/-12, 2 paths) remain divergent by ancestry against 749aca69; do not equate this with unfinished behavior. Compare semantic content and successor before any retirement. #105 destructive rehearsal was never an integration candidate; both retired runtime paths bot.py and telegram_controller.py return 404 on exact resulting-main, so old deletion task is not a current residual. #128 is closed; old Oregon control-plane snapshot should not be treated as current drift without fresh provider evidence.
- Four open PRs #174/#192/#193/#196 are dependency/policy lanes. Existing owner and security gates, no additional dispatch.

### Milovi School — preserve the existing completion authority

[#85](https://github.com/FedorMilovanov/Milovi_School/pull/85) current head 13fb53f0e02c08fd869c90be0c263338ec060aff, 14 files, open. [SCHOOL_COMPLETION_PLAN.md](https://github.com/FedorMilovanov/Milovi_School/blob/13fb53f0e02c08fd869c90be0c263338ec060aff/docs/SCHOOL_COMPLETION_PLAN.md) already contains the complete onboarding and finite MS-00–08 plan, editorial scope and VIS-01–06 visual findings. Do not copy plan into a competing backlog or re-open closed Canon research.

- Source-plan snapshot: 158 articles, 15 Canon article bindings already included (not additional 15), 19 history, 7 cuisine, 14 techniques, 55 recipes in recorded category classification; 14 Boulangerie/Viennoiserie candidates overlap existing corpus. Reuse existing articles and source/rights evidence; no artificial article quotas.
- MS-00 dependency security remains separate HOLD. Previous #84 did not close the recorded npm findings. New #85 includes temporary-security-lock-recovery workflow, no package.json/package-lock.json changes in its current 14-file PR list. The [temporary push run 47845829786](https://github.com/FedorMilovanov/Milovi_School/actions/runs/47845829786) is SUCCESS; workflow generates a lock and exports manifest/lock/source SHA via artifact, with npm ci/audit before upload. This is progress toward a genuine lock, NOT proof the current candidate lock is repaired or merged. Existing writer should verify artifact identity, reconcile exact source, remove temporary workflow after bounded use, and obtain clean exact-head required checks. Do not manually fabricate lock, bypass security or launch second writer.
- Current PR checks: Repository hygiene SUCCESS, CI/Gallery/Deep polish in progress at observation. Visual owner approval pending; existing findings include consent footprint, gallery photo/title transition, no-JS history image decode, small controls, cursor/hero and no-JS theme. Preserve protected design and distinguish capture/timing vs runtime. No independent screenshot review by global auditor in this wave.
- Closed #17 explicitly temporary transport; successor #18 published/merged per PR body. Do not reopen. One old Dependabot branch npm-safe-updates-48c8ff9fb2 compares +1/-1 with two manifest paths; candidate retirement only after successor/owner check.
- No open Issues does not equal zero: #85 is the existing active plan and work lane; #77 and #84 separate.

### Milovi Cake — 11 branch comparisons and one lab evidence-only owner

One branch page returned 21 names, search returned open PRs #204/#216/#217. Sampled 11 named refs against exact main 1dd8e672. Five refs have zero ahead commits: arena/header-restoration-20261205 (-3), fix/cart-bulk-quantity-20261205 (-21), fix/cart-decor-preservation-20261205 (-25), fix/consent-ui-resilience-20261205 (-15), perf/calculator-initialization-20261205 (-15). These are ancestry-based retirement candidates only; no deletion.

| Divergent branch | Ahead / behind | Actual disposition |
|---|---:|---|
| fix/certificate-progressive-enhancement-20261205 | 1 / 32 | [#211](https://github.com/FedorMilovanov/Milovi_Cake/pull/211) verified merged a6971add; no duplicate implementation. |
| fix/gallery-progressive-enhancement-20261205 | 1 / 33 | [#210](https://github.com/FedorMilovanov/Milovi_Cake/pull/210) verified merged 399bc580; later W523 discussion identifies distinct HD-image handoff failure control, bounded candidate HOLD. |
| perf/home-hero-avif-20261203 | 1 / 38 | [#205](https://github.com/FedorMilovanov/Milovi_Cake/pull/205) merged 209ca4b7; historical A/B gains, not terminal production #100 closure. |
| perf/meringue-progress-zero-read-20261202 | 9 / 39 | [#203](https://github.com/FedorMilovanov/Milovi_Cake/pull/203) merged 8cb1776a; zero-scroll/progress ResizeObserver accepted. |
| perf/roll-inline-css-20261204 | 2 / 37 | [#206](https://github.com/FedorMilovanov/Milovi_Cake/pull/206) merged bc72c68d; measured roll candidate, not #100 terminal closure. |
| arena/avif-ab-20261203 | 16 / 39 | No PR found by exact head search. Four changed paths: .github/workflows/lighthouse-trace.yml, scripts/roll_artifact_visual.cjs, scripts/run_avif_ab.py, scripts/run_roll_font_preload_ab.py. [#206 W504–505](https://github.com/FedorMilovanov/Milovi_Cake/pull/206#issuecomment-7480319780) explicitly classifies lab as evidence only, actual changes landed #205/#206; preserve retained evidence, never wholesale merge replacement diagnostic workflow. |

Actual new residual pointer: [#210 W523](https://github.com/FedorMilovanov/Milovi_Cake/pull/210#issuecomment-7483587739) records a local controlled final live-image handoff failure after detached decode; W522 false full-resolution state reproduced with injected corrupt data, W523 proposes bounded final live decode and preview restoration. This is a candidate with artificial fault control, not a confirmed ordinary production failure or approval to integrate. Existing owner should finish real browser/asset failure acceptance without rewriting gallery. Avoid redoing existing progressive enhancement.

### Next discovery boundary

Four large repo first-page branch inventories retrieved (TLP 50, DMR 50, GB 50, Cake 21; cursor returned for each). Further work must paginate with dedup and explicit coverage or select bounded high-value refs; do not interpret first page as complete. No new Product tasks, no execution agents, no provider changes, no ref deletion. Previous AuditRepo head ad154400 passed Validate and Preflight (47844486225/47844486208). All findings append to the existing intake only.


## 11. Wave 9 — branch-only research, editorial custody and Arena ownership (2026-12-07)

Evidence anchor: GitHub branch pagination and exact-head searches; compare snapshots DMR main 4fc661bfb564318bee37c0df771a5e32c9069dd6, GB main bce90037dea14fe9352e9f4016b8ad3cfe5d833b, TLP main 27d4b22b482651dc9f10044fb87fdb2747bbf896, Research main a6a6d2fb055557e3d0c4ada0ceffd55bed95b0c2. Branch pages with page_size 100 returned TLP 55, DMR 51, GB 93, Research 71 = 270 refs; explicit next-page requests returned empty with null cursor for all four. This completes the returned branch-name census for those repositories at observation time, NOT semantic classification of all 270 refs or proof of local-only artifacts. Eighteen exact-head PR searches, ten branch compares, five pairs of exact-path reads, six default-branch code searches (no results; not proof of semantic absence), and five targeted PR closing/current discussions.

### Branch-only evidence to preserve, not automatically revive

| Repository / ref | Compare ahead / behind | Evidence and next decision |
|---|---:|---|
| Research: research/baptists-book-ch19-manuscript-20261116 | 1 / 633 | One changed path, БАПТИСТЫ РОССИИ/BOOK_RESEARCH/159-ch19-underground-church-families-and-press-literary-manuscript-2026-11-16.md. Donor blob 0705e0be45e3ee55a3c673639dd4890826ab97ae directly read; full literary chapter 19 manuscript on unregistered congregations, prisoners' families, underground press; source caveats visible. Same path 404 on main; exact-head PR search empty. Compare canonical chapter under other paths before selective editorial preservation. No independent historical fact-check or publication approval. |
| Research: research/baptists-book-ch18-1961-split-manuscript-20261116 | 0 / 634 | No ahead changes. No reason to restore as separate development by ancestry. |
| Research: lawson-final-import-20260928 | 5 / 2785 | 27 changed paths in two historical Lawson source trees, no PR found. Very stale; scope comparison with canonical authority and existing Lawson closure needed only for genuinely unmatched evidence. No revival of settled Product article or wholesale merge. |
| DMR: film001/editorial-scene-rebuild-plan-20260916 | 2 / 83 | Two exact donor paths absent from main: docs/46-FILM-001-EDITORIAL-SCENE-REBUILD.md (cf6f3983b73d9a7d14996865e19c2d77de30a3ba) and src/data/films/the-truman-show-scene-rebuild.ts (8450bb8e0049426dd9bd186792523961625ea137). Historical 15 draft scene IDs, 39 evidence placements, 24 objective master segments, four noncontiguous aggregates requiring split, one direct autopsy consumer. No exact-head PR found. |
| DMR: film001/scene-migration-readiness-20260916 | 3 / 82 | Three changed paths; directly read docs/47-FILM-001-SCENE-MIGRATION-READINESS.md (e44ff3392ddffbe66273f91de6b3958b9d6bc46d), src/data/films/the-truman-show-scene-migration.ts (958028230839a584334f3919eacccfb534e8d00d), both absent from main at old paths; tests/regression.test.ts also changed. Historical six single-segment/nine multi-segment candidates; no final canonical scenes authored. Compare current scene/evidence owners in #153/#160, do not resurrect old data model or turn embedded chapters into verified scenes. |
| GB: export/teen-series-mdx-03-07-20261122 | 2 / 990 | Two export files (article ZIP and writing-rules TXT), no PR found; artifact custody, not executable Product lane. Preserve if owner needs export, do not import historical ZIP into live articles. |
| TLP: archive/deep-research-local-images-20260724 | 787 / 1280 | Very large historical archive, compare returns capped 300 paths; source acquisition and historical workflow changes visible. No PR found; intentional archive semantics must be checked before ref retirement. Do not equate 787 ancestry commits with 787 missing changes; preserve ref and selectively compare evidence/rights with canonical research. |
| TLP: fix/pr595-reader-hydration-20261121 | 16 / 38 | 105 changed paths and no exact-head PR found; overlaps historical #595 scope. Compare exact donor commits/blob deltas against #595 and newer Reader lanes before assuming unique work. No parallel Reader implementation. |

### DeepMovieReview Arena — active unfiled lanes, NOT abandoned

- arena/e085eaa3-deepmoviereview (+46/-0, 200 changed paths returned), no direct PR found; already identified as VERNIER author of #161 telescopic-UX audit/spec. Active evidence lane, not forgotten. Retain visual/capture evidence and integration owner.
- arena/dcd061ab-deepmoviereview (+258/-0, capped 300 paths returned), no direct PR found; .capture/gm-02 canonical findings/artifact paths dominate sample. Do not integrate entire branch or classify secret-scan incident #169 from names alone.
- arena/79915da1-deepmoviereview is integration [#160](https://github.com/FedorMilovanov/DeepMovieReview/pull/160). Latest observed [SEXTANT discussion](https://github.com/FedorMilovanov/DeepMovieReview/pull/160#issuecomment-7484063320) reports exact A/B reader checks: prehydration wheel/PageDown/swipe rollback persists in both tested candidates, posthydration swipe preserved; candidate focus benefit and strict contrast opacity concerns remain. These are historical agent evidence for exact tested heads, not current global auditor reproduction. Respect active integration HOLD. #158 docs/art-library-v1 is also an existing owner.

### Existing PR and publication custody decisions

- GB [#2377](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2377#issuecomment-7255992302) «Пока все думают, что у тебя всё нормально»: closed without transfer, publication HOLD. Historical closing receipt records 157-line article, TeenPersonalLetterCard.astro and teenPersonalLetterCard.ts, seven images, 469-line handoff; W51 four optimized WebP ZIP was not delivered/committed. Future owner-approved editorial read, actual asset custody/hash verification, exact-head CI and release gate. Never infer publication authority from closure; preserve donor.
- GB [#2381](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2381#issuecomment-7255815383): G3 graphics prototypes explicitly rejected as prototype/HOLD, 73 prototype files reported, existing main has adopted working G3 graphics. Preserve historical comparison but do not reopen as Product deficit without fresh evidence. [#2384](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2384#issuecomment-7256010052): NEWS annotated exhibit superseded by newer main, no automatic revival. Atlas coordinate/nonpoint refs have existing open #2448/#2454.
- TLP [#580](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/580#issuecomment-6895138900): old six-Blok audio metadata staging superseded by #589 actual assets/cards and #587 acceptance plan per closure. Current successor status and publication still need checking; no parallel registry. Suno Borodino and vocal-context branches have existing open #670/#673. No generation or publication.

Previous AuditRepo 7a7feb70 passed both normal workflows ([Validate](https://github.com/FedorMilovanov/AuditRepo/actions/runs/47846607267), [Preflight](https://github.com/FedorMilovanov/AuditRepo/actions/runs/47846607413)). No Product mutation, agent dispatch, ref deletion, external provider action or media download in Wave 9. Remaining global archaeology: classify high-value unfiled Arena branches by exact changed content and active integration owners; validate successor status and semantic preservation for branch-only manuscripts/scene evidence; stop repeating unchanged settled work.

## 12. Wave 10 — semantic recovery and confirmed citation architecture residual (2026-12-07)

Evidence anchor: exact TLP main `27d4b22b482651dc9f10044fb87fdb2747bbf896`, donor #595 `14293782e053958e541bd15948ea9fa6130aea19`; Research main `a6a6d2fb055557e3d0c4ada0ceffd55bed95b0c2`. Independent acceptance of W7–W9 recorded at [AuditRepo #674](https://github.com/FedorMilovanov/AuditRepo/pull/674#issuecomment-7489573105), previous exact-head Validate/Preflight SUCCESS (47870870585/47870870568). Owner directly authorized continuing global discovery in new session; append to existing intake only.

### Research — chapter 19 is not missing as a chapter; preserve only its unique historical questions

Title/issue search, unlike exact-head search, found merged [#536](https://github.com/FedorMilovanov/Research/pull/536), merge `afedbd3477442dcad0de2153ab2de7ab51d0dbc0`. Current main canonical file `БАПТИСТЫ РОССИИ/BOOK_RESEARCH/159-ch19-families-prisoners-underground-press-literary-manuscript-2026-11-16.md`, blob `829d0cb61ed7e7e2f3c103a96cb65b874d4ea98b`, 180 lines including trailing newline. Directly compared with branch-only alternative blob `0705e0be45e3ee55a3c673639dd4890826ab97ae` (179 lines). Canonical title «Голоса, которые не удалось заглушить» preserves families, samizdat, Toronto catalogue, 1977 issue, and includes distinct Moiseyev / Belyakova evidence; its linked dossier 14 expressly preserves facsimile and rights holds. Do not replace canonical chapter with older alternate or duplicate it.
- Alternate has substantive discussion of May 1966 delegation (400/430/500 witnesses with explicit uncertainty) and autonomous registration; these discussions are absent from canonical ch19 on direct reading. Current canonical ch18 from merged [#534](https://github.com/FedorMilovanov/Research/pull/534), blob `e342dd1cdc4b35cf7511f00e39784c8a8e5f7a23`, explicitly defers precise delegation numbers, detentions and judicial records to separate research. A bounded candidate for chapter boundary/claim reconciliation exists; verify dossier 05 and existing chapter plan, primary sources, other chapters before editorial admission. No independent external historical fact-check or publication clearance.
- Exact-path 404 and no exact-head PR in W9 therefore correctly established a distinct alternate file, NOT missing chapter or absence of a related merged PR. Historical observations remain intact.

### Legendary Poet — one confirmed source-level residual, not speculative branch archaeology

Archive `archive/deep-research-local-images-20260724`: compare still +787/-1280, capped 300 paths, including 37 .github, 146 public, 98 research (not full tree). Read historical internal ledgers: `research/REMOTE_BRANCH_AUDIT_2026-07-23.md` blob fe15c36a; `REMOTE_PR34_EXTRACTION_LEDGER_2026-07-23.md` 3b7c9617; `REMOTE_PR38_EXTRACTION_LEDGER_2026-07-23.md` c224e8a. They explicitly forbid whole-branch merging. [#37](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/37) closed unmerged as intentional archive, public Yesenin part I/Duncan extracted and rights/future research retained. Current essay index imports yeseninPartOnePublic and yeseninPartTwoPublic; historical missing exact filename is not missing work. Preserve archive as research custody, not executable Product backlog.

**Confirmed source residual: [#46](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/46) stable citation block IDs.** Closed as delivered via [#58](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/58), but #58 merged into `work/local-images-playwright-wtoc` only (82d4c66a), NOT main. [Closing receipt](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/46#issuecomment-5064487997) states 29 rules migrated and text matcher removed in that research branch. On exact current main:
- [essayCitations.ts](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/27d4b22b482651dc9f10044fb87fdb2747bbf896/src/data/essays/essayCitations.ts) blob `22d8fc83e427bf7c05f313be40096286c11c392d`: 29 actual text-prefix rules and live `rules.find(({ startsWith }) => block.text.startsWith(startsWith))`.
- [essay index](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/27d4b22b482651dc9f10044fb87fdb2747bbf896/src/data/essays/index.ts) blob `44bc82a39d97c15d5e5e1810ee3a3441f310b63f`, lines 530/546/555: actual calls for Mayakovsky I, Mayakovsky II, Brik. Not dead code. A text-prefix edit can break rule matching; no claim that any citation is currently missing in production.
- Current `scripts/validate-citations.ts` blob `71fb82d24a7afe4fbc79790fb10c4b66f4f7eebe` has no blockId/orphan matcher found in direct source inspection. Existing #46/#58 is the historical authority, not a reason to create a competing project. Future existing owner should first compare #58 changed scope against current source/essay contracts, reproduce one prefix mutation with an expected sourceIds assertion, establish actual coverage and migrate only live rules if warranted. Preserve sources, current visual layout, source quality and exact-head QA; no wholesale #58 merge or stale content import. No Product writes in this discovery.

### #595 — eliminate duplicate branch scope and narrow remaining source inspection

Compared #595 exact head directly against `fix/pr595-reader-hydration-20261121`: +1/-0, only six differing paths (App.tsx, SmoothScroll.tsx, PoemCard.tsx, index.css, PoetDetailPage.tsx, pendingRouteScroll.ts; 64 additions/51 deletions). This is an incremental donor of #595, NOT a second independent 105-file project. No whole merge; review only six actual differences if current owner requests.
- Rechecked eight W7 PRs: #666 now MERGED 2026-12-07 16:45:24 UTC into exact current main 27d4b22b; #615 remains merged; #650/#653/#657/#633/#628/#659 remain open at observed heads. Do not repeat TOC integration or infer live delivery solely from merge.
- Direct paired source-path reads for 15 of 66 W7 residual paths: 10 old paths 404 on main, 5 exist with differing blobs. Missing old paths: browserNavigation, dialogFocusReturn, passageStamp, pendingRouteScroll, popover, readingBookmark, scrollHistory, sharedPassage, useAnchoredPanel, commandTrigger. Existing differing paths: accessibilityIsolation, overlayRuntime, useDialogSurface, useSeo, essay/anchor. This is path triage, NOT 10 proven missing features.
- Current main SmoothScroll.tsx blob ee30ec15 implements manual scrollRestoration, keyed entries, departure scroll sampling and restoration; current useDialogSurface.ts blob 19fae374 implements returnFocusRef, stack-safe focus handling, preventScroll and scheduled restoration. Thus old scrollHistory/dialogFocusReturn helper absence does not establish missing behavior. Need semantic and targeted browser comparison for exact range sharing, passage identity and remaining navigation/focus cases; do not overwrite newer current implementation. 51 of original 66 paths not paired-read in this wave; actual semantic equivalence not fully classified.

No new Product issues, branches, agent dispatch, ref deletion, publication or deployment. Local artifacts and DMR scene-equivalence not inspected in this wave. Discovery priority is now verified citation residual, limited chapter-boundary reconciliation, and actual testable Reader deltas rather than bulk archive resurrection.


## 13. Wave 11 — citation donor safety and Film 001 scene archaeology (2026-12-07)

Previous W10 exact head bd1c17323134e2aac67a1371adef9d384484607d: AuditRepo Validate and Workflow Preflight both SUCCESS. PR #674 remains open; current metadata mergeable=false, base 9ac5110d8c525382d8100fcec819f5090391e227. Cause not established; no merge or base update attempted.

### TLP — verified limitation in historical stable-citation donor

[#58](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/58) merged into research, not main; six changed paths (workflow, documentation, validator, InlineCitations, essayCitations, essay types). Direct source reads on donor c5fdea9110fb4ef61ac6817b6d02bf9683ef8bbb and main 9b6d7ff382b9cf0bf87effe64e7360295a847e70 confirm 29 rules each. [Current matcher](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/9b6d7ff382b9cf0bf87effe64e7360295a847e70/src/data/essays/essayCitations.ts) uses prefix text; [donor](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/c5fdea9110fb4ef61ac6817b6d02bf9683ef8bbb/src/data/essays/essayCitations.ts) derives IDs from sectionHeading + proseIndex + count + type. Its validator checks resulting ID/sourceIds, but the ID is assigned by the same positional mapping. Concrete counterexample: section «Бурлюк и рождение футуриста» has two paragraph rules at indices 0 and 1, same expected count 2, different sourceIds. Swapping the two otherwise un-IDed paragraphs leaves counts/types unchanged and assigns each the other's sources; a heading rename can also orphan positional locators. This is a source-derived counterexample, not an executed repository mutation or observed production misattribution.

Disposition: salvage design goal and validator checks, NOT the historical position-derived identity. Existing owner should bind explicit stable IDs to authored prose at source, enforce expected source associations independently, cover text edits, same-type swaps, insertion/deletion, heading edits, missing and duplicate IDs, and verify exact 10/10/9 source association baseline before integration. No visual or editorial content change requested. No new lane or Product mutation.

### TLP #595 — one additional paired source inspection

[Current ShareLine](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/9b6d7ff382b9cf0bf87effe64e7360295a847e70/src/components/ui/ShareLine.tsx) versus [donor](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/14293782e053958e541bd15948ea9fa6130aea19/src/components/ui/ShareLine.tsx): current code constructs pathname + native text directive only, quietly handles clipboard failure; donor adds canonical route href, explicit passage ID before the text directive, public-range checks and visible copy-failure feedback. Genuine source delta, not proven current browser failure. Existing Reader owner should verify the callsites and current active candidates, then test delayed article load, repeated lines, unsupported native highlight, clipboard failure, unpublished selection rejection and exact shared address. Do not copy entire donor, already HOLD on core/WebKit/iPhone; source comparisons alone are not browser certification. Remaining per-file W7 residual count not recomputed; no claim that all 51 were inspected.

### DeepMovieReview — historical scene migration largely superseded at source

[Old migration map](https://github.com/FedorMilovanov/DeepMovieReview/blob/film001/scene-migration-readiness-20260916/src/data/films/the-truman-show-scene-migration.ts) records 15 draft buckets, 39 evidence IDs and one direct module consumer. Direct current-main source at 4fc661bfb564318bee37c0df771a5e32c9069dd6:
- [Frozen draft](https://github.com/FedorMilovanov/DeepMovieReview/blob/4fc661bfb564318bee37c0df771a5e32c9069dd6/src/data/films/the-truman-show.ts) explicitly declares itself non-serving research history, not a second canonical package. Its 15 old scene IDs remain by design.
- [Canonical scene inventory](https://github.com/FedorMilovanov/DeepMovieReview/blob/4fc661bfb564318bee37c0df771a5e32c9069dd6/src/data/films/the-truman-show-scene-inventory.ts) declares 21 scene IDs, all marked VERIFIED in the repository. This is recorded verification, not new independent viewing.
- [Canonical evidence](https://github.com/FedorMilovanov/DeepMovieReview/blob/4fc661bfb564318bee37c0df771a5e32c9069dd6/src/data/films/the-truman-show-canonical-evidence.ts): 52 record() calls matched; 38/39 historical IDs are present as record() IDs, the remaining truman-ev-raincloud is explicitly retired with replacement truman-ev-rain. Do not revive the unsupported sequence from the historical draft. ID custody is not proof every observation is accurate.
- [Canonical package](https://github.com/FedorMilovanov/DeepMovieReview/blob/4fc661bfb564318bee37c0df771a5e32c9069dd6/src/data/films/the-truman-show-canonical.ts) maps canonical scenes and already rewires truman-mod-autopsy from historical truman-sc-door to truman-sc-final-act. Same consumer in [#160](https://github.com/FedorMilovanov/DeepMovieReview/pull/160), exact head 34daf42a174e0e5bccaf9e90be41262a026207b6. The candidate adds [kitchen scene study](https://github.com/FedorMilovanov/DeepMovieReview/blob/34daf42a174e0e5bccaf9e90be41262a026207b6/src/data/films/the-truman-show-scene-studies.ts) with canonical evidence bindings and epistemic statuses; these new paths do not exist on checked main. #160 remains integration HOLD, not delivered.
- Disposition: no wholesale restoration of the two September scene-rebuild/readiness refs. Keep provenance; inspect only concrete unresolved observations and existing integration lane. No independent scene viewing, frame comparison, browser or test run here.

No Product writes, new issues, branches, agents, merge, or ref deletion. Local Arena artifacts and owner-history search not performed. Previous W10 chapter 19 candidates and remaining #595 / large archive semantic audit remain open; do not mark global audit complete.

## 14. Wave 12 — canonical custody, integration correction and cross-project current checks (2026-12-07)

Owner returned this session to SUPER MAX GLOBAL after a brief explicit TLP MAX assignment. W11 exact head 96d1fcde3dd3e481360ef13568f42e85096542eb passed both [Workflow Preflight](https://github.com/FedorMilovanov/AuditRepo/actions/runs/47903793161) and [Validate](https://github.com/FedorMilovanov/AuditRepo/actions/runs/47903793482). Intake readback 374 added lines. Compare to current AuditRepo main 63d84a8ff2293cf3c0cf7215328ab43d049a60f2: ahead 9 / behind 3, only this report added on branch; main-side changed paths are three GB system-ci handoff files and TLP closure ledger, no overlap with intake. Exact main report path 404. PR metadata mergeable=false at initial read; no content conflict established, no merge/base rewrite.

### TLP — actual citation losses and self-owned candidate correction

During temporary owner-directed TLP MAX scope, [#676](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/676) was opened by this session, not by a dispatched agent. Current baseline 27d4b22b482651dc9f10044fb87fdb2747bbf896: two old prefixes no longer match revised paragraphs in Mayakovsky Part I (arrests and art-school/Burliuk); the minimum-eight guard concealed two losses. Explicit identities migrated for 29 blocks, exact 68 source associations (21/25/22) present in their respective bibliography definitions, no duplicate IDs, source prose byte-identical after excluding the added identity lines. This confirms a source-level defect beyond W10 theoretical failure; no independently observed production loss. Existing #58 donor positional algorithm not imported. Initial candidate f427f51232dfc4e30e656898c1164b44835afb9c (7 paths) failed actual CI and Content model contract.

Independent W12 read of [CI job 146935574812](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/47907430199/job/146935574812) and [publication job 146935574323](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/47907430165/job/146935574323) establishes two specific failures: direct authoring-module import from citation validator and stale committed discovery manifest. Corrected own existing branch, not another writer's work: 7fe0f8ae exports citation verification through canonical essay index; e5015961 makes validator use that boundary; d865e706c8dda75a6c54414482ac557abbdb9906 commits exact generated manifest from failed CI's delimited output, parsed and compared. Exactly five changed canonical fingerprints (home, articles, three cited essays); URL inventory 47 unchanged, no route state/redirect/policy change. Publication guard and budgets not weakened. Final PR readback nine paths, mergeable=true, draft open; exact-head [CI](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/47911077583) and [Content model contract](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/47911077654) queued. Do not claim test or release PASS, do not merge on old evidence. Manifest and index now overlap other publication lanes; reconcile exact current main before integration. No new Product branch during W12.

### Research — chapter 19 boundary and custody, no duplicate manuscript

Exact Research main a6a6d2fb055557e3d0c4ada0ceffd55bed95b0c2. Directly read current chapters 18, 19, 20, historical alternate ch19, golden chapter ledger 12 and canonical dossier 05. [Chapter 18 #534](https://github.com/FedorMilovanov/Research/pull/534) expressly defers precise May 1966 delegation numbers/detentions/judicial evidence; [Chapter 19 #536](https://github.com/FedorMilovanov/Research/pull/536) covers families/press and 1966 printing request, not the public delegation; [Chapter 20 #537](https://github.com/FedorMilovanov/Research/pull/537) concentrates on later international activity and 1990–1992 legal transitions. This is a genuine narrative boundary candidate, not missing chapters.

- Canonical `БАПТИСТЫ РОССИИ/BOOK_RESEARCH/05-council-of-churches-underground-press-1960-1991.md`, blob 4c8f03f2d15dde369b7e0edf7c177361bc307c3e, 1590 split lines, lines 545–725 preserve May 1966 action, divergent 430/500 estimates, source hierarchy and unclosed original diary/judicial evidence. Ledger `12-iniciativnaya-gruppa-golden-chapter-source-to-claim-2026-09-06.md` rows I16/I17 explicitly retain conflicting counts and recommends «несколько сотен». Thus event and core uncertainty already in canonical custody. Alternate ch19 adds a 400/130 communities report from Reshetnikov/Sannikov; note distinction from 430/130 cities, no forced equivalence or census. The 400 witness and autonomous registration discussion are preserved in donor; not yet independently checked against all source dossiers/primary publications. Ch20 does not substitute for this passage.
- Disposition: existing book editor may add bounded narrative transition from post-1965 conflict to 1966 delegation and distinguish autonomous registration from compulsory affiliation, after source reconciliation and explicit chapter placement. No new manuscript, no whole merge, no claim of external historical verification. Exact arrest counts, names, original diary and legal records remain source-gated.

### Other current owners

- [Milovi School #85](https://github.com/FedorMilovanov/Milovi_School/pull/85) current 366d74acab9ef7c65086fac3f4fd51d0e42be111, open/mergeable: CI, repository hygiene, deep polish audit SUCCESS; gallery and Canon visual acceptance in progress. Body explicitly preserves independent MS-00 security dependency blocker and owner desktop/mobile visual approval. No terminal security or visual closure.
- [TLP #651](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/651) 56003be17421b8ac98af865cbc6f5769c8b07f60: CI, route integrity, secret scanning, merge certification, project contracts SUCCESS; Manual Browser QA and Brand deep audit in progress; deployment skipped. No merge or live certification.
- [Bible Bot #197](https://github.com/FedorMilovanov/bible-bot/pull/197) confirmed merged, 759/759 classification scope retained; six Research source-quorum findings remain separate #664. Open issue search returned only [#137](https://github.com/FedorMilovanov/bible-bot/issues/137) credential rotation/security scanning. No secret values inspected, no provider mutation or runtime certification.

No agent dispatch, ref deletion, new Product lane, deployment or publication during W12. Only self-owned #676 correction and append to existing global report. Remaining work: TLP #595 residual semantic triage, targeted archive custody and local-only Arena evidence; independent owner request recovery. Global completion not claimed.
