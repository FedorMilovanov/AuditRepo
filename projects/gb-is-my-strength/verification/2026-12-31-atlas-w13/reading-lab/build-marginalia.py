"""Assemble an offline review of the W13 reader. No network, no dist writes.
python3 build-marginalia.py /path/to/GB /path/to/GB/dist [output.html]
Use a source checkout and the /karty/avraam/ page from its Astro build.
"""
import base64, hashlib, json, re, sys, tempfile, subprocess
from pathlib import Path

here = Path(__file__).parent
repo, dist = map(Path, sys.argv[1:3])
target = Path(sys.argv[3] if len(sys.argv)>3 else 'GB-Avraam-Motion.html')
route = Path('karty/avraam')
assets = route/'atlas-w13'
src = repo/'public'/assets
manifest = json.loads((src/'integrity.json').read_text(encoding='utf8'))

def read(path):
    return path.read_text(encoding='utf8')

def sub(s, token, replacement):
    if s.count(token)!=1:
        raise ValueError(f'Check the W13 integration point {token[:60]!r}')
    return s.replace(token,replacement)

def javascript(js):
    if '</script' in js.lower():
        raise ValueError('HTML in script')
    return '<script>\n'+js+'\n</script>'

media = {}
for name, digest in manifest.items():
    f = src/name
    if not f.exists():
        f = dist/assets/name
    data = f.read_bytes()
    if hashlib.sha256(data).hexdigest()!=digest:
        raise ValueError('Unverified W13 asset '+name)
    if name.endswith(('.svg','.webp')):
        media['/'+str(assets/name)] = base64.b64encode(data).decode('ascii')

def item(ext):
    return read(src/next(k for k in manifest if k.endswith(ext)))

study = item("study-95fd63562aba33aa.json")
places = item("route-befe35f89de6b1ee.json")
engine = read(repo/'karty/_engine/map-engine.js')
edition = read(repo/route/'atlas-edition.js')
if hashlib.sha256(edition.encode()).hexdigest()!='facdf7ab4dd3644efdfcc7eff7c30a88f4169d0dfb1a48fd1c8e42fd2e04cf8a':
    raise ValueError('Reader changed. Recheck the journey integration before a new proof.')
# Apply the small, reviewable W13 diff to a private copy only.
with tempfile.TemporaryDirectory() as tmp:
    preview = Path(tmp)/'atlas-edition.js'
    preview.write_text(edition, encoding='utf8')
    subprocess.run(['git','apply','--no-index',str((here/'reading.patch').resolve())],
                   cwd=tmp,check=True)
    edition = read(preview)
# Keep site-wide search, trackers and unrelated reader modules out of the portable copy.
page = read(dist/route/'index.html')
body = page[page.index('<body'):page.index('</main>',page.index('<!-- Atlas release'))+7]
styles = []
for m in re.finditer(r'<(noscript)><style[^>]*>.*?</style></noscript>|<style[^>]*>(.*?)</style>',page[:page.index('<body')],re.S):
    if m[1] or '.sr-only' in m[2] or '.map-skip-link' in m[2]:
        styles.append(m[0])
body = re.sub(r'<link[^>]*href="/karty/avraam/atlas-w13/atlas-[a-f0-9]+\.css"[^>]*>',lambda m:'<style>'+item('.css')+'</style>',body)
body = sub(body,'href="/karty/"','href="https://gospod-bog.ru/karty/"')
for url, js in [('../_engine/map-engine.js',engine),('atlas-edition.js',edition)]:
    tag = re.search('<script[^>]*src="'+re.escape(url)+'"[^>]*></script>',body)
    body = sub(body,tag[0],javascript(js))
body = sub(body, "'/karty/avraam/atlas-w13/route-befe35f89de6b1ee.json'",'mapProof.data.route')
body = sub(body, "'/karty/avraam/atlas-w13/study-95fd63562aba33aa.json'",'mapProof.data.study')
offline = """
const mapProof = (function(){
const url = (data,type) => URL.createObjectURL(new Blob([data],{type}))
const media=Object.create(null)
for(const tag of document.querySelectorAll('script[data-media]')){
 const key=tag.dataset.media
 const bytes = atob(tag.textContent), a = new Uint8Array(bytes.length)
 tag.remove()
 for(let i=0;i<bytes.length;i++)a[i]=bytes.charCodeAt(i)
 media[key]=url(a,key.endsWith('.svg')?'image/svg+xml':'image/webp')
}
const doc = data => url(JSON.stringify(data,(k,v)=>typeof v==='string' && Object.hasOwn(media,v)?media[v]:v),'application/json')
const data={study:doc("""+study+"""),route:doc("""+places+""")}
"""+read(here/'moreh.js')+'\n'+read(here/'leaf.js')+"\nreturn {data,attach,verifyTerrain};})();"
body = sub(body,'<!-- Atlas release · #759 -->','@@MEDIA@@'+javascript(offline))
if 'window.GBMapRuntime.bootEngineRoute({' not in body or body.count('window.GBMapRuntime.bootEngineRoute({')!=1:
    raise ValueError('Expected one shared boot')
out = '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Путь Авраама · К дубраве Море</title>'+'\n'.join(styles)+'</head>'+body+'<style>'+read(here/'leaf.css')+'</style></body></html>'
prefix,suffix=out.split('@@MEDIA@@')
with target.open('w',encoding='utf8') as stream:
    stream.write(prefix)
    for name,payload in media.items():
        stream.write('<script type="application/octet-stream" data-media="'+name+'">')
        stream.write(payload)
        stream.write('</script>\n')
    stream.write(suffix)
print(target,target.stat().st_size,"bytes.",len(manifest),"verified resources.")
