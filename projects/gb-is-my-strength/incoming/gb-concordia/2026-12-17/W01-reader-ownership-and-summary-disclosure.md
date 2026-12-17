# GB CONCORDIA W01 — actual Reader composition, mobile settings scope and Summary consumer bypass

Date: 2026-12-17. Mode: SYSTEM / research-only. Owner: GB CONCORDIA (this ChatGPT session; no separate Arena ID available). Integration authority: MAX GB. Mandate: https://github.com/FedorMilovanov/AuditRepo/issues/609#issuecomment-7818113742
Product source: e86fac109c7d6888d60c0e4c47925e387daf42ca. AuditRepo base/rollback: 283b1e9677ed71ae7050fe2184edb198aa31d24b. No Product source/ref/PR writes, merge or dispatch. Existing ERGON lane and existing MASTER preserved. No new MASTER row authored by CONCORDIA.

## 1. Evidence boundaries

- Product main independently confirmed via GitHub API and gh CLI. Source reads via connector at exact SHA and read-only Git object access in an existing workstation repository (not its checkout content); no worktree writes. Source authority: AGENTS, AGENTS-REFERENCE, OWNER-INVARIANTS, SERIES-ENGINE-GUIDE, current page ownership/profile registry and Reader platform architecture source update 2026-11-09. AuditRepo CORE, DOC_MAP, MASTER and SYSTEM_THEMES consulted for relevant ownership/delivery/overlap; full line-by-line re-audit of unrelated MASTER rows not performed.
- https://gospod-bog.ru/deployments/current.json and https://gospod-bog.ru/deployments/e86fac109c7d6888d60c0e4c47925e387daf42ca/50052178357-1.json read directly; pointer unchanged across the final targeted probe. release and control-plane SHA both e86fac109c7d6888d60c0e4c47925e387daf42ca. Candidate digest sha256:0cdc6cd5821cab55a3bc07981875aa6de8eb8dc4c81f8b5631ebe866abb6cb09, 1563 files, 149917605 bytes, 117 profiles / 116 HTML / 106 sitemap URLs.
- https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/50052178357 attempt 1: original build and promotion jobs completed success. Candidate artifact 17119275289. Downloaded and opened original release-live-deployment artifact 17117472659 (small JSON ZIP): report result PASS, phase complete, finished 2026-12-17T12:50:31.893Z; exact digest and identities above, candidate/live home and declared critical assets match. No independent extraction/re-hashing of the 150MB candidate's individual Reader HTML; live browser responses hashed separately below. Do not equate generic release proof with route-level browser certification.
- Browser: real headless Chrome 158.0.8127.109, Playwright Python; mobile viewport height 880, width 390/320, desktop 1440, service workers blocked, reduced motion reduce, fonts ready. 9 representative routes at 390, 4 at 320 and 4 at 1440, HTTP 200 on all 17. Separate actual mobile tap probe on all 10 Pastor family members. Initial diagnostic failed due to shell non-ASCII regex encoding and invalid assumption that all routes have a .summary-card; discarded in full, corrected ASCII script removed this assumption. Browser/context closed in finally; both corrected probes exited 0. No foreground desktop interaction. Windows WebKit not run (workstation policy); no Firefox, 480px, full theme/reading-preference/print matrix, screenshots or exact PR head acceptance claimed. Credits not exposed.

## 2. Source route census — complete for the registered article/series profile cohort

