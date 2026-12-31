import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const BASE="http://localhost:8080";
const ROUTES=["/","/bento-torty/","/call/","/certificates/","/detskie-torty/","/dostavka-i-oplata/","/gallery/",
 "/meringue-roll/","/o-konditere/","/otzyvy/","/prigorody/","/privacy/","/svadebnye-torty/","/tort-na-den-rozhdeniya/",
 "/tort-s-dostavkoy/","/zakazat-tort-spb/","/404.html",
 "/prigorody/gatchina/","/prigorody/kolpino/","/prigorody/krasnoe-selo/","/prigorody/kronshtadt/","/prigorody/kudrovo/",
 "/prigorody/lomonosov/","/prigorody/murino/","/prigorody/pavlovsk/","/prigorody/peterhof/","/prigorody/pushkin/",
 "/prigorody/sestroretsk/","/prigorody/shushary/","/prigorody/tosno/","/prigorody/vsevolozhsk/"];
const out={generated:new Date().toISOString(),base:BASE,viewport:"390x844 isMobile hasTouch",
  rule:"WCAG 2.5.8 Target Size (Minimum): 24x24 CSS px, with the spacing exception tested as a 24px-diameter circle at the target centre vs every other target rect",
  routes:ROUTES.length,runs:[]};
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
for(const route of ROUTES){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await ctx.addInitScript(()=>{try{localStorage.setItem("milovi_analytics_consent_v1","denied");localStorage.setItem("mc_theme","light");}catch(e){}});
  const page=await ctx.newPage();
  await page.goto(BASE+route,{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(3000);
  const r=await page.evaluate(()=>{
    const SEL='a[href],button,summary,input,select,textarea,[role="button"],[tabindex]:not([tabindex="-1"])';
    const els=[...document.querySelectorAll(SEL)];
    const items=els.map(e=>{const rc=e.getBoundingClientRect();const c=getComputedStyle(e);
      return{el:e,tag:e.tagName,cls:(e.className||"").toString().slice(0,50),
        txt:(e.textContent||"").replace(/\s+/g," ").trim().slice(0,44),
        x:rc.x,y:rc.y,w:rc.width,h:rc.height,display:c.display,pos:c.position,vis:c.visibility,op:c.opacity};})
      .filter(i=>i.w>0&&i.h>0&&i.vis!=="hidden"&&i.op!=="0");
    const MIN=24,R=12;
    const small=items.filter(i=>i.w<MIN||i.h<MIN);
    const circleHits=(cx,cy,self)=>items.filter(i=>{if(i.el===self)return false;
      const nx=Math.max(i.x,Math.min(cx,i.x+i.w)),ny=Math.max(i.y,Math.min(cy,i.y+i.h));
      const dx=nx-cx,dy=ny-cy;return dx*dx+dy*dy<=R*R;}).map(i=>({tag:i.tag,txt:i.txt,w:Math.round(i.w),h:Math.round(i.h)}));
    return {
      themeAttr:document.documentElement.getAttribute("data-theme"),
      tapMin:getComputedStyle(document.documentElement).getPropertyValue("--tap-min").trim()||null,
      targetTotal:items.length,
      summaryTotal:items.filter(i=>i.tag==="SUMMARY").length,
      smallCount:small.length,
      smallWithSpacingFail:small.filter(i=>circleHits(i.x+i.w/2,i.y+i.h/2,i.el).length>0).length,
      summaries:items.filter(i=>i.tag==="SUMMARY").map(i=>({txt:i.txt,w:Math.round(i.w*10)/10,h:Math.round(i.h*10)/10,
        belowMin:(i.w<MIN||i.h<MIN),spacingHits:circleHits(i.x+i.w/2,i.y+i.h/2,i.el)})),
      smallest:small.slice(0,10).map(i=>({tag:i.tag,cls:i.cls,txt:i.txt,w:Math.round(i.w*10)/10,h:Math.round(i.h*10)/10,
        hits:circleHits(i.x+i.w/2,i.y+i.h/2,i.el).length}))
    };
  });
  out.runs.push({route,...r});
  await ctx.close();
}
await browser.close();
fs.writeFileSync("/tmp/arena-browser/anvil-mc05-targetsize.json",JSON.stringify(out,null,2));
let ts=0,sm=0,sf=0;
for(const r of out.runs){ts+=r.summaryTotal;sm+=r.smallCount;sf+=r.smallWithSpacingFail;
  console.log("  %-26s targets=%-4d summaries=%-3d small=%-4d spacingFail=%-3d tapMin=%s"%(r.route,r.targetTotal,r.summaryTotal,r.smallCount,r.smallWithSpacingFail,r.tapMin||"-"));}
console.log("\nTOTALS: summaries="+ts+" sub-24px targets="+sm+" sub-24px WITH spacing failure="+sf);
const m=out.runs.find(r=>r.route==="/meringue-roll/");
console.log("\n/meringue-roll/ summaries:"); for(const s of (m?m.summaries:[])) console.log("   ",s.w+"x"+s.h,"belowMin="+s.belowMin,"spacingHits="+s.spacingHits.length,JSON.stringify(s.txt).slice(0,60));
