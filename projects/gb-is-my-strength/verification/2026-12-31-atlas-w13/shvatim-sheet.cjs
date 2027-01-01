'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||process.cwd());
const {chromium}=require(require.resolve('playwright',{paths:[root]}));
const report={started:new Date().toISOString(),suite:'territorial sheet',profiles:[],complete:false};
const out=path.resolve('sheet-results.json');
function flush(){fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n')}
flush();
const {renderCurrentSheet}=require(path.join(root,'scripts/lib/atlas-sheet-inputs.js'));
const {html,route}=renderCurrentSheet('shvatim');
const readScript=fs.readFileSync(path.join(root,'audit/atlas-preview/atlas-reader.js'),'utf8');
const digest=text=>require('node:crypto').createHash('sha256').update(text).digest('hex');
report.htmlSha256=digest(html);report.scriptSha256=digest(readScript);flush();
async function test(browser,width){
 const r={width,height:width===390?844:900,errors:[],touch:[],keys:[],stages:[],pass:false};
 report.profiles.push(r);flush();
 const p=await browser.newPage({viewport:{width,height:r.height},isMobile:width===390,hasTouch:true,serviceWorkers:'block'});
 p.setDefaultTimeout(10500);
 p.on('pageerror',e=>r.errors.push(e.message));
 await p.route('**/*',q=>q.request().url().endsWith('atlas-reader.js')?q.fulfill({contentType:'text/javascript; charset=utf-8',body:readScript}):q.request().resourceType()==='document'?q.fulfill({contentType:'text/html; charset=utf-8',body:html}):q.abort());
 try{
 await p.goto('http://127.0.0.1/sheet-shvatim.html',{waitUntil:'domcontentloaded',timeout:13000});
 const hits=await p.evaluate(()=>{
 const svg=document.querySelector('#sheet-svg');
 return [...svg.querySelectorAll('.region[data-rid][data-pid]')].map(g=>{
 const t=g.querySelector('text.region-name');
 const pt=new DOMPoint(Number(t.getAttribute('x')),Number(t.getAttribute('y'))).matrixTransform(t.getScreenCTM());
 const hit=document.elementFromPoint(Math.round(pt.x),Math.round(pt.y));
 return {rid:g.dataset.rid,pid:g.dataset.pid,x:Math.round(pt.x),y:Math.round(pt.y),text:t.textContent,hit:hit?.closest('.region')?.dataset.rid||null}
 });
 });
 r.hits=hits;flush();assert.equal(hits.length,13);assert(hits.every(h=>h.hit===h.rid));
 for(const id of ['manasseh_w','manasseh_e']){
 const h=hits.find(v=>v.rid===id), expected=route.places.find(a=>a.id===h.pid).name;
 assert.equal(h.hit,id); await p.touchscreen.tap(h.x,h.y);
 const opened=await p.evaluate(()=>document.querySelector('.dossier.do--on .do-head b')?.textContent);
 r.touch.push({id,expected,opened});flush();assert.equal(opened,expected);
 await p.keyboard.press('Escape');
 const restored=await p.evaluate(()=>!document.querySelector('.dossier.do--on')&&document.activeElement?.dataset.rid);
 r.touch.at(-1).restored=restored;flush();assert.equal(restored,id);
 await p.keyboard.press('Enter');
 const keyOpen=await p.evaluate(()=>document.querySelector('.dossier.do--on .do-head b')?.textContent);
 await p.keyboard.press('Escape');
 const focus=await p.evaluate(()=>!document.querySelector('.dossier.do--on')&&document.activeElement?.dataset.rid);
 r.keys.push({id,keyOpen,focus});flush();assert.equal(keyOpen,expected);assert.equal(focus,id)
 }
 for(let i=0;i<3;i++){
 await p.evaluate(n=>document.querySelectorAll('.stage-strip .st')[n].focus(),i);await p.keyboard.press('Enter');await p.waitForTimeout(720);
 const stage=await p.evaluate(()=>({n:document.querySelector('.stage-strip .st--on')?.dataset.stage,count:document.querySelectorAll('.region[data-pid]:not(.outside-group)').length,frame:document.querySelector('#sheet-svg').getAttribute('viewBox')}));r.stages.push(stage);flush();assert.equal(stage.n,String(i));assert.equal(stage.count,[6,4,3][i])
 }
 assert.equal(new Set(r.stages.map(s=>s.frame)).size,3);
 assert.deepEqual(r.errors,[]);r.pass=true;
 }catch(e){r.error=e.message;console.error(width,e.message.slice(0,200))}
 finally{flush();await p.close().catch(()=>{})}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,timeout:17000,args:['--disable-gpu','--disable-software-rasterizer','--renderer-process-limit=2','--disable-extensions','--js-flags=--max-old-space-size=160','--disable-gpu-compositing','--num-raster-threads=1','--no-sandbox','--disable-dev-shm-usage']});
 report.browser=browser.version();flush();
 try{for(const width of [390,1440])await test(browser,width)}
 finally{await browser.close()}
 report.complete=true;report.finished=new Date().toISOString();flush();if(report.profiles.some(p=>!p.pass))process.exitCode=1;
})().catch(err=>{report.error=err.message;flush();console.error(err.message.slice(0,260));process.exitCode=1});

