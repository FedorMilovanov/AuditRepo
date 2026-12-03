import { newPage, mk } from "./wave20-lib.mjs";
const {browser,page}=await newPage("granted");
const H=mk(page);
const bd=()=>page.evaluate(()=>{const b=document.getElementById("calcPanelBackdrop");
  if(!b)return{exists:false};const c=getComputedStyle(b);const r=b.getBoundingClientRect();
  return{exists:true,cls:b.className,display:c.display,pe:c.pointerEvents,z:c.zIndex,
    rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
    panelOpen:document.body.classList.contains("calc-panel-open")};});
await H.wheelToSelector('#calcType .calc-opt[data-type="biscuit"]');
await H.realClick('#calcType .calc-opt[data-type="biscuit"]',"reveal",180);
console.log("1 before panel:",JSON.stringify(await bd()));
await H.realClick("#calcCollapsedBar","open the panel",200);
console.log("2 panel open:  ",JSON.stringify(await bd()));
const g1=await H.geoOf('#calcType .calc-opt[data-type="cake3d"]');
console.log("3 cake3d card geometry while panel open:",JSON.stringify({rect:g1.rect,hit:g1.hittable+"/"+g1.scanned,blockers:g1.blockers}));
const c1=await H.realClick('#calcType .calc-opt[data-type="cake3d"]',"first tap on the cake3d card",180);
console.log("4 first tap:",JSON.stringify({clicked:c1.clicked,hit:c1.hittable+"/"+c1.scanned,blockers:c1.blockers,targets:c1.targets,clicks:c1.clicks}));
console.log("5 after first tap:",JSON.stringify(await bd()));
console.log("  selected type:",JSON.stringify(await page.evaluate(()=>({
  selected:[...document.querySelectorAll('#calcType .calc-opt')].filter(o=>o.classList.contains("selected")).map(o=>o.dataset.type),
  weightRowHidden:document.getElementById("calcWeightRow").classList.contains("calc-row--hidden"),
  qtyRowHidden:document.getElementById("calcQtyRow").classList.contains("calc-row--hidden"),
  result:(document.getElementById("calcResult")||{}).textContent}))));
const c2=await H.realClick('#calcType .calc-opt[data-type="cake3d"]',"second tap on the same card",180);
console.log("6 second tap:",JSON.stringify({clicked:c2.clicked,hit:c2.hittable+"/"+c2.scanned,blockers:c2.blockers,targets:c2.targets}));
console.log("7 selected type:",JSON.stringify(await page.evaluate(()=>({
  selected:[...document.querySelectorAll('#calcType .calc-opt')].filter(o=>o.classList.contains("selected")).map(o=>o.dataset.type),
  result:(document.getElementById("calcResult")||{}).textContent,
  weight:(document.getElementById("calcWeightVal")||{}).textContent}))));
await browser.close();
