#!/usr/bin/env python3
"""Run-telescoping decomposition of the full publishable genealogy graph.

Independent reproduction of AuditRepo #736's run rule ("paternal single-child
chains of length >= 3") over Product's curated publishable projection, used as
a read-only peer verification plus the data source for the lab's full-graph
column (H7). No Product mutation: the script only READS the publishable JSONs.

Usage:
  python3 run-telescope-full.py --data-dir <publishable-dir> --out <receipt.json>

where <publishable-dir> is Product's `data/genealogy/v2/publishable/`
(containing persons.json + relations.json). The receipt pins input sha256.

Rule (verbatim from #736's artifacts/candidate-runs.mjs):
  - drawable spine = relations kind='parent' EXCEPT authority='curated-v1-children-index'
    (those are maternal edges, a secondary link layer);
  - isMid(v) = exactly one paternal child AND at most one paternal parent;
  - a run is a maximal chain of isMid nodes; runs of length >= 3 telescope into
    one glyph, shorter chains stay as ordinary nodes/edges.
"""
import argparse, collections, hashlib, json, sys


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(65536), b''):
            h.update(chunk)
    return h.hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--data-dir', required=True)
    ap.add_argument('--out', required=True)
    args = ap.parse_args()
    P = json.load(open(args.data_dir + '/persons.json'))
    R = json.load(open(args.data_dir + '/relations.json'))
    name = {p['id']: p['names']['ru'] for p in P}
    ref = {p['id']: p.get('ref', '') for p in P}
    pat = [r for r in R if r['kind'] == 'parent'
           and r.get('authority') != 'curated-v1-children-index']
    mat = [r for r in R if r['kind'] == 'parent'
           and r.get('authority') == 'curated-v1-children-index']
    kids = collections.defaultdict(list)
    pars = collections.defaultdict(list)
    for r in pat:
        kids[r['from']].append(r['to'])
        pars[r['to']].append(r['from'])
    cc = lambda p: len(kids[p])
    pc = lambda p: len(pars[p])
    isMid = lambda p: cc(p) == 1 and pc(p) <= 1

    runs, seen = [], set()
    for p in name:
        if p in seen or not isMid(p):
            continue
        head, guard = p, set()
        while isMid(head) and pc(head) == 1 and head not in guard:
            guard.add(head)
            parent = pars[head][0]
            if not isMid(parent) or parent in seen:
                break
            head = parent
        if head in seen or not isMid(head):
            continue
        run, cur = [head], head
        seen.add(head)
        while True:
            if cc(cur) != 1:
                break
            ch = kids[cur][0]
            if not isMid(ch) or ch in seen:
                break
            run.append(ch)
            seen.add(ch)
            cur = ch
        if len(run) >= 3:
            runs.append(run)
        else:
            for m in run:
                seen.discard(m)

    run_of = {}
    for i, run in enumerate(runs):
        for m in run:
            run_of[m] = i
    units = set(run_of.get(p, p) for p in name)
    unit_edges = set()
    for r in pat:
        a, b = run_of.get(r['from'], r['from']), run_of.get(r['to'], r['to'])
        if a != b:
            unit_edges.add((a, b))

    receipt = {
        'rule': 'paternal single-child chains, isMid = 1 child & <=1 parent, runs>=3 telescoped (#736 rule)',
        'inputs': {
            'persons.json': sha256(args.data_dir + '/persons.json'),
            'relations.json': sha256(args.data_dir + '/relations.json'),
        },
        'counts': {
            'persons': len(P),
            'parentEdgesAll': len(pat) + len(mat),
            'paternalEdges': len(pat),
            'maternalEdges': len(mat),
            'branchPoints': sum(1 for p in name if cc(p) >= 2),
            'leaves': sum(1 for p in name if cc(p) == 0),
            'runsTelescoped': len(runs),
            'personsInRuns': len(run_of),
            'units': len(units),
            'unitEdges': len(unit_edges),
        },
        'runs': [{
            'from': {'id': r[0], 'name': name[r[0]]},
            'to': {'id': r[-1], 'name': name[r[-1]]},
            'count': len(r),
            'members': [{'id': m, 'name': name[m], 'ref': ref[m]} for m in r],
        } for r in sorted(runs, key=len, reverse=True)],
    }
    json.dump(receipt, open(args.out, 'w'), ensure_ascii=False, indent=1)
    c = receipt['counts']
    print(f"persons={c['persons']} paternalEdges={c['paternalEdges']} "
          f"runs={c['runsTelescoped']} inRuns={c['personsInRuns']} "
          f"units={c['units']} unitEdges={c['unitEdges']}")
    for r in receipt['runs']:
        print(f"  x{r['count']:<3} {r['from']['name']} -> {r['to']['name']}")


if __name__ == '__main__':
    sys.exit(main())
