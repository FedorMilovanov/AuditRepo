> Каноническая AuditRepo-копия intake от 2026-12-16. Текст отчёта ниже сохранён; ссылки на файлы, которые были побайтно одинаковыми, сведены к одному пути. Список соответствий — в `DEDUPLICATION.md`. Исходный intake в `incoming/arena-touch-mobile-controls/` оставлен нетронутым.

# Touch / tap / swipe / mobile controls — evidence intake

## Meta

- Project: «Господь Бог — Сила Моя» (`gb-is-my-strength`).
- Source repo: `FedorMilovanov/gb-is-my-strength`.
- Agent: Arena Agent Mode — independent browser audit.
- Date: 2026-12-16 UTC.
- Audited branch/ref: Product `main` snapshot pinned to `7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f`.
- Audited anchor: production-like `dist` built from the exact Product snapshot; static server at `http://127.0.0.1:8090`; browser witnesses below.
- Environment: local read-only Product clone `/tmp/gb-audit`; production-like build and supplemental probe run with Node `v22.23.4` (initial dependency install used system Node `22.22.3`); Playwright `1.64.1`; Chromium Headless Shell 153; no service workers; network images for the map were locally fulfilled with a synthetic 640×480 PNG only where noted.
- Build mode: production-like `dist`.
- Browser / device: Chromium emulating Pixel 7 Chrome UA, touch enabled, DPR 2; portrait `390×844`, landscape `844×390`. Not a physical handset. Supplemental `probe19` uses Chromium Headless Shell at desktop `1440×900` with keyboard input (no touch emulation) to check arrow-key navigation on three representative routes.
- Scope: article swipe navigation; Nagornaya swipe navigation; library panel handle; Gill mobile chrome; photo viewer / atlas photo modal; selected mobile controls and gesture conflicts.
- Explicit exclusions: source repairs, Product or MASTER changes, broad accessibility audit, physical-device validation, Firefox/WebKit, production/live validation, deferred spaced repetition / SM-2.
- Signal class: Product behavior; local production-like build and browser harness.
- Proof state: reproduced-by-agent; candidate findings only, not verifier-admitted.
- Claim boundary: these observations describe this exact Product anchor and Chromium emulation. They do not establish regression-introduction date, all-route prevalence, native-browser parity, or that a gesture is a product requirement where no canonical contract is cited.
- Preservation boundary: this intake adds only report/evidence/harness under this date directory. MASTER, Product, and shared runtime are unchanged.
- Semantic owner: Product owners of series navigation, highlights/library panel, Gill mobile chrome, article image viewer, and atlas/map photo modal.
- Overlapping active owner/PR/branch check: reviewed the current MASTER and relevant incoming lanes. No exact active touch-swipe, Gill auto-hide, or map-photo gesture owner was found. `SYS-READING-TABLE-KEYBOARD-SCROLL` concerns keyboard access/overflow semantics and is adjacent but not a duplicate. No MASTER row is changed by this intake.

> **Witnesses:** `verified-browser` Chromium touch runs on Product `7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f`; `verified-source` source inspection on the same Product SHA. Browser evidence is local production-like `dist`, not live-site evidence. The two latest supplemental probes below were rerun against the then-current Product `main` SHA `c0200e456a509fc445cf3243c86ef641698e2123`; their evidence is kept separately so historical-anchor results remain distinguishable.

### Current Product `main` recheck — `c0200e456a509fc445cf3243c86ef641698e2123`

- Snapshot was fetched from `origin/main` and checked out detached at `c0200e456a509fc445cf3243c86ef641698e2123` (`2026-12-19T14:39:12+03:00`). `git diff --name-status 7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f FETCH_HEAD --` over the touch-owner source paths (`js/floating-cluster-controller.js`, `js/reader-library-presenter.js`, `css/floating-cluster.css`, `css/highlights-runtime.css`, `src/runtime/article-image-viewer.js`, `karty/_engine/map-engine.js`) was empty: these targeted implementations have no file-level delta between the old anchor and this current main snapshot.
- Dependencies installed with Node `22.23.4`; production-like `npm run strangler:build` passed (115 Astro pages; 1087 legacy files copied; all post-build guards passed). Build reported 0 errors, 7 Astro hints, Shiki `greek` fallback notices, and the existing unresolved OG image warning. This is a local build, not production/live validation.
- Current-snapshot browser refresh batch (touch viewport `390×844` unless stated):
  - **Swipe resolver / Baptisty series:** probe10 again shows a right/`prev` swipe on `/baptisty-rossii/noch-na-kure/` displaying «НАЗАД · 1884: два съезда» and navigating to `/baptisty-rossii/dva-sezda-1884/`; the left/`next` control case reaches `/baptisty-rossii/yuzhnaya-shtunda/`. Probe12 repeats both directions across 10 Baptisty routes (20 gestures); only the same wrong `noch-na-kure` prev target is observed, and all runs have empty page-error arrays. [probe10 JSON](evidence/probe10.json), [peek screenshot](evidence/noch-na-kure-wrong-prev-peek.png), [probe12 matrix](evidence/probe12.json).
  - **Nagornaya in-article swipe:** probe15 again yields no peek and no URL change for all 10 directions across Parts I–V, including all 8 in-range directions; the controller is present, but only SEO head `link[rel]` entries exist (no body `a[rel]` or `.gbs2-next-card`). No page errors. This runtime result alone does not make swipe navigation a confirmed product contract. [probe15](evidence/probe15.json).
  - **Library handle and Gill mobile chrome:** probe21 again shows 200 px handle drags up/down leave the library panel unchanged/open, while backdrop, Escape, and close-button actions close it (five cases, no page errors). Probe22 repeats the Gill chrome scroll/tap sequence on six routes: scroll-down hides the top bar but not the bottom bar; a paragraph tap does not restore it; scroll-up does. No page errors. [probe21](evidence/current-main-c0200e4/probe21.json), [probe22](evidence/current-main-c0200e4/probe22.json).
  - **Image-viewer/modal checks:** probe18 reconfirms that article image viewer and atlas photo modal close via their visible close buttons and Escape; closing the atlas photo keeps the place panel open (no page errors). Probe23 confirms left/right swipes on the article viewer image leave the viewer open and the Gill I URL unchanged. Probe24 reconfirms that a left swipe beginning on the atlas modal close button advances to the next photo just as an image-origin swipe does; a synthetic 640×480 PNG was used to stabilize the modal image target. Both modal runs have no page errors; the control-origin gesture remains owner/contract-dependent, not a new defect classification. [probe18](evidence/probe18.json), [probe23](evidence/current-main-c0200e4/probe23.json), [probe24](evidence/current-main-c0200e4/probe24.json).
  - The earlier current-snapshot checks remain: probe27 confirms gestures over the open Nagornaya menu do not navigate/close it, and its menu content exactly fits the viewport; probe28 confirms title/list-origin down-swipes do not move/close the library panel and its empty-state list has no overflow. [probe27](evidence/current-main-c0200e4/probe27.json), [probe28](evidence/current-main-c0200e4/probe28.json).
