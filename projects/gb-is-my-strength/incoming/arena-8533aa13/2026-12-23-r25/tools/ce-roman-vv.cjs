'use strict';
const { createRequire } = require('module');
const req = createRequire('/tmp/webkit-install/node/node_modules/');
const path=require('path'),fs=require('fs'),http=require('http');
const ROOT='/tmp/gb-main';
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};
function serve(rootDir){return new Promise(res=>{const srv=http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split('?')[0]);let f=path.join(rootDir,p);try{if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){rs.statusCode=404;rs.end('nf');return;}rs.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(rs);}catch(e){rs.statusCode=500;rs.end(String(e));}});srv.listen(0,'127.0.0.1',()=>res(srv));});}
(async()=>{
  const { webkit } = req('playwright');
  const srv=await serve(ROOT); const base='http://127.0.0.1:'+srv.address().port;
  const browser=await webkit.launch({executablePath:process.env.ARENA_WEBKIT_INSTALL+'/launcher.sh'});
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  await page.goto(base+'/articles/dzhon-gill-istoricheskiy-kontekst/',{waitUntil:'load',timeout:45000});
  await page.waitForTimeout(900);
  const info=await page.evaluate(()=>{
    const n=document.querySelector('.gbs2-kinetic'); const cs=getComputedStyle(n); const r=n.getBoundingClientRect();
    return {text:n.textContent.trim(), opacity:cs.opacity, visibility:cs.visibility, display:cs.display, fill:cs.webkitTextFillColor, stroke:cs.webkitTextStrokeColor+' '+cs.webkitTextStrokeWidth, color:cs.color, rect:{x:r.x,y:r.y,w:r.width,h:r.height}, transform:cs.transform.slice(0,80), parentClass:String(n.parentElement.className).slice(0,60), headPadRight:getComputedStyle(n.closest('.gbs2-head')).paddingRight};
  });
  console.log('IDLE:',JSON.stringify(info,null,1));
  await page.evaluate(()=>{document.querySelector('.gbs2-head').scrollIntoView({block:'center'})});
  await page.waitForTimeout(300);
  const c=await page.evaluate(()=>{const n=document.querySelector('.gbs2-kinetic');const r=n.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
  await page.mouse.move(c.x,c.y); await page.waitForTimeout(900);
  const hov=await page.evaluate(()=>{const n=document.querySelector('.gbs2-kinetic');const cs=getComputedStyle(n);return{hov:n.matches(':hover'),opacity:cs.opacity,bg:cs.backgroundImage.slice(0,60),tf:cs.transform.slice(0,80)}});
  console.log('HOVER:',JSON.stringify(hov));
  await page.screenshot({path:'/tmp/ce-probe/shots/final-vvedenie-1440-hover.png'});
  await ctx.close(); await browser.close(); srv.close();
})().catch(e=>{console.error('FATAL',e);process.exit(1);});
