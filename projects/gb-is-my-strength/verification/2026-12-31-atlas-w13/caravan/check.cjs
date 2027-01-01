const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const file=process.argv[2]||'book.html'
const names=['ur','view-middle','harran','view-bekaa','samaria','negev','view-sinai','nile']
const profiles=[[1440,900],[390,844],[320,568],[568,320],[844,390],[768,1024],[1024,768],[1280,720]]
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,args:['--disable-gpu']})
 try{
 const errors=[],outside=[],result=[]
 const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true,reducedMotion:'reduce'})
 p.on('pageerror',err=>{errors.push(err.message);console.log('Error',err.message)})
 p.on('request',req=>{if(/^https?:/.test(req.url()))outside.push(req.url().slice(0,100))})
 await p.context().setOffline(true)
 await p.goto(pathToFileURL(file).href,{timeout:65000})
 await p.waitForSelector('body.book-open')
 const jump=async pos=>p.evaluate(pos=>{bookTime.value=pos;bookTime.dispatchEvent(new Event('input'))},pos)
 const wait=async k=>p.waitForFunction(([k,key])=>{
  const st=document.querySelector('#stage').dataset
  return document.querySelector('#area').value===key && (key.includes('view-')?st.terrainRegion==='ready':document.querySelector('#'+key+'Dem').getAttribute('visibility')==='visible') && !['loading','unavailable'].includes(st.terrainRegion)&&!['loading','unavailable'].includes(st.terrainDetail)
 },[k,names[k]],{timeout:10000})
 for(const [width,height] of profiles) {
   await p.setViewportSize({width,height})
   await p.waitForTimeout(100)
   for(let k=0;k<8;k++){
     await jump(k*120+62)
     await wait(k).catch(async e=>{console.log('failed',width,k,await p.evaluate(()=>[stage.dataset.terrainDetail,stage.dataset.terrainRegion,document.querySelector('.me-canvas svg').getAttribute('viewBox'),area.value]));throw e})
     const stats=await p.evaluate(()=>{
       const rect=e=>e.getBoundingClientRect()
       const r=rect(ruler),g=rect(stage),z=rect(stage.querySelector('.me-zoom'))
       return {width:innerWidth,height:innerHeight,chapter:area.value,detail:stage.dataset.terrainDetail,mid:stage.dataset.terrainRegion,
        overflowX:Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)-innerWidth,
        overflowY:Math.max(document.body.scrollHeight,document.documentElement.scrollHeight)-innerHeight,
        cut:Math.round(Math.max(0,g.x-r.x,r.right-g.right,r.bottom-g.bottom)),overlap:Math.max(0,Math.round(r.right-z.x)),
        controls:[prevBook,playBook,nextBook,aboutBook,leaveBook,centerBook,dayBook,panorama,viewsBook.querySelector('[aria-current=true]')].filter(el=>{const box=rect(el);return box.height<43.95||box.width<43.95||box.x<-.5||box.right>innerWidth+.5||box.bottom>innerHeight+1||!el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))}).map(e=>e.id||e.textContent),
        map:[Math.round(g.width),Math.round(g.height)]}
     })
     if(stats.controls.length||stats.cut||stats.overlap||stats.overflowY>1||stats.overflowX>1)console.log('layout',JSON.stringify(stats))
     result.push(stats)
     if((width===1440&&[0,4].includes(k))||(width===390&&k===3)||(width===320&&k===5)||(width===844&&k===6))await p.screenshot({path:'book-'+width+'-'+k+'.jpg',quality:92})
   }
   console.log(width,height,'all 8')
 }
 fs.writeFileSync('book-qa.json',JSON.stringify(result,null,2))
 await p.setViewportSize({width:390,height:844})
 await p.tap('#prevBook');assert.equal(await p.locator('#area').inputValue(),names[6])
 await p.tap('#playBook');assert.equal(await p.locator('#bookTime').inputValue(),'740')
 await p.tap('#dayBook');await p.waitForFunction(()=>document.body.dataset.art==='F')
 await p.tap('#dayBook');await p.waitForFunction(()=>document.body.dataset.art==='H')
 await p.tap('#aboutBook');await p.waitForSelector('#bookDialog[open]');await p.keyboard.press('Escape')
 assert(await p.locator('body.book-open').count())
 await p.tap('#panorama');assert(await p.locator('body.zoom-book').count())
 await p.keyboard.press('Escape');await wait(6)
 await p.tap('#leaveBook');await p.waitForSelector('body:not(.book-open)')
 await wait(6)
 await p.tap('#prior');assert(await p.locator('#stage[data-base-only]').count())
 await p.tap('#current');assert.equal(await p.locator('#stage[data-base-only]').count(),0)
 await p.tap('#begin')
 for(let i=1;i<=19;i++){
   if(i!==1)await p.tap('#next')
   assert((await p.locator('#stepRef').textContent()).startsWith(i+' / 19'))
   if([1,3,9].includes(i)){
     await p.tap('#jump')
     await p.waitForSelector('.me-panel--open')
     await p.keyboard.press('Escape')
     await p.locator('.me-panel--open').waitFor({state:'hidden'})
   }
   if([5,6,7,11].includes(i))assert.equal(await p.locator('#stage [data-stop]').count(),0)
 }
 await p.tap('#end');await p.tap('#enterBook');await wait(6)
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.tap('#playBook');await p.waitForFunction(()=>Number(bookTime.value)>742)
 await p.tap('#playBook')
 const frozen=await p.locator('#bookTime').inputValue()
 await p.waitForTimeout(300)
 assert.equal(await p.locator('#bookTime').inputValue(),frozen)
 await jump(958);await p.tap('#playBook')
 await p.waitForFunction(()=>bookTime.value==='960'&&playBook.textContent.includes('Сначала'))
 await p.tap('#playBook');await p.waitForFunction(()=>+bookTime.value>0&&+bookTime.value<110);await p.tap('#playBook')
 await jump(537);await wait(4)
 await p.setViewportSize({width:1440,height:900})
 await p.waitForTimeout(700)
 await p.screenshot({path:'caravan.jpg',quality:94})
 await p.keyboard.press('Escape');await p.waitForSelector('body:not(.book-open)')
 await p.emulateMedia({media:'print'})
 assert.equal(await p.locator('#windowView').isVisible(),false)
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[])
 console.log('Offline. Playback, pause, replay, seek, orientation, day/night, reduced motion, dialog, comparison, 19 events, dossiers 1/3/9, print visibility: OK. No external requests or page errors.')
 assert(result.every(r=>!r.controls.length&&r.cut===0&&r.overlap===0&&r.overflowX<=1&&r.overflowY<=1))
 }finally{await b.close()}
})()
