import { launch, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-clean.json";
const KEY="milovi_analytics_consent_v1";
/* CLEAN context: NO addInitScript at all, so nothing is written or removed behind
   the site's back. (addInitScript re-runs on EVERY navigation including reloads -
   an earlier probe used it to remove the consent key and therefore wiped the
   site's own 'granted' write before the reload. Its afterReload rows are void.) */
const RD=`(()=>{let v=null,keys=[];try{v=localStorage.getItem(${JSON.stringify(KEY)});
  for(let i=0;i<localStorage.length;i++)keys.push(localStorage.key(i));}catch(e){v="ERR";}
 const o=document.querySelector(".mc-consent-overlay");
 return {stored:v,keys,locked:document.body.classList.contains("mc-consent-open"),
   y:Math.round(window.scrollY),docH:document.documentElement.scrollHeight,
   ovHidden:o?o.hidden:null,ovIsOpen:o?o.classList.contains("is-open"):null,
   active:(document.activeElement?document.activeElement.tagName.toLowerCase()+"."+String(document.activeElement.className||"").split(" ")[0]:"none"),
   bodyOy:getComputedStyle(document.body).overflowY};})()`;
const R={probe:"wave22-clean",base:BASE,key:KEY,vp:"390x844",
  note:"no addInitScript anywhere; each scenario gets a fresh browser context",rows:[]};
const browser=await launch();
const LOCK=`document.body.classList.contains("mc-consent-open")`;
async function fresh(path){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage();
  await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
  for(let i=0;i<10;i++){await page.waitForTimeout(600);if(await page.evaluate(LOCK))break;}
  return {ctx,page};
}
async function scen(name,path,fn){
  const row={name,path};
  const {ctx,page}=await fresh(path);
  try{ row.load=await page.evaluate(RD); row.steps=await fn(page); }
  catch(e){ row.error=String(e).slice(0,180); }
  row.reload=null;
  try{ await page.reload({waitUntil:"load",timeout:45000});
    await page.waitForTimeout(2500);
    row.reload=await page.evaluate(RD);
  }catch(e){ row.reloadErr=String(e).slice(0,120); }
  R.rows.push(row); writeFileSync(OUT,JSON.stringify(R,null,1));
  console.log("== "+name+" @ "+path+(row.error?" ERR "+row.error:""));
  console.log("   load   stored="+String((row.load||{}).stored).padEnd(9)+" locked="+((row.load||{}).locked?"Y":"n")+
    " active="+String((row.load||{}).active).slice(0,26)+" docH="+(row.load||{}).docH+" keys="+JSON.stringify((row.load||{}).keys));
  for(const s of (row.steps||[])) console.log("   "+(s.what+"                          ").slice(0,26)+
    " y="+String(s.y).padStart(5)+" locked="+(s.locked?"Y":"n")+" stored="+String(s.stored).padEnd(9)+
    " ovHidden="+s.ovHidden+(s.extra?"  "+s.extra:""));
  if(row.reload) console.log("   RELOAD stored="+String(row.reload.stored).padEnd(9)+" locked="+(row.reload.locked?"Y":"n")+
    " bodyOy="+row.reload.bodyOy+" keys="+JSON.stringify(row.reload.keys));
  await ctx.close();
  return row;
}
const st=async(page,what,extra)=>{const s=await page.evaluate(RD);return {what,y:s.y,locked:s.locked,stored:s.stored,ovHidden:s.ovHidden,active:s.active,extra};};
/* 1. finger tap on the BACKDROP above the sheet */
await scen("finger tap on backdrop (195,150)","/",async(page)=>{
  await page.touchscreen.tap(195,150);await page.waitForTimeout(1200);
  const a=await st(page,"tap backdrop");
  await page.keyboard.press("Space");await page.waitForTimeout(900);
  const b=await st(page,"then Space");
  await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(400);
  await page.keyboard.press("PageDown");await page.waitForTimeout(900);
  return [a,b,await st(page,"then PageDown")];});
await scen("finger tap on backdrop (195,150)","/gallery/",async(page)=>{
  await page.touchscreen.tap(195,150);await page.waitForTimeout(1200);
  const a=await st(page,"tap backdrop");
  await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(400);
  await page.keyboard.press("PageDown");await page.waitForTimeout(900);
  return [a,await st(page,"then PageDown")];});
/* 2. grant with a finger, then reload: does the site honour its own write? */
await scen("finger tap --allow, then reload","/",async(page)=>{
  const c=await page.evaluate(`(()=>{const b=document.querySelector(".mc-consent-button--allow");
    const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)];})()`);
  await page.touchscreen.tap(c[0],c[1]);await page.waitForTimeout(1600);
  return [await st(page,"tap allow",c.join(","))];});
/* 3. deny with a finger, then reload */
await scen("finger tap --deny, then reload","/",async(page)=>{
  const c=await page.evaluate(`(()=>{const b=document.querySelector(".mc-consent-button--deny");
    const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)];})()`);
  await page.touchscreen.tap(c[0],c[1]);await page.waitForTimeout(1600);
  return [await st(page,"tap deny",c.join(","))];});
/* 4. Space as the very first keypress (focus is on .mc-consent-close) */
await scen("Space as first keypress","/",async(page)=>{
  await page.keyboard.press("Space");await page.waitForTimeout(1200);
  const a=await st(page,"Space");
  await page.keyboard.press("Space");await page.waitForTimeout(900);
  return [a,await st(page,"Space again (wall closed)")];});
/* 5. does a finger DRAG starting on the backdrop also close it? (movement suppresses click) */
await scen("finger drag from backdrop 300->120","/",async(page)=>{
  const cdp=await page.context().newCDPSession(page);
  const send=(t,y)=>cdp.send("Input.dispatchTouchEvent",{type:t,touchPoints:t==="touchEnd"?[]:[{x:195,y,id:1}],modifiers:0});
  const b0=await page.evaluate(`Math.round(window.scrollY)`);
  await send("touchStart",300);
  for(let i=1;i<=12;i++){await send("touchMove",Math.round(300-180*i/12));await page.waitForTimeout(16);}
  await send("touchEnd",120);await page.waitForTimeout(1200);
  return [await st(page,"drag from backdrop","yBefore="+b0)];});
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("\nOUT="+OUT);
await browser.close();
