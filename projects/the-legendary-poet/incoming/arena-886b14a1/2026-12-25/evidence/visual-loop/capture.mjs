import { chromium } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";
const OUT = "/tmp/arena-w12-smoke/tlp-visual";
const BASE = "http://127.0.0.1:4173";
const exe = await Chromium.executablePath();
const browser = await chromium.launch({ executablePath: exe, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
if (browser.version() !== "153.0.8010.0") { console.error("VERSION MISMATCH " + browser.version()); await browser.close(); process.exit(2); }
const receipt = { browserVersion: browser.version(), shots: [], consoleErrors: [], pageErrors: [] };
const routes = [
  ["home", "/"], ["poets-index", "/poets/"], ["poet-pushkin", "/poets/alexander-pushkin/"],
  ["ratings", "/ratings/"], ["essay-brik", "/essays/brik-case/"], ["music-kulikovo", "/music/blok-kulikovo-part-1/"],
  ["unknown-404", "/this-page-does-not-exist-xyz/"],
];
const vps = [["desktop", 1440, 900], ["mobile", 390, 844]];
for (const [vn, w, h] of vps) {
  for (const [name, path] of routes) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => receipt.pageErrors.push(`${vn} ${name}: ${e.message.slice(0, 160)}`));
    p.on("console", (m) => { if (m.type() === "error") receipt.consoleErrors.push(`${vn} ${name}: ${m.text().slice(0, 160)}`); });
    const resp = await p.goto(BASE + path, { waitUntil: "load", timeout: 45000 });
    if (name === "home") {
      await p.waitForTimeout(150);
      await p.screenshot({ path: `${OUT}/${vn}-${name}-before.png` });
    }
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${OUT}/${vn}-${name}-settled.png` });
    receipt.shots.push({ vn, name, status: resp ? resp.status() : null });
    await ctx.close();
  }
}
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, recordVideo: { dir: `${OUT}/video`, size: { width: 390, height: 844 } } });
  const p = await ctx.newPage();
  await p.goto(BASE + "/", { waitUntil: "load" });
  await p.waitForTimeout(1200);
  await p.locator("button[aria-label='Открыть поиск и все разделы']").click();
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/mobile-menu-open.png` });
  await p.keyboard.press("Escape");
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/mobile-menu-closed.png` });
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE + "/poets/", { waitUntil: "load" });
  await p.waitForTimeout(800);
  await p.locator("input").first().fill("zzqxqx");
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/desktop-poets-search-empty.png` });
  await ctx.close();
}
receipt.videoFiles = fs.existsSync(`${OUT}/video`) ? fs.readdirSync(`${OUT}/video`) : [];
await browser.close();
fs.writeFileSync(`${OUT}/receipt.json`, JSON.stringify(receipt, null, 2));
console.log(JSON.stringify({ browserVersion: receipt.browserVersion, statuses: receipt.shots.map((s) => `${s.vn}:${s.name}:${s.status}`), pageErrors: receipt.pageErrors.length, consoleErrors: receipt.consoleErrors.length, videos: receipt.videoFiles }));
