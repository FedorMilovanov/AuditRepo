import { createRequire } from "node:module";
const req = createRequire("/home/user/tlp-work/arena-w12-runtime/node_modules/");
const { chromium } = req("playwright");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const browser = await chromium.launch({ executablePath: await C.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const base = "http://127.0.0.1:4173/poets/alexander-pushkin/";
const variants = { old: base, css: base + "?poemReader=css" };
const sizes = { desktop: { width: 1440, height: 900, dpr: 2 }, mobile: { width: 390, height: 844, dpr: 3 } };
for (const [vp, s] of Object.entries(sizes)) {
  for (const [name, url] of Object.entries(variants)) {
    const page = await browser.newPage({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.dpr });
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(1200);
    const target = page.locator("[data-poem-canonical-word]").nth(7); // a word in the first poem's second line
    await target.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const bb = await target.boundingBox();
    const clip = { x: Math.max(0, bb.x - 150), y: Math.max(0, bb.y - 90), width: 360, height: 170 };
    await page.screenshot({ path: `shots/${vp}-${name}-1rest.png`, clip });
    await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
    await page.waitForTimeout(420);
    await page.screenshot({ path: `shots/${vp}-${name}-2hover.png`, clip });
    await page.waitForTimeout(1100);
    await page.screenshot({ path: `shots/${vp}-${name}-3focus.png`, clip });
    await page.mouse.move(2, 2);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `shots/${vp}-${name}-4read.png`, clip });
    await page.close();
  }
}
await browser.close();
console.log("shots done");
