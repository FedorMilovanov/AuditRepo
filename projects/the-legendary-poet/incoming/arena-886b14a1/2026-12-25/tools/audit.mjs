import { chromium as core } from "playwright-core";
import chromium from "@sparticuz/chromium";
import fs from "node:fs";
const BASE = "http://127.0.0.1:4173";
const exe = await chromium.executablePath();
process.env.LD_LIBRARY_PATH = "/tmp/al2023/lib:" + (process.env.LD_LIBRARY_PATH ?? "");
const browser = await core.launch({ executablePath: exe, args: chromium.args, headless: true });
const sitemap = fs.readFileSync("/tmp/tlp/dist/sitemap.xml", "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace("https://thelegendarypoet.ru", BASE));
const results = [];
const linkSet = new Map();
for (const url of urls) {
  for (const [vp, w, h] of [["desktop", 1440, 900], ["mobile", 390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const issues = { url, viewport: vp, consoleErrors: [], pageErrors: [], badResponses: [], brokenImages: [], overflowPx: 0, status: null, title: "", h1: 0 };
    page.on("pageerror", (e) => issues.pageErrors.push(e.message.slice(0, 200)));
    page.on("console", (m) => { if (m.type() === "error") issues.consoleErrors.push(m.text().slice(0, 200)); });
    page.on("response", (r) => { if (r.status() >= 400) issues.badResponses.push(`${r.status()} ${r.url().replace(BASE, "")}`.slice(0, 200)); });
    try {
      const resp = await page.goto(url, { waitUntil: "load", timeout: 45000 });
      issues.status = resp?.status() ?? null;
      await page.waitForTimeout(700);
      const info = await page.evaluate(() => {
        const imgs = [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute("src")).map((i) => i.getAttribute("src"));
        const hrefs = [...document.querySelectorAll("a[href]")].map((a) => a.href).filter((h) => h.startsWith(location.origin));
        return { imgs, hrefs, overflow: document.documentElement.scrollWidth - window.innerWidth, title: document.title, h1: document.querySelectorAll("h1").length };
      });
      issues.brokenImages = info.imgs.slice(0, 10);
      issues.overflowPx = info.overflow;
      issues.title = info.title;
      issues.h1 = info.h1;
      if (vp === "desktop") for (const h of info.hrefs) linkSet.set(h.split("#")[0], (linkSet.get(h.split("#")[0]) ?? []).concat(url));
    } catch (e) { issues.pageErrors.push("NAV " + e.message.slice(0, 200)); }
    results.push(issues);
    await ctx.close();
  }
}
// internal link status check (unique targets)
const linkStatus = [];
for (const [href] of linkSet) {
  const r = await fetch(href, { redirect: "manual" }).catch((e) => ({ status: "ERR " + e.message }));
  if (typeof r.status === "number" ? r.status >= 400 || r.status === 0 : true) linkStatus.push({ href, status: r.status, from: (linkSet.get(href) ?? []).slice(0, 3) });
}
fs.writeFileSync("raw-results.json", JSON.stringify({ routes: urls.length, results, brokenInternalLinks: linkStatus, uniqueInternalTargets: linkSet.size }, null, 2));
console.log("routes", urls.length, "checks", results.length, "internalTargets", linkSet.size, "brokenLinks", linkStatus.length);
await browser.close();
