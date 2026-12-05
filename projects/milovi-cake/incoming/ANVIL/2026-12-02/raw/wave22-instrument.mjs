import { launch, newCtx, cdpOf, BASE, touchDrag, wheelDelta, delta, STATE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-instrument.json";
/* WHY THIS FILE EXISTS.
   The first touch measurement of this wave reported "a finger cannot scroll the Cake home
   page". That result was false, and it was produced by the instrument, not by the site:
   CDP Input.synthesizeScrollGesture with gestureSourceType:'touch' is a no-op in this
   headless Chromium build - it returns delta 0 on a control page that has no site CSS at
   all. Every scroll instrument used in this wave is therefore validated here, against a
   CSS-free control page, BEFORE any site number is reported. Rule: a "blocked" result is
   only admissible if the same instrument produces a non-zero delta on the control page. */
const CONTROL="<!doctype html><html><head><meta name='viewport' content='width=device-width,initial-scale=1'>"+
  "<title>control</title></head><body style='margin:0'><div id='tall' style='height:6000px;background:#eee'>"+
  "control page: no stylesheet, no script, no site CSS</div></body></html>";
const R={probe:"wave22-instrument",base:BASE,vp:"390x844",started:new Date().toISOString(),
  control:{},site:{},chain:[]};
const browser=await launch();
/* ---------- A. control page ---------- */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage();
  const cdp=await cdpOf(ctx,page);
  await page.setContent(CONTROL);
  await page.waitForTimeout(600);
  const C=R.control;
  C.docH=await page.evaluate(`document.documentElement.scrollHeight`);
  C.styleSheets=await page.evaluate(`document.styleSheets.length`);
  C.scripts=await page.evaluate(`document.scripts.length`);
  const y=()=>page.evaluate(`Math.round(window.scrollY)`);
  const reset=async()=>{await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(350);};
  /* A1 wheel */
  await reset();C.wheel=await wheelDelta(page,600);
  /* A2 synthesizeScrollGesture, gestureSourceType 'touch' */
  for(const gst of ["touch","default","mouse"]){
    await reset();const b=await y();
    let err=null;
    try{await cdp.send("Input.synthesizeScrollGesture",
      {x:195,y:700,xDistance:0,yDistance:-500,gestureSourceType:gst,steps:12,
       preventFling:false,speed:800});}catch(e){err=String(e).slice(0,120);}
    await page.waitForTimeout(1000);
    C["synth_"+gst]={before:b,after:await y(),error:err};
  }
  /* A3 real finger drag, twice */
  await reset();C.touchDrag1=await touchDrag(cdp,page,{fromY:700,toY:200,steps:12});
  await reset();C.touchDrag2=await touchDrag(cdp,page,{fromY:750,toY:100,steps:30});
  /* A4 keyboard */
  await reset();const kb=await y();await page.keyboard.press("PageDown");await page.waitForTimeout(800);
  C.pageDown={before:kb,after:await y()};
  /* A5 the trusted event chain a touchscreen.tap produces */
  await page.evaluate(`(()=>{window.__chain=[];
    for(const t of ["pointerdown","touchstart","pointerup","touchend","mousedown","mouseup","click"]){
      document.addEventListener(t,(e)=>{window.__chain.push({type:t,isTrusted:e.isTrusted,
        pointerType:e.pointerType!==undefined?e.pointerType:null,
        button:e.button!==undefined?e.button:null,detail:e.detail!==undefined?e.detail:null});},true);}
    })()`);
  await page.touchscreen.tap(195,400);
  await page.waitForTimeout(700);
  C.tapChain=await page.evaluate(`window.__chain`);
  R.chain=C.tapChain;
  await ctx.close();
}
/* ---------- B. the site, with the wall open, closed by a real finger tap ---------- */
{
  const ctx=await newCtx(browser,"none");
  const page=await ctx.newPage();
  const cdp=await cdpOf(ctx,page);
  await page.goto(BASE+"/",{waitUntil:"load",timeout:45000});
  for(let i=0;i<10;i++){await page.waitForTimeout(600);
    if(await page.evaluate(`document.body.classList.contains("mc-consent-open")`))break;}
  const S=R.site;
  S.beforeTap=await page.evaluate(STATE);
  S.allowBtn=await page.evaluate(`(()=>{const b=document.querySelector(".mc-consent-button--allow");
    if(!b)return null;const r=b.getBoundingClientRect();
    return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:Math.round(r.width),h:Math.round(r.height),
      text:(b.textContent||"").trim()};})()`);
  /* what does the tap actually hit? */
  S.elementAtAllowCentre=await page.evaluate(`(()=>{const b=document.querySelector(".mc-consent-button--allow");
    const r=b.getBoundingClientRect();const e=document.elementFromPoint(Math.round(r.x+r.width/2),Math.round(r.y+r.height/2));
    return e?e.tagName.toLowerCase()+"."+String(e.className||"").split(" ").join("."):"null";})()`);
  await page.touchscreen.tap(S.allowBtn.x,S.allowBtn.y);
  await page.waitForTimeout(1600);
  S.afterTap=await page.evaluate(STATE);
  S.y=()=>0;delete S.y;
  S.wheelAfter=await wheelDelta(page,600);
  await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(350);
  S.touchAfter1=await touchDrag(cdp,page,{fromY:700,toY:200,steps:12});
  await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(350);
  S.touchAfter2=await touchDrag(cdp,page,{fromY:750,toY:100,steps:30});
  await ctx.close();
}
R.summary={
  controlWheel:delta(R.control.wheel),
  controlSynthTouch:delta(R.control.synth_touch),
  controlSynthDefault:delta(R.control.synth_default),
  controlSynthMouse:delta(R.control.synth_mouse),
  controlTouchDrag1:delta(R.control.touchDrag1),
  controlTouchDrag2:delta(R.control.touchDrag2),
  controlPageDown:delta(R.control.pageDown),
  tapChainTrusted:R.chain.every(e=>e.isTrusted),
  tapChainTypes:R.chain.map(e=>e.type).join(","),
  tapChainPointerType:[...new Set(R.chain.filter(e=>e.pointerType).map(e=>e.pointerType))].join(","),
  siteWallClosedByFinger:R.site.beforeTap.consentOpen===true&&R.site.afterTap.consentOpen===false,
  siteBodyOverflowBefore:R.site.beforeTap.bodyOverflowY,
  siteBodyOverflowAfter:R.site.afterTap.bodyOverflowY,
  siteDocHBefore:R.site.beforeTap.docH,siteDocHAfter:R.site.afterTap.docH,
  siteWheelAfterTap:delta(R.site.wheelAfter),
  siteTouchAfterTap1:delta(R.site.touchAfter1),siteTouchAfterTap2:delta(R.site.touchAfter2)};
