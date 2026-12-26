import { chromium } from "playwright";
import Chromium from "@sparticuz/chromium";
const BASE = "http://127.0.0.1:4173";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
if (browser.version() !== "153.0.8010.0") { console.error("VERSION " + browser.version()); process.exit(2); }
const out = [];
for (const [name, path] of [["home", "/"], ["poet-pushkin", "/poets/alexander-pushkin/"], ["poet-tyutchev", "/poets/fyodor-tyutchev/"], ["poet-akhmatova", "/poets/anna-akhmatova/"]]) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(BASE + path, { waitUntil: "load" });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const willChange = [...document.querySelectorAll("[style*='will-change']")].filter(e => /transform/.test(e.getAttribute("style") || "") && /filter/.test(e.getAttribute("style") || "")).length;
    const inlineTransform = document.querySelectorAll("[style*='transform']").length;
    const articles = document.querySelectorAll("article, section[id^='poem'], [id^='poem-']").length;
    return { willChangeTransformFilter: willChange, inlineTransformEls: inlineTransform, domNodes: document.getElementsByTagName("*").length, poemSections: articles };
  });
  out.push({ page: name, ...r });
  await p.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
