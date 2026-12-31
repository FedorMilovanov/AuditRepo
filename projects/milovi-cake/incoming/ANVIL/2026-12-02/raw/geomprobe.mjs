import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE = "http://localhost:8080";
const WIDTHS = [320,360,375,390,414,430,480,600,640,641,700,740,744,760,768,769,800,820,900,1024,1180,1280,1440,1920];
const SCAN = new Set([320,390,640,768,769,1440]);
const ROUTES = ["/","/gallery/","/meringue-roll/","/prigorody/","/prigorody/pushkin/","/bento-torty/","/svadebnye-torty/","/o-konditere/","/otzyvy/","/certificates/","/dostavka-i-oplata/","/call/","/privacy/","/zakazat-tort-spb/"];
const out = { anchor:"025b9b2 local _site (rebuilt this session)", widthsListed: WIDTHS.length, routesProbed: ROUTES.length, states: WIDTHS.length*ROUTES.length, runs: [] };
const geom = (page) => page.evaluate(() => {
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return { w: Math.round(r.width), h: Math.round(r.height), display: cs.display, minWidth: cs.minWidth, minHeight: cs.minHeight, pointerEvents: cs.pointerEvents }; };
  const order = document.querySelector("#mcNav .mc-btn--order");
  return { iw: window.innerWidth,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    docSW: document.documentElement.scrollWidth,
    mcNavExists: Boolean(document.getElementById("mcNav")),
    cartDrawerExists: Boolean(document.getElementById("cartDrawer")),
    burger: box(document.getElementById("burgerBtn")),
    headerNav: box(document.querySelector(".header-nav")),
    cartBtn: box(document.getElementById("cartBtn")),
    mcNav: box(document.getElementById("mcNav")),
    orderLabel: order ? order.getAttribute("aria-label") : null,
    orderText: order ? order.textContent.replace(/\s+/g," ").trim().slice(0,20) : null };
});
const scan = (page) => page.evaluate(() => {
  const vw = window.innerWidth; const bad = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.right > vw + 1) { const cs = getComputedStyle(el);
      bad.push({ tag: el.tagName.toLowerCase(), id: el.id || null, cls: (typeof el.className === "string" ? el.className.split(" ").filter(Boolean).slice(0,2).join(".") : null), right: Math.round(r.right), pos: cs.position }); }
    if (bad.length >= 6) break;
  }
  return bad;
});
const small = (page) => page.evaluate(() => {
  const list = [];
  for (const el of document.querySelectorAll("a[href],button,input,select,textarea,[onclick],[role=button]")) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (r.bottom < 0 || r.top > window.innerHeight) continue;
    if (r.width < 44 || r.height < 44) list.push({ tag: el.tagName.toLowerCase(), id: el.id || null, cls: (typeof el.className === "string" ? el.className.split(" ").filter(Boolean).slice(0,2).join(".") : null), w: Math.round(r.width), h: Math.round(r.height) });
  }
  return list;
});
for (const route of ROUTES) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(2200);
  const per = [];
  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: w <= 768 ? 844 : 900 });
    await page.waitForTimeout(400);
    const g = await geom(page);
    const rec = { w, ovf: g.overflow, docSW: g.docSW, mcNav: g.mcNavExists, drawer: g.cartDrawerExists, burger: g.burger, hnav: g.headerNav, cartBtn: g.cartBtn, dock: g.mcNav };
    if (SCAN.has(w)) rec.edge = await scan(page);
    if (route === "/" && (w === 390 || w === 769)) rec.small = await small(page);
    if (route === "/prigorody/") rec.order = { label: g.orderLabel, text: g.orderText };
    per.push(rec);
  }
  out.runs.push({ route, per });
  await ctx.close();
}
console.log(JSON.stringify(out));
await browser.close();
