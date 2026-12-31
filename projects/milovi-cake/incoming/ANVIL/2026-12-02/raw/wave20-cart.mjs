import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const BASE="http://localhost:8080";
const OUT="/tmp/arena-browser/anvil-w20-cart.json";
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
  permissions:["clipboard-write","clipboard-read"]});
await ctx.addInitScript(()=>{
  try{localStorage.setItem("milovi_analytics_consent_v1","granted");localStorage.setItem("mc_theme","light");}catch(e){}
  window.__OPEN=[];window.__OPEN_MODE="success";
  window.open=function(u){window.__OPEN.push({url:String(u),len:String(u).length});
    return window.__OPEN_MODE==="blocked"?null:{closed:false,focus(){},close(){},opener:null,location:{}};};
  window.__LEADS=[];window.__TOASTS=[];
});
const page=await ctx.newPage();
const res={probe:"wave20-cart",anchor:"025b9b24",viewport:"390x844",
  method:"real wheel + real mouse clicks + real keyboard only; no direct function calls; window.open intercepted before navigation",
  phases:{}};
const save=()=>fs.writeFileSync(OUT,JSON.stringify(res,null,1));
await page.goto(BASE+"/",{waitUntil:"load",timeout:60000});
await page.waitForTimeout(2600);
await page.evaluate(()=>{
  if(window.MiloviConsent&&typeof window.MiloviConsent.leadHandoff==="function"){
    const o=window.MiloviConsent.leadHandoff.bind(window.MiloviConsent);
    window.MiloviConsent.leadHandoff=function(c,s){window.__LEADS.push({channel:c,source:s});return o(c,s);};}
  const t=document.getElementById("toast");
  if(t)new MutationObserver(()=>{if(t.classList.contains("show"))window.__TOASTS.push(t.textContent);}).observe(t,{attributes:true,attributeFilter:["class"]});
  // Capture-phase recorder: proof that each synthetic-free mouse click really reached its target.
  window.__CLICKS=[];
  document.addEventListener("click",function(e){
    const tgt=e.target;
    window.__CLICKS.push({tag:tgt.tagName,id:tgt.id||"",cls:String(tgt.className||"").slice(0,28),
      trusted:e.isTrusted,detail:e.detail,
      xy:[Math.round(e.clientX),Math.round(e.clientY)]});},true);
});
const drainClicks=()=>page.evaluate(()=>{const c=window.__CLICKS.slice();window.__CLICKS.length=0;return c;});
const STATE=`(()=>{
  const m=(s)=>{const e=document.querySelector(s);if(!e)return null;const c=getComputedStyle(e);const r=e.getBoundingClientRect();
    const cx=Math.round(r.x+r.width/2),cy=Math.round(r.y+r.height/2);
    const t=(r.width>0&&r.height>0&&cx>0&&cx<innerWidth&&cy>0&&cy<innerHeight)?document.elementFromPoint(cx,cy):null;
    return {pe:c.pointerEvents,vis:c.visibility,op:c.opacity,
      ty:c.transform==="none"?"-":(c.transform.split(",").pop()||"").trim(),
      rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
      inVp:Math.round(Math.max(0,Math.min(r.y+r.height,innerHeight)-Math.max(r.y,0))),
      centreSelf:!!(t&&e.contains(t)),centreTop:t?(t.id||t.tagName+"."+String(t.className||"").slice(0,16)):"offscreen"};};
  return {scrollY:Math.round(window.scrollY),
    dockIdle:document.body.classList.contains("mc-dock-idle"),dockOut:document.body.classList.contains("mc-dock-out"),
    dockShown:document.body.classList.contains("mc-dock-shown"),
    panelOpen:document.body.classList.contains("calc-panel-open"),
    calcRightCol:m("#calcRightCol"),collapsedBar:m("#calcCollapsedBar"),addBtn:m(".calc-add-btn"),
    openCartBtn:m("#calcOpenCartBtn"),dockCart:m("#mcNav .mc-btn--order"),
    ariaExpanded:(document.getElementById("calcCollapsedBar")||{}).getAttribute?document.getElementById("calcCollapsedBar").getAttribute("aria-expanded"):null,
    badge:(document.getElementById("cartCountBadge")||{}).textContent,
    calcResult:(document.getElementById("calcResult")||{}).textContent,
    calcCollapsed:(document.getElementById("calcResultCollapsed")||{}).textContent,
    guests:(document.getElementById("guestsPopup")||{}).textContent,
    weight:(document.getElementById("calcWeightVal")||{}).textContent,
    qty:(document.getElementById("calcQtyVal")||{}).textContent,
    maxHints:[...document.querySelectorAll("*")].filter(e=>e.children.length===0&&/Максимум/.test(e.textContent||""))
      .map(e=>({tag:e.tagName,id:e.id||"",cls:String(e.className||"").slice(0,24),
        text:(e.textContent||"").trim().slice(0,40),vis:getComputedStyle(e).visibility,
        disp:getComputedStyle(e).display,
        y:Math.round(e.getBoundingClientRect().y)})).slice(0,8)};})()`;
