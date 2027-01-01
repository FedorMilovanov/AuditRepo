"""Independent checks for the detailed W13 release. Use the same environment as canaan.py.
python verify-terrain.py /path/to/gb /path/to/verified-tile-cache
"""
import sys, json, hashlib, re
from pathlib import Path
import numpy as np
from PIL import Image

repo,cache = map(Path,sys.argv[1:])
sys.path.insert(0,str(repo/'scripts/atlas-terrain'))
import canaan as c
assets=repo/'public/karty/avraam/atlas-w13'
study=json.loads((assets/'study-35a9da52a5c162fe.json').read_bytes())
index=json.loads((assets/'integrity.json').read_bytes())
lock=json.loads(c.LOCK.read_bytes())
def sha(f):
    return hashlib.sha256(f.read_bytes()).hexdigest()
dest={}
seen=set()
spots={'ur':(46.1044,30.9622),'harran':(39.0328,36.8644),'nile':(31.39,29.89),'kadesh':(34.4222,30.6483)}
for region in study['terrain']:
    name=region['id']
    if name not in spots:
        continue
    bounds=region['bounds']
    assert bounds==c.BOUNDS[name]
    w,n,e,s=bounds
    cols,rows=region['size']
    tiles=c.tile_names(bounds)
    assert all(sha(cache/f)==lock[f] for f in tiles)
    seen.update(tiles)
    land=c.land_mask(cache,bounds,(rows,cols))
    z=c.heights(cache,bounds,c.LOCK,land)
    surface=c.suppress_impulses(z) if name in ('nile','ur') else z
    diff=np.count_nonzero(surface!=z)
    assert diff=={'ur':14,'nile':402}.get(name,0)
    if name=='nile':
        assert z[1667,1752]<-190 and 10<surface[1667,1752]<30
        assert np.min(surface)<-50
    if name=='ur':
        assert z.min()<-60 and surface.min()<-20
    lon,lat=spots[name]
    x,y=int((lon-w)/(e-w)*cols),int((n-lat)/(n-s)*rows)
    assert land[y,x]==255
    alpha_sha=set()
    sizes=[]
    for url in region['images']:
        f=assets/Path(url).name
        assert sha(f)==index[f.name]
        sizes.append(f.stat().st_size)
        with Image.open(f) as im:
            assert im.mode=='RGBA' and im.size==(cols,rows)
            alpha=np.asarray(im.getchannel('A'))
            assert not np.any(alpha[land==0])
            assert not any([alpha[0].any(),alpha[-1].any(),alpha[:,0].any(),alpha[:,-1].any()])
            assert alpha[y,x]==255
            alpha_sha.add(hashlib.sha256(alpha.tobytes()).hexdigest())
    assert len(alpha_sha)==1
    dest[name]=dict(tiles=len(tiles),size=region['size'],filtered=int(diff),lonlat=[lon,lat],pixel=[x,y],alpha_sha256=alpha_sha.pop(),bytes=sum(sizes))
assert len(seen)==810 and len(lock)==1290
original=np.full((201,201),14.,dtype='f')
original[40:65,40:65]=-310
original[132,133]=-190
before=original.copy()
render=c.suppress_impulses(original)
assert np.array_equal(before,original)
assert render[132,133]==14 and np.all(render[40:65,40:65]==-310)
print(json.dumps(dest,indent=2))
