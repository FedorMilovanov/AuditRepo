import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE="http://localhost:8080";
const out={anchor:"025b9b2 local _site",method:"unclip html+body overflow-x; rank every element by document-space right edge (auto margins handled); plus per-child contribution table",runs:[]};
for (const [route,w] of [["/privacy/",390],["/privacy/",320],["/",320],["/",1440],["/prigorody/",320]]) {
  const ctx=await browser.newContext({viewport:{width:w,height:900},deviceScaleFactor:1});
  const page=await ctx.newPage();
  await page.goto(BASE+route,{waitUntil:"domcontentloaded",timeout:60000});
  await page.waitForTimeout(2200);
  const res=await page.evaluate(()=>{
    const m=()=>document.documentElement.scrollWidth;
    const shipped=m();
    document.documentElement.style.overflowX='visible'; document.body.style.overflowX='visible';
    void document.documentElement.offsetWidth;
    const unclipped=m();
    const label=(el)=>el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+(typeof el.className==='string'&&el.className?'.'+el.className.split(' ').filter(Boolean).slice(0,3).join('.'):'');
    const px=(v)=>{const n=parseFloat(v);return Number.isFinite(n)?n:0;};
    const rank=()=>{
      const rows=[];
      for(const el of document.querySelectorAll('body *')){
        const r=el.getBoundingClientRect();
        if(!r.width&&!r.height) continue;
        const cs=getComputedStyle(el);
        rows.push({n:label(el),rightDoc:Math.round(r.right+window.scrollX+px(cs.marginRight)),w:Math.round(r.width),
          cssW:cs.width,minW:cs.minWidth,padL:cs.paddingLeft,padR:cs.paddingRight,marL:cs.marginLeft,marR:cs.marginRight,
          pos:cs.position,tf:cs.transform==='none'?'none':cs.transform.slice(0,26),ovX:cs.overflowX,txt:(el.textContent||'').replace(/\s+/g,' ').trim().slice(0,26)});
      }
      return rows.sort((a,b)=>b.rightDoc-a.rightDoc).slice(0,8);
    };
    const top=rank();
    // per-child contribution table for the first-level containers
    const contrib=[];
    const probeContainer=(cont,tag)=>{
      if(!cont) return;
      const rows=[];
      for(const ch of cont.children){
        const prev=ch.style.display; ch.style.display='none';
        const v=m(); ch.style.display=prev;
        rows.push({child:label(ch),docSWwhenHidden:v,carries:v<unclipped?unclipped-v:0});
      }
      contrib.push({container:tag+' '+label(cont),children:rows.sort((a,b)=>b.carries-a.carries).slice(0,6)});
    };
    probeContainer(document.body,'body');
    const main=document.querySelector('main'); probeContainer(main,'main');
    const panel=document.querySelector('main > div')||null; probeContainer(panel,'main>div');
    document.documentElement.style.overflowX=''; document.body.style.overflowX='';
    return {shipped,shippedOV:shipped-window.innerWidth,unclipped,ov:unclipped-window.innerWidth,top,contrib};
  });
  out.runs.push({route,width:w,...res});
  await ctx.close();
}
console.log(JSON.stringify(out,null,1));
await browser.close();
