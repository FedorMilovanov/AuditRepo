import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import chromium from '@sparticuz/chromium'; import { chromium as pw } from 'playwright-core';
const DIST='/tmp/gb-product/dist'; const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain','.ico':'image/x-icon'};
const s=http.createServer((req,res)=>{let p=decodeURIComponent(new URL(req.url,'http://x').pathname); if(p.endsWith('/'))p+='index.html'; const f=path.join(DIST,p); if(!fs.existsSync(f)){res.writeHead(404);return res.end();} res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res);});
await new Promise(r=>s.listen(0,'127.0.0.1',r)); const base='http://127.0.0.1:'+s.address().port;
const b=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args.filter(a=>a!=='--single-process'),'--no-sandbox']});
const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,serviceWorkers:'block'});
const p=await ctx.newPage(); await p.route('**/*',r=>{const u=new URL(r.request().url()); u.hostname==='127.0.0.1'?r.continue():r.abort();});
await p.goto(base+'/articles/dzhon-gill-chast-1-chelovek/',{waitUntil:'load'}); await p.waitForTimeout(1100);
console.log('touch-action', JSON.stringify(await p.evaluate(()=>{const el=[...document.querySelectorAll('article p, main p')].find(e=>e.innerText.trim().length>150); const cs=getComputedStyle(el); return{para:cs.touchAction, paraUserSelect:cs.userSelect, body: getComputedStyle(document.body).touchAction, html:getComputedStyle(document.documentElement).touchAction, metaViewport:document.querySelector('meta[name=viewport]')?.content};})));
await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'; const el=[...document.querySelectorAll('article p, main p')].find(e=>e.innerText.trim().length>150); el.scrollIntoView({block:'center',behavior:'instant'});}); await p.waitForTimeout(400);
const box=await p.evaluate(()=>{const el=[...document.querySelectorAll('article p, main p')].find(e=>e.innerText.trim().length>150); const r=el.getBoundingClientRect(); return{x:r.x+10,y:r.y+16};});
console.log('mouse-drag control');
await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.mouse.move(box.x+180, box.y+6, {steps:12}); await p.mouse.up(); await p.waitForTimeout(300);
console.log('mouse-drag-selection', JSON.stringify(await p.evaluate(()=>({sel:window.getSelection()?.toString().slice(0,90)||'',len:window.getSelection()?.toString().length||0}))));
await p.evaluate(()=>window.getSelection()?.removeAllRanges());
const cdp=await ctx.newCDPSession(p);
// slower touch drag with pauses between moves
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x,y:box.y,id:1}]});
for(let i=1;i<=10;i++){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:box.x+18*i,y:box.y+0.6*i,id:1}]}); await p.waitForTimeout(60); }
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await p.waitForTimeout(500);
console.log('slow-touch-drag-selection', JSON.stringify(await p.evaluate(()=>({sel:window.getSelection()?.toString().slice(0,90)||'',len:window.getSelection()?.toString().length||0,scrollY}))));
await b.close(); s.close(); console.log('DONE6');
