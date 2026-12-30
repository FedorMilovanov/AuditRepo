# 11 · Real-World Reference Study (Phase II · 20+ examples)

Purpose: compare the GB genealogy concept not against libraries but against **real products/experiences that
solve real user tasks**. For each: the task it solves, the design idea, and what it implies for the ASTRA
genealogy expectations (owner's bar = "an outstanding product that beats my references and the prior implementation").

Categories follow the owner's brief: interactive genealogy · spatial graphs · museum digital exhibits ·
historical atlases · radial/tree compositions · spatio-temporal viz · high-quality 2D UIs · artistic Three.js.
Sources are public pages; dates below are the dates of the reference content I could verify at research time
(2026-12-30). Nothing here implies GB copied or must copy any of them — they are calibration for "outstanding".

---

## A. Interactive genealogy products

| # | Reference | User task solved | Design idea that works | Implication for GB |
|---|---|---|---|---|
| A1 | **MyHeritage – 3D Family Tree view** (`myheritage.com/genealogy/genealogy-templates-and-charts/`, wifitalents 3D-tree roundup 2026-05-31) | See one's ancestry as a *navigable object* rather than a scrolling grid | Animation + spatial navigation as the primary affordance; person-centric zoom; edits kept in a side context | A market leader already ships "ancestry as navigable space". A GB 3D mode must at least reach this baseline; its own review says 3D "can feel slower than standard pedigree grids for quick edits" → space must *earn* its keep by aesthetics/expressiveness, not just exist. |
| A2 | **FamilySearch – shared world tree + fan charts (up to 7 gens)** (`familysearch.org/en/blog/free-printable-family-tree-templates`, 2025-11-10) | Collaborative world tree + readable print output | Standard views (fan, pedigree, descendants) are *legible* and *printable*; freemium "Keepsakes" personalisation | Legibility/printability is a real user need — a "quality 2D" mode (Experiment F) is not a cop-out, it's a first-class product. |
| A3 | **Ancestry – horizontal pedigree / vertical family / fan**, print via MyCanvas | Mass-market genealogy with layered layouts | Multiple *deliberate* layouts for different questions (lineage vs extended vs ancestor fan) | Layout must be chosen to answer a question; a single "shared atlas" cannot be all things. |
| A4 | **Topola Genealogy Viewer** (`github.com/PeWu/topola`) | Embeddable, *print-clean* genealogy charts (hourglass, relatives, fancy tree) | D3-SVG, self-contained output; "Fancy tree" preset = organic branches/foliage/canopy — *artistic 2D*; generation/sex/quay style schemes | An **open-source** project already delivers high-quality 2D + an artistic "fancy tree" look. The "beautiful 2D" bar is demonstrably reachable in plain SVG/D3 — no exotic stack required. |
| A5 | **Family Plot** (`github.com/oh-kay-blanket/family-plot`, GPL-3.0) | 3D *force-directed* family graph with **timeline positioning by birth year** | react-force-graph-3d + d3-force-3d + three-spritetext; light/dark; GEDCOM import; mobile gestures | The "Z = time/generation" concept is a *shipping open-source product*, not a research idea — so it was a known, achievable pattern. |
| A6 | **Bloomsly** (`bloomsly.org`) | Free private 3D family tree: "every branch at once", fold branches, time slider, relationship finder | "Each family line gets its own slice of 3D space"; branch folding; a year slider ("unborn fade in, departed become ghosts"); live minimap | Shows the *expressive* program: temporal slider, fold/unfold, minimap, relationship path. The GB 3D mode lacked this expressive layer (no year slider, no folding, no minimap — see `04_architecture_analysis.md`). |
| A7 | **lieuwe89/genealogy-viz** (`github.com/lieuwe89/genealogy-viz`) | Self-hosted 3D network: **X/Y = family proximity, Z = birth year** | Semantic Z axis; three colour modes; side panel with vitals/role/relations; GEDCOM/GRAMP import; admin CRM | Direct evidence the semantic-axis concept was implemented and documented (Z = birth year). Confirms the owner's "semantic Z" was feasible — but also that *many* solved it in different ways. |
| A8 | **bhudiaxyz/family-tree** (`github.com/bhudiaxyz/family-tree`, MIT) | In-browser 3D tree ("each generation on its own layer") with **relationship finder** ("How are they related?") + PNG export | Sphere-per-person, one layer per generation, "relationship path in gold", GEDCOM import fully client-side | The "one generation = one layer" is exactly the semantic-Z idea, *plus* a relationship-finder and export — a concrete "outstanding" feature list GB lacks. |

Takeaway A: the genealogy field is already crowded with **semantic depth, timeline, relationship path, folding,
minimap, print/2D quality**. An "outstanding" GB atlas therefore needed *at least* these; the #2614 line
(shared 3D atlas + rotate/camera/pan/labels) is behind this field's baseline, not ahead.

---

## B. Spatial graphs & 3D visualization frameworks (design relevance, not a library catalogue)

| # | Reference | User task solved | Design idea | Implication |
|---|---|---|---|---|
| B1 | **3d-force-graph (vasturiano)** (`github.com/vasturiano/3d-force-graph`) | Explore large graphs in 3D; DAG/radial/force layouts | One-line DAG modes (td/bu/lr/rl/zout/zin/radialout/radialin); custom node objects; camera fly-to; drag/hover | "DAG mode" + "radial" are standard one-line features; GB's shared-atlas never exposed *layout choice* as a user task. |
| B2 | **IntelligentGraphic — 3D network rendering with Three.js** (article, 2026) | 10K-node 3D graphs at 60fps (InstancedMesh + Worker layout) | Instancing, GPU picking, worker layout — *engineering patterns for scale* | These scale techniques existed; GB's "#2614 perf commits" (index stars, preserve labels) are a small subset. |
| B3 | **@jonobr1/force-directed-graph** (npm, 2026-12-24) | GPU-accelerated force graphs, optional WebGPU + R3F | Three.js WebGPURenderer w/ WebGL2 fallback; workers | The web is moving to WebGPU-with-fallback; GB stayed SVG (G09). Not a requirement — a *capability gap* in the survey. |

Takeaway B: the ecosystem offered **layout choice + semantic axes + scale patterns** *without* demanding a
particular renderer. "Freedom" was real; the record shows no survey of it.

---

## C. Museum / cultural-heritage digital exhibits

| # | Reference | User task solved | Design idea | Implication |
|---|---|---|---|---|
| C1 | **The Museum of the World** (British Museum × Google Arts & Culture, WebGL, 2020; review: Internet Archaeology 44) | Navigate human history by *time × continent*, discover connected objects | 5 geographic tracks × timeline; "history connected" constellation of dots; clicking an object draws a web of linked objects; themes filter | This is the closest *conceptual cousin* to a "genealogy atlas": time on an axis, named tracks, relational dots, click-to-connect. Its **whole design is "connection made visible"** — exactly the expressive quality the owner wanted, and it was achieved in WebGL over a decade-old dataset. |
| C2 | **Rijksmuseum Collection Online / Rijksstudio** (`rijksmuseum.nl`, press 2024-11-26) | Search/compare 800k artworks; build personal expositions | Linked Open Data + AI search + "build your own interactive video / 360 Gallery of Honour" | Heritage UX wins by *personal curation* + high-res assets — a task GB genealogy can borrow for "make your own family exposition". |
| C3 | **Museum Island Berlin / Google Arts & Culture** (DW 2020-04-14) | Explore 15 collections; 360° panoramas + gigapixel + VR | Multi-modal: 360 panoramas, gigapixel, VR tours | "Museum-grade" experiences combine *multiple* presentation modes — not one canvas. |

Takeaway C: benchmark heritage experiences achieve **expressiveness (connection-constellations, temporal
tracks, curated personal views)**. GB's atlas was, per the owner, neither beautiful nor expressive — a
concept gap, not a technology gap.

---

## D. Historical atlases & spatio-temporal visualization

| # | Reference | User task solved | Design idea | Implication |
|---|---|---|---|---|
| D1 | **Palladio (Stanford Humanities+Design, 2014–present)** | Explore historical data: *map + timeline + network linked views* | Linked brushing across map/timeline/network; faceted filters; local data | The canonical "spatio-temporal atlas" — **linked views** is the key idea. GB's 2D/3D are not linked as a multi-view instrument. |
| D2 | **Histography.io** | Browse world history as events on a timeline | Constellation-dot timeline from Wikipedia | Shows a *radial/constellation* aesthetic can carry history. |
| D3 | **Histropedia / TimelineJS / StoryMapJS (Knight Lab)** | Tell linear historical narratives with media | Media-rich, slide-based storytelling; ≤200 events, maps | Narrative pacing — a storytelling layer GB lacks; a timeline is a *product* feature not a geometry. |
| D4 | **Chronas** (MIT) | Collaborative world-history map with borders/cultures over time | Timeline + political map + 50M datapoints | "Time slider over a semantic map" is the standard pattern (also used by A5/A6). |
| D5 | **ORBIS (Stanford)** | Simulate Roman-world travel: routes/time/cost | Geospatial network model with cost surfaces | Semantic *cost/distance* emerges from the model — layout computed from meaning, not decoration. |
| D6 | **Allmaps / David Rumsey Map Collection** | Georeference & overlay historical maps (IIIF) | Georeferenced overlays; 90,000+ maps timeline | Historical-map texture + overlay is an available visual language for "historical atlas". |
| D7 | **American Panorama (Digital Scholarship Lab)** | US history through time-lapse maps / migration flows | Time-lapse maps, layered demographic flow | Animated time-lapse *as the concept* — expressive motion carrying meaning. |

Takeaway D: the "spatio-temporal atlas" family wins by **linked views, time-lapse, overlays, narrative** — not by a
single static graph canvas. This is the strongest evidence that the GB concept needed *reconceptualisation*.

---

## E. Radial / tree / cluster compositions

| # | Reference | User task solved | Design idea | Implication |
|---|---|---|---|---|
| E1 | **Genealogy Fan Charts** (Ancestry, FamilySearch, MyHeritage "Sun chart", Gramps, Wikitree; DataViz Catalogue 2024-10-25) | Read one's ancestors compactly | Semicircle rings per generation; paternal/maternal halves | Radial = *compact*, visually elegant; a known "beautiful" genealogy shape. |
| E2 | **Sunburst genealogy** (Progeny Genealogy; academic thesis "Multiperspective visualization of genealogy data", diva-portal 2018) | All ancestors in concentric rings; colour per grandparent branch | Concentric arcs; hover popups; consistent shade per generation | Radial encoding of *generation depth* is mature; GB's flat graph discards this legibility. |
| E3 | **Radial tree layout research** (FasterCapital 2025-04-08; Mukaliyev MSc thesis, UEF) | Show descendants radiating outward; age-distance encoding | Node angular position ~ order, radius ~ generation; "age difference arcs"; fisheye | Concrete, published patterns for radial/age encodings — again, feasible without exotic tech. |
| E4 | **H-tree / fractal pedigree** (Tuttle, Nonato & Silva — in the thesis) | Fractal, self-similar pedigree layout | Alternating H-tree placement per generation | Shows "expressive geometry from data" is a known design space GB never entered. |

Takeaway E: radial/fan/sunburst is a *mature, legible, beautiful* genealogy vocabulary. Experiment E (radial /
cluster) tests whether GB's data works well there — the answer (metrics: 16 sub-0.35 pairs at n=155, better with
repulsion) is "yes, with care".

