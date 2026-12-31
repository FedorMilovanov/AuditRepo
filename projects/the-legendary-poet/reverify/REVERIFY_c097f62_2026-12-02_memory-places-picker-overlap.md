# W121 — Production-confirmed Memory Places / floating picker overlap

**Date:** 2026-12-02  
**Disposition:** ACTIVE P2 · bounded repair in existing Product PR #659  
**Product source anchor:** main@b40561f908428ee2d1a07d95d302eba1ee7e3026

## Finding

The fixed [data-poem-picker] control remains visible while the reader is viewing the separate #memory-places exhibition. In actual production screenshots, the closed control overlaps the next body-text line on both the Mikhail Lermontov and Sergei Yesenin author pages at 1280×720.

This is a user-visible reading obstruction, not a cosmetic-only difference. It is independent of the successful Memory Places module/data/gallery runtime checks.

## Evidence

- Product [#654](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/654), exact head 2af2a8a06bf50d46a1a256afee147d80a5f475db, live production diagnostic [run 46892987193](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46892987193), artifact [15612368863](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46892987193/artifacts/15612368863).
- Museum runtime itself passed 16/16 author routes and exhibits, 30/30 image decodes, with zero runtime/console/page/request errors. The same artifact's real Lermontov and Yesenin screenshots exposed the fixed picker over Memory Places prose.
- Product [#659](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/659), W119 records the two production screenshots and exact overlap. The original picker observer tracked only the .poet-lyric-heading reading area; it did not include Memory Places.
- Source inspection confirms Memory Places is lazy-loaded below a Suspense boundary. A one-shot query during the picker's mount effect can miss the section before its chunk resolves.

## Bounded remediation

The existing Product #659 branch was extended; no second Product branch was created and the shared PoetDetailPage.tsx file was not touched.

Current candidate head: 94cd066b4b5470d7f1ccbe2006001d2f186c7d45.

- One IntersectionObserver tracks both the poem-reading surface and Memory Places.
- A Set retains all currently intersecting surfaces so one target leaving cannot incorrectly reveal the control while the other remains visible.
- A short-lived MutationObserver discovers the lazy #memory-places section, attaches it once, then disconnects. No polling timer.
- The existing 80px root margin and open/focused-menu exception remain intact.
- A browser regression covers Lermontov and Yesenin, both .memory-lead and .memory-event-text, at 1280×720 Chromium and 390×844 iPhone Safari. W126 strengthens the geometry witness: it aligns each prose box with the fixed picker, independently asserts their raw getBoundingClientRect() boxes intersect, and separately asserts that the picker and summary are visibility:hidden. It also opens the menu in biography and proves the open menu and its links remain visible while Memory Places is in view.

## Verification status

The first candidate c097f62d was superseded and its in-flight Browser QA was cancelled; none of its results count toward acceptance. Fresh exact-head workflows were started for 94cd066b4b5470d7f1ccbe2006001d2f186c7d45 (run family 469065*). At the latest readback, Brand Deep Audit was in progress; CI, contracts, secret scanning and merge certification were queued; route audit was pending; full Manual Browser QA was queued. This is **not** a PASS. The older 6032b924 and c097f62d results do not certify the current code.

The repair is not merged or deployed. Product main remains b40561f9. Do not close this row until:

1. All applicable exact-head checks, including full Chromium/Android/iPhone Browser QA and Brand Deep Audit, pass on the same candidate SHA.
2. Merge certification succeeds without bypass.
3. The resulting main deploy succeeds.
4. Fresh production screenshots on both author pages prove the closed picker does not cover Memory Places prose, and the control returns in biography.

## Scope boundary

This row covers the fixed poem picker overlapping long-form Memory Places text. It does not reopen the independently passing museum module/data/gallery checks, and it does not assert that every other fixed control or every long-form section has been exhaustively audited.
