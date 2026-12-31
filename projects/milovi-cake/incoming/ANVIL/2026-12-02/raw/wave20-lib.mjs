import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
export const VP={width:390,height:844};
export const INIT=`(()=>{
  try{localStorage.setItem("milovi_analytics_consent_v1",window.__CONSENT||"granted");
      localStorage.setItem("mc_theme","light");}catch(e){}
  window.__OPEN=[];window.__OPEN_MODE="success";window.__LEADS=[];window.__TOASTS=[];window.__CLICKS=[];
  window.open=function(u){const s=String(u);let dec="";
    try{dec=decodeURIComponent(s.indexOf("?text=")>0?s.split("?text=")[1]:"");}catch(e){}
    window.__OPEN.push({url:s,len:s.length,host:s.split("?")[0],mode:window.__OPEN_MODE,
      textLen:dec.length,textHead:dec.slice(0,90),text:dec});
    return window.__OPEN_MODE==="blocked"?null:{closed:false,focus(){},close(){},opener:null,location:{}};};
  document.addEventListener("click",function(e){const t=e.target;
    window.__CLICKS.push({tag:t.tagName,id:t.id||"",cls:String(t.className||"").slice(0,26),
      trusted:e.isTrusted,detail:e.detail});},true);
})()`;
export const HOOKS=`(()=>{
  if(window.MiloviConsent&&typeof window.MiloviConsent.leadHandoff==="function"&&!window.MiloviConsent.__hooked){
    const o=window.MiloviConsent.leadHandoff.bind(window.MiloviConsent);
    window.MiloviConsent.leadHandoff=function(c,s){window.__LEADS.push({channel:c,source:s,
      consent:(localStorage.getItem("milovi_analytics_consent_v1")||"").trim(),
      dataLayer:Array.isArray(window.dataLayer)?window.dataLayer.length:null});return o(c,s);};
    window.MiloviConsent.__hooked=true;}
  const t=document.getElementById("toast");
  if(t&&!t.__obs){t.__obs=1;new MutationObserver(()=>{if(t.classList.contains("show"))window.__TOASTS.push(t.textContent);})
    .observe(t,{attributes:true,attributeFilter:["class"]});}})()`;