- Rerunnable harnesses for this batch are under [harness/current-main-c0200e4/](harness/current-main-c0200e4/). Probes 10/12/15/18 expect the production-like `dist` at `http://127.0.0.1:8090`; probes 21/22/23/24/27/28 serve that dist themselves. Probes 18/24 use the saved [synthetic 640×480 PNG fixture](evidence/current-main-c0200e4/photo-fixture.png); no external image content was used. Engine was Playwright `1.62.1` with Chromium `158.0.8127.0`; the harnesses configured a Chrome 153 mobile UA. Chromium touch emulation only, not a physical device.
- Scope/claim boundary: these refreshes confirm the same narrow behaviors on this current snapshot for the ten listed probes; they do not refresh the remainder of this report’s Product-`7d98a58` probes, test all routes/devices, or establish that swipe interactions are contractually required. No Product or MASTER file was changed; these remain evidence-intake observations, not accepted findings.

## 1. New observations

### Supplemental witness `KEYBOARD-SERIES-ARROW-CHECK`

- Purpose: check whether the observed swipe-navigation behavior also appears on the keyboard path; this is a cross-input corroboration, not a new independently accepted finding.
- Method: production-like dist at the pinned Product anchor; Chromium Headless Shell, desktop viewport `1440×900`, focus left on `BODY`, no form/contenteditable focus; press one arrow key and record URL before/after plus page errors.
- Results: `ArrowLeft` on `/baptisty-rossii/noch-na-kure/` navigates to `/baptisty-rossii/dva-sezda-1884/`, the same future/second card identified as «Через две главы» and the wrong `prev` target in the touch finding. `ArrowRight` on `/nagornaya/chast-2/` leaves URL unchanged; this matches the route’s lack of resolver targets, not evidence that the keyboard path universally lacks navigation. `ArrowRight` on Gill I opens Gill II as expected. All three have `errors: []`.
- Evidence: [probe19.json](evidence/probe19.json); [harness](harness/probe19.mjs).
- Scope: adds only representative route/key witnesses. It does not test all routes, focus states, key repeat, modifier keys, or physical keyboard/browser combinations, and does not change the existing candidate classifications or owner decisions.

### Observation `TOUCH-MOBILE-SWIPE-PREV-DIRECTION`

- Title: Правый свайп «назад» на `noch-na-kure` уводит вперёд по серии.
- Kind: defect.
- Suggested impact: medium.
- Route(s) / owner(s): `/baptisty-rossii/noch-na-kure/`; shared `initSwipeNav` / series-card resolver.
- Observed on anchor: да, Chromium touch, 390×844.
- Expected: правый свайп означает `prev`; он должен перейти только к действительной предыдущей части либо не выполнять навигацию, если её нет — не выбирать будущую статью.
- Actual: страница показывает две карточки: «Дальше · 2 из 9» → `../yuzhnaya-shtunda/` и «Через две главы» → `../dva-sezda-1884/`. Правый свайп показывает peek с заголовком «1884: два съезда» под меткой «Назад» и затем открывает `/baptisty-rossii/dva-sezda-1884/`. Левый свайп корректно открывает `yuzhnaya-shtunda`.
- Reproduction: открыть маршрут на touch viewport; провести горизонтально вправо от `x=80` на 280 px в области текста; дождаться URL после commit. Затем повторить влево как контроль.
- Evidence type: verified-browser; corroborated by verified-source.
- Evidence: [touch-results.json](evidence/touch-results.json) (`nochNaKure`), [probe10.json](evidence/probe10.json), [probe12.json: 20-gesture серия](evidence/probe12.json), [прямой кадр peek «НАЗАД · 1884: два съезда»](evidence/noch-na-kure-wrong-prev-peek.png), [harness](harness/probe10.mjs), [полный sequence harness](harness/probe12.mjs). Source: [`resolveSeriesLink` и направления жеста][swipe-source].
- Confidence: high.
- Limitations of this method: вся Baptisty серия проверена в Chromium emulation, не на физическом устройстве. `probe12.json` прогнал обе swipe-направления на девяти статьях серии и справочнике (20 gestures): только `noch-na-kure` right/prev выбрал неверную вторую карточку; остальные 19 действий согласуются с порядком/границами серии. Кадр peek зафиксирован отдельно до touchend в [probe10.json](evidence/probe10.json).
- Possible mechanism: fallback выбирает для `prev` первую карточку, у которой текст не содержит `/дальше/i`; это включает карточку «Через две главы», хотя её href указывает на будущую часть.
- Related existing findings: точного совпадения в текущем MASTER не обнаружено; это не общий вопрос существования навигационной системы.
- Applicability: touch path входит в `initSwipeNav`; конкретный `gbs2-next-card` и итоговый URL зафиксированы на указанном якоре.
- What this evidence does **not** prove: что карточка `dva-sezda-1884` сама по себе неверна для обычного клика, или что все серии используют одинаковую семантику карточек.

