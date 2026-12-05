import { launch, newCtx, BASE, SWSTATE, matchOne } from "./wave21-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w21-icons.json";
const R={probe:"wave21-icons",base:BASE,started:new Date().toISOString()};
const browser=await launch();
const ctx=await newCtx(browser);
const page=await ctx.newPage();
const seen=new Map();
page.on("response",async (res)=>{const u=res.url();if(!u.startsWith(BASE))return;
  let bytes=null;try{bytes=(await res.body()).length;}catch(e){}
  if(!seen.has(u))seen.set(u,{url:u.replace(BASE,""),status:res.status(),bytes});});
await page.goto(BASE+"/",{waitUntil:"load",timeout:60000});
for(let i=0;i<12;i++){await page.waitForTimeout(2500);
  const s=await page.evaluate(SWSTATE);R.sw=s;if(s.active&&s.active.state==="activated"&&s.controller)break;}
/* scroll the whole page so lazy media actually loads */
const H=await page.evaluate(`document.documentElement.scrollHeight`);
R.scroll={docHeight:H,steps:[]};
for(let y=0;y<=H;y+=500){
  await page.evaluate(`window.scrollTo(0,${y})`);
  await page.waitForTimeout(280);
  R.scroll.steps.push(y);
}
await page.waitForTimeout(2500);
R.requestsAfterScroll=[...seen.values()];
R.cacheHitsAfterScroll=[];
for(const r of R.requestsAfterScroll){
  const m=await matchOne(page,BASE+r.url);
  R.cacheHitsAfterScroll.push({url:r.url,bytes:r.bytes,type:r.url.split(".").pop().slice(0,6),
    exact:m.exact?m.exact.bytes:null,ignoreSearch:m.ignoreSearch?m.ignoreSearch.bytes:null});
}
/* ---- icon / screenshot pixel measurement ---- */
R.assets=[];
for(const u of ["/icon-192.png","/icon-384.png","/icon-512.png","/icon-maskable.png","/icon-apple.png",
                "/img/head.webp","/img/head_desktop.webp","/img/head_mobile.webp"]){
  const m=await page.evaluate(async (path)=>{
    const res=await fetch(path,{cache:"no-store"});
    if(!res.ok) return {path,error:"HTTP "+res.status};
    const buf=await res.arrayBuffer();
    const hb=await crypto.subtle.digest("SHA-256",buf);
    const sha=[...new Uint8Array(hb)].map(b=>b.toString(16).padStart(2,"0")).join("");
    let bmp; try{bmp=await createImageBitmap(new Blob([buf]));}catch(e){return {path,bytes:buf.byteLength,sha256:sha.slice(0,16),decodeError:String(e).slice(0,60)};}
    const c=new OffscreenCanvas(bmp.width,bmp.height);
    const g=c.getContext("2d",{willReadFrequently:true});
    g.drawImage(bmp,0,0);
    const d=g.getImageData(0,0,bmp.width,bmp.height).data;
    let minX=bmp.width,maxX=-1,minY=bmp.height,maxY=-1,opaque=0;
    for(let y=0;y<bmp.height;y++)for(let x=0;x<bmp.width;x++){
      const a=d[(y*bmp.width+x)*4+3];
      if(a>8){opaque++;if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}}
    /* edge samples: is the outer border transparent (padding) or painted? */
    const at=(x,y)=>d[(y*bmp.width+x)*4+3];
    const W=bmp.width,Hh=bmp.height;
    const safe=Math.round(W*0.1);           /* maskable safe zone = inner 80% */
    return {path,bytes:buf.byteLength,sha256:sha.slice(0,16),w:bmp.width,h:bmp.height,
      opaquePx:opaque,opaquePct:+(100*opaque/(W*Hh)).toFixed(1),
      bbox:maxX<0?null:{minX,maxX,minY,maxY,w:maxX-minX+1,h:maxY-minY+1},
      bboxWithinInner80pct:maxX<0?null:(minX>=safe&&maxX<W-safe&&minY>=safe&&maxY<Hh-safe),
      safeZonePx:safe,
      cornerAlpha:[at(0,0),at(W-1,0),at(0,Hh-1),at(W-1,Hh-1)],
      edgeMidAlpha:[at(Math.round(W/2),0),at(0,Math.round(Hh/2)),at(W-1,Math.round(Hh/2)),at(Math.round(W/2),Hh-1)]};
  },u);
  R.assets.push(m);
}
R.finished=new Date().toISOString();
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("SW active:",R.sw.active&&R.sw.active.state,"controller:",R.sw.controller?"yes":"no");
const hit=R.cacheHitsAfterScroll;
console.log("requests after full scroll:",hit.length,
  "| cached exact:",hit.filter(x=>x.exact!==null).length,
  "| only ignoreSearch:",hit.filter(x=>x.exact===null&&x.ignoreSearch!==null).length,
  "| absent:",hit.filter(x=>x.exact===null&&x.ignoreSearch===null).length);
console.log("ignoreSearch-only URLs:",JSON.stringify(hit.filter(x=>x.exact===null&&x.ignoreSearch!==null).map(x=>x.url)));
console.log("hero variants:",JSON.stringify(hit.filter(x=>/head_desktop|head_mobile|hero-poster/.test(x.url)).map(x=>[x.url,x.bytes,x.exact])));
console.log("\n  %-24s %8s %5s %5s %8s %-22s %s"%("asset","bytes","w","h","opaque%","bbox","inner80%?"));
for(const a of R.assets){
  console.log("  %-24s %8s %5s %5s %8s %-22s %s sha=%s"%(a.path,a.bytes,a.w,a.h,a.opaquePct,
    a.bbox?JSON.stringify([a.bbox.minX,a.bbox.minY,a.bbox.maxX,a.bbox.maxY]):"-",a.bboxWithinInner80pct,a.sha256));
  if(a.cornerAlpha)console.log("       cornerAlpha=%s edgeMidAlpha=%s safeZonePx=%s",JSON.stringify(a.cornerAlpha),JSON.stringify(a.edgeMidAlpha),a.safeZonePx);
}
console.log("OUT="+OUT);
await ctx.close();await browser.close();
