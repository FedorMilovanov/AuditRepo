import math,json
from pathlib import Path
import numpy as np
from scipy.ndimage import distance_transform_edt
from canaan import land_mask

u=1900/23
v=u/math.cos(math.radians(33))
for key,(view,w,h,palette) in json.load(open('detail.json')).items():
    x,y,dx,dy=map(float,view.split())
    m=land_mask(Path("tiles"),(27+x/u,41.2-y/v,27+(x+dx)/u,41.2-(y+dy)/v),(h,w))
    a=np.full((h,w),2,np.uint8)
    a[distance_transform_edt(m==0)>3]=0
    a[distance_transform_edt(m==255)>3]=1
    if not (m==0).any(): a[:]=1
    a.tofile('shots/'+key+'.mask')
    print(key,np.bincount(a.flatten()))
