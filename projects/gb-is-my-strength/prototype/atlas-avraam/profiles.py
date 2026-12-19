"""Cross-sections along WGS84 geodesics. No route inference."""
from itertools import combinations
from pyproj import Geod
from PIL import Image
import numpy as np
from scipy.ndimage import map_coordinates

def sections(route,registry):
    geod=Geod(ellps='WGS84')
    points={p['id']:(r['geo']['lng'],r['geo']['lat']) for p,r in zip(route['places'],registry) if p.get('renderSinglePoint',True)}
    assert len(points)==18
    layers=[]
    for name,w,n,e,s in [('all',27,41.2,50,26.682171063302636),('local',33.4,34.4,37.4,29.3)]:
        h=np.array(Image.open(name+'.png'),dtype=float)-10000
        land=np.array(Image.open(name+'-mask.png'))
        assert h.shape==land.shape
        layers.append((w,n,e,s,h,land))
    result={}
    def sample(u,v):
        metres=geod.inv(*u,*v)[2]
        x,y=np.array([u,*geod.npts(*u,*v,255),v]).T
        z=np.full_like(x,np.nan);covered=np.zeros_like(x,dtype=bool)
        for w,n,e,s,h,mask in layers:
            H,W=h.shape
            coords=[(n-y)*H/(n-s)-.5,(x-w)*W/(e-w)-.5]
            inside=(x>w)&(x<e)&(y>s)&(y<n)
            covered |= inside
            valid=map_coordinates(mask,coords,order=0,mode="nearest")>127
            z[inside]=np.nan
            take=inside&valid
            z[take]=map_coordinates(h,coords,order=1,mode="nearest")[take]
        xy=[[round(float((lon-27)*1900/23),5),round(float((41.2-lat)*1900/23/np.cos(np.deg2rad(33))),5)] for lon,lat in zip(x,y)]
        return [round(metres/1000,3),[round(i) if np.isfinite(i) else None if known else "missing" for i,known in zip(z,covered)],xy]
    for a,b in combinations(points,2):
        result[a+'|'+b]=sample(points[a],points[b])[:2]
    transects={}
    for place in route['places']:
        readings=place.get('readings',[])
        for a,b in combinations(range(len(readings)),2):
            coords=[(readings[i]['lng'],readings[i]['lat']) for i in [a,b]]
            transects[f"{place['id']}:{a}:{b}"]=sample(*coords)
    assert len(result)==153 and abs(result['ur|harran'][0]-924.79)<.02
    return result,transects
