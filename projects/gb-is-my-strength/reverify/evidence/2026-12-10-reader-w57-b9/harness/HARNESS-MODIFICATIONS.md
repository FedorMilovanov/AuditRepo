# Local-only harness adaptations

No Product source, test, workflow, branch, or PR was edited.

- `reader-w57-chromium-only.mjs` is a copy of Product `scripts/reader-w57-browser-visual-qa.mjs` at b9. WebKit-only loops/scenes were removed; the expected JPEG list was reduced accordingly; inline base64 logging was suppressed. Substantive Chromium assertions are unchanged. The evidence package also omits redundant `desktop-folded.jpg`: its original bytes were identical to `desktop-1440.jpg`, so the harness copy now emits one canonical 1440×900 folded-state JPEG. The exact hash/size and normalization are documented in `../screenshot-canonicalization.md`. Product source test file is unchanged from 1fc to b9.
- `series-quiz-handoff-chromium-only.mjs` is a copy of Product `scripts/series-quiz-source-handoff-browser-contract.mjs`; only the engine list was reduced to Chromium.
- `play-size-chromium-only.cjs` is a copy of Product `scripts/reader-play-size-consistency-browser-contract.cjs`; only its engine loop was reduced to Chromium.
- `reader-share-chromium-only.cjs` is a copy of Product `scripts/reader-share-browser-outcome-contract.cjs`; the assertion code was left intact, browser selection restricted to Chromium, and a local-origin route guard added to block non-local network requests. It was run on the local b9 `dist` through `run-share-contract.mjs`.
- `targeted-breakpoint-quiz-audit.mjs` is an additional bounded Chromium-only probe for the requested breakpoints, last-letter touch, ReaderState anchors/scroll, and final article-tail access. It uses Product's existing local `a04-contract` static `dist` server.

Local environment: Node 22.23.4, Playwright 1.62.1, HeadlessChrome 143.0.7499.0. The Product lockfile's Playwright browser version is newer than this local browser, and no local Firefox/WebKit executable was available. These results are not CI or live-production sign-off.
