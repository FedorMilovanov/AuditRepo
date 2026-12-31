import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await ctx.addInitScript(()=>{try{localStorage.setItem("milovi_analytics_consent_v1","granted");localStorage.setItem("mc_theme","light");}catch(e){}});
const page=await ctx.newPage();
await page.goto("http://localhost:8080/",{waitUntil:"load",timeout:60000});
await page.waitForTimeout(2500);
const snap=()=>page.evaluate(()=>{
  const m=(s)=>{const e=document.querySelector(s);if(!e)return null;const c=getComputedStyle(e);const r=e.getBoundingClientRect();
    const cx=Math.round(r.x+r.width/2),cy=Math.round(r.y+r.height/2);
    const t=(r.width>0&&r.height>0&&cx>0&&cx<innerWidth&&cy>0&&cy<innerHeight)?document.elementFromPoint(cx,cy):null;
    return {pos:c.position,transform:c.transform==="none"?"-":c.transform.replace(/matrix\(1, 0, 0, 1, 0, /,"ty(").replace(/\)/,")"),
      pe:c.pointerEvents,vis:c.visibility,op:c.opacity,z:c.zIndex,
      rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
      inVp:Math.round(Math.max(0,Math.min(r.y+r.height,innerHeight)-Math.max(r.y,0))),
      centreTop:t?(t.id||t.tagName+"."+String(t.className||"").slice(0,16)):"offscreen",
      centreSelf:!!(t&&e.contains(t))};};
  return {scrollY:Math.round(window.scrollY),bodyClass:document.body.className,
    calcRightCol:m("#calcRightCol"),mcNav:m("#mcNav"),collapsedBar:m("#calcCollapsedBar"),
    addBtn:m(".calc-add-btn"),openCartBtn:m("#calcOpenCartBtn"),stepperPlus:m("#calcWeightPlus"),
    dockCart:m("#mcNav .mc-btn--order"),cartBtn:m("#cartBtn"),typeCard:m('#calcType .calc-opt[data-type="biscuit"]')};
});
const states={};
states.s0_initial=await snap();
await page.mouse.wheel(0,900); await page.waitForTimeout(1000);
states.s1_afterWheel900=await snap();
await page.mouse.wheel(0,-900); await page.waitForTimeout(1200);
states.s2_wheelBackToTop=await snap();
await page.mouse.wheel(0,2600); await page.waitForTimeout(1000);
states.s3_wheel2600=await snap();
fs.writeFileSync("/tmp/arena-browser/anvil-w20-state.json",JSON.stringify(states,null,1));
for(const k of Object.keys(states)){
  const s=states[k];
  console.log("--- "+k+"  scrollY="+s.scrollY+"  body="+s.bodyClass.slice(0,58));
  for(const el of ["calcRightCol","mcNav","collapsedBar","addBtn","openCartBtn","stepperPlus","dockCart"])
    if(s[el]) console.log("   "+el.padEnd(13)+" ty="+String(s[el].transform).padEnd(9)+" pe="+s[el].pe.padEnd(5)+" op="+s[el].op.padEnd(4)+" rect="+JSON.stringify(s[el].rect)+" inVp="+String(s[el].inVp).padEnd(4)+" centre="+s[el].centreTop+" self="+s[el].centreSelf);
}
await browser.close();
