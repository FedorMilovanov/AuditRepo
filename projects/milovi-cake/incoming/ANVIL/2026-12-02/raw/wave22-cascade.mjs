import { launch, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-cascade.json";
const R={probe:"wave22-cascade",base:BASE,vp:"390x844",rows:[]};
const LOCK=`document.body.classList.contains("mc-consent-open")`;
/* every rule that MATCHES html or body and declares any overflow/position/height -
   walked with element.matches(), so class-qualified and media/supports-nested rules
   are not missed */
const CASCADE=`(()=>{const res={html:[],body:[]};
 const props=["overflow","overflow-x","overflow-y","overscroll-behavior","overscroll-behavior-y","position","height","touch-action"];
 const walk=(rules,sheet,ctx)=>{for(const r of rules){
   if(!r){continue;}
   const sel=r.selectorText;
   /* NB: in modern Chrome a CSSStyleRule ALSO has .cssRules (CSS nesting), so the
      style rule must be handled BEFORE any recursion, or every rule is skipped. */
   if(sel&&r.style){
   const decl=[];for(const p of props){const v=r.style.getPropertyValue(p);if(v)decl.push(p+":"+v+(r.style.getPropertyPriority(p)?"!":""));}
   if(!decl.length)continue;
   let mh=false,mb=false;
   try{mh=document.documentElement.matches(sel);}catch(e){}
   try{mb=document.body.matches(sel);}catch(e){}
   if(mh)res.html.push({sheet,ctx:(ctx||"").trim(),sel,decl:decl.join("; "),css:r.style.cssText.slice(0,160)});
   if(mb)res.body.push({sheet,ctx:(ctx||"").trim(),sel,decl:decl.join("; "),css:r.style.cssText.slice(0,160)});}
   if(r.cssRules&&r.cssRules.length)walk(r.cssRules,sheet,(ctx||"")+" "+(r.conditionText||("type"+r.type)));}};
 for(const s of document.styleSheets){let rules=null;
   try{rules=s.cssRules;}catch(e){continue;}
   const nm=String(s.href||"inline").split("/").slice(-1)[0].split("?")[0];
   walk(rules,nm,"");}
 return res;})()`;
const SNAP=`(()=>{const hs=getComputedStyle(document.documentElement),bs=getComputedStyle(document.body);
 return {htmlOx:hs.overflowX,htmlOy:hs.overflowY,bodyOx:bs.overflowX,bodyOy:bs.overflowY,
   htmlClipMargin:hs.overflowClipMargin,bodyClipMargin:bs.overflowClipMargin,
   htmlDisplay:hs.display,bodyDisplay:bs.display,
   seOverflow:(()=>{const se=document.scrollingElement;const s=getComputedStyle(se);return s.overflowX+"/"+s.overflowY;})(),
   seIsHtml:document.scrollingElement===document.documentElement,
   docH:document.documentElement.scrollHeight,y:Math.round(window.scrollY),locked:${LOCK}};})()`;
const browser=await launch();
async function go(path,extra){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage();
  const row={path,label:extra&&extra.label||"baseline"};
  try{
    await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
    for(let i=0;i<10;i++){await page.waitForTimeout(600);if(await page.evaluate(LOCK))break;}
    row.snap=await page.evaluate(SNAP);
    if(!extra||!extra.skipCascade) row.cascade=await page.evaluate(CASCADE);
    const wheel=async()=>{await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(400);
      const b=await page.evaluate(`Math.round(window.scrollY)`);
      await page.mouse.move(195,400);await page.mouse.wheel(0,600);await page.waitForTimeout(900);
      return (await page.evaluate(`Math.round(window.scrollY)`))-b;};
    row.wheel0=await wheel();
    if(extra&&extra.style){
      row.applied=await page.evaluate(`(()=>{document.documentElement.style.setProperty(${JSON.stringify(extra.prop)},${JSON.stringify(extra.value)},"important");
        document.body.style.setProperty("overflow-y","visible","important");
        const hs=getComputedStyle(document.documentElement);
        return {htmlOx:hs.overflowX,htmlOy:hs.overflowY,bodyOy:getComputedStyle(document.body).overflowY};})()`);
      row.wheel1=await wheel();
      row.reverted=await page.evaluate(`(()=>{document.documentElement.style.removeProperty(${JSON.stringify(extra.prop)});
        document.body.style.removeProperty("overflow-y");
        const hs=getComputedStyle(document.documentElement);return hs.overflowX+"/"+hs.overflowY;})()`);
      row.wheel2=await wheel();
    }
  }catch(e){row.error=String(e).slice(0,180);}
  R.rows.push(row);writeFileSync(OUT,JSON.stringify(R,null,1));
  const s=row.snap||{};
  console.log("== "+path+" ["+row.label+"]"+(row.error?" ERR "+row.error:""));
  console.log("   html "+s.htmlOx+"/"+s.htmlOy+" clipMargin="+s.htmlClipMargin+" display="+s.htmlDisplay+
              " | body "+s.bodyOx+"/"+s.bodyOy+" clipMargin="+s.bodyClipMargin+
              " | se="+(s.seIsHtml?"HTML":s.seOverflow)+" docH="+s.docH);
  console.log("   wheel as-is = "+row.wheel0+
    (row.wheel1!==undefined?"  | after "+extra.prop+":"+extra.value+" -> "+JSON.stringify(row.applied)+" wheel="+row.wheel1+
      "  | reverted("+row.reverted+") wheel="+row.wheel2:""));
  if(row.cascade){
    console.log("   --- rules matching <html> that set overflow/position ---");
    for(const c of row.cascade.html) if(/overflow/.test(c.decl)) console.log("     ["+c.sheet+(c.ctx?" "+c.ctx:"")+"] "+c.sel+" { "+c.decl+" }");
    console.log("   --- rules matching <body> that set overflow/position ---");
    for(const c of row.cascade.body) if(/overflow|^position/.test(c.decl)) console.log("     ["+c.sheet+(c.ctx?" "+c.ctx:"")+"] "+c.sel+" { "+c.decl+" }");
  }
  await ctx.close();
  return row;
}
await go("/prigorody/");
await go("/prigorody/murino/");
await go("/prigorody/murino/",{label:"force html overflow-x:visible",prop:"overflow-x",value:"visible"});
await go("/prigorody/",{label:"force html overflow-x:hidden",prop:"overflow-x",value:"hidden"});
await go("/prigorody/",{label:"force html overflow-x:clip",prop:"overflow-x",value:"clip",skipCascade:true});
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("\nOUT="+OUT);
await browser.close();
