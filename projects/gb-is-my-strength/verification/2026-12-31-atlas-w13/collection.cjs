const { chromium }=require('playwright');const fs=require('node:fs');const uri=process.env.AUDIT_BASE;
const assert=require('node:assert/strict');
assert(['localhost','127.0.0.1','[::1]'].includes(new URL(uri).hostname));
const folder='public/karty/avraam/atlas-w13/';
const inventory=JSON.parse(fs.readFileSync(folder+'integrity.json'));
const route=JSON.parse(fs.readFileSync(folder+Object.keys(inventory).find(n=>n.startsWith('route-'))));
const names=new Map(route.places.map(p=>[p.id,p.name]));
const report={head:process.env.HEAD_SHA,reliefs:[],originals:[],taps:[],errors:[]};
(async()=>{const browser=await chromium.launch();try{
report.browser=browser.version();
const pg=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce',locale:'ru-RU',serviceWorkers:'block'});pg.on('pageerror',e=>report.errors.push(String(e)));
await pg.route('**/*',r=>new URL(r.request().url()).origin===uri?r.continue():r.abort());
await pg.goto(uri+'/karty/avraam/',{waitUntil:'domcontentloaded'});await pg.waitForSelector('#stage[data-map-state=ready]');await pg.evaluate(()=>document.fonts.ready);
for(let i=1;i<=4;i++){await pg.tap(i===1?'#begin':'#next');await pg.waitForTimeout(330); if(i<3)continue;
for(const id of i===3?['gerar']:['gerar','beersheba']){
if(id==='beersheba'){await pg.tap('#previous');await pg.tap('#next');await pg.waitForTimeout(320)}
const [x,y]=await pg.evaluate(id=>{const el=document.querySelector('#me-markers [data-place-id="'+id+'"] .me-marker-dot');const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},id);
await pg.touchscreen.tap(x,y);
const name=await pg.locator('.me-panel--open .me-panel__name').textContent({timeout:4000});
report.taps.push([i,id,name]);if(name!==names.get(id))report.errors.push([id,name,names.get(id)]);
await pg.tap('.me-panel--open .me-panel__close');await pg.waitForTimeout(400);
}}
await pg.tap('#end');await pg.setViewportSize({width:390,height:844});await pg.waitForTimeout(300);
for(let i=0;i<8;i++){await pg.selectOption('#artwork',{index:i});const pair=await pg.evaluate(async()=>Promise.all(['#relief','#detailDem'].map(async s=>{const img=new Image();img.src=document.querySelector(s).getAttribute('href');await img.decode();return [img.naturalWidth,img.naturalHeight,img.src.split('/').pop()]})));report.reliefs.push(...pair);}
await pg.tap('#museum');await pg.tap('#originals');
for(let i=0;i<13;i++){if(i)await pg.locator('#film div button').nth(i).tap();await pg.waitForTimeout(240);const result=await pg.evaluate(async()=>{const img=document.querySelector('#folio #glass img');await img.decode();return [img.naturalWidth,img.naturalHeight,img.src.split('/').pop(),document.querySelector('#folio header output').textContent]});report.originals.push(result)}
const files=[...report.reliefs,...report.originals];if(files.some(f=>f[0]<100||f[1]<100||!Object.hasOwn(inventory,f[2]))||new Set(files.map(r=>r[2])).size!==29)report.errors.push('images');
assert.equal(report.taps.length,3);
}finally{await browser.close()}})().catch(e=>report.errors.push(String(e))).finally(()=>{console.log(JSON.stringify(report,null,2));if(report.errors.length)process.exitCode=1;});