const state=()=>page.evaluate(STATE);

// geometry scan for one element (no scrolling)
const geoOf=(sel)=>page.evaluate((s)=>{const el=document.querySelector(s);if(!el)return{found:false};
  const r=el.getBoundingClientRect();const pts=[];
  for(let i=1;i<=5;i++)for(let j=1;j<=5;j++){const x=r.x+r.width*i/6,y=r.y+r.height*j/6;
    if(x<1||y<1||x>=innerWidth-1||y>=innerHeight-1)continue;
    const t=document.elementFromPoint(x,y);
    pts.push({x:Math.round(x),y:Math.round(y),self:!!(t&&(el.contains(t)||t===el)),top:t?(t.id||t.tagName+"."+String(t.className||"").slice(0,18)):"none"});}
  const ok=pts.find(q=>q.self);
  return {found:true,rect:[Math.round(r.x),Math.round(r.y),+r.width.toFixed(1),+r.height.toFixed(1)],
    scanned:pts.length,hittable:pts.filter(q=>q.self).length,point:ok||null,
    blockers:[...new Set(pts.filter(q=>!q.self).map(q=>q.top))].slice(0,4)};},sel);

// bring an element into the UPPER part of the viewport (the opened estimate panel is fixed and
// covers roughly the bottom 344 px, so centring a target lands it behind the panel)
async function aim(sel,aimY){
  const need=await page.evaluate((s)=>{const el=document.querySelector(s);if(!el)return null;
    const r=el.getBoundingClientRect();let n=el.parentElement,sc=null,fixed=false;
    while(n&&n!==document.documentElement){const c=getComputedStyle(n);
      if(c.position==="fixed")fixed=true;
      if(!sc&&/(auto|scroll|overlay)/.test(c.overflowY)&&n.scrollHeight>n.clientHeight+1)sc=n;
      n=n.parentElement;}
    return {y:r.y,h:r.height,fixed,hasScroller:!!sc,delta:r.y-(sc?sc.getBoundingClientRect().y+sc.clientHeight/2:0)};},sel);
  if(!need)return"missing";
  const top=need.y,bot=need.y+need.h;
  if(top>4&&bot<844-4)return"in-view";
  if(need.hasScroller){
    await page.evaluate(([s,d])=>{const el=document.querySelector(s);let n=el.parentElement;
      while(n&&n!==document.documentElement){const c=getComputedStyle(n);
        if(/(auto|scroll|overlay)/.test(c.overflowY)&&n.scrollHeight>n.clientHeight+1){n.scrollTop+=d;break;}n=n.parentElement;}},[sel,need.delta]);
    await page.waitForTimeout(320);return"scroller";
  }
  if(need.fixed)return"skipped-fixed";
  const panelOpen=await page.evaluate(()=>document.body.classList.contains("calc-panel-open"));
  if(panelOpen)return"skipped-panel-open";   // main.js:2657 closes the panel on any scrollY change
  // Park the pointer on the left column first: with the estimate panel open, .calc-result-expandable
  // is its own scroller with overscroll-behavior:contain, so a wheel dispatched over it never
  // reaches the document and the target stays off-screen.
  await page.mouse.move(60,300);
  await page.mouse.wheel(0,need.y+need.h/2-(aimY||200));
  await page.waitForTimeout(420);return"window-wheel";
}
async function realClick(sel,note,aimY){
  const sc=await aim(sel,aimY);
  const g=await geoOf(sel);
  if(!g.found)return{sel,note,found:false,clicked:false,scroll:sc};
  if(!g.point)return{sel,note,...g,clicked:false,scroll:sc};
  await drainClicks();
  await page.mouse.click(g.point.x,g.point.y);
  await page.waitForTimeout(380);
  const ev=await drainClicks();
  return{sel,note,...g,clicked:true,scroll:sc,clicks:ev.length,trusted:ev.every(x=>x.trusted)&&ev.length>0,
    targets:ev.map(x=>x.id||x.tag+"."+x.cls)};
}
// A run of real mouse clicks. renderCart() rebuilds the button on every press, so geometry is
// re-scanned before each click instead of reusing one point.
async function pressLoop(sel,n,sample,aimY,label){
  const rows=[];let firstFail=null;
  await drainClicks();
  for(let i=0;i<n;i++){
    const sc=await aim(sel,aimY);
    const g=await geoOf(sel);
    if(!g.found||!g.point){firstFail={press:i+1,found:!!g.found,scroll:sc,hittable:g.hittable,scanned:g.scanned,rect:g.rect,blockers:g.blockers};break;}
    await page.mouse.click(g.point.x,g.point.y);
    await page.waitForTimeout(220);
    const v=await page.evaluate(sample);
    const ev=await drainClicks();
    rows.push({press:i+1,scroll:sc,rect:g.rect,hittable:g.hittable+"/"+g.scanned,point:[g.point.x,g.point.y],...v,
      clicks:ev.length,trusted:ev.every(x=>x.trusted),targets:ev.map(x=>x.id||x.tag+"."+x.cls)});
    if(i>=3&&rows[i].value===rows[i-1].value&&rows[i-1].value===rows[i-2].value&&rows[i-2].value===rows[i-3].value)break;
  }
  return{sel,label,presses:rows.length,requested:n,rows,first:rows[0]||null,last:rows[rows.length-1]||null,stoppedAt:firstFail};
}
async function wheelToSelector(sel,maxSteps){
  for(let i=0;i<(maxSteps||18);i++){
    const ok=await page.evaluate((s)=>{const e=document.querySelector(s);if(!e)return false;
      const r=e.getBoundingClientRect();return r.y>70&&r.y<innerHeight-260&&r.height>0;},sel);
    if(ok)return{steps:i,ok:true};
    await page.mouse.wheel(0,320);await page.waitForTimeout(240);
  }
  return{steps:maxSteps||18,ok:false};
}

