const {chromium}=require('playwright')
const fs=require('fs'),http=require('http'), path=require('path')
const root=path.resolve(process.argv[2]||'work','dist')
const server=http.createServer((req,res)=>{
 let u=decodeURIComponent(req.url.split('?')[0])
 if(u.endsWith('/'))u+='index.html'
 const target=path.resolve(root,'.'+u)
 if(!target.startsWith(root+'/')||!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404);res.end();return}
 const mime={'.html':'text/html;charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
 res.setHeader('content-type',mime[path.extname(target)]||'application/octet-stream')
 fs.createReadStream(target).pipe(res)
})
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,args:['--disable-gpu']})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 p.on('pageerror',err=>console.log(err))
 let resolveLocal
 const localPending=new Promise(ok=>resolveLocal=ok)
 await p.route('**/hermon7-*.webp',async route=>{await localPending;return route.continue()})
 await p.goto('http://127.0.0.1:'+server.address().port+'/karty/avraam/')
 await p.waitForFunction(()=>document.querySelector('#stage').dataset.mapState==='ready')
 const state=()=>p.evaluate(()=>{let s=document.querySelector('#stage');return [s.dataset.terrainRegion,s.dataset.terrainDetail,...[...s.querySelectorAll('[data-terrain-plate] image[visibility=visible]')].map(im=>im.id)]})
 await p.selectOption('#area','view-bekaa')
 await p.waitForFunction(()=>document.querySelector('#stage').dataset.terrainRegion==='ready')
 console.log('pre',await state())
 await p.selectOption('#area','damascus')
 await p.waitForTimeout(420)
 console.log('in flight',await state())
 await p.screenshot({path:process.argv[2]+'-pending.png'})
 resolveLocal()
 await p.waitForFunction(()=>document.querySelector('#stage').dataset.terrainDetail==='hermon')
 await p.waitForTimeout(350)
 console.log('post',await state())
 await p.screenshot({path:process.argv[2]+'-loaded.png'})
 }finally{await b.close();server.close()}
})()
