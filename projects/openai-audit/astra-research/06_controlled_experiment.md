# 06 — Controlled experiment (A / B / C)

Design from `05_EVIDENCE_AND_TASKS.md`: same data, same scenarios and devices, real images; evaluate
kinship clarity, generation readability, navigation, spatial value, aesthetic expressiveness,
accessibility, speed. Evaluate 2D separately. Do **not** stand up a parallel production GB.

## A — existing GB implementation (Product #2536 → #2614 @ `43fa248f`)

- Architecture: SVG React atlas over a **flat z=0 graph**; orthographic relief camera
  (yaw ±32°, tilt 5–35°); CSS profile slices (`--g09-depth`, `--slice`) for relief; ReactFlow
  `classic` preserved for 2D.
- Spatial value of 3D: **none semantic** — depth is cosmetic relief on the same 2D topology
  (see `04_architecture_analysis.md`). Conceptual weakness the owner complained about.
- Status: integrated, CI-passing, but final visual `VISUAL_NOT_TESTED` (frames unrecoverable here).

## B — TACTILE engine (research archive `tactile-genealogy-engine-lab.tar.gz`)

- Architecture: alternative **WebGL2** engine (`EnhancedSpatialStage`, `WebGL2AtlasLayer`, render
  architectures); 30 baseline files byte-identical to GB `94665e13b` (E11).
- Integration: **not in Product** `43fa248f`; only TACTILE 15/16 label/geometry ideas ported
  (E12/E13). The full alternative engine stayed outside Product.
- Status: **not run in this experiment** — it requires the GB build / WebGL runtime that is not
  available in this sandbox, and the archive contains no product screenshots (only dist JS/CSS and
  result JSON). Benchmark prose (`13 959 ms → 0.837 ms`) conflicts with archived JSON
  (`35.252 ms → 1.948 ms`, 18.10×) → methodology `UNRELIABLE` (E14). Blocker: cannot reproduce
  B's real render or trusted benchmark here.

## C — independent full spatial atlas concept (this folder's `prototype-c/`)

A deliberately **different** concept: the third dimension carries **semantic meaning**
(generation/time), not cosmetic relief.

- X = geographic east–west of the person's associated place (normalised -1..1)
- Y = geographic north–south
- Z = generation depth from the root (semantic 3rd axis)

Implemented as a self-contained, dependency-free HTML + Node-verifiable core
(`prototype-c/spatial-atlas-c.html`, `prototype-c/core.mjs`). Verified in Node (v22.22.3):

```
{ "persons": 28, "generations": 8, "minSpacing": 0.18,
  "sameGenCollisions": 0, "zRange": [0, 23] }
collisions 0
3D Z axis is semantic (generation): 0 -> 23
```

The 3D view stratifies generations along Z; the 2D toggle collapses them onto the geo map, making
the *added value of the third axis* explicit. Same-generation nodes are fanned out (≥0.18) exactly
as the SVG-first lab uses multi-column fans.

### Honest limitations of C
- Small **public** dataset (patriarchal genealogy), not the GB `publishableAdapter.mjs` corpus
  (155–3056 persons). A production C would ingest the real publishable JSON.
- Pixel rendering **not visually inspected** at the time this file was written (Phase I; the "no vision"
  claim was later retracted — see `15_visual_contact_sheet_observed.md`). Logic/geometry verified in Node only.
- No accessibility/contrast pass, no real-device (320/390/1440) capture, no performance benchmark.
- It demonstrates the *concept* (semantic 3rd axis) and that the layout is collision-free; it is not
  a finished product and deliberately does not reuse the existing visual architecture.

## Comparison summary

| Axis | A (GB) | B (TACTILE) | C (semantic-depth) |
|---|---|---|---|
| 3rd dimension meaning | cosmetic relief | (engine) volumetric | **generation/time** |
| Data model | flat z=0 graph | GB baseline + WebGL | flat data, semantic Z |
| Integrated to Product | yes | no | concept only |
| Reproducible here | logic only | no (needs build) | yes (Node-verified) |
| Owner's "qualitative leap"? | no (complaint) | unproven | demonstrates the missing ingredient |

## Conclusion

The owner's "no qualitative leap" is explained architecturally: A (the shipped path) gave 3D a
**cosmetic** role. C shows the missing ingredient is a **semantic third axis** (generation, or
geography×time), which both A and the ported TACTILE label work omitted. B existed in research but
was never adopted as direction. The controllable experiment therefore supports the hypothesis that
the autonomous work **anchored on the inherited flat-graph + relief model** and never reopened the
spatial concept — the core efficiency gap.

## Blocker log (explicit)
- Final #2614 product frames: `VISUAL_NOT_TESTED` (CI artifact download EOF).
- TACTILE B real render/benchmark: **blocked** (no GB build/WebGL in sandbox; benchmark provenance unreliable).
- Any pixel-level aesthetic judgement of prototypes C/D/E/F: **`VISUAL_NOT_TESTED`** (Phase I said "no vision"; that was retracted in Phase II — 13 candidate frames and 10 owner references were viewed, but C/D/E/F renders require a browser, absent in this sandbox).
