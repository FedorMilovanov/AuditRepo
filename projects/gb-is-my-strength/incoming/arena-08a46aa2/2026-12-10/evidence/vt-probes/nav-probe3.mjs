import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";
const BASE = "http://127.0.0.1:8931";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const results = { engine: "chromium", version: browser.version(), cases: {} };
async function runCase(name, entry) {
  const page = await browser.newPage({ viewport: { width: 800, height: 400 } });
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(`${BASE}/${entry}`, { waitUntil: "load" });
  await page.click("a");
  let done = true;
  try { await page.waitForFunction(() => window.__vtDone === true, null, { timeout: 5000 }); }
  catch (e) { done = false; }
  let snaps = null;
  try { snaps = await page.evaluate(() => window.__snaps); } catch (e) { errs.push("eval:" + e.message); }
  results.cases[name] = { url: page.url(), done, snaps, errs };
  await page.close();
}
try {
  await runCase("B3_plain_link_rule_both", "page1b3.html");
  await runCase("D_dest_rule_only", "page1norule.html");
} finally { await browser.close(); }
fs.writeFileSync("/tmp/arena-browser/nav-probe3-results.json", JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