---

## F. High-quality 2D UIs (the owner's "2D complaints" are legitimate)

| # | Reference | User task solved | Design idea | Implication |
|---|---|---|---|---|
| F1 | **Topola "Fancy tree"** (A4) | An *artful* printable family tree | Organic branches/foliage/sky/grass layers; style schemes; clean SVG/PDF export | Artistic 2D is achievable in SVG. The owner's 2D complaint is a **concept/craft** gap, not a tooling gap. |
| F2 | **google/family-tree** (`github.com/google/family-tree`, React+SVG) | Collision-free chronological 2D: vertical = birth year, subtree packing | "2D IntervalContour" packing; maternal drop-stem connectors; A4 landscape atlas; 10pt print | Demonstrates a rigorous *2D layout-quality* bar (zero overlaps, readable 10pt print) — the exact bar the GB 2D mode should have been held to. |
| F3 | **MyHeritage chart creator (18 styles)** | Personalised, gift-quality charts | Frame/background/font/colour presets; vertical/horizontal; bowtie/hourglass/sun/fan | "Beauty" is partly *style system* — presets + typography + framing. The GB 2D mode had no style system. |
| F4 | **FamilySearch Keepsakes / artistic templates** | Emotional/family-gift presentation | Decorative framing; children's trees; 3–5 gen | Confirms emotional/aesthetic register matters to real users. |
| F5 | **Knight Lab TimelineJS** | Beautiful media-rich timelines | Typography + media slides, "beautiful design" | High-quality 2D editorial UI is a standard. |

