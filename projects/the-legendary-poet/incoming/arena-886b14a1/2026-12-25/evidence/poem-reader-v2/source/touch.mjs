import { createRequire } from "node:module";
const req = createRequire("/home/user/tlp-work/arena-w12-runtime/node_modules/");
const { chromium } = req("playwright");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const browser = await chromium.launch({ executablePath: await C.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const base = "http://127.0.0.1:4173/poets/alexander-pushkin/";
const out = {};
for (const [name, url] of [["old", base], ["css", base + "?poemReader=css"]]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const target = page.locator("[data-poem-canonical-word]").nth(7);
  await target.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const bb = await target.boundingBox();
  const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  const cdp = await ctx.newCDPSession(page);
  const focusState = () => page.evaluate(() => !!document.querySelector(".is-focus") || [...document.querySelectorAll("[data-poem-visual] span")].some(s => getComputedStyle(s).transform.includes("1.4")));
  // Touch press and hold 900 ms (longer than the 650 ms dwell), then release.
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  await page.waitForTimeout(300);
  const midHold = await focusState();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `/home/user/tlp-work/shots/touch-${name}-hold.png`, clip: { x: Math.max(0, bb.x - 120), y: Math.max(0, bb.y - 80), width: 300, height: 160 } });
  const heldFocus = await focusState();
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(1300);
  out[name] = { focusAfter300ms: midHold, focusAfter1000ms: heldFocus, focusAfterRelease: await focusState(), touchTarget: await page.evaluate(() => document.querySelector("[data-poem-canonical-word]") ? "ok" : "missing") };
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
