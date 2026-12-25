import { chromium } from "playwright";
import Chromium from "@sparticuz/chromium";
const BASE = "http://127.0.0.1:4173";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
if (browser.version() !== "153.0.8010.0") { console.error("VERSION " + browser.version()); process.exit(2); }
const out = { browserVersion: browser.version() };
{
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(BASE + "/poets/alexander-pushkin/", { waitUntil: "load" });
  await p.waitForTimeout(2000);
  out.poetHero = await p.evaluate(() => {
    const nav = [...document.querySelectorAll("nav, [role=navigation]")].map(n => n.getBoundingClientRect()).filter(r => r.bottom > 700);
    const navTop = nav.length ? Math.min(...nav.map(r => r.top)) : null;
    const h1 = document.querySelector("h1");
    const r = h1 ? h1.getBoundingClientRect() : null;
    const sub = [...document.querySelectorAll("p,span,div")].find(e => e.textContent.trim().startsWith("Александр Сергеевич"));
    const sr = sub ? sub.getBoundingClientRect() : null;
    return { viewport: innerHeight, bottomNavTop: navTop, h1Top: r && r.top, h1Bottom: r && r.bottom, subTop: sr && sr.top, subBottom: sr && sr.bottom, subOverlapsNav: !!(sr && navTop !== null && sr.bottom > navTop) };
  });
  await p.evaluate(() => window.scrollTo(0, 400));
  await p.waitForTimeout(500);
  out.poetHeroAfterScroll400 = await p.evaluate(() => {
    const h1 = document.querySelector("h1");
    const r = h1.getBoundingClientRect();
    return { h1Top: r.top, h1Bottom: r.bottom };
  });
  await p.close();
}
{
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(BASE + "/poets/", { waitUntil: "load" });
  await p.waitForTimeout(1200);
  out.searchPlaceholder = await p.evaluate(() => {
    const inp = [...document.querySelectorAll("input")].find(i => (i.placeholder || "").startsWith("Поиск по имени"));
    if (!inp) return null;
    const cs = getComputedStyle(inp);
    const canvas = document.createElement("canvas").getContext("2d");
    canvas.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const need = canvas.measureText(inp.placeholder).width;
    const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    return { placeholder: inp.placeholder, inputWidth: inp.clientWidth, availableForText: inp.clientWidth - pad, placeholderNeedsPx: Math.round(need), truncated: need > inp.clientWidth - pad, fontSize: cs.fontSize };
  });
  await p.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 2));
