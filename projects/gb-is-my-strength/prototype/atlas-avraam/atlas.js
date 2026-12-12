const names=['Из Ура в Харран','Призвание и Ханаан','Египет и возвращение','Дубрава Мамре','Война царей','Содом и Цоар','Колодцы юга','Гора Мория']
const chapters=document.querySelector('#chapters')
data.stages.forEach((s,i)=>{
 const b=document.createElement('button')
 const num=document.createElement('span'),txt=document.createElement('span'),note=document.createElement('small')
 num.textContent=s.n;txt.textContent=names[i];note.textContent=s.r;txt.append(note);b.append(num,txt)
 b.onclick=()=>travel(sequence.findIndex(q=>q[3]===i))
 chapters.append(b)
})
document.querySelector('#begin').onclick=()=>travel(0)
function reflect(){
 for(const [i,b] of [...chapters.children].entries())b.setAttribute('aria-current',String(sequence[current]?.[3]===i))
}
new MutationObserver(reflect).observe(stepTitle,{childList:true})
new MutationObserver(reflect).observe(journey,{attributes:true,attributeFilter:['hidden']})
// East-west length per degree on WGS84 along the central parallel, not a path length.
function ruler(){
 const m=camera.getScreenCTM(),v=camera.viewBox.baseVal
 if(!m||m.a<=0)return
 const latitude=41.2-(v.y+v.height/2)*23*Math.cos(33*Math.PI/180)/1900
 const phi=latitude*Math.PI/180
 const kmPerDegree=6378.137*Math.PI/180*Math.cos(phi)/Math.sqrt(1-0.0066943799901413165*Math.sin(phi)**2)
 const pxPerKm=m.a*1900/23/kmPerDegree
 const km=[500,250,200,100,50,25,20,10,5,2,1].find(k=>pxPerKm*k<=122)||1
 const bar=document.querySelector('#ruler')
 bar.querySelector('i').style.width=km*pxPerKm+'px'
 bar.querySelector('output').textContent=km+' км'
 bar.dataset.latitude=latitude.toFixed(5)
}
new MutationObserver(ruler).observe(camera,{attributes:true,attributeFilter:['viewBox']})
new ResizeObserver(ruler).observe(main)
ruler()
