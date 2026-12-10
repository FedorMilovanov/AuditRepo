#!/usr/bin/env python3
"""Check the exact Product genealogy runtime/build authority boundary.

The Product checkout is intentionally external to AuditRepo. Set PRODUCT_ROOT to
an exact Product snapshot (default: /tmp/gb-product-current). The checker uses
only the standard library and emits one JSON result on stdout.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import sys
from pathlib import Path
from typing import Any

ANCHOR = "850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5"
PRODUCT_ROOT = Path(os.environ.get("PRODUCT_ROOT", "/tmp/gb-product-current"))

EXPECTED_BLOBS = {
    "src/pages/rodosloviye/index.astro": "f62a2af15cab271be514b715fd557596b6414a4b",
    "src/components/genealogy/GenealogyTree.tsx": "11917bcdc4ef62d1ef6cef5e95f163a84b1ce84f",
    "src/components/genealogy/layout.ts": "0e268f6b7475adb5fa0863dfdb8e00295b035052",
    "src/components/genealogy/semanticGraph.ts": "e43ef415ea536c95a667e6d34710e37ca056b1cd",
    "src/components/genealogy/publishableAdapter.mjs": "8c526e86892d7b946b3480aecca01f2d4b75ca9c",
    "scripts/genealogy-build/build.mjs": "2351a2e73d320d9c60d78304cc9814b21c4f73f4",
    "scripts/genealogy-build/lib/layout-l0.mjs": "ad05c212f3c4c53bb7246182c080e23016f9cd7a",
    "data/genealogy/v2/meta.json": "cde4e0ca3b5fef70db11e5eb14d4c5d1358035ca",
    "data/genealogy/v2/publishable/meta.json": "21e354f8a7d34254640f543a665c706edd1f285e",
    "data/genealogy/v2/publishable/persons.json": "18a746e0cec96f8f0d0f5468fc6fd23532900a65",
    "data/genealogy/v2/publishable/relations.json": "a7a9ba0b9790b679508275c541bc1c95c7fb0fb9",
    "data/genealogy/v2/build/layout-l0.json": "ab042205784cc9f732c243e65fc50501e948798e",
    "data/genealogy/v2/build/genealogy-l0-preview.svg": "3e7e5676e4385d459294d50b5b418249aa232b9c",
}


def read_text(relative: str) -> str:
    path = PRODUCT_ROOT / relative
    if not path.is_file():
        raise AssertionError(f"missing Product file: {relative}")
    return path.read_text(encoding="utf-8")


def read_json(relative: str) -> Any:
    return json.loads(read_text(relative))


def git_blob_sha(relative: str) -> str:
    data = (PRODUCT_ROOT / relative).read_bytes()
    header = f"blob {len(data)}\0".encode("ascii")
    return hashlib.sha1(header + data).hexdigest()


def line_number(text: str, needle: str) -> int:
    for number, line in enumerate(text.splitlines(), start=1):
        if needle in line:
            return number
    raise AssertionError(f"pattern not found: {needle}")


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def main() -> int:
    blob_results = {}
    for relative, expected in EXPECTED_BLOBS.items():
        actual = git_blob_sha(relative)
        require(actual == expected, f"blob mismatch for {relative}: {actual} != {expected}")
        blob_results[relative] = {"expected": expected, "actual": actual, "status": "PASS"}

    route = read_text("src/pages/rodosloviye/index.astro")
    tree = read_text("src/components/genealogy/GenealogyTree.tsx")
    layout = read_text("src/components/genealogy/layout.ts")
    semantic = read_text("src/components/genealogy/semanticGraph.ts")
    adapter = read_text("src/components/genealogy/publishableAdapter.mjs")
    build = read_text("scripts/genealogy-build/build.mjs")
    build_l0 = read_text("scripts/genealogy-build/lib/layout-l0.mjs")

    runtime_scope = [
        "src/pages/rodosloviye/index.astro",
        "src/components/rodosloviye/RodosloviyeBody.astro",
        "src/components/rodosloviye/RodosloviyePageHead.astro",
        "src/components/rodosloviye/RodosloviyeStyles.astro",
        *[str(p.relative_to(PRODUCT_ROOT)) for p in sorted((PRODUCT_ROOT / "src/components/genealogy").glob("*")) if p.is_file()],
    ]
    static_runtime_refs = []
    for relative in runtime_scope:
        content = read_text(relative)
        if any(marker in content for marker in ("data/genealogy/v2/build", "genealogy-l0-preview.svg", "layout-l0.json")):
            static_runtime_refs.append(relative)
    require(not static_runtime_refs, f"static artifact reference found in runtime scope: {static_runtime_refs}")

    raw_meta = read_json("data/genealogy/v2/meta.json")
    publishable_meta = read_json("data/genealogy/v2/publishable/meta.json")
    publishable_persons = read_json("data/genealogy/v2/publishable/persons.json")
    publishable_relations = read_json("data/genealogy/v2/publishable/relations.json")
    layout_l0 = read_json("data/genealogy/v2/build/layout-l0.json")

    raw_counts = raw_meta["counts"]
    publishable_counts = publishable_meta["counts"]
    require(raw_counts["persons"] == 3056, "unexpected raw person count")
    require(raw_counts["edges"] == 2053, "unexpected raw edge count")
    require(raw_counts["skeletonMerged"] == 154, "unexpected raw skeleton merge count")
    require(raw_meta["status"].startswith("phase1-draft"), "raw corpus is not marked phase1-draft")
    require(raw_meta["publicationEvidence"]["ruReviewQueue"] == 2814, "unexpected raw RU review queue")
    require(publishable_counts["persons"] == 154, "unexpected publishable person count")
    require(publishable_counts["relations"] == 181, "unexpected publishable relation count")
    require(publishable_counts["parentRelations"] == 170, "unexpected publishable parent count")
    require(publishable_counts["spouseRelations"] == 10, "unexpected publishable spouse count")
    require(publishable_counts["legalParentRelations"] == 1, "unexpected publishable legal-parent count")
    require(len(publishable_persons) == 154, "publishable persons JSON length mismatch")
    require(len(publishable_relations) == 181, "publishable relations JSON length mismatch")

    node_kinds = {}
    for node in layout_l0["nodes"]:
        node_kinds[node["kind"]] = node_kinds.get(node["kind"], 0) + 1
    require(len(layout_l0["nodes"]) == 24, "unexpected static L0 node count")
    require(len(layout_l0["edges"]) == 23, "unexpected static L0 edge count")
    require(node_kinds == {"spine": 10, "mega": 14}, f"unexpected static node kinds: {node_kinds}")
    require(len(layout_l0["eraBands"]) == 6, "unexpected static era-band count")
    require(layout_l0["bbox"] == {"x": -550, "y": -40, "w": 1360, "h": 1388}, "unexpected static L0 bbox")

    assertions = [
        {
            "id": "route-uses-publishable-reactflow",
            "status": "PASS",
            "lines": [
                line_number(route, "import GenealogyTree"),
                line_number(route, "import publishablePersons"),
                line_number(route, '<GenealogyTree client:only="react"'),
            ],
            "evidence": "The /rodosloviye/ page passes adapted publishable persons/relations into the React island.",
        },
        {
            "id": "runtime-layout-is-dagre",
            "status": "PASS",
            "lines": [
                line_number(tree, "import { buildLayout, computeFocusLineage }"),
                line_number(tree, "() => buildLayout(persons"),
                line_number(tree, "<ReactFlow"),
                line_number(layout, "import dagre from '@dagrejs/dagre'"),
                line_number(layout, "dagre.layout(g)"),
            ],
            "evidence": "The live source computes the person-centric Dagre layout inside the React runtime path.",
        },
        {
            "id": "static-build-is-separate",
            "status": "PASS",
            "lines": [
                line_number(build, "const layoutL0 = buildLayoutL0(outPersons, clusters, erasV1)"),
                line_number(build, "writeFile(path.join(PATHS.outDir, 'build', 'layout-l0.json')"),
                line_number(build_l0, "buildLayoutL0(persons, clusters, eras)"),
            ],
            "evidence": "The build pipeline emits a compact L0 layout from outPersons/raw build data; runtime sources do not mount that artifact.",
        },
        {
            "id": "raw-and-publishable-sets-differ",
            "status": "PASS",
            "evidence": "Raw v2 is 3056 persons/2053 edges and phase1-draft; runtime publishable input is 154 persons/181 relations.",
        },
    ]

    output = {
        "status": "PASS",
        "project": "gb-is-my-strength",
        "productAnchor": ANCHOR,
        "blobChecks": blob_results,
        "runtimeAuthority": {
            "route": "src/pages/rodosloviye/index.astro",
            "data": "data/genealogy/v2/publishable/{persons,relations,textual-assertions}.json",
            "renderer": "src/components/genealogy/GenealogyTree.tsx via @xyflow/react",
            "layout": "src/components/genealogy/layout.ts via @dagrejs/dagre",
            "staticBuild": "scripts/genealogy-build/build.mjs -> data/genealogy/v2/build/*",
            "staticArtifactMountedByCurrentRoute": False,
        },
        "counts": {
            "raw": raw_counts,
            "rawRuReviewQueue": raw_meta["publicationEvidence"]["ruReviewQueue"],
            "publishable": publishable_counts,
            "staticL0": {
                "nodes": len(layout_l0["nodes"]),
                "edges": len(layout_l0["edges"]),
                "nodeKinds": node_kinds,
                "eraBands": len(layout_l0["eraBands"]),
                "bbox": layout_l0["bbox"],
            },
        },
        "runtimeScopeStaticArtifactReferences": static_runtime_refs,
        "assertions": assertions,
        "boundary": {
            "sourceAuthoritySplit": "verified",
            "runtimeStaticParity": "unproven",
            "browserWitness": "not-run",
            "ownerAcceptance": "unproven",
            "masterAdmission": "not-requested",
        },
    }
    json.dump(output, sys.stdout, ensure_ascii=False, indent=2)
    sys.stdout.write("\n")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (AssertionError, OSError, KeyError, json.JSONDecodeError) as error:
        print(f"FAIL: {error}", file=sys.stderr)
        raise SystemExit(1)
