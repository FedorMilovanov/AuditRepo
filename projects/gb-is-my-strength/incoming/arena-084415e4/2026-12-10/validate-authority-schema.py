#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
validate-authority-schema.py — fail-closed проверка authority-контракта неопределённости
(arena-084415e4, 2026-12-10). Схема эталонная: karty/ishod/pihahiroth-authority.json
(Product anchor 850a1ca486). Проверяет: обязательные ключи, согласованность counts,
отсутствие незаполненных плейсхолдеров (UNVERIFIED_PLACEHOLDER / DRAFT-PLACEHOLDER /
UNASSIGNED_AUTHOR_GEOMETRY_REQUIRED). Без --allow-draft незаполненный плейсхолдер = FAIL.

Usage: python3 validate-authority-schema.py <draft.json> [--allow-draft]
Exit: 0 = PASS, 1 = FAIL (незаполненные поля или нарушения схемы).
"""

import json
import sys

REQUIRED = ["schemaVersion", "authorityId", "researchAuthorityId", "researchSnapshot",
            "researchRegistrySnapshot", "route", "placeId", "status",
            "exactCoordinateStatus", "renderSinglePoint", "readerLabel",
            "corridors", "sourceContract", "rightsContract",
            "forbiddenRuntimeClaims", "counts"]

PLACEHOLDER_MARKS = ["UNVERIFIED_PLACEHOLDER", "DRAFT-PLACEHOLDER", "UNASSIGNED_AUTHOR_GEOMETRY_REQUIRED"]

STATUS_OK = {"PUBLIC_UNCERTAINTY_CORRIDORS_NO_AUTHORITATIVE_POINT",
             "PUBLIC_UNCERTAINTY_CANDIDATES_NO_AUTHORITATIVE_POINT"}
COORD_OK = {"UNRESOLVED"}
PUB_OK = {"APPROVED_FOR_SCHEMATIC_UNCERTAINTY_RENDERING", "DRAFT_NOT_APPROVED_FOR_RENDERING"}


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 1
    path = sys.argv[1]
    allow_draft = "--allow-draft" in sys.argv[2:]
    d = json.load(open(path))
    errors, placeholders = [], []

    for k in REQUIRED:
        if k not in d:
            errors.append(f"missing required key: {k}")

    def scan(obj, prefix=""):
        if isinstance(obj, dict):
            for k, v in obj.items():
                scan(v, f"{prefix}.{k}")
        elif isinstance(obj, list):
            for i, v in enumerate(obj):
                scan(v, f"{prefix}[{i}]")
        elif isinstance(obj, str):
            for m in PLACEHOLDER_MARKS:
                if m in obj:
                    placeholders.append(f"{prefix} = {obj[:60]}")
    scan(d)

    if d.get("status") not in STATUS_OK:
        errors.append(f"status not in allowed enum: {d.get('status')}")
    if d.get("exactCoordinateStatus") not in COORD_OK:
        errors.append(f"exactCoordinateStatus not allowed: {d.get('exactCoordinateStatus')}")
    if d.get("renderSinglePoint") is not False:
        errors.append("renderSinglePoint must be false (uncertainty contract)")
    rc = d.get("rightsContract", {})
    if rc.get("publicationState") not in PUB_OK:
        errors.append(f"rightsContract.publicationState not allowed: {rc.get('publicationState')}")
    if rc.get("externalScholarMapReproduced") is not False or rc.get("externalImageRequired") is not False:
        errors.append("rightsContract must not require external maps/images")
    c = d.get("counts", {})
    corridors = d.get("corridors", [])
    if c.get("corridors") != len(corridors):
        errors.append(f"counts.corridors {c.get('corridors')} != len(corridors) {len(corridors)}")
    if c.get("authoritativePoints") != 0:
        errors.append("counts.authoritativePoints must be 0")
    sc = d.get("sourceContract", {})
    if len(sc.get("sourceIds", [])) != len({s for s in sc.get("sourceIds", [])}):
        errors.append("sourceContract.sourceIds has duplicates")

    print(f"schema check: {path}")
    if errors:
        for e in errors:
            print("  ERROR:", e)
    if placeholders:
        label = "PLACEHOLDERS (draft mode)" if allow_draft else "UNFILLED PLACEHOLDERS"
        print(f"  {label}: {len(placeholders)}")
        for p in placeholders:
            print("   -", p)
    if errors or (placeholders and not allow_draft):
        print("RESULT: FAIL (fail-closed — контракт непубликуем, пока поля не заполнены)")
        return 1
    print("RESULT: PASS" + (" (DRAFT MODE — непубликуемо)" if placeholders else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
