const path=require('node:path')
const {chromium}=require('playwright')
const {PNG}=require('pngjs')
const assert=require('node:assert/strict'),fs=require('fs')
const {pathToFileURL}=require('node:url')
const dir=__dirname
const frames=JSON.parse(fs.readFileSync(path.join(dir,'camera.json'))).layers
const offline=pathToFileURL(path.resolve(process.argv[2]||'GB-Avraam-Atlas.html')).href
;(async()=>{
const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 const errors=[],outside=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',req=>{if(/^http/.test(req.url()))outside.push(req.url().slice(0,110))})
 await p.context().setOffline(true)
 await p.goto(offline,{waitUntil:'domcontentloaded',timeout:70000})
 await p.waitForFunction(()=>document.querySelector('#stage').dataset.terrainDetail==='harran')
 await p.addStyleTag({content:'#stage .me-canvas svg> :not(#me-base-geo,defs,desc),#me-base-geo> :not(#relief,#detailDem,[data-terrain-plate],#modern-hydrography),#stage>:not(.me-canvas),#stage:before,#stage:after{display:none!important}'})
 const cams=Object.fromEntries(frames.map(f=>[f.key,[f.viewBox,...f.pixels,f.palette]]))
 for(const [scene,box] of Object.entries(cams)){
   const key=scene.split('-')[0]
   await p.selectOption('#area',key)
   await p.selectOption('#artwork',{index:'ABCDEFGH'.indexOf(box[3])})
   await p.waitForFunction(([key,art])=>document.body.dataset.art===art&&document.querySelector('#stage').dataset.terrainDetail===key,[key,box[3]])
   assert.equal(await p.locator('#stage .me-canvas svg').first().getAttribute('viewBox'),box[0])
   for(const [button,label] of [['prior','original'],['current','detail']]){
    await p.click('#'+button)
    await p.waitForTimeout(140)
    const photo=await p.locator('#stage').screenshot({animations:'disabled'})
    const ref=fs.readFileSync(dir+'/'+scene+'-'+label+'.png')
    const A=PNG.sync.read(photo),B=PNG.sync.read(ref)
    assert.equal(A.data.length,B.data.length)
    let diff=0
    for(let i=0;i<A.data.length;i+=4)if([0,1,2].some(c=>A.data[i+c]!==B.data[i+c]))diff++
    console.log(scene,label,diff,'of',A.width*A.height)
    assert(diff<A.width*A.height*.01,'Compare the rendered pixels of '+scene+' '+label+' against the original images')
   }
 }
 assert.equal(errors.length+outside.length,0)
 console.log('Offline. No requests, no page errors.')
}finally{await b.close()}
})()