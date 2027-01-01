const path=require('node:path')
const {chromium}=require('playwright')
const {PNG}=require('pngjs')
const assert=require('node:assert/strict'),fs=require('fs')
const {pathToFileURL}=require('node:url')
const dir=__dirname
const frames=JSON.parse(fs.readFileSync(path.join(dir,'camera.json'))).layers
const offline=pathToFileURL(path.resolve(process.argv[2]||'GB-Avraam-Rivers.html')).href
;(async()=>{
const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 const errors=[],outside=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',req=>{if(/^http/.test(req.url()))outside.push(req.url().slice(0,110))})
 await p.context().setOffline(true)
 await p.goto(offline,{waitUntil:'domcontentloaded',timeout:70000})
 await p.waitForFunction(()=>document.querySelector('#stage').dataset.terrainDetail==='hermon')
 await p.addStyleTag({content:'#stage .me-canvas svg> :not(#me-base-geo,defs,desc),#me-base-geo> :not(#relief,#detailDem,[data-terrain-plate],#modern-hydrography),#stage>:not(.me-canvas),#stage:before,#stage:after{display:none!important}'})
 const cams=Object.fromEntries(frames.map(f=>[f.key,[f.viewBox,...f.pixels,f.palette]]))
 for(const [scene,box] of Object.entries(cams)){
   const key=scene.split('-')[0]
   await p.selectOption('#area',key)
   await p.selectOption('#artwork',{index:'ABCDEFGH'.indexOf(box[3])})
   await p.waitForFunction(([key,art])=>document.body.dataset.art===art&&document.querySelector('#stage').dataset.terrainDetail===key,[key==='damascus'?'hermon':key,box[3]])
   const actual=(await p.locator('#stage .me-canvas svg').first().getAttribute('viewBox')).split(' ').map(Number)
   const expected=box[0].split(' ').map(Number)
   assert(actual.length===4 && actual.every((v,i)=>Math.abs(v-expected[i])<1e-10),scene+' '+actual.join(' ')+' vs '+box[0])
   for(const [button,label] of [['prior','original'],['current','detail']]){
    await p.click('#'+button)
    await p.locator('#'+button+'[aria-pressed=true]').waitFor()
    await p.waitForTimeout(200)
    const hasWater=button==='current'&&['nile','ur'].includes(key)
    assert.equal(await p.locator('#stage').getAttribute('data-water-year'),hasWater?'2021':null)
    assert.equal((await p.locator('.map-document > footer span:last-child').textContent()).includes('WorldCover 2021'),hasWater)
    const photo=await p.locator('#stage').screenshot({animations:'disabled'})
    const ref=fs.readFileSync(dir+'/'+scene+'-'+label+'.png')
    const A=PNG.sync.read(photo),B=PNG.sync.read(ref)
    assert.equal(A.data.length,B.data.length)
    let diff=0,loX=A.width,hiX=0,loY=A.height,hiY=0
    for(let i=0;i<A.data.length;i+=4)if([0,1,2].some(c=>A.data[i+c]!==B.data[i+c])){
       diff++
       const x=(i/4)%A.width,y=Math.floor(i/4/A.width)
       loX=Math.min(loX,x);loY=Math.min(loY,y);hiX=Math.max(hiX,x);hiY=Math.max(hiY,y)
    }
    console.log(scene,label,diff,'of',A.width*A.height,'bbox',loX,loY,hiX,hiY)
    // The full page and the portable copy have different header controls.
    // Report all differences. Fail on any below the 2 px upper edge or >0.02% overall.
    assert(diff<A.width*A.height*.0002 && hiY<2,'Compare the rendered pixels of '+scene+' '+label+' against the original images')
   }
 }
 await p.setViewportSize({width:320,height:568})
 await p.selectOption('#area','nile')
 await p.waitForFunction(()=>document.querySelector('#stage').dataset.terrainDetail==='nile')
 const box=async()=>p.locator('#stage').boundingBox()
 await p.waitForTimeout(400)
 const stageBefore=await box()
 await p.click('#prior')
 await p.locator('#prior[aria-pressed=true]').waitFor()
 await p.waitForTimeout(350)
 assert.deepEqual(await box(),stageBefore)
 const svg=p.locator('#stage .me-canvas svg').first(),start=await svg.getAttribute('viewBox')
 await p.mouse.move(160,280);await p.mouse.down();await p.mouse.move(165,300,{steps:5});await p.mouse.up()
 await p.waitForTimeout(500)
 assert.notEqual(await svg.getAttribute('viewBox'),start)
 assert.equal(await p.locator('#stage').getAttribute('data-water-year'),null)
 assert(!(await p.locator('.map-document > footer span:last-child').textContent()).includes('WorldCover'))
 await p.click('#current')
 await p.waitForFunction(()=>document.querySelector('#stage').dataset.waterYear==='2021')
 await p.waitForTimeout(350)
 assert.deepEqual(await box(),stageBefore)
 console.log('320 px Nile. Stable viewport.',stageBefore)
 console.log('320 px Nile. Attribution follows the visible layer on pan and return.')
 assert.equal(errors.length+outside.length,0)
 console.log('Offline. No requests, no page errors.')
}finally{await b.close()}
})()