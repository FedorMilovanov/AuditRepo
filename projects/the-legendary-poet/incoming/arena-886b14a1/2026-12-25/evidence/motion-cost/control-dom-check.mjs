import { chromium } from "playwright";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
if (browser.version() !== "153.0.8010.0") { console.error("VERSION " + browser.version()); process.exit(2); }
const out = {};
for (const [label, base] of [["baseline", "http://127.0.0.1:4173"], ["control", "http://127.0.0.1:4174"]]) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(base + "/poets/alexander-pushkin/", { waitUntil: "load" });
  await p.waitForTimeout(2500);
  out[label] = await p.evaluate(() => {
    const text = document.body.innerText;
    const willChange = [...document.querySelectorAll("[style*='will-change']")].filter(e => /transform/.test(e.getAttribute("style") || "")).length;
    return { bodyChars: text.length, poemSample: text.includes("Я помню чудное мгновенье") , willChangeTransform: willChange, domNodes: document.getElementsByTagName("*").length };
  });
  await p.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
