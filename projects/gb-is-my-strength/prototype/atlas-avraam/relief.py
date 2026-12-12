from pathlib import Path
import numpy as np,math,io,base64,json
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter,distance_transform_edt
from importlib.util import find_spec
def shore(extent,shape):
 w,n,e,s=extent;H,W=shape
 root=next(Path(d) for d in find_spec('mpl_toolkits.basemap_data').submodule_search_locations if (Path(d)/'gshhs_f.dat').exists())
 f=open(root/'gshhs_f.dat','rb')
 mask=Image.new('L',(W*2,H*2));draw=ImageDraw.Draw(mask)
 for row in (root/'gshhsmeta_f.dat').read_text().splitlines():
  level,area,count,south,north,start,size,key=row.split()
  if float(north)<s or float(south)>n:continue
  f.seek(int(start));a=np.frombuffer(f.read(int(size)),dtype='<f4').reshape(-1,2)
  if a[:,0].max()<w or a[:,0].min()>e:continue
  x=(a[:,0]-w)*2*W/(e-w);y=(n-a[:,1])*2*H/(n-s)
  if len(a)>2:draw.polygon(np.stack([x,y],axis=-1).flatten().tolist(),fill=255 if int(level)%2 else 0)
 mask=mask.resize((W,H),Image.Resampling.LANCZOS)
 return np.asarray(mask,dtype='f')/255
def color(t,stops):
 return np.stack([np.interp(t,[v[0] for v in stops],[v[1][k] for v in stops]).astype('f') for k in range(3)],axis=-1)
def render(name,extent):
 w,n,e,s=extent;h=np.array(Image.open(name+'.png'),dtype='f')-10000
 H,W=h.shape;scale=(n-s)*111195/H
 print(name,h.shape,scale)
 mask=shore(extent,h.shape)
 Image.fromarray((mask*255).astype('uint8')).save(name+'-mask.png')
 # Multiscale shaded relief, north-west illumination. No changes to the underlying DEM.
 def hill(z,v):
  dy,dx=np.gradient(z,scale)
  a=(.64*dx+.62*dy)*v
  return ((.68+a)/np.sqrt(1+v*v*(dx*dx+dy*dy))-.68)
 slope=.58*hill(gaussian_filter(h,.6),6)+.28*hill(gaussian_filter(h,2.1),9)+.14*hill(gaussian_filter(h,7),16)
 light=np.clip(slope,-.83,.38)
 coast=distance_transform_edt(mask<.5).astype('f')*scale/1000
 bathy=gaussian_filter(np.maximum(0,-h),2)
 zi=gaussian_filter(h,2)
 Y,X=np.ogrid[:H,:W]
 base=[
 [(-400,[169,173,136]),(0,[174,179,128]),(200,[204,191,136]),(570,[215,186,134]),(1000,[186,155,111]),(2000,[168,144,122]),(3200,[222,209,187]),(4500,[249,248,241])],
 [(-400,[188,196,155]),(0,[207,209,163]),(170,[233,218,168]),(600,[238,211,162]),(1250,[218,183,141]),(2000,[208,171,139]),(3400,[248,233,208])],
 [(-400,[228,218,189]),(0,[246,234,201]),(700,[240,222,183]),(2200,[232,211,175]),(3900,[252,239,213])]]
 sea=[[[112,185,188],[41,114,145],[22,76,108]],[[194,227,217],[113,175,187],[76,138,162]],[[219,226,204],[163,193,184],[140,171,165]]]
 base.extend([
 [(-440,[137,163,138]),(0,[178,194,149]),(110,[202,202,151]),(255,[230,211,162]),(610,[241,214,164]),(1000,[223,184,136]),(1650,[201,153,111]),(2400,[192,148,121]),(3500,[241,225,199]),(4600,[255,249,230])],
 [(-440,[85,133,126]),(0,[126,163,145]),(200,[180,184,143]),(540,[213,190,141]),(1060,[219,159,99]),(1900,[184,122,89]),(2800,[219,162,119]),(4000,[252,237,204])]])
 sea.extend([[[108,190,185],[37,123,143],[16,70,100]],[[62,136,149],[19,82,106],[9,39,62]]])
 imgs=[]
 edge=distance_transform_edt(mask>.5)
 fine=h-gaussian_filter(h,2)

 for i,stops in enumerate(base):
  land=color(zi,stops)
  land+=light[:,:,None]*([161,138,90,153,186][i])
  if i==2:
   ink=(np.sin(X*1.5+Y*.9)>.12)*np.maximum(0,-light*103+3)
   land-=ink[:,:,None]
  ocean=color(bathy,[(0,sea[i][0]),(300,sea[i][1]),(2900,sea[i][2])])
  ocean+=np.exp(-coast/6)[:,:,None]*14
  if i==2:ocean+=(3*np.sin(Y*1.3))[:,:,None]
  if i>=3:
   # Separate shadows from the warm illuminated slopes.
   land+=np.clip(fine*.08,-13,13)[:,:,None]
   land+=np.maximum(0,-light)[:,:,None]*[-12,8,35]
   land-=np.exp(-edge/1.05)[:,:,None]*[44,43,32]
   ocean+=np.exp(-coast/2.5)[:,:,None]*[25,22,18]
   if i==4:
    # Shallow-water decorative bands, not bathymetric contours.
    ocean+=(np.cos(coast*1.35)>0.88)[:,:,None]*np.exp(-coast/23)[:,:,None]*23
    land-=(np.sin(X*1.3+Y*.71)>.46)[:,:,None]*np.maximum(0,-light*52)[:,:,None]
  rgb=land*mask[:,:,None]+ocean*(1-mask[:,:,None])
  rgb-=((1-np.abs(mask-.5)*2)*42)[:,:,None]
  pixels=np.clip(rgb,0,255).astype('uint8')
  im=Image.fromarray(pixels)
  if name=='local':
   fade=np.minimum(np.minimum(X,W-X-1),np.minimum(Y,H-Y-1))
   im.putalpha(Image.fromarray(np.uint8(255*np.minimum(1,fade/125))))
  p=io.BytesIO();im.save(p,format='WEBP',quality=89,method=4)
  Path(name+str(i)+'.webp').write_bytes(p.getvalue())
if __name__=='__main__':
 render('all',(27,41.2,50,26.682171063302636))
 render('local',(33.4,34.4,37.4,29.3))
