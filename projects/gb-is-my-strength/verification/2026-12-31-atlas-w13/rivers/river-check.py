"""Compare the overview lines with satellite observations and check rendered river pixels.
Run with the GB terrain dependencies from the regional source directory."""
from pathlib import Path
import math, json, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

sources,images,terrain=map(Path,sys.argv[1:4])
sys.path.insert(0,str(terrain))
from worldcover import votes
bounds=json.loads((terrain/'plates.json').read_text())
svg=next(sources.glob('base-*.svg')).read_text()
group=re.search(r'<g id="modern-hydrography".*?</g>',svg)[0]
lines=re.findall('<path class="(.*?)" d="M(.*?)"/>',group)
assert len(lines)==521
ax=1900/23
ay=ax/math.cos(math.radians(33))
centres={'nile':(31.235,30.028),'ur':(46.11,30.97)}
results={}
for region,pairs in {'nile':[(62,63,68),('nile','nile-night')],'ur':[(53,55,64),('ur-day','ur')]}.items():
    lon,lat=centres[region]
    w,n,e,s=bounds[region]
    wc=votes(Path(sys.argv[4]) if len(sys.argv)>4 else terrain/'tiles',region,bounds[region])>=5
    kx=111195*math.cos(math.radians(lat));ky=111195
    # Resample the old trunk every 25 m in the current camera.
    sample=[]
    for i in pairs[0]:
        kind,d=lines[i]
        assert kind=='artery'
        a=np.array([list(map(float,p.split(','))) for p in d.split()])
        coords=np.array([27+a[:,0]/ax,41.2-a[:,1]/ay]).T
        length=np.r_[0,np.cumsum(np.linalg.norm(np.diff(coords,axis=0)*[kx,ky],axis=1))]
        metres=np.arange(0,length[-1],25)
        sample.extend(np.stack([np.interp(metres,length,col) for col in coords.T],axis=1))
    ll=np.asarray(sample)
    use=(np.abs(ll[:,0]-lon)<36/ax)&(np.abs(ll[:,1]-lat)<24.96875/ay)
    ll=ll[use]
    from scipy.spatial import cKDTree
    y,x=np.nonzero(wc)
    pts=np.column_stack((w+(x+.5)/4000,n-(y+.5)/4000))
    tree=cKDTree(pts*[kx,ky])
    d=tree.query(ll*[kx,ky])[0]
    rec={'indices':list(pairs[0]),'samples':len(d),'over100m':int(sum(d>100)),'p50_p95_max_m':np.percentile(d,[50,95,100]).round().astype(int).tolist(),'peak_lonlat':ll[d.argmax()].round(5).tolist()}
    a,b=0,0
    for theme,key in enumerate(pairs[1]):
        def read(tag):
            rgb=np.asarray(Image.open(images/(key+'-'+tag+'.png')).convert('RGB')).astype('int16')
            assert rgb.shape==(799,1152,3)
            return np.moveaxis(rgb,2,0)
        red,green,blue=read('detail')
        pixels=(blue-red>25)&(green-red>9)&(blue>85) if theme else (blue-red>28)&(blue-green>3)
        gx=np.floor((lon+((np.arange(1152)+.5)-576)/(16*ax)-w)*4000).astype(int)
        gy=np.floor((n-lat+((np.arange(799)+.5)-399.5)/(16*ay))*4000).astype(int)
        source=wc[gy[:,None],gx]
        # Check water interiors and land clear of the bank separately. Do
        # not try to grade subpixel water or its antialiased edge this way.
        interior=nd.binary_erosion(source,iterations=1)
        land=~nd.binary_dilation(source,iterations=2)
        rec[key]=[int(interior.sum()),int((interior&pixels).sum()),int(land.sum()),int((land&pixels).sum())]
        inside,matched,dry,extra=rec[key]
        assert inside and matched/inside>=.99, (key, 'water interior', rec[key])
        assert dry and extra/dry<.001, (key, 'distant land', rec[key])
    results[region]=rec
print(json.dumps(results,indent=2))
