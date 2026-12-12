// Coordinates in each uncropped facsimile at a reference width of 1600.
// left, baseline centre, width. Transcriptions omit cantillation and vowels.
const concordance={
 '006b':[
 ['babylon','Вавилон','11:9','בבל',1209,644,60,'Название города в рассказе о смешении языков.'],
 ['ur','Ур','11:31','מאור',424,1121,80,'«Из Ура». На карте показана южная версия локализации.'],
 ['harran','Харран','11:31','חרן',265,1161,47,'Семья Фарры останавливается в Харране.']],
 '007a':[
 ['harran','Харран','12:4','מחרן',1058,688,62,'«Из Харрана». Предлог соединён с названием города.'],
 ['shechem','Сихем','12:6','שכם',1226,996,73,'Аврам проходит по земле Ханаана до Сихема.'],
 ['bethel','Бет-Эль','12:8','בית אל',1113,1267,90,'Шатёр стоит между Бет-Элем на западе и Гаем на востоке.'],
 ['egypt','Египет','12:10','מצרימה',746,447,132,'«В Египет». В стихе указана страна, конкретный город не назван.']],
 '007b':[
 ['sodom','Содом','13:12','סדם',1213,804,67,'Лот ставит шатры до Содома. Местоположение города спорно.'],
 ['hebron','Хеврон','13:18','בחברון',705,720,122,'«В Хевроне». Здесь в рассказе упомянута дубрава Мамре.']],
 '008a':[
 ['dan','Дан','14:14','דן',1286,697,34,'Аврам преследует захватчиков до Дана.'],
 ['damascus','Дамаск','14:15','לדמשק',1261,810,104,'Дамаск служит ориентиром для Ховы. Вход Аврама в город здесь не описан.']],
 '009b':[
 ['hebron','Мамре','18:6','אברהם',1017,779,102,'Имя Авраама в сцене угощения. Место действия названо в Быт. 18:1 на предыдущем листе.']]
}
function mountMargins(root,places,terrain,locate,go){
 const box=root.querySelector('#passages')
 const picture=root.querySelector('#glass img')
 const mark=root.querySelector('#wordMark')
 const glass=root.querySelector('#glass')
 let active=null
 function position(){
  if(!active||!picture.naturalWidth)return
  const [, , , ,x,y,w]=active,scale=picture.width/1600
  mark.style.cssText='left:'+x*scale+'px;top:'+(y-20)*scale+'px;width:'+w*scale+'px;height:'+40*scale+'px'
 }
 function center(){
  if(!active)return
  position()
  glass.scrollTo(mark.offsetLeft+mark.offsetWidth/2-glass.clientWidth/2,mark.offsetTop+mark.offsetHeight/2-glass.clientHeight/2)
 }
 new ResizeObserver(position).observe(picture)
 function mapButton(id,label){
  const p=places.get(id)
  const button=document.createElement('button')
  button.className='folioMap'
  button.onclick=()=>go(id,active)
  const point=Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.renderSinglePoint!==false
  const g=document.createElementNS('http://www.w3.org/2000/svg','svg')
  g.setAttribute('viewBox','0 0 1900 1430')
  g.setAttribute('aria-hidden','true')
  g.innerHTML='<image width="1900" height="1430" preserveAspectRatio="none"/>'+
   (point?'<circle cx="'+p.x+'" cy="'+p.y+'" r="60" fill="#fdbe5538" stroke="#ffe0a2" stroke-width="9"/><circle cx="'+p.x+'" cy="'+p.y+'" r="24" fill="#ffe5a7" stroke="#462512" stroke-width="8"/>':'<text x="192" y="1155" font-size="152" fill="#fff2ca">Египет</text>')
  g.firstChild.setAttribute('href',terrain)
  const title=document.createElement('span')
  title.textContent=label||p.name
  const hint=document.createElement('small')
  hint.textContent=(id==='sodom'||id==='ur'?'Версия · ':point?'':'Область · ')+'К досье →'
  title.append(hint);button.append(g,title)
  return button
 }
 function clear(){active=null;mark.hidden=true}
 function render(row,initial){
  clear();box.replaceChildren()
  const key=row.file.split('/').pop().split('.')[0],passages=concordance[key]
  if(!passages){box.append(mapButton(row.places[0]));return}
  const head=document.createElement('label')
  head.textContent='Найти в рукописи'
  const controls=document.createElement('span');controls.className='words'
  const details=document.createElement('aside')
  box.append(head,controls,details)
  for(const entry of passages){
   const [id,name,ref,word,x,y,w,description]=entry
   const button=document.createElement('button')
   button.textContent=name;button.setAttribute('aria-pressed','false')
   controls.append(button)
   button.onclick=()=>{
    active=entry
    for(const node of controls.children)node.setAttribute('aria-pressed',String(node===button))
    mark.hidden=false
    details.innerHTML='<b dir="rtl" lang="he">'+word+'</b>　Быт. '+ref+'<br>'+description
    details.append(mapButton(id,name))
    locate(center)
    if(root.clientWidth<900){const panel=box.closest('article');panel.scrollTop+=box.getBoundingClientRect().top-panel.getBoundingClientRect().top-10}
   }
  }
  if(initial)controls.children[passages.indexOf(initial)]?.click()
 }
 return {render,clear,center}
}
