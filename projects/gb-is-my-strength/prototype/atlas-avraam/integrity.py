import hashlib,json
from pathlib import Path
DIGEST='b48950dbf5c3d08e6d8b6a7c4f616dabbd69302a10d7439649be2ad29a4b2d97'
def verified(raw):
    if hashlib.sha256(raw).hexdigest()!=DIGEST:
        raise ValueError('registry.json differs from GB snapshot. Rehydrate with restore.py.')
    return json.loads(raw)
if __name__=='__main__':
    raw=Path('registry.json').read_bytes()
    for key in ['status','level','accuracyMeters']:
        records=verified(raw)
        q=next(c for c in records if c['id']=='sodom')['identifications'][0]
        if key=='level':q['sources'][0]['level']='A' if q['sources'][0]['level']!='A' else 'B'
        elif key=='status':q[key]='primary'
        else:q[key]=2500
        try:verified(json.dumps(records,ensure_ascii=False,separators=(',',':')).encode())
        except ValueError:print(key,'mutation rejected')
        else:raise AssertionError(key)

def verify_terrain():
    pins=json.loads(Path('terrain.lock.json').read_text())
    expected={base+suffix for base in ('all','local') for suffix in ['.png','-mask.png']+[str(i)+'.webp' for i in range(8)]}
    if set(pins)!=expected:
        raise ValueError('Incomplete terrain manifest')
    for file,digest in pins.items():
        if hashlib.sha256(Path(file).read_bytes()).hexdigest()!=digest:
            raise ValueError('Unexpected terrain input: '+file)
