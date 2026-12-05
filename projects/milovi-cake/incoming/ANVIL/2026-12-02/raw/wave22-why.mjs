import { launch, newCtx, cdpOf, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-why.json";
const CSSOF=`(()=>{const q=(s)=>document.querySelector(s);
 const d=q(".mc-consent-dialog"),o=q(".mc-consent-overlay"),
       a=q(".mc-consent-button--allow");
 const g=(e)=>{if(!e)return null;const s=getComputedStyle(e);
   return {oy:s.overflowY,osbY:s.overscrollBehaviorY,ta:s.touchAction,pe:s.pointerEvents,
     pos:s.position,z:s.zIndex,h:s.height,mh:s.maxHeight,sb:s.scrollBehavior,
     sh:e.scrollHeight,ch:e.clientHeight};};
 const hs=getComputedStyle(document.documentElement),bs=getComputedStyle(document.body);
 return {dialog:g(d),overlay:g(o),allow:g(a),
   html:{oy:hs.overflowY,osbY:hs.overscrollBehaviorY,ta:hs.touchAction,sb:hs.scrollBehavior,pos:hs.position},
   body:{oy:bs.overflowY,osbY:bs.overscrollBehaviorY,ta:bs.touchAction,sb:bs.scrollBehavior,pos:bs.position,
         h:bs.height,cls:document.body.className},
   dialogInOverlay:!!(d&&o&&o.contains(d)),
   dialogParent:d?(d.parentElement.tagName.toLowerCase()+"#"+(d.parentElement.id||"")+"."+String(d.parentElement.className||"").split(" ")[0]):null};})()`;
const TRACK=`(()=>{window.__w22=[];const rec=()=>{const a=[];
  for(const e of document.querySelectorAll("*")){if(e.scrollTop)a.push((e.tagName.toLowerCase())+"#"+(e.id||"")+"."+String(e.className||"").split(" ")[0]+"="+Math.round(e.scrollTop));}
  a.push("win="+Math.round(window.scrollY));
  a.push("vv="+Math.round(window.visualViewport?window.visualViewport.offsetTop:-1));
  window.__w22.push(a.join(","));};
  window.__w22rec=rec;
  document.addEventListener("scroll",rec,true);
  window.addEventListener("scroll",rec,true);
  return rec();})()`;
const R={probe:"wave22-why",base:BASE,rows:[]};
const browser=await launch();
const ctx=await newCtx(browser,"none");
const page=await ctx.newPage();
const cdp=await cdpOf(ctx,page);
async function wheelAt(x,y,dy){
  await page.evaluate(`window.scrollTo(0,0)`);
  await page.evaluate(TRACK);
  await page.waitForTimeout(200);
  const before=await page.evaluate(`window.scrollY`);
  await page.mouse.move(x,y);
  await page.mouse.wheel(0,dy);
  await page.waitForTimeout(900);
  return {pt:[x,y],before,after:await page.evaluate(`window.scrollY`),
          hit:await page.evaluate(`(()=>{const e=document.elementFromPoint(${x},${y});
            return e?e.tagName.toLowerCase()+"#"+(e.id||"")+"."+String(e.className||"").split(" ")[0]:"null";})()`),
          track:await page.evaluate(`window.__w22.slice(-4)`)};
}
async function touchAt(x,fromY,toY){
  await page.evaluate(`window.scrollTo(0,0)`);
  await page.evaluate(TRACK);
  await page.waitForTimeout(200);
  const before=await page.evaluate(`window.scrollY`);
  const send=(t,y)=>cdp.send("Input.dispatchTouchEvent",{type:t,
    touchPoints:t==="touchEnd"?[]:[{x,y,id:1}],modifiers:0});
  await send("touchStart",fromY);
  for(let i=1;i<=12;i++){await send("touchMove",Math.round(fromY+(toY-fromY)*i/12));await page.waitForTimeout(16);}
  await send("touchEnd",toY);
  await page.waitForTimeout(900);
  return {pt:[x,fromY,toY],before,after:await page.evaluate(`window.scrollY`),
          hit:await page.evaluate(`(()=>{const e=document.elementFromPoint(${x},${fromY});
            return e?e.tagName.toLowerCase()+"#"+(e.id||"")+"."+String(e.className||"").split(" ")[0]:"null";})()`),
          track:await page.evaluate(`window.__w22.slice(-4)`)};
}
for(const path of ["/","/gallery/","/meringue-roll/","/prigorody/","/certificates/","/otzyvy/"]){
  const row={path};
  try{
    await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
    for(let i=0;i<8;i++){await page.waitForTimeout(600);
      if(await page.evaluate(`document.body.classList.contains("mc-consent-open")`))break;}
    row.wall=await page.evaluate(`document.body.classList.contains("mc-consent-open")`);
    row.css=await page.evaluate(CSSOF);
    row.geo=await page.evaluate(`(()=>{const r=(e)=>{if(!e)return null;const b=e.getBoundingClientRect();
      return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)];};
      return {dialog:r(document.querySelector(".mc-consent-dialog")),
              overlay:r(document.querySelector(".mc-consent-overlay")),
              at:[[195,100],[195,300],[195,400],[195,700],[195,830]].map(([x,y])=>{
                const e=document.elementFromPoint(x,y);
                return y+":"+(e?e.tagName.toLowerCase()+"."+String(e.className||"").split(" ")[0]:"null");})};})()`);
    row.wheel400=await wheelAt(195,400,600);   /* over the dialog */
    row.wheel100=await wheelAt(195,100,600);   /* over the overlay above the dialog */
    row.wheel830=await wheelAt(195,830,600);   /* over the overlay below the dialog */
    row.touch700=await touchAt(195,700,200);   /* finger on the dialog */
    row.touch300=await touchAt(195,300,120);   /* finger above the dialog */
    /* the decisive test: hide the overlay and repeat */
    row.hiddenOverlay=await page.evaluate(`(()=>{const o=document.querySelector(".mc-consent-overlay");
      if(o)o.style.display="none";return !!o;})()`);
    row.wheel400_nov=await wheelAt(195,400,600);
    row.touch700_nov=await touchAt(195,700,200);
    /* and: remove the lock class only, overlay still visible */
    await page.evaluate(`(()=>{const o=document.querySelector(".mc-consent-overlay");
      if(o)o.style.display="";})()`);
    row.removeClass=await page.evaluate(`(()=>{document.body.classList.remove("mc-consent-open");
      return getComputedStyle(document.body).overflowY;})()`);
    row.wheel400_noclass=await wheelAt(195,400,600);
    row.touch700_noclass=await touchAt(195,700,200);
  }catch(e){row.error=String(e).slice(0,200);}
  R.rows.push(row);
  writeFileSync(OUT,JSON.stringify(R,null,1));
  const D=(o)=>o?String(o.after-o.before).padStart(4):"  ? ";
  console.log("== "+path+" wall="+row.wall+(row.error?" ERR "+row.error:""));
  console.log("   geo="+JSON.stringify(row.geo&&row.geo.at));
  console.log("   dlg="+JSON.stringify(row.css&&row.css.dialog));
  console.log("   ovl="+JSON.stringify(row.css&&row.css.overlay)+" inOvl="+(row.css&&row.css.dialogInOverlay));
  console.log("   html="+JSON.stringify(row.css&&row.css.html));
  console.log("   body oy="+(row.css&&row.css.body.oy)+" osb="+(row.css&&row.css.body.osbY)+" ta="+(row.css&&row.css.body.ta)+" sb="+(row.css&&row.css.body.sb));
  console.log("   WHEEL over-dialog="+D(row.wheel400)+" above="+D(row.wheel100)+" below="+D(row.wheel830));
  console.log("   TOUCH on-dialog="+D(row.touch700)+" above="+D(row.touch300));
  console.log("   overlay display:none -> wheel="+D(row.wheel400_nov)+" touch="+D(row.touch700_nov));
  console.log("   class removed (ovfY="+(row.removeClass||"?")+") -> wheel="+D(row.wheel400_noclass)+" touch="+D(row.touch700_noclass));
  console.log("   track(wheel400)="+JSON.stringify(row.wheel400&&row.wheel400.track));
}
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("OUT="+OUT);
await ctx.close();await browser.close();
