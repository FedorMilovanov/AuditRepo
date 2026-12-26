import { createRequire } from "node:module";
import fs from "node:fs";
const req = createRequire("/home/user/tlp-work/arena-w12-runtime/node_modules/");
const { chromium } = req("playwright");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const browser = await chromium.launch({ executablePath: await C.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const base = "http://127.0.0.1:4173";
const probes = {
  "marina-tsvetaeva": { full: "родилась в Москве 26 сентября", stub: "Поэт резкой, исповедальной интонации" },
  "alexander-pushkin": { full: "родился 26 мая (6 июня) 1799", stub: "Создатель современного русского литературного языка" },
  "fyodor-tyutchev": { full: "Тютчев", stub: "Дипломат и поэт философской лирики" },
};
const out = { browser: browser.version(), results: {} };
for (const [slug, p] of Object.entries(probes)) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${base}/poets/${slug}/`, { waitUntil: "load" });
  await page.waitForTimeout(3500);
  const text = await page.evaluate(() => document.body.innerText);
  out.results[slug] = {
    fullBioPhraseVisible: text.includes(p.full),
    stubPhraseVisible: text.includes(p.stub),
    stubCount: text.split(p.stub).length - 1,
    fullCount: text.split(p.full).length - 1,
    visibleChars: text.length,
  };
  await page.close();
}
await browser.close();
fs.writeFileSync("/home/user/tlp-work/bio-check2.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
