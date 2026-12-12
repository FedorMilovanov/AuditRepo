
function readingRoom(pane,id,openPlace){
 const topics={ur:'Ур',harran:'Харран',carchemish:'Каркемиш',mari:'Мари',shechem:'Сихем',bethel:'Вефиль',hebron:'Хеврон и Мамре',sodom:'Содом',hammam:'Талл эль-Хаммам',beersheba:'Беэр-Шева',gerar:'Герар',shur:'Сур',dan:'Дан',salem:'Мория'}
 const ranks={'primary-excavation':'Раскопки','peer-reviewed':'Научная публикация','yec-analysis':'Богословская интерпретация','institutional-synthesis':'Обзор учреждения','scholarly-reference':'Научная справка','official-collection':'Музейная коллекция','institutional-directory':'Каталог','visual-archive':'Фотоархив','institutional-notice':'Сообщение учреждения','retraction-record':'Уведомление об отзыве статьи'}
 const states={'project-interpretation':'Хронологическая модель GB','accepted-context':'Исторический контекст',candidate:'Гипотеза','primary-identification':'Основная локализация','methodological-guardrail':'Границы доказательств',rejected:'Исключено из доказательств'}
 const aliases={hebron:['hebron','mamre'],salem:['moriah']}
 pane.innerHTML='<h2 id="galleryTitle" tabindex="-1">Архив исследований</h2><div id="archive"><select aria-label="Место исследования"></select> <button id="openSite">Досье места</button><section aria-live="polite"></section></div>'
 const select=pane.querySelector('select'),box=pane.querySelector('section'),go=pane.querySelector('#openSite')
 select.add(new Option('Все места','all'))
 for(const [key,name] of Object.entries(topics))if([...corpus.claims,...corpus.rows].some(s=>s.places.some(p=>(aliases[key]||[key]).includes(p))))select.add(new Option(name,key))
 select.value=topics[id]?id:'all'
 function add(parent,type,text){
  const n=document.createElement(type);n.textContent=text;parent.append(n);return n
 }
 function render(){
  const key=select.value,all=key==='all'
  const matches=r=>all||r.places.some(p=>(aliases[key]||[key]).includes(p))
  const claims=corpus.claims.filter(matches)
  const refs=new Set(claims.flatMap(c=>[...c.evidenceSources,...c.interpretationSources]))
  const rows=corpus.rows.filter(s=>matches(s)||refs.has(s.id))
  go.hidden=!data.places.some(p=>p.id===key)
  go.onclick=()=>openPlace(key)
  box.replaceChildren()
  add(box,'p','Материалы GB · '+'источников — '+rows.length+' · тезисов — '+claims.length+'. Ссылки открываются в браузере.')
  if(!all){
   const note=add(box,'div','')
   note.className='scopeNote'
   if(!claims.length)add(note,'p','Для этого места в архиве пока нет отдельного проверенного тезиса. Ссылки ниже отражают разные точки зрения.')
   if(key==='sodom'||key==='hammam'){
    add(note,'p','Местонахождение Содома обсуждается. Отзыв статьи о воздушном взрыве касается механизма разрушения. Он не определяет, где находился город.')
    const related=add(note,'button',key==='sodom'?'Талл эль-Хаммам и отзыв статьи →':'Вернуться к Содому')
    related.onclick=()=>{select.value=key==='sodom'?'hammam':'sodom';render();select.focus()}
   }
   if(key==='bethel')add(note,'p','Тезис об отождествлении Вефиля с Бейтином требует дополнительной проверки. Географические версии доступны для сравнения.')
   const general=add(note,'details','')
   add(general,'summary','Общая хронология атласа')
   for(const c of corpus.claims.filter(c=>!c.places.length)){
    add(general,'p',c.statement);add(general,'p',c.limitations)
    for(const id of c.interpretationSources)source(general,corpus.rows.find(s=>s.id===id))
   }
  }
  function source(parent,s){
   const el=add(parent,'div','')
   el.className='source';el.dataset.source=s.id
   const status=s.evidenceUse==='negative'?'Уведомление об отзыве статьи':s.evidenceUse==='interpretation'?'Интерпретация':ranks[s.tier]
   add(el,'small',[status,s.organization,s.year].filter(Boolean).join(' · '))
   const link=add(el,'a',s.title+' ↗')
   link.href=s.url;link.target='_blank';link.rel='noopener noreferrer'
  }
  for(const c of claims){
   const block=add(box,'article','');block.dataset.claim=c.claimId
   add(block,'small',states[c.status]);add(block,'p',c.statement);add(block,'p',c.limitations).className='limits'
   const refs=add(block,'details','')
   add(refs,'summary','Основания и интерпретации')
   for(const id of new Set([...c.evidenceSources,...c.interpretationSources]))source(refs,corpus.rows.find(s=>s.id===id))
  }
  const list=add(box,'details','');list.open=!claims.length
  add(list,'summary','Библиография · '+rows.length)
  rows.forEach(s=>source(list,s))
 }
 select.onchange=render;render()
}
