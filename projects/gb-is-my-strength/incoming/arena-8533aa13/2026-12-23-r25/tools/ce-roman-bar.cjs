// Overlap numeral vs mobile-bottom-bar + scroll dependence, with screenshots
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
  const out=[];
  const vp={width:1280,height:800};
  const ctx=await browser.newContext({viewport:vp});
  const page=await ctx.newPage();
  await page.goto(base+'/articles/dzhon-gill-chast-1-chelovek/',{waitUntil:'load',timeout:45000});
  await page.waitForTimeout(600);
  for(const scroll of [0,100,200,300,400]){
    await page.evaluate(y=>window.scrollTo(0,y),scroll);
    await page.waitForTimeout(250);
    const m=await page.evaluate(()=>{
      const n=document.querySelector('.gbs2-kinetic'), bar=document.querySelector('.mobile-bottom-bar');
      const nr=n.getBoundingClientRect(), br=bar?bar.getBoundingClientRect():null;
      let inter=0;
      if(br){const w=Math.max(0,Math.min(nr.right,br.right)-Math.max(nr.left,br.left));const h=Math.max(0,Math.min(nr.bottom,br.bottom)-Math.max(nr.top,br.top));inter=Math.round(w*h);}
      const numArea=Math.round(nr.width*nr.height);
      const cx=nr.x+nr.width/2, cy=nr.y+nr.height/2;
      const el=document.elementFromPoint(cx,cy);
      return {num:{x:Math.round(nr.x),y:Math.round(nr.y),w:Math.round(nr.width),h:Math.round(nr.height),area:numArea},
              bar:br?{x:Math.round(br.x),y:Math.round(br.y),w:Math.round(br.width),h:Math.round(br.height),pos:getComputedStyle(bar).position,z:getComputedStyle(bar).zIndex,vis:getComputedStyle(bar).display,pe:getComputedStyle(bar).pointerEvents}:null,
              inter, pct:numArea?Math.round(inter/numArea*100):0, hit:el?el.tagName+'.'+String(el.className).split(' ')[0]:null};
    });
    out.push({scroll,...m});
    if(scroll===0) await page.screenshot({path:'/tmp/ce-probe/shots/gill1-1280-bar-overlap.png'});
    if(scroll===300) await page.screenshot({path:'/tmp/ce-probe/shots/gill1-1280-scrolled300.png'});
  }
  await ctx.close(); await browser.close(); srv.close();
  fs.writeFileSync('/tmp/ce-probe/ce-roman-bar-result.json',JSON.stringify(out,null,1));
  for(const o of out) console.log('scrollY='+o.scroll,'num=',JSON.stringify(o.num),'bar=',JSON.stringify(o.bar),'inter='+o.inter+'px² ('+o.pct+'%)','hit='+o.hit);
})().catch(e=>{console.error('FATAL',e);process.exit(1);});
