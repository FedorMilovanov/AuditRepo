#!/usr/bin/env python3
"""Replay the January branch inventory in a full-history AuditRepo clone.

Read-only. Uses the recorded commits even if branch names have since moved.
Path presence and blob identity are distinct from ancestry or merge safety.
"""
from collections import Counter
import json
import subprocess
import sys


MAIN = "b28e0caf81e61cc2c0960381e13048a8996cc094"
HEADS = {
    "arena/bd092453-auditrepo": "224d1dd3a644ff365d612d73d8d520e1ecb03f54",
    "arena/cd4ed862-auditrepo": "ef13b70f4a1b9c2f80cd49208414305118d9d016",
    "arena/d9fe9784-auditrepo": "ddae01e02e918d548263e4e4f08656c98fb3882a",
    "arena/e550618b-auditrepo": "d03a43b08bdf7cecbbf2daa5cff597bbcf67f695",
    "arena/0d90a7bb-auditrepo": "7be56fca29469504c32832128a1a719a4949d95d",
    "arena/0f6c1b22-auditrepo": "e1c0ade795c808a15f40cb23074e4f9b2d70adcb",
    "arena/01fd2e2e-auditrepo": "e913fa27989ca7a8406fff66d48aa09829cbf2f4",
    "arena/413ae3d9-auditrepo": "75639026c229313037298715c0fc339c3c2ac984",
    "arena/886b14a1-auditrepo": "b6dee47ae598a09a4b1ec74d91372c2cd7fb3d5b",
    "arena/8494d681-auditrepo": "a029f09c0996cf0235acb7e5ea82aa717955b385",
    "arena/63143ce1-auditrepo": "7b6e70729483ea5efff8fba598f96b5beeeb832f",
    "audit/max-atlas-g09-w452-w459-2026-12-12": "56c950c9feac6550eb6986d4c22cbd943d750c88",
    "audit/system-ci-w101-20261210": "9e7ba3f6d4cfc849f8d97654d59cc0ba7e2b1256",
    "docs/gb-archaeology-w450-publication-contract-20261212": "dc496f472b6abaa078c5e81f746da8b65f01e35d",
    "global-seo/w03-register": "19a8d2ea5bacd0c3bc87e290ef6c95ed9ba5549d",
}


def git(*args):
    return subprocess.check_output(["git", *args])


def tree(ref):
    records = git("ls-tree", "-r", "-z", ref).split(b"\0")
    result = {}
    for record in filter(None, records):
        meta, name = record.split(b"\t", 1)
        mode, _, oid = meta.split()
        result[name] = (mode, oid)
    return result


def inventory(base, heads):
    if git("rev-parse", "--is-shallow-repository").strip() != b"false":
        raise ValueError("the inventory requires complete commit history")
    main = tree(base)
    objects = {oid for mode, oid in main.values()}
    missing = set()
    totals = Counter()
    rows = {}
    for name, head in heads.items():
        bases = git("merge-base", "--all", base, head).decode("ascii").splitlines()
        if len(bases) != 1:
            raise ValueError(f"{name} requires one unambiguous merge base")
        fork = bases[0]
        if head == fork:
            rows[name] = {"ancestor": True}
            continue

        counts = Counter()
        changes = git("diff", "--no-ext-diff", "--no-renames", "--name-only", "-z",
                      fork, head, "--").split(b"\0")
        donor = tree(head)
        for path in filter(None, changes):
            if path not in donor:
                counts["deleted"] += 1
                continue
            entry = donor[path]
            oid = entry[1]
            if main.get(path) == entry:
                counts["identical"] += 1
            elif path in main and main[path][1] == oid:
                counts["modeOnly"] += 1
            elif oid in objects:
                counts["elsewhere"] += 1
            elif path in main:
                counts["different"] += 1
            else:
                counts["missing"] += 1
                missing.add(oid)
        totals.update(counts)
        rows[name] = {"ancestor": False, "changes": dict(counts)}
    return {"main": base, "branches": rows, "totals": dict(totals),
            "distinctMissingObjects": len(missing)}


if __name__ == "__main__":
    try:
        print(json.dumps(inventory(MAIN, HEADS), indent=2))
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        sys.exit(f"Inventory incomplete — {error}")
