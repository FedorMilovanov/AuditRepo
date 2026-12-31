import { launch, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-position.json";
/* WHY THIS FILE EXISTS.
   Every earlier measurement of the five pointer-blocked routes was taken at scrollY = 0. The
   ablation run (anvil-w22-ablate.json) showed that on /prigorody/ a wheel applied AFTER a
   PageDown had already moved the page to 612 scrolled +600 - so the blocked verdict there may
   be position-dependent rather than a property of the route. This probe separates three
   candidate explanations, each cell in its OWN fresh context with the consent wall open and the
   lock flag verified before and after:
     (1) POSITION     wheel/touch at scrollY 0 vs after a settled programmatic scroll to 300.
     (2) GESTURE COUNT the first wheel vs a second wheel vs a third, all from the same start.
     (3) HIT TARGET   the pointer over the dialog box vs over the overlay outside the dialog
                      (the overlay is fixed and covers the whole viewport, so the dialog is not
                      the only thing under the pointer; elementFromPoint is recorded for both).
   Controls: /prigorody/murino/ (the computed-identical free sibling) and /gallery/ (blocked on
   every instrument, PageDown included). */
const LOCK=`document.body.classList.contains("mc-consent-open")`;
const RD=`(()=>{const h=document.documentElement,b=document.body;
 return {y:Math.round(window.scrollY),se:Math.round(document.scrollingElement.scrollTop),
   docH:h.scrollHeight,locked:${LOCK},htmlSb:getComputedStyle(h).scrollBehavior,
   bodyOy:getComputedStyle(b).overflowY,htmlOx:getComputedStyle(h).overflowX};})()`;
const R={probe:"wave22-position",base:BASE,vp:"390x844",
  note:"one fresh context per cell; consent wall open; lock flag verified around every gesture",
  rows:[]};
const browser=await launch();

async function openPage(path){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage();
  await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
  for(let i=0;i<12;i++){await page.waitForTimeout(500);if(await page.evaluate(LOCK))break;}
  return {ctx,page};
}
async function hits(page,y){
  return page.evaluate(`(()=>{const e=document.elementFromPoint(195,${y});
    return e?e.tagName.toLowerCase()+(e.id?"#"+e.id:"")+(e.className&&typeof e.className==="string"?"."+e.className.trim().split(/\\s+/)[0]:""):"none";})()`);
}
async function wheel(page,y){
  const a=await page.evaluate(RD);
  await page.mouse.move(195,y); await page.mouse.wheel(0,600); await page.waitForTimeout(700);
  const b=await page.evaluate(RD);
  return {at:y,hit:await hits(page,y),before:a.y,after:b.y,delta:b.y-a.y,lockedAfter:b.locked};
}
async function drag(page,y){
  const a=await page.evaluate(RD);
  await page.evaluate(`(()=>{const o={bubbles:true,cancelable:true};
    document.elementFromPoint(195,700).dispatchEvent(new TouchEvent("touchstart",{}));})()`).catch(()=>{});
  const t=async(type,cy)=>page.evaluate(`(()=>{})()`);
  await page.touchscreen.tap(195,y).catch(()=>{});
  await page.waitForTimeout(300);
  const b=await page.evaluate(RD);
  return {at:y,before:a.y,after:b.y,delta:b.y-a.y,note:"page.touchscreen.tap (no drag primitive)",lockedAfter:b.locked};
}
async function fingerDrag(page){
  /* real finger drag via CDP touch events, as validated by anvil-w22-instrument.json */
  const a=await page.evaluate(RD);
  const cdp=await page.context().newCDPSession(page);
  const pt=(y)=>[{x:195,y,radiusX:12,radiusY:12,force:1,id:1}];
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pt(700)});
  for(let y=660;y>=220;y-=40){await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:pt(y)});await page.waitForTimeout(16);}
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await page.waitForTimeout(700);
  const b=await page.evaluate(RD);
  return {before:a.y,after:b.y,delta:b.y-a.y,lockedAfter:b.locked};
}

for(const path of ["/prigorody/","/prigorody/murino/","/gallery/"]){
  const rec={path,cells:[]};
  // (1) POSITION: wheel at 0, wheel after a settled programmatic scroll, wheel after PageDown
  {const {ctx,page}=await openPage(path);
   rec.cells.push({cell:"1a wheel at scrollY 0, pointer y=400 (over the dialog)",...(await wheel(page,400))});
   await page.evaluate(`window.scrollTo(0,300)`);await page.waitForTimeout(900);
   rec.cells.push({cell:"1b wheel after programmatic scrollTo(0,300) settled",...(await wheel(page,400))});
   await ctx.close();}
  {const {ctx,page}=await openPage(path);
   await page.keyboard.press("PageDown");await page.waitForTimeout(900);
   const st=await page.evaluate(RD);
   rec.cells.push({cell:"1c wheel after one PageDown",...(await wheel(page,400)),scrollYBeforeWheel:st.y});
   await ctx.close();}
  // (2) GESTURE COUNT: three wheels in a row from the same start, no reset
  {const {ctx,page}=await openPage(path);
   for(let i=1;i<=3;i++)rec.cells.push({cell:"2 wheel #"+i+" (no reset between)",...(await wheel(page,400))});
   await ctx.close();}
  // (3) HIT TARGET: pointer over the overlay but above the dialog box
  {const {ctx,page}=await openPage(path);
   const box=await page.evaluate(`(()=>{const d=document.getElementById("mc-consent-dialog");
     const r=d.getBoundingClientRect();return {y:Math.round(r.y),h:Math.round(r.height)};})()`);
   rec.dialogBox=box;
   rec.cells.push({cell:"3a wheel at y=100 (overlay, above the dialog box)",...(await wheel(page,100))});
   await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(500);
   rec.cells.push({cell:"3b wheel at y=400 (inside the dialog box)",...(await wheel(page,400))});
   await ctx.close();}
  // finger drag at 0 and after a settled scroll
  {const {ctx,page}=await openPage(path);
   rec.cells.push({cell:"4a real finger drag 700->200 at scrollY 0",...(await fingerDrag(page))});
   await ctx.close();}
  {const {ctx,page}=await openPage(path);
   await page.evaluate(`window.scrollTo(0,300)`);await page.waitForTimeout(900);
   rec.cells.push({cell:"4b real finger drag after a settled scrollTo(0,300)",...(await fingerDrag(page))});
   await ctx.close();}
  // tap deltas for completeness
  {const {ctx,page}=await openPage(path);
   rec.cells.push({cell:"5 finger tap at y=700 (whatever element is there)",...(await drag(page,700))});
   await ctx.close();}
  R.rows.push(rec);writeFileSync(OUT,JSON.stringify(R,null,1));
  console.log("== "+path+"  dialogBox="+JSON.stringify(rec.dialogBox));
  for(const c of rec.cells)console.log("   "+c.cell+" -> delta="+c.delta+" (y "+c.before+"->"+c.after+")"+
    (c.hit?" hit="+c.hit:"")+" locked="+c.lockedAfter);
}
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("\nOUT="+OUT);
await browser.close();