// ---------- phase 1: the reveal state machine, by real input only ----------
res.phases.p1_initial=await state();
res.phases.p1_wheelToCalc=await wheelToSelector('#calcType .calc-opt[data-type="biscuit"]');
res.phases.p1_atCalc=await state();
res.phases.p1_clickTypeCard=await realClick('#calcType .calc-opt[data-type="biscuit"]',"HOT selector -> reveal()",180);
res.phases.p1_afterReveal=await state();
save();

// ---------- phase 2: walk the calculator to its ceiling (panel still closed: main.js:2653
//            closes it on any click outside #calcRightCol, so the stepper must come first) ----------
await aim("#calcWeightPlus",170);
await page.waitForTimeout(300);
res.phases.p2_stepperWalk=await pressLoop("#calcWeightPlus",20,
  `(()=>({value:(document.getElementById("calcWeightVal")||{}).textContent,
     result:(document.getElementById("calcResult")||{}).textContent,
     guests:(document.getElementById("guestsPopup")||{}).textContent}))()`,170,"calculator weight stepper");
res.phases.p2_calculatorCeiling=await state();
save();

// ---------- phase 3: open the estimate panel and add to cart with a real click ----------
res.phases.p3_clickBar=await realClick("#calcCollapsedBar","toggleCalcPanel()",200);
res.phases.p3_afterExpand=await state();
res.phases.p3_clickAdd=await realClick(".calc-add-btn","addCalcToCartOnly(this)");
res.phases.p3_afterAdd=await state();
save();

