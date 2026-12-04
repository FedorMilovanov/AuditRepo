import fs from "node:fs";
import { newPage, mk, DOCKSTATE } from "./wave20-lib.mjs";
const OUT="/tmp/arena-browser/anvil-w20-capacity.json";
const {browser,page}=await newPage("granted");
const H=mk(page);
const res={probe:"wave20-capacity",anchor:"025b9b24",viewport:"390x844",
  method:"real wheel + real mouse clicks only; every click verified by a capture-phase recorder (isTrusted) and a 5x5 elementFromPoint hittability scan; positioning falls back to window.scrollBy only when the wheel is swallowed, and that fallback is recorded per press",
  phases:{}};
const save=()=>fs.writeFileSync(OUT,JSON.stringify(res,null,1));
const state=()=>page.evaluate(DOCKSTATE);

// ══ P1 — the price dock: hidden until a real click on a calculator control ══
res.phases.p1_initial=await state();
res.phases.p1_barGeometry=await H.geoOf("#calcCollapsedBar");
res.phases.p1_wheel=await H.wheelToSelector('#calcType .calc-opt[data-type="biscuit"]');
res.phases.p1_atCalc=await state();
res.phases.p1_barGeometryAtCalc=await H.geoOf("#calcCollapsedBar");
res.phases.p1_clickTypeCard=await H.realClick('#calcType .calc-opt[data-type="biscuit"]',"HOT selector -> reveal()",180);
res.phases.p1_afterReveal=await state();
res.phases.p1_barGeometryAfterReveal=await H.geoOf("#calcCollapsedBar");
save();

// ══ P2 — the CALCULATOR ceiling, by real clicks on the stepper (panel still closed:
//         main.js:2653 closes it on any click outside #calcRightCol) ══
await H.aim("#calcWeightPlus",170);
await page.waitForTimeout(300);
res.phases.p2_stepperWalk=await H.pressLoop("#calcWeightPlus",20,
  `(()=>({value:(document.getElementById("calcWeightVal")||{}).textContent,
     result:(document.getElementById("calcResult")||{}).textContent,
     guests:(document.getElementById("guestsPopup")||{}).textContent,
     plusDisabled:document.getElementById("calcWeightPlus").disabled}))()`,
  "calculator weight stepper",170);
res.phases.p2_calculatorCeiling=await state();
res.phases.p2_plusAtCeiling=await page.evaluate(()=>{const b=document.getElementById("calcWeightPlus");
  const r=b.getBoundingClientRect();const t=document.elementFromPoint(Math.round(r.x+r.width/2),Math.round(r.y+r.height/2));
  return{disabled:b.disabled,ariaDisabled:b.getAttribute("aria-disabled"),title:b.getAttribute("title")||"",
    rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
    pe:getComputedStyle(b).pointerEvents,centreTop:t?t.id||t.tagName:"none"};});
// one extra real press on the disabled button: does anything move?
res.phases.p2_pressAtCeiling=await H.realClick("#calcWeightPlus","press on the disabled + at the ceiling");
res.phases.p2_afterCeilingPress=await state();
save();

// ══ P3 — open the estimate panel, add to cart (no scrolling in between) ══
res.phases.p3_clickBar=await H.realClick("#calcCollapsedBar","toggleCalcPanel()",200);
res.phases.p3_afterExpand=await state();
res.phases.p3_addGeometry=await H.geoOf(".calc-add-btn");
res.phases.p3_clickAdd=await H.realClick(".calc-add-btn","addCalcToCartOnly(this)");
res.phases.p3_afterAdd=await state();
save();

// ══ P4 — open the drawer from the dock, walk the CART to its ceiling ══
res.phases.p4_clickDockCart=await H.realClick("#mcNav .mc-btn--order","dock cart button");
res.phases.p4_drawer=await page.evaluate(()=>{const d=document.getElementById("cartDrawer");const r=d.getBoundingClientRect();
  const it=document.querySelector("#cartBody .cart-item");
  return{inert:d.hasAttribute("inert"),ariaHidden:d.getAttribute("aria-hidden"),
    rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
    total:(document.getElementById("cartTotal")||{}).textContent,
    itemCount:document.querySelectorAll("#cartBody .cart-item").length,
    item:it?{name:(it.querySelector("h4")||{}).textContent,qty:(it.querySelector(".qty-val")||{}).textContent,
      line:(it.querySelector(".cart-line-total")||{}).textContent,price:(it.querySelector(".item-price")||{}).textContent,
      mins:[...it.querySelectorAll(".item-min")].map(m=>m.textContent.trim())}:null};});