### Observation `TOUCH-NAGORNAYA-SWIPE-NAV-NOOP`

- Title: На Нагорной свайпы не активируют соседние части, хотя переходы доступны по меню.
- Kind: candidate defect (swipe contract still needs owner confirmation).
- Suggested impact: low (the menu and most end-of-article links provide working alternatives).
- Route(s) / owner(s): `/nagornaya/chast-1/`–`/nagornaya/chast-5/`; shared swipe-navigation controller / Nagornaya link projection.
- Observed on anchor: да, touch 390×844.
- Expected, if swipe navigation is intended on this controller: in-range left/right gestures on the article text resolve to the adjacent «next/previous» target.
- Actual: all five parts have 0 `.gbs2-next-card` and 0 body `a[rel=prev|next]`; adjacent SEO `link[rel]` targets are in `<head>`. All 8 in-range swipes (next on I; prev/next on II–IV; prev on V) show no peek and leave URL unchanged. Both boundary directions also stay put, as there is no neighbor.
- Alternative navigation observed: touch taps on the mobile menu’s adjacent chapter entries succeeded for all 8 in-range directions (I→II; II↔I/III; III↔II/IV; IV↔III/V; V→IV). Six of those eight directions also have direct end-of-article links (I→II, II↔I/III, III↔II/IV, V→IV); Part IV has none in the article body, but its mobile menu entries work in both directions.
- Reproduction: [probe15.json](evidence/probe15.json) contains the 5-part × 2-swipe matrix; [probe25.json](evidence/probe25.json) inventories bottom links and touch-tests the six present end-of-article links; [probe26.json](evidence/probe26.json) touch-tests all eight adjacent mobile-menu links. All completed without page errors.
- Evidence type: verified-browser; corroborated by verified-source.
- Evidence: [probe15.json](evidence/probe15.json), [probe25.json](evidence/probe25.json), [probe26.json](evidence/probe26.json), [touch-results.json](evidence/touch-results.json) (`nagornayaSwipe`), [harnesses](harness/probe15.mjs), [probe25](harness/probe25.mjs), [probe26](harness/probe26.mjs). Source: [`resolveSeriesLink`][swipe-source].
- Confidence: high for observed no-op and working alternative taps; product requirement for swipe remains unconfirmed.
- Limitations: TOC-as-alternative and physical-device behavior were not tested; browser evidence is Chromium touch emulation.
- Possible mechanism: resolver reads only body `a[rel="prev|next"]` or `.gbs2-next-card`; SEO `link[rel]` in `<head>` is not an interactive resolver target.
- Related existing findings: exact active touch-navigation duplicate not found; separate from `SYS-READING-TABLE-KEYBOARD-SCROLL`.
- What this evidence does **not** prove: that swipe navigation is contractually required or that alternative controls are absent; drawer and bottom links mitigate discoverability/impact but do not make the swipe path functional.

### Supplemental witness `LIBRARY-HANDLE-DIRECTION-AND-CLOSE-CONTROLS`

- Purpose: extend the handle's one-direction test, check whether vertical drag anywhere on the panel moves/dismisses it, and verify explicit/non-drag close paths; candidate classification remains owner-dependent.
- Method: on Gill I at touch viewport `390×844`, open the library with a real CDP touch tap on `#gb-hl-fab`; in separate sessions drag the center of `#gb-hl-handle` 190 px down/up, swipe down 220 px from the title and list, then separately test backdrop tap, Escape, and touch tap on `#gb-hl-close`. Record dialog/ARIA/inert state, panel/handle geometry, FAB expanded state, focus, list scroll, and page errors.
- Results: handle swipes in both directions and downward swipes from title and list leave the panel open and unchanged at `top≈135 px`, `390×709 px`, transform `none`; handle remains `34×4 px`. The list has no overflow at this empty-state (`scrollHeight=clientHeight=318`). Backdrop tap, Escape, and close-button touch each close the panel, set `aria-hidden=true` and `inert`, set FAB `aria-expanded=false`, and restore focus to `#gb-hl-fab`. All seven cases report `errors: []`.
- Evidence: [probe21.json](evidence/probe21.json) (handle + explicit close paths), [probe28.json](evidence/probe28.json) (title/list origin); [probe21 harness](harness/probe21.mjs), [probe28 harness](harness/probe28.mjs).
- Scope: one Chromium mobile emulation, not physical-device evidence; confirms tested drags do not move the panel and explicit close paths work, but does not establish whether panel dragging is a promised product interaction.

### Observation `TOUCH-LIBRARY-HANDLE-DRAG-NOOP`

- Title: Видимый верхний handle мобильной библиотеки не реагирует на перетаскивание.
- Kind: defect (кандидат; трактовка визуального affordance требует подтверждения владельца).
- Suggested impact: low–medium.
- Route(s) / owner(s): Gill I `/articles/dzhon-gill-chast-1-chelovek/`; `#gb-hl-panel` / `#gb-hl-handle`.
- Observed on anchor: да, touch 390×844.
- Expected: если узкая горизонтальная полоска является drag-handle, перетаскивание вниз должно перемещать/закрывать панель либо affordance должна быть устранена/получить иной доступный контракт.
- Actual: FAB открывает реальную библиотеку. Виден `#gb-hl-handle` (34×4 px, display block, `aria-hidden=true`). Drag вниз на 200 px от handle оставляет панель на том же `top≈135 px`, backdrop открытым, inline transform пустым, computed transform `none`.
- Reproduction: открыть библиотеку через `#gb-hl-fab`; провести от центра `#gb-hl-handle` вниз на 200 px.
- Evidence type: verified-browser; corroborated by verified-source.
- Evidence: [touch-results.json](evidence/touch-results.json) (`libraryDrag`), [скрин открытой панели](evidence/library-panel.png), [harness](harness/touch-harness.mjs). Source: [рендер handle][library-source], [его декоративный CSS][library-css].
- Confidence: high для no-op; medium для классификации как дефекта без подтверждённого контракта.
- Limitations of this method: supplemental [probe21.json](evidence/probe21.json) separately checks drag up, backdrop, Escape, and the close button on Chromium mobile emulation; no physical iOS/Android device was tested, and the product contract for handle dragging still requires owner confirmation.
- Possible mechanism: handle создаётся как aria-hidden `div`; в исходниках не найден listener/gesture owner для `#gb-hl-handle`; CSS задаёт внешний вид и размеры, но не взаимодействие.
- Related existing findings: никаких найденных активных записей по drag handle; следует отличать от поведения закрытия TOC sheets.
- Applicability: точка касания была по фактическому центру отрисованного handle; измерены геометрия до и после жеста.
- What this evidence does **not** prove: что панель обязана быть сворачиваемой свайпом; доступность кнопок/клавиатуры библиотеки не аудировалась здесь.

