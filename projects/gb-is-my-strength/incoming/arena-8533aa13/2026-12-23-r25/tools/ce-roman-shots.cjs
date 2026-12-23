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
  async function shot(vp,pg,name,actions){
    const ctx=await browser.newContext({viewport:vp});
    const page=await ctx.newPage();
    await page.goto(base+pg,{waitUntil:'load',timeout:45000});
    await page.waitForTimeout(700);
    // scroll header into view
    await page.evaluate(()=>{const h=document.querySelector('.gbs2-head');h.scrollIntoView({block:'center'});});
    await page.waitForTimeout(400);
    if(actions) await actions(page);
    await page.screenshot({path:'/tmp/ce-probe/shots/'+name});
    await ctx.close();
  }
  const P1='/articles/dzhon-gill-chast-1-chelovek/';
  const P4='/articles/dzhon-gill-chast-4-ekzeget/';
  const PV='/articles/dzhon-gill-istoricheskiy-kontekst/';
  // 1440 idle & hover part1
  await shot({width:1440,height:900},P1,'final-gill1-1440-idle.png');
  await shot({width:1440,height:900},P1,'final-gill1-1440-hover.png',async page=>{
    const c=await page.evaluate(()=>{const n=document.querySelector('.gbs2-kinetic');const r=n.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
    await page.mouse.move(c.x,c.y); await page.waitForTimeout(800);
  });
  // 1440 hover part4 (IV widest)
  await shot({width:1440,height:900},P4,'final-gill4-1440-hover.png',async page=>{
    const c=await page.evaluate(()=>{const n=document.querySelector('.gbs2-kinetic');const r=n.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
    await page.mouse.move(c.x,c.y); await page.waitForTimeout(800);
  });
  // «Введение» word glyph idle 1440
  await shot({width:1440,height:900},PV,'final-vvedenie-1440-idle.png');
  // 1280 bar overlap (no scroll: header near bottom)
  {
    const ctx=await browser.newContext({viewport:{width:1280,height:800}});
    const page=await ctx.newPage();
    await page.goto(base+P1,{waitUntil:'load',timeout:45000});
    await page.waitForTimeout(700);
    await page.screenshot({path:'/tmp/ce-probe/shots/final-gill1-1280-bar-overlap.png'});
    await ctx.close();
  }
  // reduced motion 1440
  {
    const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    const page=await ctx.newPage();
    await page.goto(base+P1,{waitUntil:'load',timeout:45000});
    await page.waitForTimeout(700);
    await page.evaluate(()=>{const h=document.querySelector('.gbs2-head');h.scrollIntoView({block:'center'});});
    await page.waitForTimeout(400);
    await page.screenshot({path:'/tmp/ce-probe/shots/final-gill1-1440-reducedmotion.png'});
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log('shots done');
})().catch(e=>{console.error('FATAL',e);process.exit(1);});