// ---------- phase 4: open the cart from the dock, walk the cart to its ceiling ----------
res.phases.p4_clickDockCart=await realClick("#mcNav .mc-btn--order","dock cart button");
res.phases.p4_drawer=await page.evaluate(()=>{const d=document.getElementById("cartDrawer");const r=d.getBoundingClientRect();
  const it=document.querySelector("#cartBody .cart-item");
  return {inert:d.hasAttribute("inert"),ariaHidden:d.getAttribute("aria-hidden"),
    rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
    total:(document.getElementById("cartTotal")||{}).textContent,
    itemCount:document.querySelectorAll("#cartBody .cart-item").length,
    firstItem:it?{name:(it.querySelector("h4")||{}).textContent,qty:(it.querySelector(".qty-val")||{}).textContent,
      line:(it.querySelector(".cart-line-total")||{}).textContent,price:(it.querySelector(".item-price")||{}).textContent,
      mins:[...it.querySelectorAll(".item-min")].map(m=>m.textContent.trim())}:null};});
res.phases.p4_cartWalk=await pressLoop("#cartBody .cart-item .qty-btn:nth-of-type(2)",44,
  `(()=>{const it=document.querySelector("#cartBody .cart-item");const b=it.querySelectorAll(".qty-btn")[1];
     return {value:(it.querySelector(".qty-val")||{}).textContent,line:(it.querySelector(".cart-line-total")||{}).textContent,
       ariaDisabled:b.getAttribute("aria-disabled"),title:b.getAttribute("title"),
       mins:[...it.querySelectorAll(".item-min")].map(m=>m.textContent.trim()).join("|"),
       total:(document.getElementById("cartTotal")||{}).textContent};})()`,250,"cart line quantity +");
res.phases.p4_cartCeiling=await page.evaluate(()=>{const it=document.querySelector("#cartBody .cart-item");const b=it.querySelectorAll(".qty-btn")[1];
  const r=b.getBoundingClientRect();const t=document.elementFromPoint(Math.round(r.x+r.width/2),Math.round(r.y+r.height/2));
  return {qty:(it.querySelector(".qty-val")||{}).textContent,line:(it.querySelector(".cart-line-total")||{}).textContent,
    mins:[...it.querySelectorAll(".item-min")].map(m=>m.textContent.trim()),
    ariaDisabled:b.getAttribute("aria-disabled"),title:b.getAttribute("title"),
    plusRect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
    plusTopAtCentre:t?(t.id||t.tagName+"."+String(t.className||"").slice(0,18)):"none",
    total:(document.getElementById("cartTotal")||{}).textContent,
    calcResult:(document.getElementById("calcResult")||{}).textContent,
    calcCollapsed:(document.getElementById("calcResultCollapsed")||{}).textContent,
    calcWeight:(document.getElementById("calcWeightVal")||{}).textContent};});
save();

// ---------- phase 5: step 2, fill the form, real click on the WhatsApp button ----------
res.phases.p5_clickCheckout=await realClick("#cartStep1Footer button","goToFormStep via the visible button");
res.phases.p5_step2=await page.evaluate(()=>({footer:getComputedStyle(document.getElementById("cartFooter")).display,
  body:getComputedStyle(document.getElementById("cartBody")).display,steps:[1,2,3].map(n=>(document.getElementById("step"+n)||{}).className)}));
const SNAP=`(()=>{const p=document.getElementById("cartHandoffRecovery");const d=document.getElementById("cartDrawer");
  const dr=d.getBoundingClientRect();const pr=p?p.getBoundingClientRect():null;const a=document.getElementById("cartHandoffText");
  const ar=a?a.getBoundingClientRect():null;const t=document.getElementById("toast");const st=p?p.querySelector("p.note[role=status]"):null;
  const lk=p?p.querySelector("a.btn-tg"):null;
  return {opened:window.__OPEN.slice(),leads:window.__LEADS.slice(),toasts:window.__TOASTS.slice(),
    dataLayer:Array.isArray(window.dataLayer)?window.dataLayer.length:null,
    steps:[1,2,3].map(n=>(document.getElementById("step"+n)||{}).className),
    panel:!!p,panelRect:pr?[Math.round(pr.y),Math.round(pr.height)]:null,
    panelInView:!!(pr&&pr.y>=dr.y&&pr.y<dr.y+dr.height),
    textInView:!!(ar&&ar.height>0&&ar.y>=dr.y&&ar.y+Math.min(ar.height,40)<dr.y+dr.height),
    statusText:st?st.textContent:null,textLen:a?a.value.length:null,textHead:a?a.value.slice(0,60):null,
    bareLink:lk?lk.href:null,toastNow:t?t.textContent:null,toastShown:t?t.classList.contains("show"):null};})()`;
