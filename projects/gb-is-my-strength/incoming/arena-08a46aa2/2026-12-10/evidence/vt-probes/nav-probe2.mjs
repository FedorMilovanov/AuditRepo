import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";
const BASE = "http://127.0.0.1:8931";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const results = { engine: "chromium", version: browser.version(), cases: {} };
async function runCase(name, entry) {
  const page = await browser.newPage({ viewport: { width: 800, height: 400 } });
  const msgs = [];
  page.on("console", (m) => msgs.push(m.text()));
  await page.goto(`${BASE}/${entry}`, { waitUntil: "load" });
  await page.click("a");
  try { await page.waitForFunction(() => msgs.some(m => m.startsWith("PROBE landing-late")), null, { timeout: 5000 }); }
  catch (e) { msgs.push("WAIT_FAIL"); }
  results.cases[name] = {
    url: page.url(),
    landing: msgs.filter(m => m.startsWith("PROBE landing")).map(m => m),
    page1Probes: msgs.filter(m => m.startsWith("PROBE ") && !m.startsWith("PROBE landing")),
  };
  await page.close();
}
try {
  await runCase("B2_plain_link_rule_both_docs", "page1b2.html");
  await runCase("C_js_pattern_rule_both_docs", "page1c.html");
} finally { await browser.close(); }
fs.writeFileSync("/tmp/arena-browser/nav-probe2-results.json", JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
