import { launch, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-dismiss.json";
/* WHY THIS FILE EXISTS.
   anvil-w22-position.json turned up an asymmetry nobody asked for: a single finger tap at
   (195,700) DISMISSED the consent wall on /prigorody/ and /prigorody/murino/ but not on
   /gallery/. (195,700) is inside the dialog's bounding box on all three routes (the box is
   374..844 on the first two, 336..844 on /gallery/), so the difference must be which element
   the finger lands on. That matters beyond curiosity: wave 22 already found that dismissal
   without a decision leaves localStorage 'denied' as written at init(), so an element that
   dismisses on a stray tap is a consent-semantics surface, not a scroll detail.
   This probe records, per route, for three finger positions - over the dialog title, over the
   dialog's lower half, and over the overlay above the dialog:
     * elementFromPoint identity (tag, id, first class) and its bounding box,
     * whether ONE real finger tap there dismisses the wall (overlay display / isOpen),
     * the stored consent value before and after,
     * the lock flag before and after,
     * and the wheel delta measured afterwards, so a dismissal is never mistaken for an unlock.
   Each position gets its own fresh context. No addInitScript anywhere: an init script would
   re-run on the reload and erase the site's own write (see doc 22 / wave 22 method notes). */
const KEY="milovi_analytics_consent_v1";
const LOCK=`document.body.classList.contains("mc-consent-open")`;
const RD=`(()=>{const ov=document.querySelector(".mc-consent-overlay");
 const d=document.getElementById("mc-consent-dialog");
 const h=(x)=>{if(!x)return null;const r=x.getBoundingClientRect();
   return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)];};
 return {locked:${LOCK},
   ovDisplay:ov?getComputedStyle(ov).display:"(none)",
   ovHiddenAttr:ov?ov.hasAttribute("hidden"):null,
   dialogRect:h(d),dialogAriaModal:d?d.getAttribute("aria-modal"):null,
   stored:localStorage.getItem(${JSON.stringify(KEY)}),
   keys:Object.keys(localStorage),y:Math.round(window.scrollY),
   active:document.activeElement?document.activeElement.tagName.toLowerCase()+
     (document.activeElement.id?"#"+document.activeElement.id:""):"(none)"};})()`;
const HIT=(y)=>`(()=>{const e=document.elementFromPoint(195,${y});
 if(!e)return null;const r=e.getBoundingClientRect();
 return {tag:e.tagName.toLowerCase(),id:e.id||"",
   clsAll:(typeof e.className==="string"?e.className:"").trim(),
   cls:(typeof e.className==="string"?e.className:"").trim().split(/\\s+/)[0]||"",
   dataChoice:e.getAttribute("data-choice")||"",
   ariaPressed:e.getAttribute("aria-pressed"),
   text:(e.textContent||"").trim().slice(0,60),
   insideActions:!!(e.closest&&e.closest(".mc-consent-actions")),
   parentCls:e.parentElement?(typeof e.parentElement.className==="string"?e.parentElement.className:"").trim():"",
   rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]};})()`;
const R={probe:"wave22-dismiss",base:BASE,vp:"390x844",key:KEY,
  note:"one fresh context per (route, position); consent wall open; no addInitScript; "+
       "the wheel delta after the tap distinguishes a dismissal from an unlock",
  positions:[["over the dialog title",200],["over the dialog lower half",700],["over the overlay above the dialog",100]],
  rows:[]};
const browser=await launch();
const ROUTES=["/prigorody/","/prigorody/murino/","/gallery/","/call/","/certificates/",
              "/meringue-roll/","/","/otzyvy/"];
for(const path of ROUTES){
  for(const [pname,py] of R.positions){
    const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const page=await ctx.newPage();
    const row={path,position:pname,y:py};
    try{
      await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
      for(let i=0;i<12;i++){await page.waitForTimeout(500);if(await page.evaluate(LOCK))break;}
      row.before=await page.evaluate(RD);
      row.actionButtons=await page.evaluate(`(()=>{
        const out=[];for(const b of document.querySelectorAll("[data-choice]")){
          const r=b.getBoundingClientRect();
          out.push({choice:b.getAttribute("data-choice"),
            cls:(typeof b.className==="string"?b.className:"").trim(),
            text:(b.textContent||"").trim().slice(0,40),
            rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]});}
        const c=document.querySelector(".mc-consent-close");
        if(c){const r=c.getBoundingClientRect();
          out.push({choice:"(close)",cls:"mc-consent-close",text:(c.textContent||"").trim(),
            rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]});}
        return out;})()`);
      row.hit=await page.evaluate(HIT(py));
      await page.touchscreen.tap(195,py);
      await page.waitForTimeout(700);
      row.afterTap=await page.evaluate(RD);
      row.dismissed=(row.before.locked===true && row.afterTap.locked===false)
        || row.afterTap.ovDisplay==="none";
      row.storedChanged=row.before.stored!==row.afterTap.stored;
      await page.mouse.move(195,400);await page.mouse.wheel(0,600);await page.waitForTimeout(600);
      const y2=await page.evaluate(`Math.round(window.scrollY)`);
      row.wheelAfterTap=y2-row.afterTap.y;
      row.lockedAtWheel=await page.evaluate(LOCK);
    }catch(e){row.error=String(e).slice(0,180);}
    R.rows.push(row);writeFileSync(OUT,JSON.stringify(R,null,1));
    console.log("%-20s %-34s hit=%-38s dismissed=%-5s stored %s -> %s  wheelAfter=%s locked=%s",
      path,pname,
      row.hit?row.hit.tag+(row.hit.id?"#"+row.hit.id:"")+(row.hit.cls?"."+row.hit.cls:""):"-",
      row.dismissed,row.before&&row.before.stored,row.afterTap&&row.afterTap.stored,
      row.wheelAfterTap,row.lockedAtWheel);
    await ctx.close();
  }
}
R.summary={
  dismissedBy:{},
  neverDismissed:{}};
for(const r of R.rows){
  const id=(r.hit||{}).tag+((r.hit||{}).id?"#"+r.hit.id:"")+((r.hit||{}).cls?"."+r.hit.cls:"");
  const b=r.dismissed?(R.summary.dismissedBy[id]=R.summary.dismissedBy[id]||[]):
                      (R.summary.neverDismissed[id]=R.summary.neverDismissed[id]||[]);
  b.push(r.path+"@"+r.y);
}
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("\nsummary dismissedBy: "+JSON.stringify(R.summary.dismissedBy,null,1));
console.log("summary neverDismissed: "+JSON.stringify(R.summary.neverDismissed,null,1));
console.log("stored changed by any tap: "+R.rows.filter(r=>r.storedChanged).length+"/"+R.rows.length);
console.log("OUT="+OUT);
await browser.close();
