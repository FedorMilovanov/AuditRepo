# Visual evidence — retention per CLEANUP_RETENTION_POLICY §"Evidence storage"

Updated 2026-12-10 (wave 3) after `#740` tightened the evidence-storage rule. The rule states
bulk primary evidence stays in an authorized store, that byte-identical copies of already-tracked
artifacts must not be added (link the owner instead), and that a primary artifact is committed only
when materially necessary for reproduction or a required visual/engineering witness.

## RETAINED IN GIT (unique, irreproducible, or required witness)

| File | Why it must be in Git |
|---|---|
| `july-layout-l0-rendered.jpg` | Raster of Product's committed `genealogy-l0-preview.svg` (July build artifact with **zero runtime consumers**). The SVG can be deleted by anyone with no guard (§ work-queue item `GBS-GENEALOGY-JULY-ARTWORK-UNGUARDED`); this raster is the recoverable witness of the intended composition. |
| `current-dagre-geometry.jpg` | Raster of the shipped Dagre layout re-drawn from measured coordinates — the visual form of the central finding. Regenerable from `render-current.mjs` **only while the anchor corpus is fetchable**; the visual witness is the point. |
| `shipped-initial-view-reproduced.jpg` | The reproduced initial view (zoom 0.041–0.053, 2–5 of 154 persons). Regenerable, but it is the primary visual witness for the initial-view claim. |
| `candidate-telescoped-runs.jpg` | My own prototype output (wave 1 §5). Not a Product artifact, not reproducible from anything else. |
| `candidate-v2-typed-runs.png` | My own prototype output (wave 2 §3, typed runs). Unique. |
| `mobile-390.png`, `mobile-landscape.png` | My own prototype renders — the only visual form of the mobile-capacity claim, which no other agent has produced. Unique. |

Total retained: **8 images, 380 KB**. All under the 2 MiB sidecar threshold; none is an archive.

## REMOVED FROM GIT (wave 3, per the new rule)

| Removed | Replacement |
|---|---|
| `ref-04_bibleyskiy-atlas-rodosloviy.jpg`, `ref-04_fan_zoom.jpg`, `ref-06_genealogiya-12-kolen-izrailevyh.jpg`, `ref-09_genealogiya-semi-avraama.jpg` | **Byte-for-byte copies of Product-tracked owner references.** The owner lives at `docs/design-references/selected/01_genealogy_references/` in `FedorMilovanov/gb-is-my-strength` at anchor `850a1ca4` — that is the canonical, rights-appropriate surface, and duplicating the owner's own artwork into AuditRepo is exactly the "do not add a byte-identical copy of an already tracked artifact; link the existing owner" clause. Every claim in this package cites the Product path, and I recorded that I opened each image as an image, not that a copy lives here. |
| `july-layout-l1-tribes12-rendered.jpg` | Derivative of Product's committed `genealogy-l1-tribes-12.svg`, and its claims (radius 338, 30° steps, birth order, per-node `ref`) are already fully documented as text in peer `#737` §F4 and in my own §2 with the JSON's own numbers. The composition claim does not depend on the raster once `july-layout-l0-rendered.jpg` is retained. |

Removal is **prospective** and does not claim those comparisons were wrong: they were performed on
the originals and the findings stand. Product remains the owner of its artwork.

## How to reproduce what was removed

```bash
# owner references (rights-appropriate surface)
git clone --filter=blob:none https://github.com/FedorMilovanov/gb-is-my-strength.git
cd gb-is-my-strength/docs/design-references/selected/01_genealogy_references/
# open 04_*, 06_*, 09_*.webp as images

# the L1 radial raster
node <this package>/artifacts/../render.mjs genealogy-l1-tribes-12.svg out.png 1400
```

### Wave 5 (2026-12-10)

| file | what it is | retention justification |
|---|---|---|
| `scene-ref09-candidate.png` | Concept fixture: reference-09 family scene rebuilt with three scene primitives over certified data + the wave-4 admission (159). Contains a right rail and legend row. | The only artifact in the package that shows the proposed *composition* rather than a measurement. Kept per `#740` as new, unreproducible-by-script content; the generator script is co-located (`artifacts/scene-v2.mjs`) so it can be re-derived at any time. |
| `scene-ref09-negative-control-shipped.png` | Same code, same layout, shipped 154-person corpus only. «Сыны Валлы» / «Сыны Зелфы» have no parent connector. | The proof of the defect. A control is not a duplicate: it differs from the candidate in exactly one input and shows the two orphaned group boxes. Keep both or neither. |

Both are fixture-level: standalone SVG, hand-authored positions, rasterised with
`@resvg/resvg-js` and system fonts. They are **not** browser witnesses of the shipped
runtime and must not be cited as such (`WAVE5.md` §5, `evidence/13` §7).

### Wave 6 (2026-12-10)

| file | what it is | retention justification |
|---|---|---|
| `l0-composition-candidate.png` | Concept fixture: L0 over the **certified corpus only** — 9 anchors + 4 run glyphs + 8 cluster glyphs carrying 151 of 154 persons. This is the direct answer to `SYS-GENEALOGY-SCENE-GEOMETRY-COLLAPSE` and the only artifact that shows the whole map in one screen. | Irreplaceable: no other artifact in any package shows a composed L0 from certified data. Re-derivable from `artifacts/l0-composition.mjs`. Fixture, not a browser witness. |

### Wave 8 (2026-12-10)

| file | what it is | retention justification |
|---|---|---|
| `morph-keyframes.png` | Four-frame filmstrip of the L0→L1 morph for the largest glyph: pills travelling 125–751 px to their tree positions under one shared normalisation. | The only artifact that shows the transition rather than an endpoint, and the only one that makes the column collapse (aspect → 0) visible. Re-derivable from `artifacts/morph-state-machine.mjs`; fixture, not a browser witness. |

### Wave 9 (2026-12-10)

| file | what it is | retention justification |
|---|---|---|
| `mobile-column-candidate.png` | 390×844 render of the recommended mobile L1: pan-along generation column, 6 generations + 1 peeking card, 82 px tap targets, 13 screens for 75 generations. | The only mobile artifact in the package that is a *composition* rather than a capacity measurement, and the only one showing the tap-target argument. **Extrapolation, not a reference match** — the owner has no mobile genealogy reference. Fixture; re-derivable from `artifacts/mobile-column.mjs`. |

