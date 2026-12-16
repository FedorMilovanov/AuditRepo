import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const ctx = await browser.newContext({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true, deviceScaleFactor:2,
  userAgent:"Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36", serviceWorkers:"block" });
for (const r of ["/articles/dzhon-gill-chast-1-chelovek/","/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/","/baptisty-rossii/noch-na-kure/","/baptisty-rossii/","/nagornaya/chast-2/","/articles/sovest-vnutrenniy-sud/","/karty/avraam/"]) {
  const page = await ctx.newPage();
  await page.goto("http://127.0.0.1:8090"+r, { waitUntil:"load" });
  await page.waitForTimeout(600);
  const o = await page.evaluate(() => {
    const vv = window.visualViewport;
    return {
      hasViewportMeta: !!document.querySelector('meta[name="viewport"]'),
      viewportMeta: document.querySelector('meta[name="viewport"]')?.content || null,
      innerWidth: window.innerWidth, outerWidth: window.outerWidth, dpr: window.devicePixelRatio,
      docClientWidth: document.documentElement.clientWidth, docScrollWidth: document.documentElement.scrollWidth,
      screenWidth: screen.width, vvScale: vv ? vv.scale : null, vvWidth: vv ? vv.width : null,
      bodyFont: getComputedStyle(document.body).fontSize,
      firstH2Width: document.querySelector("h2") ? document.querySelector("h2").getBoundingClientRect().width : null,
    };
  });
  console.log(r, JSON.stringify(o));
  await page.close();
}
await browser.close();
