# GB CONCORDIA W04 — Nagornaya migration compatibility and canonical projection baseline

2026-12-17. SYSTEM independent research adviser; MAX GB sole integrator. Mandate #609 comment 7818113742. Product MAIN and production e86fac109c7d6888d60c0e4c47925e387daf42ca; AuditRepo MAIN observed 221c7d986dfdd98a5d69fa8e7171b373401908c9; existing evidence PR #771 parent 7827df47b96e22232d332e6e9975a813d7321d6c. No Product writes, new lane, dispatch, integration, or MASTER arithmetic.

## 1. Decisions / ownership boundaries

MAX W36 #7819202732 and #7819226385: independently accepted W01/W03 Pastor root and authorized ERGON sole writer of the exact ten-path consumer/guard repair after local preflight. Existing #2575 remains separate/HOLD. W02 Nagornaya legacy-state corruption accepted as current root corroboration; narrow state repair to be considered separately after Pastor package. Broad convergence remains proposed, not implementation authorization. ERGON W30 #7819113488 read: current Nagornaya script blob 63d1be93daa1139a4ddb734d31a83765d04d5a1a overlaps preserved #2548 footnote donor; staged reader-preferences.js delta in E:/GB_SYS_W73_QA. No whole-file replacement or parallel writer. #2548 read directly, open, pointer-only footnote scope; #2539 and #2547 are referenced there for distinct mobile/navigation issues. Do not combine without explicit MAX coordination.

## 2. Narrow migration compatibility — actual production event traces

Exact source:
- js/reader-preferences-head.js:7–74 reads canonical object if present, otherwise legacy shared keys; first-paint fontScale comes from gb:font-scale or 1. No nag-fontsize fallback.
- js/reader-preferences.js:129–151 readLegacy/readInitial, 183–203 persist/current initialization. Bootstrap is used when present; canonical object and shared compatibility key persisted before init event. Reset lines 249–252 removes canonical key and immediately commits defaults (not permanent absence).
- js/nagornaya-mobile-toc.js:12: during local startup, us===1 reads nag-fontsize, valid non-16px mapped through [14,15,16,17,18,19,20] and quantized to 0.05 steps; calls canonical set with source nagornaya-fontsize-legacy-seed. This confuses explicit canonical default with pre-migration absence. With canonical nondefault it does not reseed; apply mirrors legacy key. W02 actual reset and negative control remain primary behavioral proof.

PID36024, Chrome 158.0.8127.109 headless, disposable independent context per case, viewport1440x900, SW blocked, reduced motion. Before first navigation seed exactly specified storage using add_init_script guarded by session marker, install listener for gb:reader-preferences-change before application scripts. Listener records event source, fontScale and persisted canonical value. Navigate actual route, await canonical API, settle 200ms; navigate other family. No owner browser or real preference data modified. Both release reads identical e86fac109; 16/16 HTTP200, process exit0, contexts and browser closed.

Canonical fixture is complete v1 object: theme sepia, fontScale 1 or 1.15, fontFamily cormorant, lineHeight relaxed, measure narrow, textMode plain, motion reduced. Those other fields remain unchanged throughout the two canonical-fixture traces.

| Case (initial storage) | First route | Init -> final first route | Second route final | Final legacy key after Nagornaya | Event source after init |
|---|---|---|---|---|---|
| fresh empty | Nag | 1 -> 1 | Baptist 1 |16| none |
| nag-fontsize=19 only | Nag | 1 -> 1.2 | Baptist 1.2 |19| nagornaya-fontsize-legacy-seed |
| nag-fontsize=19 only | Baptist | 1 -> 1 | Nag 1.2 |19| nagornaya-fontsize-legacy-seed on second route |
| valid canonical=1, nag=19 | Nag | 1 -> 1.2 | Baptist 1.2 |19| nagornaya-fontsize-legacy-seed |
| valid canonical=1.15, nag=19 | Nag | 1.15 -> 1.15 | Baptist 1.15 |18| none |
| no canonical, gb:font-scale=1, nag=19 | Nag | 1 -> 1.2 | Baptist 1.2 |19| nagornaya-fontsize-legacy-seed |
| no canonical, gb:font-scale=1.1, nag=19 | Nag | 1.1 -> 1.1 | Baptist 1.1 |18| none |
| no canonical, nag=99 invalid | Nag | 1 -> 1 | Baptist 1 |16| redundant seed event at 1 |

