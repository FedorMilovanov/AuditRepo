# GOLD 01 — Narrow / bucket-arrangement graph drawings for the mobile atlas

**Gold class:** applicable novel algorithm + published framework, direct prior art for an unmet product requirement.
**Found:** 2026-12-10. **Freshness:** arXiv v3, 2026-11-30.

## Primary source

Hegemann, Jilg, Sieper, Wolf. *A Combinatorial Framework for Narrow Graph Drawings.*
arXiv:2607.06029 [cs.DS], v1 2026-07-07, **v3 2026-11-30**. Licence CC BY-SA 4.0.
- Abstract/record: https://arxiv.org/abs/2607.06029
- Full text: https://arxiv.org/pdf/2607.06029 · HTML: https://arxiv.org/html/2607.06029v3
- Authors are in the graph-drawing research group around Hegemann (KIT), i.e. the community that also produces ELK-style layered work — not an unaffiliated blog claim.

## The idea, concretely

Instead of ranking a graph into horizontal layers (Sugiyama), the framework partitions vertices into an **ordered sequence of "buckets"** of bounded capacity `c`, and draws each bucket as a **chord diagram**. An edge is *short* if its endpoints are in the same or adjacent buckets; anything skipping a bucket is *long* and is drawn **partially**, as two arrows plus a pair of labels. The optimisation target is the number of long edges. They give an ILP and heuristics for the bucket arrangement, plus implementations of the crossing-order step, and report that many real-world graphs admit good "Chunky Chain" drawings.

Why this is structurally interesting rather than decorative: it converts the vertical-scroll axis into the *primary* organising axis and gives up global planarity on purpose, in exchange for bounded width. That is the exact trade a 390 px phone atlas must make and that a 75-generation genealogy cannot avoid.

## Why it matters for *our* atlas

`docs/GENEALOGY-DEVELOPMENT.md` §4.1 requires "Desktop, мобильный и короткий landscape — осмысленные композиции, не уменьшённая копия" and forbids delivering a shrunk desktop composition. Today's runtime has no mobile-specific composition at all: it is one Dagre canvas plus a fit-zoom, so mobile is literally the shrunk desktop composition (and §1/§6 of the parent report show the desktop composition is already a ribbon).

The bucket/chord idea supplies a *principled* mobile composition for a genealogy:

- one bucket = one generation band (semantics preserved, unlike node-promotion);
- within a band, members are arranged on a chord circle, so a 16-child fan (the twelve tribes) stays readable instead of becoming a 16-node-wide row;
- cross-generation links become explicit short "continuation" arrows with labels — which is close to what the shipped `collapseEdges` "folded path" already does semantically ("a folded path, never a newly asserted direct parent relation"). The two concepts are compatible: a folded edge *is* a long edge.

## Existing limitation it addresses

`SYS-GENEALOGY-SCENE-GEOMETRY-COLLAPSE` / mobile: no independent mobile geometry; a single fitted canvas; 10 px cards at fit; a 40-generation chain with no representation other than 40 stacked rows.

## Concrete application variant

Do **not** adopt the framework wholesale. Steal two mechanisms:

1. **Bucket ordering as the mobile scene primitive.** Generations are already the semantic buckets; the open question is only their ordering within a band and how long edges are annotated. That is a small, testable build-time artifact.
2. **Long-edge continuation markers.** Our folded-edge model already carries `hiddenCount` and `pathIds`; a "continue here" chip at the bucket boundary would expose that information instead of hiding it in a dashed line.

## Risks and limits

- The paper optimises *narrow* drawings; it does not attempt a beautiful atlas. Chord circles for every generation of a 75-generation chain would be worse than a telescoped list — the two techniques are complementary (list glyph *within* a band, buckets *across* bands).
- ILP bucket optimisation is not a runtime algorithm; use it offline to validate a heuristic.
- No public production implementation to copy; effort is real.
- Do not let "mobile gets its own composition" become a licence for two divergent data models — one scene, two projections.

## How to verify it helps us

Take the certified 154-person corpus, fix bucket = generation, and compare three mobile projections at 390×844: (a) today's fit-zoom, (b) telescoped runs with vertical scroll, (c) telescoped runs + chord bucket for fans. Measure first-glance identifiable persons, taps-to-target for 10 named persons, and long-edge count. Accept only if (b)/(c) beat (a) on taps-to-target without losing generation fidelity.

## Expected qualitative result

A mobile atlas that is *designed for a column of screen* rather than being a cropped desktop canvas — and a defensible answer to "why is the phone version not just smaller?".
