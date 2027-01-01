"""Assemble an offline review of the W13 reader. No network, no dist writes.
python3 pack-rivers.py /path/to/GB /path/to/GB/dist output.html /path/to/previous/atlas-w13
Use a source checkout and the /karty/avraam/ page from its Astro build.
"""
import base64, hashlib, json, re, sys
from pathlib import Path

here = Path(__file__).parent
repo, dist = map(Path, sys.argv[1:3])
target = Path(sys.argv[3] if len(sys.argv)>3 else 'GB-Avraam-Rivers.html')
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
# Only the floodplains changed in place. Other previous plates are identical
# and the northern sheet did not exist. Reuse an exact copy of the old inputs.
prior=Path(sys.argv[4])
old=json.loads(read(prior/'integrity.json'))
previous=prior/'study-35a9da52a5c162fe.json'
assert hashlib.sha256(previous.read_bytes()).hexdigest()=='35a9da52a5c162fe9eef4cec9b8154581d41e23df5f0c2302866e49be57c62a3'
previous=json.loads(read(previous))
assert previous['base']==json.loads(study)['base']
prior_media={}
for plate in previous['terrain']:
    key=plate['id']
    if key not in ('ur','nile'):
        assert plate in json.loads(study)['terrain']
        continue
    prior_media[key]=[]
    for url in plate['images']:
        name=Path(url).name
        data=(prior/name).read_bytes()
        assert hashlib.sha256(data).hexdigest()==old[name] and old[name][:16] in name
        media[url]=base64.b64encode(data).decode('ascii')
        prior_media[key].append(url)
places = item("route-befe35f89de6b1ee.json")
engine = read(repo/'karty/_engine/map-engine.js')
edition = read(repo/route/'atlas-edition.js')
# The comparison switch exists only in this offline edition. Keep one
# source of truth for visible water, scale text and credits, also on pan.
edition = sub(edition, 'const water=visible.find(', "const water=main.hasAttribute('data-base-only') ? null : visible.find(")
edition = sub(edition, '  function request(sheet) {', """  new MutationObserver(report).observe(main,{attributes:true,attributeFilter:['data-base-only']})
  function request(sheet) {""")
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
const data={study:doc("""+study+"""),route:doc("""+places+""")}
return {data,media};})();"""
body = sub(body,'<!-- Atlas release · #759 -->','@@MEDIA@@'+javascript(offline))
if 'window.GBMapRuntime.bootEngineRoute({' not in body or body.count('window.GBMapRuntime.bootEngineRoute({')!=1:
    raise ValueError('Expected one shared boot')
review = """
<style>
#reviewCredit{display:grid;max-width:100%;min-width:0}
#reviewCredit::before,#reviewCredit::after,#reviewCredit>span{grid-area:1/1}
#reviewCredit::before,#reviewCredit::after{visibility:hidden;pointer-events:none}
#reviewCredit::before{content:attr(data-overview)}
#reviewCredit::after{content:attr(data-surface)}
#review {position:fixed;top:11px;right:10px;display:flex;gap:5px;z-index:102}
#review button{display:grid;place-items:center;min-height:44px;width:44px;min-width:44px;box-sizing:border-box;padding:0;border:1px solid #769096;color:#f8eaca;background:#20313e;font:600 12px/1.1 system-ui,sans-serif;border-radius:7px;cursor:pointer}
#review button:focus-visible{outline:2px solid #55d5df;outline-offset:1px}
#review button[aria-pressed=true]{color:#102537;background:#ffdea4}
#review button:disabled{opacity:.52}
#stage[data-base-only] [data-terrain-plate] image:is(#hermonDem,#nileDem,#urDem){display:none!important}
@media(max-width:960px),(max-height:480px){#review{top:5px;right:5px;gap:4px;flex-direction:column}}
@media(max-height:420px) and (max-width:707px){body:has(#stage[data-travel],#compare:not([hidden])) #review{display:none}}
@media print{body #review{display:none}}
</style>
<nav id="review" aria-label="Сравнить рельеф">
<button id="prior" type="button" disabled aria-pressed="false" title="Предыдущая карта Авраама">Было</button>
<button id="current" type="button" disabled aria-pressed="true" title="Подробный рельеф">Стало</button>
</nav>
<script>
(()=>{
 const stage=document.getElementById('stage'),select=document.getElementById('area')
 const previous=document.getElementById('prior'),current=document.getElementById('current')
 const historical="""+json.dumps(prior_media)+"""
 // Reserve the larger credit for this viewport. Switching dates must not
 // move the camera when the source credit takes two lines on a phone.
 const stamp=document.querySelector('.map-document > footer span:last-child')
 const slot=document.createElement('div')
 slot.id='reviewCredit'
 slot.dataset.overview=stamp.textContent
 slot.dataset.surface='Рельеф · Mapzen / USGS / NOAA · Вода и каналы · ESA WorldCover 2021'
 stamp.replaceWith(slot)
 slot.append(stamp)
 const priorSurface=document.createElementNS('http://www.w3.org/2000/svg','image')
 priorSurface.setAttribute('preserveAspectRatio','none')
 let epoch=0
 function reveal(old){
   stage.toggleAttribute('data-base-only',old)
   previous.setAttribute('aria-pressed',String(old))
   current.setAttribute('aria-pressed',String(!old))
 }
 function setOld(old){
   const ticket=++epoch
   const key=stage.dataset.terrainDetail
   const sources=historical[key]
   if(!old||!sources){
     priorSurface.remove()
     priorSurface.removeAttribute('href')
     reveal(old)
     return
   }
   const el=document.getElementById(key+'Dem')
   const url=mapProof.media[sources[document.getElementById('artwork').selectedIndex]]
   for(const name of ['x','y','width','height'])priorSurface.setAttribute(name,el.getAttribute(name))
   priorSurface.onload=()=>{
     if(ticket!==epoch||key!==stage.dataset.terrainDetail)return
     priorSurface.setAttribute('visibility','visible')
     reveal(true)
   }
   priorSurface.setAttribute('visibility','hidden')
   stage.querySelector('[data-terrain-plate=land]').append(priorSurface)
   priorSurface.setAttribute('href',url)
 }
 previous.onclick=()=>{if(!stage.hasAttribute('data-base-only'))setOld(true)}
 current.onclick=()=>setOld(false)
 let first=true
 function sync(){
   const ready=stage.dataset.mapState==='ready'
   if(ready&&first){
     first=false
     select.value='hermon'
     select.dispatchEvent(new Event('change'))
   }
   previous.disabled=!['ur','hermon','nile'].includes(stage.dataset.terrainDetail)
   if(previous.disabled)setOld(false)
   current.disabled=previous.disabled
 }
 new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['data-map-state','data-terrain-detail']})
 sync()
})()
</script>"""
out = '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Путь Авраама · Ермон, Дамаск, Нил и Евфрат</title>'+'\n'.join(styles)+'</head>'+body+review+'</body></html>'
prefix,suffix=out.split('@@MEDIA@@')
with target.open('w',encoding='utf8') as stream:
    stream.write(prefix)
    for name,payload in media.items():
        stream.write('<script type="application/octet-stream" data-media="'+name+'">')
        stream.write(payload)
        stream.write('</script>\n')
    stream.write(suffix)
print(target,target.stat().st_size,"bytes.",len(manifest),"verified resources.")
