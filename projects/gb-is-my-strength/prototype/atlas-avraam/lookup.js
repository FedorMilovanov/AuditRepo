// Lookup returns destinations. Typing never mutates the layer, story or museum.
{
 const input=main.querySelector('.me-search'),results=document.createElement('section')
 results.id='destinations';results.hidden=true;results.setAttribute('aria-label','Результаты поиска')
 main.append(results);input.setAttribute('aria-controls',results.id)
 const norm=value=>value.toLowerCase().replace(/ё/g,'е').replace(/[-—·]/g,' ').replace(/\s+/g,' ').trim()
 const index=data.places.map(place=>{
  const plain=document.createElement('template')
  plain.innerHTML=[place.name,place.id1,place.id2,place.story,place.bible,place.arch,place.kick,place.id==='bethel'?'Бет Эль Гай':''].join(' ')
  return {place,name:norm(place.name),text:norm(plain.content.textContent)}
 })
 function clear(){input.value='';results.hidden=true;results.replaceChildren()}
 function lookup(){
  const q=norm(input.value)
  if(!q){results.hidden=true;results.replaceChildren();return}
  const items=index.filter(s=>s.text.includes(q)).sort((a,b)=>Number(b.name.includes(q))-Number(a.name.includes(q)))
  const status=document.createElement('div')
  status.setAttribute('role','status')
  status.textContent=items.length?'По всей карте · '+items.length:'Ничего не найдено'
  results.replaceChildren(status)
  for(const {place} of items){
   const b=document.createElement('button')
   b.textContent=place.name
   b.onclick=()=>{
    clear();endJourney();leaveComparison();collection.setClean(false)
    document.querySelector('#restoreFrame').hidden=true
    if(main.dataset.activeStory!=='main')map.setStory('main')
    collection.revealLayers(place.id)
    area.selectedIndex=5
    map.open(place.id)
   }
   results.append(b)
  }
  results.hidden=false
  positionResults()
 }
 function positionResults(){
  const r=input.getBoundingClientRect(),box=main.getBoundingClientRect()
  results.style.top=r.bottom-box.top+4+'px'
  const offset=results.getBoundingClientRect().top-r.bottom-4
  if(Math.abs(offset)>.25)results.style.top=r.bottom-box.top+4-offset+"px"
  results.style.maxHeight=Math.max(60,box.bottom-r.bottom-12)+'px'
 }
 input.addEventListener('input',lookup)
 for(const node of [input,results])node.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.stopPropagation();clear();input.focus()}
  if(e.target===input&&e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();e.stopPropagation()
   const choices=[input,...results.querySelectorAll('button')]
   choices[(choices.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length].focus()
  }
 })
 document.addEventListener('click',e=>{if(e.target!==input&&!results.contains(e.target))clear()},true)
 document.addEventListener('focusin',e=>{if(e.target!==input&&!results.contains(e.target))clear()})
 main.querySelector('[data-zoom=reset]').addEventListener('click',()=>{
  endJourney();leaveComparison();area.selectedIndex=innerWidth<=560?2:0
  document.querySelector('#restoreFrame').hidden=true
 })
 // Preserve a fitted overview only when the reader hasn't zoomed into a detail.
 let lastWidth=main.clientWidth,lastHeight=main.clientHeight
 new ResizeObserver(()=>{
  const w=main.clientWidth
  if(w===lastWidth&&lastHeight===main.clientHeight)return
  if(!results.hidden)positionResults()
  const previousFit=Math.max(1900,1430*lastWidth/lastHeight)
  lastHeight=main.clientHeight
  lastWidth=w
  if(area.selectedIndex===0&&current<0&&tray.hidden&&Math.abs(camera.viewBox.baseVal.width-previousFit)<1&&main.dataset.activeStory==='main'){
   map.flyTo(950,715,Math.max(1900,1430*w/main.clientHeight),0)
  }
 }).observe(main)
}
