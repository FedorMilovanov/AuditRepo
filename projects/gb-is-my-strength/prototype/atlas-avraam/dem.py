from pathlib import Path
import numpy as np, urllib.request as U, math,io,time,concurrent.futures as cf,hashlib,json,base64
from PIL import Image,ImageFilter
D=Path('tiles'); D.mkdir(exist_ok=True)
def get(k):
 z,x,y=k
 path=D/f'{z}-{x}-{y}.png'
 for i in range(3):
  try:
   data=path.read_bytes() if path.exists() else U.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=18).read()
   a=np.array(Image.open(io.BytesIO(data)).convert('RGB'),dtype=np.float32)
   assert a.shape==(256,256,3)
   if not path.exists():path.write_bytes(data)
   return a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
  except Exception as e:
   if i==2:raise
   time.sleep(2)
def terrain(z,extent,name):
 w,n,e,s=extent
 Y=lambda lat:(1-np.arcsinh(np.tan(np.deg2rad(lat)))/np.pi)*2**(z-1)
 X=lambda lon:(lon+180)/360*2**z
 x0=int(X(w));y0=int(Y(n));x1=int(X(e));y1=int(Y(s))
 keys=[(z,x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]
 with cf.ThreadPoolExecutor(5) as pool:
  a=np.vstack([np.hstack(r) for r in np.array(list(pool.map(get,keys))).reshape(y1-y0+1,x1-x0+1,256,256)])
 W=round((X(e)-X(w))*256); H=round(W*(n-s)/(e-w)/math.cos(math.radians(33)))
 u=(X(w+(np.arange(W)+.5)*(e-w)/W)-x0)*256-.5
 v=(Y(n-(np.arange(H)+.5)*(n-s)/H)-y0)*256-.5
 ui=u.astype(int);vi=v.astype(int);du=u-ui;dv=(v-vi)[:,None]
 g=(a[:,ui]*(1-du)+a[:,ui+1]*du)
 h=g[vi]*(1-dv)+g[vi+1]*dv
 np.save(name+'.npy',h.astype('f'))
 print(name,len(keys),h.shape,h.min(),h.max(),(h==0).sum(),flush=True)
terrain(7,(27,41.2,50,26.682171063302636),'all')
terrain(9,(33.4,34.4,37.4,29.3),'local')
Path('hashes.json').write_text(json.dumps({f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in D.glob('*.png')}))

if json.loads(Path('hashes.json').read_text())!=json.loads(Path('tile-hashes.json').read_text()):
 raise ValueError('Tile set changed. Review before rebuilding.')
