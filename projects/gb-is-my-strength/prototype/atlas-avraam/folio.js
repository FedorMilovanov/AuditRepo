// Standalone, stacked above either a place dossier or the museum.
function createAlbum(places,terrain,openDossier){
 const rows=@@ORIGINALS
 const root=document.createElement('dialog')
 root.id='folio'
 root.setAttribute('aria-labelledby','folioName')
 root.innerHTML=`<header><span>GB ATLAS　 /　 <b>Собрание</b></span><output></output><button id="enlarge" aria-label="Скрыть подпись" aria-pressed="false">⤢</button><button aria-label="Закрыть просмотр">×</button></header>
 <section><div id="lightTable"><div id="glass" tabindex="0" aria-label="Изображение. Двойной щелчок для увеличения"><span id="sheet"><img draggable="false"><i id="wordMark" hidden></i></span></div>
 <div id="lens"><button aria-label="Уменьшить">−</button><button aria-label="Вписать целиком">Целиком</button><button aria-label="Увеличить">+</button></div></div>
 <article tabindex="0" aria-live="polite"><small></small><h2 id="folioName"></h2><strong></strong><section id="passages"></section><p></p><div></div><footer></footer>
 <a target="_blank" rel="noopener noreferrer">Каталог ↗</a>　<a target="_blank" rel="noopener noreferrer">Оригинал ↗</a></article></section>
 <div id="film"><button aria-label="Назад">‹</button><div></div><button aria-label="Вперёд">›</button></div>`
 document.body.append(root)
 const q=s=>root.querySelector(s),glass=q('#glass'),img=q('img'),rail=q('#film div'),levels=[1,1.6,2.5,4,6]
 let current=0,z=0,drag
 const [less,reset,more]=root.querySelectorAll('#lens button')
 function zoom(to,x=glass.clientWidth/2,y=glass.clientHeight/2){
  const u=(glass.scrollLeft+x)/glass.scrollWidth,v=(glass.scrollTop+y)/glass.scrollHeight
  z=Math.max(0,Math.min(levels.length-1,to))
  const k=levels[z],w=glass.clientWidth,h=glass.clientHeight
  const factor=Math.min(w/img.naturalWidth,h/img.naturalHeight)*k
  img.style.width=(img.naturalWidth*factor||w)+'px';img.style.height=(img.naturalHeight*factor||h)+'px'
  glass.scrollTo(u*glass.scrollWidth-x,v*glass.scrollHeight-y)
  glass.classList.toggle('magnified',!!z);less.disabled=!z;more.disabled=z===levels.length-1
  reset.textContent=z?k+'×':'Целиком'
 }
 less.onclick=()=>zoom(z-1);more.onclick=()=>zoom(z+1);reset.onclick=()=>{zoom(0);margins.render(rows[current])}
 glass.ondblclick=e=>{const r=glass.getBoundingClientRect();zoom(z?0:2,e.clientX-r.left,e.clientY-r.top)}
 glass.onpointerdown=e=>{
  if(!z||e.pointerType==='touch'||e.button)return
  glass.setPointerCapture(e.pointerId);drag=[glass.scrollLeft+e.clientX,glass.scrollTop+e.clientY]
 }
 glass.onpointermove=e=>{if(drag)glass.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)}
 glass.onlostpointercapture=()=>drag=null
 new ResizeObserver(()=>{if(root.open){zoom(z);margins.center()}}).observe(glass)
 const margins=mountMargins(root,places,terrain,center=>{
  const k=levels.findIndex(level=>level*Math.min(glass.clientWidth,glass.clientHeight*img.naturalWidth/img.naturalHeight)>=1800)
  zoom(k<0?levels.length-1:k)
  center()
 },(id,entry)=>{
  const page=current
  root.close()
  openDossier(id,()=>display(page,entry))
 })
 function display(i,entry=null){
  current=(i+rows.length)%rows.length
  const item=rows[current]
  if(!root.open)root.showModal()
  q('output').textContent=String(current+1).padStart(2,'0')+'  /  '+rows.length
  img.alt=item.title;img.onload=()=>{
   if(!entry&&!q("#wordMark").hidden)return
   zoom(0)
   if(entry&&root.open&&rows[current]===item)margins.render(item,entry)
  };img.src=item.src;zoom(0)
  margins.render(item)
  q('small').textContent=item.place+'　/　'+item.kind
  root.setAttribute('aria-label',item.title);q('h2').textContent=item.title;q('strong').textContent=item.date;q('p').textContent=item.note
  q('article div').textContent=item.kind.includes('кодекс')?'Место связано с текстом. Рукопись создана значительно позже описанных событий.':item.kind.includes('Искусство')?'Художественное прочтение библейского сюжета.':'Исторический контекст. Связь предмета с Авраамом не установлена.'
  q('footer').textContent=item.credit;q('a').href=item.url;q('a:last-child').href=item.raw
  q('article').scrollTop=0
  Array.from(rail.children).forEach((b,n)=>b.setAttribute('aria-pressed',String(n===current)))
  const b=rail.children[current]
  rail.scrollLeft=b.offsetLeft+(b.clientWidth-rail.clientWidth)/2
 }
 const enlarge=q('#enlarge')
 function expand(active){
  root.classList.toggle('viewOnly',active)
  enlarge.setAttribute('aria-pressed',String(active))
  enlarge.setAttribute('aria-label',active?'Вернуть подпись':'Скрыть подпись')
  enlarge.textContent=active?'⤡':'⤢'
 }
 enlarge.onclick=()=>expand(!root.classList.contains('viewOnly'))
 root.onclose=()=>expand(false)
 q('header button:last-child').onclick=()=>root.close()
 q('#film button').onclick=()=>display(current-1);q('#film button:last-child').onclick=()=>display(current+1)
 root.onkeydown=e=>{
  e.stopPropagation()
  if(e.target!==glass||!z){
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();display(current+(e.key==='ArrowRight'?1:-1))}
  }
  if(e.key==='f'||e.key==='а')enlarge.click()
  if(e.key==='+'||e.key==='=')zoom(z+1)
  if(e.key==='-')zoom(z-1)
 }
 function tile(i,label){
  const b=document.createElement('button');b.type='button';b.title=rows[i].title
  b.setAttribute('aria-label',label||b.title)
  const picture=new Image();picture.alt='';picture.src=label?.startsWith("Собрание")?rows[i].src:rows[i].thumb;b.append(picture)
  b.onclick=()=>display(i)
  return b
 }
 rows.forEach((_,i)=>rail.append(tile(i)))
 return function insert(target,id){
  const strip=document.createElement('div');strip.className='photographs'
  if(!id){
   const b=tile(0,'Собрание · '+rows.length+' изображений')
   b.insertAdjacentHTML('beforeend','<span>Собрание<small>Папирусы, рукописи и находки　·　'+rows.length+'　→</small></span>')
   b.id='originals';strip.append(b)
  }else{
   rows.forEach((r,i)=>{if(r.places.includes(id))strip.append(tile(i,'Рассмотреть · '+r.title))})
   if(!strip.children.length)return
   strip.insertAdjacentHTML('afterbegin','<span>Рассмотреть</span>')
  }
  target.prepend(strip)
 }
}