export async function newPage(consent){
  const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,
    args:["--no-sandbox","--disable-dev-shm-usage"]});
  const ctx=await browser.newContext({viewport:VP,isMobile:true,hasTouch:true,
    permissions:["clipboard-write","clipboard-read"]});
  await ctx.addInitScript(`window.__CONSENT=${JSON.stringify(consent||"granted")};`+INIT);
  const page=await ctx.newPage();
  await page.goto("http://localhost:8080/",{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(2600);
  await page.evaluate(HOOKS);
  return {browser,ctx,page};
}
export const mk=(page)=>{
const geoOf=(sel)=>page.evaluate((s)=>{const el=document.querySelector(s);if(!el)return{found:false};
  const r=el.getBoundingClientRect();const pts=[];
  for(let i=1;i<=5;i++)for(let j=1;j<=5;j++){const x=r.x+r.width*i/6,y=r.y+r.height*j/6;
    if(x<1||y<1||x>=389||y>=843)continue;const t=document.elementFromPoint(x,y);
    pts.push({x:Math.round(x),y:Math.round(y),self:!!(t&&(el.contains(t)||t===el)),
      top:t?(t.id||t.tagName+"."+String(t.className||"").slice(0,18)):"none"});}
  const ok=pts.find(q=>q.self);
  return{found:true,rect:[Math.round(r.x),Math.round(r.y),+r.width.toFixed(1),+r.height.toFixed(1)],
    scanned:pts.length,hittable:pts.filter(q=>q.self).length,point:ok||null,
    blockers:[...new Set(pts.filter(q=>!q.self).map(q=>q.top))].slice(0,4)};},sel);
// Positioning: a real wheel first, verified; if the wheel is swallowed (the opened estimate panel is
// its own scroller with overscroll-behavior:contain) fall back to window.scrollBy and RECORD that.
async function aim(sel,aimY){
  const need=await page.evaluate((s)=>{const el=document.querySelector(s);if(!el)return null;
    const r=el.getBoundingClientRect();let n=el.parentElement,sc=null,fixed=false;
    while(n&&n!==document.documentElement){const c=getComputedStyle(n);if(c.position==="fixed")fixed=true;
      if(!sc&&/(auto|scroll|overlay)/.test(c.overflowY)&&n.scrollHeight>n.clientHeight+1)sc=n;n=n.parentElement;}
    return{y:r.y,h:r.height,fixed,hasScroller:!!sc,sy:Math.round(window.scrollY),
      delta:r.y-(sc?sc.getBoundingClientRect().y+sc.clientHeight/2:0)};},sel);
  if(!need)return{how:"missing"};
  if(need.y>4&&need.y+need.h<680)return{how:"in-view"};
  if(need.hasScroller){
    await page.evaluate(([s,d])=>{const el=document.querySelector(s);let n=el.parentElement;
      while(n&&n!==document.documentElement){const c=getComputedStyle(n);
        if(/(auto|scroll|overlay)/.test(c.overflowY)&&n.scrollHeight>n.clientHeight+1){n.scrollTop+=d;break;}n=n.parentElement;}},
      [sel,need.delta]);
    await page.waitForTimeout(320);return{how:"scroller"};}
  if(need.fixed)return{how:"skipped-fixed"};
  const dy=need.y+need.h/2-(aimY||200);
  await page.mouse.move(60,300);
  await page.mouse.wheel(0,dy);
  await page.waitForTimeout(420);
  const moved=await page.evaluate((v)=>Math.abs(window.scrollY-v)>4,need.sy);
  if(moved)return{how:"real-wheel"};
  await page.evaluate((d)=>window.scrollBy(0,d),dy);   // recorded fallback, never a synthetic click
  await page.waitForTimeout(420);
  return{how:"programmatic-scroll"};
}
const drain=()=>page.evaluate(()=>{const c=window.__CLICKS.slice();window.__CLICKS.length=0;return c;});
async function realClick(sel,note,aimY){
  const a=await aim(sel,aimY);const g=await geoOf(sel);
  if(!g.found)return{sel,note,found:false,clicked:false,how:a.how};
  if(!g.point)return{sel,note,...g,clicked:false,how:a.how};
  await drain();
  await page.mouse.click(g.point.x,g.point.y);await page.waitForTimeout(360);
  const ev=await drain();
  return{sel,note,...g,clicked:true,how:a.how,clicks:ev.length,
    trusted:ev.length>0&&ev.every(x=>x.trusted),targets:ev.map(x=>x.id||x.tag+"."+x.cls)};
}
// repeated presses: re-aim + re-scan every press, because updateCalc()/renderCart() replace nodes
async function pressLoop(sel,n,sample,label,aimY){
  const rows=[];let fail=null;
  for(let i=0;i<n;i++){
    const a=await aim(sel,aimY);const g=await geoOf(sel);
    if(!g.found||!g.point){fail={press:i+1,found:!!g.found,how:a.how,hittable:g.hittable,scanned:g.scanned,rect:g.rect,blockers:g.blockers};break;}
    await drain();
    await page.mouse.click(g.point.x,g.point.y);await page.waitForTimeout(210);
    const v=await page.evaluate(sample);const ev=await drain();
    rows.push({press:i+1,how:a.how,rect:g.rect,hittable:g.hittable+"/"+g.scanned,clicks:ev.length,
      trusted:ev.length>0&&ev.every(x=>x.trusted),target:ev[0]?(ev[0].id||ev[0].tag+"."+ev[0].cls):null,...v});
    if(i>=2&&rows[i].value===rows[i-1].value&&rows[i-1].value===rows[i-2].value)break;
  }
  return{sel,label,presses:rows.length,requested:n,rows,first:rows[0]||null,last:rows[rows.length-1]||null,stoppedAt:fail};
}
async function wheelToSelector(sel,maxSteps){
  for(let i=0;i<(maxSteps||18);i++){
    if(await page.evaluate((s)=>{const e=document.querySelector(s);if(!e)return false;
      const r=e.getBoundingClientRect();return r.y>70&&r.y<560&&r.height>0;},sel))return{steps:i,ok:true};
    await page.mouse.move(60,300);await page.mouse.wheel(0,320);await page.waitForTimeout(250);}
  return{steps:maxSteps||18,ok:false};
}
return {geoOf,aim,realClick,pressLoop,wheelToSelector,drain};
};
export const DOCKSTATE=`(()=>{
  const m=(s)=>{const e=document.querySelector(s);if(!e)return null;const c=getComputedStyle(e);const r=e.getBoundingClientRect();
    const cx=Math.round(r.x+r.width/2),cy=Math.round(r.y+r.height/2);
    const t=(r.width>0&&r.height>0&&cx>0&&cx<390&&cy>0&&cy<844)?document.elementFromPoint(cx,cy):null;
    return{pe:c.pointerEvents,vis:c.visibility,op:c.opacity,
      ty:c.transform==="none"?"-":(c.transform.split(",").pop()||"").trim(),
      rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
      inVp:Math.round(Math.max(0,Math.min(r.y+r.height,844)-Math.max(r.y,0))),
      centreSelf:!!(t&&e.contains(t)),centreTop:t?(t.id||t.tagName+"."+String(t.className||"").slice(0,16)):"offscreen"};};
  const pl=document.getElementById("calcWeightPlus");
  const lim=[...document.querySelectorAll(".cart-qty-limit")].map(e=>({text:(e.textContent||"").trim(),
    role:e.getAttribute("role")||"",vis:e.getBoundingClientRect().height>0}));
  return{scrollY:Math.round(window.scrollY),
    dockIdle:document.body.classList.contains("mc-dock-idle"),dockOut:document.body.classList.contains("mc-dock-out"),
    dockShown:document.body.classList.contains("mc-dock-shown"),panelOpen:document.body.classList.contains("calc-panel-open"),
    navVeiled:document.body.classList.contains("mc-nav-veiled"),
    calcRightCol:m("#calcRightCol"),collapsedBar:m("#calcCollapsedBar"),addBtn:m(".calc-add-btn"),
    openCartBtn:m("#calcOpenCartBtn"),mcNav:m("#mcNav"),dockCart:m("#mcNav .mc-btn--order"),
    ariaExpanded:document.getElementById("calcCollapsedBar").getAttribute("aria-expanded"),
    badge:(document.getElementById("cartCountBadge")||{}).textContent,
    weight:(document.getElementById("calcWeightVal")||{}).textContent,
    calcResult:(document.getElementById("calcResult")||{}).textContent,
    calcCollapsed:(document.getElementById("calcResultCollapsed")||{}).textContent,
    guests:(document.getElementById("guestsPopup")||{}).textContent,
    plusDisabled:pl?pl.disabled:null,plusTitle:pl?(pl.getAttribute("title")||""):"",
    cartQty:(document.querySelector("#cartBody .qty-val")||{}).textContent,
    cartTotal:(document.getElementById("cartTotal")||{}).textContent,
    cartLine:(document.querySelector("#cartBody .cart-line-total")||{}).textContent,
    cartPlusAria:(document.querySelector("#cartBody .cart-item .qty-btn:nth-of-type(2)")||{}).getAttribute?
      document.querySelector("#cartBody .cart-item .qty-btn:nth-of-type(2)").getAttribute("aria-disabled"):null,
    cartPlusTitle:(document.querySelector("#cartBody .cart-item .qty-btn:nth-of-type(2)")||{}).getAttribute?
      document.querySelector("#cartBody .cart-item .qty-btn:nth-of-type(2)").getAttribute("title"):null,
    cartLimitNodes:lim};})()`;
export const SNAPH=`(()=>{const p=document.getElementById("cartHandoffRecovery");
  const a=document.getElementById("cartHandoffText");const st=p?p.querySelector("p.note[role=status]"):null;
  const lk=p?p.querySelector("a.btn-tg"):null;const d=document.getElementById("cartDrawer");
  const dr=d.getBoundingClientRect();const pr=p?p.getBoundingClientRect():null;
  return{opened:window.__OPEN.map(o=>({len:o.len,mode:o.mode,host:o.host,textLen:o.textLen,
    textHead:o.textHead,trimmed:/и ещё \\d+ поз/.test(o.text)})),
    leads:window.__LEADS.slice(),toasts:window.__TOASTS.slice(),
    dataLayer:Array.isArray(window.dataLayer)?window.dataLayer.length:null,
    steps:[1,2,3].map(n=>(document.getElementById("step"+n)||{}).className),
    drawerOpen:!d.hasAttribute("inert"),
    panel:!!p,panelText:st?st.textContent:null,
    panelInView:!!(pr&&pr.y>=dr.y&&pr.y<dr.y+dr.height),
    recoveryLen:a?a.value.length:null,recoveryHead:a?a.value.slice(0,70):null,
    bareLink:lk?lk.href:null,bareLinkHasQuery:lk?lk.href.indexOf("?")>=0:null,
    toastNow:(document.getElementById("toast")||{}).textContent,
    consent:(localStorage.getItem("milovi_analytics_consent_v1")||"").trim(),
    cartQty:(document.querySelector("#cartBody .qty-val")||{}).textContent};})()`;
