import { createRequire } from "node:module";
import fs from "node:fs";
const req = createRequire("/home/user/tlp-work/arena-w12-runtime/node_modules/");
const { chromium } = req("playwright");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const browser = await chromium.launch({ executablePath: await C.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const out = { browser: browser.version() };
const base = "http://127.0.0.1:4173";
const slugs = ["marina-tsvetaeva", "alexander-pushkin", "fyodor-tyutchev", "borisPasternak"];
for (const slug of slugs.slice(0, 3)) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const requests = [];
  page.on("request", r => { if (r.url().includes("/data/") || r.url().includes("supplementary")) requests.push(r.url().replace(base, "")); });
  await page.goto(`${base}/poets/${slug}/`, { waitUntil: "load" });
  const sample = async () => page.evaluate(() => {
    const cands = [...document.querySelectorAll("p, div")].map(e => e.innerText || "");
    const longest = cands.filter(t => t.length > 80 && t.length < 3000).sort((a, b) => b.length - a.length)[0] || "";
    return { h1: document.querySelector("h1")?.innerText ?? null, longest: longest.slice(0, 160), longestLen: longest.length };
  });
  await page.waitForTimeout(400);
  const early = await sample();
  await page.waitForTimeout(3000);
  const late = await sample();
  out[slug] = { early, late, dataRequests: requests };
  await page.close();
}
await browser.close();
fs.writeFileSync("/home/user/tlp-work/bio-check.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
