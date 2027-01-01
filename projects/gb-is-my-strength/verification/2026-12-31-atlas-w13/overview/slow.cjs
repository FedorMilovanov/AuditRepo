const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const offline=process.env.AVRAAM_OFFLINE
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const p=await b.newPage({viewport:{width:1024,height:768},offline:true})
 const issues=[]
 p.on('pageerror',err=>issues.push(err.message))
 p.on('request',req=>{if(/^https?:/.test(req.url()))issues.push('External resource')})
 await p.goto(require('node:url').pathToFileURL(offline).href)
 await p.waitForSelector('body.book-open')
 await p.click('#rateBook');await p.click('#rateBook')
 const epoch=Date.now()
 await p.clock.install({time:new Date(epoch)})
 await p.clock.pauseAt(new Date(epoch+1500))
 const read=()=>p.evaluate(()=>{
   const v=document.querySelector('#stage .me-canvas svg').viewBox.baseVal
   return [v.x+v.width/2,v.y+v.height/2,v.width,+document.getElementById('bookTime').value]
 })
 for(const cut of [14,15,17,21]){
   for(const margin of [12,1]){
     await p.evaluate(t=>{
       bookTime.value=t;bookTime.dispatchEvent(new Event('input'))
       playBook.click()
     },cut*120-margin)
     let prev=await read(),peak=0
     for(let i=0;i<35;i++){
       await p.clock.fastForward(250)
       const a=await read()
       peak=Math.max(peak,Math.hypot(a[0]-prev[0],a[1]-prev[1])/a[2])
       prev=a
     }
     await p.evaluate(()=>playBook.click())
     console.log('2x',cut,margin/10,'seconds left','peak',peak.toFixed(5),'time',prev[3])
     assert(peak<.13&&prev[3]>=cut*120)
   }
 }
 assert.deepEqual(issues,[])
 console.log('PASS 8 transfers at 2x with repeated delayed frames')
 }finally{await b.close()}
})()
