import { launch, newCtx, cdpOf, BASE, STATE, PROBE, touchDrag, wheelDelta, delta } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-lock.json";
const ROUTES=["/","/bento-torty/","/call/","/certificates/","/detskie-torty/","/dostavka-i-oplata/",
 "/gallery/","/meringue-roll/","/o-konditere/","/otzyvy/","/prigorody/","/prigorody/gatchina/",
 "/prigorody/kolpino/","/prigorody/krasnoe-selo/","/prigorody/kronshtadt/","/prigorody/kudrovo/",
 "/prigorody/lomonosov/","/prigorody/murino/","/prigorody/pavlovsk/","/prigorody/peterhof/",
 "/prigorody/pushkin/","/prigorody/sestroretsk/","/prigorody/shushary/","/prigorody/tosno/",
 "/prigorody/vsevolozhsk/","/privacy/","/svadebnye-torty/","/tort-na-den-rozhdeniya/",
 "/tort-s-dostavkoy/","/zakazat-tort-spb/"];
const R={probe:"wave22-lock",base:BASE,consent:"none (wall opens by itself)",routes:ROUTES.length,
  started:new Date().toISOString(),rows:[]};
const browser=await launch();
const ctx=await newCtx(browser,"none");
const page=await ctx.newPage();
const cdp=await cdpOf(ctx,page);
const sc=()=>page.evaluate(`window.scrollY`);
const dtop=()=>page.evaluate(`(()=>{const d=document.querySelector(".mc-consent-dialog");
  return d?Math.round(d.scrollTop):null;})()`);
for(const path of ROUTES){
  const row={path};
  try{
    await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
    /* wait for the wall to open by itself */
    let opened=false;
    for(let i=0;i<8;i++){await page.waitForTimeout(600);
      if(await page.evaluate(`document.body.classList.contains("mc-consent-open")`)){opened=true;break;}}
    row.wallOpened=opened;
    row.locked=await page.evaluate(STATE);
    row.probe=await page.evaluate(PROBE);
    /* --- finger, while locked --- */
    row.touch1=await touchDrag(cdp,page,{fromY:700,toY:200,steps:12});
    row.touch1DialogTop=await dtop();
    await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(300);
    row.touch2=await touchDrag(cdp,page,{fromY:750,toY:100,steps:30});
    row.touch2DialogTop=await dtop();
    await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(300);
    /* --- wheel, while locked (wave 18's instrument, same page load) --- */
    row.wheel=await wheelDelta(page,600);
    await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(300);
    /* --- PageDown, while locked (wave 18's second instrument) --- */
    const p0=await sc();
    await page.evaluate(`document.activeElement && document.activeElement.blur && document.activeElement.blur()`);
    await page.keyboard.press("PageDown");
    await page.waitForTimeout(900);
    row.pageDown={before:p0,after:await sc()};
    await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(300);
    /* --- programmatic scroll while locked: is the viewport locked or only the input? --- */
    row.programmatic=await page.evaluate(`(()=>{const b=window.scrollY;window.scrollTo(0,500);
      return {before:b,after:window.scrollY};})()`);
    await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(300);
    /* --- dismiss with a real finger tap on --allow --- */
    const ab=(row.probe||{}).allowBtn;
    row.tap=null;
    if(ab){await page.touchscreen.tap(ab.x,ab.y);await page.waitForTimeout(1400);
      row.tap={at:[ab.x,ab.y]};}
    row.unlocked=await page.evaluate(STATE);
    row.touchAfter=await touchDrag(cdp,page,{fromY:700,toY:200,steps:12});
    await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(300);
    row.wheelAfter=await wheelDelta(page,600);
    row.verdict="locked wheel="+delta(row.wheel)+" touch="+delta(row.touch1)+
      " pageDown="+delta(row.pageDown)+" | unlocked wheel="+delta(row.wheelAfter)+" touch="+delta(row.touchAfter);
  }catch(e){ row.error=String(e).slice(0,160); }
  R.rows.push(row);
  writeFileSync(OUT,JSON.stringify(R,null,1));
  const d=(x)=>x===undefined?"?":x;
  console.log((path+"                        ").slice(0,24)+
    " wall="+(row.wallOpened?"Y":"n")+
    " | LOCKED touch="+String(d(row.touch1&&delta(row.touch1))).padEnd(5)+
    " wheel="+String(d(row.wheel&&delta(row.wheel))).padEnd(5)+
    " pgdn="+String(d(row.pageDown&&delta(row.pageDown))).padEnd(5)+
    " prog="+String(d(row.programmatic&&row.programmatic.after)).padEnd(4)+
    " dlgTop="+String(d(row.touch1DialogTop)).padEnd(5)+
    " | UNLOCKED touch="+String(d(row.touchAfter&&delta(row.touchAfter))).padEnd(5)+
    " wheel="+String(d(row.wheelAfter&&delta(row.wheelAfter))).padEnd(5)+
    (row.error?" ERR "+row.error:""));
}
R.finished=new Date().toISOString();
writeFileSync(OUT,JSON.stringify(R,null,1));
const f=(r)=>r.touch1&&r.wheel?{t:delta(r.touch1),w:delta(r.wheel),p:delta(r.pageDown)}:null;
const cls={touchScrolls:[],touchBlocked:[],wheelScrolls:[],wheelBlocked:[]};
for(const r of R.rows){const x=f(r);if(!x)continue;
  (x.t>0?cls.touchScrolls:cls.touchBlocked).push(r.path);
  (x.w>0?cls.wheelScrolls:cls.wheelBlocked).push(r.path);}
console.log("\nLOCKED, finger scrolls ("+cls.touchScrolls.length+"): "+JSON.stringify(cls.touchScrolls));
console.log("LOCKED, finger blocked ("+cls.touchBlocked.length+"): "+JSON.stringify(cls.touchBlocked));
console.log("LOCKED, wheel scrolls  ("+cls.wheelScrolls.length+"): "+JSON.stringify(cls.wheelScrolls));
console.log("LOCKED, wheel blocked  ("+cls.wheelBlocked.length+"): "+JSON.stringify(cls.wheelBlocked));
console.log("OUT="+OUT);
await ctx.close();await browser.close();