Method: enumerate exact Git tree data/route-profiles/*.json; select surface series/article and routes present in migration/page-ownership.json; read each owned source path; follow mounted (not merely imported) Astro/MDX component imports with default identifier and matching markup tag, resolving @/ to src/ and relative imports; inspect exact Git blobs with git cat-file --batch; stop traversal at SeriesReaderChrome for owner classification. This is a static graph witness, not exhaustive browser or dynamic runtime coverage. Every one of 88 registered matching profiles classified: 68 reach SeriesReaderChrome, 14 non-shared series profiles (9 Nagornaya, 5 hubs), 6 standalone. Special/catalog/page profiles intentionally excluded. Family counts include companion material and not just data/series.json core membership.

| family | count | actual source composition |
|---|---:|---|
| Gill | 6 | Gill*PageChrome -> SeriesReaderChrome |
| Heart / hard-texts book | 24 | route body -> SeriesReaderChrome with HARD_TEXTS_SERIES |
| Baptist book | 10 | BaptistyRossii*Body -> SeriesReaderChrome with BAPTIST_SERIES |
| Pastor | 10 | AntisovetovBody / PastorSeriesArticlePage / DiotrophesPublishedPage -> SeriesReaderChrome |
| Teen | 7 | TeenSeriesArticlePage -> SeriesReaderChrome |
| Genesis6 | 6 | Genesis6ArticlePage -> SeriesReaderChrome |
| Apostasy | 5 | ApostasySeriesArticlePage -> SeriesReaderChrome |
| Nagornaya | 9 | distinct native route PageHead/PageChrome/MainShell/Footer or Body, not the shared series composition |
| series hubs | 5 | distinct landing/menu/outline roles, no forced article runtime |
| standalone | 6 | route article adapters, not SeriesReaderChrome |

Exact routes (each slug followed by slash; prefixes indicated):

- Gill /articles/: dzhon-gill-chast-1-chelovek, dzhon-gill-chast-2-uchenyi, dzhon-gill-chast-3-nasledie, dzhon-gill-chast-4-ekzeget, dzhon-gill-istoricheskiy-kontekst, dzhon-gill-spravochnik.
- Heart /articles/: chto-bibliya-nazyvaet-serdcem, kak-hranit-serdce, kak-menyaetsya-serdce, krajne-li-isporcheno-serdce, myslennaya-zhizn-serdca, novoe-serdce, osvobozhdennoe-serdce, religioznoe-serdce, rimlyanam-7-veruyushchiy-ili-neveruyushchiy, serdce-hrista-k-nemoshchnym, serdce-i-duh, serdce-i-iskushenie, serdce-i-sokrovishche, serdce-i-telo, serdce-i-yazyk, serdce-ne-v-odinochku, serdce-pod-skorbyu, serdce-spravochnik, skrytye-idoly-serdca, sovest-vnutrenniy-sud, starye-dorozhki-serdca, strah-bozhij-rabskij-ili-synovnij, svoboda-vo-hriste, tma-na-serdce.
- Baptist /baptisty-rossii/: dva-sezda-1884, goneniya-i-sovest, iniciativnaya-gruppa, noch-na-kure, peterburgskaya-liniya, podpolnaya-pechat, sovetskaya-noch, spravochnik, vsehib-1944, yuzhnaya-shtunda.
- Pastor /articles/: 20-antisovetov-pastoru, anatomiya-padeniya-pyat-stadiy, cerkovnaya-disciplina-vlast-granicy-zashchita, diotrefy-nashego-vremeni, kogda-uhodit-kogda-ostavatsya, nesovershennyy-chelovek-v-nesovershennoy-cerkvi, priznaki-zdorovoy-cerkvi, sem-tipov-razlichenie-uchiteley, teksty-pisaniya-kotorymi-manipuliruyut, vernye-i-neizvestnye-zdorovoe-pastyrstvo.
- Teen /articles/: podrostok-za-kadrom-chto-delat-tserkvi, podrostok-za-kadrom-dvoynaya-zhizn, podrostok-za-kadrom-roditelyam-posle-razoblacheniya, sovershennoletie-roditelskaya-vlast-chto-menyaetsya, vzroslaya-doch-otets-brak-soglasie-granitsy-vlasti, vzroslyy-rebenok-doma-dengi-pomoshch-posledstviya, vzroslyy-rebenok-ushel-kontakt-pokayanie-vozvrashchenie.
- Genesis6 /hard-texts/: angely-pod-mrakom-iuda-6-7-2-petra-2, blagovestie-mertvym-1-petra-4-5-6, duhi-v-temnice-noi-kreshchenie-pobeda, enoh-prorochestvoval-iuda-14-15-4q204, kniga-enoha-kotoroy-ne-bylo-kak-raznye-proizvedeniya-stali-korpusom, mozhno-li-doveryat-1-enohu-kanonicheskiy-audit.
- Apostasy /articles/: kogda-chelovek-uhodit-ot-very, otreklis-ot-hrista-istoriya-cerkvi, otstuplenie-chto-govorit-bibliya, otstupniki-biblii-iuda-saul-ierovoam-dimas, petr-i-iuda-padenie-ili-otstuplenie.
- Nagornaya: /nagornaya/, /nagornaya/chast-1/ through /nagornaya/chast-5/, /nagornaya/istochniki/, /nagornaya/nakhodki/, /nagornaya/seriya/.
- Hubs: /baptisty-rossii/, /hard-texts/, /hard-texts/genesis-6/, /otstupniki/, /podrostok-za-kadrom/.
- Standalone: /articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/, /articles/kod-da-vinchi/, /articles/lot-i-sodom/, /articles/nebo-sarsekim-jeremiah-39/, /articles/steven-lawson-samoobman-i-publichnyy-golos/, /hard-texts/otstuplenie-ot-very-iuda-evreyam-6/.

The shared composition owner src/components/article-pilots/_shared/series/SeriesReaderChrome.astro lines 3–15, 41–55 imports GillSeriesRail, GillSeriesMobileBar, GillSeriesOverlay, GillPartTocOverlay, GillReaderSettingsSheet and shared actions/runtime. Historical Gill naming is not family ownership. Its data-reader-engine=series and data-reader-shape reflect flat/book semantics. Head adapters are not automatically duplicate runtimes. Nagornaya native composition separately loads ReaderPreferencesHead and shared site/floating CSS, plus nagornaya/tw.min.css and nagornaya-mobile-toc.css; standalone Hermenevtika has ReaderSettings, FloatingCluster, HermenevtikaRail/MobileBar. Their distinct role is not a defect by itself. Do not force them or hubs into a new universal mega-engine. Source: https://github.com/FedorMilovanov/gb-is-my-strength/blob/e86fac109c7d6888d60c0e4c47925e387daf42ca/src/components/article-pilots/_shared/series/SeriesReaderChrome.astro

## 3. Live browser representative witnesses

All HTTP 200. At 390, seven shared series families each expose engine series, proper shape, article measured width 310.8px, no horizontal overflow (innerWidth=scrollWidth=390), #mobSettingsBtn and #mobSpdBadge each 44x44. Gill and Teen, Genesis6, Apostasy representatives have no .summary-card (do not infer absence of all equivalent editorial abstracts). Nagornaya and standalone lack shared series marker and use different DOM owners; generic article selector captures full shell on Nagornaya, so its article width is not comparable prose measure. #mobPlayBtn is not the correct universal Play selector; no Play/TTS PASS claimed. Summary widths are measured on card, not on hidden list. Desktop different x-position is not in itself a defect.

| representative | shape | 390 article/card width | 320 article/card | 1440 article/card | live HTML SHA256 |
|---|---|---|---|---|---|
| Baptist noch-na-kure | book | 310.8/310.8 | 246.4/246.4 | 734/734 | 0e6cce428bbfeff1083eb0279991b67a23850ee95ab6d79aeeac91936271041b |
| Gill dzhon-gill-chast-1-chelovek | flat | 310.8/absent | 246.4/absent | 734/absent | 55e3011fa1b5c0e0317caa43c2d3cee60ac8ae3f67b641afbf528bd41c0a57f1 |
| Heart chto-bibliya-nazyvaet-serdcem | book | 310.8/310.8 | not run | not run | aaea245c40e3271fe0811313942b2e5e01a3556dba94e1570ecfece326a33115 |
| Pastor 20-antisovetov-pastoru | flat | 310.8/310.8 | not run | not run | b3f25a0d15541ae1404652cbb30dc7bfc8b440c61338bf7c5f94af38a1c18b11 |
| Teen podrostok-za-kadrom-dvoynaya-zhizn | flat | 310.8/absent | not run | not run | 4130eea8e4bf67753a610fc890c451bbfb8fc2736e82cee134064611c0b1ec93 |
| Genesis6 angely-pod-mrakom-iuda-6-7-2-petra-2 | flat | 310.8/absent | not run | not run | 336283dadb1165e8b2c64c9207e807aceac9594be144c210af20884dc2968af3 |
| Apostasy otstuplenie-chto-govorit-bibliya | flat | 310.8/absent | not run | not run | not transcribed |
| Nagornaya chast-1 | independent | not comparable/320 | not comparable/250 | not comparable/702 | c78444d829ebe2e7ba5c84322979fec19d5c9d6dd00d7496f1ddb726fd0451f1 |
| Hermenevtika standalone | article | 310.8/310.8 | 246.4/246.4 | 758.4/682.4 | 761ab597757031a3c37c20e84b28ada39f7028c42990ba0eabcd146c8805cb01 |

Live hash omitted for Apostasy in this table (not transcribed); Nagornaya original console hash c78444d829ebe2e7ba5c84322979fec19d5c9d6dd00d7496f1ddb726fd0451f1.

## 4. Finding A — existing MASTER row must be expanded to all shared families

Disposition CONFIRMED-CURRENT live on exact e86fac109. Existing MASTER row GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM. No new row. Existing Product ERGON draft #2575 (head f373e901367140b4d95d82fa122b11940d660190) has shared CSS patch; keep owner and lane. Its prior diagnostics do not prove this head or all families.

Real touch tap on #mobSettingsBtn followed by visible #gillSettingsOverlay and 350ms settling. Each of seven families at 390: .font-step--sm 19x13, .font-step--lg 30.7x21, .toc-sheet__handle 48x3.7–3.8; center elementFromPoint each target itself. All 21 of 21 measured targets below 24x24 dimension floor. Baptist and Gill repeat at 320. Potential source cohort 68; only 7 representatives at 390 and 2 at 320 actually tapped. Do not claim all 68 browser-tested.

Source owner GillReaderSettingsSheet.astro lines 30–52; shared CSS floating-cluster.css lines 1543, 3612ff, 4218–4230, 4690–4702: clickable handle styled as visible pill and font step intrinsic text-size boxes; no adequate minimum in these current shared declarations. The shared mount and repeated live measurements disprove "Gill-only" or "Baptist needs a separate mobile engine." #2575 patch adds shared min-width/min-height 44px, separates handle visible pill from 28px button geometry and expands font-track. Recommend preserve design and existing owner, verify candidate matrix across all seven families (320/390/480 + short landscape, light/dark/sepia; Chromium/WebKit hosted), 44x44 step targets, handle >=24 (prefer 44 if design allows; current patch 28 requires explicit accepted contract), center and edge hit test, no overlaps, 100->105->100, Escape and focus return, no overflow, candidate/released exact-head proof. Existing series-layout-browser-contract.mjs dynamic family discovery and reader-controls-a11y-browser-contract.mjs can cover scope with targeted assertion; do not make competing test runner. Negative control original CSS/removed min sizes. MAX/ERGON handoff, VERITAS independent certification, AUREA protected visual review.

## 5. Finding B — Pastor Summary consumer bypass (proposed new root, admission MAX only)

Disposition CONFIRMED-CURRENT for 9 main article routes, not all summary variants. Canonical runtime exists and works, but canonical consumer markup is missing. No candidate fix or Product source edits.

Source:
- https://github.com/FedorMilovanov/gb-is-my-strength/blob/e86fac109c7d6888d60c0e4c47925e387daf42ca/js/reader-preferences.js#L329-L388: GBSummaryDisclosure.initialize selects .summary-card, direct .summary-card__head and .summary-card__body, exact Russian heading label; missing heading causes early return. Adds a single native button, count, aria-controls/expanded, panel inert, deep-link and state handling. Do not add a competing controller.
- https://github.com/FedorMilovanov/gb-is-my-strength/blob/e86fac109c7d6888d60c0e4c47925e387daf42ca/src/components/article-pilots/antisovetov/AntisovetovBody.astro#L32-L39: h2 id=kortko with no summary-card__head, canonical direct ol exists. All other eight article MDX files in source graph contain same missing class (line numbers 36,36,38,36,36,37,36,36 respectively; table below). Baptist noch-na-kure Body lines 21–29 and Heart ChtoBibliyaBody lines 16–23 supply correct heading class, same shared SeriesReaderChrome. Live positive comparative cards are collapsed with 44px heading; no engine replacement needed.
- OWNER-INVARIANTS section 3: .summary-card plain-text hard lock. The disclosure button is in heading, not list; preserve thesis text, IDs, emphasis, semantic order, no tooltip/link injection into list.
- Existing first-paint gate scripts/reader-summary-first-paint-browser-contract.mjs lines 1–40 only names Hermenevtika and Nagornaya. Its snapshot locates cards by already-present canonical heading selector, so missing-marker consumer can escape coverage. Extend existing guard to discover semantic summary cards from direct h2/h3 heading text and list, independently of class/owner, then assert required markup and behavior. Require explicit contract for legitimate variants; do not turn every .summary-card into an interactive disclosure.

Live 390px Chrome with serviceWorkers block, reduced motion reduce, fonts ready; wait until window.GBSummaryDisclosure.version === 1; each route HTTP200. All nine have 5 theses, zero a/button/[tabindex] descendants inside the canonical list, no heading class, no owner, no toggle, no aria-expanded. List visible height rounded px:

| /articles/ slug | list px | source mismatch | HTML SHA256 |
|---|---:|---|---|
| 20-antisovetov-pastoru | 1049 | AntisovetovBody.astro:32 | b3f25a0d15541ae1404652cbb30dc7bfc8b440c61338bf7c5f94af38a1c18b11 |
| anatomiya-padeniya-pyat-stadiy | 658 | src/content/articles/{slug}.mdx:36 | 93a7df96ae48ca8848d830b16a266e95f17b4e9ad2c88493a774ce59874e2b4d |
| cerkovnaya-disciplina-vlast-granicy-zashchita | 627 | MDX:36 | fce76f6896a251374b9e5bf83d740887fa89f6b5b78e8611cac36585d548b36b |
| kogda-uhodit-kogda-ostavatsya | 683 | MDX:38 | c691569eaa0d85920e46a333dedb3ef2941436fdde357b8b10252f676a0975d1 |
| nesovershennyy-chelovek-v-nesovershennoy-cerkvi | 665 | MDX:36 | b494a00363feda78befbc1bcd8918d0f833ecaebe93c70ef13ad9a21e0e21c7a |
| priznaki-zdorovoy-cerkvi | 610 | MDX:36 | c258913037690685853f34f4acb0304326d2355e2d00abfaa66ffac481208808 |
| sem-tipov-razlichenie-uchiteley | 802 | MDX:37 | 0264b54e871e70e84bb977bb9d4b9f82d058088550b8031e2fe0c27d00137020 |
| teksty-pisaniya-kotorymi-manipuliruyut | 548 | MDX:36 | e4d15e63301130faa06650c83e71922347ac6e66fb52c244ad8d641b5cb15e05 |
| vernye-i-neizvestnye-zdorovoe-pastyrstvo | 710 | MDX:36 | bd476e480e850ce0db8aac9bc284aaf61c95d2fcecb0229966bfc5ca2fb84e22 |

Diotref dossier (tenth Pastor-related route) two variant cards lack heading class; original live IDs short-summary and faithful-witness-summary; second heading is not "Коротко"; neither has .summary-card__body and measured canonical list count 0. Source DiotrophesDraft.astro:287, FaithfulWitnessSupplement.astro:90. HOLD classification for these two variants; do not claim no content or blanket repair. Live HTML SHA256 b87a2576615f0bca14ca7f6a9f24dedbaec7d924016183c61f347a60946be609.

Causal isolated DOM experiment on 20-antisovetov-pastoru:
1. Baseline id kortko, no class, no owner, list height 1049, 5 theses, 0 forbidden interactive descendants, outer card width 310.8.
2. Execute only diagnostic in Playwright page context:
   document.querySelector('.summary-card > h2').classList.add('summary-card__head');
   window.GBSummaryDisclosure.initialize();
   Result owner=1, open=false, aria-expanded=false, panel height=0, inert=true, 5 theses, 0 forbidden descendants, width 310.8.
3. Real tap .summary-card .gb-summary-toggle: open=true, aria-expanded=true, height=736, inert=false, same count, same width.
4. Real repeat tap: open=false, aria-expanded=false, height=0, inert=true.
5. Reload original route, wait for canonical runtime: original class absent, owner absent, list 1049 again.
This is isolated reversible DOM diagnostic, not source fix, not first-paint or multi-browser certification. It demonstrates exact missing class causality. No data sent or Product changed.

Alternatives:
- No change requires explicit product-approved static-summary exception; no such evidence identified for nine equally structured main Pastor cards.
- Add class to nine consumer headings, retain existing canonical initializer and IDs/content/structure (preferred bounded solution subject to MAX/ERGON visual review). Add source/compiled guard for every semantic card; first-paint delayed/failed/no-JS; browser open/close, keyboard and focus, deep links, print and plain-text lock; compare all nine and positive controls from other families, preserve unique theme and content. If repeated raw markup continues to drift, consider canonical Summary component or validated content schema in a separate authorized scope, not a second Reader.
- Broadening runtime selector to arbitrary h2 would risk unapproved variants, title ambiguity, print and nested cards; do not default to this when the consumer is objectively missing the shared contract.
- Product #2507 current head e558ed4e354a6a3af140fd25604046d3e849e778 changes three pastor HUB files only; not the nine article consumers. #2575 changes CSS/asset revisions only. No competing implementation found by targeted open summary/pastor PR searches; final collision check is MAX responsibility. MASTER existing GBS-SUMMARY-MICROHEADING-READABILITY is related typography, not the same functional consumer bypass. Map to ST-RUNTIME-OWNERSHIP / ST-SOURCE-GUARD-CLOSURE; MAX decides whether separate root or existing broader identity absorbs it.

## 6. Reproduction and follow-through

Use exact Product SHA and current manifest; source-only commands: git ls-tree -r --name-only SHA data/route-profiles; git show SHA:migration/page-ownership.json; read each matching profile and its route source at SHA; recursively resolve mounted Astro/MDX imports to SeriesReaderChrome. Do not inspect dirty worktree content. For live checks use Playwright fresh browser contexts as above. For touch, tap #mobSettingsBtn, wait #gillSettingsOverlay visible, settle 350ms, read getBoundingClientRect() and elementFromPoint(center) for the three exact selectors. For summary, wait canonical GBSummaryDisclosure runtime, snapshot direct heading class, card.dataset.gbSummaryOwner, .gb-summary-toggle aria-expanded, list/panel height and inert, list child count and interactive descendants; perform five-step diagnostic only on isolated page. Hash response.body() and recheck deployment pointer. No live writes. On any moved release repeat affected witness.

W01 substantive evidence ready for MAX admission, not final product closure. Findings A and B have exact source and current rendered live evidence. Remaining: confirm all required reference documents beyond relevant excerpts where needed, candidate per-reader byte comparison if required by acceptance, complete browser/theme/interaction matrix and owner visual acceptance via authorized repair lane. Next research priority after handoff acknowledgement: compare actual Nagornaya/standalone vs shared adapters on width preference, TTS, controls, TOC, state continuity; evaluate specific summary variants/width differences under equal settings, not indiscriminate layout normalization. No new repair branch, MASTER edits, merges or background commitments.
