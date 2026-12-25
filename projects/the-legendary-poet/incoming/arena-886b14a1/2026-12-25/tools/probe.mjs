import { chromium as core } from "playwright-core";
import chromium from "@sparticuz/chromium";
process.env.LD_LIBRARY_PATH = "/tmp/al2023/lib:" + (process.env.LD_LIBRARY_PATH ?? "");
const BASE = "http://127.0.0.1:4173";
const browser = await core.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const paths = ["/", "/poets/", "/essays/", "/essays/brik-case/", "/ratings/", "/music/", "/hall/", "/about/", "/privacy/", "/poets/alexander-blok/"];
for (const vp of [[1440, 900], [390, 844]]) {
  const c = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, reducedMotion: "reduce" });
  const p = await c.newPage();
  for (const path of paths) {
    await p.goto(BASE + path, { waitUntil: "load" }); await p.waitForTimeout(900);
    const r = await p.evaluate(() => ({
      mainContent: document.querySelectorAll("#main-content").length,
      mains: document.querySelectorAll("main").length,
      skipHref: document.querySelector("a[href='#main-content']") ? "yes" : "no",
      btnNames: [...document.querySelectorAll("button")].slice(0, 12).map((b) => (b.getAttribute("aria-label") || b.innerText || "").trim().slice(0, 30)),
    }));
    console.log(vp[0], path, JSON.stringify(r).slice(0, 400));
  }
  await c.close();
}
await browser.close();
