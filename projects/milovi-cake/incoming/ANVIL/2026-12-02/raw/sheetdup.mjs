import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE = "http://localhost:8080";
const out = { anchor: "025b9b2 local _site", question: "INDEX refutation 2: does the duplicated <link> produce two CSSOM entries, and how many network requests?", pages: [] };
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.addInitScript(() => { try { localStorage.setItem("milovi_analytics_consent_v1","denied"); } catch(_){} });
const page = await ctx.newPage();
const reqs = [];
page.on("request", r => { if (r.resourceType() === "stylesheet") reqs.push(r.url()); });
for (const route of ["/", "/gallery/", "/bento-torty/", "/prigorody/gatchina/"]) {
  reqs.length = 0;
  await page.goto(BASE + route, { waitUntil: "load", timeout: 60000 });
  await page.waitForTimeout(1800);
  const dom = await page.evaluate(() => {
    const links = [...document.querySelectorAll('link[rel="stylesheet"], link[as="style"]')].map(l => ({
      href: l.href, rel: l.rel, media: l.getAttribute("media"), onload: (l.getAttribute("onload") || "").slice(0, 40),
      inHead: !!l.closest("head"), disabled: l.sheet ? l.sheet.disabled : null,
    }));
    const sheets = [...document.styleSheets].map(s => ({ href: s.href, rules: (() => { try { return s.cssRules.length; } catch (e) { return "CORS-blocked"; } })(), media: s.media ? s.media.mediaText : "" }));
    const byHref = {};
    for (const l of links) byHref[l.href] = (byHref[l.href] || 0) + 1;
    const sheetByHref = {};
    for (const s of sheets) if (s.href) sheetByHref[s.href] = (sheetByHref[s.href] || 0) + 1;
    return { linkCount: links.length, duplicatedLinkHrefs: Object.fromEntries(Object.entries(byHref).filter(([, n]) => n > 1)), duplicatedSheetHrefs: Object.fromEntries(Object.entries(sheetByHref).filter(([, n]) => n > 1)), cssomTotal: sheets.length, links: links.filter(l => Object.keys(byHref).some(h => byHref[h] > 1 && h === l.href)) };
  });
  const reqByHref = {};
  for (const u of reqs) reqByHref[u] = (reqByHref[u] || 0) + 1;
  out.pages.push({ route, stylesheetRequests: reqs.length, duplicatedRequestHrefs: Object.fromEntries(Object.entries(reqByHref).filter(([, n]) => n > 1)), ...dom });
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
