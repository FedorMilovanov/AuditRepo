"""Materialize GB web assets from the pinned offline publication, without editing the shared engine."""
import re,base64,hashlib,json,sys
from pathlib import Path
w=Path(sys.argv[1])
gb=Path(sys.argv[2])
sha=lambda b:hashlib.sha256(b).hexdigest()
raw=(w/'Abraham.html').read_bytes()
if sha(raw)!='181883ff36d0b1539532d56633cbfd4393b3f01cd4e9a273c41c611adf021ec3':raise ValueError('Verify the new edition before promotion')
prefix='/karty/avraam/atlas-w13/'
assets=gb/('public'+prefix)
assets.mkdir(exist_ok=True,parents=True)
component=gb/'src/components/karty/avraam'
files={}
def emit(name,data,ext):
 if isinstance(data,str):data=data.encode()
 filename=name+'-'+sha(data)[:16]+'.'+ext
 if ext=='js': filename=sha(data)[:16]+'-map-engine.js'
 files[filename]=sha(data)
 output=assets/filename
 if not output.exists() or output.read_bytes()!=data:output.write_bytes(data)
 return prefix+filename
names={sha(p.read_bytes()):p.stem for pattern in ['all*.webp','local*.webp','plates/*.webp','fonts/*.woff2'] for p in w.glob(pattern)}
def inline(m):
 data=base64.b64decode(m[2],validate=True)
 if len(data)<45000:return m[0]
 return emit(names[sha(data)],data,m[1])
s=re.sub(r'data:image/(webp);base64,([A-Za-z0-9+/=]+)',inline,raw.decode())
css=s.split('<style>',1)[1].split('</style>')[0]
css=re.sub(r'(?<![.#\w-])nav(?![\w-])','#atlasNav',css)
css=css.replace('section{border-top:1px solid #cabc97;margin-top:20px}section button{margin:2px}', '#steps section{border-top:1px solid #cabc97;margin-top:20px}#steps section button{margin:2px}')
css+=Path(__file__).with_name('site.css').read_text()
css=css.replace('#rail h1','#rail .atlas-title')
csspath=emit('atlas',css,'css')
engine,js=re.findall(r'<script>(.*?)</script>',s,re.S)
assert engine==(w/'pilot.js').read_text()
# The production CSP permits same-origin fetch. No blob URL or CSP exception.
start=js.index(',base=')+6
svg,length=json.JSONDecoder().raw_decode(js[start:])
assert svg.startswith('<svg') and 'id="relief"' in svg
js=js[:start]+json.dumps(emit('base',svg,'svg'))+js[start+length:]
js=js.replace("URL.createObjectURL(new Blob([base],{type:'image/svg+xml'}))","base")
assert 'baseGeoUrl:base,' in js
engine=engine.replace("fetch(opts.baseGeoUrl).then(r => r.text())","fetch(opts.baseGeoUrl).then(r => {if(!r.ok)throw Error('Atlas SVG '+r.status);return r.text()})").replace("const geoRoot = geoDoc.querySelector('svg');","const geoRoot = geoDoc.querySelector('svg');if(!geoRoot?.querySelector('#relief'))throw Error('Invalid atlas SVG');").replace("e => console.warn('Base geo load failed:', e)","e => window.atlasFailed(e)")
markup=s.split('</style>',1)[1].split('<script>',1)[0].strip()
markup=markup.replace('<nav>','<nav id="atlasNav" aria-label="Управление атласом">').replace('<main id="stage"></main>','<section id="stage" data-map-stage data-map-state="loading" data-atlas-edition="W13" aria-label="Интерактивная карта пути Авраама" aria-busy="true" tabindex="-1"></section>').replace('<h1>','<div class="atlas-title" aria-hidden="true">').replace('</h1>','</div>')
assert 'id="atlasNav"' in markup
js=js.replace("document.querySelector('main')","document.querySelector('#stage')").replace("?.startsWith('data:image/')","?.startsWith('/karty/avraam/atlas-w13/')")
# Let the shared GB runtime own route loading, readiness, failure and skip-link focus.
start=js.index('const data=')+len('const data=')
route,size=json.JSONDecoder().raw_decode(js[start:])
assert route['meta']['id']=='avraam'
routePath=emit('route',js[start:start+size],'json')
js=js[start+size:]
assert js.startswith(',images=')
setup,rest=('const '+js[1:]).split('const map=MapEngine.createMap(main,data,',1)
options,after=rest.split(')\nmap.applyMapTheme',1)
after="map.applyMapTheme"+after
after=after[:after.index("function confirmMap(){")]
js="""window.abrahamAtlasEdition={
 coordinateSpace:{status:'active',mapId:'avraam',family:'ane-core-study',maps:['avraam'],viewBox:'0 0 1900 1430',W0:1900,H0:1430,pad:{x:0,y:0},zoom:{minW:72,maxW:Math.max(2600,1430*document.getElementById('stage').clientWidth/document.getElementById('stage').clientHeight)},kmPerUnit:null,scaleStatus:'uncalibrated'},
 mapOptions(data){
"""+setup+"""
  window.abrahamAtlasEdition.attach=async function(map){
"""+after+"""
   await new Promise((resolve,reject)=>{
    const observer=new MutationObserver(check)
    const timeout=setTimeout(()=>finish(new Error('Atlas relief unavailable')),20000)
    function finish(error){
     clearTimeout(timeout);observer.disconnect()
     if(error)reject(error);else resolve()
    }
    function check(){
     if(main.dataset.mapState==='error')finish(new Error('Atlas base unavailable'))
     else if(main.querySelector('#relief')?.getAttribute('href')===images[chosen])finish()
    }
    observer.observe(main,{subtree:true,attributes:true,childList:true,attributeFilter:['href','data-map-state']})
    check()
   })
   document.getElementById('recovery')?.remove()
  }
  return """+options+"""
 },
 afterCreate({instance}){return window.abrahamAtlasEdition.attach(instance)},
 onError(){document.getElementById('recovery')?.remove()}
}
"""
js=js.replace("};img.src=item.src;zoom(0)",'''};
  img.onerror=()=>{img.alt='Снимок не загрузился. Воспользуйтесь ссылкой «Оригинал» под описанием.'}
  img.src=item.src;zoom(0)''')
