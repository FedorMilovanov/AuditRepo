"""Report geometry inputs. No route inference and no write access to GB.
Usage: python3 coverage.py <GB checkout> [<checkout with data/atlas/places>]
"""
from pathlib import Path
import math, json, hashlib, sys, collections
root = Path(sys.argv[1])
places = (Path(sys.argv[2]) if len(sys.argv)>2 else root)/'data/atlas/places'
assets = root/'public/karty/avraam/atlas-w13'
def read(p):
    return json.loads(p.read_bytes())
def valid(g):
    return g and all(isinstance(g.get(v),(int,float)) and math.isfinite(g[v]) for v in ['lat','lng'])
def inside(g,w,n,e,s):
    return w<=g['lng']<=e and s<=g['lat']<=n

def project(g):
    # Reproduced from #759 build.py for comparison only. Never infer lat/lng from old XY.
    return [(g['lng']-27)*1900/23,(41.2-g['lat'])*1900/23/math.cos(math.radians(33))]

registry={f.stem: read(f) for f in places.glob('*.json') if not f.stem.startswith('_')}
ids=set()
digest=hashlib.sha256()
for key,entry in sorted(registry.items()):
    assert key==entry['id']
    digest.update(key.encode()+b'\0'+(places/(key+'.json')).read_bytes())
release={p['id']:p for p in read(assets/'route-befe35f89de6b1ee.json')['places']}
rows=[]
by_map={}
for f in sorted((root/'karty').glob('*/route.json')):
    slug=f.parent.name
    route=read(f)
    counts=collections.Counter()
    for p in route['places']:
        pid=p['placeId']
        ids.add(pid)
        record=registry[pid]
        g=record.get('geo')
        flags=[]
        counts['cards']+=1
        if valid(g):
            counts['geo']+=1
            if inside(g,33.4,34.4,37.4,29.3): coverage='detail'
            elif inside(g,27,41.2,50,26.682171063302636): coverage='overview'
            else: coverage='outside'
        else: coverage='missing'
        counts[coverage]+=1
        if len(record.get('identifications',[]))>1: flags.append('multiple-records')
        if record.get('needsReview') or 'review-hold:' in (record.get('notes') or ''): flags.append('review')
        if p.get('asRegion') or record['type']=='region': flags.append('area')
        if p.get('asRegion') and record['type']!='region': flags.append('role-mismatch')
        if not any(r['slug']==slug and r['localId']==p['id'] for r in record['maps']): flags.append('missing-backlink')
        if slug=='ishod' and p['id']=='pihahiroth': flags.append('authority-no-point')
        for k in flags: counts[k]+=1
        row=dict(map=slug,local=p['id'],placeId=pid,coverage=coverage,registryType=record['type'],flags=flags)
        if slug=='avraam':
            live=release[p['id']]
            assert live['placeId']==pid
            if not live.get('renderSinglePoint',True):
                row['w13']='no-point'
                counts['no-point']+=1
            else:
                x,y=live['x'],live['y']
                row['legacyXY']=[p.get('x'),p.get('y')]
                row['w13XY']=[round(x,3),round(y,3)]
                if valid(g):
                    distance=math.dist(project(g),[x,y])
                    row['registryDeltaUnits']=round(distance,6)
                    counts['match' if distance<1e-5 else 'difference']+=1
                else: counts['unable-to-compare']+=1
        rows.append(row)
    by_map[slug]=dict(counts)
print(json.dumps(dict(registryDigest=digest.hexdigest(),cards=len(rows),uniquePlaces=len(ids),
                      registeredWithGeo=sum(bool(valid(registry[k].get('geo'))) for k in ids),
                      byMap=by_map,records=rows),ensure_ascii=False,indent=2))
