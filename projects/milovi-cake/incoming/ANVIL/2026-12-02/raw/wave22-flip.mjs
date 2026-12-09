import { launch, BASE } from "./wave22-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w22-flip.json";
const LOCK=`document.body.classList.contains("mc-consent-open")`;
/* Does the body->viewport overflow propagation actually happen on this page?
   Each mutation is applied inline with !important (beats every sheet rule),
   the wheel is re-tested, then the mutation is reverted. */
const MUT=[
 {id:"baseline",            el:null, prop:null, value:null},
 {id:"html overflow-x:visible", el:"html", prop:"overflow-x", value:"visible"},
 {id:"html overflow-x:hidden",  el:"html", prop:"overflow-x", value:"hidden"},
 {id:"html overflow:visible",   el:"html", prop:"overflow",   value:"visible"},
 {id:"body overflow:visible",   el:"body", prop:"overflow",   value:"visible"},
 {id:"body overflow:hidden",    el:"body", prop:"overflow",   value:"hidden"},
 {id:"both visible (html+body)",el:"both", prop:"overflow",   value:"visible"},
 {id:"both hidden (html+body)", el:"both", prop:"overflow",   value:"hidden"},
 {id:"class removed",           el:"cls",  prop:null,         value:null},
];
const SNAP=`(()=>{const hs=getComputedStyle(document.documentElement),bs=getComputedStyle(document.body);
 return {html:hs.overflowX+"/"+hs.overflowY,body:bs.overflowX+"/"+bs.overflowY,
   docH:document.documentElement.scrollHeight,y:Math.round(window.scrollY),locked:${LOCK}};})()`;
const R={probe:"wave22-flip",base:BASE,vp:"390x844",rows:[]};
const browser=await launch();
for(const path of ["/prigorody/","/prigorody/murino/","/","/gallery/","/otzyvy/"]){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage();
  const row={path,cells:[]};
  try{
    await page.goto(BASE+path,{waitUntil:"load",timeout:45000});
    for(let i=0;i<10;i++){await page.waitForTimeout(600);if(await page.evaluate(LOCK))break;}
    for(const m of MUT){
      const cell={id:m.id};
      try{
        /* revert everything first */
        await page.evaluate(`(()=>{document.documentElement.style.cssText="";
          document.body.style.removeProperty("overflow");
          document.body.style.removeProperty("overflow-x");
          document.body.style.removeProperty("overflow-y");})()`);
        if(m.id==="class removed"){
          await page.evaluate(`document.body.classList.remove("mc-consent-open")`);
        }else if(m.id==="baseline"){
          /* nothing */
        }else{
          const apply=async(el)=>{
            const t=el==="html"?"document.documentElement":"document.body";
            await page.evaluate(`(()=>{${t}.style.setProperty(${JSON.stringify(m.prop)},${JSON.stringify(m.value)},"important");})()`);
          };
          if(m.el==="both"){await apply("html");await apply("body");} else await apply(m.el);
        }
        await page.waitForTimeout(400);
        cell.snap=await page.evaluate(SNAP);
        await page.evaluate(`window.scrollTo(0,0)`);await page.waitForTimeout(300);
        const b=await page.evaluate(`Math.round(window.scrollY)`);
        await page.mouse.move(195,400);await page.mouse.wheel(0,600);await page.waitForTimeout(900);
        cell.wheel=(await page.evaluate(`Math.round(window.scrollY)`))-b;
        /* restore the class for the next cell */
        if(m.id==="class removed") await page.evaluate(`document.body.classList.add("mc-consent-open")`);
      }catch(e){cell.error=String(e).slice(0,120);}
      row.cells.push(cell);
    }
  }catch(e){row.error=String(e).slice(0,180);}
  R.rows.push(row);writeFileSync(OUT,JSON.stringify(R,null,1));
  console.log("== "+path+(row.error?" ERR "+row.error:""));
  console.log("   "+MUT.map(m=>(m.id+"                        ").slice(0,24)).join(""));
  console.log("   "+row.cells.map(c=>((c.wheel===undefined?"?":c.wheel)+"                        ").slice(0,24)).join(""));
  for(const c of row.cells) console.log("     "+(c.id+"                        ").slice(0,26)+
    " wheel="+String(c.wheel).padStart(5)+"  html="+((c.snap||{}).html)+"  body="+((c.snap||{}).body)+
    "  locked="+((c.snap||{}).locked)+(c.error?" ERR "+c.error:""));
  await ctx.close();
}
writeFileSync(OUT,JSON.stringify(R,null,1));
console.log("\nOUT="+OUT);
await browser.close();
