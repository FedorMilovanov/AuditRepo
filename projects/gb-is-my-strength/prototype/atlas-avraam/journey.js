// id, display text, source, stage. Regions only move the camera.
const sequence=[
 ['ur','Ур Халдейский · южная версия','11:31',0],
 ['harran','Харран','11:31–32',0],
 ['shechem','Сихем · дубрава Море','12:6–7',1],
 ['bethel','Между Бет-Элем и Гаем','12:8',1],
 ['negev','Негев · область','12:9',1],
 ['egypt','Египет · область','12:10',2],
 ['negev','Возвращение в Негев','13:1',2],
 ['bethel','К прежнему жертвеннику','13:3–4',2],
 ['hebron','Мамре у Хеврона','13:18',3],
 ['dan','Погоня до Дана','14:14',4],
 ['hovah','Хова · спорная область','14:15',4],
 ['hebron','Дубрава Мамре','18:1',5],
 ['sodom','Лот · Содом, ориентир ±25 км','19:1',5],
 ['zoar','Лот в Цоаре · кандидат','19:22–23',5],
 ['gerar','Герар','20:1',6],
 ['beersheba','Беэр-Шева · кандидат','21:31–33',6],
 ['salem','Мория · традиционная версия','22:2–4',7],
 ['beersheba','Возвращение в Беэр-Шеву','22:19',7],
 ['hebron','Хеврон · Махпела в окрестностях','23:2, 17–20',7]
]
const regions={negev:[635,1033,340],egypt:[350,1095,630],hovah:[828,693,430]}
const journey=document.getElementById('journey')
const stepTitle=document.querySelector('#jump')
let current=-1
function endJourney(){
 journey.hidden=true;current=-1;delete main.dataset.travel
 main.querySelectorAll('[data-stop]').forEach(n=>n.removeAttribute('data-stop'))
}
function travel(i){
 const activeControl=document.activeElement
 leaveComparison();document.querySelector("#brief").textContent=notes[i];journey.style.setProperty("--done",100*(i+1)/sequence.length+"%")
 const [id,label,ref,chapter]=sequence[i]
 illustrate(i)
 closeDossier();if(current<0){if(main.dataset.activeStory!=='main')map.setStory('main')}
 endJourney();current=i;journey.hidden=false;area.selectedIndex=i<2?1:id==="egypt"?3:2;main.dataset.travel=id
 collection.revealLayers(id)
 const place=data.places.find(p=>p.id===id)
 const [x,y,w]=regions[id]||[place.x,place.y,innerWidth<560?270:510]
 const ratio=main.clientWidth/main.clientHeight
 map.flyTo(x,y-(innerWidth<=560?32:0),Math.max(w,260*ratio),420)
 if(!regions[id])main.querySelector('[data-place-id="'+id+'"]')?.setAttribute('data-stop','1')
 document.querySelector('#previous').disabled=i===0
 document.querySelector('#next').disabled=i===sequence.length-1
 if(activeControl?.disabled&&journey.contains(activeControl))stepTitle.focus({preventScroll:true})
 stepTitle.textContent=label
 document.querySelector('#stepRef').textContent=(i+1)+' / '+sequence.length+'   ·   Быт '+ref
 document.querySelector('#jump').onclick=()=>{if(place)map.open(place.id);else{dlg.showModal();document.querySelectorAll('#steps section')[chapter].scrollIntoView()}}
}
document.querySelector('#previous').onclick=()=>travel(current-1)
document.querySelector('#next').onclick=()=>travel(current+1)
document.querySelector('#end').onclick=()=>{endJourney();area.selectedIndex=0;area.onchange();document.querySelector('#begin').focus({preventScroll:true})}
document.querySelectorAll('#steps section').forEach((el,k)=>{
 const btn=document.createElement('button');btn.className='start';btn.textContent='Показать на карте →'
 btn.onclick=()=>{dlg.close();travel(sequence.findIndex(s=>s[3]===k))}
 el.querySelector('p').after(btn)
})
area.addEventListener('change',endJourney)
sites.addEventListener('change',endJourney)
main.addEventListener('click',e=>{if(e.target.closest('.me-story-chip,[data-zoom=reset]'))endJourney()})
const notes=[
 'Фарра выводит семью из Ура. Цель пути уже названа — земля Ханаанская.',
 'Семья останавливается в Харране. Отсюда Аврам отправится в Ханаан.',
 'У дубравы Море Аврам получает обещание о земле и строит жертвенник.',
 'Точка обозначает возможное место Вефиля. Шатёр стоял восточнее, между Вефилем и Гаем. Точное место неизвестно.',
 'Аврам снимает шатёр и продолжает путь на юг.',
 'Голод приводит Аврама в Египет. Место его пребывания не названо.',
 'Из Египта Аврам вместе с Сарой и Лотом возвращается в Негев.',
 'Аврам возвращается туда, где прежде стоял его шатёр.',
 'После расставания с Лотом Аврам селится у дубравы Мамре.',
 'Узнав о пленении Лота, Аврам собирает своих людей и идёт в погоню.',
 'В рассказе Хова находится к северу от Дамаска. Её положение спорно.',
 'В знойный час Авраам сидит у входа в шатёр. Здесь начинается встреча с тремя путниками.',
 'Теперь повествование следует за Лотом. Вечером у ворот Содома он встречает двух ангелов.',
 'К восходу солнца Лот достигает Цоара.',
 'В рассказе появляется Авимелех, царь Герара.',
 'У колодца Авраам и Авимелех скрепляют клятвой свой договор.',
 'Земля Мория названа в тексте. Связь с Иерусалимом опирается на традицию.',
 'Авраам возвращается к слугам. Вместе они отправляются в Беэр-Шеву.',
 'После смерти Сарры Авраам приобретает поле и пещеру Махпела близ Мамре.'
]
