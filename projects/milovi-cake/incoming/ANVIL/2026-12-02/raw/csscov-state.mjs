import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "fs";
const route = process.argv[2] || "/";
const waitMs = Number(process.argv[3] || 3000);
const theme = process.argv[4] || "light";
const W = Number(process.argv[5] || 390);
const H = Number(process.argv[6] || 844);
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: W < 900, hasTouch: W < 900 });
const page = await ctx.newPage();
await page.addInitScript((t) => { try { localStorage.setItem("mc_theme", t); localStorage.setItem("milovi_analytics_consent_v1","denied"); } catch {} }, theme);
await page.coverage.startCSSCoverage();
await page.goto("http://localhost:8080" + route, { waitUntil: "load", timeout: 60000 });
await page.waitForTimeout(waitMs);
const cov = await page.coverage.stopCSSCoverage();
const tag = `${route.replace(/\//g,"_")}-${theme}-${W}`;
const sheets = [];
for (const e of cov) {
  const m = e.url.match(/\/css\/[a-z0-9/-]+\.css/); if (!m) continue;
  const usedBytes = e.ranges.reduce((s,x)=>s+(x.end-x.start),0);
  const rs=[...e.ranges].sort((a,b)=>a.start-b.start);
  let cur=0; const parts=[];
  for (const r of rs){ if(r.start>cur) parts.push(e.text.slice(cur,r.start)); cur=Math.max(cur,r.end); }
  if (cur<e.text.length) parts.push(e.text.slice(cur));
  const unusedText=parts.join("\n");
  fs.writeFileSync(`/tmp/st-full-${tag}${m[0].replace(/\//g,"_")}.txt`, e.text);
  fs.writeFileSync(`/tmp/st-unused-${tag}${m[0].replace(/\//g,"_")}.txt`, unusedText);
  // also dump the USED ranges as JSON so a union can be computed later
  sheets.push({ sheet:m[0], totalBytes:e.text.length, usedBytes, unusedBytes:e.text.length-usedBytes, ranges:rs });
}
fs.writeFileSync(`/tmp/csscov-state-${tag}.json`, JSON.stringify({ route, theme, W, H, waitMs, sheets }, null, 1));
console.log(`state ${theme} ${W}: sheets=${sheets.length} rawTotal=${sheets.reduce((s,x)=>s+x.totalBytes,0)} rawUsed=${sheets.reduce((s,x)=>s+x.usedBytes,0)}`);
await browser.close();