### Supplemental witness `GILL-CHROME-SIX-ROUTE-REPEAT`

- Purpose: determine whether the previously observed Gill mobile-chrome behavior is limited to Gill I or repeats across the set of Gill article surfaces; this adds route coverage, not a new candidate classification.
- Routes: historical context, Gill parts I–IV, and the Gill guide (`probe22.json`).
- Method: Pixel 7 Chrome touch emulation at `390×844`; on each route record initial bars, programmatically scroll to Y=1700, touch a visible paragraph, then scroll up by 120 px. Record bar geometry/visibility, `.gbs2-world` state, tap hit target, and page errors.
- Results: all six routes show the top bar at y=−83 after scroll (world class `gbs2-tbhidden`) while the bottom bar remains visible at y=772; paragraph taps do not clear the hidden state; scrolling up by 120 px clears it and returns the top bar to y=0. All six routes had valid paragraph tap points and `errors: []`.
- Evidence: [probe22.json](evidence/probe22.json); [harness](harness/probe22.mjs).
- Scope: confirms the same Chromium-emulated behavior across the six sampled Gill surfaces, but does not establish physical-device parity or whether the canonical v2.9 reference is binding on all these current routes.

### Observation `TOUCH-GILL-CHROME-PARTIAL-AUTOHIDE`

- Title: При прокрутке Gill скрывается только верхняя панель; tap-to-toggle не работает.
- Kind: defect (расхождение с каноническим Gill v2.9).
- Suggested impact: medium.
- Route(s) / owner(s): Gill I; `[data-gill-v16]` mobile chrome.
- Observed on anchor: да, 390×844.
- Expected: канонический reference v2.9 прячет обе панели при scroll-down (`topBar` и `botBar`) и переключает chrome тапом по пустому тексту статьи; scroll-up или tap показывает панели.
- Actual: после прокрутки до `Y=600–1700` выставляется `.gbs2-tbhidden`; верхняя панель уезжает вверх (`top≈−83`, скрыта), нижняя остаётся видимой у `top≈772`, `height≈72`, transform `none`. Tap по тексту при скрытой верхней панели не меняет состояние. Небольшой scroll-up снимает класс и возвращает верхнюю панель.
- Reproduction: Gill I → scroll до 600 и далее → проверить обе панели; при Y≈1700 tap по текстовому абзацу; затем scroll-up на 120 px.
- Evidence type: verified-browser; corroborated by verified-source and canonical reference.
- Evidence: [probe5.json](evidence/probe5.json), [touch-results.json](evidence/touch-results.json) (`chromeTapToggle`), [скрин после scroll-up](evidence/gill-chrome-after-tap.png), [скрин после scroll-up](evidence/gill-chrome-scrollup.png), [commands.log (исходный файл не был приложен)](../DEDUPLICATION.md). Source: [CSS скрывает только top bar][chrome-source]; [канонический v2.9 README][gill-reference] и его `hideChrome`/tap handlers.
- Confidence: high.
- Limitations of this method: supplemental [probe22.json](evidence/probe22.json) repeats the behavior on six Gill surfaces in Chromium touch emulation; the comparison remains with a locally archived canonical mockup, not current production UI, and no physical device was tested.
- Possible mechanism: нынешняя CSS-ветка адресует только `.mobile-top-bar`; код не переводит `is-hidden` на обе панели и не устанавливает tap-to-toggle на article body.
- Related existing findings: рядом с мобильными control/display owners; точного активного Gill chrome auto-hide finding в MASTER не найдено.
- Applicability: экран и класс/геометрия баров измерены после реальных scroll/tap gestures; v2.9 обозначен в `references/gill-mobile/README.md` как CANONICAL.
- What this evidence does **not** prove: что все текущие Gill экраны должны быть пиксельно идентичны mockup, или что элементы нижней панели не работают при её постоянной видимости.

### Observation `TOUCH-ARTICLE-IMAGE-VIEWER-GESTURE-LIMIT`

- Title: В полноэкранном просмотре изображения статьи pinch не увеличивает изображение, вертикальный swipe не закрывает просмотр.
- Kind: improvement (кандидат на продуктовый дефект; явный жестовый контракт не найден).
- Suggested impact: low.
- Route(s) / owner(s): Gill I article image viewer `.img-viewer`.
- Observed on anchor: да, touch 390×844.
- Expected: если viewer должен поддерживать touch-zoom/dismiss, pinch должен изменять масштаб самого изображения, а swipe-down — закрывать viewer.
- Actual: viewer открывается штатным tap; изображение имеет ширину около 366 px. После pinch ширина и `transform` не меняются; вертикальный swipe оставляет `.img-viewer.is-open`. Штатная кнопка «Закрыть»/Escape остаётся доступной.
- Reproduction: tap article image; pinch outward на изображении; затем swipe вниз на изображении; проверить геометрию и open state.
- Evidence type: verified-browser; corroborated by verified-source.
- Evidence: [touch-results.json](evidence/touch-results.json) (`imageViewer`), [снимок viewer](evidence/img-viewer.png), [harness](harness/touch-harness.mjs). Source: [article image viewer runtime][image-viewer-source].
- Confidence: high для наблюдаемого поведения; low–medium для продуктовой необходимости.
- Limitations of this method: один article image и Chromium emulation; не сравнивалось с физическими браузерами.
- Possible mechanism: viewer реализует open по click и close кнопкой/backdrop/runtime, но не регистрирует touch/pointer pinch или vertical-dismiss gesture.
- Related existing findings: не дублирует atlas photo modal — разные владельцы/реализации.
- Applicability: два touch-жеста отправлены, пока modal image являлось целью.
- What this evidence does **not** prove: отсутствие обязательства по жестовому zoom/dismiss; кнопка закрытия проверена только как присутствующий штатный путь.