R.finished=new Date().toISOString();
writeFileSync(OUT,JSON.stringify(R,null,1));
const s=R.summary;
console.log("CONTROL PAGE (no stylesheet, no script): docH="+R.control.docH+" sheets="+R.control.styleSheets+" scripts="+R.control.scripts);
console.log("  mouse wheel 600                     -> "+s.controlWheel);
console.log("  synthesizeScrollGesture 'touch'     -> "+s.controlSynthTouch+"   <-- DEAD INSTRUMENT");
console.log("  synthesizeScrollGesture 'default'   -> "+s.controlSynthDefault);
console.log("  synthesizeScrollGesture 'mouse'     -> "+s.controlSynthMouse);
console.log("  real finger drag (12 steps, 500px)  -> "+s.controlTouchDrag1);
console.log("  real finger drag (30 steps, 650px)  -> "+s.controlTouchDrag2);
console.log("  PageDown                            -> "+s.controlPageDown);
console.log("  touchscreen.tap chain               -> "+s.tapChainTypes);
console.log("     all isTrusted="+s.tapChainTrusted+"  pointerType="+s.tapChainPointerType);
console.log("SITE / (wall open, closed by one finger tap on --allow):");
console.log("  allow button                        -> "+JSON.stringify(R.site.allowBtn)+" hit="+R.site.elementAtAllowCentre);
console.log("  wall closed by finger               -> "+s.siteWallClosedByFinger);
console.log("  body overflow-y  "+s.siteBodyOverflowBefore+" -> "+s.siteBodyOverflowAfter+
            "   docH "+s.siteDocHBefore+" -> "+s.siteDocHAfter);
console.log("  wheel after tap="+s.siteWheelAfterTap+"  finger 500px="+s.siteTouchAfterTap1+"  finger 650px="+s.siteTouchAfterTap2);
console.log("OUT="+OUT);
await browser.close();
