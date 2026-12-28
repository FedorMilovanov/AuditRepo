#!/usr/bin/env python3
"""Independent recompute of G09 coordinator claims + spine folded/direct audit.

Run:  python3 evidence/recompute_claims.py            (network: gh api, Product main)
No Product writes. Output is deterministic given Product main content.

Claims checked (from PR #734 / incoming/g09-coordinator/2026-12-10):
  C1  admitted cluster memberships = 355
  C2  distinct admitted persons in clusters = 143; 11 outside all clusters
  C3  clusters with >=1 admitted member = 10 of 14
  C4  nations admitted to publishable = 0 of 76
  C5  spine: 9 connections = 5 direct + 4 folded; exactly one folded path
      (Solomon->Jesus) contains the single legal-parent edge
  C6  layout-l0: 10 spine + 14 mega nodes; 9 golden + 14 cluster-link edges
  C7  Jacob family: 12 children, mothers recorded for 8, none for 4
"""
import json
import subprocess
import sys
from collections import Counter, defaultdict, deque

RAW = "https://raw.githubusercontent.com/FedorMilovanov/gb-is-my-strength/main/"


def fetch(path: str) -> bytes:
    out = subprocess.run(
        ["gh", "api", f"repos/FedorMilovanov/gb-is-my-strength/contents/{path}?ref=main",
         "-H", "Accept: application/vnd.github.raw"],
        capture_output=True, check=True)
    return out.stdout


def load(path):
    return json.loads(fetch(path))


def main() -> int:
    groups = load("data/genealogy/v2/groups.json")
    persons = load("data/genealogy/v2/publishable/persons.json")
    relations = load("data/genealogy/v2/publishable/relations.json")
    layout = load("data/genealogy/v2/build/layout-l0.json")
    pub = {p["id"] for p in persons}
    pub_by_id = {p["id"]: p for p in persons}

    def ru(pid):
        return pub_by_id.get(pid, {}).get("names", {}).get("ru", pid)

    ok = True

    # C1-C4 ---------------------------------------------------------------
    clusters = groups["clusters"]
    nations = groups["nations"]
    memberships = [(c["id"], m) for c in clusters for m in c["members"]]
    adm_mem = [(c, m) for c, m in memberships if m in pub]
    distinct_adm = {m for _, m in adm_mem}
    outside = pub - distinct_adm
    nonempty = [c["id"] for c in clusters if any(m in pub for m in c["members"])]
    nat_adm = [n for n in nations if n.get("id") in pub]

    checks = {
        "C1 admitted memberships": (len(adm_mem), 355),
        "C2 distinct admitted in clusters": (len(distinct_adm), 143),
        "C2 persons outside all clusters": (len(outside), 11),
        "C3 clusters with admitted member": (len(nonempty), 10),
        "C3 total clusters": (len(clusters), 14),
        "C4 nations admitted": (len(nat_adm), 0),
    }

    # C5 spine BFS ---------------------------------------------------------
    parent_edges = [(r["from"], r["to"]) for r in relations
                    if r["kind"] in ("parent", "legal-parent")]
    legal = [(f, t) for r in relations if r["kind"] == "legal-parent"
             for f, t in [(r["from"], r["to"])]]
    succ = defaultdict(list)
    for f, t in parent_edges:
        succ[f].append(t)

    def path(s, g):
        q, seen = deque([(s, [s])]), {s}
        while q:
            n, p = q.popleft()
            if n == g:
                return p
            for m in succ.get(n, ()):  # deterministic: relations.json order
                if m not in seen:
                    seen.add(m)
                    q.append((m, p + [m]))
        return None

    spine = ["adam--gen-2-19", "noah--gen-5-29", "shem--gen-5-32",
             "abraham--gen-11-26", "isaac--gen-17-19", "israel--gen-25-26",
             "judah--gen-29-35", "david--rut-4-17", "solomon--2sa-5-14",
             "jesus--isa-7-14"]
    direct_set = set(parent_edges)
    direct = [(a, b) for a, b in zip(spine, spine[1:]) if (a, b) in direct_set]
    folded = [(a, b) for a, b in zip(spine, spine[1:]) if (a, b) not in direct_set]
    folded_with_legal = []
    for a, b in folded:
        p = path(a, b)
        if p and any((x, y) in legal for x, y in zip(p, p[1:])):
            folded_with_legal.append((a, b))
        assert p, f"no folded path {a}->{b}"

    checks["C5 spine direct"] = (len(direct), 5)
    checks["C5 spine folded"] = (len(folded), 4)
    checks["C5 folded containing legal-parent"] = (len(folded_with_legal), 1)

    # C6 layout-l0 ---------------------------------------------------------
    kinds_n = Counter(n["kind"] for n in layout["nodes"])
    kinds_e = Counter(e["kind"] for e in layout["edges"])
    checks["C6 spine nodes"] = (kinds_n["spine"], 10)
    checks["C6 mega nodes"] = (kinds_n["mega"], 14)
    checks["C6 golden edges"] = (kinds_e["golden"], 9)
    checks["C6 cluster-link edges"] = (kinds_e["cluster-link"], 14)

    # C7 Jacob family ------------------------------------------------------
    jk = "israel--gen-25-26"
    parents_of = defaultdict(list)
    for f, t in parent_edges:
        parents_of[t].append(f)
    jk_children = [t for f, t in parent_edges if f == jk]
    moms = {}
    for c in jk_children:
        m = [p for p in parents_of[c] if p != jk]
        moms[ru(c)] = [ru(x) for x in m]
    with_mom = sum(1 for v in moms.values() if v)
    checks["C7 children of Jacob"] = (len(set(jk_children)), 12)
    checks["C7 children with recorded mother"] = (with_mom, 8)
    two_parent = sum(1 for c, ps in parents_of.items() if len(set(ps)) >= 2)

    print(f"{'check':44} {'got':>6} {'want':>6}  verdict")
    for k, (got, want) in checks.items():
        verdict = "MATCH" if got == want else "MISMATCH"
        ok &= got == want
        print(f"{k:44} {got:>6} {want:>6}  {verdict}")

    print("\nextra (context, no fixed want):")
    print(f"  children with exactly 2 recorded parents (whole corpus): {two_parent}")
    print(f"  Jacob mothers: {json.dumps(moms, ensure_ascii=False)}")
    print(f"  legal-parent edges: {[(ru(a), ru(b)) for a, b in legal]}")
    p = path(spine[8], spine[9])
    print(f"  folded Solomon->Jesus path ({len(p)} nodes): "
          + " -> ".join(ru(x) for x in p))

    print("\nRESULT:", "ALL CLAIMS MATCH" if ok else "MISMATCH FOUND")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
