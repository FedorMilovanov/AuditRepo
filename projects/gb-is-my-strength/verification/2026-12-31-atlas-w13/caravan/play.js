// The map stays in the W13 instance. Only the terrain selector is used.
// Timeline positions belong to the illustration, never to the geographic layer.
function mountBook(grids) {
 const el=id=>document.getElementById(id)
 const leaves=[
   ['ur','Ур','Из Ура','Бытие 11:31','Ур · южная версия','Фарра берёт с собой сына Аврама, невестку Сару и внука Лота. Они покидают Ур Халдейский, чтобы идти в землю Ханаанскую.'],
   ['view-middle','Евфрат','У Евфрата','География','Средний Евфрат','Среди сухих холмов тянется речная долина. Если семья вышла из южного Ура, она могла идти вдоль Евфрата. Промежуточные стоянки в Бытии не названы.'],
   ['harran','Харран','Из Харрана','Бытие 11:32 · 12:4–5','Харран','В Харране умирает Фарра. По слову Господа Аврам отправляется дальше вместе с Сарой и Лотом. Авраму семьдесят пять лет.'],
   ['view-bekaa','Бекаа','Между хребтами','География','Долина Бекаа','Между Ливаном и Антиливаном лежит длинная долина. Так выглядит один из горных проходов Леванта. Писание не уточняет, каким путём Аврам вошёл в Ханаан.'],
   ['samaria','Сихем','К дубраве Море','Бытие 12:6–7','Сихем и Иордан','Аврам доходит до Сихема, до дубравы Море. Господь является ему и обещает отдать эту землю его потомству. Здесь Аврам устраивает жертвенник.'],
   ['negev','Негев','Дальше к югу','Бытие 12:8–9','Негев','Между Вефилем и Гаем Аврам раскидывает шатёр. Он строит жертвенник и призывает имя Господа. Затем снова снимается с места и идёт на юг.'],
   ['view-sinai','Синай','На краю пустыни','География','Северный Синай','Север Синая лежит между южной частью Ханаана и дельтой Нила. Как именно семья пересекла этот край, книга Бытия не сообщает.'],
   ['nile','Египет','В Египет','Бытие 12:10','Долина Нила','В Ханаане начинается сильный голод. Аврам уходит в Египет, чтобы на время поселиться там. Долина Нила показана для ориентира. Точное место стоянки неизвестно.']
 ]
 if(grids.length!==leaves.length||grids.some((v,i)=>v.id!==leaves[i][0]))throw Error('Проверьте порядок панорам')
 const paper=el('caravanFrame'),time=el('bookTime'),play=el('playBook'),views=el('viewsBook')
 const selector=el('area'),art=el('artwork'),stage=el('stage'),body=document.body
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const total=Number(time.max),segment=total/leaves.length
 let active=false,playing=false,large=false,position=0,last=-1,frame=0,lastTick=0,painted=0,lastRead=-1
 const pad=n=>String(n).padStart(2,'0')
 function paint(){
   if(!active||!paper.clientWidth||!paper.clientHeight||last<0)return
   drawJourney(paper,position/segment-last,grids[last],last)
   time.value=Math.round(position)
   time.style.setProperty('--pos',(position/total*100)+'%')
   const s=Math.floor(position/10)
   if(s!==lastRead){
     lastRead=s
     const now=Math.floor(s/60)+':'+pad(s%60)
     el('clockBook').textContent=now+' / 1:36'
     time.setAttribute('aria-valuetext',leaves[last][2]+' · '+now)
   }
 }
 function region(){
   if(!active||large||last<0)return
   selector.value=leaves[last][0]
   selector.dispatchEvent(new Event('change'))
 }
 function label(){
   const text=playing?'Пауза':position===total?'Сначала':reduced.matches?'Кадр':position===0?'В путь':'Дальше'
   play.querySelector('span').textContent=text
   play.setAttribute('aria-label',text)
   play.title=text
   play.querySelector('path').setAttribute('d',playing?'M4 3H8V17H4ZM12 3H16V17H12Z':'M5 3 16 10 5 17Z')
   el('prevBook').disabled=last===0
   el('nextBook').disabled=last===leaves.length-1
 }
 function move(next,initial=false){
   position=Math.min(total,Math.max(0,next))
   const i=Math.min(leaves.length-1,Math.floor(position/segment))
   if(i!==last||initial){
     last=i
     const [key,short,title,origin,mapName,note]=leaves[i]
     el('panelNo').textContent=pad(i+1)+' / 08'
     el('panoramaName').textContent=title
     el('pageNote').textContent=note
     el('originStory').textContent=origin
     el('nameBook').textContent=mapName
     paper.setAttribute('aria-label','Художественная панорама. '+mapName+'. Люди идут рядом с вьючным животным. Точная дорога неизвестна.')
     for(const [k,btn] of [...views.children].entries())btn.setAttribute('aria-current',String(k===i))
     const btn=views.children[i]
     views.scrollLeft=btn.offsetLeft-views.offsetLeft-views.clientWidth/2+btn.offsetWidth/2
     region()
     label()
   }
   paint()
 }
 function pause(){
   playing=false
   cancelAnimationFrame(frame)
   label()
 }
 function tick(now){
   if(!active||!playing)return
   if(!lastTick)lastTick=now
   const dt=Math.max(0,now-lastTick)
   if(now-painted>=1000/40){
     lastTick=painted=now
     move(position+dt/100)
   }
   if(position>=total)pause()
   else frame=requestAnimationFrame(tick)
 }
 function toggle(){
   if(!active)return
   if(playing)return pause()
   if(reduced.matches){
     move(position>=total?0:position+segment/6)
     label()
     return
   }
   if(position>=total)move(0)
   playing=true;painted=lastTick=0;label()
   frame=requestAnimationFrame(tick)
 }
 function select(i){
   if(i<0||i>=leaves.length)return
   pause();move(i*segment);label()
 }
 for(const [i,row] of leaves.entries()){
   const button=document.createElement('button')
   button.type='button'
   button.innerHTML='<i>'+pad(i+1)+'</i>'+row[1]
   button.onclick=()=>select(i)
   views.append(button)
 }
 function expand(v){
   large=v
   body.classList.toggle('zoom-book',v)
   el('panorama').setAttribute('aria-pressed',String(v))
   el('panorama').title=v?'Показать карту':'Развернуть панораму'
   el('panorama').setAttribute('aria-label',el('panorama').title)
   if(!v&&active)region()
 }
 function show(){
   if(active||stage.dataset.mapState!=='ready')return
   if(stage.classList.contains('bare'))el('museum').click()
   if(!el('journey').hidden)el('end').click()
   if(!el('compare').hidden)el('leave').click()
   if(!el('prior').disabled)el('current').click()
   active=true
   body.classList.add('book-open')
   window.scrollTo(0,0)
   updateArt()
   move(position,true)
   play.focus({preventScroll:true})
 }
 function leave(){
   if(!active)return
   pause()
   active=false;expand(false)
   body.classList.remove('book-open')
   window.scrollTo(0,0)
   selector.value=leaves[last][0]
   selector.dispatchEvent(new Event('change'))
   selector.focus({preventScroll:true})
   paper.prints=null
 }
 function updateArt(){
    el('dayBook').textContent=['H','G'].includes(body.dataset.art)?'День':'Ночь'
 }
 el('centerBook').onclick=region
 el('dayBook').onclick=()=>{
   art.selectedIndex=['H','G'].includes(body.dataset.art)?5:7
   art.dispatchEvent(new Event('change'))
 }
 new MutationObserver(updateArt).observe(body,{attributes:true,attributeFilter:['data-art']})
 el('leaveBook').onclick=leave
 el('enterBook').onclick=show
 el('prevBook').onclick=()=>select(last-1)
 el('nextBook').onclick=()=>select(last+1)
 el('panorama').onclick=()=>expand(!large)
 play.onclick=paper.onclick=toggle
 time.oninput=()=>{pause();move(+time.value);label()}
 time.onpointerdown=pause
 el('aboutBook').onclick=()=>{pause();el('bookDialog').showModal()}
 el('closeAbout').onclick=()=>el('bookDialog').close()
 document.addEventListener('keydown',e=>{
   if(!active||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(large)expand(false);else leave();return}
   if(e.target===time)return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     e.preventDefault();e.stopPropagation();select(last+(e.key==='ArrowLeft'?-1:1))
     if(views.contains(e.target))views.children[last].focus({preventScroll:true})
   }
   if(e.code==='Space'&&!e.target.closest('button,select,input')){
     e.preventDefault();e.stopPropagation();toggle()
   }
 },true)
 reduced.addEventListener('change',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 window.addEventListener('pagehide',pause)
 window.addEventListener('beforeprint',pause)
 new ResizeObserver(paint).observe(paper)
 function boot(){
   if(stage.dataset.mapState==='ready'){
     ready.disconnect()
     el('enterBook').disabled=false
     show()
   }
 }
 const ready=new MutationObserver(boot)
 ready.observe(stage,{attributes:true,attributeFilter:['data-map-state']})
 boot()
}
