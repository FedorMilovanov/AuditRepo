const fs=require('node:fs'),assert=require('node:assert/strict')
const http=require('node:http'),path=require('node:path')
const {chromium}=require('playwright')
const folder=path.resolve(process.argv[2]||'dist')
const server=http.createServer((req,res)=>{
 let u=decodeURIComponent(req.url.split('?')[0])
 if(u.endsWith('/'))u+='index.html'
 const target=path.resolve(folder,'.'+u)
 if(!target.startsWith(folder+'/')||!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404);res.end();return}
 const mime={'.html':'text/html;charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
 res.setHeader('content-type',mime[path.extname(target)]||'application/octet-stream')
 if(u.endsWith('index.html')){
   let raw=fs.readFileSync(target,'utf8').replace('if (window.MapEngine && window.abrahamAtlasEdition) {',`if (window.MapEngine && window.abrahamAtlasEdition) {
        const after=window.abrahamAtlasEdition.afterCreate
        window.abrahamAtlasEdition.afterCreate=function(opts){window.comparisonCamera=opts.instance;return after.call(this,opts)}
   `)
   res.end(raw);return
 }
 fs.createReadStream(target).pipe(res)
})
const clean='#stage .me-canvas svg> :not(#me-base-geo,defs,desc),#me-base-geo> :not(#relief,#detailDem,[data-terrain-plate],#modern-hydrography),#stage>:not(.me-canvas),#stage:before,#stage:after{display:none!important}'
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,args:['--disable-gpu']})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,170))})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,240))})
 await p.goto('http://127.0.0.1:'+server.address().port+'/karty/avraam/')
 await p.waitForFunction(()=>['ready','error'].includes(document.querySelector('#stage').dataset.mapState))
 console.log(await p.locator('#stage').getAttribute('data-map-state'))
 await p.addStyleTag({content:clean})
 const sweeps=[
   ['Nile–Sinai',31.6,30.50,33.65,30.50],
   ['Sinai–Jordan',33.60,31.20,35.35,31.28],
   ['Jordan–Lebanon',35.76,32.80,36.1,34.19],
   ['Lebanon–Orontes',36.15,34.65,36.5,35.93],
   ['Orontes–upper',37.0,36.03,39.04,36.15],
   ['upper–Khabur',39.02,35.90,40.86,35.26],
   ['Khabur–Anbar',41.17,34.46,42.92,34.27],
   ['Anbar–Babylon',43.02,33.56,44.44,33.02],
   ['Babylon–Sumer',44.65,32.92,45.46,30.95]
 ]
 const results=[]
 for(const [label,x0,y0,x1,y1] of sweeps){
   await p.evaluate(([x,y])=>window.comparisonCamera.flyTo((x-27)*1900/23,(41.2-y)*1900/23/Math.cos(33*Math.PI/180),118,0),[x0,y0])
   await p.waitForFunction(()=>document.querySelector('#stage').dataset.terrainRegion==='ready')
   await p.waitForTimeout(100)
   const record=await p.evaluate(async([x,y])=>{
     const root=document.querySelector('#stage'),svg=root.querySelector('.me-canvas svg')
     const row={count:0,gap:0,fade:0,failures:0,maxConcurrent:0}
     const t0=performance.now(),duration=1900
     let last
     window.comparisonCamera.flyTo((x-27)*1900/23,(41.2-y)*1900/23/Math.cos(33*Math.PI/180),118,duration)
     do{
       await new Promise(r=>requestAnimationFrame(r))
       const v=svg.viewBox.baseVal,cx=v.x+v.width/2,cy=v.y+v.height/2
       if(last===cx)continue
       last=cx
       const imgs=[...root.querySelectorAll('[data-terrain-plate=regional] image[visibility=visible]')]
       const distance=Math.max(-1,...imgs.map(im=>{
         const a=im.x.baseVal.value,b=im.y.baseVal.value
         return Math.min(Math.min(cx-a,a+im.width.baseVal.value-cx)/(1900/23),
            Math.min(cy-b,b+im.height.baseVal.value-cy)/(1900/23/Math.cos(33*Math.PI/180)))
       }))
       row.count++
       if(distance<0)row.gap++
       else if(distance<.3)row.fade++
       if(root.dataset.terrainRegion==='unavailable')row.failures++
       row.maxConcurrent=Math.max(imgs.length,row.maxConcurrent)
     }while(performance.now()-t0<duration+150)
     return row
   },[x1,y1])
   results.push({label,...record})
   console.log(label,JSON.stringify(record))
   await p.waitForFunction(()=>document.querySelector('#stage').dataset.terrainRegion==='ready')
 }
 fs.writeFileSync('motion.json',JSON.stringify(results,null,2)+'\n')
 assert.deepEqual(errors,[])
 assert(results.every(r=>r.count>3&&r.gap===0&&r.failures===0))
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1;server.close()})