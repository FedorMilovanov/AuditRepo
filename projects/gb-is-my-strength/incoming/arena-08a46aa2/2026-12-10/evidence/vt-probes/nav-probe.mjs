// H-VT-NAV: does the product pattern (startViewTransition + location.href, no
// @view-transition rule) animate cross-document on Chromium 153? Control: with rule.
import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";
const BASE = process.env.NAV_BASE || "http://127.0.0.1:8931";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const results = { engine: "chromium", version: browser.version(), cases: {} };

async function runCase(name, entry) {
  const page = await browser.newPage({ viewport: { width: 800, height: 400 } });
  const msgs = [];
  page.on("console", (m) => msgs.push(m.text()));
  await page.goto(`${BASE}/${entry}`, { waitUntil: "load" });
  await page.click("a");
  try {
    await page.waitForFunction(() => window.__vtAnims && window.__vtAnims.some(s => s.tag === "t100"), null, { timeout: 5000 });
  } catch (e) { msgs.push("WAIT_FAIL " + e.message.split("\n")[0]); }
  await page.waitForTimeout(150);
  const landing = msgs.find((m) => m.startsWith("PROBE landing"));
  const probes = msgs.filter((m) => m.startsWith("PROBE ") && !m.startsWith("PROBE landing"));
  results.cases[name] = {
    url: page.url(),
    landing: landing ? JSON.parse(landing.slice("PROBE landing ".length)) : null,
    page1Probes: probes,
  };
  await page.close();
}

try {
  await runCase("A_product_pattern_no_rule", "page1.html");
  await runCase("B_with_view_transition_rule", "page1b.html");
} finally { await browser.close(); }

// verdicts
const a = results.cases.A_product_pattern_no_rule;
const b = results.cases.B_with_view_transition_rule;
const hasVt = (c) => c && c.landing && c.landing.some((s) => s.anims.length > 0);
results.verdict = {
  A_cross_document_animated: hasVt(a),
  B_cross_document_animated: hasVt(b),
};
fs.writeFileSync("/tmp/arena-browser/nav-probe-results.json", JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
