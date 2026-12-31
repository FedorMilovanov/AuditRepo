import { launch, newCtx, cdpOf, BASE, touchDrag, wheelDelta } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-holdout.json";
const FIVE=["/call/","/certificates/","/gallery/","/meringue-roll/","/prigorody/"];
const LEAK=["/","/otzyvy/"];
const SNAP=`(()=>{
 const cs=(e)=>e?getComputedStyle(e):null;
 const de=document.documentElement,b=document.body;
 const sc=document.scrollingElement;
 const cand=[];
 for(const e of document.querySelectorAll("*")){
   if(e.scrollHeight>e.clientHeight+50){const s=cs(e);
     if(s&&(s.overflowY==="auto"||s.overflowY==="scroll"||s.overflowY==="hidden")){
       cand.push({tag:e.tagName.toLowerCase(),id:e.id||"",cls:(e.className||"").toString().split(" ")[0]||"",
         oy:s.overflowY,sh:e.scrollHeight,ch:e.clientHeight,st:Math.round(e.scrollTop)});}}
   if(cand.length>=8)break;}
 const deS=cs(de),bS=cs(b);
 return {
  scrollingElement:{tag:sc?sc.tagName.toLowerCase():null,id:sc?(sc.id||""):"",
    scrollTop:sc?Math.round(sc.scrollTop):null,scrollHeight:sc?sc.scrollHeight:null,clientHeight:sc?sc.clientHeight:null},
  winScrollY:Math.round(window.scrollY),
  html:{pos:deS.position,oy:deS.overflowY,h:deS.height,sh:de.scrollHeight,ch:de.clientHeight,st:Math.round(de.scrollTop)},
  body:{pos:bS.position,oy:bS.overflowY,h:bS.height,sh:b.scrollHeight,ch:b.clientHeight,st:Math.round(b.scrollTop),
        cls:b.className},
  vv:{ot:window.visualViewport?Math.round(window.visualViewport.offsetTop):null,
      scale:window.visualViewport?window.visualViewport.scale:null,
      h:window.visualViewport?Math.round(window.visualViewport.height):null},
  innerH:window.innerHeight,docH:Math.max(de.scrollHeight,b?b.scrollHeight:0),
  consentOpen:b.classList.contains("mc-consent-open"),
  candidates:cand
 };})()`;
const R={probe:"wave22-holdout",base:BASE,rows:[]};
const browser=await launch();
const ctx=await newCtx(browser,"none");
const page=await ctx.newPage();
const cdp=await cdpOf(ctx,page);
for(const path of [...FIVE,...LEAK]){
  const row={path};
  try{
    await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
    for(let i=0;i<8;i++){await page.waitForTimeout(600);
      if(await page.evaluate(`document.body.classList.contains("mc-consent-open")`))break;}
    row.lockedSnap=await page.evaluate(SNAP);
    row.prog500=await page.evaluate(`(()=>{const b=window.scrollY;window.scrollTo(0,500);
      const a=window.scrollY;const se=document.scrollingElement;
      window.scrollTo(0,0);return {winBefore:b,winAfter:a,seAfter:se?Math.round(se.scrollTop):null};})()`);
    row.seSet=await page.evaluate(`(()=>{const se=document.scrollingElement;
      const b=se?Math.round(se.scrollTop):null; if(se)se.scrollTop=500;
      const a=se?Math.round(se.scrollTop):null; if(se)se.scrollTop=0;
      return {before:b,after:a,win:Math.round(window.scrollY)};})()`);
    row.wheel=await wheelDelta(page,600);
    await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(250);
    row.touch=await touchDrag(cdp,page,{fromY:700,toY:200,steps:12});
    await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(250);
    /* does a wheel over the dialog itself scroll the dialog? */
    row.wheelOverDialog=await page.evaluate(`(()=>{const d=document.querySelector(".mc-consent-dialog");
      if(!d)return null;return {sh:d.scrollHeight,ch:d.clientHeight,st:Math.round(d.scrollTop)};})()`);
    /* where do the events actually land: capture-phase listeners on document */
    row.evtLog=await page.evaluate(`(async()=>{
      const log=[];
      const h=(e)=>log.push(e.type+(e.defaultPrevented?"[prevented]":"")+"@"+(e.target&&e.target.tagName?e.target.tagName.toLowerCase():"?"));
      for(const t of ["wheel","touchstart","touchmove","touchend","scroll"]) document.addEventListener(t,h,true);
      window.addEventListener("scroll",h,true);
      await new Promise(r=>setTimeout(r,100));
      document.dispatchEvent(new WheelEvent("wheel",{deltaY:300,bubbles:true,cancelable:true}));
      await new Promise(r=>setTimeout(r,300));
      for(const t of ["wheel","touchstart","touchmove","touchend","scroll"]) document.removeEventListener(t,h,true);
      window.removeEventListener("scroll",h,true);
      return log;})()`);
    row.afterSnap=await page.evaluate(SNAP);
  }catch(e){row.error=String(e).slice(0,200);}
  R.rows.push(row);
  writeFileSync(OUT,JSON.stringify(R,null,1));
  const s=row.lockedSnap||{};
  console.log("== "+path+(row.error?" ERR "+row.error:""));
  console.log("   se="+JSON.stringify(s.scrollingElement));
  console.log("   html="+JSON.stringify(s.html));
  console.log("   body oy="+((s.body||{}).oy)+" pos="+((s.body||{}).pos)+" h="+((s.body||{}).h)+" sh="+((s.body||{}).sh)+" cls="+String((s.body||{}).cls).slice(0,60));
  console.log("   prog500="+JSON.stringify(row.prog500)+" seSet="+JSON.stringify(row.seSet));
  console.log("   wheel="+JSON.stringify(row.wheel)+" touch="+JSON.stringify(row.touch));
  console.log("   dlgScroll="+JSON.stringify(row.wheelOverDialog)+" evt="+JSON.stringify(row.evtLog));
  console.log("   cand="+JSON.stringify((s.candidates||[]).slice(0,4)));
}
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("OUT="+OUT);
await ctx.close();await browser.close();
