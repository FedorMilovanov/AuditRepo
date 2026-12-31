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
 camera.style.setProperty("--min-type",Math.min(16,11/m.a)+"px");camera.style.setProperty("--max-type",17/m.a+"px");camera.style.setProperty("--halo",2/m.a+"px")
 // Preserve the complete name and its halo inside the mapped water body.
 for(const el of camera.querySelectorAll('.seaName')){
  const px=m.a*Number(el.getAttribute('font-size'))
  const mode=px<9?'none':'inline'
  const original=el.dataset.origin||(el.dataset.origin=el.getAttribute('transform'))
  const tr=original+' scale('+Math.min(1,21/px)+')'
  if(el.getAttribute('transform')!==tr)el.setAttribute('transform',tr)
  if(el.style.display!==mode)el.style.display=mode
 }
 const latitude=41.2-(v.y+v.height/2)*23*Math.cos(33*Math.PI/180)/1900
 const phi=latitude*Math.PI/180
 const kmPerDegree=6378.137*Math.PI/180*Math.cos(phi)/Math.sqrt(1-0.0066943799901413165*Math.sin(phi)**2)
 const pxPerKm=m.a*1900/23/kmPerDegree
 const km=[500,250,200,100,50,25,20,10,5,2,1].find(k=>pxPerKm*k<=122)||1
 const bar=document.querySelector('#ruler')
 const parent=getComputedStyle(document.querySelector("#rail")).display==="none"?main:document.querySelector(".railEnd")
 if(bar.parentElement!==parent)parent.append(bar)
 bar.title="Масштаб по широте центра карты"
 bar.querySelector('i').style.width=km*pxPerKm+'px'
 bar.querySelector('output').textContent=km+' км'
 bar.dataset.latitude=latitude.toFixed(5)
}
new MutationObserver(ruler).observe(camera,{attributes:true,attributeFilter:['viewBox']})
new ResizeObserver(ruler).observe(main)
ruler()
// Locator uses the same projection, art and live camera as the main SVG.
const finder=document.querySelector('#finder')
function locate(){
 const v=camera.viewBox.baseVal
 const l=Math.max(0,v.x),t=Math.max(0,v.y),r=Math.min(1900,v.x+v.width),b=Math.min(1430,v.y+v.height)
 const box=finder.querySelector('rect')
 for(const [k,val] of Object.entries({x:l,y:t,width:r-l,height:b-t}))box.setAttribute(k,val)
 finder.querySelector('path').setAttribute('d','M0 0H1900V1430H0Z M'+l+' '+t+'H'+r+'V'+b+'H'+l+'Z')
 finder.hidden=r-l>1830&&b-t>1340
}
function locateArt(){finder.querySelector('image').setAttribute('href',images[chosen])}
artwork.addEventListener('change',locateArt)
finder.onclick=()=>{leaveComparison();endJourney();area.selectedIndex=0;area.onchange()}
new MutationObserver(locate).observe(camera,{attributes:true,attributeFilter:['viewBox']})
locateArt();locate()
