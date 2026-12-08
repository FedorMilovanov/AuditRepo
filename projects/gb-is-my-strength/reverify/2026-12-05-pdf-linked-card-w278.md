# PDF linked-card residual — W278 current-main reverify

**Date:** 2026-12-05  
**Owner:** `SYS-PRINT-LINKED-CARD-ATOMICITY`  
**Product anchor:** `132dcbbeae7bf5d3182d69a8594bd897cca673f6`  
**Disposition:** narrowed residual remains OPEN; no Product mutation in this wave.

## 1. Exact-current-main normal-card control

The current Product main tree is byte-identical to the Print Paper CI head used for the retained 12-PDF matrix. Independent URI-annotation extraction from that artifact found:

- 12 clean top-level PDFs;
- 357 physical pages;
- 564 URI annotations;
- zero same-page intersections between different target URIs above 0.1 pt².

The Gill reference guide is 18 pages. Its five actual «Читать дальше» destinations all occur on page 14; every title/description pair is present there, and the five corresponding link annotations remain on that same page. This is exact-current-main normal-card evidence, not the synthetic oversized fixture.

## 2. Oversized negative control still fails

The deliberately enlarged first Gill card is a synthetic stress fixture, not an oversized published card:

- 60 unique paragraphs;
- measured height 6,731 px against an 854 px atomic budget;
- correctly classified as splittable rather than forced atomic;
- all 60 unique markers appear exactly once across six physical sheets;
- 31 different-target annotation-rectangle intersections remain across sheets 19 and 23;
- maximum intersection area: 23,091.75 pt².

Text preservation and correct splitting do not make overlapping PDF hit targets acceptable. The current Product print-pagination contract checks atomic marker co-location/splitting; it does not yet gate different-target URI-rectangle intersections.

## 3. W262 candidate: stronger diagnostic, still not Product acceptance

The refined W262 candidate was tested against the complete built Gill reference HTML in an offline Chromium `set_content` harness, with 21 stylesheets inlined, 67 local resources embedded and scripts removed. Relative destinations were preserved; external requests were blocked.

| Case | Baseline | W262 candidate |
|---|---:|---:|
| Normal no-JS PDF | 16 pages | 16 pages |
| 60-paragraph stress PDF | 30 pages | 30 pages |
| Different-target intersections in stress PDF | 1,333 | 0 |

Additional candidate witnesses:

- all 39/39 unique document target strings retained;
- all five Gill card destinations retained;
- all 60/60 stress markers appear exactly once;
- normalized ordered PDF text is identical in normal and stress cases;
- zero out-of-page annotation rectangles;
- no forced page breaks and no blanket atomicity for the oversized card.

The candidate uses a separate card container, a title-only link labelled by both title and description, a screen-only stretched hit area, and a print Grid alignment correction. The rejected `display:contents` negative control loses all five destinations. A block-flow alternative changes normalized text order and is also rejected.

Earlier source-shaped screen diagnostics established card-region raster equality at the tested mobile and desktop widths, unchanged card geometry, sampled hit targets, and preserved full accessible names. These are useful candidate diagnostics, not a full native-route accessibility/AX-tree acceptance.

## 4. Remaining acceptance boundary

Do not merge the candidate or close the system row until the exact native Gill route is tested, not reconstructed with `set_content`, in both JavaScript-enabled and no-JavaScript modes.

Required physical-PDF evidence:

1. Ordinary five-card route remains visually and semantically unchanged.
2. The 60-paragraph splittable stress control retains 60/60 markers exactly once.
3. All five card destinations and all expected document destinations remain present.
4. Zero different-target URI-rectangle intersections above 0.1 pt² on every sheet.
5. Zero out-of-page link rectangles.
6. Exact normalized text-order parity and no lost content.
7. No forced page breaks and no expansion of atomicity to unrelated anchors.

Required screen/accessibility evidence on the same native route:

- mobile and desktop raster/card-geometry parity;
- full accessible link names including title and description;
- unchanged native Tab order and destination sequence;
- visible keyboard focus;
- pointer hit targets still resolve to the expected five URLs;
- no overlapping stretched hit areas between adjacent cards.

Add a permanent actual-PDF annotation-geometry assertion to the existing print contract. Marker co-location alone is insufficient to detect this failure.

## 5. Evidence and limits

- [Product #2434 W262 — full-page no-JS candidate](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2434#issuecomment-7433293873)
- [Product #2434 W277 — exact-current-main normal PDF annotation audit and oversized residual](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2434#issuecomment-7441622322)
- [Product #2434 W278 — current shared-file sequencing and acceptance hold](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2434#issuecomment-7442071195)

W262 is an offline source-shaped candidate, not native-route or production acceptance. W277 is exact-current-main CI-artifact evidence for normal PDFs plus the independently retained oversized residual. No new Product code, PDF, workflow, asset revision or deployment was created by this reverify.
