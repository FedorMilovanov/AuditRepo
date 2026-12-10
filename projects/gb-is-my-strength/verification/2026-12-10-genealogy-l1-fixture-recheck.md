# Genealogy L1 fixture recheck — current admitted subset versus REF06/REF09

## Scope and identity

- Project: `gb-is-my-strength`
- Product source anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- Product blobs checked:
  - `persons.json`: `18a746e0cec96f8f0d0f5468fc6fd23532900a65`
  - `relations.json`: `a7a9ba0b9790b679508275c541bc1c95c7fb0fb9`
- AuditRepo branch: `arena/e550618b-auditrepo`
- Method: independent Python source/topology check, no Product mutation, no Product checkout required
- Related intake: [`incoming/arena-e550618b-auditrepo/2026-12-10/REPORT.md`](../incoming/arena-e550618b-auditrepo/2026-12-10/REPORT.md)
- Machine-readable result: [`2026-12-10-genealogy-l1-fixture-check.json`](2026-12-10-genealogy-l1-fixture-check.json)
- Rerunnable checker: [`2026-12-10-genealogy-l1-fixture-check.py`](2026-12-10-genealogy-l1-fixture-check.py)

## Question

Which real current publishable fixtures are safe for the next bounded L1 family-unit experiment, and where does the owner reference imagery exceed the admitted current data boundary?

## Reproduced source result

The independent checker recomputed Git blob hashes before parsing the files, then verified:

- 154 unique publishable persons;
- 181 relations: 170 parent, 10 spouse, 1 legal-parent;
- all relation endpoints resolve and all relation keys are unique;
- 148 parent-bearing children and 112 exact parent-set family units;
- 10 two-parent units;
- family-unit lowering: 154 person nodes + 112 routing-only unit nodes = 266 nodes; 122 distinct parent-to-unit edges + 148 unit-to-child edges = 270 edges.

These values independently match the earlier Node layout probe, but this check uses a separate Python implementation and verifies the Product Git blob hashes directly.

## Fixture disposition

### REF06 / Jacob's twelve sons — suitable first real L1 fixture

All 12 direct children of the admitted `jacob` identity are present in the current publishable subset:

`asher`, `benjamin`, `dan`, `gad`, `issachar`, `joseph`, `judah`, `levi`, `naphtali`, `reuben`, `simeon`, `zebulun`.

The exact current parent sets form three routing units:

| Parent IDs | Children | Input / output |
|---|---|---:|
| `jacob` | Asher, Dan, Gad, Naphtali | 1 / 4 |
| `jacob` + `leah` | Issachar, Judah, Levi, Reuben, Simeon, Zebulun | 2 / 6 |
| `jacob` + `rachel` | Benjamin, Joseph | 2 / 2 |

This is a strong first L1 fixture because the reference's twelve-child subject is fully represented by admitted identities, while the mother-role distribution remains explicit. It does **not** prove that a radial layout, colors, icons, or explanatory panels are accepted; those still require the A/B/C visual loop and owner review.

### REF09 / Abraham family — reference exceeds current closed subset

The opened REF09 image visibly uses a broader family composition than the current publishable subset. For the checked identity set, the current subset admits:

`abram`, `sarah`, `isaac`, `rebekah`, `jacob`, `esau`, `leah`, `rachel`.

It does **not** admit these identities at this source anchor:

`hagar`, `ishmael`, `dinah`, `bilhah`, `zilpah`.

The current admitted Abraham topology therefore has one direct child relation, `abram → isaac` with `sarah → isaac` as the admitted mother, plus the explicit spouse pair `abram ↔ sarah`. The visual reference must not be used to fabricate Hagar/Ishmael or other absent relations.

This creates three honest candidate choices for a future REF09 slice:

1. present only the admitted subset and label its scope;
2. show unavailable/reference context without turning it into navigable people;
3. wait for an owner-approved publishable data expansion with relation-level evidence.

The default recommendation is **option 1 for engineering geometry**, with missing-reference identities explicitly out of topology. Do not silently make REF09 visual parity the acceptance criterion for the current 154-person closed subset.

## Architectural consequence

The next family-unit experiment should use REF06 as the primary L1 acceptance fixture and use REF09 as a **data-boundary and semantic-honesty fixture**:

- preserve all original relation IDs and roles;
- keep routing units non-person and non-searchable;
- verify the six-child `jacob + leah` branch and two-child `jacob + rachel` branch do not collapse mother evidence into a generic family edge;
- test that absent REF09 identities produce no invented nodes or edges;
- compare the candidate against the original reference for composition and against the current source for admitted-content truth.

This strengthens the earlier `FamilyUnit` result but does not promote it to Product implementation, visual acceptance, or MASTER work.

## Proof boundary

- **PASS:** current-source blob identity, relation endpoint/key integrity, exact parent-set grouping, Jacob twelve-son fixture membership, Abraham admitted/missing identity boundary.
- **UNPROVEN:** SVG rendering quality, radial composition quality, semantic zoom transition, browser interaction, keyboard/a11y behavior, mobile/landscape behavior, owner acceptance, performance.
- **No mutation:** Product, Research, MASTER, WORK_QUEUE and current owner files were not changed.
