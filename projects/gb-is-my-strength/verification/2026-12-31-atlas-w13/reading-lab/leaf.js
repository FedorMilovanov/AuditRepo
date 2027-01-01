// W13. The existing map is the only camera. The illustration never receives coordinates.
async function verifyTerrain(study,index) {
  const geo=document.getElementById('me-base-geo')
  if(!geo?.querySelector('#relief')||!geo.querySelector('#detailDem')||
     !geo.querySelector('#modern-hydrography path'))throw Error('Неполная географическая основа')
  const verify=async (src,w,h)=>{
    const im=new Image()
    im.src=src
    try {await im.decode()} catch {throw Error('Не удалось прочитать изображение рельефа')}
    if(im.naturalWidth!==w||im.naturalHeight!==h)throw Error('Изменился размер рельефа')
  }
  await Promise.all([verify(study.images[index],2094,1576),verify(study.detail[index],1456,2214)])
}

function attach({main,journey,frieze,sequence,map,collection}) {
  const at=(tag,id,content)=>{
    const el=document.createElement(tag)
    el.id=id
    if(content)el.innerHTML=content
    return el
  }
  const earth=at('button','earth','<svg viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M1 21 12 4l7 10 5-7 7 14H1Zm13 0 5-7M7 12l4 1 2-3 3 1"/><circle cx="20" cy="4" r="2" fill="currentColor" stroke="none"/></svg><span>Земля</span>')
  document.body.append(earth)
  const reflect=()=>{
    const active=main.hasAttribute('data-terrain-only')
    earth.setAttribute('aria-pressed',String(active))
    earth.title=active?'Вернуть обозначения':'Земля без обозначений'
    earth.setAttribute('aria-label',earth.title)
    earth.lastElementChild.textContent=active?'Назад':'Земля'
  }
  new MutationObserver(reflect).observe(main,{attributes:true,attributeFilter:['data-terrain-only']})
  reflect()
  function restore(){
    if(main.hasAttribute('data-terrain-only'))collection.setClean(false)
  }
  earth.onclick=()=>{
    if(main.classList.contains('bare'))collection.setClean(false)
    else { if(main.querySelector('.me-panel--open'))map.close()
      collection.setClean(true,true) }
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!document.querySelector('dialog[open]'))restore()
  })
  document.querySelector('#jump').addEventListener('click',restore)
  document.querySelector('#sites').addEventListener('input',restore)
  document.querySelector('#area').addEventListener('input',restore)
  const plate=at('figure','plate',
    '<canvas id="trail" role="img" aria-label="Художественная миниатюра. Путники и вьючное животное приближаются к дубраве. Дорога и состав группы условны."></canvas>'+
    '<figcaption><button id="motion" type="button"></button><input id="timeLeaf" type="range" min="0" max="1000" value="0" aria-label="Момент иллюстрации"><span id="act"></span><button type="button" id="widen" aria-label="Увеличить миниатюру" title="Увеличить миниатюру" aria-pressed="false"><svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="1.7" fill="none"><path d="M3 9 V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15"/></svg></button></figcaption>')
  plate.hidden=true
  journey.prepend(plate)
  const get=id=>plate.querySelector('#'+id)
  const bar=get('timeLeaf'),run=get('motion'),act=get('act'),canvas=get('trail'),wide=get('widen')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let playing=false,elapsed=0,start=0,frame=0,lastPaint=-1,shown=false,large=false
  const duration=11200
  function paint() {
    if(!shown||journey.hidden||!canvas.clientWidth)return
    drawMoreh(canvas,elapsed/duration)
    const phase=elapsed<duration*.33?'Выход':elapsed<duration*.91?'В пути':'У дубравы'
    if(act.textContent!==phase)act.textContent=phase
    bar.value=Math.round(elapsed*1000/duration)
    bar.setAttribute('aria-valuetext',phase+' · '+Math.round(elapsed*100/duration)+'%')
  }
  function status(){
    run.textContent=reduced.matches?(elapsed>=duration?'Сначала':'Дальше'):playing?'Пауза':elapsed===0?'В путь':elapsed>=duration?'Сначала':'Дальше'
    run.dataset.icon=playing?'pause':elapsed>=duration?'replay':reduced.matches?'step':'play'
    run.title=reduced.matches?'К следующему кадру':playing?'Приостановить миниатюру':'Оживить миниатюру'
    run.setAttribute('aria-label',run.textContent+' · '+run.title.toLowerCase())
  }
  function pause() {
    const last=playing
    playing=false
    cancelAnimationFrame(frame)
    if(last)paint()
    status()
  }
  function tick(now) {
    if(!shown||!playing)return
    elapsed=Math.min(duration,Math.max(0,now-start))
    if(now-lastPaint>=1000/36||elapsed===duration){
      paint()
      lastPaint=now
    }
    if(elapsed>=duration)pause()
    else frame=requestAnimationFrame(tick)
  }
  function toggle() {
    if(playing)return pause()
    if(reduced.matches){
      elapsed=elapsed>=duration?0:Math.min(duration,elapsed+duration/6)
      status();paint();return
    }
    if(elapsed>=duration)elapsed=0
    start=performance.now()-elapsed
    playing=true
    status()
    frame=requestAnimationFrame(tick)
  }
  run.onclick=toggle
  bar.oninput=()=>{elapsed=Number(bar.value)*duration/1000;pause();paint()}
  function expand(v) {
    large=v
    journey.classList.toggle('large-art',v)
    wide.setAttribute('aria-pressed',String(v))
    wide.title=v?'Уменьшить миниатюру':'Увеличить миниатюру'
    wide.setAttribute('aria-label',wide.title)
  }
  wide.onclick=()=>expand(!large)
  canvas.onclick=toggle
  new ResizeObserver(paint).observe(canvas)
  reduced.addEventListener('change',pause)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  window.addEventListener('pagehide',pause)
  document.addEventListener('click',e=>{
    if(!plate.contains(e.target)&&!earth.contains(e.target)&&playing)pause()
  },true)
  new MutationObserver(()=>{
    if(playing&&document.querySelector('dialog[open],.me-panel--open'))pause()
  }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','aria-modal']})
  function leave() {
    restore();pause();shown=false;elapsed=0;expand(false)
    plate.hidden=true
    journey.removeAttribute('data-illustrated')
    frieze.removeAttribute('hidden')
  }
  function visit(i) {
    leave()
    if(sequence[i][0]!=='shechem'||sequence[i][2]!=='12:4–7')return
    shown=true
    journey.setAttribute('data-illustrated','')
    frieze.setAttribute('hidden','')
    plate.hidden=false;status()
    requestAnimationFrame(paint)
  }
  return {leave,visit,pause}
}
