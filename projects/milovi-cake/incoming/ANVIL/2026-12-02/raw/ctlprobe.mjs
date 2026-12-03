import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE="http://localhost:8080";
const out={anchor:"025b9b2 local _site",question:"sub-44px controls in the first viewport, split by real visibility and by closed-overlay ancestry",runs:[]};
for (const vp of [{w:390,h:844},{w:769,h:900}]) {
  const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h},deviceScaleFactor:1});
  const page=await ctx.newPage();
  await page.goto(BASE+"/",{waitUntil:"domcontentloaded",timeout:60000});
  await page.waitForTimeout(2500);
  const res=await page.evaluate(()=>{
    const inClosedOverlay=(el)=>{
      for(let n=el;n&&n!==document.body;n=n.parentElement){
        const cs=getComputedStyle(n);
        if(cs.visibility==='hidden'||cs.display==='none'||Number(cs.opacity)===0) return (n.id?'#'+n.id:'')+(typeof n.className==='string'&&n.className?'.'+n.className.split(' ').filter(Boolean).slice(0,2).join('.'):'');
        if(n.hasAttribute('inert')||n.getAttribute('aria-hidden')==='true') return 'inert/aria-hidden:'+(n.id?'#'+n.id:n.className);
      }
      return null;
    };
    const rows=[];
    for(const el of document.querySelectorAll("a[href],button,input,select,textarea,[onclick],[role=button]")){
      const r=el.getBoundingClientRect();
      if(!r.width||!r.height) continue;
      if(r.bottom<0||r.top>window.innerHeight) continue;
      if(r.width>=44&&r.height>=44) continue;
      const vis=el.checkVisibility?el.checkVisibility({visibilityProperty:true,opacityProperty:true}):true;
      rows.push({tag:el.tagName.toLowerCase(),id:el.id||null,cls:(typeof el.className==='string'?el.className.split(' ').filter(Boolean).slice(0,2).join('.'):''),w:Math.round(r.width),h:Math.round(r.height),checkVisibility:vis,hiddenBy:inClosedOverlay(el),label:(el.getAttribute('aria-label')||el.textContent||'').replace(/\s+/g,' ').trim().slice(0,34)});
    }
    return rows;
  });
  const visible=res.filter(r=>r.checkVisibility&&!r.hiddenBy);
  const hidden=res.filter(r=>!r.checkVisibility||r.hiddenBy);
  out.runs.push({viewport:vp.w+"x"+vp.h, rawCount:res.length, visibleCount:visible.length, hiddenCount:hidden.length,
                 visible, hiddenByAncestor:hidden.map(r=>({cls:r.cls||r.tag,w:r.w,h:r.h,hiddenBy:r.hiddenBy,vis:r.checkVisibility}))});
  await ctx.close();
}
// /privacy/ unclipped-overflow culprit
const ctx2=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
const p2=await ctx2.newPage();
await p2.goto(BASE+"/privacy/",{waitUntil:"domcontentloaded"}); await p2.waitForTimeout(2200);
out.privacyCulprit=await p2.evaluate(()=>{
  const before={docSW:document.documentElement.scrollWidth,iw:window.innerWidth};
  document.documentElement.style.overflowX='visible'; document.body.style.overflowX='visible';
  void document.documentElement.offsetWidth;
  const after={docSW:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth-window.innerWidth};
  const cands=[];
  for(const el of document.querySelectorAll("body *")){
    const cs=getComputedStyle(el);
    const mr=parseFloat(cs.marginRight)||0, ml=parseFloat(cs.marginLeft)||0;
    const r=el.getBoundingClientRect();
    const extent=r.right+mr;
    if(extent>window.innerWidth+1||r.right>window.innerWidth+1) cands.push({tag:el.tagName.toLowerCase(),id:el.id||null,cls:(typeof el.className==='string'?el.className.split(' ').filter(Boolean).slice(0,2).join('.'):''),right:Math.round(r.right),marginRight:mr,width:Math.round(r.width),pos:cs.position,transform:cs.transform.slice(0,28)});
  }
  document.documentElement.style.overflowX=''; document.body.style.overflowX='';
  return {before,after,candidates:cands.slice(0,10),bodyWidth:getComputedStyle(document.body).width,htmlScrollW:document.documentElement.scrollWidth};
});
await ctx2.close();
console.log(JSON.stringify(out,null,1));
await browser.close();
