"""Hydrate in a separate build directory from an existing GB checkout."""
import json,sys,subprocess
from pathlib import Path
pins=json.loads(Path('baseline.json').read_text())
def read(ref,path,key=None):
    cmd=['git','-C',sys.argv[1]]
    spec=ref+':'+path
    if subprocess.check_output(cmd+['rev-parse',spec]).decode().strip()!=pins[key or path]:
        raise ValueError(spec)
    return subprocess.check_output(cmd+['show',spec])
records=json.loads(Path('control.json').read_text())['records']
places=[json.loads(read('517289d1ab1d12e783ab130841e7040060617c50','data/atlas/places/'+a['placeId']+'.json')) for a in records]
engine=read('088942f2620866cf095d3e98a1d21af7b32e5699','karty/_engine/map-engine.js','engine')
route=read('7fcea706fb9cd4f4a3c40bbefe1e408d173fb8e0','karty/avraam/route.json','candidate')
Path('registry.json').write_text(json.dumps(places,ensure_ascii=False,separators=(',',':')))
Path('route.json').write_bytes(route)
Path('engine.js').write_bytes(engine)
Path('archaeology.json').write_bytes(read('b479ca84fcd4fa9b1b4450498a12a06ac2fc5866','karty/_data/archaeology-source-registry.json','archaeology'))
Path('provenance.json').write_bytes(read('b479ca84fcd4fa9b1b4450498a12a06ac2fc5866','karty/_data/archaeology-source-provenance.json','provenance'))
Path('projection.mjs').write_bytes(read('b479ca84fcd4fa9b1b4450498a12a06ac2fc5866','src/lib/karty/map-archaeology-projection.mjs','projection'))