### Observation `TOUCH-ATLAS-PHOTO-MODAL-GESTURE-LIMIT`

- Title: Фото-модалка атласа поддерживает горизонтальную смену фото, но не pinch или swipe-down dismiss.
- Kind: improvement (кандидат на продуктовый дефект; явный жестовый контракт не найден).
- Suggested impact: low.
- Route(s) / owner(s): `/karty/avraam/?place=ur`; atlas `photoModal`.
- Observed on anchor: да, touch 390×844; изображения Wikimedia подменялись только в тестовом контексте.
- Expected: если полноэкранный photo viewer имеет touch-zoom/dismiss контракт, pinch должен менять масштаб фото, swipe-down закрывать overlay; горизонтальное переключение остаётся отдельным действием.
- Actual: modal открывается с full source `?width=1280` и подписью. Левая/правая gallery swipe подтверждена в исходном прогоне; focused retest начинает вертикальный жест с центра реально отрисованного `.me-photo-modal__img` (`351×263 px`). Pinch оставляет image width 351 px и transform `none`; swipe-down сохраняет `.me-photo-modal--open`. Кнопка закрытия присутствует.
- Reproduction: открыть `/karty/avraam/?place=ur`; в tab «Фото» активировать «Загрузить фото»; открыть загруженное изображение; pinch и затем swipe вниз по изображению. В браузерном контексте Wikimedia URL заменён синтетическим 640×480 PNG, чтобы жест начинался на полноразмерной видимой цели.
- Evidence type: verified-browser; corroborated by verified-source.
- Evidence: [probe8.json](evidence/probe8.json) (gate→image→modal и горизонтальный swipe), [focus-retest.json](evidence/focus-retest.json) (реальная геометрия и вертикальный/pinch retest), [открытая photo-modal](evidence/map-photo-modal-open-fullsize.png), [harness](harness/probe8.mjs) и [focused retest](harness/focus-retest.mjs). Source: [photo modal touch handlers][map-photo-source].
- Confidence: high для наблюдаемого поведения; low–medium для продуктовой необходимости.
- Limitations of this method: сетевые фотографии не загружались напрямую; synthetic PNG стабилизирует размер, но не воспроизводит текстуру/пропорции оригинальных фото. Chromium emulation, не физический телефон.
- Possible mechanism: modal реализует touchstart/touchend только по горизонтальной оси X для следующего/предыдущего фото; обработчиков pinch scale и vertical dismiss нет.
- Related existing findings: отдельный от article `.img-viewer` owner; не смешивать в один технический root cause.
- Applicability: повторный тест начинался по центру открытого `img`, а не по backdrop; image bounds не были нулевыми.
- What this evidence does **not** prove: что zoom/dismiss обязателен; не касается согласия/гейта `photoLoading: 'on-demand'`, который работает как задумано.

### Supplemental witness `ATLAS-PHOTO-MODAL-CONTROL-ORIGIN-SWIPE`

- Purpose: verify whether a horizontal gallery gesture begun on the modal close button is treated as a control gesture or as gallery navigation; this is a review candidate only, not an admitted defect.
- Method: `/karty/avraam/?place=ur`, mobile Chromium emulation `390×844`; open the photo modal after using the on-demand photo gate, with Wikimedia responses replaced by a synthetic 640×480 PNG. In one fresh run swipe left 220 px from the center of the 44×44 close button; in a control run swipe left from the center of the displayed image.
- Results: both gestures keep the modal open and advance from the first photo «СЕЙЧАС» to the next photo «УР · ЛИРА»; the source and caption change. Both have `errors: []`. A normal close-button tap was separately verified in `probe18.json`.
- Evidence: [probe24.json](evidence/probe24.json); [harness](harness/probe24.mjs). Source corroboration: [photo modal touch handlers][map-photo-source] at the pinned Product SHA register `touchstart`/`touchend` on the modal root and do not filter `event.target`; direction and photo index alone choose the adjacent image. This matches the observed control-origin behavior.
- Historical reference check: the archived July 7 strategy at Product SHA `75f807b73aea28281ff132794c38d8a937cc9cfa` says «Photo modal + swipe + click-to-enlarge (как сейчас, OK)» ([engine-contract strategy](../../../incoming/arena-agent-karty-strategy/2026-07-07/ENGINE-CONTRACT-RETHINK.md), §1.4). This supports that gallery swipe existed as a feature at that older anchor, but says nothing about whether control-origin swipes are intentionally included; it is not a binding interaction spec for the audited SHA.
- Interpretation boundary: runtime behavior and its source mechanism are clear at this anchor, but whether a swipe starting on a visible close control should instead be ignored is still an owner/interaction-contract question. The root-level handler may indicate an intentional whole-modal swipe zone, but does not by itself settle UX intent. Do not count this as an additional defect without that decision.

## 2. Confirmations and extensions

### Confirm selected touch controls on this anchor

- Evidence angle added: реальное touch interaction, а не только наличие обработчиков в DOM/source.
- My evidence anchor: `7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f`, Chromium emulation 390×844, отдельные landscape checks.
- Result: same symptom / broader coverage.
- What this changes: закрывает описательные проверки touch surface; эти позитивные результаты не снимают отдельные дефекты выше.

