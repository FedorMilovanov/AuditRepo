#!/usr/bin/env python3
"""Check Product genealogy L0/L1 composition and authority boundaries.

Product is read from an exact external checkout. This checker intentionally
compares the static build artifacts with the current publishable runtime input;
it does not claim browser rendering or Product acceptance.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

ANCHOR = "850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5"
PRODUCT_ROOT = Path(os.environ.get("PRODUCT_ROOT", "/tmp/gb-product-current"))

EXPECTED_BLOBS = {
    "scripts/genealogy-build/build.mjs": "2351a2e73d320d9c60d78304cc9814b21c4f73f4",
    "scripts/genealogy-build/lib/layout-l0.mjs": "ad05c212f3c4c53bb7246182c080e23016f9cd7a",
    "scripts/genealogy-build/lib/layout-l1.mjs": "5997701143d362b25ad2db66c936d17530fef0ce",
    "scripts/genealogy-build/lib/layout-l1-lineages.mjs": "96ea4efc0916c127f067a2cb1f4d68560c759c92",
    "scripts/genealogy-build/lib/layout-l1-nations.mjs": "46967c2594b8121c84992202ddd5480005f5a444",
    "scripts/genealogy-build/lib/clusters.mjs": "6c4ed17b256d114e5164b699ac6a0e0870bfa0cb",
    "src/pages/rodosloviye/index.astro": "f62a2af15cab271be514b715fd557596b6414a4b",
    "src/components/genealogy/GenealogyTree.tsx": "11917bcdc4ef62d1ef6cef5e95f163a84b1ce84f",
    "src/components/genealogy/layout.ts": "0e268f6b7475adb5fa0863dfdb8e00295b035052",
    "src/components/genealogy/publishableAdapter.mjs": "8c526e86892d7b946b3480aecca01f2d4b75ca9c",
    "data/genealogy/v2/meta.json": "cde4e0ca3b5fef70db11e5eb14d4c5d1358035ca",
    "data/genealogy/v2/publishable/meta.json": "21e354f8a7d34254640f543a665c706edd1f285e",
    "data/genealogy/v2/build/layout-l0.json": "ab042205784cc9f732c243e65fc50501e948798e",
    "data/genealogy/v2/build/layout-l1-tribes-12.json": "8207513b9b24cfd62ec1be8a5e82a93758f632b8",
    "data/genealogy/v2/build/layout-l1-matthew-luke.json": "87b866246d4f9b59ec49d6bcc963b6d54df83a41",
    "data/genealogy/v2/build/layout-l1-nations.json": "a0811d7b520b341238905519e07b136eef74e76e",
}


def git_blob_sha(raw: bytes) -> str:
    return hashlib.sha1(f"blob {len(raw)}\0".encode() + raw).hexdigest()


def read_bytes(relative: str) -> bytes:
    path = PRODUCT_ROOT / relative
    if not path.is_file():
        raise AssertionError(f"missing Product file: {relative}")
    return path.read_bytes()


def read_text(relative: str) -> str:
    return read_bytes(relative).decode("utf-8")


def read_json(relative: str) -> Any:
    return json.loads(read_text(relative))


def line_number(source: str, needle: str) -> int:
    for number, line in enumerate(source.splitlines(), 1):
        if needle in line:
            return number
    raise AssertionError(f"pattern not found: {needle}")


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


blob_checks = {}
for relative, expected in EXPECTED_BLOBS.items():
    actual = git_blob_sha(read_bytes(relative))
    require(actual == expected, f"blob mismatch {relative}: {actual} != {expected}")
    blob_checks[relative] = {"expected": expected, "actual": actual, "status": "PASS"}

build = read_text("scripts/genealogy-build/build.mjs")
l0_source = read_text("scripts/genealogy-build/lib/layout-l0.mjs")
l1_tribes_source = read_text("scripts/genealogy-build/lib/layout-l1.mjs")
l1_lineages_source = read_text("scripts/genealogy-build/lib/layout-l1-lineages.mjs")
l1_nations_source = read_text("scripts/genealogy-build/lib/layout-l1-nations.mjs")
route = read_text("src/pages/rodosloviye/index.astro")
tree = read_text("src/components/genealogy/GenealogyTree.tsx")
runtime_layout = read_text("src/components/genealogy/layout.ts")
adapter = read_text("src/components/genealogy/publishableAdapter.mjs")

source_assertions = [
    {
        "id": "build-emits-l0-and-three-l1-artifacts",
        "status": "PASS",
        "lines": [
            line_number(build, "const layoutL0 = buildLayoutL0(outPersons, clusters, erasV1)"),
            line_number(build, "const tribes12 = buildTribes12(outPersons)"),
            line_number(build, "writeFile(path.join(PATHS.outDir, 'build', 'layout-l0.json')"),
            line_number(build, "writeFile(path.join(PATHS.outDir, 'build', 'layout-l1-tribes-12.json')"),
            line_number(build, "writeFile(path.join(PATHS.outDir, 'build', 'layout-l1-matthew-luke.json')"),
            line_number(build, "writeFile(path.join(PATHS.outDir, 'build', 'layout-l1-nations.json')"),
        ],
        "evidence": "The build orchestrator feeds the raw-build outPersons collection into L0/L1 builders and writes the four static layout artifacts.",
    },
    {
        "id": "l0-is-deterministic-build-time-geometry",
        "status": "PASS",
        "lines": [
            line_number(l0_source, "export const L0_SPINE_ANCHORS"),
            line_number(l0_source, "export const L0_CLUSTER_PLACEMENT"),
            line_number(l0_source, "export function buildLayoutL0(persons, clusters, eras)"),
        ],
        "evidence": "L0 declares fixed spine/cluster placement and a pure builder; no Math.random() call is present.",
    },
    {
        "id": "l1-tribes-is-authored-fixture-not-relation-lowering",
        "status": "PASS",
        "lines": [
            line_number(l1_tribes_source, "const TRIBE_ORDER = ["),
            line_number(l1_tribes_source, "export function buildTribes12(persons)"),
            line_number(l1_tribes_source, "mother: t.mother"),
        ],
        "evidence": "The tribes L1 builder uses a hard-coded canonical order and mother labels; it does not accept or lower a relation/family-unit collection.",
    },
    {
        "id": "l1-lineages-is-editorial-sequence",
        "status": "PASS",
        "lines": [
            line_number(l1_lineages_source, "const ROWS = ["),
            line_number(l1_lineages_source, "export function buildMatthewLuke()"),
        ],
        "evidence": "Matthew/Luke L1 is a curated representative row sequence, not generic parent-graph traversal.",
    },
    {
        "id": "runtime-route-uses-publishable-adapter",
        "status": "PASS",
        "lines": [
            line_number(route, "import publishablePersons"),
            line_number(route, "adaptPublishableGenealogy({"),
            line_number(route, '<GenealogyTree client:only="react"'),
        ],
        "evidence": "The current /rodosloviye/ route mounts the React island from the publishable persons/relations projection.",
    },
    {
        "id": "runtime-layout-is-person-centric-dagre",
        "status": "PASS",
        "lines": [
            line_number(runtime_layout, "import dagre from '@dagrejs/dagre'"),
            line_number(runtime_layout, "for (const p of persons) g.setNode(p.id"),
            line_number(runtime_layout, "g.setEdge(parent, p.id)"),
        ],
        "evidence": "Current runtime layout creates person nodes and direct parent-to-person edges in Dagre.",
    },
    {
        "id": "runtime-does-not-mount-static-l0-l1-or-family-units",
        "status": "PASS",
        "lines": [],
        "evidence": "The current route/runtime scope contains no static build artifact reference and no FamilyUnit node/lowering implementation.",
    },
]

require(re.search(r"Math\.random\s*\(", l0_source) is None, "L0 unexpectedly uses Math.random")
require("FamilyUnit" not in (runtime_layout + tree + route), "runtime unexpectedly contains FamilyUnit implementation")
require("layout-l0.json" not in route and "genealogy-l0-preview" not in route, "current route unexpectedly mounts static L0 artifact")
require("data/genealogy/v2/build" not in route, "current route unexpectedly imports static build directory")
require("const TRIBE_ORDER" in l1_tribes_source and "relations" not in l1_tribes_source, "L1 tribe builder relation boundary drifted")
require("nonTopologicalKinds" in adapter and "legal-parent" in adapter, "adapter legal-parent boundary missing")

raw_meta = read_json("data/genealogy/v2/meta.json")
publishable_meta = read_json("data/genealogy/v2/publishable/meta.json")
require(raw_meta["counts"]["persons"] == 3056, "raw person count drift")
require(raw_meta["counts"]["edges"] == 2053, "raw edge count drift")
require(raw_meta["status"].startswith("phase1-draft"), "raw corpus is no longer marked phase1-draft")
require(publishable_meta["scope"]["curatedPersons"] == 154, "publishable person count drift")
require(publishable_meta["scope"]["rawPersons"] == 3056, "publishable raw person boundary drift")
require(publishable_meta["scope"]["completeness"] == "partial-by-design", "publishable completeness policy drift")

l0 = read_json("data/genealogy/v2/build/layout-l0.json")
l0_kinds = Counter(node.get("kind") for node in l0["nodes"])
l0_edge_kinds = Counter(edge.get("kind") for edge in l0["edges"])
require(l0["_status"].startswith("phase1-draft"), "L0 artifact status drift")
require(len(l0["nodes"]) == 24, f"L0 node count drift: {len(l0['nodes'])}")
require(l0_kinds == Counter({"spine": 10, "mega": 14}), f"L0 node kinds drift: {l0_kinds}")
require(len(l0["edges"]) == 23, f"L0 edge count drift: {len(l0['edges'])}")
require(l0_edge_kinds == Counter({"cluster-link": 14, "golden": 9}), f"L0 edge kinds drift: {l0_edge_kinds}")
require(len(l0["eraBands"]) == 6, "L0 era-band count drift")
require(l0["bbox"] == {"x": -550, "y": -40, "w": 1360, "h": 1388}, f"L0 bbox drift: {l0['bbox']}")

l1_tribes = read_json("data/genealogy/v2/build/layout-l1-tribes-12.json")
tribe_mothers = Counter(son["mother"] for son in l1_tribes["sons"])
tribe_orders = [son["order"] for son in l1_tribes["sons"]]
require(l1_tribes["_status"].startswith("phase1-draft"), "tribes L1 artifact status drift")
require(l1_tribes["clusterId"] == "tribes-12", "tribes L1 cluster drift")
require(len(l1_tribes["sons"]) == 12 and tribe_orders == list(range(1, 13)), "tribes L1 order/count drift")
require(tribe_mothers == Counter({"Лия": 6, "Валла": 2, "Зелфа": 2, "Рахиль": 2}), f"tribes L1 mother composition drift: {tribe_mothers}")
require(l1_tribes["center"]["key"] == "Israel@Gen.25.26", "tribes L1 center drift")
require(sum(1 for son in l1_tribes["sons"] if son["messianic"]) == 1, "tribes L1 messianic emphasis drift")
require(sum(1 for son in l1_tribes["sons"] if son["priestly"]) == 1, "tribes L1 priestly emphasis drift")

l1_lineages = read_json("data/genealogy/v2/build/layout-l1-matthew-luke.json")
lineage_names = Counter(node["name"] for node in l1_lineages["nodes"])
require(l1_lineages["_status"].startswith("phase1-draft"), "lineages L1 artifact status drift")
require(len(l1_lineages["nodes"]) == 19 and len(l1_lineages["notes"]) == 4, "lineages L1 composition drift")
require(lineage_names["Салафиил"] == 2 and lineage_names["Зоровавель"] == 2, "lineages occurrence split drift")
require("текстовые последовательности" in l1_lineages["subtitle"], "lineages L1 semantic label drift")

l1_nations = read_json("data/genealogy/v2/build/layout-l1-nations.json")
require(len(l1_nations["columns"]) == 3, "nations L1 branch count drift")
require([column["branch"] for column in l1_nations["columns"]] == ["japheth", "ham", "shem"], "nations L1 branch order drift")
require(sum(len(column["rows"]) for column in l1_nations["columns"]) == 71, "nations L1 row count drift")
require(l1_nations["meta"]["counts"]["nationsProper"] == 70, "nations L1 proper-nation count drift")

publishable_persons = read_json("data/genealogy/v2/publishable/persons.json")
publishable_relations = read_json("data/genealogy/v2/publishable/relations.json")
publishable_id_to_v1 = {person["id"]: person["v1Id"] for person in publishable_persons}

# Lower current publishable parent relations into routing-only exact parent-set
# units. This is evidence for a future layout experiment, not a Product write.
parents_by_child = defaultdict(list)
for relation in publishable_relations:
    if relation.get("kind") != "parent":
        continue
    parent = publishable_id_to_v1[relation["from"]]
    child = publishable_id_to_v1[relation["to"]]
    parents_by_child[child].append(parent)
family_units = defaultdict(list)
for child, parent_ids in parents_by_child.items():
    family_units[tuple(sorted(set(parent_ids)))].append(child)
family_rows = [
    {"parentIds": list(parent_ids), "childIds": sorted(children)}
    for parent_ids, children in sorted(family_units.items())
]
require(len(parents_by_child) == 148, f"publishable parent-bearing child count drift: {len(parents_by_child)}")
require(len(family_rows) == 112, f"publishable family-unit count drift: {len(family_rows)}")
require(sum(1 for row in family_rows if len(row["parentIds"]) == 2) == 10, "publishable two-parent unit count drift")

jacob_rows = [
    {"parentIds": row["parentIds"], "childIds": row["childIds"]}
    for row in family_rows
    if "jacob" in row["parentIds"]
]
expected_jacob_rows = [
    {"parentIds": ["jacob"], "childIds": ["asher", "dan", "gad", "naphtali"]},
    {"parentIds": ["jacob", "leah"], "childIds": ["issachar", "judah", "levi", "reuben", "simeon", "zebulun"]},
    {"parentIds": ["jacob", "rachel"], "childIds": ["benjamin", "joseph"]},
]
require(jacob_rows == expected_jacob_rows, f"Jacob family-unit fixture drift: {jacob_rows}")

static_mother_to_v1 = {"Лия": "leah", "Рахиль": "rachel", "Валла": "bilhah", "Зелфа": "zilpah"}
static_mother_absent = []
for son in l1_tribes["sons"]:
    expected_mother = static_mother_to_v1[son["mother"]]
    current_mothers = {
        parent
        for parent in parents_by_child.get(publishable_id_to_v1.get(son["id"], ""), [])
        if parent in {"leah", "rachel", "bilhah", "zilpah"}
    }
    if expected_mother not in current_mothers:
        static_mother_absent.append({"son": son["id"], "staticMother": expected_mother, "currentMothers": sorted(current_mothers)})
require(len(static_mother_absent) == 4, f"static/current mother boundary drift: {static_mother_absent}")
require({row["son"] for row in static_mother_absent} == {
    "dan--gen-30-6", "naphtali--gen-30-8", "gad--gen-30-11", "asher--gen-30-13"
}, "unexpected static/current mother boundary fixture")

family_unit_assertion = {
    "status": "PASS",
    "publishableParentBearingChildren": len(parents_by_child),
    "publishableFamilyUnits": len(family_rows),
    "publishableTwoParentUnits": sum(1 for row in family_rows if len(row["parentIds"]) == 2),
    "jacobFixture": expected_jacob_rows,
    "staticTribesMotherLabelsAbsentFromCurrentAdmittedRelations": static_mother_absent,
    "interpretation": "routing-only family units; no biological/legal relation inferred beyond publishable edges",
}

output = {
    "status": "PASS",
    "project": "gb-is-my-strength",
    "productAnchor": ANCHOR,
    "blobChecks": blob_checks,
    "authority": {
        "staticBuildInput": "raw TIPNR/v1 merged outPersons",
        "staticBuildStatus": raw_meta["status"],
        "runtimeInput": "data/genealogy/v2/publishable/{persons,relations,textual-assertions}.json",
        "runtimeRenderer": "GenealogyTree.tsx -> @xyflow/react",
        "runtimeLayout": "layout.ts -> @dagrejs/dagre",
        "staticArtifactsMountedByCurrentRoute": False,
        "runtimeFamilyUnitNodes": False,
    },
    "l0": {
        "status": l0["_status"],
        "nodes": len(l0["nodes"]),
        "nodeKinds": dict(l0_kinds),
        "edges": len(l0["edges"]),
        "edgeKinds": dict(l0_edge_kinds),
        "eraBands": len(l0["eraBands"]),
        "bbox": l0["bbox"],
    },
    "l1": {
        "tribes12": {
            "status": l1_tribes["_status"],
            "centerKey": l1_tribes["center"]["key"],
            "sons": len(l1_tribes["sons"]),
            "motherGroups": dict(tribe_mothers),
            "messianicHighlights": sum(1 for son in l1_tribes["sons"] if son["messianic"]),
            "priestlyHighlights": sum(1 for son in l1_tribes["sons"] if son["priestly"]),
            "sourceNature": "hard-coded canonical order and mother labels over build-time persons",
        },
        "matthewLuke": {
            "status": l1_lineages["_status"],
            "nodes": len(l1_lineages["nodes"]),
            "notes": len(l1_lineages["notes"]),
            "duplicateOccurrenceNames": {name: count for name, count in lineage_names.items() if count > 1},
            "sourceNature": "curated representative text rows; not automatic parent-graph harmonization",
        },
        "nations": {
            "branches": [column["branch"] for column in l1_nations["columns"]],
            "rows": sum(len(column["rows"]) for column in l1_nations["columns"]),
            "properNations": l1_nations["meta"]["counts"]["nationsProper"],
            "sourceNature": "table-of-nations data-driven branch tree",
        },
    },
    "familyUnitRouting": family_unit_assertion,
    "sourceAssertions": source_assertions,
    "boundary": {
        "sourceBuildAuthority": "verified",
        "familyUnitLoweringFixture": "verified as routing-only evidence",
        "staticL0L1RuntimeMount": "absent at exact anchor",
        "browserWitness": "not-run",
        "runtimeStaticParity": "unproven",
        "ownerAcceptance": "unproven",
        "masterAdmission": "not-requested",
    },
}

json.dump(output, sys.stdout, ensure_ascii=False, indent=2)
sys.stdout.write("\n")
