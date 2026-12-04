import { launch, newCtx, cdpOf, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-dock.json";
/* W20-8 re-measured with a finger. Same columns as doc 22 §14's table. */
const ST=`(()=>{const b=document.body.classList;
 const col=document.querySelector(".calc-right-col");
 const cs=col?getComputedStyle(col):null;
 const r=col?col.getBoundingClientRect():null;
 const inVp=r?Math.max(0,Math.min(r.bottom,844)-Math.max(r.top,0)):0;
 const hits=(()=>{if(!r)return null;let n=0;const pts=[];
   const cx=Math.round(r.left+r.width/2);
   for(let i=0;i<5;i++){const y=Math.round(r.top+inVp*(i+1)/6);
     const e=document.elementFromPoint(cx,y);
     const ok=!!(e&&(e===col||col.contains(e)));pts.push(ok?1:0);n+=ok?1:0;}
   return {n,pts,cx};})();
 const card=document.querySelector(".calc-type-card");
 const cr=card?card.getBoundingClientRect():null;
 return {scrollY:Math.round(window.scrollY),
  dockIdle:b.contains("mc-dock-idle"),dockOut:b.contains("mc-dock-out"),dockShown:b.contains("mc-dock-shown"),
  colPE:cs?cs.pointerEvents:null,colTransform:cs?cs.transform:null,
  colRect:r?[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]:null,
  colPxInViewport:Math.round(inVp),colHits:hits,
  cardRect:cr?[Math.round(cr.x),Math.round(cr.y),Math.round(cr.width),Math.round(cr.height)]:null,
  cardInViewport:cr?(cr.top<844&&cr.bottom>0):null,
  cardCentreHittable:(()=>{if(!cr)return null;const cx=Math.round(cr.left+cr.width/2),cy=Math.round(cr.top+cr.height/2);
    const e=document.elementFromPoint(cx,cy);
    return {at:[cx,cy],hit:e?e.tagName.toLowerCase()+"."+String(e.className||"").split(" ")[0]:"null",
      ok:!!(e&&(e===card||card.contains(e)))};})(),
  active:(document.activeElement?document.activeElement.tagName.toLowerCase()+"."+String(document.activeElement.className||"").split(" ")[0]+"#"+(document.activeElement.id||""):"none"),
  inCalcRightCol:(()=>{const c=document.querySelector("#calcRightCol");
    return !!(c&&document.activeElement&&c.contains(document.activeElement));})(),
  bodyClass:b.toString?document.body.className.slice(0,110):""};})()`;
const R={probe:"wave22-dock",base:BASE,vp:"390x844",page:"/",consent:"granted (pre-set, no wall)",
  reference:"doc 22 §14 (W20-8), measured with a mouse wheel",rows:[]};
const browser=await launch();
const show=(label,s)=>console.log("   "+(label+"                        ").slice(0,26)+
  " scrollY="+String(s.scrollY).padStart(5)+
  " idle="+(s.dockIdle?"T":"f")+" out="+(s.dockOut?"T":"f")+" shown="+(s.dockShown?"T":"f")+
  " PE="+String(s.colPE).padEnd(5)+" ty="+String(s.colTransform).slice(0,26).padEnd(26)+
  " inVp="+String(s.colPxInViewport).padStart(3)+" hits="+(s.colHits?s.colHits.n+"/5":"?")+
  " cardInVp="+s.cardInViewport+" cardHit="+((s.cardCentreHittable||{}).ok)+
  " active="+String(s.active).slice(0,26));
async function fresh(){
  const ctx=await newCtx(browser,"granted");
  const page=await ctx.newPage();
  const cdp=await cdpOf(ctx,page);
  await page.goto(BASE+"/",{waitUntil:"load",timeout:45000});
  await page.waitForTimeout(2500);
  return {ctx,page,cdp};
}
const drag=async(cdp,page)=>{const send=(t,y)=>cdp.send("Input.dispatchTouchEvent",
  {type:t,touchPoints:t==="touchEnd"?[]:[{x:195,y,id:1}],modifiers:0});
  await send("touchStart",750);
  for(let i=1;i<=12;i++){await send("touchMove",Math.round(750-500*i/12));await page.waitForTimeout(16);}
  await send("touchEnd",250);await page.waitForTimeout(700);};
/* --- scenario 1: cold load --- */
{const {ctx,page}=await fresh();
 const s=await page.evaluate(ST);
 R.rows.push({scenario:"cold load, scrollY 0",state:s});show("cold load",s);await ctx.close();}
/* --- scenario 2: finger drags to scrollY>=3200 --- */
{const {ctx,page,cdp}=await fresh();
 let n=0;
 while(n<12){await drag(cdp,page);n++;
   if(await page.evaluate(`window.scrollY`)>=3200)break;}
 const s=await page.evaluate(ST);
 R.rows.push({scenario:"after "+n+" real finger drags",drags:n,state:s});show("after "+n+" finger drags",s);
 /* one real finger tap on a type card */
 const hit=s.cardCentreHittable;
 let tapState=null;
 if(hit&&hit.ok){await page.touchscreen.tap(hit.at[0],hit.at[1]);await page.waitForTimeout(1400);
   tapState=await page.evaluate(ST);}
 else{ /* scroll the card into the middle first, with a finger, then tap */
   tapState={skipped:"card centre not hittable",hit};}
 R.rows.push({scenario:"after ONE finger tap on .calc-type-card",state:tapState});
 if(tapState&&tapState.scrollY!==undefined)show("after finger tap on card",tapState);
 else console.log("   after finger tap on card        SKIPPED "+JSON.stringify(tapState).slice(0,120));
 await ctx.close();}
/* --- scenario 3: 10 wheel steps to 3200 (wave 20's own instrument) --- */
{const {ctx,page}=await fresh();
 for(let i=0;i<10;i++){await page.mouse.move(195,400);await page.mouse.wheel(0,320);await page.waitForTimeout(220);}
 await page.waitForTimeout(1200);
 const s=await page.evaluate(ST);
 R.rows.push({scenario:"after 10 real wheel steps",state:s});show("after 10 wheel steps",s);await ctx.close();}
/* --- scenario 4: keyboard to >=3200 --- */
{const {ctx,page}=await fresh();
 let n=0;
 while(n<12){await page.keyboard.press("PageDown");await page.waitForTimeout(500);n++;
   if(await page.evaluate(`window.scrollY`)>=3200)break;}
 const s=await page.evaluate(ST);
 R.rows.push({scenario:"after "+n+" PageDown presses",presses:n,state:s});show("after "+n+" PageDown",s);await ctx.close();}
/* --- scenario 5: keyboard Tab into #calcRightCol (the claimed asymmetry) --- */
{const {ctx,page}=await fresh();
 let n=0,inside=false;
 while(n<80){await page.keyboard.press("Tab");await page.waitForTimeout(90);n++;
   inside=await page.evaluate(`(()=>{const c=document.querySelector("#calcRightCol");
     return !!(c&&document.activeElement&&c.contains(document.activeElement));})()`);
   if(inside)break;}
 const s=await page.evaluate(ST);
 R.rows.push({scenario:"after "+n+" Tab presses (focus inside #calcRightCol="+inside+")",tabs:n,inside,state:s});
 show("after "+n+" Tabs (inside="+inside+")",s);
 /* and does a finger tap on the same control reveal it? compare with scenario 2 */
 await ctx.close();}
/* --- scenario 6: does a finger tap ANYWHERE on a HOT control reveal, vs a finger tap on inert space? --- */
{const {ctx,page,cdp}=await fresh();
 await drag(cdp,page);await drag(cdp,page);
 const before=await page.evaluate(ST);
 const p=await page.evaluate(`(()=>{const c=document.querySelector(".calc-type-card");
   if(!c)return null;const r=c.getBoundingClientRect();
   return [Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)];})()`);
 let after=null;
 if(p){await page.touchscreen.tap(p[0],p[1]);await page.waitForTimeout(1500);after=await page.evaluate(ST);}
 R.rows.push({scenario:"finger tap on card at 2 drags depth",tapAt:p,before,after});
 show("2 drags, before tap",before); if(after)show("after finger tap",after);
 await ctx.close();}
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("\nOUT="+OUT);
await browser.close();