Takeaway F: the 2D quality bar (zero overlap, print-grade typography, style systems, decorative/artistic
modes) is **well-established**; the owner's 2D complaint is therefore a fair quality benchmark, not an
aesthetic whim.

---

## G. Artistic, craft-heavy Three.js / WebGL work (the "outstanding" visual bar)

| # | Reference | User task solved | Design idea | Implication |
|---|---|---|---|---|
| G1 | **Lusion — Oryzo** (Awwwards Site of the Month Apr 2026) | Product launch as tactile, weighty 3D object | Inertial motion, physics-like easing, camera through true Z depth | "True Z depth with weight" is exactly the *expressive 3D* the owner wanted; GB's 3D had no such craft. |
| G2 | **Utsubo — IVRESS** (FWA Site of the Month May 2026) | Brand film-like unfolding experience | WebGPURenderer + WebGL fallback; TSL shaders authored once | Shows WebGPU-ready rendering is *available today*; GB never surveyed it. |
| G3 | **Immersive Garden — Cartier "Watches & Wonders" digital twin** | Scroll through six 3D "rooms" like a museum | A scene per product; audio score; hidden gestures | "Rooms as narrative" — an idea GB could apply to family branches as spatial "chambers". |
| G4 | **Inertian — By-Kin** (4 awards) | Studio site with *restraint* | Confident editorial typography, weighted scroll, transitions as one surface | "Beauty" need not be flashy — restraint + craft. The GB atlas lacked craft-level polish. |
| G5 | **Primland 3D flythrough** (Awwwards SOTD Feb 2026) | Explore a place as a navigable world | Real terrain, fog, scroll-piloted camera | Spatial *world* navigation as a storytelling tool. |
| G6 | **The Monolith Project** (Awwwards SOTD) | Scroll-driven 13-scene story | Three.js + R3F + GSAP; 5.7→17.5 MB | A concrete scale/quality reference: "rich but light" — GB's engineering could target this. |