# Reserve the full touch area in the placement solver, including on narrow screens.
assert js.count('const height=width*.70')==1
js=js.replace('const height=width*.70','const height=Math.max(44,width*.70)')
assert js.count('for(const width of [Math.round(sizeAt(')==1
js=js.replace('for(const width of [Math.round(sizeAt(', 'for(const candidateWidth of [Math.round(sizeAt(').replace('const height=Math.max(44,width*.70)', 'const width=Math.max(44,candidateWidth),height=Math.max(44,width*.70)')
bundle=emit('atlas',re.sub(r'[ \t]+$','',engine+'\n;'+js,flags=re.M).rstrip()+'\n','js')
# The native component already owns the indexed chapters and no-JS projection.
# Never expose transient loading states or closed controls as verse destinations.
markup=re.sub(r'<section id="recovery">.*?</section>', '<section id="recovery" role="status">Открываем карту…</section>',markup, count=1,flags=re.S)
markup=markup.replace('Бытие 11–25 · Порядок событий.', 'Порядок событий.').replace('Бытие 11–25  ·  <b','<b')
page=component/'AvraamMap.astro'
source=page.read_text()
anchor='<!-- Atlas release · #759 -->'
start=anchor if anchor in source else '<section\n  id="stage"'
assert start in source
before=source.split(start,1)[0].rstrip()
before=before.replace('Self-contained full-screen interactive Abraham map. Loads the shared\n * map-engine.js and delegates route loading/render lifecycle to the shared MapEngine bootstrap.\n * Replaces the old cinematic-only avraam-app.js with free exploration engine.', 'W13 is the selected Atlas edition. See AGENTS.md here before replacing its mount.')
page.write_text(before+'\n'+anchor+'\n'+"""<link rel="stylesheet" href="""+json.dumps(csspath)+""" />
<noscript><style is:inline>#atlasNav,#rail,#journey,#stage,#recovery,.map-document>footer{display:none}</style></noscript>
"""+markup+"""
<script is:inline>
  window.atlasFailed=function(error){
    const stage=document.getElementById('stage')
    if(!stage || stage.dataset.mapState==='error')return
    document.getElementById('recovery')?.remove()
    window.GBMapRuntime.renderFailure(stage,{title:'Карта пути Авраама временно недоступна'})
    console.error('[avraam]',error)
  }
</script>
<script is:inline src="""+json.dumps(bundle)+""" onerror="window.atlasFailed(event)"></script>
<script is:inline>
  if (window.GBMapRuntime && typeof window.GBMapRuntime.bootEngineRoute === 'function') {
    if (window.abrahamAtlasEdition) {
      window.GBMapRuntime.bootEngineRoute({
        ...window.abrahamAtlasEdition,
        container: '#stage',
        routeUrl: '"""+routePath+"""',
        errorTitle: 'Карта пути Авраама временно недоступна',
        logLabel: 'avraam'
      })
    } else {
      window.atlasFailed(new Error('Atlas release unavailable'))
    }
  }
</script>
</main>
""")
(assets/'integrity.json').write_text(json.dumps(files,indent=2,sort_keys=True)+'\n')
print(len(files),bundle,csspath)
head=component/'AvraamPageHead.astro'
head.write_text(head.read_text().replace('<link rel="preload" href="route.json" as="fetch" type="application/json" />\n',''))
