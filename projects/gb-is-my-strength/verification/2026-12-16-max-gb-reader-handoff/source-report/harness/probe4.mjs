import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const UA="Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36";
const ctx = await browser.newContext({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true, deviceScaleFactor:2, userAgent:UA, serviceWorkers:"block", reducedMotion:"reduce" });
// find scrollable regions on candidate routes
const cands = ["/articles/dzhon-gill-istoricheskiy-kontekst/","/articles/dzhon-gill-chast-1-chelovek/","/nagornaya/chast-2/","/nagornaya/chast-3/","/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/","/baptisty-rossii/noch-na-kure/","/articles/novoe-serdce/"];
for (const r of cands) {
  const page = await ctx.newPage();
  await page.goto("http://127.0.0.1:8090"+r, { waitUntil:"load" });
  await page.waitForTimeout(600);
  const regs = await page.evaluate(() => {
    const out=[];
    for (const el of document.querySelectorAll("main *, article *")) {
      const cs=getComputedStyle(el);
      if ((cs.overflowX==="auto"||cs.overflowX==="scroll") && el.scrollWidth>el.clientWidth+1 && el.clientWidth>0) {
        const rr=el.getBoundingClientRect();
        out.push({tag:el.tagName, cls:(el.className||"").toString().slice(0,50), sw:el.scrollWidth, cw:el.clientWidth, h:Math.round(rr.height), top:Math.round(rr.top+window.scrollY), touch:cs.touchAction});
      }
    }
    return out;
  });
  console.log(r, JSON.stringify(regs.slice(0,6)), "n=",regs.length);
  await page.close();
}
await browser.close();
