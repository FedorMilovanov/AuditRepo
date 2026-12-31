import { launch, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-ablate.json";
/* WHY THIS FILE EXISTS.
   The 25/5 split has resisted attribution: computed overflow, the runtime CSSOM rule set and
   body-level forcing all separate /prigorody/ from /prigorody/murino/ only when the BODY is
   forced, never from the document as shipped. One structural difference remained untested and
   it is the only one left: /prigorody/ carries inline listeners that no other route in the
   measured sample has -
     window.addEventListener('wheel',rm,{once:true,passive:true,capture:true});
     window.addEventListener('touchstart',rm,{once:true,passive:true,capture:true});
   (prigorody/index.html:222-223) - belonging to the mc-fast-init block, whose inline style is
     html.mc-fast-init main > *:not(#home):not(.section-fade-divider)
       {content-visibility:auto;contain-intrinsic-size:auto 1000px}
   Both listeners are passive, so neither can call preventDefault; both are capture+once, so
   both fire before the page's own handlers and exactly once. rm() only removes a class. This
   probe therefore tests four things, each with the consent wall OPEN and the lock flag verified:
     A  the state of that class AT MEASUREMENT TIME (is mc-fast-init still on <html>? how many
        main>* children compute content-visibility:auto?) - because the block is present on 27
        of the 30 built routes, its mere presence cannot explain anything; its state might.
     B  class REMOVED on a blocked route  -> does the pointer unlock?
     C  class ADDED on a free route       -> does the pointer block?
     D  the document REWRITTEN in flight (page.route + fulfill) with the two inline listeners
        deleted, and with the whole mc-fast-init block deleted; plus a rewrite control that
        fulfils the byte-identical document, so a rewrite artifact cannot masquerade as a
        mechanism. No product file is touched: the rewrite happens in the harness.
   Blocked and free routes are paired so every cell has its own control. */
const LOCK=`document.body.classList.contains("mc-consent-open")`;
const STATE=`(()=>{const h=document.documentElement,b=document.body;
 const st=document.getElementById("mc-fast-init-css");
 const kids=[...document.querySelectorAll("main > *")];
 let cv=0;for(const k of kids){if(getComputedStyle(k).contentVisibility==="auto")cv++;}
 return {htmlClass:h.className,fastInit:h.classList.contains("mc-fast-init"),
   fastInitStyleEl:!!st,mainKids:kids.length,mainKidsCVauto:cv,
   htmlInline:h.getAttribute("style")||"",bodyInline:b.getAttribute("style")||"",
   docH:h.scrollHeight,locked:${LOCK}};})()`;
const R={probe:"wave22-ablate",base:BASE,vp:"390x844",
  note:"consent wall open (fresh context, no addInitScript); every cell verifies the lock flag; "+
       "document rewrites are served from the harness via page.route+fulfill, no product file touched",
  rows:[]};
const browser=await launch();

async function measure(page,label,extra){
  const st=await page.evaluate(STATE);
  const before=await page.evaluate(`Math.round(window.scrollY)`);
  await page.mouse.move(195,400);
  await page.mouse.wheel(0,600);
  await page.waitForTimeout(500);
  const afterWheel=await page.evaluate(`Math.round(window.scrollY)`);
  await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(400);
  await page.touchscreen.tap(195,700);await page.waitForTimeout(150);
  const b2=await page.evaluate(`Math.round(window.scrollY)`);
  await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(400);
  await page.keyboard.press("PageDown");await page.waitForTimeout(500);
  const afterKey=await page.evaluate(`Math.round(window.scrollY)`);
  const st2=await page.evaluate(STATE);
  const row={label,stateBefore:st,wheelDelta:afterWheel-before,touchTapDelta:0,
    pageDownDelta:afterKey,stateAfter:st2,lockedBefore:st.locked,lockedAfter:st2.locked,
    tapBefore:b2};
  if(extra)Object.assign(row,extra);
  return row;
}

const ROUTES=[["/prigorody/","BLOCKED"],["/prigorody/murino/","FREE"],
              ["/gallery/","BLOCKED"],["/otzyvy/","FREE"]];

for(const [path,expect] of ROUTES){
  const rec={path,expect,cells:[]};
  // ---- A/B/C: state, class removed, class added -------------------------------------
  {
    const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const page=await ctx.newPage();
    await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
    for(let i=0;i<12;i++){await page.waitForTimeout(500);if(await page.evaluate(LOCK))break;}
    rec.cells.push(await measure(page,"A baseline (as shipped)"));
    // B: remove the class
    rec.cells.push(await (async()=>{
      await page.evaluate(`document.documentElement.classList.remove("mc-fast-init")`);
      return measure(page,"B class mc-fast-init REMOVED");})());
    // restore, then C: add the class
    await page.evaluate(`document.documentElement.classList.add("mc-fast-init")`);
    await page.waitForTimeout(300);
    rec.cells.push(await measure(page,"C class mc-fast-init ADDED"));
    // the inline style element deleted while the class stays on
    await page.evaluate(`(()=>{const s=document.getElementById("mc-fast-init-css");if(s)s.remove();})()`);
    rec.cells.push(await measure(page,"C2 class ADDED, #mc-fast-init-css style element REMOVED"));
    await ctx.close();
  }
  // ---- D: document rewrites ---------------------------------------------------------
  const variants=[
    ["D0 rewrite CONTROL (byte-identical fulfil)",(h)=>h],
    ["D1 the two inline listeners deleted",(h)=>h
      .replace("window.addEventListener('wheel',rm,{once:true,passive:true,capture:true});","")
      .replace("window.addEventListener('touchstart',rm,{once:true,passive:true,capture:true});","")],
    ["D2 the whole mc-fast-init block deleted",(h)=>{
      const a=h.indexOf('<style id="mc-fast-init-css">');
      if(a<0)return h;
      const b=h.indexOf("</style>",a); if(b<0)return h;
      let c=h.indexOf("<script>",b); const e=h.indexOf("</script>",c);
      if(c<0||e<0||h.slice(c,e).indexOf("mc-fast-init")<0)return h.slice(0,a)+h.slice(b+8);
      return h.slice(0,a)+h.slice(e+9);}],
  ];
  for(const [label,fn] of variants){
    const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const page=await ctx.newPage();
    let served=null;
    await page.route(BASE+path,async(route)=>{
      const res=await fetch(BASE+path);
      const text=await res.text();
      const out=fn(text);
      served={origBytes:text.length,servedBytes:out.length,
        changed:out!==text,
        stillHasWheelListener:out.indexOf("addEventListener('wheel',rm")>=0,
        stillHasFastInitStyle:out.indexOf('id="mc-fast-init-css"')>=0};
      await route.fulfill({status:200,contentType:"text/html; charset=utf-8",body:out});
    });
    try{
      await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
      for(let i=0;i<12;i++){await page.waitForTimeout(500);if(await page.evaluate(LOCK))break;}
      rec.cells.push(await measure(page,label,{served}));
    }catch(e){rec.cells.push({label,error:String(e).slice(0,160),served});}
    await ctx.close();
  }
  R.rows.push(rec);writeFileSync(OUT,JSON.stringify(R,null,1));
  console.log("== "+path+"  ("+expect+")");
  for(const c of rec.cells)
    console.log("   %-52s wheel=%-5s PageDown=%-6s fastInit(before/after)=%s/%s cv=%s %s",
      c.label,c.wheelDelta,c.pageDownDelta,
      (c.stateBefore||{}).fastInit,(c.stateAfter||{}).fastInit,
      (c.stateBefore||{}).mainKidsCVauto,c.served?"served="+JSON.stringify(c.served):"");
}
R.summary=R.rows.map(r=>({path:r.path,expect:r.expect,
  cells:r.cells.map(c=>({label:c.label,wheel:c.wheelDelta,pageDown:c.pageDownDelta,
    fastInitAtMeasure:(c.stateBefore||{}).fastInit,cvAuto:(c.stateBefore||{}).mainKidsCVauto}))}));
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("\nOUT="+OUT);
await browser.close();
