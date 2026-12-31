function mountCollection({main,camera,items,places,openPlace,fly,menu,map,tray,area,sites,artwork}){
 const get=id=>document.getElementById(id)
 const index=new Map(places.map(p=>[p.id,p]))
 const dialog=document.createElement('dialog')
 dialog.id='collection';dialog.setAttribute('aria-labelledby','galleryTitle')
 dialog.innerHTML='<header><button id="shelf">‹ Все сюжеты</button><button id="dismiss" aria-label="Закрыть музей">×</button></header><div id="readingPane"></div>'
 document.body.append(dialog)
 const pane=get('readingPane')
 let bookmark=null
 const photos=createAlbum(index,images[7],(id,back)=>{
  bookmark={id,back}
  if(dialog.open)dialog.close()
  restore.hidden=true
  setClean(false)
  revealLayers(id)
  openPlace(id)
 })
 const keys=[...new Set(items.map(x=>x.group))]
 const enabled=new Set(keys)
 const layer=document.createElement('div')
 layer.id='illuminations';main.append(layer)
 const stroke=document.createElementNS('http://www.w3.org/2000/svg','svg')
 stroke.setAttribute('aria-hidden','true');layer.append(stroke)
 let illustrations=true,clean=false,selected=null,frame,settle
 const restore=document.createElement('button')
 restore.id='restoreFrame';restore.textContent='‹ Прежний вид';restore.hidden=true
 main.append(restore)
 function remember(i){
  const {x,y,width,height}=camera.viewBox.baseVal
  const step=current,alt=tray.hidden?null:[target.value,reading.selectedIndex]
  const layers=map.layers,groups=[...enabled],wasIllustrated=illustrations
  const story=main.dataset.activeStory,region=area.selectedIndex,previous=selected
  const full=region===0&&story==="main"&&step<0&&!alt&&Math.abs(width-Math.max(1900,1430*main.clientWidth/main.clientHeight))<1
  restore.hidden=false
  restore.onclick=()=>{
   restore.hidden=true
   closeDossier()
   if(story&&story!==main.dataset.activeStory)map.setStory(story)
   enabled.clear();groups.forEach(k=>enabled.add(k));setIllustrations(wasIllustrated)
   if(step>=0)travel(step)
   else if(alt){compare(alt[0]);reading.selectedIndex=alt[1];drawReading()}
   for(const [key,value] of Object.entries(layers))if(map.layers[key]!==value)map.setLayerEnabled(key,value,false)
   selected=previous;area.selectedIndex=region
   if(full)map.flyTo(950,715,Math.max(1900,1430*main.clientWidth/main.clientHeight),0)
   else map.flyTo(x+width/2,y+height/2,width,0)
   inspect(i);get('reveal').focus();schedule()
  }
 }
 for(const el of [area,sites,get('begin'),get('steps'),get('chapters'),get('versions'),get('finder')]){
  el.addEventListener(el.tagName==='SELECT'?'change':'click',()=>{restore.hidden=true})
 }
 // Clip the whole segment against both slabs of a padded rectangular obstacle.
 function intersects([[x,y],[u,v]],box){
  let lo=0,hi=1
  for(const [a,d,min,max] of [[x,u-x,box.l-1,box.r+1],[y,v-y,box.t-1,box.b+1]]){
   if(Math.abs(d)<1e-8){if(a<min||a>max)return false;continue}
   const l=(min-a)/d,r=(max-a)/d
   lo=Math.max(lo,Math.min(l,r));hi=Math.min(hi,Math.max(l,r))
   if(lo>hi)return false
  }
  return true
 }
 const note=document.createElement('button')
 note.id='fieldNote';note.hidden=true;layer.append(note)
 function caption(i,r,w,h,obstacles,leaders,avoid){
  const it=items[i]
  if(note.dataset.place!==it.id){
   note.dataset.place=it.id
   note.innerHTML=it.title+'<span>'+it.era+'</span><small>Описание и источник ›</small>'
   note.onclick=()=>inspect(i)
  }
  note.style.width=Math.min(240,w-20)+'px'
  note.hidden=false
  const W=note.offsetWidth,H=note.offsetHeight,x=(r.l+r.r-W)/2,y=(r.t+r.b-H)/2
  for(const [left,t] of [[x,r.b+6],[x,r.t-H-6],[r.r+7,y],[r.l-W-7,y]]){
   const l=Math.max(6,Math.min(w-W-6,left))
   const a={l,t,r:l+W,b:t+H}
   if(t<6||t+H>h-6||obstacles.some(b=>avoid(a,b))||leaders.some(s=>intersects(s,a)))continue
   note.style.left=l+'px';note.style.top=t+'px';obstacles.push(a)
   return
  }
  note.hidden=true
 }
 const glyphs=items.map((it,i)=>{
  const button=document.createElement('button')
  button.hidden=true;button.className='etch';button.dataset.site=it.id
  button.title=it.town+' · '+it.title
  button.setAttribute('aria-label',button.title)
  button.innerHTML=it.svg
  button.onclick=()=>inspect(i)
  layer.append(button)
  return button
 })
 function show(){
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0;get('galleryTitle').focus({preventScroll:true})
 }
 function setIllustrations(value){
  illustrations=value
  main.classList.toggle("no-etchings",!value)
 }
 function setClean(value){
  if(value){endJourney();leaveComparison();closeDossier();restore.hidden=true;selected=null}
  clean=value;main.classList.toggle('bare',clean);document.body.classList.toggle('bare-mode',clean)
  menu.textContent=clean?'Музей +':'Музей'
  layout()
 }
 function research(id){
  get('shelf').hidden=false
  readingRoom(pane,id,key=>{dialog.close();restore.hidden=true;setClean(false);openPlace(key)})
  show()
 }
 function shelf(){
  get('shelf').hidden=true
  pane.innerHTML='<h2 id="galleryTitle" tabindex="-1">Музей на карте</h2><p>Десять сюжетов разных эпох. Рисунки условны и показаны вне масштаба. В досье города рисунок открывает музейный очерк. Выключите миниатюры, чтобы оставить города и подписи.</p><div id="filters"></div><button id="archiveLink">Архив исследований　·　40 источников →</button><div id="cabinet"></div>'
  photos(pane)
  get('archiveLink').onclick=()=>research()
  const filters=get('filters')
  function choice(name,on,change){
   const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',String(on))
   b.onclick=()=>{change();if(!dialog.open)return;shelf();[...get('filters').children].find(x=>x.textContent===name)?.focus()}
   filters.append(b)
  }
  choice('Только география',clean,()=>{setClean(!clean);dialog.close()})
  for(const key of keys)choice(key,!clean&&enabled.has(key),()=>{
   if(clean){enabled.clear();enabled.add(key)}
   else if(enabled.has(key))enabled.delete(key);else enabled.add(key)
   setClean(false)
  })
  choice('Миниатюры на карте',illustrations,()=>{
   setIllustrations(!illustrations)
   layout()
  })
  items.forEach((it,i)=>{
   const b=document.createElement('button')
   b.innerHTML=it.svg+'<span><small>'+it.town+'</small>'+it.title+'</span>'
   b.onclick=()=>inspect(i);get('cabinet').append(b)
  })
  show()
 }
 function inspect(i){
  const it=items[i]
  get('shelf').hidden=false
  pane.innerHTML='<div class="exhibit"><div class="plate">'+it.svg+'<small>Авторская иллюстрация · '+(i+1)+' / '+items.length+'</small></div><div><div class="rubric">'+it.group+'　/　'+it.town+'</div><h2 tabindex="-1" id="galleryTitle">'+it.title+'</h2><strong>'+it.era+'</strong><p>'+it.text+'</p><p class="limits">'+it.limit+'</p><p class="refs">'+it.ref+'<br><a target="_blank" rel="noopener noreferrer" href="'+it.url+'">'+it.author+' ↗</a></p></div></div><div class="museumActions"><button id="backward" aria-label="Предыдущий сюжет">‹</button><button id="reveal">На карте</button><button id="dossier">Досье</button><button id="forward" aria-label="Следующий сюжет">›</button></div>'
  if(corpus.rows.some(s=>s.places.includes(it.id))){
   const link=document.createElement('button');link.textContent='Исследования'
   link.onclick=()=>research(it.id);get('forward').before(link)
  }
  photos(pane.querySelector('.plate'),it.id)
  get('backward').onclick=()=>inspect((i+items.length-1)%items.length)
  get('forward').onclick=()=>inspect((i+1)%items.length)
  const marker=main.querySelector('#me-markers [data-place-id="'+it.id+'"]')
  if(marker?.dataset.meLayerHidden==='1')get('reveal').textContent='Включить слой и показать'
  get('reveal').onclick=()=>{remember(i);dialog.close();selected=it.id;setIllustrations(true);enabled.add(it.group);setClean(false);fly(index.get(it.id));revealLayers(it.id);schedule()}
  get('dossier').onclick=()=>{dialog.close();setClean(false);openPlace(it.id)}
  show()
 }
 menu.onclick=()=>clean?setClean(false):shelf()
 get('shelf').onclick=shelf;get('dismiss').onclick=()=>dialog.close()
 function revealLayers(id){
  const node=main.querySelector('#me-markers [data-place-id="'+id+'"]')
  if(!node||node.dataset.meLayerHidden!=='1')return
  const required=(node.dataset.layerAll||'').split(' ')
  const extra=(node.dataset.layerAny||'').split(' ').filter(Boolean)
  const off=k=>main.querySelector('.me-layers__row[data-layer-id="'+k+'"] [aria-pressed=false]')
  for(const k of required)if(off(k))map.setLayerEnabled(k,true,false)
  if(extra.length&&extra.every(off))map.setLayerEnabled(extra[0],true,false)
 }
 // The dossier owns the selected illustration while the canvas is inert.
 main.addEventListener('atlas:tab',({detail:{tab,id,content}})=>{
  if(tab!=='story'||clean)return
  photos(content,id)
  if(bookmark?.id===id){
   const link=document.createElement('button')
   link.className='toFolio';link.textContent='‹ Вернуться к изображению'
   link.onclick=bookmark.back
   content.prepend(link)
  }
  if(!illustrations)return
  const i=items.findIndex(it=>it.id===id&&enabled.has(it.group))
  if(i<0)return
  const it=items[i],button=document.createElement('button')
  button.type='button';button.className='cameo'
  button.innerHTML=it.svg+'<span><small>МУЗЕЙ　/　'+it.town+'</small>'+it.title+'</span><b aria-hidden="true">›</b>'
  button.onclick=()=>inspect(i)
  content.prepend(button)
 })
 const preferred={ur:[-1,1],babylon:[1,-1],mari:[-1,1],harran:[1,-1],shechem:[-1,0],dan:[-1,-1],beersheba:[-1,1],hebron:[1,1],kadesh:[-1,-1],gerar:[-1,-1]}
 let anchor=null,stopTimer
 const sizeAt=(zoom,small)=>Math.min(small?86:135,Math.max(34,(small?61:76)*Math.sqrt(zoom)))
 // Reproject the last solved frame during camera motion. Repack once at rest.
 function track(){
  if(!anchor||clean)return
  const m=camera.getScreenCTM(),box=main.getBoundingClientRect()
  if(!m?.a)return
  layer.dataset.moving='1'
  const k=m.a/anchor.a
  const tx=m.e-box.left-k*anchor.e,ty=m.f-box.top-k*anchor.f
  const ratio=sizeAt(m.a,box.width<600)/sizeAt(anchor.a,box.width<600)
  for(const part of anchor.parts){
   const {node,x,y,distance}=part
   const scale=part.zoom=Math.min(ratio,(box.width<600?96:132)/distance)
   node.style.transformOrigin='0 0'
   node.style.transform='translate('+(tx+x*(k-scale)+(scale-1)*parseFloat(node.style.left))+'px,'+(ty+y*(k-scale)+(scale-1)*parseFloat(node.style.top))+'px) scale('+scale+')'
  }
  for(let i=0;i<anchor.parts.length;i++){
   const {x,y,zoom:scale}=anchor.parts[i]
   const transform='matrix('+[scale,0,0,scale,tx+x*(k-scale),ty+y*(k-scale)].join(' ')+')'
   for(const j of [2*i,2*i+1])stroke.children[j]?.setAttribute('transform',transform)
  }
  if(document.activeElement!==note)note.style.visibility='hidden'
  clearTimeout(stopTimer);stopTimer=setTimeout(()=>{delete layer.dataset.moving;layout()},110)
 }
 function layout(){
  if(layer.dataset.moving)return
  stroke.style.visibility='';note.style.visibility=''

  const m=camera.getScreenCTM(),box=main.getBoundingClientRect()
  if(!m?.a)return
  const w=box.width,h=box.height,small=w<600,overview=m.a<.81
  anchor={a:m.a,e:m.e-box.left,f:m.f-box.top,parts:[]}
  const occupied=[],avoid=(a,b)=>a.l<b.r+3&&b.l<a.r+3&&a.t<b.b+3&&b.t<a.b+3
  const crosses=(u,v)=>{const a=u[0],b=u[1],c=v[0],d=v[1];const side=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0}
  const entries=[],leaders=[]
  if(illustrations&&!clean&&!main.querySelector('.me-panel--open')&&tray.hidden){
   for(const el of main.querySelectorAll('.me-place-label,.me-marker-dot,#me-waypoints circle,#me-waypoints text,.geo,.script,.seaName,#rose,.me-header,.me-zoom,.me-layers,#restoreFrame,#reader,#ruler')){
    if(!el.checkVisibility({opacityProperty:true,visibilityProperty:true})||el.closest('[data-me-layer-hidden="1"]')||(!el.matches('.me-marker-dot,#me-waypoints circle')&&el.closest('[data-label-declutter=hidden]')))continue
    const a=el.getBoundingClientRect()
    if(a.width&&a.height)occupied.push({pin:el.matches('.me-marker-dot')?el.closest('[data-place-id]')?.dataset.placeId:null,l:a.left-box.left,t:a.top-box.top,r:a.right-box.left,b:a.bottom-box.top})
   }
   for(const [i,it] of items.entries()){
    if(!enabled.has(it.group))continue
    const p=index.get(it.id),node=main.querySelector('#me-markers [data-place-id="'+it.id+'"]')
    if(!node||node.dataset.storyActive==='0'||!node.checkVisibility({opacityProperty:true,visibilityProperty:true})||node.closest('[data-me-layer-hidden="1"]'))continue
    const x=m.a*p.x+m.e-box.left,y=m.d*p.y+m.f-box.top
    if(x<4||x>w-4||y<5||y>h-4)continue
    const focus=it.id===main.dataset.travel||it.id===selected
    entries.push({i,it,x,y,focus})
   }
  }
  entries.sort((a,b)=>Number(b.focus)-Number(a.focus)||Number(b.it.id===selected)-Number(a.it.id===selected)||a.i-b.i)
  let captionPlaced=false
  const visible=new Set()
  for(const {it,x,y,i,focus} of entries){
   if(visible.size>=(small?4:overview?7:8))break
   const [u,v]=preferred[it.id]||[1,-1]
   const dirs=[[u,v],[u,-v],[-u,v],[-u,-v],[0,-1],[0,1],[1,0],[-1,0],[-1,1],[1,-1]]
   for(const radius of [1.32,1.66,2.1]){
    for(const [a,b] of [[u,v],[u,-v],[-u,v],[-u,-v],[0,-1],[0,1],[1,0],[-1,0],[-1,1],[1,-1],[-1,-1],[1,1]]){
     dirs.push([a*radius,b*radius])
    }
   }
   if(focus)for(let k=0;k<24;k++)dirs.push([Math.cos(k*Math.PI/12)*1.75,Math.sin(k*Math.PI/12)*1.75])
   const retained=glyphs[i].slotOffset
   if(retained)dirs.unshift(retained)
   let found=false
   for(const width of [Math.round(sizeAt(m.a,small)*(focus?1.12:1)),Math.round(Math.min(small?54:64,sizeAt(m.a,small)*.85))]){
    const height=width*.70
    for(const [dx,dy] of dirs){
     const cx=x+dx*(width*.52+11),cy=y+dy*(height*.49+10)
     const a={l:cx-width/2,r:cx+width/2,t:cy-height/2,b:cy+height/2}
     if(a.l<4||a.r>w-4||a.t<4||a.b>h-4||occupied.some(b=>avoid(a,b)))continue
     const line=[[x,y],[cx,cy]]
     if(leaders.some(s=>crosses(line,s)))continue
     const dist=Math.hypot(cx-x,cy-y)
     if(dist>(small?96:132))continue
     const start=[x+(cx-x)*9/dist,y+(cy-y)*9/dist]
     const leader=[start,[cx,cy]]
     if(leaders.some(s=>intersects(s,a))||occupied.some(b=>b.pin!==it.id&&intersects(leader,b)))continue
     const b=glyphs[i]
     b.style.cssText='width:'+width+'px;height:'+height+'px;left:'+a.l+'px;top:'+a.t+'px'
     b.slotOffset=[dx,dy];anchor.parts.push({node:b,x,y,distance:dist})
     b.classList.toggle('featured',focus);b.hidden=false
     visible.add(i);occupied.push(a);leaders.push(line)
     if(it.id===selected&&!restore.hidden){caption(i,a,w,h,occupied,leaders,avoid);captionPlaced=!note.hidden}
     found=true;break
    }
    if(found)break
   }
  }
  if(!captionPlaced)note.hidden=true
  glyphs.forEach((b,i)=>{if(!visible.has(i))b.hidden=true})
  stroke.innerHTML=leaders.map(([[x,y],[cx,cy]])=>{
   const d=Math.hypot(cx-x,cy-y),seg='M'+(x+(cx-x)*9/d)+' '+(y+(cy-y)*9/d)+' L'+(x+(cx-x)*.67)+' '+(y+(cy-y)*.67)
   return '<path d="'+seg+'" stroke="#fff4d8" stroke-width="2.8"/><path d="'+seg+'" stroke="#713e28" stroke-width="1.15"/>'
  }).join('')
 }
 function schedule(){
  cancelAnimationFrame(frame);frame=requestAnimationFrame(layout)
  clearTimeout(settle);settle=setTimeout(layout,240)
 }
 const obs=new MutationObserver(schedule)
 new MutationObserver(track).observe(camera,{attributes:true,attributeFilter:['viewBox']})
 obs.observe(main.querySelector('.me-panel'),{attributes:true,attributeFilter:['class']})
 obs.observe(main.querySelector('.me-layers'),{subtree:true,attributes:true,attributeFilter:['aria-pressed','class']})
 obs.observe(tray,{attributes:true,attributeFilter:['hidden']})
 new ResizeObserver(schedule).observe(main)
 document.fonts.ready.then(schedule)
 main.addEventListener('click',e=>{if(!layer.contains(e.target)&&e.target!==restore){selected=null;schedule()}})
 main.addEventListener('click',e=>{if(e.target.closest('.me-story-chip,[data-zoom=reset],[data-place-id]'))restore.hidden=true})
 for(const el of [artwork,area,sites])el.addEventListener('change',schedule)
 for(const el of [get('begin'),get('chapters'),get('versions')]){
  el.addEventListener('click',()=>{selected=null;if(clean)setClean(false);schedule()})
 }
 sites.addEventListener('input',()=>{selected=null;if(clean&&sites.value==='versions')setClean(false)})
 window.addEventListener('beforeprint',layout)
 schedule()
 return {setClean,schedule,inspect,revealLayers}
}
const collection=mountCollection({main,camera,map,tray,area,sites,artwork,items:@@ITEMS,places:data.places,menu:document.querySelector('#museum'),
 openPlace:id=>{endJourney();leaveComparison();map.open(id)},
 fly:p=>{closeDossier();leaveComparison();endJourney();if(main.dataset.activeStory!=='main')map.setStory('main');area.selectedIndex=5;map.flyTo(p.x,p.y,Math.max(main.clientWidth<600?105:158,117*main.clientWidth/main.clientHeight),460)}
})

