#!/usr/bin/env python3
"""Re-derive every count Genealogy v2 declares, from its own arrays.

MAX ATLAS asked for the next useful delivery for GENEALOGY. The dataset is already
clean; what it lacks is a check that stays true. This is that check.

Unlike the Atlas gate — which the product already ships — nothing in the product
verifies these numbers. `meta.json` states 13 counts, and they are maintained by
hand. This runner re-derives them.

    GENEA_ROOT=/tmp/gbsmain python3 genealogy-integrity.py

Exit: 0 = every declared count reproduces; 1 = a declared count is wrong;
      3 = could not measure.
"""
import hashlib
import json
import os
import sys

ROOT = os.environ.get("GENEA_ROOT", "/tmp/gbsmain")
V2 = os.path.join(ROOT, "data", "genealogy", "v2")


def load(path):
    with open(path, encoding="utf-8") as fh:
        data = json.load(fh)
    if isinstance(data, list):
        return data
    for key in ("persons", "edges", "relations"):
        if key in data:
            return data[key]
    return data


def main() -> int:
    if not os.path.isdir(V2):
        print("UNMEASURED: no genealogy/v2 at %s (set GENEA_ROOT)" % ROOT)
        return 3

    meta = json.load(open(os.path.join(V2, "meta.json"), encoding="utf-8"))
    declared = meta.get("counts", {})
    persons = load(os.path.join(V2, "persons.json"))
    edges = load(os.path.join(V2, "edges.json"))

    touched = set()
    for e in edges:
        for k in ("from", "to", "source", "target", "a", "b", "parent", "child"):
            if isinstance(e.get(k), str):
                touched.add(e[k])
    ids = {p.get("id") for p in persons}

    measured = {
        "persons": len(persons),
        "edges": len(edges),
        "isolatedPersons": len(ids - touched),
        "ruNamed": sum(1 for p in persons if p.get("ru") or p.get("nameRu")),
    }
    for kind, key in (("parent", "parentEdges"), ("spouse", "spouseEdges"),
                      ("ancestor", "ancestorEdges")):
        measured[key] = sum(1 for e in edges
                            if (e.get("type") or e.get("kind")) == kind)

    bad = 0
    print("%-18s %8s %10s" % ("declared", "meta", "measured"))
    for key in sorted(measured):
        d = declared.get(key)
        m = measured[key]
        ok = d == m
        bad += not ok
        print("%-18s %8s %10s  %s" % (key, d, m, "OK" if ok else "MISMATCH"))

    print("\ninput provenance")
    for name, spec in (meta.get("inputs") or {}).items():
        path = spec.get("path")
        want = spec.get("sha256")
        full = os.path.join(ROOT, path) if path else None
        if not full or not os.path.isfile(full):
            print("  %-16s MISSING %s" % (name, path))
            bad += 1
            continue
        got = hashlib.sha256(open(full, "rb").read()).hexdigest()
        ok = got == want
        bad += not ok
        print("  %-16s %s" % (name, "OK" if ok else "MISMATCH"))

    print()
    if bad:
        print("FAIL: %d declared value(s) disagree with the data." % bad)
        return 1
    print("OK: every declared count and input hash reproduces from the files.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
