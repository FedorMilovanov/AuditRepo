"""python shvatim-geometry.py GB_BEFORE GB_AFTER
Requires svgpathtools. Measures intersections in drawing units only.
"""
import json
import re
import sys
import hashlib
from pathlib import Path
from itertools import combinations
from svgpathtools import parse_path

WATER = {
    'Mediterranean': '-400,254', 'Dead Sea': '647,794', 'Kinneret': '657,664',
    'Lower Jordan': '654,692', 'Middle Jordan': '655,646', 'Upper Jordan': '668,620',
    'Arnon': '702,842',
}


def edges(ps):
    return zip(ps, ps[1:] + ps[:1])


def cross(a, b, p):
    return (b.real-a.real)*(p.imag-a.imag) - (b.imag-a.imag)*(p.real-a.real)


def inside(poly, q):
    parity = False
    for a, b in edges(poly):
        delta = cross(a, b, q)
        if delta == 0 and (q.real-a.real)*(q.real-b.real) <= 0 and (q.imag-a.imag)*(q.imag-b.imag) <= 0:
            return False
        if (a.imag > q.imag) != (b.imag > q.imag) and (delta > 0) == (b.imag > a.imag):
            parity = not parity
    return parity


def proper_crossings(a, b):
    return sum(cross(m, n, p)*cross(m, n, q) < 0 and cross(p, q, m)*cross(p, q, n) < 0
               for m, n in edges(a) for p, q in edges(b))


def scan(root):
    route = (Path(root)/'karty/shvatim/route.json').read_bytes()
    base = (Path(root)/'karty/_engine/base-geo.svg').read_bytes()
    data = json.loads(route)
    paths = {r['id']: parse_path(r['d']) for r in data['regions']}
    assert all(p.isclosed() and all(type(s).__name__ == 'Line' for s in p) for p in paths.values())
    polys = {k: [seg.start for seg in v] for k, v in paths.items()}
    coasts = {}
    for name, prefix in WATER.items():
        water = parse_path(re.search(r'd="(M'+prefix+r'[^"]+)"', base.decode())[1])
        coasts[name] = [k for k, p in paths.items() if p.intersect(water)]
    overlaps = []
    for a, b in combinations(polys, 2):
        va, vb = polys[a], polys[b]
        crossings = proper_crossings(va, vb)
        ca, cb = sum(inside(vb,p) for p in va), sum(inside(va,p) for p in vb)
        if crossings or ca or cb:
            overlaps.append(dict(pair=[a,b], crossings=crossings, verticesInsideOther=[ca,cb]))
    pins = {p['id']: complex(p['x'], p['y']) for p in data['places'] if p.get('asRegion')}
    # Pin aliases here are solely for comparison with the pre-link baseline.
    def key(r):
        return r.get('dossierId') or ('manasseh_n' if r['id']=='manasseh_w' else r['id'])
    return dict(
        routeSHA256=hashlib.sha256(route).hexdigest(),
        baseSHA256=hashlib.sha256(base).hexdigest(),
        shapes=len(paths), waterEdges=coasts, crossingOrInteriorVertex=overlaps,
        selfCrossing=[k for k, v in polys.items() if proper_crossings(v, v)],
        legacyXYOutside=[r['id'] for r in data['regions'] if not inside(polys[r['id']],pins[key(r)])],
        labelOutside=[r['id'] for r in data['regions'] if not inside(polys[r['id']],complex(*r['labelPos']))],
        pointInDrawnAreas={p['id']:[k for k,v in polys.items() if inside(v,complex(p['x'],p['y']))]
                           for p in data['places'] if not p.get('asRegion')}
    )


if __name__ == '__main__':
    before, after = map(scan, sys.argv[1:])
    print(json.dumps(dict(before=before, after=after), indent=2))
    assert before['baseSHA256'] == after['baseSHA256']
    assert after['shapes'] == 13 and not after['labelOutside'] and not after['selfCrossing']
    assert not any(after['waterEdges'].values())
    assert [o['pair'] for o in after['crossingOrInteriorVertex']] == [['judah','simeon']]
    assert not after['crossingOrInteriorVertex'][0]['crossings']
