import { chromium } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";
const BASE = "http://127.0.0.1:4173";
const SRC = "/tmp/tlp/src/data/library";
const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".ts") && !["index.ts", "musicTracks.ts"].includes(f));
const poets = [];
for (const f of files) {
  const t = fs.readFileSync(`${SRC}/${f}`, "utf8");
  const id = (t.match(/id:\s*['"]([^'"]+)['"]/) || [])[1];
  const fb = t.match(/fullBio:\s*`([^`]*)`/s) || t.match(/fullBio:\s*['"]([^'"]*)['"]/s);
  if (!id || !fb) continue;
  const first = fb[1].trim().split(/[.\n]/)[0].slice(0, 40);
  poets.push({ id, first, len: fb[1].length });
}
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
if (browser.version() !== "153.0.8010.0") { console.error("VERSION " + browser.version()); process.exit(2); }
const out = [];
for (const p0 of poets) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const resp = await p.goto(`${BASE}/poets/${p0.id}/`, { waitUntil: "load" });
  await p.waitForTimeout(1800);
  const text = await p.evaluate(() => document.body.innerText);
  out.push({ id: p0.id, status: resp ? resp.status() : null, libLen: p0.len, libFirstInBody: text.includes(p0.first), fallbackWarning: text.includes("Показана резервная подборка") });
  await p.close();
}
await browser.close();
console.log(JSON.stringify({ browserVersion: "153.0.8010.0", count: out.length, rows: out }, null, 1));