Takeaway G: the "outstanding" bar is set by *art direction + directed motion + craft*, achievable with
Three.js/R3F (and now WebGPU). None of this was in the #2614 decision record — the biggest missed opportunity.

---

## Synthesis: what "outstanding" would have meant, and what was missed

Across 30+ references, **the recurring user tasks** are:
1. *Understand lineage quickly* (pedigree, fan, sunburst, relationship finder);
2. *See time* (timeline slider, birth-year Z, time-lapse, timeline axis);
3. *See connection* (linked views, "history connected" constellations, path highlight);
4. *Compose/curate* (personal expositions, style presets, print books);
5. *Feel* (art direction, directed motion, restraint, emotional framing).

The GB #2614 trajectory addressed (1) partially and (2) weakly via geometry; it did **not** deliver (3) as a
linked multi-view instrument, (4), or (5) — the two registers an "outstanding" product in this space is judged
on. The technologies in §2 (`10_missed_opportunities_matrix.md`) were *means*; the references show the *ends*
were clear and achievable. That is the central missed opportunity: **the ends were never re-derived from the
owner's goal** — a behavioural finding (see `07_hypotheses.md`, H1/H2/H4/H7).

Cross-links: `12_expanded_experiment.md` (A–F prototypes using real GB data), `13_visual_verification_package.md`
(the independent-multimodal-agent package), `09_openai_draft.md` (updated mechanisms).
