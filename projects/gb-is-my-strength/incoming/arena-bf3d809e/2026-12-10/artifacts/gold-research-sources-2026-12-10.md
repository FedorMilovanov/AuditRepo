# GOLD RESEARCH sources — annotated, accessed 2026-12-10 (arena-bf3d809e)

Only sources that carry a concrete mechanism/measurement used in `REPORT.md` are listed. Verified = primary document itself fetched/read in this wave; Secondary = seen through another document (needs primary check before citation in Product).

## 1. Hierarchical aggregation model — VERIFIED
- Elmqvist, N., Fekete, J.-D. «Hierarchical Aggregation for Information Visualization: Overview, Techniques, and Design Guidelines». IEEE TVCG 16(6), 2010.
  - Primary PDF: https://inria.hal.science/hal-00696751/PDF/hieragg.pdf · mirror https://www.cs.au.dk/~elm/pdf/hieragg.pdf
  - Value: aggregate data-space ↔ visual-space model; drill-down/roll-up/flipping vocabulary (§3.5); breadth-first depth-ordered traversal with **framerate-abortable rendering** (§3.4); local expand/collapse on aggregates (§3.5.3); zoom+drill coupling limits.
  - Use: L0 cluster cards = visual aggregates; fan = extents/distribution indicator; expand/collapse interactions.

## 2. Degree-of-Interest (fisheye) — VERIFIED
- Furnas, G. W. «Generalized Fisheye Views». CHI'86, ACM SIGCHI Bulletin 17(4):16–23. DOI 10.1145/22339.22342.
  - Primary PDF: https://cspages.ucalgary.ca/~saul/581/exer.eps/4furnas86.pdf (ResearchGate mirror also fetched).
  - Value: DOI(x|focus) = API(x) − D(x,focus); show n most-interesting points; explicitly applicable to DAGs.
- Cockburn, A., et al. «A Review of Overview+Detail, Zooming, and Focus+Context Interfaces» — https://www.csse.canterbury.ac.nz/andrew.cockburn/papers/fc.pdf
  - Value: summarizes Furnas 2006 reframing: content selection outranks representation; classifies distortion-oriented views (which we reject).
  - Use: semantic detail selection between L0/L1/L2 (labels/notes/nodes by DOI), never geometric distortion.

## 3. In-place cluster expansion (unbalanced traversal, focus+context) — VERIFIED (via primary paper's related-work section + direct paper)
- Wang, X., et al. «OnionGraph: Multiscale Visual Exploration of Heterogeneous Multivariate Networks». Visual Informatics 4(1):43–57, 2020 — https://academicweb.nd.edu/~cwang11/papers/vi20-oniongraph.pdf
  - Verified statements: focused sub-network «is expanded in-situ by the focus+context principle»; cites ASK-GraphView (Abello et al. 2006) — click aggregation to expand under any traversal → unbalanced traversal; Topological Fisheye (Gansner et al. 2004) — unbalanced traversals switched via foci.
  - Use: the exact class for «раскрытие семьи Иакова прямо в пространстве графа».

## 4. Mental map preservation & clustered incremental layout — VERIFIED
- Frishman, Y., Tal, A. «Online Dynamic Graph Drawing». IEEE TVCG 14(6), 2008 — https://webee.technion.ac.il/~ayellet/Ps/tvcg08_FrishmanTal.pdf
  - Value: pinning weights + distance-to-modification decay (α=0.6 in their implementation); displacement-based quality measure; measured 32k-node incremental layout 0.704 s (their GPU setup).
- Frishman, Y., Tal, A. «Dynamic Drawing of Clustered Graphs» — https://citeseerx.ist.psu.edu/viewdoc/download?doi=10.1.1.115.8884&rep=rep1&type=pdf
  - Value: **spacer vertices** keep cluster outlines/positions stable; cluster density metric = area(bbox)/|vertices|.
- Bach, B. et al. (via) «Staged Animation Strategies for Online Dynamic Networks» — https://arxiv.org/pdf/2009.02005
  - Value: deletion → movement → addition ordering best preserves mental map; staged transitions trade timeliness vs trackability vs short-term memory.
  - Use: acceptance metric for G09 expand/return (untouched-node displacement ≈ 0) and animation staging.

## 5. TimeNets — genealogy × time measured study — VERIFIED
- Brehmer, M., Lee, B., Haber, J., Karr, B., Bach, B., Munzner, T. «Tracing Genealogical Data with TimeNets». AVI 2010 — https://idl.cs.washington.edu/files/2010-TimeNets-AVI.pdf
  - Measured (fictitious 36-person family; structural/temporal/mixed comprehension tasks): structural ns (TimeNets 14% slower, p=0.637); temporal +23% faster (p=0.012); structural×temporal +25% faster (p=0.041). H1 rejected, H2 supported.
  - Use: keep tree/graph for structure, add time as separate layer/axis; don't replace genealogical layout with timeline layout.

## 6. SVG/Canvas/WebGL rendering budgets — VERIFIED (1 primary) + SECONDARY (marked)
- Horak, J., Kister, J., Dachselt, R. «Comparing Rendering Performance of Common Web Technologies for Large Graphs» (ImLD, TU Dresden, 2018) — https://imld.de/cnt/uploads/Horak-2018-Graph-Performance.pdf
  - Measured: FPS drop starts ≈10,000 graphical elements (≈400–500 nodes in their tree) for both SVG and Canvas (parity); WebGL more robust with text; Firefox SVG style-change stalls during interaction; rough fluid-interface limit 10k elements.
- Polar Signals, «Our new and faster profiler dashboard» (2026-07-14) — https://www.polarsignals.com/blog/posts/2026/07/14/new-and-faster-profiler
  - Measured case: 17k-frame flame graph, SVG 164 ms median (9.2 µs/element) vs Canvas 46 ms (2.8 µs/element), 500-node batching for first render; live-page main-thread contention balloons SVG 450 ms–1 s.
- SECONDARY (HOLD for primary): Zhao et al., Springer Visual Computing 2025 node limits (D3-SVG ≈2 000, ECharts-Canvas ≈3 000, D3-Canvas ≈5 000, D3-WebGL ≈7 000 nodes at 30 FPS, 481 datasets) — seen only via https://strapi.io/blog/chart-libraries (2026-09-14), which also documents vendor-benchmark pitfalls (ECharts "10M in 1s"; SSVG 3–9× is vs a JS wrapper; ChartBench is vendor-published).

## 7. Negative result — incremental layout quality tradeoff — VERIFIED (engineering write-up of a defended thesis)
- Yin, E. «Preserving the Mental Map when Visualizing Dynamic Graphs», Inside.java (2023-06-12) — https://inside.java/2023/06/12/preserving-mental-map/
  - Measured tradeoff: dynamic/incremental layout moves nodes less but yields more edge crossings/reversals/bending/length vs static layout; gains shrink with graph size/change magnitude.
  - Use: do NOT retrofit runtime force layout for atlas expansions; precomputed author layouts + pinned surroundings.

## Not adopted after checking (deliberate)
- Hyperbolic trees / distortion fisheye lenses — conflict with museum-quality fixed composition and vector print (see Cockburn classification).
- ZMLT (arXiv 1906.05996) and similar large-tree zoom renderers — promising but not verified in this wave; revisit only if culling/aggregation (G-1) proves insufficient at raw-corpus scale.
- yFiles/G6/PixiJS adoption claims — no benchmark in this wave; PR #734's "no numerical superiority claim" stance upheld.
