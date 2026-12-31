import { launch, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-suppressor.json";
const R={probe:"wave22-suppressor",base:BASE,vp:"390x844",rows:[]};
const LOCK=`document.body.classList.contains("mc-consent-open")`;
const SNAP=`(()=>{const hs=getComputedStyle(document.documentElement),bs=getComputedStyle(document.body);
 return {htmlOx:hs.overflowX,htmlOy:hs.overflowY,bodyOx:bs.overflowX,bodyOy:bs.overflowY,
  htmlOs:hs.overscrollBehaviorY,bodyOs:bs.overscrollBehaviorY,
  htmlInline:document.documentElement.style.cssText.slice(0,120),
  bodyInline:document.body.style.cssText.slice(0,120),
  bodyPos:bs.position,bodyTop:bs.top,
  lockCount:document.body.dataset.lockCount||"(unset)",
  lockBody:typeof window.lockBody,unlockBody:typeof window.unlockBody,
  docH:document.documentElement.scrollHeight,y:Math.round(window.scrollY),
  sheets:[...document.styleSheets].map(s=>String(s.href||"inline").split("/").slice(-1)[0].split("?")[0]),
  locked:${LOCK}};})()`;
const browser=await launch();
async function run(label,path,opts){
  const o=opts||{};
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage();
  const row={label,path,blockMainJs:!!o.blockMainJs,injectMainJs:!!o.injectMainJs};
  try{
    if(o.blockMainJs){
      await page.route("**/js/main.js*",r=>r.abort());
      row.routeBlocked="**/js/main.js*";
    }
    if(o.injectMainJs){
      await page.addInitScript(`(()=>{const s=document.createElement("script");
        s.src="/js/main.js";document.addEventListener("DOMContentLoaded",()=>{
          (document.body||document.documentElement).appendChild(s);});})()`);
    }
    await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
    for(let i=0;i<10;i++){await page.waitForTimeout(600);if(await page.evaluate(LOCK))break;}
    if(o.injectMainJs){await page.waitForTimeout(2500);}
    row.snap0=await page.evaluate(SNAP);
    row.mainJsRequests=await page.evaluate(`performance.getEntriesByType("resource")
      .filter(e=>String(e.name).indexOf("main.js")>=0).map(e=>({n:String(e.name).split("/").slice(-1)[0],
        size:e.transferSize,dur:Math.round(e.duration)}))`);
    const cdp=await ctx.newCDPSession(page);
    const wheel=async()=>{await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(400);
      const b=await page.evaluate(`Math.round(window.scrollY)`);
      await page.mouse.move(195,400);await page.mouse.wheel(0,600);await page.waitForTimeout(900);
      return (await page.evaluate(`Math.round(window.scrollY)`))-b;};
    const touch=async()=>{await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(400);
      const b=await page.evaluate(`Math.round(window.scrollY)`);
      const send=(t,y)=>cdp.send("Input.dispatchTouchEvent",{type:t,touchPoints:t==="touchEnd"?[]:[{x:195,y,id:1}],modifiers:0});
      await send("touchStart",700);
      for(let i=1;i<=12;i++){await send("touchMove",Math.round(700-500*i/12));await page.waitForTimeout(16);}
      await send("touchEnd",200);await page.waitForTimeout(900);
      return (await page.evaluate(`Math.round(window.scrollY)`))-b;};
    const keys=async()=>{await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(400);
      const b=await page.evaluate(`Math.round(window.scrollY)`);
      await page.keyboard.press("PageDown");await page.waitForTimeout(900);
      return (await page.evaluate(`Math.round(window.scrollY)`))-b;};
    row.wheel=await wheel(); row.touch=await touch(); row.pageDown=await keys();
    row.snapEnd=await page.evaluate(SNAP);
    /* and now flip the switch in-page: call lockBody/unlockBody if present */
    row.flip=await page.evaluate(`(()=>{if(typeof window.unlockBody!=="function")return "no unlockBody";
      window.unlockBody();const hs=getComputedStyle(document.documentElement);
      return {htmlOx:hs.overflowX,htmlOy:hs.overflowY,bodyOy:getComputedStyle(document.body).overflowY,
        htmlInline:document.documentElement.style.cssText,bodyInline:document.body.style.cssText.slice(0,80)};})()`);
    row.wheelAfterFlip=await wheel();
  }catch(e){row.error=String(e).slice(0,180);}
  R.rows.push(row);writeFileSync(OUT,JSON.stringify(R,null,1));
  const s=row.snap0||{};
  console.log("== "+(label+"                                    ").slice(0,36)+path);
  console.log("   html "+s.htmlOx+"/"+s.htmlOy+"  body "+s.bodyOx+"/"+s.bodyOy+"  os "+s.htmlOs+"/"+s.bodyOs+
    "  lockBody="+s.lockBody+"  locked="+s.locked+"  docH="+s.docH);
  console.log("   htmlInline="+JSON.stringify(s.htmlInline)+"  bodyInline="+JSON.stringify(s.bodyInline));
  console.log("   sheets="+JSON.stringify(s.sheets));
  console.log("   mainJs="+JSON.stringify(row.mainJsRequests));
  console.log("   WHEEL="+row.wheel+"  TOUCH="+row.touch+"  PAGEDOWN="+row.pageDown+
    "  wheelAfterUnlockBody="+row.wheelAfterFlip);
  if(row.flip&&typeof row.flip==="object")console.log("   after unlockBody(): "+JSON.stringify(row.flip));
  if(row.error)console.log("   ERR "+row.error);
  await ctx.close();
}
await run("baseline (has main.js)","/",{});
await run("main.js BLOCKED","/",{blockMainJs:true});
await run("baseline (no main.js)","/prigorody/",{});
await run("main.js INJECTED","/prigorody/",{injectMainJs:true});
await run("control group C","/gallery/",{});
await run("control group A","/otzyvy/",{});
await run("control suburb (has main.js)","/prigorody/murino/",{});
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("\nOUT="+OUT);
await browser.close();
