import { launch, newCtx, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-focus.json";
const R={probe:"wave22-focus",base:BASE,vp:"390x844",page:"/",rows:[]};
const browser=await launch();
const ctx=await newCtx(browser,"granted");
const page=await ctx.newPage();
await page.goto(BASE+"/",{waitUntil:"load",timeout:45000});
await page.waitForTimeout(2500);
/* (a) is anything inside #calcRightCol focusable while the dock is veiled? */
R.focusables=await page.evaluate(`(()=>{const c=document.querySelector("#calcRightCol");
 if(!c)return "no #calcRightCol";
 const sel="a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]";
 const out=[];
 for(const e of c.querySelectorAll(sel)){const s=getComputedStyle(e);
   const r=e.getBoundingClientRect();
   out.push({tag:e.tagName.toLowerCase(),cls:String(e.className||"").split(" ").slice(0,2).join("."),
     id:e.id||"",tabindex:e.getAttribute("tabindex"),
     display:s.display,visibility:s.visibility,opacity:s.opacity,pe:s.pointerEvents,
     inert:e.inert===true,rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
     checkVisibility:e.checkVisibility?e.checkVisibility({contentVisibilityAuto:true,visibilityProperty:true}):null,
     inViewport:(r.top<844&&r.bottom>0)});}
 return {count:out.length,items:out.slice(0,14),
   colInert:c.inert===true,colAriaHidden:c.getAttribute("aria-hidden"),
   colPE:getComputedStyle(c).pointerEvents,colVis:getComputedStyle(c).visibility,
   colDisplay:getComputedStyle(c).display};})()`);
console.log("focusable inside #calcRightCol while veiled:");
console.log(JSON.stringify(R.focusables,null,1).slice(0,2200));
/* (b) does focusing one fire reveal()? (doc 22 §14 cites main.js:3483 focusin) */
R.focusTest=await page.evaluate(`(()=>{const c=document.querySelector("#calcRightCol");
 const sel="a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]";
 const e=c.querySelector(sel);
 const before=document.body.className;
 if(!e)return {skipped:"no focusable"};
 e.focus();
 return {focusedOn:e.tagName.toLowerCase()+"."+String(e.className||"").split(" ")[0],
   activeIsIt:document.activeElement===e,
   beforeShown:before.indexOf("mc-dock-shown")>=0,
   afterShown:document.body.classList.contains("mc-dock-shown"),
   afterIdle:document.body.classList.contains("mc-dock-idle"),
   afterPE:getComputedStyle(c).pointerEvents};})()`);
await page.waitForTimeout(900);
R.focusTestSettled=await page.evaluate(`(()=>{const c=document.querySelector("#calcRightCol");
 return {shown:document.body.classList.contains("mc-dock-shown"),
   idle:document.body.classList.contains("mc-dock-idle"),
   out:document.body.classList.contains("mc-dock-out"),
   pe:getComputedStyle(c).pointerEvents,
   active:document.activeElement?document.activeElement.tagName.toLowerCase()+"."+String(document.activeElement.className||"").split(" ")[0]:"none"};})()`);
console.log("\nprogrammatic .focus() on the first control inside #calcRightCol:");
console.log(JSON.stringify(R.focusTest)+"\nsettled: "+JSON.stringify(R.focusTestSettled));
/* (c) how many Tab presses before focus lands inside? cap 400 */
const ctx2=await newCtx(browser,"granted");
const p2=await ctx2.newPage();
await p2.goto(BASE+"/",{waitUntil:"load",timeout:45000});
await p2.waitForTimeout(2500);
let n=0,inside=false,seen=[];
while(n<400){await p2.keyboard.press("Tab");n++;
  if(n%25===0){const a=await p2.evaluate(`document.activeElement?document.activeElement.tagName.toLowerCase()+"."+String(document.activeElement.className||"").split(" ")[0]:"none"`);
    seen.push(n+":"+a);}
  inside=await p2.evaluate(`(()=>{const c=document.querySelector("#calcRightCol");
    return !!(c&&document.activeElement&&c.contains(document.activeElement));})()`);
  if(inside)break;}
R.tab={presses:n,inside,sample:seen,
  finalActive:await p2.evaluate(`document.activeElement?document.activeElement.tagName.toLowerCase()+"."+String(document.activeElement.className||"").split(" ")[0]+"#"+(document.activeElement.id||""):"none"`),
  dockShown:await p2.evaluate(`document.body.classList.contains("mc-dock-shown")`),
  scrollY:await p2.evaluate(`Math.round(window.scrollY)`)};
console.log("\nTab walk (cap 400): "+JSON.stringify(R.tab));
R.totalFocusables=await p2.evaluate(`document.querySelectorAll("a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]").length`);
console.log("focusable elements in the whole page: "+R.totalFocusables);
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("OUT="+OUT);
await ctx.close();await ctx2.close();await browser.close();
