'use strict';
const { createRequire } = require('module');
const req = createRequire('/tmp/webkit-install/node/node_modules/');
const http=require('http'),fs=require('fs'),path=require('path');
const DIST=process.env.DIST_DIR, INSTALL=process.env.ARENA_WEBKIT_INSTALL;
function serve(root){const map={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};return http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split('?')[0]);let f=path.join(root,p);try{if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){rs.statusCode=404;rs.end('nf');return;}rs.setHeader('content-type',map[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(rs);}catch(e){rs.statusCode=500;rs.end(String(e));}});}
(async()=>{
  const { webkit }=req('playwright');
  const srv=serve(DIST); await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+srv.address().port;
  const browser=await webkit.launch({executablePath:INSTALL+'/launcher.sh'});
  const page=await (await browser.newContext({viewport:{width:1440,height:1000}})).newPage();
  await page.goto(base+'/rodosloviye/',{waitUntil:'networkidle',timeout:60000});
  await page.waitForTimeout(800);
  const cbs=await page.evaluate(()=>[...document.querySelectorAll('[role="combobox"]')].map(cb=>({id:cb.id,controls:cb.getAttribute('aria-controls'),cls:String(cb.className).slice(0,50),visible:!!(cb.offsetWidth||cb.offsetHeight)})));
  console.log('COMBOBOXES:',JSON.stringify(cbs,null,1));
  await browser.close(); srv.close();
})().catch(e=>{console.error('FATAL',e);process.exit(1);});
