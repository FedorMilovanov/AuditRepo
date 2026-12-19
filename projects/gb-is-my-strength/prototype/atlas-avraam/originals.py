"""Generate offline image renditions. Never substitute changed catalogue scans."""
import base64, hashlib, json, subprocess, sys, urllib.request
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
def sha(data):return hashlib.sha256(data).hexdigest()
def render(data, manuscript=False):
 if manuscript:return subprocess.check_output(['convert','-','-auto-orient','-strip','-quality','83','webp:-'],input=data)
 return subprocess.check_output(['convert','-','-auto-orient','-resize','2300x2300>','-strip','-quality','87','webp:-'],input=data)
def thumbnail(data):
 return subprocess.check_output(['convert','-','-resize','220x220>','-strip','-quality','77','webp:-'],input=data)
def restore(row):
 master=Path('masters')/row['raw'].split('/')[-1]
 if master.exists():data=master.read_bytes()
 else:
  with urllib.request.urlopen(row['raw'], timeout=90) as r:data=r.read()
 if sha(data)!=row['sha256']:raise ValueError(row['raw'])
 out=render(data, row.get('native',False))
 if sha(out)!=row['preview']:raise ValueError('Encoder mismatch. Use packaged plates or pinned tools: '+row['file'])
 Path(row['file']).write_bytes(out)
def plates():
 rows=json.loads(Path('originals.json').read_text())
 for row in rows:
  data=Path(row['file']).read_bytes()
  if sha(data)!=row['preview']:raise ValueError(row['file'])
  row['thumb']='data:image/webp;base64,'+base64.b64encode(thumbnail(data)).decode()
  row['src']='data:image/webp;base64,'+base64.b64encode(data).decode()
 return rows
if __name__=='__main__':
 if '--restore' in sys.argv:
  Path('plates').mkdir(exist_ok=True)
  with ThreadPoolExecutor(3) as pool:list(pool.map(restore,json.loads(Path('originals.json').read_text())))
 print(len(plates()),'verified')