Every event persisted the corresponding canonical value; shared compatibility key and root CSS token matched settled value. In canonical default/stale case exact event sequence {source:init,scale:1,stored:1} then {source:nagornaya-fontsize-legacy-seed,scale:1.2,stored:1.2}. In truly legacy-only case same sequence, so route code cannot distinguish the two AFTER common init. Baptist-first scenario persists default on Baptist before Nagornaya; migration restricted to Nagornaya would already be too late. In canonical nondefault fixture all other settings unchanged and no reseed event.

### Recommended bounded correction contract (proposal, not source patch)

Canonical stored state, including explicit 1, must win. Import a valid Nagornaya-only legacy preference once, before first-paint bootstrap/new canonical initialization, even if first page is another family. Preserve validated old 14..20 mapping / shared scale normalization. Where canonical storage absent but both legacy keys exist, provenance/order is ambiguous: prefer valid shared key as the common historical authority (including 1) unless MAX explicitly chooses another compatibility policy; do not silently infer intent from numeric 1. Invalid/missing old keys cannot trigger a late overwrite. Avoid unconditional storage clearing or migration on every route. The common bootstrap and deferred fallback must agree; remove/reconcile late Nagornaya seed only after corresponding compatibility evidence. Existing test scripts/reader-preferences-regression-test.js already states canonical state always wins but only checks theme in canonical-conflict example, and does not exercise Nagornaya legacy key; scripts/reader-preferences-browser-smoke.js ROUTES has Gill/Heart/Baptist/Hermenevtika/Kod/Articles/map but no Nagornaya. Extend existing contracts, not parallel runner. Add these eight cases and real A+/reset/navigation from W02, first-paint vs deferred event parity, no late migration event once canonical state exists, no loss of theme/font family/measure/line height/text mode/motion, cross-tab/reload/back, invalid storage and unavailable storage, exact current deployment. For genuine legacy-only case first-paint init should already be 1.2, no transition to different scale during local init. This is specification, no certified repair yet. MAX to decide precise two-legacy-key policy and single writer after Pastor; coordinate #2548 donor plus historical shared runtime delta. No Product edits or local donor modification.

## 3. Shared TTS projection and TOC preservation boundary

Exact source:
- src/components/nagornaya/_shared/NagornayaPageFooterRuntime.astro:11–26 includes local TOC/bar scripts and shared ReaderFloatingControlsRuntime + ReaderActionsRuntime.
- src/components/reader-platform/ReaderFloatingControlsRuntime.astro loads canonical floating-cluster-controller.js. ReaderActionsRuntime imports same reader-projection, reader-tts defaults/click-guard/lifecycle/runtime/media session and shared Vosk engine. No separate Nagornaya speech engine migration required.
- src/runtime/reader-projection.js:7–17 recognizes main[data-pagefind-body]; 208–224 getTtsSegments returns ordered nonempty block text, sectionId and kind; 525ff common API. js/nagornaya-mobile-toc.js builds mobile list from H2 only.
- Existing scripts/tts-route-crawl-browser-test.js includes Nagornaya route discovery and representative document identity, and existing scripts/reader-toc-projection-contract-test.cjs tests hierarchical projection. Reuse these contracts for future candidate, not competing pipeline.

PID40324, Chrome same version, isolated context 390x880 has_touch=true, reduced motion, SW blocked, 6 actual pages HTTP200, wait GBReaderProjection.version=1 and root data-gb-reader-projection-ready=1, settle200ms, collect actual projection / heading IDs / local #btocNav .btoc-link. Process exit0, release before/after same, no synthesis, download or audio model work started. This is data/input/output ownership baseline, not a Play/audio acceptance.

