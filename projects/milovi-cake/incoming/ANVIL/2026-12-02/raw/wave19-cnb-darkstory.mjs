import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const AXE=fs.readFileSync("/tmp/axe/node_modules/axe-core/axe.min.js","utf8");
const AXEV=JSON.parse(fs.readFileSync("/tmp/axe/node_modules/axe-core/package.json","utf8")).version;
const BASE="http://localhost:8080";
const CITIES=["gatchina","kolpino","krasnoe-selo","kronshtadt","kudrovo","lomonosov","murino","pavlovsk","peterhof","pushkin","sestroretsk","shushary","tosno","vsevolozhsk"];
const THEMES=["dark","light"];
const out={generated:new Date().toISOString(),axeVersion:AXEV,base:BASE,cities:CITIES,runs:[]};
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
for(const theme of THEMES) for(const city of CITIES){
  const route="/prigorody/"+city+"/";
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await ctx.addInitScript((t)=>{try{localStorage.setItem("mc_theme",t);localStorage.setItem("milovi_analytics_consent_v1","denied");}catch(e){}},theme);
  const page=await ctx.newPage();
  await page.goto(BASE+route,{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(4200);
  await page.addScriptTag({content:AXE});
  const res=await page.evaluate(async()=>{
    const r=await axe.run(document,{runOnly:{type:"rule",values:["color-contrast"]}});
    const pick=(n)=>({target:(n.target||[]).join(" "),inStory:/city-story/.test((n.target||[]).join(" ")),
      data:(n.any&&n.any[0]&&n.any[0].data)||{}});
    return {violations:r.violations.flatMap(v=>v.nodes.map(pick)),incomplete:r.incomplete.flatMap(v=>v.nodes.map(pick))};
  });
  const story=await page.evaluate(()=>{
    const lead=document.querySelector(".city-story__lead");
    const paras=[...document.querySelectorAll(".city-story__text p")];
    const cs=(el)=>{if(!el)return null;const c=getComputedStyle(el);const r=el.getBoundingClientRect();
      return {color:c.color,opacity:c.opacity,fontSize:c.fontSize,visible:r.width>0&&r.height>0&&c.opacity!=="0",
        cls:el.className,mmInk:getComputedStyle(el).getPropertyValue("--mm-ink").trim()||null,
        mmInkSoft:getComputedStyle(el).getPropertyValue("--mm-ink-soft").trim()||null};};
    const bgOf=(el)=>{let n=el;while(n&&n!==document.documentElement){const b=getComputedStyle(n).backgroundColor;
      if(b&&b!=="rgba(0, 0, 0, 0)"&&b!=="transparent")return{from:n.tagName+"."+(n.className||"").split(" ")[0],bg:b};n=n.parentElement;}
      return{from:"html",bg:getComputedStyle(document.documentElement).backgroundColor};};
    return {themeAttr:document.documentElement.getAttribute("data-theme"),
      hasStoryBlock:!!document.querySelector(".city-story"),
      leadCount:document.querySelectorAll(".city-story__lead").length,
      paraCount:paras.length,
      lead:cs(lead),leadBg:lead?bgOf(lead):null,
      paras:paras.map(p=>({info:cs(p),bg:bgOf(p)})),
      mobileMenuPresent:!!document.querySelector(".mobile-menu"),
      mmInkOnMobileMenu:(()=>{const m=document.querySelector(".mobile-menu");return m?getComputedStyle(m).getPropertyValue("--mm-ink").trim()||null:null;})()};
  });
  out.runs.push({theme,city,route,violationNodes:res.violations.length,storyViolations:res.violations.filter(v=>v.inStory).length,
    nonStoryViolations:res.violations.filter(v=>!v.inStory).length,incompleteNodes:res.incomplete.length,violations:res.violations,story});
  await ctx.close();
}
await browser.close();
fs.writeFileSync("/tmp/arena-browser/anvil-cnb-darkstory.json",JSON.stringify(out,null,2));
console.log("runs:",out.runs.length);
for(const r of out.runs) console.log(" ",r.theme.padEnd(5),r.city.padEnd(16),"viol="+r.violationNodes,"story="+r.storyViolations,"other="+r.nonStoryViolations,
  "lead="+(r.story.lead?r.story.lead.color:"-"),"paras="+r.story.paraCount,"mmInk@story="+(r.story.lead?r.story.lead.mmInk:"-"));
