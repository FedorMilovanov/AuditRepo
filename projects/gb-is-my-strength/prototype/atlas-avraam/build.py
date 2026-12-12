from originals import plates
from pathlib import Path as P
import json,re,base64,io,math,hashlib
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter
def read(p):return P(p).read_text()
def js(x):return json.dumps(x,ensure_ascii=False).replace('</','<\\/')
m=json.loads(read('control.json'))
r=json.loads(read('route.json'))
from integrity import verified,verify_terrain
verify_terrain()
reg=verified(P('registry.json').read_bytes())
assert len(m["records"])==22
assert len(reg)==len(r['places'])==22
for a,b,c in zip(m['records'],reg,r['places']):
 assert a['id']==c['id'] and a['placeId']==b['id']
 c['reviewHold']=bool(b.get('needsReview') or 'review-hold:' in (b.get('notes') or ''))
 g=b.get('geo') or b['identifications'][0]
 x=(g['lng']-27)*1900/23;y=(41.2-g['lat'])*1900/23/math.cos(math.radians(33))
 assert abs(x-a['projected']['x'])<1e-6 and abs(y-a['projected']['y'])<1e-6
 if a['type']=='region':
  del c['x'],c['y'];c['renderSinglePoint']=False
 else:c.update(x=x,y=y)
 c.pop('leader',None)
 c['overviewLabel']=c['id'] in ['damascus','harran','mari','babylon','shechem','beersheba']
 c['labelAnchor']='w' if a['id'] in ['urfa','bethel','hebron','gerar','dan','lahairoi','beersheba'] else 'e'
 if c['type']=='ctx':
  ctx=next(q for q in r['ctx'] if q['n']==c['name'])
  c.update(story='<p>'+ctx['d']+'</p>',he=ctx['he'],he_deep=c['lex']['note'],id2=ctx['per'])
 if c['id']=='paran-region':c.update(story=g['argument'],he=b['names']['he'],id2='Быт 21:21')

 if c['id']=='sodom':c['name']='Содом · кандидат'
 if b.get('identifications'):
  c['dispute']=(c.get('dispute') or '')+'<h4>Локализации в реестре GB</h4>'+''.join('<p>'+q['label']+' · '+dict(consensus='согласованная',primary='основная версия',candidate='кандидат',alternative='альтернатива',minor='малораспространённая версия',rejected='отклонена').get(q['status'],q['status'])+(' · погрешность до %g км'%(q['accuracyMeters']/1000) if q.get('accuracyMeters') else '')+'</p>' for q in b['identifications'])
 if a['type']!='region' and len(b.get('identifications',[]))>1:
  c['readings']=[{k:q[k] for k in ('label','lat','lng','status','accuracyMeters','sources') if k in q} for q in b['identifications'] if q['status']!='rejected']
r['backgroundReading']=[{k:x[k] for k in ('n','d','per')} for x in r['ctx']]
for k in ['ctx','route_via','overlays','places_index','ctx_index','stages_index']:r.pop(k,None)
r['ctx']=[]
for stage in r['stages']:stage.update(paths=[],geometryPending=True,km='');stage.pop('cam',None)
for s,v in zip(r['stories'],[[950,715,1900],[1110,715,1490],[696,953,320],[749,814,518],[653,978,344]]):
 s.update(viewport=v,cam=v)
r['meta'].update(id='abraham-study',subtitle='Бытие 11–25  ·  Географический этюд',viewport_init=dict(cx=950,cy=715,w=1900),mobile_viewport_init=dict(cx=695,cy=897,w=455),mobile_story_viewports={},mobile_story_min_widths={})
r['meta'].pop('coord_system',None)
from hydro import svg_water
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1900 1430"><image />'+svg_water()+'</svg>' 
def tile(name):
 return ['data:image/webp;base64,'+base64.b64encode(P(name+str(i)+'.webp').read_bytes()).decode() for i in range(8)]
