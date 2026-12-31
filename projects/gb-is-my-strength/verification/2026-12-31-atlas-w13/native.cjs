const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium }=require('playwright');
const root=path.resolve('dist'), dir=process.argv[2]||'evidence';
fs.mkdirSync(dir,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 let p = path.resolve(root, '.' + decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!p.startsWith(root+path.sep))return res.writeHead(404).end();
 if(fs.statSync(p,{throwIfNoEntry:false})?.isDirectory())p=path.join(p,'index.html');
 if(!fs.existsSync(p))return res.writeHead(404).end();
 res.setHeader('content-type',types[path.extname(p)]||'application/octet-stream');
 fs.createReadStream(p).pipe(res);
});
server.listen(0,'127.0.0.1',async()=>{
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch();
try{
for(const width of [390,1440]){
const page=await browser.newPage({viewport:{width,height:width===390?844:900},deviceScaleFactor:width===390?.58:.31,reducedMotion:'reduce'});
page.setDefaultTimeout(4500);
page.on('pageerror',e=>console.log('ERROR',e.message));
await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
await page.goto(base+'/karty/avraam/',{waitUntil:'domcontentloaded',timeout:30000});
await page.waitForSelector('#stage[data-map-state=ready]',{timeout:17000});
await page.evaluate(()=>document.fonts.ready);
await page.waitForTimeout(500);
const shot=async n=>page.screenshot({path:path.join(dir,n+width+'.jpg'),quality:35});
await shot('start');
const data=await page.evaluate(async()=>{
const steps=[],proofs=[];
const el=id=>document.getElementById(id);
const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
for(let i=0;i<19;i++){
el(i?'next':'begin').click();await tick();
const dot=document.querySelector('[data-stop] .me-marker-dot')?.getBoundingClientRect();
const b=document.querySelector('#stage .me-canvas').getBoundingClientRect();
const x=dot?.x+dot?.width/2,y=dot?.y+dot?.height/2;
steps.push([el('stage').dataset.travel,!dot?'area':x>=b.left&&x<b.right&&y>=b.top&&y<b.bottom])
}
el('end').click();el('versions').click();
for(const id of ['ur','sodom','zoar']){
el('target').value=id;el('target').onchange();
for(const [i,opt] of Array.from(el('reading').options).entries()){
if(!/Урарту|Лисана|Мёртвого моря/.test(opt.text))continue;
el('reading').selectedIndex=i;el('reading').onchange();el('citation').click();
const ev=el('evidence').innerText;el('evidence').close();
el('twoSites').click();await tick();
const t=el('duet').textContent;
proofs.push([id,/точность неизвестна/.test(ev),!/25 км/.test(ev+t),el('linework').querySelectorAll('ellipse').length,el('locators').children.length]);
el('duet').close();
}}
el('leave').click();el('museum').click();await tick();
return {steps,proofs,collection:el('collection').open,originals:!!el('originals')}
});
console.log(width,JSON.stringify(data));
await shot('museum');
if(data.originals){await page.evaluate(()=>document.querySelector('#originals').click());await page.waitForTimeout(500);console.log('film',await page.locator('#film div button').count());await shot('film')}
await page.close();
}
}catch(e){console.log('ERROR',e.message.slice(0,350));process.exitCode=1}
finally{await browser.close();server.close()}
});
