function mountCollection({main,camera,items,places,openPlace,fly,menu,map,tray,area,sites,artwork}){
 const get=id=>document.getElementById(id)
 const index=new Map(places.map(p=>[p.id,p]))
 const dialog=document.createElement('dialog')
 dialog.id='collection';dialog.setAttribute('aria-labelledby','galleryTitle')
 dialog.innerHTML='<header><button id="shelf">‹ Все сюжеты</button><button id="dismiss" aria-label="Закрыть музей">×</button></header><div id="readingPane"></div>'
 document.body.append(dialog)
 const pane=get('readingPane')
 const keys=[...new Set(items.map(x=>x.group))]
 const enabled=new Set(keys)
 const layer=document.createElement('div')
 layer.id='illuminations';main.append(layer)
 const stroke=document.createElementNS('http://www.w3.org/2000/svg','svg')
 stroke.setAttribute('aria-hidden','true');layer.append(stroke)
 let clean=false,selected=null,frame,settle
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
 function setClean(value){
  clean=value;main.classList.toggle('bare',clean);document.body.classList.toggle('bare-mode',clean)
  menu.textContent=clean?'Музей +':'Музей'
  layout()
 }
 function shelf(){
  get('shelf').hidden=true
  pane.innerHTML='<h2 id="galleryTitle" tabindex="-1">Музей на карте</h2><p>Десять сюжетов разных эпох. Рисунки условны и показаны вне масштаба. Приблизьте карту, чтобы увидеть больше.</p><div id="filters"></div><div id="cabinet"></div>'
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
  get('backward').onclick=()=>inspect((i+items.length-1)%items.length)
  get('forward').onclick=()=>inspect((i+1)%items.length)
  const marker=main.querySelector('#me-markers [data-place-id="'+it.id+'"]')
  if(marker?.dataset.meLayerHidden==='1')get('reveal').textContent='Включить слой и показать'
  get('reveal').onclick=()=>{dialog.close();selected=it.id;enabled.add(it.group);setClean(false);fly(index.get(it.id));revealLayers(it.id);schedule()}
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
 const preferred={ur:[-1,1],babylon:[1,-1],mari:[-1,1],harran:[1,-1],shechem:[-1,0],dan:[-1,-1],beersheba:[-1,1],hebron:[1,1],kadesh:[-1,-1],gerar:[-1,-1]}
 function layout(){
  const m=camera.getScreenCTM(),box=main.getBoundingClientRect()
  if(!m?.a)return
  const w=box.width,h=box.height,small=w<600,overview=m.a<.81
  const occupied=[],avoid=(a,b)=>a.l<b.r+3&&b.l<a.r+3&&a.t<b.b+3&&b.t<a.b+3
  const crosses=(u,v)=>{const a=u[0],b=u[1],c=v[0],d=v[1];const side=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0}
  const entries=[],leaders=[]
  if(!clean&&!main.querySelector('.me-panel--open')&&tray.hidden){
   for(const el of main.querySelectorAll('.me-place-label,.me-marker-dot,#me-waypoints circle,#me-waypoints text,.geo,.script,#rose,.me-header,.me-zoom,.me-layers,#reader')){
    if(!el.checkVisibility({opacityProperty:true,visibilityProperty:true})||el.closest('[data-me-layer-hidden="1"]')||(!el.matches('.me-marker-dot,#me-waypoints circle')&&el.closest('[data-label-declutter=hidden]')))continue
    const a=el.getBoundingClientRect()
    if(a.width&&a.height)occupied.push({l:a.left-box.left,t:a.top-box.top,r:a.right-box.left,b:a.bottom-box.top})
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
  entries.sort((a,b)=>Number(b.focus)-Number(a.focus))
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
   let found=false
   for(const width of [Math.round((small?66:overview?86:104)*(focus?1.18:1)),small?54:64]){
    const height=width*.70
    for(const [dx,dy] of dirs){
     const cx=x+dx*(width*.52+11),cy=y+dy*(height*.49+10)
     const a={l:cx-width/2,r:cx+width/2,t:cy-height/2,b:cy+height/2}
     if(a.l<4||a.r>w-4||a.t<4||a.b>h-4||occupied.some(b=>avoid(a,b)))continue
     const line=[[x,y],[cx,cy]]
     if(leaders.some(s=>crosses(line,s)))continue
     const dist=Math.hypot(cx-x,cy-y)
     if(dist>(small?96:132))continue
     let blocked=false
     for(let step=9;step<dist-2;step+=3){
      const X=x+(cx-x)*step/dist,Y=y+(cy-y)*step/dist
      if(occupied.some(b=>X>b.l-1&&X<b.r+1&&Y>b.t-1&&Y<b.b+1)){blocked=true;break}
     }
     if(blocked)continue
     const b=glyphs[i]
     b.style.cssText='width:'+width+'px;height:'+height+'px;left:'+a.l+'px;top:'+a.t+'px'
     b.classList.toggle('featured',focus);b.hidden=false
     visible.add(i);occupied.push(a);leaders.push(line);for(let t=.15;t<.9;t+=.1){const X=x+(cx-x)*t,Y=y+(cy-y)*t;occupied.push({l:X-1,r:X+1,t:Y-1,b:Y+1})}
     found=true;break
    }
    if(found)break
   }
  }
  glyphs.forEach((b,i)=>{if(!visible.has(i))b.hidden=true})
  stroke.innerHTML=leaders.map(([[x,y],[cx,cy]])=>{
   const d=Math.hypot(cx-x,cy-y),seg='M'+(x+(cx-x)*7/d)+' '+(y+(cy-y)*7/d)+' L'+(x+(cx-x)*.67)+' '+(y+(cy-y)*.67)
   return '<path d="'+seg+'" stroke="#fff4d8" stroke-width="2.8"/><path d="'+seg+'" stroke="#713e28" stroke-width="1.15"/>'
  }).join('')
 }
 function schedule(){
  cancelAnimationFrame(frame);frame=requestAnimationFrame(layout)
  clearTimeout(settle);settle=setTimeout(layout,240)
 }
 const obs=new MutationObserver(schedule)
 obs.observe(camera,{attributes:true,attributeFilter:['viewBox']})
 obs.observe(main.querySelector('.me-panel'),{attributes:true,attributeFilter:['class']})
 obs.observe(main.querySelector('.me-layers'),{subtree:true,attributes:true,attributeFilter:['aria-pressed','class']})
 obs.observe(tray,{attributes:true,attributeFilter:['hidden']})
 new ResizeObserver(schedule).observe(main)
 document.fonts.ready.then(schedule)
 main.addEventListener('click',e=>{if(!layer.contains(e.target)){selected=null;schedule()}})
 for(const el of [artwork,area,sites])el.addEventListener('change',schedule)
 for(const el of [get('begin'),get('chapters'),get('steps'),sites,get('versions')]){
  el.addEventListener(el===sites?'change':'click',()=>{selected=null;if(clean)setClean(false);schedule()})
 }
 window.addEventListener('beforeprint',layout)
 schedule()
 return {setClean,schedule,inspect,revealLayers}
}
const collection=mountCollection({main,camera,map,tray,area,sites,artwork,items:@@ITEMS,places:data.places,menu:document.querySelector('#museum'),
 openPlace:id=>{endJourney();leaveComparison();map.open(id)},
 fly:p=>{map.close();leaveComparison();endJourney();if(main.dataset.activeStory!=='main')map.setStory('main');area.selectedIndex=5;map.flyTo(p.x,p.y,Math.max(main.clientWidth<600?105:158,117*main.clientWidth/main.clientHeight),460)}
})