imgs=tile('all')
local=tile('local')
scale=m['projection']['unitsPerDegreeLatitude']
bounds=((33.4-27)*1900/23,(41.2-34.4)*scale,4*1900/23,5.1*scale)
layers='<image width="1900" height="1430" id="relief" preserveAspectRatio="none"/><image id="detailDem" x="%f" y="%f" width="%f" height="%f" preserveAspectRatio="none"/>'%bounds
svg=svg.replace('<image />',layers)
assert 'id="detailDem"' in svg
labels=[('АНАТОЛИЯ',476,200,-7,26),('СРЕДИЗЕМНОЕ МОРЕ',235,637,-10,24),('МЕСОПОТАМИЯ',1345,490,28,25),('ЗАГРОС',1650,490,49,22),('АРАВИЙСКАЯ ПУСТЫНЯ',1185,1180,0,24),('ЕГИПЕТ',252,1150,0,27),('СИНАЙ',552,1152,-10,21),('ХАНААН',677,884,-80,16),('Евфрат',1226,717,28,21),('Тигр',1397,642,62,21),('Нил',348,1250,-87,20),('Сур',488,1065,0,12),('Фаран',647,1116,0,12),('Хова ?',839,680,0,12)]
labels += [('КИПР',519,563,-15,13),('ЛИВАН',719,725,-69,14),('НЕГЕВ',627,1013,-8,12),('Иордан',727,870,-88,10),None,None,None,None,('ТАВР',704,332,-12,18),('СИРИЙСКАЯ ПУСТЫНЯ',1041,861,20,19),('Дельта Нила',334,1011,0,13)]
a=''
for j,label in enumerate(labels):
 if not label:continue
 n,x,y,ang,size=label

 a+=f'<text class="geo g{j}" text-anchor="middle" transform="translate({x} {y}) rotate({ang})" font-size="{size}" letter-spacing="{size*.14 if j<8 else .8}">{n}</text>'
grid=''.join(f'<path d="M{(x-27)*1900/23},0v1430"/>' for x in range(30,50,5))+''.join(f'<path d="M0,{(41.2-y)*98.49957636}h1900"/>' for y in range(30,41,5))
q=next(b for b in reg if b['id']=='sodom')['identifications'][0]
radius=q['accuracyMeters']/1000
cx=(q['lng']-27)*1900/23;cy=(41.2-q['lat'])*scale
rx=radius/111.32/math.cos(math.radians(q['lat']))*1900/23
ry=radius/110.87*scale
a+=f'<ellipse id="sodomRange" cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#9e3f2422" stroke="#9e3f24" stroke-dasharray="4 3" stroke-width="1.8" vector-effect="non-scaling-stroke"><title>Ориентировочная погрешность локализации {radius:g} км</title></ellipse>'
from lettering import lettering,seas
svg=svg.replace('</svg>',lettering()+seas()+f'<g id="graticule" stroke="#674a29" stroke-width="1" opacity=".21">{grid}</g>{a}</svg>')
from study import enrich
import subprocess
enrich(r)
from readings import revise
revise(r)
for file,key in [('engine.js','engine'),('route.json','candidate'),('archaeology.json','archaeology'),('provenance.json','provenance'),('projection.mjs','projection')]:
    raw=P(file).read_bytes()
    if hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()!=json.loads(read('baseline.json'))[key]:
        raise ValueError('Unexpected GB input: '+file)
eng=subprocess.run(['patch','--batch','--fuzz=0','-s','-o','-', 'engine.js','engine-study.patch'],capture_output=True,check=True).stdout.decode()
P('pilot.js').write_text(eng)
from profiles import sections
from museum import exhibits
from typefaces import css
pairs,transects=sections(r,reg)
P('Abraham.html').write_text(read('template.html').replace('@@READING',''.join('<li>'+s['t']+' · '+s['r']+'</li>' for s in r['stages'])).replace('@@LOOKUP',read('lookup.js')).replace('@@PROFILE',read('profile.js')+'\n'+read('duet.js').replace('@@TRANSECTS',js(transects))).replace('@@PAIRS',js(pairs)).replace('@@STYLE',css()+read('atlas.css')+read('museum.css')+read('duet.css')+read('folio.css')).replace('@@MUSEUM',(read('margins.js')+'\n'+read('folio.js').replace('@@ORIGINALS',js(plates()))+'\n'+read('library.js')+'\n'+read('museum.js')).replace('@@ITEMS',js(exhibits(r)))).replace('@@SHELL',read('atlas.js')+'\n'+read('versions.js')).replace('@@JOURNEY',read('journey.js')+'\n'+read('frieze.js')).replace('@@ENGINE',eng) .replace('@@CORPUS',js(json.loads(subprocess.check_output(['node','corpus.mjs'])))).replace('@@DATA',js(r)).replace('@@SVG',js(svg)).replace('@@IMG',js(imgs)).replace('@@LOCAL',js(local)))
