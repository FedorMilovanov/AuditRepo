const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:2,isMobile:true,reducedMotion:'no-preference',offline:true})
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('External resource')})
 await p.goto(require('node:url').pathToFileURL(require("node:path").resolve(process.argv[2]||"GB-Avraam-Mamre.html")).href)
 await p.waitForSelector('body.book-open')
 await p.tap('#rateBook');await p.tap('#rateBook')
 await p.evaluate(()=>{
   window.testResult={seen:[],time:0,backwards:0,frames:0,cache:0}
   const watch=()=>{
     const r=window.testResult,t=+bookTime.value
     if(t<r.time)r.backwards++
     r.time=t;r.frames++
     r.cache=Math.max(r.cache,caravanFrame.prints.frames.size)
     if(!r.seen.includes(panoramaName.textContent))r.seen.push(panoramaName.textContent)
     if(t<1440)requestAnimationFrame(watch)
   }
   watch()
 })
 await p.tap('#playBook')
 await p.waitForFunction(()=>window.testResult.time>165,undefined,{timeout:60000})
 await p.tap('#wholeBook')
 await p.waitForTimeout(500)
 await p.screenshot({path:'overview.jpg',quality:92})
 await p.tap('#centerBook')
 await p.waitForFunction(()=>window.testResult.time>339,undefined,{timeout:60000})
 await p.tap('#quietBook')
 await p.waitForTimeout(600)
 await p.screenshot({path:'hills.jpg',quality:92})
 await p.tap('#restoreBook')
 await p.waitForFunction(()=>window.testResult.time>633,undefined,{timeout:60000})
 await p.tap('#dayBook')
 await p.waitForSelector('body[data-art=F]')
 await p.waitForFunction(()=>playBook.title==='Сначала',undefined,{timeout:150000})
 await p.screenshot({path:'end.jpg',quality:92})
 const r=await p.evaluate(()=>window.testResult)
 console.log(JSON.stringify({profile:'390x844 DPR 2, offline 2x',...r,errors}))
 assert(!r.backwards&&r.time===1440&&r.seen.length===14&&r.cache<=2)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
