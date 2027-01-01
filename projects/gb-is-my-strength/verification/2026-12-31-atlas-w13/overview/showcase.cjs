const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const offline=process.env.AVRAAM_OFFLINE
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,hasTouch:true,offline:!!offline,reducedMotion:'reduce'})
 const issues=[]
 p.on('pageerror',err=>issues.push(err.message))
 p.on('request',req=>{if(offline&&/^https?:/.test(req.url()))issues.push('External resource')})
 await p.goto(offline?require('node:url').pathToFileURL(offline).href:process.env.AUDIT_BASE+'/karty/avraam/')
 await p.waitForSelector('#stage[data-map-state=ready]')
 if(!offline){await p.tap('#sequence');await p.tap('#fromSteps')}
 await p.waitForSelector('body.book-open')
 await p.evaluate(()=>document.fonts.ready)
 const at=i=>p.evaluate(i=>{bookTime.value=i*120;bookTime.dispatchEvent(new Event('input'))},i)
 const photo=async label=>{await p.waitForTimeout(330);await p.screenshot({path:''+label+'.jpg',quality:94})}
 for(const width of [1440,390]){
   await p.setViewportSize({width,height:width===1440?900:844})
   await p.tap('#wholeBook')
   await at(1.38);await photo('river-'+width)
   await at(3.55);await photo('valley-'+width)
   await at(14.5);await photo('mamre-'+width)
   await at(16.42);await photo('lot-'+width)
   await at(21.9);await photo('finish-'+width)
   const buttons=p.locator('#journeyPlaces button')
   const cues=await buttons.evaluateAll(nodes=>nodes.filter(el=>getComputedStyle(el).visibility==='visible').map(el=>el.dataset.cue))
   assert(cues.length>=6&&cues.includes('11.45')&&cues.includes('7')&&cues.includes('0'))
   for(const cue of cues){
     const key='#journeyPlaces [data-cue="'+cue+'"]'
     await p.tap(key)
     assert.equal(+await p.inputValue('#bookTime'),Number(cue)*120)
     assert.equal(await p.getAttribute('#wholeBook','aria-pressed'),'false')
     if(cue==='2')await photo('arrive-'+width)
     await p.tap('#wholeBook')
   }
   console.log(width,'Overview taps',cues.join(' '))
   await p.mouse.move(width*.64,348);await p.mouse.down();await p.mouse.move(width*.64+2,349);await p.mouse.up()
   assert.equal(await p.getAttribute('#wholeBook','aria-pressed'),'true')
   await p.tap('#quietBook')
   assert(await p.evaluate(()=>journeyPlaces.inert))
   await p.touchscreen.tap(Math.round(width/2),404)
   assert.equal(+await p.inputValue('#bookTime'),Number(cues.at(-1))*120+20)
   await p.tap('#restoreBook')
   assert(await p.evaluate(()=>!journeyPlaces.inert))
   await p.mouse.move(width*.62,348);await p.mouse.down();await p.mouse.move(width*.62+30,350,{steps:5});await p.mouse.up()
   assert.equal(await p.getAttribute('#wholeBook','aria-pressed'),'false')
   assert.equal(await p.getAttribute('#centerBook','aria-pressed'),'false')
   await p.tap('#centerBook')
   console.log(width,'PASS tremor, quiet tap, drag, restore')
 }
 assert.deepEqual(issues,[])
 console.log('PASS',offline?'offline':'HTTP')
 }finally{await b.close()}
})()
