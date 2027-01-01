const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const offline=process.env.AVRAAM_OFFLINE
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const p=await b.newPage({viewport:{width:360,height:800},deviceScaleFactor:1,hasTouch:true,offline:!!offline,reducedMotion:'reduce'})
 const issues=[]
 p.on('pageerror',err=>issues.push(err.message))
 p.on('request',req=>{if(offline&&/^https?:/.test(req.url()))issues.push('External resource')})
 await p.goto(offline?require('node:url').pathToFileURL(offline).href:process.env.AUDIT_BASE+'/karty/avraam/')
 await p.waitForSelector('#stage[data-map-state=ready]')
 if(!offline){await p.tap('#sequence');await p.tap('#fromSteps')}
 await p.waitForSelector('body.book-open')
 const names=['Из Ура','Евфрата','Харрана','Бекаа','Сихем','Восточнее','югу','Синай','В Египет','Возвращение','Ханаан','Негеве','прежнего','Мамре','Дана','Дамаска','Три путника','Лот у ворот','Бегство','Гераре','Клятва','Исаак','Беэр-Шеву','пещера']
 const cues=[0,1,2,3,4,4.45,5,6,7,8,9,10,11,11.45,12,13,14,15,16,17,18,19,20,21]
 const out=process.argv[2]||'menu-results'
 require('node:fs').mkdirSync(out,{recursive:true})
 for(const [w,h] of [[320,568],[568,320],[390,844],[1440,900]]){
    await p.setViewportSize({width:w,height:h})
    await p.waitForTimeout(140)
    await p.tap('#openContents')
    await p.waitForSelector('#journeyContents[open]')
    const m=await p.evaluate(()=>{
      const panel=document.querySelector('#journeyContents'),r=openContents.getBoundingClientRect()
      return [panel.scrollWidth-panel.clientWidth,panel.querySelectorAll('nav button').length,r.height,panel.querySelectorAll('[aria-current=true]').length,[...panel.querySelectorAll('nav button')].filter(e=>e.scrollWidth>e.clientWidth+1).length]
    })
    console.log(w,h,m)
    await p.screenshot({path:out+'/menu-'+w+'.jpg',quality:92})
    assert(m[0]<2&&m[1]===24&&m[2]>=44&&m[3]===1&&m[4]===0)
    await p.keyboard.press('Escape')
    await p.waitForSelector('#journeyContents',{state:'hidden'})
    const choices=w===390?[...cues.keys()]:[14,17,23]
    for(const i of choices){
      await p.tap('#openContents')
      await p.locator('#journeyContents nav button').nth(i).tap()
      assert.equal(+await p.inputValue('#bookTime'),cues[i]*120)
      assert((await p.innerText('#panoramaName')).includes(names[i]))
      assert(await p.evaluate(()=>document.activeElement===playBook))
    }
    await p.screenshot({path:out+'/page-'+w+'.jpg',quality:92})
 }
 assert.deepEqual(issues,[])
 console.log('PASS 33 selections, 24 chapters, 4 layouts, keyboard and focus',offline?'offline':'HTTP')
 }finally{await b.close()}
})()
