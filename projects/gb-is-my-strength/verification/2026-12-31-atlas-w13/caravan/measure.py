"""Check relief coverage along map camera sweeps, not a reconstruction of a road."""
from pathlib import Path
import numpy as np
from PIL import Image
import json,itertools,sys
src=Path(sys.argv[1])
study=json.loads(next(src.glob("study-*.json")).read_bytes())
regions=study['regional']
def img(r,theme):
 return np.asarray(Image.open(src/Path(r['images'][theme]).name).convert('RGBA'))
tests={
 'Euphrates': [(46.104,30.96),(45.55,31.31),(44.42,32.54),(43.50,33.23),(42.65,33.78),(42.36,34.43),(40.89,34.55),(40.15,35.34),(39.04,35.96),(38.08,36.03),(39.03,36.86)],
 'Orontes and Lebanon':[(39.03,36.86),(37.17,36.20),(36.36,35.60),(36.52,34.71),(36.09,34.21),(36.31,33.50),(35.65,33.25)],
 'Rift to Sinai':[(35.65,33.25),(35.56,32.81),(35.25,32.2),(35.1,31.54),(34.79,31.25),(34.32,30.64),(33.15,30.52),(32.1,30.61),(31.235,30.03)]
}
results={}
for k,nodes in tests.items():
 xx,yy=np.vstack([np.linspace(p,q,101) for p,q in zip(nodes,nodes[1:])]).T
 def depth(plates,local=False):
  out=[]
  for t in plates:
   w,n,e,s=t['bounds']
   dx,dy=(240*(e-w)/t['size'][0],240*(n-s)/t['size'][1]) if local else (.30,.30)
   out.append(np.minimum(np.minimum(xx-w-dx,e-xx-dx),np.minimum(n-yy-dy,yy-s-dy)))
  return np.max(out,axis=0)
 old=depth(study['terrain'],True)
 new=depth(regions)
 results[k]={'samples':len(xx),'withLocalCore':int((old>=0).sum()),'withRegionalCore':int((new>=0).sum()),'minimumClearanceInDegrees':round(float(new.min()),3)}
 assert new.min()>0,k
# Compare rendered pixels at identical geographic positions where both
# neighbours are opaque. Missing data, reversed axes and seams must fail.
pairs=[]
for a,b in itertools.combinations(regions,2):
 aw,an,ae,ass=a['bounds'];bw,bn,be,bs=b['bounds']
 w,n,e,s=max(aw,bw),min(an,bn),min(ae,be),max(ass,bs)
 if e-w<=.6 or n-s<=.6:continue
 def crop(t,i):
  left,top,*_=t['bounds']
  return img(t,i)[round((top-n)*840):round((top-s)*840),round((w-left)*720):round((e-left)*720)]
 for i in [5,7]:
  aa,bb=crop(a,i),crop(b,i)
  use=(aa[:,:,3]==255)&(bb[:,:,3]==255)
  assert use.sum()>5000
  delta=np.abs(aa[use,:3].astype('i2')-bb[use,:3].astype('i2'))
  record=[a['id'],b['id'],'ABCDEFGH'[i],int(len(delta)),round(float(delta.mean()),3),int(np.percentile(delta,95)),int(np.percentile(delta,99))]
  pairs.append(record)
  assert delta.mean()<3 and np.percentile(delta,95)<10,record
assert len(pairs)==18
print(json.dumps({'coverage':results,'columns':['first','second','palette','opaqueSamples','meanAbsChannel','p95','p99'],'pairs':pairs},indent=2))