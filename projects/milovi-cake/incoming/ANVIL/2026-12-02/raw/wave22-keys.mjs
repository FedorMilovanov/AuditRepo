import { launch, newCtx, cdpOf, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-keys.json";
const ROUTES=["/certificates/","/gallery/","/meringue-roll/","/prigorody/","/call/","/","/otzyvy/"];
const R={probe:"wave22-keys",base:BASE,vp:"390x844",rows:[]};
const browser=await launch();
const ctx=await newCtx(browser,"none");
const page=await ctx.newPage();
const cdp=await cdpOf(ctx,page);
const LOCK=`document.body.classList.contains("mc-consent-open")`;
const snap=()=>page.evaluate(`(()=>{return {y:Math.round(window.scrollY),locked:${LOCK},
  active:(document.activeElement?document.activeElement.tagName.toLowerCase()+"."+String(document.activeElement.className||"").split(" ")[0]+"#"+(document.activeElement.id||""):"none"),
  ovDisplay:(()=>{const o=document.querySelector(".mc-consent-overlay");return o?getComputedStyle(o).display:"absent";})(),
  dlgPresent:!!document.querySelector(".mc-consent-dialog")};})()`);
async function step(row,name,fn){
  const a=await snap();
  let r; try{ r=await fn(); }catch(e){ r={error:String(e).slice(0,120)}; }
  await page.waitForTimeout(900);
  const b=await snap();
  const rec={step:name,lockedBefore:a.locked,lockedAfter:b.locked,yBefore:a.y,yAfter:b.y,
    delta:b.y-a.y,activeBefore:a.active,activeAfter:b.active,ovBefore:a.ovDisplay,ovAfter:b.ovDisplay};
  if(r&&r.error)rec.error=r.error;
  row.steps.push(rec);
  return rec;
}
for(const path of ROUTES){
  const row={path,steps:[]};
  try{
    await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
    for(let i=0;i<10;i++){await page.waitForTimeout(600);if(await page.evaluate(LOCK))break;}
    row.openedOnLoad=await page.evaluate(LOCK);
    const reset=async()=>{await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(500);};
    await step(row,"baseline",async()=>({}));
    await reset();
    await step(row,"PageDown",async()=>{await page.keyboard.press("PageDown");});
    await reset();
    await step(row,"ArrowDown x40",async()=>{for(let i=0;i<40;i++){await page.keyboard.press("ArrowDown");await page.waitForTimeout(12);}});
    await reset();
    await step(row,"End",async()=>{await page.keyboard.press("End");});
    await reset();
    await step(row,"Space",async()=>{await page.keyboard.press("Space");});
    await reset();
    await step(row,"Tab x1",async()=>{await page.keyboard.press("Tab");});
    await step(row,"Tab x6",async()=>{for(let i=0;i<5;i++){await page.keyboard.press("Tab");await page.waitForTimeout(80);}});
    await step(row,"PageDown after Tab",async()=>{await page.keyboard.press("PageDown");});
    await reset();
    await step(row,"wheel over dialog (195,400)",async()=>{await page.mouse.move(195,400);await page.mouse.wheel(0,600);});
    await reset();
    await step(row,"touch drag 700->200",async()=>{
      const send=(t,yy)=>cdp.send("Input.dispatchTouchEvent",{type:t,touchPoints:t==="touchEnd"?[]:[{x:195,y:yy,id:1}],modifiers:0});
      await send("touchStart",700);
      for(let i=1;i<=12;i++){await send("touchMove",Math.round(700-500*i/12));await page.waitForTimeout(16);}
      await send("touchEnd",200);});
    await reset();
    await step(row,"programmatic scrollTo(0,500)",async()=>{await page.evaluate(`window.scrollTo(0,500)`);});
    await reset();
    await step(row,"Escape",async()=>{await page.keyboard.press("Escape");});
  }catch(e){row.error=String(e).slice(0,200);}
  R.rows.push(row);
  writeFileSync(OUT,JSON.stringify(R,null,1));
  console.log("== "+path+" openedOnLoad="+row.openedOnLoad+(row.error?" ERR "+row.error:""));
  for(const s of row.steps){
    console.log("   "+(s.step+"                                ").slice(0,32)+
      " lock "+(s.lockedBefore?"Y":"n")+"->"+(s.lockedAfter?"Y":"n")+
      "  dy="+String(s.delta).padStart(5)+
      "  act="+String(s.activeAfter).slice(0,28).padEnd(28)+
      "  ov="+s.ovAfter+(s.error?"  ERR "+s.error:""));
  }
}
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("OUT="+OUT);
await ctx.close();await browser.close();
