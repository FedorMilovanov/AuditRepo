import { launch, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-theme.json";
/* WHY THIS FILE EXISTS.
   Wave 22 excluded, in order: js/main.js, the overlay, computed overflow, the runtime CSSOM rule
   set, overscroll-behavior-y, and the route's inline capture-phase wheel/touchstart listeners with
   their mc-fast-init block. Reading the SOURCE for a different reason (PROBIT wave 16b's theme-source
   candidate) exposed the last markup difference between the split pair, which an earlier witness had
   already recorded at runtime without anyone noticing what it was:
       prigorody/index.html:2   <html lang="ru" style="background:#f5f0e8;color-scheme:light">
   /prigorody/ carries a hard-coded inline style attribute on the ROOT element; /prigorody/murino/ and
   / carry none (anvil-w22-ablate.json recorded htmlInline "background: rgb(245, 240, 232);
   color-scheme: light;" on the first and "" on the other two). This probe tests whether that attribute
   is what separates them, in both directions and by two independent routes:
     R  RUNTIME  remove the attribute on the blocked route / add it on the free sibling, and isolate
                 which of its two declarations matters (background only, color-scheme only, both).
     W  REWRITE  the same three variants served by page.route + route.fulfill, i.e. as the markup
                 itself, with a byte-identical rewrite control.
   Every cell is a fresh context with the consent wall open, the lock flag verified before and after,
   and the wheel as the FIRST gesture, because a tap anywhere near the dialog can dismiss the wall
   (anvil-w22-dismiss.json) and silently invalidate every later cell - the defect that damaged
   anvil-w22-ablate.json. PageDown is measured too, since /prigorody/ is the split route. */
const LOCK=`document.body.classList.contains("mc-consent-open")`;
const RD=`(()=>{const h=document.documentElement,b=document.body;const hs=getComputedStyle(h),bs=getComputedStyle(b);
 return {htmlInline:h.getAttribute("style")||"",htmlOx:hs.overflowX,htmlOy:hs.overflowY,
   htmlOs:hs.overscrollBehaviorY,htmlCs:hs.colorScheme,htmlBg:hs.backgroundColor,
   bodyOx:bs.overflowX,bodyOy:bs.overflowY,bodyOs:bs.overscrollBehaviorY,
   docH:h.scrollHeight,y:Math.round(window.scrollY),locked:${LOCK}};})()`;
const R={probe:"wave22-theme",base:BASE,vp:"390x844",
  note:"consent wall open; one fresh context per cell; the wheel is always the FIRST gesture; "+
       "runtime variants use removeAttribute/setAttribute, rewrite variants use page.route+fulfill",
  rows:[]};
const browser=await launch();
const STYLE="background:#f5f0e8;color-scheme:light";

async function measure(page,label,extra){
  const before=await page.evaluate(RD);
  const y0=before.y;
  await page.mouse.move(195,400); await page.mouse.wheel(0,600); await page.waitForTimeout(700);
  const y1=await page.evaluate(`Math.round(window.scrollY)`);
  await page.evaluate(`window.scrollTo(0,0)`); await page.waitForTimeout(400);
  const t0=await page.evaluate(`Math.round(window.scrollY)`);
  const cdp=await page.context().newCDPSession(page);
  const pt=(y)=>[{x:195,y,radiusX:12,radiusY:12,force:1,id:1}];
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pt(700)});
  for(let y=660;y>=220;y-=40){await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:pt(y)});await page.waitForTimeout(16);}
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await page.waitForTimeout(700);
  const y2=await page.evaluate(`Math.round(window.scrollY)`);
  await page.evaluate(`window.scrollTo(0,0)`); await page.waitForTimeout(400);
  await page.keyboard.press("PageDown"); await page.waitForTimeout(600);
  const y3=await page.evaluate(`Math.round(window.scrollY)`);
  const after=await page.evaluate(RD);
  const row={label,kind:extra&&extra.kind,before,after,
    wheel:y1-y0,fingerNonZero:(y2-t0)>0,finger:y2-t0,pageDown:y3,
    lockedBefore:before.locked,lockedAfter:after.locked};
  if(extra&&extra.served)row.served=extra.served;
  return row;
}
const RUNTIME=[
  ["R0 as shipped",()=>``],
  ["R1 root style attribute REMOVED",()=>`document.documentElement.removeAttribute("style")`],
  ["R2 background only",()=>`document.documentElement.setAttribute("style","background:#f5f0e8")`],
  ["R3 color-scheme only",()=>`document.documentElement.setAttribute("style","color-scheme:light")`],
  ["R4 both (as /prigorody/ ships)",()=>`document.documentElement.setAttribute("style",${JSON.stringify(STYLE)})`],
];
const REWRITE=[
  ["W0 rewrite CONTROL (byte-identical)",(h)=>h],
  ["W1 root style attribute DELETED from the markup",(h)=>h.replace(' style="background:#f5f0e8;color-scheme:light"','')],
  ["W2 root style attribute ADDED to the markup",(h)=>h.indexOf('style="background:#f5f0e8')>=0?h:
      h.replace("<html lang=\"ru\"","<html lang=\"ru\" style=\""+STYLE+"\"")],
];
for(const path of ["/prigorody/","/prigorody/murino/"]){
  const rec={path,cells:[]};
  for(const [label,fn] of RUNTIME){
    const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const page=await ctx.newPage();
    try{
      await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
      for(let i=0;i<12;i++){await page.waitForTimeout(500);if(await page.evaluate(LOCK))break;}
      const code=fn();
      if(code)await page.evaluate(code);
      await page.waitForTimeout(300);
      rec.cells.push(await measure(page,label,{kind:"runtime"}));
    }catch(e){rec.cells.push({label,kind:"runtime",error:String(e).slice(0,180)});}
    await ctx.close();
  }
  for(const [label,f] of REWRITE){
    const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const page=await ctx.newPage();
    let served=null;
    await page.route(BASE+path,async(route)=>{
      const res=await fetch(BASE+path); const text=await res.text(); const out=f(text);
      served={origBytes:text.length,servedBytes:out.length,changed:out!==text,
        rootStyleInServed:(out.match(/<html[^>]*style="([^"]*)"/)||[,"(none)"])[1]};
      await route.fulfill({status:200,contentType:"text/html; charset=utf-8",body:out});
    });
    try{
      await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
      for(let i=0;i<12;i++){await page.waitForTimeout(500);if(await page.evaluate(LOCK))break;}
      rec.cells.push(await measure(page,label,{kind:"rewrite",served}));
    }catch(e){rec.cells.push({label,kind:"rewrite",error:String(e).slice(0,180),served});}
    await ctx.close();
  }
  R.rows.push(rec);writeFileSync(OUT,JSON.stringify(R,null,1));
  console.log("== "+path);
  for(const c of rec.cells)
    console.log("   "+c.label+" | wheel="+c.wheel+" finger="+(c.fingerNonZero?"non-zero("+c.finger+")":"0")+
      " PageDown="+c.pageDown+" lock="+c.lockedBefore+"->"+c.lockedAfter+
      " htmlInline="+JSON.stringify((c.before||{}).htmlInline)+" cs="+((c.before||{}).htmlCs)+
      " ox/oy="+((c.before||{}).htmlOx)+"/"+((c.before||{}).htmlOy)+
      (c.served?" served="+JSON.stringify(c.served):"")+(c.error?" ERR "+c.error:""));
}
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("\nOUT="+OUT);
await browser.close();
