import { launch, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-smooth.json";
/* WHY THIS FILE EXISTS.
   /certificates/ was the one route where window.scrollTo(0,500) appeared to fail while the
   consent lock was on (scrollY read back 0), which looked like a stronger lock than anywhere
   else. The suspicion is that its computed html scroll-behavior is 'smooth', so the scroll is
   animated and a synchronous read of scrollY in the same task sees the pre-scroll value.
   This probe measures the same call at four settle times, on that route and on two controls,
   with the lock flag verified before and after, so the artifact is measured rather than
   inferred. Rule: never read scrollY in the same task as a scrollTo. */
const LOCK=`document.body.classList.contains("mc-consent-open")`;
const RD=`(()=>{const hs=getComputedStyle(document.documentElement);
 return {sb:hs.scrollBehavior,oy:hs.overflowY,ox:hs.overflowX,
   bodyOy:getComputedStyle(document.body).overflowY,locked:${LOCK},
   y:Math.round(window.scrollY),docH:document.documentElement.scrollHeight,
   reduced:window.matchMedia("(prefers-reduced-motion: reduce)").matches};})()`;
const R={probe:"wave22-smooth",base:BASE,vp:"390x844",
  note:"consent wall open (clean context, no addInitScript); lock flag verified around every read",
  rows:[]};
const browser=await launch();
for(const path of ["/certificates/","/","/otzyvy/","/gallery/"]){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage();
  const row={path,reads:[]};
  try{
    await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
    for(let i=0;i<10;i++){await page.waitForTimeout(600);if(await page.evaluate(LOCK))break;}
    row.before=await page.evaluate(RD);
    for(const wait of [0,120,400,1200]){
      const r=await page.evaluate(`(async()=>{await window.scrollTo(0,0);
        await new Promise(r=>setTimeout(r,400));
        const b=Math.round(window.scrollY);
        const sync=(()=>{window.scrollTo(0,500);return Math.round(window.scrollY);})();
        return {before:b,sync};})()`);
      await page.waitForTimeout(wait);
      const after=await page.evaluate(`Math.round(window.scrollY)`);
      const st=await page.evaluate(RD);
      row.reads.push({waitMs:wait,before:r.before,synchronousRead:r.sync,afterWait:after,
        lockedAfter:st.locked,htmlSb:st.sb});
      await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(500);
    }
    row.after=await page.evaluate(RD);
  }catch(e){row.error=String(e).slice(0,160);}
  R.rows.push(row);writeFileSync(OUT,JSON.stringify(R,null,1));
  console.log("== "+path+"  html scroll-behavior="+((row.before||{}).sb)+
    " overflow="+((row.before||{}).ox)+"/"+((row.before||{}).oy)+
    " bodyOy="+((row.before||{}).bodyOy)+" locked="+((row.before||{}).locked)+
    " docH="+((row.before||{}).docH)+(row.error?" ERR "+row.error:""));
  for(const r of row.reads||[])
    console.log("     wait "+String(r.waitMs).padStart(4)+" ms -> synchronous read="+
      String(r.synchronousRead).padStart(4)+"  after wait="+String(r.afterWait).padStart(4)+
      "  locked="+r.lockedAfter);
  await ctx.close();
}
R.summary=R.rows.map(r=>({path:r.path,htmlScrollBehavior:(r.before||{}).sb,
  syncReadAt0ms:(r.reads||[])[0]&&r.reads[0].synchronousRead,
  after1200ms:(r.reads||[])[3]&&r.reads[3].afterWait,
  lockedThroughout:(r.reads||[]).every(x=>x.lockedAfter)}));
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("\nsummary: "+JSON.stringify(R.summary,null,1));
console.log("OUT="+OUT);
await browser.close();
