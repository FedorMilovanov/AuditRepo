import { launch, newCtx, cdpOf, BASE, STATE, touchDrag, wheelDelta, delta } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-scroll.json";
const ROUTES=["/","/bento-torty/","/call/","/certificates/","/detskie-torty/","/dostavka-i-oplata/",
 "/gallery/","/meringue-roll/","/o-konditere/","/otzyvy/","/prigorody/","/prigorody/gatchina/",
 "/prigorody/kolpino/","/prigorody/krasnoe-selo/","/prigorody/kronshtadt/","/prigorody/kudrovo/",
 "/prigorody/lomonosov/","/prigorody/murino/","/prigorody/pavlovsk/","/prigorody/peterhof/",
 "/prigorody/pushkin/","/prigorody/sestroretsk/","/prigorody/shushary/","/prigorody/tosno/",
 "/prigorody/vsevolozhsk/","/privacy/","/svadebnye-torty/","/tort-na-den-rozhdeniya/",
 "/tort-s-dostavkoy/","/zakazat-tort-spb/"];
const R={probe:"wave22-scroll",base:BASE,consent:"granted",routes:ROUTES.length,started:new Date().toISOString(),rows:[]};
const browser=await launch();
const ctx=await newCtx(browser,"granted");
const page=await ctx.newPage();
const cdp=await cdpOf(ctx,page);
for(const path of ROUTES){
  const row={path};
  try{
    await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
    await page.waitForTimeout(1300);
    try{row.load=await page.evaluate(STATE);}catch(e){row.loadError=String(e).slice(0,120);}
    row.wheel=await wheelDelta(page,600);
    await page.evaluate(`window.scrollTo(0,0)`); await page.waitForTimeout(350);
    row.afterWheelReset=await page.evaluate(`window.scrollY`);
    row.touch=await touchDrag(cdp,page,{fromY:700,toY:200,steps:12});
    await page.evaluate(`window.scrollTo(0,0)`); await page.waitForTimeout(350);
    row.touch2=await touchDrag(cdp,page,{fromY:750,toY:100,steps:30});
    try{row.final=await page.evaluate(STATE);}catch(e){row.finalError=String(e).slice(0,120);}
    row.wheelDelta=delta(row.wheel); row.touchDelta=delta(row.touch); row.touch2Delta=delta(row.touch2);
    row.verdict=(row.wheelDelta>0?"wheel+":"wheel-")+"/"+(row.touchDelta>0?"touch+":"touch-");
  }catch(e){ row.error=String(e).slice(0,140); }
  R.rows.push(row);
  writeFileSync(OUT,JSON.stringify(R,null,1));
  console.log((row.path+"                      ").slice(0,24)+" docH="+String((row.load||{}).docH).padEnd(6)+
    " ovs="+((row.load||{}).bodyOverscrollY||"?")+" wheel="+String(row.wheelDelta).padEnd(5)+
    " touch="+String(row.touchDelta).padEnd(5)+" touch2="+String(row.touch2Delta).padEnd(5)+
    " dockIdle="+((row.final||{}).dockIdle)+" "+(row.verdict||row.error||""));
}
R.finished=new Date().toISOString();
writeFileSync(OUT,JSON.stringify(R,null,1));
const both=R.rows.filter(r=>r.wheelDelta>0&&r.touchDelta>0).length;
const wOnly=R.rows.filter(r=>r.wheelDelta>0&&!(r.touchDelta>0)).length;
const tOnly=R.rows.filter(r=>!(r.wheelDelta>0)&&r.touchDelta>0).length;
const neither=R.rows.filter(r=>!(r.wheelDelta>0)&&!(r.touchDelta>0)).length;
console.log("\nroutes="+R.rows.length+"  both="+both+"  wheelOnly="+wOnly+"  touchOnly="+tOnly+"  neither="+neither);
console.log("wheelOnly: "+JSON.stringify(R.rows.filter(r=>r.wheelDelta>0&&!(r.touchDelta>0)).map(r=>r.path)));
console.log("neither:   "+JSON.stringify(R.rows.filter(r=>!(r.wheelDelta>0)&&!(r.touchDelta>0)).map(r=>r.path)));
console.log("touchOnly: "+JSON.stringify(R.rows.filter(r=>!(r.wheelDelta>0)&&r.touchDelta>0).map(r=>r.path)));
console.log("OUT="+OUT);
await ctx.close();await browser.close();