res.phases.p4_cartWalk=await H.pressLoop("#cartBody .cart-item .qty-btn:nth-of-type(2)",44,
  `(()=>{const it=document.querySelector("#cartBody .cart-item");const b=it.querySelectorAll(".qty-btn")[1];
     const lim=it.querySelector(".cart-qty-limit");
     return{value:(it.querySelector(".qty-val")||{}).textContent,line:(it.querySelector(".cart-line-total")||{}).textContent,
       ariaDisabled:b.getAttribute("aria-disabled"),disabled:!!b.disabled,title:b.getAttribute("title"),
       limitNode:lim?lim.textContent.trim():null,limitRole:lim?lim.getAttribute("role"):null,
       total:(document.getElementById("cartTotal")||{}).textContent};})()`,
  "cart line quantity +",250);
res.phases.p4_cartCeiling=await state();
res.phases.p4_ceilingNodes=await page.evaluate(()=>{const it=document.querySelector("#cartBody .cart-item");
  const b=it.querySelectorAll(".qty-btn")[1];const lim=it.querySelector(".cart-qty-limit");
  const lr=lim?lim.getBoundingClientRect():null;const cs=lim?getComputedStyle(lim):null;
  return{qty:(it.querySelector(".qty-val")||{}).textContent,line:(it.querySelector(".cart-line-total")||{}).textContent,
    total:(document.getElementById("cartTotal")||{}).textContent,
    plus:{ariaDisabled:b.getAttribute("aria-disabled"),nativeDisabled:b.disabled,title:b.getAttribute("title"),
      pe:getComputedStyle(b).pointerEvents,rect:[Math.round(b.getBoundingClientRect().x),Math.round(b.getBoundingClientRect().y),
        Math.round(b.getBoundingClientRect().width),Math.round(b.getBoundingClientRect().height)]},
    limitNode:lim?{text:lim.textContent.trim(),role:lim.getAttribute("role"),fontSize:cs.fontSize,
      colour:cs.color,rect:[Math.round(lr.x),Math.round(lr.y),Math.round(lr.width),Math.round(lr.height)],
      visible:lr.height>0&&cs.visibility!=="hidden"&&cs.display!=="none"}:null};});
// three extra real presses on the cart + at its ceiling: still clickable, value frozen?
res.phases.p4_pressAtCeiling=[];
for(let i=0;i<3;i++){
  const c=await H.realClick("#cartBody .cart-item .qty-btn:nth-of-type(2)","press on the aria-disabled + at the cart ceiling");
  const s=await state();
  res.phases.p4_pressAtCeiling.push({press:i+1,clicked:c.clicked,hittable:c.hittable+"/"+c.scanned,
    clicks:c.clicks,trusted:c.trusted,targets:c.targets,qty:s.cartQty,total:s.cartTotal});
}
save();
console.log(JSON.stringify({p1:{idleBefore:res.phases.p1_atCalc.dockIdle,barBefore:res.phases.p1_barGeometryAtCalc.hittable+"/"+res.phases.p1_barGeometryAtCalc.scanned,
   typeCard:res.phases.p1_clickTypeCard.clicked,idleAfter:res.phases.p1_afterReveal.dockIdle,shown:res.phases.p1_afterReveal.dockShown,
   barAfter:res.phases.p1_barGeometryAfterReveal.hittable+"/"+res.phases.p1_barGeometryAfterReveal.scanned},
  p2:{presses:res.phases.p2_stepperWalk.presses,last:res.phases.p2_stepperWalk.last,stopped:res.phases.p2_stepperWalk.stoppedAt,
   ceiling:{w:res.phases.p2_calculatorCeiling.weight,r:res.phases.p2_calculatorCeiling.calcResult,g:res.phases.p2_calculatorCeiling.guests},
   plus:res.phases.p2_plusAtCeiling,extraPress:res.phases.p2_afterCeilingPress.weight},
  p3:{bar:res.phases.p3_clickBar.clicked,expanded:res.phases.p3_afterExpand.ariaExpanded,
   add:res.phases.p3_addGeometry.hittable+"/"+res.phases.p3_addGeometry.scanned,clicked:res.phases.p3_clickAdd.clicked,badge:res.phases.p3_afterAdd.badge},
  p4:{dock:res.phases.p4_clickDockCart.clicked,drawer:res.phases.p4_drawer,
   walkPresses:res.phases.p4_cartWalk.presses,walkLast:res.phases.p4_cartWalk.last,
   ceilingNodes:res.phases.p4_ceilingNodes,extraPresses:res.phases.p4_pressAtCeiling}},null,1));
await browser.close();
