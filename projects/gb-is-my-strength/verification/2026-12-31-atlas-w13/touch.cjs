// Run from GB with a production-like dist. Diagnostic only, no publication gate.
const fs=require('node:fs'),path=require('node:path');
const local=require('node:module').createRequire(path.resolve('package.json'));
const {chromium}=local('playwright');
const {auditGeometry}=local('./scripts/atlas-label-audit.js');
(async()=>{
 const browser=await chromium.launch();
 try{
 for(const slug of fs.readdirSync('karty')){
  const file='karty/'+slug+'/route.json';
  if(!fs.existsSync(file))continue;
  const r=JSON.parse(fs.readFileSync(file)),pairs=auditGeometry(r,slug).markerPairs;
  if(!pairs.length)continue;
  const ids=[...new Set(pairs.flatMap(p=>[p.a,p.b]))];
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:844},hasTouch:true,reducedMotion:'reduce'});
   page.on('pageerror',e=>console.error('page',slug,e.message));
   await page.route('**/*',async t=>{
    const url=new URL(t.request().url());
    if(url.origin!=='http://localhost')return t.abort();
    if(url.pathname==='/')return t.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width"><div id="map" style="position:fixed;inset:0"></div><script src="/engine.js"></script>'});
    if(url.pathname==='/engine.js')return t.fulfill({path:'dist/karty/_engine/map-engine.js',contentType:'application/javascript'});
    return t.abort();
   });
   await page.goto('http://localhost/');
   await page.evaluate(r=>{window.atlas=MapEngine.createMap(document.querySelector('#map'),r,{showIntro:false})},r);
   await page.waitForTimeout(1400);
   const attempts=[];
   for(const id of ids){
    const p=r.places.find(x=>x.id===id);
    const hits=[];
    for(let n=0;n<6;n++){
     const [x,y]=await page.evaluate(async p=>{
      atlas.close('test',{restoreFocus:false});
      atlas.flyTo(p.x,p.y,500,0);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const b=document.querySelector('[data-place-id="'+p.id+'"] .me-marker-dot').getBoundingClientRect();
      return [b.x+b.width/2,b.y+b.height/2];
     },p);
     await page.touchscreen.tap(x,y);
     const hit=await page.evaluate(()=>document.querySelector('.me-panel--open')?new URL(location.href).searchParams.get('place'):null);
     hits.push(hit);
     if(id===hit)break;
    }
    attempts.push({id,hits});
   }
   console.log(JSON.stringify({slug,width,pairs:pairs.length,attempts}));
   await page.close();
  }
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
