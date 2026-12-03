import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";

const AXE = fs.readFileSync("/tmp/axe/node_modules/axe-core/axe.min.js", "utf8");
const AXEV = JSON.parse(fs.readFileSync("/tmp/axe/node_modules/axe-core/package.json", "utf8")).version;
const BASE = "http://localhost:8080";
const STRUCT_RULES = ["landmark-one-main","region","landmark-unique","landmark-main-is-top-level",
  "landmark-complementary-is-top-level","landmark-banner-is-top-level","landmark-contentinfo-is-top-level",
  "landmark-no-duplicate-banner","landmark-no-duplicate-contentinfo","landmark-no-duplicate-main"];
const ROUTES = ["/certificates/","/meringue-roll/","/call/","/404.html","/svadebnye-torty/",
  "/","/gallery/","/prigorody/gatchina/","/bento-torty/","/o-konditere/","/otzyvy/","/dostavka-i-oplata/","/privacy/"];
const THEMES = ["light","dark"];

const out = { generated:new Date().toISOString(), axeVersion:AXEV, base:BASE,
  viewport:"390x844 isMobile hasTouch", structRules:STRUCT_RULES, routes:ROUTES, runs:[] };

const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless:true,
  args:["--no-sandbox","--disable-dev-shm-usage"] });

for (const theme of THEMES) {
  for (const route of ROUTES) {
    const ctx = await browser.newContext({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true });
    await ctx.addInitScript((t) => {
      try { localStorage.setItem("mc_theme", t); localStorage.setItem("milovi_analytics_consent_v1","denied"); } catch(e){}
    }, theme);
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", e => errs.push(String(e).slice(0,120)));
    await page.goto(BASE + route, { waitUntil:"load", timeout:60000 });
    await page.waitForTimeout(3200);
    await page.addScriptTag({ content: AXE });
    const axeAvailable = await page.evaluate(() => typeof window.axe !== "undefined");
    if (!axeAvailable) throw new Error("axe failed to load on " + route);
    const res = await page.evaluate(async (rules) => {
      const r = await axe.run(document, { runOnly:{ type:"rule", values:rules } });
      return {
        violations: r.violations.map(v => ({ id:v.id, impact:v.impact, nodes:v.nodes.length,
          targets:v.nodes.slice(0,5).map(n => (n.target||[]).join(" ")) })),
        incomplete: r.incomplete.map(i => ({ id:i.id, nodes:i.nodes.length })),
        passes: r.passes.map(p => p.id)
      };
    }, STRUCT_RULES);
    const dom = await page.evaluate(() => {
      const mains = [...document.querySelectorAll("main")];
      const asides = [...document.querySelectorAll("aside")];
      const footers = [...document.querySelectorAll("footer")];
      const inFooter = (el) => footers.some(f => f.contains(el));
      const skip = [...document.querySelectorAll('a[href^="#"]')].filter(a => /содержим|content|перейти|skip/i.test((a.textContent||"")+" "+(a.getAttribute("aria-label")||"")));
      return {
        themeAttr: document.documentElement.getAttribute("data-theme"),
        mainCount: mains.length,
        mainIds: mains.map(m => m.id || null),
        asideCount: asides.length,
        asideClasses: asides.map(a => a.className).slice(0,6),
        asideInsideFooter: asides.filter(inFooter).map(a => a.className),
        footerCount: footers.length,
        footerClasses: footers.map(f => f.className).slice(0,4),
        skipLinkHrefs: skip.map(a => a.getAttribute("href")),
        skipTargetsExist: skip.map(a => { const h=a.getAttribute("href"); return h && h.length>1 ? !!document.getElementById(h.slice(1)) : null; }),
        hasMainContentId: !!document.getElementById("main-content"),
        bodyClass: document.body.className,
        sheetHrefs: [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => (l.getAttribute("href")||"").split("/").slice(-1)[0].split("?")[0])
      };
    });
    out.runs.push({ theme, route, axeOk:true, structuralNodeTotal: res.violations.reduce((a,v)=>a+v.nodes,0),
      violations: res.violations, incomplete: res.incomplete, passCount: res.passes.length, dom, pageErrors: errs.slice(0,3) });
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync("/tmp/arena-browser/anvil-cnb-landmark.json", JSON.stringify(out,null,2));
console.log("runs:", out.runs.length);
for (const r of out.runs) console.log(" ", r.theme.padEnd(5), r.route.padEnd(22), "nodes="+String(r.structuralNodeTotal).padStart(3),
  "main="+r.dom.mainCount, r.violations.map(v=>v.id+"("+v.nodes+")").join(",")||"-");