| Surface | Result | Evidence |
|---|---|---|
| Gill series swipe | pass: 6-route/12-gesture matrix; all 11 available neighbor directions land on the corresponding authored card; the one boundary direction (no previous item on historical-context page) correctly stays put. Existing run also confirms peek and swipe-tip | [probe14.json](evidence/probe14.json), [touch-results.json](evidence/touch-results.json) |
| Heart series swipe | pass: both multi-card routes × both directions (4/4) land on their «Назад»/«Дальше» cards | [probe16.json](evidence/probe16.json) |
| Hub edge-swipe | pass: right-edge swipe opens first Baptisty article | [touch-results.json](evidence/touch-results.json) |
| Swipe-down sheets | pass: Gill TOC/settings, HM settings, and Nagornaya TOC close through real close controls | [touch-results.json](evidence/touch-results.json), [sheet screenshot](evidence/nagornaya-btoc-after-swipe.png) |
| Speedrail | pass: tap opens; horizontal drag scrolls rail 0→116 px | [probe5.json](evidence/probe5.json), [screenshot](evidence/gill-speedrail.png) |
| Map + Atlas canvas | pass: pinch changes viewBox/scale; pan changes viewBox; `touch-action:none` | [touch-results.json](evidence/touch-results.json) |
| Quiz on Hermenevtika | pass: real tap opens four options | [touch-results.json](evidence/touch-results.json), [screenshot](evidence/quiz-inline-herm.png) |
| Gill horizontal table/shelf | pass: actual overflowing table and shelf scroll horizontally; URL does not navigate | [probe6.json](evidence/probe6.json) |
| Nagornaya non-gesture navigation | pass: mobile menu taps navigate through all eight available adjacent directions; six directions also have working end-of-article links | [probe25.json](evidence/probe25.json), [probe26.json](evidence/probe26.json) |
| Nagornaya open-menu gesture containment | pass: horizontal swipes over a chapter link in the open mobile menu do not navigate or close the menu; vertical swipe leaves page/menu at rest because menu content exactly fits viewport height | [probe27.json](evidence/probe27.json), [harness](harness/probe27.mjs) |
| Article image-viewer swipe containment | pass: left/right touch swipes over the open image leave the modal open and the underlying Gill I URL unchanged; no page errors | [probe23.json](evidence/probe23.json), [harness](harness/probe23.mjs) |
| Atlas photo-modal close-control swipe | observed: left swipe from close button advances to next photo just like image-origin swipe; contract not established, so not a defect claim | [probe24.json](evidence/probe24.json), [harness](harness/probe24.mjs) |
| Viewport | pass: sampled routes include viewport meta; portrait `innerWidth=390`, document scroll width 390; no viewport-width overflow detected | `probe3` result retained in session notes; initial raw output was not persisted as an evidence file. This is a scope limitation, not a failure claim. |

### Supplementary targeted probes (2026-12-16)

These checks resolve the remaining exploratory items without adding new defect claims:

- **20 антисоветов — quiz/study overlap:** `/articles/20-antisovetov-pastoru/` exposes one «Проверь себя 10» launch. A real tap expands `#gbAnalyticsStudy` into question 1 of 10; the runtime keeps `quizLaunchCount=0` and `quizWrapperCount=0`. The placeholder wraps the study details, not a second competing quiz. **No overlap defect found.** [probe9.json](evidence/probe9.json), [screen](evidence/20-antisovetov-study-quiz.png).
- **Nagornaya theme at 1440×900:** `.nag-sidebar-theme-btn#themeToggle` is visible (`display:flex`, `visibility:visible`, opacity 1, 34×34 px at x=20/y=117). No theme-button-hidden defect in this desktop probe. [probe9.json](evidence/probe9.json).
- **Map place-panel swipe:** horizontal swipe across the `.me-content` prose changes the deep link from `?place=ur` to `?place=urfa`; a same-direction swipe beginning on the close button leaves `?place=ur` and the panel open. The place-navigation gesture works and rejects the control-origin swipe. [probe9.json](evidence/probe9.json), [screenshot](evidence/map-panel-swipe-controls.png), [probe9 harness](harness/probe9.mjs).
- **Hard-texts body identity:** hub `/hard-texts/genesis-6/` has no `data-gbs2-series` on body (not an article); article `/hard-texts/angely-pod-mrakom-iuda-6-7-2-petra-2/` declares `genesis-6`; `/articles/sovest-vnutrenniy-sud/` declares `hard-texts`. This matches the previously noted route-specific series values; no new defect inferred. [probe9.json](evidence/probe9.json).
- **Swipe beginning on an interactive button:** with the Hermenevtika quiz open, a 200 px horizontal touch gesture starting on the first `.quiz-option` produced no swipe peek/navigation and did not select the answer. This confirms the controller's control-target rejection on this sample; the earlier overlay-open no-navigation check also remains in [touch-results.json](evidence/touch-results.json). [probe11.json](evidence/probe11.json), [screenshot](evidence/swipe-started-on-quiz-button.png), [probe11 harness](harness/probe11.mjs).
- **Avraam panel swipe-down close:** from the open `?place=ur` mobile panel with `.me-content.scrollTop=0`, a downward swipe closes the panel and removes the deep-link query; no page errors. This is a confirmed working path, not a finding. [probe13.json](evidence/probe13.json), [screenshot](evidence/map-panel-swipe-down.png), [probe13 harness](harness/probe13.mjs).
- **All card-bearing swipe-resolver surfaces:** a parsed production-dist census finds 46 routes with `.gbs2-next-card`: 15 multi-card and 31 single-card. The 15 multi-card routes—four Gill articles, nine Baptisty articles, and two heart-series pages—have 36 directional gestures. The sole wrong target remains `noch-na-kure` right/prev; Gill and both heart-series pages resolve their authored card directions, and the other Baptisty routes pass. A supplemental matrix then tested both directions on all 31 single-card routes (62 gestures; “next” is a left swipe and “prev” is a right swipe): the eight explicit “Дальше” cards navigated only on next/left swipe; the four explicit “Назад” cards navigated only on prev/right swipe; all 12 available explicitly labelled target attempts reached their card, and opposite-direction attempts stayed put. On 18 cards labelled as related “К части…” links (not explicit prev/next), right/prev gestures selected the sole card while left/next stayed put. The remaining `/hard-texts/` hub card is labelled “Начать книгу”; that hub does not load the swipe controller and stayed put both ways. This reports runtime behavior only: relation-card direction/adjacency is not established, so these cases are not classified as defects. Across probe20 there were no page errors. [card-census.json](evidence/card-census.json), [single-card matrix](evidence/probe20.json), [probe20 harness](harness/probe20.mjs), [Gill matrix](evidence/probe14.json), [Baptisty matrix](evidence/probe12.json), [heart-series matrix](evidence/probe16.json).
- **Boundary check on the hard-texts hub:** `/hard-texts/` has a «Начать книгу» card but does not load `floating-cluster-controller`; both test gestures therefore remain stationary with no peek. This is outside that controller’s swipe owner and is not filed as a defect. [probe17.json](evidence/probe17.json), [probe17 harness](harness/probe17.mjs).
- **Explicit image-viewer close controls and swipe containment:** both article `.img-viewer` and atlas `.me-photo-modal` open from touch, close after a real tap on the 44×44 close button, and close on Escape. Article focus returns to the opener image; closing the atlas photo keeps its place panel open. A separate Gill I run swipes both directions across the loaded article viewer image; the image modal stays open and the underlying route remains unchanged. No page errors. This confirms the pinch/swipe-dismiss gaps do not strand the tested overlays or cause series navigation under the article viewer; in absence of a binding pinch/dismiss contract they remain optional improvements, not admitted defects. [probe18.json](evidence/probe18.json), [probe23.json](evidence/probe23.json), [probe18 harness](harness/probe18.mjs), [probe23 harness](harness/probe23.mjs).

