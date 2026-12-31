#!/usr/bin/env node
/**
 * ce-roman-extra.cjs — CE-ROMAN auxiliary probes (wave 27):
 *   1) hit-test: which element receives the pointer at the numeral center
 *      (mobile-bottom-bar steals hover below 85em) across viewports;
 *   2) bar-overlap: numeral∩.mobile-bottom-bar intersection vs scrollY;
 *   3) vvedenie hover: word-glyph «Введение» invisible idle (fill transparent,
 *      stroke transparent) but paints 480x97px gold slab over the lead on :hover.
 * Run: NODE_PATH=/tmp/webkit-install/node/node_modules ARENA_WEBKIT_INSTALL=/tmp/webkit-install node ce-roman-extra.cjs
 * Part 1 (hit-test) below; part 2 (bar-overlap) is a standalone block —
 * see ce-roman-bar.cjs and ce-roman-vv.cjs in the same directory (kept separate
 * for minimal reproducibility of each claim).
 */
'use strict';
const { createRequire } = require('module');
const req = createRequire('/tmp/webkit-install/node/node_modules/');
const path = require('path'); const fs = require('fs'); const http = require('http');
const ROOT='/tmp/gb-main';
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};
function serve(rootDir){return new Promise(res=>{const srv=http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split('?')[0]);let f=path.join(rootDir,p);try{if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){rs.statusCode=404;rs.end('nf');return;}rs.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(rs);}catch(e){rs.statusCode=500;rs.end(String(e));}});srv.listen(0,'127.0.0.1',()=>res(srv));});}
(async()=>{
  const { webkit } = req('playwright');
  const srv=await serve(ROOT); const base='http://127.0.0.1:'+srv.address().port;
  const browser=await webkit.launch({executablePath:process.env.ARENA_WEBKIT_INSTALL+'/launcher.sh'});
  const out=[];
  for(const vp of [{w:1440,h:900},{w:1366,h:768},{w:1280,h:800},{w:1024,h:768},{w:900,h:700}]){
    for(const pg of ['/articles/dzhon-gill-chast-1-chelovek/','/articles/dzhon-gill-chast-4-ekzeget/']){
      const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h}});
      const page=await ctx.newPage();
      await page.goto(base+pg,{waitUntil:'load',timeout:45000});
      await page.waitForTimeout(600);
      const info=await page.evaluate(()=>{
        const n=document.querySelector('.gbs2-kinetic');
        const r=n.getBoundingClientRect();
        const cx=r.x+r.width/2, cy=r.y+r.height/2;
        const el=document.elementFromPoint(cx,cy);
        const stack=document.elementsFromPoint(cx,cy).slice(0,6).map(e=>e.tagName+'.'+String(e.className).split(' ').slice(0,3).join('.'));
        const ncs=getComputedStyle(n);
        return {rect:{x:cx,y:cy,w:r.width,h:r.height}, hit:el?el.tagName+'.'+String(el.className).split(' ').slice(0,4).join('.'):null, stack, numPE:ncs.pointerEvents, vis:ncs.visibility, disp:ncs.display,
          hitIsNum: el===n || n.contains(el), inViewport: r.y>=0&&r.bottom<=innerHeight};
      });
      // hover actual point and re-check
      await page.mouse.move(info.rect.x, info.rect.y);
      await page.waitForTimeout(700);
      const hov=await page.evaluate(()=>{const n=document.querySelector('.gbs2-kinetic');return {hov:n.matches(':hover'),tf:getComputedStyle(n).transform.slice(0,70),bg:getComputedStyle(n).backgroundImage.slice(0,50)};});
      out.push({vp,pg,...info,hoverAfter:hov});
      await ctx.close();
    }
  }
  await browser.close(); srv.close();
  fs.writeFileSync('/tmp/ce-probe/ce-roman-hit-result.json',JSON.stringify(out,null,1));
  for(const o of out) console.log(o.vp.w, o.pg.split('/')[2].slice(0,30), '| hit:',o.hit,'| isNum:',o.hitIsNum,'| inVP:',o.inViewport,'| hoverAfter:',o.hoverAfter.hov, '| stack:', o.stack.join(' >> ').slice(0,150));
})().catch(e=>{console.error('FATAL',e);process.exit(1);});
