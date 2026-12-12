{
 const sections=@@TRANSECTS
 const launch=document.createElement('button')
 launch.id='twoSites';launch.textContent='Две версии'
 citation.before(launch)
 const sheet=document.createElement('dialog')
 sheet.id='duet';sheet.setAttribute('aria-labelledby','duetTitle')
 sheet.innerHTML=`<header><div><small>ПУТЬ АВРААМА　 /　 ЛОКАЛИЗАЦИИ</small><h2 id="duetTitle"></h2></div><button data-close type="button" aria-label="Закрыть сравнение версий">×</button></header>
 <div class="duetBody"><div class="terrain"><svg role="img" aria-label="Два ориентира и геодезическое сечение"><image width="1900" height="1430" preserveAspectRatio="none"/><image id="fine" preserveAspectRatio="none"/><g id="linework"></g></svg><span class="north">С<br>↑</span><small>Современный рельеф</small></div>
 <div class="samples"><div class="choices"><label><b>А</b><select aria-label="Первая версия"></select><small></small></label><label><b>Б</b><select aria-label="Вторая версия"></select><small></small></label></div>
 <div class="distance"></div><small>Между ориентирами по геодезической линии</small>
 <svg id="altitude" role="img" aria-label="Профиль высот между версиями"></svg>
 <input aria-label="Положение на сечении" type="range" min="0" max="256" value="128"><output></output>
 <p>Линия служит для измерения. Путь Авраама по ней неизвестен. Круги показывают указанную в реестре погрешность, когда она известна. Высоты современные, вертикальный масштаб увеличен.</p>
 <details><summary>Основания обеих версий</summary><div></div></details></div></div>`
 document.body.append(sheet)
 const el=s=>sheet.querySelector(s)
 const [a,b]=sheet.querySelectorAll('select'),terrain=el('.terrain>svg'),chart=el('#altitude'),range=el('input')
 const signs=['А','Б'],paints=['#8c361e','#07566a']
 let place
 function plot(){
  if(!sheet.open||!place)return
  const i=a.selectedIndex,j=b.selectedIndex,ids=[i,j]
  const [km,h0,line0]=sections[place.id+':'+Math.min(i,j)+':'+Math.max(i,j)]
  const h=i<j?h0:[...h0].reverse(),line=i<j?line0:[...line0].reverse()
  const w=terrain.clientWidth,H=terrain.clientHeight
  if(!w||!H)return
  const x=line.map(p=>p[0]),y=line.map(p=>p[1])
  const ends=ids.map((k,n)=>{
   const q=place.readings[k],r=(q.accuracyMeters||0)/1000,[X,Y]=line[n*256]
   const rx=r*1900/23/111.32/Math.cos(q.lat*Math.PI/180),ry=r*98.499576/110.87
   x.push(X-rx,X+rx);y.push(Y-ry,Y+ry)
   const status=words[q.status]+(r?' · ±'+fmt(r)+' км':' · погрешность неизвестна')
   ;[a,b][n].nextElementSibling.textContent=status
   return {X,Y,rx,ry,q}
  })
  const span=v=>Math.max(...v)-Math.min(...v),mid=v=>(Math.max(...v)+Math.min(...v))/2
  const scale=Math.min((w-74)/span(x),(H-76)/span(y),58)
  const W=w/scale,V=H/scale,edge=(u,d,max)=>d>max?(max-d)/2:Math.min(max-d,Math.max(0,mid(u)-d/2))
  terrain.setAttribute('viewBox',[edge(x,W,1900),edge(y,V,1430),W,V].join(' '))
  const points=line.map(q=>q.join(',')).join(' ')
  let art=ends.map(({X,Y,rx,ry},n)=>rx?`<ellipse cx="${X}" cy="${Y}" rx="${rx}" ry="${ry}" fill="${paints[n]}" fill-opacity=".12" stroke="#fff3cd" stroke-width="${1.5/scale}" stroke-dasharray="${5/scale} ${3/scale}"/>`:'').join('')
  art+=`<polyline points="${points}" fill="none" stroke="#112f3e" stroke-width="${4/scale}"/><polyline points="${points}" fill="none" stroke="#ffe0a2" stroke-width="${2/scale}"/>`
  const close=Math.hypot(x[256]-x[0],y[256]-y[0])*scale<48
  ends.forEach(({X,Y},n)=>{
   const dy=close?(n?26:-26):0
   art+=`<g transform="translate(${X} ${Y}) scale(${1/scale})"><path d="M0 0v${dy}" stroke="#fff8d8" stroke-width="2"/><circle r="3" fill="#fff"/><circle cy="${dy}" r="16" stroke="#fff3cc" stroke-width="2" fill="${paints[n]}"/><text y="${dy+6}" fill="white" text-anchor="middle" font-family="alegreya" font-size="18" font-weight="700">${signs[n]}</text></g>`
  })
  el('#linework').innerHTML=art+`<circle id="probe" r="${5/scale}" fill="#f3b74e" stroke="#132d36" stroke-width="${2/scale}"/>`
  el('.distance').textContent=fmt(km)+' км'
  const width=chart.clientWidth,valid=h.filter(Number.isFinite),min=Math.floor(Math.min(0,...valid)/100)*100,max=Math.max(100,Math.ceil(Math.max(0,...valid)/100)*100)
  const X=k=>10+(width-20)*k/256,Y=z=>103-(z-min)/(max-min)*80
  chart.setAttribute('viewBox','0 0 '+width+' 115')
  let land='',water=''
  h.forEach((v,k)=>{
   if(v===null)water+=`<rect x="${X(k)}" y="23" width="${(width-20)/256+.4}" height="80" fill="#88c6cc"/>`
   if(!Number.isFinite(v))return
   land+=(!Number.isFinite(h[k-1])?'M'+X(k)+' 103':'')+'L'+X(k)+' '+Y(v)+(!Number.isFinite(h[k+1])?'L'+X(k)+' 103Z':'')
  })
  chart.innerHTML=`<defs><linearGradient id="earth" x2="0" y2="1"><stop stop-color="#b87338"/><stop offset="1" stop-color="#edce8f"/></linearGradient></defs>${water}<path d="${land}" fill="url(#earth)" stroke="#94532b"/><path d="M10 ${Y(0)}H${width-10}" stroke="#154858" stroke-dasharray="3 4"/><text x="10" y="14">А</text><text x="${width-10}" text-anchor="end" y="14">Б</text><text x="${width/2}" text-anchor="middle" y="14">${min} … ${max} м</text><path id="bar" stroke="#132d36" stroke-width="2"/>`
  range.oninput=()=>{
   const k=+range.value,[cx,cy]=line[k]
   el('#probe').setAttribute('cx',cx);el('#probe').setAttribute('cy',cy)
   el('#bar').setAttribute('d','M'+X(k)+' 18V112')
   const text=fmt(km*k/256)+' км от А　·　'+(h[k]===null?'водоём':h[k]==='missing'?'нет данных':'≈ '+h[k]+' м')
   el('output').textContent=text;range.setAttribute('aria-valuetext',text)
  }
  range.oninput()
  el('details div').replaceChildren(...ends.map(({q},n)=>{
   const p=document.createElement('p');p.textContent=signs[n]+' · '+q.label+' — '+q.sources.map(s=>s.ref+' · уровень '+s.level).join(', ');return p
  }))
 }
 chart.onclick=e=>{
  const box=chart.getBoundingClientRect()
  range.value=Math.round(256*(e.clientX-box.left-10)/(box.width-20))
  range.oninput()
 }
 for(const s of [a,b])s.onchange=()=>{
  const other=s===a?b:a
  if(s.value===other.value)other.selectedIndex=(s.selectedIndex+1)%s.length
  range.value=128;plot()
 }
 launch.onclick=()=>{
  place=alternatives.find(p=>p.id===target.value)
  el('h2').textContent=place.name
  for(const s of [a,b])s.replaceChildren(...place.readings.map((q,k)=>new Option(displayReading(q),k)))
  a.selectedIndex=reading.selectedIndex;b.selectedIndex=a.selectedIndex===0?1:0
  el('image').setAttribute('href',images[chosen])
  const detailImage=el('#fine')
  for(const k of ['x','y','width','height','href'])detailImage.setAttribute(k,document.querySelector('#detailDem').getAttribute(k))
  range.value=128;el('details').open=false
  sheet.showModal();sheet.scrollTop=0;plot()
 }
 new ResizeObserver(plot).observe(terrain)
}
document.querySelectorAll('dialog [data-close]').forEach(button=>{
 button.addEventListener('click',()=>button.closest('dialog').close())
})