### Challenge `MAP-P1-19` / landscape panel initial-state interpretation

- Target report/finding: earlier harness observation of Avraam panel `translateX(-452)` at 844×390, tentatively interpreted as an off-canvas defect.
- Evidence angle added: independently measure initial state, marker activation, and `?place=ur` deep link at the same landscape viewport.
- My evidence anchor: Product `7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f`, focused retest.
- Result: narrower-scope / false alarm.
- What this changes: closed initial panel is expected (`.me-panel`, transform X=−452); marker tap and `?place=ur` both produce `.me-panel--open` at left 12, width 420, top 66, height 293, transform identity, visible close control. No landscape defect is reported. See [focus-retest.json](evidence/focus-retest.json) and [open-state screenshot](evidence/map-landscape-open.png).

## 3. Challenges and negative findings

### Challenge `MAP-PHOTO-MODAL-SWIPE-DOWN-INITIAL-PROBE`

- Target report/finding: initial test of photo modal swipe-down from a fixed coordinate y=250.
- Reason: that coordinate could land on modal backdrop rather than the image.
- Contradictory evidence angle: retest starts at the center of `.me-photo-modal__img` and first records non-zero bounds (351×263 px), then applies pinch and swipe-down.
- Evidence anchor: `focus-retest.json`; image fixture was synthetic 640×480, routed only for Wikimedia URLs.
- Recommended result: initial probe is inconclusive; focused retest confirms no image scale/dismiss response under this method. This remains an improvement candidate absent an explicit contract.

### Challenge `MAP-PHOTO-LOADING-GATE`

- Target report/finding: possible concern that photo tab initially shows an explicit “Загрузить фото” gate.
- Reason: it is on-demand consent/intent, not a failed eager load.
- Contradictory evidence angle: `probe7.json`/`probe8.json` show title/credit/actions, then button activation yields loaded thumbnail and opens full-size modal.
- Evidence anchor: Product anchor above.
- Recommended result: not a defect; exclude from findings.

### Challenge `GBS2-LANDSCAPE-PANEL-OFFCANVAS`

- Target report/finding: early landscape measurement of closed panel transform X=−452.
- Reason: was captured before marker activation; comparison with an open-state screenshot created an apparent discrepancy.
- Contradictory evidence angle: same viewport, before/after marker and deep-link both discriminate closed from open state.
- Evidence anchor: `focus-retest.json`.
- Recommended result: invalid as a defect claim; no MASTER change.

## 4. Root-cause clusters

### Cluster `Touch target resolution and gesture affordance`

- Findings/symptoms included: `TOUCH-MOBILE-SWIPE-PREV-DIRECTION`, `TOUCH-NAGORNAYA-SWIPE-NAV-NOOP`, `TOUCH-LIBRARY-HANDLE-DRAG-NOOP`.
- Shared mechanism: not established; one is wrong card classification, one resolver has no rendered anchors, one has no gesture implementation.
- Surface evidence: same touch harness at 390×844.
- Mechanism evidence: `resolveSeriesLink` fallback classifies cards by `/дальше/i`; Nagornaya resolver only queries in-body anchors/cards; library handle has markup and CSS but no corresponding event handler found.
- Lifecycle evidence: not applicable; no mutation or state leakage observed.
- Why local patches may be insufficient: series order/adjacency should be declared semantically rather than inferred from localized eyebrow copy; drag affordance should be explicit and shared only if intended.
- Suggested status: keep-independent.
- Representative cases that should be tested: Baptisty first/middle/final parts and second “through two chapters” card; all Nagornaya parts; library open/close via drag and non-drag controls.
- Known exceptions: Gill series gestures and hub edge swipe are healthy in this build.

## 5. Value and cost assessment

