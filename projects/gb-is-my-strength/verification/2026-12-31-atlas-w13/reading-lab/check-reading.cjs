// Run with Node and Playwright. CHROMIUM may point to a local Chromium executable.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const file=path.resolve(process.argv[2]||'GB-Avraam-Motion.html')
const url=pathToFileURL(file).href
const env=process.env.CHROMIUM ? {executablePath:path.resolve(process.env.CHROMIUM)} : {}
;(async()=>{
 const b=await chromium.launch({...env,args:['--disable-gpu','--disable-dev-shm-usage']})
 const errors=[]
 const shots=[]
 try{
  async function view(width,height,reducedMotion='no-preference',javaScriptEnabled=true) {
   const p=await b.newPage({viewport:{width,height},locale:'ru-RU',reducedMotion,javaScriptEnabled,hasTouch:width<600,isMobile:width<600})
   p.setDefaultTimeout(12000)
   p.on('pageerror',e=>errors.push(e.message))
   await p.context().setOffline(true)
   await p.goto(url)
   if(javaScriptEnabled){
    await p.waitForSelector('#stage[data-map-state=ready]')
    await p.waitForFunction(()=>document.querySelector('#trail').prints)
    await p.waitForTimeout(580)
   }
   return p
  }
  async function verifySize(width,height) {
   const p=await view(width,height,width===320?'reduce':'no-preference')
   const state=await p.evaluate(()=>{
    const $=q=>document.querySelector(q)
    const r=q=>$(q).getBoundingClientRect()
    const live=['#motion','#timeLeaf','#jump','#previous','#next','#end','#earth','#widen','#begin','#artwork','#sites','#museum','#profile','#sequence','#area']
    const bad=live.filter(sel=>{
     const a=r(sel)
     return a.width&&a.height&&!(a.x>=-1&&a.y>=-1&&a.bottom<=innerHeight+1&&a.right<=innerWidth+1&&$(sel).contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)))
    })
    return {width:innerWidth,height:innerHeight,map:Math.round(r('#stage').height),bad,overflow:document.documentElement.scrollWidth-innerWidth}
   })
   shots.push(state);console.log(JSON.stringify(state))
   if(state.bad.length||state.map<90||state.overflow>1)errors.push(JSON.stringify(state))
   const prev=await p.locator('#timeLeaf').inputValue()
   assert.equal(prev,'0')
   await p.click('#motion')
   await p.waitForTimeout(390)
   assert.notEqual(await p.locator('#timeLeaf').inputValue(),'0')
   if(width!==320)await p.click('#motion')
   const t=await p.locator('#timeLeaf').inputValue()
   await p.waitForTimeout(130)
   assert.equal(await p.locator('#timeLeaf').inputValue(),t)
   if(await p.locator('#earth').isVisible()){
    const snapshot=()=>p.evaluate(()=>[document.querySelector('.me-canvas svg').getAttribute('viewBox'),document.querySelector('#stage').dataset.travel,document.querySelector('#timeLeaf').value])
    const step=await snapshot()
    await p.click('#earth')
    await p.waitForTimeout(140)
    assert.equal(await p.locator('#me-markers').isVisible(),false)
    for(const id of ['#relief','#detailDem','#modern-hydrography'])assert(await p.locator(id).isVisible())
    assert.deepEqual(await snapshot(),step)
    await p.keyboard.press('Escape')
    await p.waitForTimeout(80)
    assert.deepEqual(await snapshot(),step)
    assert.equal(await p.locator('#earth').getAttribute('aria-pressed'),'false')
   }
   if(width===1440||width===390){
    await p.click('#widen')
    await p.waitForTimeout(170)
    assert(await p.locator('#stage').isVisible())
    assert.equal(await p.locator('#timeLeaf').inputValue(),t)
    await p.click('#widen')
    await p.locator('#timeLeaf').focus()
    await p.keyboard.press('End')
    assert.equal(await p.locator('#timeLeaf').inputValue(),'1000')
    assert.equal(await p.locator('#act').textContent(),'У дубравы')
    assert.equal(await p.locator('#motion').textContent(),'Сначала')
    await p.click('#motion');await p.waitForTimeout(290);await p.click('#next')
    assert(!(await p.locator('#plate').isVisible()))
    await p.click('#previous')
    assert.equal(await p.locator('#timeLeaf').inputValue(),'0')
    const result=await p.evaluate(async()=>{
     const list=[]
     const delay=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
     const previous=document.getElementById('previous'),next=document.getElementById('next')
     previous.click();previous.click()
     for(let i=0;i<19;i++){
      await delay()
      list.push([document.querySelector('#stage').dataset.travel,!document.querySelector('#plate').hidden])
      if(i<18)next.click()
     }
     return list
    })
    assert.deepEqual(result.map(r=>r[0]),'ur harran shechem bethel negev egypt negev bethel hebron dan hovah hebron sodom zoar gerar beersheba salem beersheba hebron'.split(' '))
    assert.deepEqual(result.filter(r=>r[1]),[['shechem',true]])
    await p.click('#end')
    assert(!(await p.locator('#journey').isVisible()))
    await p.click('#begin')
    assert.equal(await p.locator('#stage').getAttribute('data-travel'),'ur')
    await p.click('#end')
    for(let i=0;i<8;i++){
     await p.selectOption('#artwork',{index:i})
     const dims=await p.evaluate(()=>Promise.all(['#relief','#detailDem'].map(async sel=>{
      const img=new Image()
      img.src=document.querySelector(sel).getAttribute('href')
      await img.decode();const size=[img.naturalWidth,img.naturalHeight];img.removeAttribute('src');return size
     })))
     assert.deepEqual(dims,[[2094,1576],[1456,2214]])
     await p.waitForTimeout(140)
    }
    await p.click('#museum')
    assert(await p.locator('#collection').isVisible())
    await p.keyboard.press('Escape')
    await p.click('#profile')
    assert(await p.locator('#cross').isVisible())
   }
   await p.context().close()
  }
  for(const [w,h] of [[1440,935],[390,844],[320,568],[360,740],[768,1024],[844,390],[1024,768],[640,360]]){
   if(process.env.WIDTH&&w!==Number(process.env.WIDTH))continue
   try {await verifySize(w,h)} catch(e){console.error(w,e.message.slice(0,200));errors.push([w,e.message.slice(0,440),e.stack.split('\n').filter(a=>/check-reading/.test(a))[0]])}
  }
  if(process.env.WIDTH){console.log('Errors',JSON.stringify(errors));assert.equal(errors.length,0);return}
  const p=await view(390,844,'reduce',false)
  assert(await p.locator('.map-text-fallback').isVisible())
  assert(!(await p.locator('#stage').isVisible()))
  await p.context().close()
  // Damage a separate in-memory copy. The URL and the SVG image element still exist.
  const source=fs.readFileSync(file)
  const id=Buffer.from('local7-64f07d153bce68fc.webp">')
  const start=source.indexOf(id)+id.length
  const stop=source.indexOf('</script>',start)
  assert(start>=id.length&&stop>start)
  const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'terrain-test-'))
  const broken=path.join(temp,'broken.html')
  fs.writeFileSync(broken,source.subarray(0,start))
  fs.appendFileSync(broken,'YQ==')
  fs.appendFileSync(broken,source.subarray(stop))
  try{
   const d=await b.newPage()
   await d.goto(pathToFileURL(broken).href)
   await d.waitForSelector('#stage[data-map-state=error]',{timeout:10000})
   assert((await d.locator('#stage').innerText()).includes('рельефа'))
   await d.context().close()
  } finally {fs.rmSync(temp,{recursive:true})}
  console.log('Damaged detail rejected. Text alternative present without JS.')
  console.log('Errors',JSON.stringify(errors))
  assert.equal(errors.length,0)
 }finally{await b.close()}
})().catch(err=>{console.error(err.message.slice(0,480),err.stack.split('\n').slice(-2));process.exitCode=1})
