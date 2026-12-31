import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import chromium from '@sparticuz/chromium'; import { chromium as pw } from 'playwright-core';
const DIST='/tmp/gb-pr2575/dist'; const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain','.ico':'image/x-icon'};
const s=http.createServer((req,res)=>{let p=decodeURIComponent(new URL(req.url,'http://x').pathname); if(p.endsWith('/'))p+='index.html'; const f=path.join(DIST,p); if(!fs.existsSync(f)){res.writeHead(404);return res.end();} res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res);});
await new Promise(r=>s.listen(0,'127.0.0.1',r)); const base='http://127.0.0.1:'+s.address().port;
const b=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args.filter(a=>a!=='--single-process'),'--no-sandbox']});
for (const w of [320,390,430]) {
  const ctx=await b.newContext({viewport:{width:w,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,serviceWorkers:'block'});
  const p=await ctx.newPage(); await p.route('**/*',r=>{const u=new URL(r.request().url()); u.hostname==='127.0.0.1'?r.continue():r.abort();});
  await p.goto(base+'/articles/dzhon-gill-chast-1-chelovek/',{waitUntil:'load'}); await p.waitForTimeout(1100);
  const btn=await p.locator('#mobSettingsBtn').first().boundingBox(); await p.touchscreen.tap(btn.x+btn.width/2, btn.y+btn.height/2); await p.waitForTimeout(600);
  const m=await p.evaluate(()=>{const q=s=>{const e=document.querySelector('#gillSettingsOverlay '+s); if(!e)return null; const r=e.getBoundingClientRect(); const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2); return{w:+r.width.toFixed(1),h:+r.height.toFixed(1),x:+r.x.toFixed(1),y:+r.y.toFixed(1),hitSelf:t===e||(t&&e.contains(t))};};
    return{fontSm:q('.font-step--sm'),fontLg:q('.font-step--lg'),handle:q('.toc-sheet__handle'),close:q('.gb-icon'),fontVal:document.querySelector('#gillFontScaleValue')?.textContent};});
  console.log('PR2575', w, JSON.stringify(m));
  const lg=await p.locator('#gillSettingsOverlay .font-step--lg').boundingBox(); await p.touchscreen.tap(lg.x+lg.width/2,lg.y+lg.height/2); await p.waitForTimeout(250);
  const sm=await p.locator('#gillSettingsOverlay .font-step--sm').boundingBox(); await p.touchscreen.tap(sm.x+sm.width/2,sm.y+sm.height/2); await p.waitForTimeout(250);
  console.log('PR2575 taps', w, 'afterUp=', await p.evaluate(()=>document.querySelector('#gillFontScaleValue')?.textContent));
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  console.log('PR2575 escape', w, JSON.stringify(await p.evaluate(()=>{const ov=document.querySelector('#gillSettingsOverlay');return{display:getComputedStyle(ov).display,active:document.activeElement?.id||null};})));
  await ctx.close();
}
await b.close(); s.close(); console.log('DONE2575');
