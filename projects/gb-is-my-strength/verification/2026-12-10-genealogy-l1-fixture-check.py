#!/usr/bin/env python3
"""Independent read-only check of the Product publishable genealogy fixture.

Usage:
  PRODUCT_PUBLISHABLE_DIR=/external/Product/data/genealogy/v2/publishable \
    python3 2026-12-10-genealogy-l1-fixture-check.py

The Product files are never copied into AuditRepo. The script checks Git blob
hashes, relation invariants, the Jacob/12-sons fixture, and the admitted subset
available for the Abraham-family reference fixture.
"""
from __future__ import annotations

import hashlib
import json
import os
from collections import Counter, defaultdict
from pathlib import Path

BASE = Path(os.environ.get(
    "PRODUCT_PUBLISHABLE_DIR",
    "/tmp/gb-product-850a1ca/data/genealogy/v2/publishable",
))
EXPECTED_BLOBS = {
    "persons.json": "18a746e0cec96f8f0d0f5468fc6fd23532900a65",
    "relations.json": "a7a9ba0b9790b679508275c541bc1c95c7fb0fb9",
}


def git_blob_sha(raw: bytes) -> str:
    header = f"blob {len(raw)}\0".encode()
    return hashlib.sha1(header + raw).hexdigest()


def load(name: str):
    raw = (BASE / name).read_bytes()
    actual = git_blob_sha(raw)
    assert actual == EXPECTED_BLOBS[name], (name, actual, EXPECTED_BLOBS[name])
    return json.loads(raw), actual


persons, persons_blob = load("persons.json")
relations, relations_blob = load("relations.json")
assert len(persons) == 154
person_ids = {person["id"] for person in persons}
publishable_to_v1 = {person["id"]: person["v1Id"] for person in persons}
v1_to_person = {person["v1Id"]: person for person in persons}
assert len(person_ids) == len(persons) == len(publishable_to_v1)
assert len(v1_to_person) == len(persons)

for relation in relations:
    assert relation["from"] in person_ids
    assert relation["to"] in person_ids

relation_keys = [
    (relation["kind"], relation["from"], relation["to"], relation.get("role"))
    for relation in relations
]
assert len(relation_keys) == len(set(relation_keys))
kind_counts = Counter(relation["kind"] for relation in relations)
assert kind_counts == Counter({"parent": 170, "spouse": 10, "legal-parent": 1})

parents = [relation for relation in relations if relation["kind"] == "parent"]
spouses = [relation for relation in relations if relation["kind"] == "spouse"]
parent_sets = defaultdict(list)
for relation in parents:
    child = publishable_to_v1[relation["to"]]
    parent = publishable_to_v1[relation["from"]]
    parent_sets[child].append((parent, relation.get("role"), relation))

family_units = defaultdict(list)
for child, edges in parent_sets.items():
    family_units[tuple(sorted(parent for parent, _, _ in edges))].append(child)
family_unit_rows = []
for parent_ids, children in sorted(family_units.items()):
    family_unit_rows.append({
        "parentIds": list(parent_ids),
        "childIds": sorted(children),
        "inputCount": len(parent_ids),
        "outputCount": len(children),
    })

assert len(parent_sets) == 148
assert len(family_units) == 112
assert sum(1 for parent_ids in family_units if len(parent_ids) == 2) == 10
assert sum(len(children) for children in family_units.values()) == 148
assert sum(len(parent_ids) for parent_ids in family_units) == 122
assert sum(len(parent_ids) + len(children) for parent_ids, children in family_units.items()) == 270

# The admitted v1 identity for the Jacob fixture is `jacob`; the Product
# publishable ID is israel--gen-25-26. Do not infer missing mothers.
def direct_children(root_v1: str):
    return sorted(
        (child, sorted((parent, role) for parent, role, _ in edges))
        for child, edges in parent_sets.items()
        if any(parent == root_v1 for parent, _, _ in edges)
    )

jacob_children = direct_children("jacob")
assert len(jacob_children) == 12
assert {child for child, _ in jacob_children} == {
    "asher", "benjamin", "dan", "gad", "issachar", "joseph",
    "judah", "levi", "naphtali", "reuben", "simeon", "zebulun",
}
jacob_units = [row for row in family_unit_rows if "jacob" in row["parentIds"]]
assert sorted((row["parentIds"], len(row["childIds"])) for row in jacob_units) == [
    (["jacob"], 4),
    (["jacob", "leah"], 6),
    (["jacob", "rachel"], 2),
]

# The Abraham reference contains Hagar/Ishmael and other family cards, but the
# current closed publishable subset does not admit those identities. The check
# records that boundary rather than silently fabricating them.
abram_children = direct_children("abram")
abraham_spouses = sorted(
    sorted((publishable_to_v1[relation["from"]], publishable_to_v1[relation["to"]]))
    for relation in spouses
    if "abram" in {
        publishable_to_v1[relation["from"]],
        publishable_to_v1[relation["to"]],
    }
)
reference_family_ids = [
    "abram", "sarah", "hagar", "isaac", "ishmael", "rebekah", "jacob",
    "esau", "leah", "rachel", "dinah", "bilhah", "zilpah",
]
reference_admitted = sorted(identity for identity in reference_family_ids if identity in v1_to_person)
reference_missing = sorted(identity for identity in reference_family_ids if identity not in v1_to_person)
assert [child for child, _ in abram_children] == ["isaac"]
assert abraham_spouses == [["abram", "sarah"]]
assert reference_missing == ["bilhah", "dinah", "hagar", "ishmael", "zilpah"]

result = {
    "source": {
        "personsBlob": persons_blob,
        "relationsBlob": relations_blob,
        "persons": len(persons),
        "relationKinds": dict(sorted(kind_counts.items())),
        "parentEndpoints": len(parent_sets),
        "familyUnits": len(family_units),
        "twoParentUnits": sum(1 for ids in family_units if len(ids) == 2),
        "loweredFamilyGraph": {
            "personNodes": len(persons),
            "familyUnitNodes": len(family_units),
            "nodes": len(persons) + len(family_units),
            "edges": 270,
            "distinctParentToUnitEdges": 122,
            "unitToChildEdges": 148,
        },
    },
    "jacob12Fixture": {
        "root": "jacob",
        "children": [
            {"id": child, "nameRu": v1_to_person[child]["names"]["ru"], "parents": parents_for_child}
            for child, parents_for_child in jacob_children
        ],
        "familyUnits": jacob_units,
    },
    "abrahamReferenceBoundary": {
        "referenceIdentityIdsChecked": reference_family_ids,
        "admittedCurrentSubset": reference_admitted,
        "missingFromCurrentClosedSubset": reference_missing,
        "admittedDirectChildrenOfAbram": abram_children,
        "admittedSpousePair": abraham_spouses,
        "interpretation": "Visual REF09 is a design reference; missing identities are not admitted by the current publishable subset and must not be fabricated by layout.",
    },
    "status": "PASS for source/topology boundary; visual L1 acceptance remains UNPROVEN",
}
print(json.dumps(result, ensure_ascii=False, indent=2))