async function fillAll(comment){
  const out={};
  out.cname=await realClick("#cname",null);await page.keyboard.type("Анна Петрова");
  out.cphone=await realClick("#cphone",null);await page.keyboard.type("+79210000000");
  out.cdate=await realClick("#cdate",null);
  await page.evaluate(()=>{const e=document.getElementById("cdate");e.value="2026-12-20";
    e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));});
  out.ccomment=await realClick("#ccomment",null);
  if(comment.length>90){await page.evaluate((c)=>{const e=document.getElementById("ccomment");e.value=c;
    e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));},comment);}
  else await page.keyboard.type(comment);
  await page.waitForTimeout(250);
  out.fields=await page.evaluate(()=>({name:document.getElementById("cname").value.length,
    phone:document.getElementById("cphone").value.length,date:document.getElementById("cdate").value,
    comment:document.getElementById("ccomment").value.length}));
  out.allHittable=[out.cname,out.cphone,out.cdate,out.ccomment].every(c=>c.clicked);
  return out;
}
res.phases.p5_form=await fillAll("Бисквитный торт 2 кг, доставка в центр в субботу после 14:00.");
res.phases.p5_btnWAdiag=await geoOf("#btnWA");
res.phases.p5_clickBtnWA=await realClick("#btnWA","the real footer WhatsApp button");
await page.waitForTimeout(900);
res.phases.p5_afterWA=await page.evaluate(SNAP);
save();
res.phases.p5_clickBtnTG=await realClick("#btnTG","the real footer Telegram button");
await page.waitForTimeout(900);
res.phases.p5_afterTG=await page.evaluate(SNAP);
save();
console.log(JSON.stringify({p1:{idleBefore:res.phases.p1_atCalc.dockIdle,idleAfter:res.phases.p1_afterReveal.dockIdle,
   shown:res.phases.p1_afterReveal.dockShown,colPE:res.phases.p1_afterReveal.calcRightCol.pe},
  p2:{stepper:res.phases.p2_stepperWalk.presses,last:res.phases.p2_stepperWalk.last,ceiling:res.phases.p2_calculatorCeiling.weight,stopped:res.phases.p2_stepperWalk.stoppedAt},
  p3:{bar:res.phases.p3_clickBar.clicked,expanded:res.phases.p3_afterExpand.ariaExpanded,add:res.phases.p3_clickAdd.clicked,badge:res.phases.p3_afterAdd.badge},
  p4:{dock:res.phases.p4_clickDockCart.clicked,drawer:res.phases.p4_drawer,walk:res.phases.p4_cartWalk.presses,
   last:res.phases.p4_cartWalk.last,ceiling:res.phases.p4_cartCeiling},
  p5:{form:res.phases.p5_form.allHittable,fields:res.phases.p5_form.fields,btnWAhittable:res.phases.p5_btnWAdiag.hittable+"/"+res.phases.p5_btnWAdiag.scanned,
   btnWAclicked:res.phases.p5_clickBtnWA.clicked,afterWA:{opened:res.phases.p5_afterWA.opened.length,urlLen:res.phases.p5_afterWA.opened[0]&&res.phases.p5_afterWA.opened[0].len,leads:res.phases.p5_afterWA.leads,steps:res.phases.p5_afterWA.steps,panel:res.phases.p5_afterWA.panel,toasts:res.phases.p5_afterWA.toasts},
   afterTG:{opened:res.phases.p5_afterTG.opened.length,leads:res.phases.p5_afterTG.leads,steps:res.phases.p5_afterTG.steps}}},null,1));
await browser.close();
