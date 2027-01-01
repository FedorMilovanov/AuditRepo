const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const p=await b.newPage({viewport:{width:412,height:915},isMobile:true,hasTouch:true,deviceScaleFactor:2})
 const requests=[],issues=[]
 p.on('pageerror',err=>issues.push(err.message))
 p.on('request',req=>{const url=req.url()
   if(url.includes('/panoramas-')||req.resourceType()==='media')requests.push([req.resourceType(),url.split('/').pop()])
   if(/^http/.test(url)&&!url.startsWith(process.env.AUDIT_BASE))issues.push('External resource')
 })
 await p.goto(process.env.AUDIT_BASE+'/karty/avraam/')
 await p.waitForSelector('#stage[data-map-state=ready]')
 await p.evaluate(()=>document.fonts.ready)
 assert(!requests.length)
 for(let i=0;i<2;i++){
  await p.tap('#sequence')
  await p.tap('#fromSteps')
  await p.waitForSelector('body.book-open')
  if(!i)await p.tap('#leaveBook')
 }
 await p.tap('#wholeBook')
 await p.tap('#playBook')
 let last=0
 for(const [w,h] of [[412,915],[915,412],[360,780],[780,360],[393,873],[873,393],[384,854],[854,384],[432,960],[960,432],[320,568],[568,320],[412,915]]){
   await p.setViewportSize({width:w,height:h})
   await p.waitForTimeout(580)
   const m=await p.evaluate(()=>{
     const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'
     const stops=[...journeyPlaces.children].filter(visible)
     const keys=[...stops,playBook,landBook,wholeBook,centerBook,storyBook,openContents,quietBook,leaveBook]
     const bad=keys.filter(el=>{
        const r=el.getBoundingClientRect()
        return r.left<-.1||r.top<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1||r.height<43.95||r.width<43.95||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
     }).map(el=>el.id||el.textContent)
     return {bad,stops:stops.length,clock:+bookTime.value,mode:wholeBook.getAttribute('aria-pressed'),engines:document.querySelectorAll('.me-map').length,
        excess:Math.max(document.body.scrollWidth-innerWidth,document.body.scrollHeight-innerHeight)}
   })
   console.log(w,h,JSON.stringify(m))
   if(m.engines!==1||m.excess>1||m.bad.length||m.mode!=='true'||m.clock<last||m.stops<4)issues.push([w,h,m])
   last=m.clock
 }
 await p.tap('#playBook')
 const info=await p.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('/panoramas-')).map(e=>e.decodedBodySize))
 console.log('Panorama requests',requests,'body bytes',info)
 assert(requests.length===1&&requests[0][0]==='fetch'&&info[0]===787375)
 assert.deepEqual(issues,[])
 console.log('PASS 13 viewport states, 12 rotations, single panorama request after two entries, no media')
 }finally{await b.close()}
})()
