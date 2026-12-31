{
 const sections=@@TRANSECTS
 const launch=document.createElement('button')
 launch.id='twoSites';launch.textContent='Две версии'
 citation.before(launch)
 const sheet=document.createElement('dialog')
 sheet.id='duet';sheet.setAttribute('aria-labelledby','duetTitle')
 sheet.innerHTML=`<header><div><small>СОВРЕМЕННЫЙ РЕЛЬЕФ　 /　 СЕВЕР ↑</small><h2 id="duetTitle"></h2></div><button data-close type="button" aria-label="Закрыть сравнение версий">×</button></header>
 <div class="duetBody"><div class="terrain"><svg role="img" aria-label="Два ориентира и геодезическое сечение"><image width="1900" height="1430" preserveAspectRatio="none"/><image id="fine" preserveAspectRatio="none"/><g id="linework"></g></svg></div>
 <div class="samples"><div class="choices"><label><b>А</b><select aria-label="Первая версия"></select><span class="fullChoice" aria-hidden="true"></span><small></small></label><label><b>Б</b><select aria-label="Вторая версия"></select><span class="fullChoice" aria-hidden="true"></span><small></small></label></div>
 <div class="distance"></div><small>Между ориентирами по геодезической линии</small>
 <svg id="altitude" role="img" aria-label="Профиль высот между версиями"></svg>
 <input aria-label="Положение на сечении" type="range" min="0" max="256" value="128"><output></output>
 <p id="precision"></p><p>Линия измеряет расстояние между ориентирами. Древняя дорога неизвестна. Север вверху. Высоты современные, вертикальный масштаб увеличен.</p>
 <details><summary>Источники и точность профиля</summary><div></div></details></div></div>`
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
   const control=[a,b][n]
   control.nextElementSibling.textContent=displayReading(q)
   control.parentElement.querySelector('small').textContent=status
   return {X,Y,rx,ry,q}
  })
  const radii=ends.map(({q})=>q.accuracyMeters/1000)
  const inside=radii.findIndex(r=>r>=km)
  const warning=el('#precision')
  warning.dataset.inside=String(inside>=0)
  warning.textContent=inside>=0?
   'Ориентир '+signs[1-inside]+' лежит в пределах погрешности '+signs[inside]+'. Это не доказывает тождество мест.':
   radii.every(Number.isFinite)?'Указанные области погрешности '+(radii[0]+radii[1]>=km?'пересекаются.':'не пересекаются.'):'Данных о погрешности недостаточно, чтобы определить пересечение областей.'
  const span=v=>Math.max(...v)-Math.min(...v),mid=v=>(Math.max(...v)+Math.min(...v))/2
  const scale=Math.min((w-82)/span(x),(H-82)/span(y),58)
  const W=w/scale,V=H/scale,edge=(u,d,max)=>d>max?(max-d)/2:Math.min(max-d,Math.max(0,mid(u)-d/2))
  terrain.setAttribute('viewBox',[edge(x,W,1900),edge(y,V,1430),W,V].join(' '))
  const points=line.map(q=>q.join(',')).join(' ')
  let art=ends.map(({X,Y,rx,ry},n)=>rx?`<ellipse cx="${X}" cy="${Y}" rx="${rx}" ry="${ry}" fill="${paints[n]}" fill-opacity=".12" stroke="#fff3cd" stroke-width="${1.5/scale}" stroke-dasharray="${5/scale} ${3/scale}"/>`:'').join('')
  art+=`<polyline points="${points}" fill="none" stroke="#112f3e" stroke-width="${4/scale}"/><polyline points="${points}" fill="none" stroke="#ffe0a2" stroke-width="${2/scale}"/>`
  const dx=x[256]-x[0],dy=y[256]-y[0]
  const close=Math.hypot(dx,dy)*scale<48
  const horizontal=Math.abs(dx)>=Math.abs(dy)
  ends.forEach(({X,Y},n)=>{
   const delta=close?(n?20:-20):0
   const lx=horizontal?delta*(Math.sign(dx)||1):0,ly=horizontal?0:delta*Math.sign(dy)
   art+=`<g transform="translate(${X} ${Y}) scale(${1/scale})"><path d="M0 0L${lx} ${ly}" stroke="#fff8d8" stroke-width="2"/><circle r="3" fill="#fff"/><circle class="endpoint" cx="${lx}" cy="${ly}" r="16" stroke="#fff3cc" stroke-width="2" fill="${paints[n]}"/><text x="${lx}" y="${ly+6}" fill="white" text-anchor="middle" font-family="alegreya" font-size="18" font-weight="700">${signs[n]}</text></g>`
  })
  el('#linework').innerHTML=art+`<circle id="probe" r="${5/scale}" fill="#f3b74e" stroke="#132d36" stroke-width="${2/scale}"/>`
  el('.distance').textContent=fmt(km)+' км'
  const width=chart.clientWidth,valid=h.filter(Number.isFinite),min=Math.floor(Math.min(0,...valid)/100)*100,max=Math.max(100,Math.ceil(Math.max(0,...valid)/100)*100)
  const X=k=>10+(width-20)*k/256,Y=z=>103-(z-min)/(max-min)*80
  chart.setAttribute('preserveAspectRatio','none');chart.setAttribute('viewBox','0 0 '+width+' 115')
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
  const method=document.createElement('p')
  method.textContent='Шаг профиля ≈ '+fmt(km*1000/256)+' м. Для 257 отсчётов используется интерполяция. Ячейка сетки около 1 км на общей карте и 255 м в районе Ханаана. Шаг не определяет точность измерений. По мелким перепадам выбирать локализацию нельзя.'
  el('details div').replaceChildren(method,...ends.map(({q},n)=>{
   const p=document.createElement('p');p.textContent=signs[n]+' · '+displayReading(q)+' ('+q.label+') · '+words[q.status]+(q.accuracyMeters?' ±'+fmt(q.accuracyMeters/1000)+' км':' · погрешность неизвестна')+' — '+q.sources.map(s=>s.ref+' · уровень '+s.level).join(', ');return p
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
