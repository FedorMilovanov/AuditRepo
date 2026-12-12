from pathlib import Path
import math
from importlib.util import find_spec
import numpy as np
from shapely.geometry import LineString,box
def network():
 root=next(Path(d) for d in find_spec('mpl_toolkits.basemap_data').submodule_search_locations if (Path(d)/'rivers_f.dat').exists())
 bounds=box(0,0,1900,1430)
 with open(root/'rivers_f.dat','rb') as f:
  for row in (root/'riversmeta_f.dat').read_text().splitlines():
   _,_,count,south,north,start,size,key=row.split()
   if float(north)<26.68 or float(south)>41.2: continue
   f.seek(int(start));a=np.frombuffer(f.read(int(size)),dtype='<f4').reshape(-1,2)
   if len(a)<2 or a[:,0].max()<27 or a[:,0].min()>50:continue
   path=LineString(np.column_stack(((a[:,0]-27)*1900/23,(41.2-a[:,1])*1900/23/math.cos(math.radians(33)))))
   geo=bounds.intersection(path)
   for line in getattr(geo,'geoms',[geo]):
    if line.length>1:yield int(key),line
if __name__=='__main__':
 lines=list(network())
 print(len(lines))
 for k,l in sorted(lines,key=lambda t:-t[1].length)[:22]: print(k,round(l.length),[round(i) for i in l.bounds])
def svg_water():
 parts=[]
 trunk={1223,1225,1226,1263,1265,1266,1267,1321,1322,1324,1325,1374,1375,1412,1446,1447,1448,1449,1481,1482,1483,4559,4561,4562,4621}
 for k,line in network():
  if line.length<8 and k not in trunk:continue
  weight='artery' if k in trunk or (300<line.centroid.x<380 and line.centroid.y>1080 and line.length>42) else 'stream' if line.length<38 else 'river'
  coords=line.simplify(.088,preserve_topology=False).coords
  d='M'+' '.join(f'{x:.2f},{y:.2f}' for x,y in coords)
  parts.append(f'<path class="{weight}" d="{d}"/>')
 return '<g id="modern-hydrography" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#146483">'+''.join(parts)+'</g>'
