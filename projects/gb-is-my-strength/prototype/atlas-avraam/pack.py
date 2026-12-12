import numpy as np,io,hashlib,base64,time,zipfile
from pathlib import Path
from PIL import Image
b=io.BytesIO()
with zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED) as z:
 z.write('hashes.json')
 for a in ['all','local']:
  h=np.load(a+'.npy')
  p=io.BytesIO()
  Image.fromarray(np.uint16(np.rint(h)+10000)).save(p,format='PNG')
  z.writestr(a+'.png',p.getvalue())
Path('dem.zip').write_bytes(b.getvalue())
with zipfile.ZipFile(b) as z:
 for name in ['all.png','local.png']:Path(name).write_bytes(z.read(name))
