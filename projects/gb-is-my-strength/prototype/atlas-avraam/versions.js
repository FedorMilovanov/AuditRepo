// Comparison is an independent selection. It never writes to the place registry.
const tray=document.querySelector('#compare'),target=document.querySelector('#target'),reading=document.querySelector('#reading')
const alternatives=data.places.filter(p=>p.readings?.length>1)
for(const p of alternatives)target.add(new Option(p.name,p.id))
const words={primary:'Основная версия',minor:'Редкая версия',candidate:'Кандидат',alternative:'Альтернатива'}
// Russian display forms only. The original catalogue labels remain in the dossiers.
const namesRu={
 'Tell el Muqayyar':'Телль-эль-Мукайяр',Urfa:'Урфа',Bayburt:'Байбурт',Urartu:'Урарту',
 Beitin:'Бейтин','Al Bira':'Эль-Бира','Burj Beitin':'Бурдж-Бейтин',
 'Ramat el Khalil':'Рамат-эль-Халиль','Ain Sebta':'Айн-Себта','Khirbet Nimreh':'Хирбет-Нимре',
 'south of the Lisan':'Южнее Лисана','Bab edh Dhra':'Баб-эд-Дра','north of the Dead Sea':'Севернее Мёртвого моря','Tall el Hammam':'Телль-эль-Хаммам',
 'Al Safi':'Эс-Сафи','Tell al Sheikh Isa':'Телль-эш-Шейх-Иса','mouth of Wadi Mujib':'Устье Вади-Муджиб','Tawahin el Sukkar':'Тавахин-эс-Суккар','Tall Iktanu':'Телль-Иктану','Esh Shaghur':'Эш-Шагур',
 'Tel Haror':'Тель-Харор','Tell esh Sharia':'Телль-эш-Шариа','Tell Tuweiyil':'Телль-Тувейиль',
 'Tel Beer Sheva':'Тель-Беэр-Шева','Bir es Seba':'Бир-эс-Себа','Ain el Qudeirat':'Айн-эль-Кудейрат',
 'Ain Muweileh':'Айн-Мувейле',Haluza:'Халуца','Jebel Umm el Bared':'Джебель-Умм-эль-Баред','Wadi Umm Rajil':'Вади-Умм-Раджиль'
}
const displayReading=q=>namesRu[q.label]||q.label
const ns='http://www.w3.org/2000/svg'
const overlay=document.createElementNS(ns,'g')
overlay.id='locators'
overlay.setAttribute('pointer-events','none')
camera.append(overlay)
const citation=document.querySelector('#citation')
const evidence=document.createElement('dialog')
evidence.id='evidence'
evidence.setAttribute('aria-labelledby','source-title')
evidence.innerHTML='<form method="dialog"><button style="float:right">Закрыть</button></form><h2 id="source-title"></h2><p></p><p></p><p>Малое кольцо отмечает ориентир из реестра GB. Внешний круг показывает указанную в реестре погрешность. Форма круга условна. Границы древнего поселения по нему определить нельзя.</p><p>Рельеф и береговые линии современные. Версии расположения древних мест требуют отдельной исторической проверки.</p>'
document.body.append(evidence)
citation.onclick=()=>{
 const p=alternatives.find(p=>p.id===target.value)
 const q=p.readings[reading.selectedIndex]
 evidence.querySelector('h2').textContent=p.name+' · '+displayReading(q)
 const [info,source]=evidence.querySelectorAll('p')
 info.textContent=q.label+' · '+words[q.status]+' · '+(q.accuracyMeters?'Погрешность до '+q.accuracyMeters/1000+' км':'Погрешность не указана')
 source.textContent=q.sources.map(s=>s.ref+' · уровень '+s.level).join(' / ')
 evidence.showModal()
}
function drawReading(){
 const p=alternatives.find(p=>p.id===target.value)
 const q=p.readings[reading.selectedIndex]
 const x=(q.lng-27)*1900/23,y=(41.2-q.lat)*1900/23/Math.cos(33*Math.PI/180)
 const km=q.accuracyMeters/1000
 const span=p.id==='ur'?510:p.id==='sodom'||p.id==='zoar'?190:105
 area.selectedIndex=5
 const precision=km>=10?1:km>=1?2:km?3:1
 const caption=displayReading(q)+' · '+words[q.status]+(km?' · погрешность до '+km+' км':'')+' · '+q.lat.toFixed(precision)+'° с. ш.  '+q.lng.toFixed(precision)+'° в. д.'
 citation.textContent=caption
 map.flyTo(x,y,Math.max(span,span*.65*main.clientWidth/main.clientHeight),480)
 overlay.replaceChildren()
 function ellipse(rx,ry,stroke,width,fill='none'){
  const shape=document.createElementNS(ns,'ellipse')
  for(const [k,v] of Object.entries({cx:x,cy:y,rx,ry,stroke,fill,'stroke-width':width,'vector-effect':'non-scaling-stroke'}))shape.setAttribute(k,v)
  overlay.append(shape)
 }
 if(km)ellipse(km*1900/23/111.32/Math.cos(q.lat*Math.PI/180),km*98.499576/110.87,'#802c17',1.8,'#d694332d')
 ellipse(1,1,'#fff6d8',1.8,'#842509')
 ellipse(1,1,'#fff6d8',5)
 ellipse(1,1,'#922b12',2.4)
 resizeLocator()
}
function resizeLocator(){
 const m=camera.getScreenCTM()
 if(!m?.a||tray.hidden)return
 const dot=[...overlay.children].at(-3)
 if(dot){dot.setAttribute("rx",3/m.a);dot.setAttribute("ry",3/m.a)}
 for(const el of [...overlay.children].slice(-2)){
  el.setAttribute('rx',16/m.a);el.setAttribute('ry',16/m.a)
 }
}
new MutationObserver(resizeLocator).observe(camera,{attributes:true,attributeFilter:['viewBox']})
new ResizeObserver(resizeLocator).observe(main)
function compare(id){
 endJourney();closeDossier()
 if(main.dataset.activeStory!=='main')map.setStory('main')
 tray.hidden=false
 target.value=id
 const p=alternatives.find(p=>p.id===id)
 reading.replaceChildren()
 p.readings.forEach((q,i)=>reading.add(new Option((i+1)+' · '+displayReading(q),String(i))))
 drawReading()
}
function leaveComparison(){if(!tray.hidden&&area.selectedIndex===5)area.selectedIndex=0;tray.hidden=true;overlay.replaceChildren()}
document.querySelector('#versions').onclick=()=>compare('ur')
target.onchange=()=>compare(target.value)
reading.onchange=drawReading
document.querySelector('#leave').onclick=()=>{leaveComparison();area.selectedIndex=0;area.onchange()}
area.addEventListener('change',leaveComparison)
sites.addEventListener('input',leaveComparison)
main.addEventListener('click',e=>{if(e.target.closest('.me-story-chip,[data-zoom=reset],[data-place-id]'))leaveComparison()},true)
