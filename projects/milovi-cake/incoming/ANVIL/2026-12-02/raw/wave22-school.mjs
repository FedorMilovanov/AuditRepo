import { launch } from "./wave22-lib.mjs";
import { readFileSync, writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-school.json";
const BASE="http://localhost:8081";
const KEY="milovi_school_analytics_consent_v1";
const HERE=new URL(".",import.meta.url).pathname;
const RT=JSON.parse(readFileSync(process.env.ROUTES||(HERE+"anvil-w22-school-routes.json"),"utf8"));
const ROUTES=RT.sample;
const R={probe:"wave22-school",base:BASE,vp:"390x844",key:KEY,
  totalRoutes:RT.total,sampled:ROUTES.length,
  build:"astro build @9a0b52e6 with PUBLIC_GA_ID=G-ANVILSYNTH00 (panel is analytics-id gated)",
  note:"clean contexts, no addInitScript: genuine first visit",started:new Date().toISOString(),rows:[]};
const SNAP=`(()=>{const hs=getComputedStyle(document.documentElement),bs=getComputedStyle(document.body);
 const d=document.querySelector(".prs-consent");
 const r=(e)=>{if(!e)return null;const b=e.getBoundingClientRect();
   return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),
     bottom:Math.round(b.bottom)};};
 let v=null,keys=[];try{v=localStorage.getItem(${JSON.stringify(KEY)});
   for(let i=0;i<localStorage.length;i++)keys.push(localStorage.key(i));}catch(e){v="ERR";}
 const dr=r(d);
 return {stored:v,keys,
  banner:dr,bannerHidden:d?d.hidden:null,
  bannerRole:d?d.getAttribute("role"):null,bannerAriaModal:d?d.getAttribute("aria-modal"):null,
  bannerOverflow:d?getComputedStyle(d).overflowY:null,bannerTouchAction:d?getComputedStyle(d).touchAction:null,
  bannerSH:d?d.scrollHeight:null,bannerCH:d?d.clientHeight:null,
  settingsBtn:r(document.querySelector(".prs-consent-settings")),
  coveragePct:dr?Math.round(100*(dr.w*dr.h)/(390*844)):null,
  htmlOx:hs.overflowX,htmlOy:hs.overflowY,bodyOx:bs.overflowX,bodyOy:bs.overflowY,
  htmlOs:hs.overscrollBehaviorY,bodyOs:bs.overscrollBehaviorY,
  bodyTouchAction:bs.touchAction,bodyPos:bs.position,bodyClass:document.body.className.slice(0,90),
  docH:document.documentElement.scrollHeight,innerH:window.innerHeight,y:Math.round(window.scrollY),
  active:(document.activeElement?document.activeElement.tagName.toLowerCase()+"."+String(document.activeElement.className||"").split(" ")[0]:"none"),
  at:[[195,150],[195,400],[195,600],[195,700],[195,800]].map(([x,y])=>{const e=document.elementFromPoint(x,y);
    return y+":"+(e?e.tagName.toLowerCase()+"."+String(e.className||"").split(" ")[0]:"null");})};})()`;
const browser=await launch();
async function cell(path){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage();
  const cdp=await ctx.newCDPSession(page);
  const row={path};
  const Y=()=>page.evaluate(`Math.round(window.scrollY)`);
  const reset=async()=>{await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(400);};
  const wheel=async(x,y)=>{await reset();const b=await Y();
    await page.mouse.move(x,y);await page.mouse.wheel(0,600);await page.waitForTimeout(900);
    return {pt:[x,y],delta:(await Y())-b};};
  const touch=async(fromY,toY)=>{await reset();const b=await Y();
    const send=(t,yy)=>cdp.send("Input.dispatchTouchEvent",{type:t,touchPoints:t==="touchEnd"?[]:[{x:195,y:yy,id:1}],modifiers:0});
    await send("touchStart",fromY);
    for(let i=1;i<=12;i++){await send("touchMove",Math.round(fromY+(toY-fromY)*i/12));await page.waitForTimeout(16);}
    await send("touchEnd",toY);await page.waitForTimeout(900);
    return {from:fromY,to:toY,fingerPx:Math.abs(toY-fromY),delta:(await Y())-b};};
  try{
    const resp=await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
    row.status=resp?resp.status():null;
    for(let i=0;i<8;i++){await page.waitForTimeout(500);
      if(await page.evaluate(`!!document.querySelector(".prs-consent")&&!document.querySelector(".prs-consent").hidden`))break;}
    row.open=await page.evaluate(`(()=>{const d=document.querySelector(".prs-consent");
      return !!d&&!d.hidden;})()`);
    row.load=await page.evaluate(SNAP);
    row.scrollRange=(row.load.docH||0)-(row.load.innerH||0);
    row.wheel_above=await wheel(195,200);
    row.wheel_onBanner=await wheel(195,700);
    row.touch_fromBanner=await touch(750,250);
    row.touch_aboveBanner=await touch(400,150);
    await reset();
    const kb=await Y();await page.keyboard.press("PageDown");await page.waitForTimeout(900);
    row.pageDown={delta:(await Y())-kb};
    await reset();
    row.stillOpen=await page.evaluate(`(()=>{const d=document.querySelector(".prs-consent");return !!d&&!d.hidden;})()`);
    row.verdict="wheel(above)="+row.wheel_above.delta+" wheel(onBanner)="+row.wheel_onBanner.delta+
      " touch(fromBanner)="+row.touch_fromBanner.delta+" touch(above)="+row.touch_aboveBanner.delta+
      " pageDown="+row.pageDown.delta+" range="+row.scrollRange;
  }catch(e){row.error=String(e).slice(0,180);}
  await ctx.close();
  return row;
}
for(const path of ROUTES){
  const row=await cell(path);
  R.rows.push(row);writeFileSync(OUT,JSON.stringify(R,null,1));
  const L=row.load||{};
  console.log((path+"                          ").slice(0,26)+
    " st="+row.status+" open="+(row.open?"Y":"n")+
    " banner="+(L.banner?L.banner.y+".."+L.banner.bottom+" ("+L.banner.h+"px, "+L.coveragePct+"% vp)":"none")+
    " range="+row.scrollRange);
  console.log("      wheel above="+String(row.wheel_above&&row.wheel_above.delta).padStart(5)+
    " onBanner="+String(row.wheel_onBanner&&row.wheel_onBanner.delta).padStart(5)+
    " | touch fromBanner="+String(row.touch_fromBanner&&row.touch_fromBanner.delta).padStart(5)+
    " aboveBanner="+String(row.touch_aboveBanner&&row.touch_aboveBanner.delta).padStart(5)+
    " | PageDown="+String(row.pageDown&&row.pageDown.delta).padStart(5)+
    " | html "+L.htmlOx+"/"+L.htmlOy+" body "+L.bodyOy+" active="+String(L.active).slice(0,24)+
    (row.error?" ERR "+row.error:""));
}
R.finished=new Date().toISOString();
/* decision tests, each in its own clean context */
const D=[];
for(const [label,kind] of [["Space as first keypress","space"],["Enter as first keypress","enter"],
  ["finger tap .prs-consent__allow","allow"],["finger tap .prs-consent__deny","deny"],
  ["no action (control)","none"]]){
  for(const path of ["/","/articles/recipe-canele/"]){
    const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const page=await ctx.newPage();const row={label,kind,path};
    try{
      await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
      for(let i=0;i<8;i++){await page.waitForTimeout(500);
        if(await page.evaluate(`!!document.querySelector(".prs-consent")&&!document.querySelector(".prs-consent").hidden`))break;}
      row.atLoad=await page.evaluate(SNAP);
      if(kind==="space")await page.keyboard.press("Space");
      else if(kind==="enter")await page.keyboard.press("Enter");
      else if(kind==="allow"||kind==="deny"){
        const sel=kind==="allow"?".prs-consent__allow":".prs-consent__deny";
        const p=await page.evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});
          if(!b)return null;const r=b.getBoundingClientRect();
          return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2),Math.round(r.width),Math.round(r.height)];})()`);
        row.btn=p; if(p)await page.touchscreen.tap(p[0],p[1]);}
      await page.waitForTimeout(1500);
      row.after=await page.evaluate(SNAP);
      await page.reload({waitUntil:"load",timeout:45000});await page.waitForTimeout(2500);
      row.afterReload=await page.evaluate(SNAP);
    }catch(e){row.error=String(e).slice(0,160);}
    D.push(row);writeFileSync(OUT,JSON.stringify(R,null,1));
    console.log("DECISION "+(label+"                        ").slice(0,24)+(path+"                    ").slice(0,22)+
      " load:"+String((row.atLoad||{}).stored).padEnd(9)+"-> act:"+String((row.after||{}).stored).padEnd(9)+
      " open="+((row.after||{}).bannerHidden===false?"Y":"n")+
      " | reload:"+String((row.afterReload||{}).stored).padEnd(9)+"open="+((row.afterReload||{}).bannerHidden===false?"Y":"n")+
      (row.error?" ERR "+row.error:""));
    await ctx.close();
  }
}
R.decisions=D;
R.divergence=(()=>{const out=[];
  for(const r of R.rows){ if(!r.wheel_above||!r.touch_fromBanner)continue;
    const w=r.wheel_above.delta>0,t=r.touch_fromBanner.delta>0;
    if(w!==t)out.push(r.path);}
  return out;})();
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("\nroutes measured: "+R.rows.length+" of "+R.totalRoutes);
console.log("banner open on: "+R.rows.filter(r=>r.open).length);
console.log("MODALITY DIVERGENCE (wheel>0 XOR finger-from-banner>0): "+R.divergence.length+" "+JSON.stringify(R.divergence));
console.log("OUT="+OUT);
await browser.close();
