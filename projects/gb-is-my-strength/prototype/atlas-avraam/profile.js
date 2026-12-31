const cross=document.querySelector('#cross')
const from=cross.querySelector('#from'),to=cross.querySelector('#to')
const trace=cross.querySelector('svg'),slider=cross.querySelector('input')
for(const p of data.places.filter(p=>p.renderSinglePoint!==false)){
 for(const el of [from,to])el.add(new Option(p.name,p.id))
}
from.value='ur';to.value='harran'
const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:1})
function draw(){
 if(to.value===from.value)return
 const pair=profiles[from.value+'|'+to.value]
 const [km,list]=pair||profiles[to.value+'|'+from.value]
 const h=pair?list:list.slice().reverse()
 const valid=h.filter(Number.isFinite)
 const lo=Math.floor(Math.min(0,...valid)/100)*100
 const hi=Math.max(100,Math.ceil(Math.max(0,...valid)/100)*100)
 const w=trace.clientWidth,height=199;trace.setAttribute('preserveAspectRatio','none')
 trace.setAttribute('viewBox','0 0 '+w+' 199')
 const x=i=>43+i*(w-53)/256,y=n=>158-(n-lo)/(hi-lo)*134
 let lines='',fill='',water=''
 for(let i=0;i<257;i++){
   if(h[i]==="missing")continue
   if(h[i]===null){water+='<rect x="'+x(i)+'" y="24" width="'+((w-53)/256+.25)+'" height="134" fill="#cae3e7"/>';continue}
   const start=!Number.isFinite(h[i-1])
   const p=x(i).toFixed(2)+','+y(h[i]).toFixed(2)
   lines+=(start?'M':'L')+p
   fill+=(start?'M'+x(i)+',158':'')+'L'+p+(!Number.isFinite(h[i+1])?'L'+x(i)+',158Z':'')
 }
 const marks=[0,1,2].map(j=>{const z=lo+j*(hi-lo)/2
 return '<path stroke="#babab0" stroke-dasharray="3 4" d="M43 '+y(z)+'H'+w+'"/><text x="35" y="'+(y(z)+4)+'" text-anchor="end">'+z+'</text>'
 }).join('')
 trace.innerHTML='<g font-family="Arial" font-size="12" fill="#344c49">'+water+marks+'<text x="6" y="12">м</text><text x="43" y="181">0</text><text x="'+(w-5)+'" text-anchor="end" y="181">'+fmt(km)+' км</text><path d="'+fill+'" fill="#d2a257" fill-opacity=".52"/><path d="'+lines+'" fill="none" stroke="#996129" stroke-width="1.7"/><path id="cursor" stroke="#114c51" stroke-width="1.6"/></g>'
 cross.querySelector('h3').textContent=fmt(km)+' км по геодезической линии'
 slider.oninput=()=>{
  const i=+slider.value
  trace.querySelector('#cursor').setAttribute('d','M'+x(i)+' 19V161')
  const txt=fmt(km*i/256)+' км от начала · '+(h[i]==='missing'?'нет данных':h[i]===null?'водоём':'высота ≈ '+h[i]+' м')
  cross.querySelector('output').textContent=txt;slider.setAttribute('aria-valuetext',txt)
 }
 slider.oninput()
}
for(const el of [from,to])el.onchange=()=>{
 const other=el===from?to:from
 if(other.value===el.value)other.selectedIndex=(el.selectedIndex+1)%el.options.length
 draw()
}
cross.querySelector('#swap').onclick=()=>{const v=from.value;from.value=to.value;to.value=v;slider.value=256-slider.value;draw()}
document.querySelector('#profile').onclick=()=>{cross.showModal();draw()}
new ResizeObserver(()=>{if(cross.open)draw()}).observe(trace)
