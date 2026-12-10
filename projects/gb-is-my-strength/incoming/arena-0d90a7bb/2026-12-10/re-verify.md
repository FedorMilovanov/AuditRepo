# Self re-verification — wave 2

## 1. My wave-1 thesis was too coarse, and the correction is recorded
Wave 1 proposed telescoping every maximal unary chain. Rendering the phone composition exposed
that the longest "run" is the Luke 3 name list, not a narrative chain (40 rows, 6 with substantive
editorial text). Wave 2 §3 measures it: **48 % of telescoped rows are name-list material.** The
correction is typed glyph classes. I record this as a correction to my own work, not as a new idea
presented clean.

## 2. The typing experiment answered the opposite of what I expected
I expected typed runs to shrink the bbox. They did not: **0.80 → 0.85 aspect, 26 px → 26 px card.**
30 rows are saved *inside* the sequence glyph but the sequence's 4-column block is wide, so the
global bbox grows 2 % in width and 0.6 % in height. I report the null result as the finding: the
value of typing is legibility and textual-vs-biological honesty, not area. Anyone who adopts run
typing expecting a smaller canvas will be disappointed, and the report says so before the plan is
built on it.

## 3. Two prototype renders were wrong and were fixed before citation
- `mobile-390.png` v1: the run glyph overflowed its own card and the viewport bottom. Fixed
  (glyph sized to actual rows, clipped, honest continuation marker) and the fixed image cited.
- `candidate-v2.png` v1: the sequence glyph box was positioned from its first member's coordinate
  instead of the dagre-assigned glyph centre, so it floated off the graph. Fixed by carrying
  `centre[]` from `g.node()`; re-rendered and re-inspected.
Both bugs were mine, both were caught by looking at the image rather than by reading the log, which
is exactly why the render step exists.

## 4. Peer claims: what I verified myself vs accepted
Verified independently: July `layout-l0.json` shape (10 spine / 14 clusters, bbox 1360×1388);
`layout-l0.mjs` determinism by inspection; matriarch exclusion from all clusters; absence of
Hagar/Ishmael/Bilhah/Zilpah/Dinah from `publishable/persons.json`; absence of any certified
maternal relation for Dan/Naphtali/Gad/Asher. Accepted as peer evidence (not re-run, marked):
`build-atlas.mjs` rc=0 at `850a1ca48` (needs the TIPNR cache/network that the peer itself records
as HOLD); `#739`'s external benchmark figures (read from their citations, not re-measured).

## 5. What I dispute, and why it matters
- `#739` §G3 cites ~8–10k-element SVG limits. After telescoping our L0 is ~75 units and ~50 edges —
  two orders below. The cited thresholds are true but not binding here, and could push the program
  toward Canvas for a reason that does not exist at L0.
- `#738`'s "build on the existing JSON L0 geometry" is right *about the July geometry* and must not
  be read as accepting the current runtime geometry, which uses the same words for a 75-row ribbon.
- `#737`'s "honest badge" formula does not survive empty-admitted clusters: a badge over a door
  with no room behind it is still a promise.

## 6. Not claimed
No visual acceptance, no browser witness, no MASTER edit, no new matrix, no Product mutation.
Mobile numbers are computed capacities (W2), not device measurements — the acceptance criteria in
§8 name the browser profiles that must produce the W4 evidence.
