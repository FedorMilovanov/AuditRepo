import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
export const VP={width:390,height:844};
export const BASE="http://localhost:8080";

export async function launch(){
  return chromium.launch({executablePath:await Chromium.executablePath(),headless:true,
    args:["--no-sandbox","--disable-dev-shm-usage"]});
}
/* consent is written by an init script, the only mechanism that survives a navigation */
export async function newCtx(browser,consent){
  const ctx=await browser.newContext({viewport:VP,isMobile:true,hasTouch:true});
  if(consent==="none"){
    /* leave the consent key unset so the wall opens by itself: the real first visit */
    await ctx.addInitScript(`(()=>{try{localStorage.removeItem("milovi_analytics_consent_v1");
      localStorage.setItem("mc_theme","light");}catch(e){}})()`);
    return ctx;
  }
  await ctx.addInitScript(`(()=>{try{
    localStorage.setItem("milovi_analytics_consent_v1",${JSON.stringify(consent||"granted")});
    localStorage.setItem("mc_theme","light");}catch(e){}})()`);
  return ctx;
}
/* what is actually under a point, and how big is the consent dialog */
export const PROBE=`(()=>{const at=(x,y)=>{const e=document.elementFromPoint(x,y);
  return e?{tag:e.tagName,id:e.id||"",cls:String(e.className||"").slice(0,40)}:null;};
  const d=document.querySelector(".mc-consent-dialog");
  const o=document.querySelector(".mc-consent-overlay");
  const r=(e)=>{if(!e)return null;const b=e.getBoundingClientRect();
    return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)};};
  return {at700:at(195,700),at400:at(195,400),at200:at(195,200),
    dialog:r(d),overlay:r(o),
    dialogScroll:d?{top:Math.round(d.scrollTop),h:d.scrollHeight,client:d.clientHeight}:null,
    dialogOverflow:d?getComputedStyle(d).overflowY:null,
    overlayPos:o?getComputedStyle(o).position:null,
    overlayZ:o?getComputedStyle(o).zIndex:null,
    allowBtn:(()=>{const b=document.querySelector(".mc-consent-button--allow");
      if(!b)return null;const q=b.getBoundingClientRect();
      return {x:Math.round(q.x+q.width/2),y:Math.round(q.y+q.height/2),w:Math.round(q.width),h:Math.round(q.height)};})(),
    denyBtn:(()=>{const b=document.querySelector(".mc-consent-button--deny");
      if(!b)return null;const q=b.getBoundingClientRect();
      return {x:Math.round(q.x+q.width/2),y:Math.round(q.y+q.height/2),w:Math.round(q.width),h:Math.round(q.height)};})()};})()`;
export async function cdpOf(ctx,page){ return ctx.newCDPSession(page); }

/* VALID finger scroll: a real touch drag through Input.dispatchTouchEvent.
   (Input.synthesizeScrollGesture with gestureSourceType:'touch' is a no-op in this
    headless build - it returns delta 0 on a control page with no site CSS at all,
    so it is not usable as an instrument. See wave22-instrument.mjs.) */
export async function touchDrag(cdp,page,opts){
  const o=Object.assign({x:195,fromY:700,toY:200,steps:12,pauseMs:16,settleMs:900},opts||{});
  const before=await page.evaluate(`window.scrollY`);
  const send=(type,y)=>cdp.send("Input.dispatchTouchEvent",
    {type,touchPoints:type==="touchEnd"?[]:[{x:o.x,y,id:1}],modifiers:0});
  await send("touchStart",o.fromY);
  for(let i=1;i<=o.steps;i++){
    await send("touchMove",Math.round(o.fromY+(o.toY-o.fromY)*i/o.steps));
    await page.waitForTimeout(o.pauseMs);
  }
  await send("touchEnd",o.toY);
  await page.waitForTimeout(o.settleMs);
  return {before,after:await page.evaluate(`window.scrollY`),
          fingerPx:Math.abs(o.toY-o.fromY),steps:o.steps};
}
export async function wheelDelta(page,dy){
  const before=await page.evaluate(`window.scrollY`);
  await page.mouse.move(195,400);
  await page.mouse.wheel(0,dy);
  await page.waitForTimeout(900);
  return {before,after:await page.evaluate(`window.scrollY`)};
}
export const STATE=`(()=>{const cs=getComputedStyle(document.body);
  const hs=getComputedStyle(document.documentElement);
  const sheets=[...document.styleSheets].map(s=>{try{return String(s.href||"inline").split("/").slice(-1)[0].split("?")[0];}catch(e){return "err";}});
  return {scrollY:window.scrollY,docH:document.documentElement.scrollHeight,
    innerH:window.innerHeight,
    bodyOverscrollY:cs.overscrollBehaviorY,htmlOverscrollY:hs.overscrollBehaviorY,
    bodyOverflowY:cs.overflowY,htmlOverflowY:hs.overflowY,
    bodyTouchAction:cs.touchAction,htmlTouchAction:hs.touchAction,
    consentOpen:document.body.classList.contains("mc-consent-open"),
    dockIdle:document.body.classList.contains("mc-dock-idle"),
    bodyClasses:document.body.className.slice(0,120),
    hasNav:!!document.querySelector("#mcNav"),
    sheetsCount:sheets.length,hasMc2026:sheets.includes("mc-2026.css"),
    hasMainJs:[...document.scripts].some(s=>String(s.src||"").indexOf("js/main.js")>=0),
    navJsLoaded:typeof window.MiloviNav!=="undefined"};})()`;
export const delta=(r)=>r.after-r.before;