| Route | Root | TTS segments | Empty | Print projection nodes | Search text chars | H2/H3/H4 | Local TOC links |
|---|---|---:|---:|---:|---:|---|---:|
| /nagornaya/chast-1/ | MAIN#main-content |90|0|90|15026|13/4/0|13|
| /nagornaya/chast-2/ | MAIN#main-content |97|0|97|14620|14/3/4|14|
| /nagornaya/chast-3/ | MAIN#main-content |65|0|65|10963|13/3/0|13|
| /nagornaya/chast-4/ | MAIN#main-content |132|0|132|40715|17/2/2|17|
| /nagornaya/chast-5/ | MAIN#main-content |105|0|105|30109|13/3/0|13|
| /baptisty-rossii/noch-na-kure/ | ARTICLE |74|0|74|16453|14/1/0|not applicable to local selector|

All five Nagornaya have common owner v1; 489 nonempty segments total, 70 local TOC links all targets exist/no duplicate IDs, 21 H3/H4 headings not included in local H2-only menu. Heading counts are DOM census, not proof every heading should be published in navigation; editorial policy/quiz/summary/exclusion must be retained. Baptist comparator canonical projection v1 but local Nagornaya selector absent as expected, not a navigation failure. Summary was collapsed (summaryOpen=false) on all six, 0 TTS segments inside summary; this observation does not establish whether collapsed summaries should be included or whether print output is actually missing. Do not claim physical print or audio completion from projection count. Preserve exact content/section IDs and compare intended hierarchy, not only counts; avoid forcing H3/H4 entries where excluded by policy.

For future candidate baseline hashes: Python hashlib.sha256(json.dumps(array,ensure_ascii=True).encode()), TTS array [[kind,sectionId,text],...] in current projection order; heading array [[tagName,id],...] from root h2,h3,h4.

| Route | TTS SHA256 | Heading IDs SHA256 |
|---|---|---|
| chast-1 |ffdca282c4619aebcf791e864cea63aa6e34ede8de8b2013b4502529b8acf022|fde9cbc9f1165bf050cc2d370d884e510a266f794aa62ee87755121c08ce4651|
| chast-2 |96f3083f7d5d767b3ba78574173095d7bcbe6221e2da7178b84d56f5db80faca|8720fc1a9d33d48e19c644397115e2c63f88c328432c79da120d1a932c9b8138|
| chast-3 |4bd678f120e92788b023da075ec10c77e31b88b6652237c23b6aa1ddb9900167|2fe54edc16859f695cc50e0b70de695d7dfe865a56af5e44d1c5919d138fd725|
| chast-4 |3102f3504433d51f8051ddbc2cca87436c7808a002e65f701524577625971671|24cbc39f5e1ad3002d4b441d8df72d8cfc15e9ccfe4de8edfc3ce9b4369ac250|
| chast-5 |e5efcc50ff5abb46afcbf62213f5cd0c251be7279be2ada975f2a2e21ca09395|577a11737a80acf5a1c404dffd00f5e71870146430273d698c57045e08008c66|
| Baptist |f37c99f5c53687d65dc8fa19480fef039c7cf832dfd99e9a6a84fcefbecb716c|51cf416826c79f62babd2bd970b3a63591eb3fd295cd688d2e2abc5a33991928|

## 4. Disposition

W04 completes compatibility baseline and common TTS/TOC ownership determination, not full migration or correction. Preserve W01–W03. Pastor assigned ERGON, Nagornaya narrow correction accepted root but implementation not yet granted, shared footer W03 awaiting MAX admission. No local or Product modifications. Next action after MAX narrow writer decision: verify existing candidate with eight-state compatibility matrix and W02 UI reset test, then assess further architecture only after state repair; full TTS playback/speed, cross-engine, print, offline, owner visual still OPEN. Avoid new unrequested parallel research lanes.
