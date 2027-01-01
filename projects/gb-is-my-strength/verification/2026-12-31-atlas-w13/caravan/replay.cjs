const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,args:['--disable-gpu']})
 try{
 const errors=[],outside=[]
 const p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'})
 p.on('pageerror',err=>{errors.push(err.message);console.log(err.message)})
 p.on('request',req=>{if(/^https?:/.test(req.url()))outside.push(req.url().slice(0,100))})
 await p.context().setOffline(true)
 await p.goto(pathToFileURL(process.argv[2]||'book.html').href,{timeout:65000})
 await p.waitForSelector('body.book-open')
 await p.locator('#playBook').click()
 const data=await p.evaluate(async()=>{
    const visits=[],t0=performance.now()
    const active=()=>document.querySelector('#viewsBook button[aria-current=true]').textContent
    while(true){
      await new Promise(ok=>setTimeout(ok,97))
      const pos=Number(bookTime.value),last=visits.at(-1),now=performance.now()
      if(!last||last.key!==active())visits.push({key:active(),start:pos,time:Math.round(now-t0),ready:null,ticks:0})
      const q=visits.at(-1)
      if(!q.ready&&![stage.dataset.terrainRegion,stage.dataset.terrainDetail].some(v=>['loading','unavailable'].includes(v)))q.ready=pos
      q.ticks++
      if(pos===960&&playBook.textContent.includes('Сначала'))break
      if(now-t0>119000)throw Error('playback did not complete')
    }
    return {visits,milliseconds:Math.round(performance.now()-t0)}
 })
 console.log(JSON.stringify(data))
 fs.writeFileSync('playback.json',JSON.stringify({data,errors,outside},null,2))
 assert.equal(data.visits.length,8)
 assert(data.visits.every(row=>row.ready!==null))
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[])
 }finally{await b.close()}
})()