- User/operator impact: wrong-direction swipe can unexpectedly leave the current reading sequence; two dead/no-op gestures contradict visible/available touch behavior; Gill chrome mismatch leaves persistent bottom chrome and no article-tap recovery; photo gestures are convenience gaps with explicit close controls.
- Frequency or blast radius: wrong-target resolution may affect any article using multiple cards with a non-«Дальше» future card; Nagornaya applies to its multi-part article series; handle applies to the shared library panel; Gill chrome applies to Gill mobile bar. Scope beyond sampled routes is unverified.
- Recurrence risk: medium for shared resolver/affordance logic; lower for isolated photo components.
- Estimated repair size: small-to-medium, depending on whether series neighbor metadata exists and product confirms gesture contract.
- Regression risk: medium—wrong edge directions, nested horizontal scrollers, overlay lock/focus restore, and platform back-swipe conflict must be preserved.
- How many other findings this could absorb: none established.
- Recommendation: `verify-first` for swipe target semantics and drag affordance; `system-lane` or reference owner decision for Gill chrome; `owner-decision` / park for image viewer pinch and swipe-dismiss.

## 6. Suggested verification wave

- Package of findings: the four stronger behavior defects plus optional photo-viewer gestures.
- Questions the wave should answer: what is authoritative adjacency for routes with multiple cards; are Nagornaya body controls expected to provide swipe; is the library handle a real drag control; is Gill v2.9 canonical behavior required on this current implementation; do photo viewers promise pinch/dismiss?
- Evidence-critical owners: Baptisty/Nagornaya series navigation, reader-library owner, Gill mobile chrome owner, image-viewer and atlas owners.
- Recommended witness angles: source/build/browser at exact current Product HEAD; Android Chrome and iOS Safari physical devices for gesture arbitration; nested scroller and overlay negative gestures; keyboard/close button retained.
- What does **not** need global revalidation: viewport metadata, every map marker, SM-2, broad quiz correctness, all typography/content, whole-site visual audit.
- Possible outputs: verifier adjudication; one narrowly scoped Product patch per semantic owner; new durable ID only after owner accepts scope.

## 7. Suggested repair boundaries

- Local lane: correct swipe adjacency mapping; connect Nagornaya navigation to actual in-body targets if gesture is required; either implement handle drag or remove misleading handle affordance.
- System lane: reconcile Gill chrome implementation against v2.9 canonical spec; review fullscreen image gesture contract separately for the two image viewer owners.
- Do not mix with: PremiumControls §3.10; unrelated quiz/SM-2, Pagefind, print policy, global CSS cleanup, or broad reader controls refactor.
- Minimum regression witness: exact routes plus next/previous URL, peek label/target, backward/forward sequence; preserve horizontal table/shelf scrolling, sheet dismiss, overlay close/focus restoration, reader bar controls, and system edge gestures.
- Is live evidence actually required? no for source/build behavior; yes if asserting shipped/live prevalence.
- Required exact-head checks: rebuild production-like dist from pinned source; Chromium mobile + desktop regression; physical Chrome and Safari before claiming cross-browser touch parity.
- Is merge admission machine-enforced? unknown; no repair or admission gate was exercised in this evidence-only task.

## 8. Owner decisions

- Decision needed: whether image pinch and swipe-down dismissal are supported product requirements; whether a horizontal gallery swipe begun on the atlas photo modal’s close button should advance the gallery or be rejected; whether `#gb-hl-handle` is intended as a drag target; whether Gill v2.9 is binding for both bars/tap-toggle on current Gill surfaces.
- Available options: implement and test gestures; explicitly document button/backdrop-only controls; remove/alter misleading affordances; revise canonical mockup only with owner approval.
- Trade-offs: gestures improve direct manipulation but increase conflicts with browser navigation, nested scrollers, and zoom; keeping explicit controls is simpler but does not satisfy familiar mobile gestures.
- Default recommendation: owner-adjudicate the two swipe-navigation candidates (notably, Nagornaya has working menu/footer alternatives) and repair only if the swipe contract is confirmed; either activate or neutralize the library handle; treat Gill mismatch as owner-confirmed reference regression; park photo gestures until contract is explicit.

## 9. Summary for verifier

- Strongest new evidence: `noch-na-kure` right swipe navigates to a future article while preview labels it «Назад»; Nagornaya in-range swipes no-op despite head `rel` links, while mobile-menu navigation works for all adjacent directions and six directions also have end-of-article links; library handle drag leaves panel geometry unchanged; Gill scroll only hides top bar and article tap does not restore chrome.
- Freshness boundary: probes 10, 12, 15, 18, 21, 22, 23, 24, 27, and 28 are explicitly refreshed against Product `main` `c0200e456a509fc445cf3243c86ef641698e2123`; all other browser/source observations in this intake remain anchored to Product `7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f` unless separately stated.
- Systemic clusters: series resolver semantics need actual adjacency metadata; no shared root established for the other gestures.
- Likely stale/invalid items: landscape map panel off-canvas concern is a closed-state measurement, not a defect; photo loading gate is intended; initial photo-modal swipe test was inconclusive and superseded by image-target retest.
- Highest-value next work: owner adjudication of adjacency and affordance contracts, followed by a small exact-head regression wave. Do not update MASTER from this intake alone.

## Files in this intake folder

- `REPORT.md` — findings and claim boundaries;
- `commands.log` — reproduction and evidence-copy commands;
- `evidence/` — JSON/browser output and selected screenshots;
- `harness/` — touch harness, probes 1–28 and focused retest.

[swipe-source]: https://github.com/FedorMilovanov/gb-is-my-strength/blob/7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f/js/floating-cluster-controller.js#L3262-L3273
[library-source]: https://github.com/FedorMilovanov/gb-is-my-strength/blob/7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f/js/reader-library-presenter.js#L350-L362
[library-css]: https://github.com/FedorMilovanov/gb-is-my-strength/blob/7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f/css/highlights-runtime.css#L131-L140
[chrome-source]: https://github.com/FedorMilovanov/gb-is-my-strength/blob/7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f/css/floating-cluster.css#L3265-L3272
[gill-reference]: ../../../../../references/gill-mobile/README.md
[image-viewer-source]: https://github.com/FedorMilovanov/gb-is-my-strength/blob/7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f/src/runtime/article-image-viewer.js#L11-L69
[map-photo-source]: https://github.com/FedorMilovanov/gb-is-my-strength/blob/7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f/karty/_engine/map-engine.js#L3648-L3718
