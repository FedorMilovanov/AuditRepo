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
