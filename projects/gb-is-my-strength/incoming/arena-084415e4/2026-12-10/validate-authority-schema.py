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

REQUIRED_GENEALOGY = ["schemaVersion", "authorityId", "researchAuthorityId",
                      "researchSnapshot", "researchRegistrySnapshot", "productAnchor",
                      "subject", "status", "certificationStatus",
                      "renderAsCertifiedGraphEdge", "readerLabel", "tiers",
                      "sourceContract", "rightsContract",
                      "forbiddenRuntimeClaims", "counts"]

PLACEHOLDER_MARKS = ["UNVERIFIED_PLACEHOLDER", "DRAFT-PLACEHOLDER", "UNASSIGNED_AUTHOR_GEOMETRY_REQUIRED"]

STATUS_OK = {"PUBLIC_UNCERTAINTY_CORRIDORS_NO_AUTHORITATIVE_POINT",
             "PUBLIC_UNCERTAINTY_CANDIDATES_NO_AUTHORITATIVE_POINT"}
GENEALOGY_STATUS_OK = {"PUBLIC_UNCERTAINTY_TEXT_QUALIFIED_LINK_NOT_CERTIFIED"}
GENEALOGY_CERT_OK = {"PUBLISHABLE_LINK_ABSENT_TEXT_EXPLICIT"}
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
    genealogy = d.get("domain") == "genealogy" or "tiers" in d

    for k in (REQUIRED_GENEALOGY if genealogy else REQUIRED):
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

    if d.get("status") not in STATUS_OK | GENEALOGY_STATUS_OK:
        errors.append(f"status not in allowed enum: {d.get('status')}")
    if genealogy:
        if d.get("renderAsCertifiedGraphEdge") is not False:
            errors.append("renderAsCertifiedGraphEdge must be false (uncertainty contract)")
        if d.get("certificationStatus") not in GENEALOGY_CERT_OK:
            errors.append(f"certificationStatus not allowed: {d.get('certificationStatus')}")
        tiers = d.get("tiers", {})
        for t in ("text", "researchGraph", "publishable"):
            if t not in tiers:
                errors.append(f"tiers missing: {t}")
    else:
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
    if genealogy:
        if c.get("candidates") != d.get("subject", {}).get("candidates", 2) and c.get("candidates") != 2:
            errors.append("counts.candidates inconsistent")
    else:
        corridors = d.get("corridors", [])
        if c.get("corridors") != len(corridors):
            errors.append(f"counts.corridors {c.get('corridors')} != len(corridors) {len(corridors)}")
    if c.get("authoritativePoints", 0) != 0:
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
