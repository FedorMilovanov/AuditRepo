const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const errors=[]
 const p=await b.newPage({viewport:{width:360,height:800},reducedMotion:'no-preference',isMobile:true,hasTouch:true,deviceScaleFactor:3})
 p.on('pageerror',err=>errors.push(err.message))
 p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Network')})
 await p.context().setOffline(true)
 await p.goto(pathToFileURL(process.argv[2]).href,{timeout:65000})
 await p.waitForSelector('body.book-open')
 for (const [width,height] of [[360,800],[800,360],[412,915],[915,412]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(500)
   await p.tap('#playBook')
   await p.waitForFunction(()=>Number(document.getElementById('bookTime').value)%120>6)
   await p.tap('#playBook')
   await p.tap('#landBook')
   await p.waitForSelector('body.land-book')
   await p.tap('#stage [data-zoom=in]')
   await p.tap('#centerBook')
   await p.tap('#landBook')
   await p.waitForTimeout(180)
   const m=await p.evaluate(()=>({
     dpr:window.devicePixelRatio,excess:Math.max(document.body.scrollWidth-innerWidth,document.body.scrollHeight-innerHeight),
     phase:Number(bookTime.value),h:caravanFrame.height,w:caravanFrame.width,cache:caravanFrame.prints.frames.size,zoom:document.body.classList.contains('land-book')
   }))
   console.log(width,height,m)
   assert(m.dpr===3&&m.excess<=1&&m.cache<=2&&m.cache>0&&m.w>0&&!m.zoom)
   await p.tap('#nextBook')
   await p.waitForTimeout(620)
 }
 assert.deepEqual(errors,[])
 console.log('PASS touch and 3x rotation offline')
 }finally{await b.close()}
})()
