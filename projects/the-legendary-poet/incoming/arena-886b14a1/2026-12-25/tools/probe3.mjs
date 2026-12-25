import { chromium as core } from "playwright-core";
import chromium from "@sparticuz/chromium";
process.env.LD_LIBRARY_PATH = "/tmp/al2023/lib:" + (process.env.LD_LIBRARY_PATH ?? "");
const BASE = "http://127.0.0.1:4173";
const browser = await core.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
// 1. failed external essay images: what does the user get?
{
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const p = await c.newPage();
  await p.goto(BASE + "/essays/yesenin-kutezhi/", { waitUntil: "load" }); await p.waitForTimeout(1500);
  const states = await p.evaluate(() => [...document.querySelectorAll("img")].filter((i) => i.src.startsWith("https://")).map((i) => ({ src: i.src.slice(0, 70), state: i.dataset.imageState ?? null, alt: (i.alt || "").slice(0, 50), w: i.getBoundingClientRect().width, h: i.getBoundingClientRect().height, complete: i.complete, nat: i.naturalWidth })));
  console.log("external-imgs", JSON.stringify(states.slice(0, 6)));
  await p.evaluate(() => document.querySelectorAll("img")[0]?.scrollIntoView());
  const figs = await p.evaluate(() => [...document.querySelectorAll("figure")].slice(0, 3).map((f) => f.innerText.replace(/\s+/g, " ").slice(0, 120)));
  console.log("figures", JSON.stringify(figs));
  await p.locator("figure").filter({ has: p.locator("img[src^='https://']") }).first().screenshot({ path: "ext-figure.png" }).catch((e) => console.log("shot err", e.message.slice(0, 100)));
  await c.close();
}
// 2. JS weight on home mobile
{
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const p = await c.newPage();
  const js = []; p.on("response", async (r) => { if (r.url().includes("/assets/") && /\.js$/.test(r.url())) { const b = await r.body().catch(() => null); js.push({ f: r.url().split("/").pop(), n: b ? b.length : 0 }); } });
  await p.goto(BASE + "/", { waitUntil: "load" }); await p.waitForTimeout(2500);
  const total = js.reduce((a, b) => a + b.n, 0);
  console.log("home-mobile js files", js.length, "total KB", Math.round(total / 1024), "three?", js.some((j) => /three/.test(j.f)), js.map((j) => j.f.replace(/-[A-Za-z0-9_]{6,10}\.js$/, "")).join(","));
  await c.close();
}
await browser.close();
