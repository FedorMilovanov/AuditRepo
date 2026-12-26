import { chromium } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";
const BASE = "http://127.0.0.1:4173";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
if (browser.version() !== "153.0.8010.0") { console.error("VERSION " + browser.version()); process.exit(2); }
const out = {};
for (const [name, path] of [["poet", "/poets/alexander-pushkin/"], ["home", "/"]]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const events = [];
  cdp.on("Tracing.dataCollected", (e) => events.push(...e.value));
  const done = new Promise((res) => cdp.once("Tracing.tracingComplete", res));
  await cdp.send("Tracing.start", {
    categories: "devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-v8.cpu_profiler,disabled-by-default-devtools.timeline.stack,loading,v8.execute",
    transferMode: "ReportEvents",
  });
  await page.goto(BASE + path, { waitUntil: "load" });
  await page.waitForTimeout(3000);
  await cdp.send("Tracing.end");
  await done;
  fs.writeFileSync(`/tmp/lh/trace-${name}.json`, JSON.stringify({ traceEvents: events }));
  out[name] = events.length;
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out));
