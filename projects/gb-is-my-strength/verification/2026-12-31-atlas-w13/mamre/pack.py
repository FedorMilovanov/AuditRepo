"""Assemble an offline review of the W13 reader. No network, no dist writes.
python3 pack.py /path/to/GB /path/to/GB/dist output.html [--two-palettes]
Use a source checkout and the /karty/avraam/ page from its Astro build.
"""
import base64, hashlib, json, re, sys
from pathlib import Path

here = Path(__file__).parent
repo, dist = map(Path, sys.argv[1:3])
target = Path(sys.argv[3] if len(sys.argv)>3 else 'GB-Avraam-Path.html')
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
        media['/'+(assets/name).as_posix()] = base64.b64encode(data).decode('ascii')

def item(ext):
    return read(src/next(k for k in manifest if k.endswith(ext)))

study_name, = (key for key in manifest if key.startswith("study-") and key.endswith(".json"))
study = item(study_name)
# Both views share the same nine detailed sheets and the original SVG.
# Comparison turns only the new regional group off and on.
assert len(json.loads(study)['regional'])==10
compact = '--two-palettes' in sys.argv
if compact:
    # Preserve the edition indexes, including the print palette, for the
    # reduced day/night download. Full web and default exports stay intact.
    palette = json.loads(study)
    for row in [palette['images'],palette['detail'], *[p['images'] for p in palette['regional']+palette['terrain']]]:
        for i in range(len(row)):
            if i not in (5,7):
                media.pop(row[i],None)
                row[i]=row[7 if i==6 else 5]
    study = json.dumps(palette,ensure_ascii=False,separators=(',',':'))
places = item("route-befe35f89de6b1ee.json")
engine = read(repo/'karty/_engine/map-engine.js')
edition = read(repo/route/'atlas-edition.js')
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
body = sub(body, "'/karty/avraam/atlas-w13/"+study_name+"'",'mapProof.data.study')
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
const data={panorama:doc("""+item(next(k for k in manifest if k.startswith("panoramas-")))+"""),study:doc("""+study+"""),route:doc("""+places+""")}
return {data,media};})();"""
body = sub(body,'<!-- Atlas release · #759 -->','@@MEDIA@@'+javascript(offline))
if 'window.GBMapRuntime.bootEngineRoute({' not in body or body.count('window.GBMapRuntime.bootEngineRoute({')!=1:
    raise ValueError('Expected one shared boot')
if compact:
    body = sub(body,'<select id="artwork"', '<select data-two-palettes id="artwork"')
    body += javascript('''for(const [i,opt] of Array.from(document.querySelector('select[data-two-palettes]').options).entries()){
        if(i!==5&&i!==7)opt.disabled=opt.hidden=true
    }''')
review = """
<style>
#review{position:fixed;top:11px;right:9px;display:flex;gap:4px;z-index:102}
#review button{display:grid;place-items:center;min-height:44px;width:44px;min-width:44px;box-sizing:border-box;padding:0;border:1px solid #769096;color:#f8eaca;background:#20313e;font:600 12px/1.1 system-ui,sans-serif;border-radius:7px;cursor:pointer}
#review button:focus-visible{outline:2px solid #55d5df;outline-offset:1px}
#review button[aria-pressed=true]{color:#102537;background:#ffdea4}
#review button:disabled{opacity:.52}
body.book-open #review,#review button[hidden]{display:none}
#stage[data-base-only] [data-terrain-plate=regional]{display:none}
@media(max-width:1159px){#review{top:5px}}
@media(max-width:700px) and (min-height:481px),(max-width:480px){#review{right:5px;flex-direction:column}}
@media(max-height:420px) and (max-width:707px){body:has(#stage[data-travel],#compare:not([hidden])) #review{display:none}}
</style>
<nav id="review" aria-label="Сравнение рельефа">
<button id="prior" type="button" disabled aria-pressed="false" title="До добавления регионального рельефа">Было</button>
<button id="current" type="button" disabled aria-pressed="true" title="Региональный рельеф">Стало</button>
</nav>
<script>
(()=>{
 const stage=document.getElementById('stage')
 const previous=document.getElementById('prior'),current=document.getElementById('current')
 function reveal(old){
   stage.toggleAttribute('data-base-only',old)
   previous.setAttribute('aria-pressed',String(old))
   current.setAttribute('aria-pressed',String(!old))
 }
 previous.onclick=()=>reveal(true)
 current.onclick=()=>reveal(false)
 function sync(){
   const compare=stage.dataset.terrainRegion==='ready'
   if(!compare)reveal(false)
   previous.disabled=current.disabled=!compare
   previous.hidden=current.hidden=!compare
 }
 new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['data-map-state','data-terrain-region']})
 sync()
 document.getElementById('caravanFrame').dataset.relief=mapProof.data.panorama
 const launch=()=>{
   if(stage.dataset.mapState!=='ready')return
   observer.disconnect()
   document.getElementById('sequence').click()
   const button=document.getElementById('fromSteps')
   button.focus()
   button.click()
 }
 const observer=new MutationObserver(launch)
 observer.observe(stage,{attributes:true,attributeFilter:['data-map-state']})
 launch()
})()
</script>"""
out = '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Путь Авраама · От Ура до Мамре через Египет</title>'+'\n'.join(styles)+'</head>'+body+review+'</body></html>'
prefix,suffix=out.split('@@MEDIA@@')
with target.open('w',encoding='utf8') as stream:
    stream.write(prefix)
    for name,payload in media.items():
        stream.write('<script type="application/octet-stream" data-media="'+name+'">')
        stream.write(payload)
        stream.write('</script>\n')
    stream.write(suffix)
print(target,target.stat().st_size,"bytes.",len(manifest),"verified resources.")
