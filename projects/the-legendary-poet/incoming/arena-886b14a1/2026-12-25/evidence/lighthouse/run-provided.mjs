import lighthouse from "/tmp/lh/node_modules/lighthouse/core/index.js";
import * as chromeLauncher from "/tmp/lh/node_modules/chrome-launcher/dist/index.js";
import { createRequire } from "node:module";
import fs from "node:fs";

const req = createRequire("/tmp/arena-w12-runtime/node_modules/");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const exe = await C.executablePath();
process.env.LD_LIBRARY_PATH = "/tmp/arena-w12-smoke/browser/chromium-libs/lib:" + (process.env.LD_LIBRARY_PATH || "");
process.env.TMPDIR = "/tmp/arena-w12-smoke/browser/tmp";
const chrome = await chromeLauncher.launch({
  chromePath: exe,
  chromeFlags: ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
});
const out = {};
try {
  for (const [name, path] of [["poet", "/poets/alexander-pushkin/"], ["home", "/"]]) {
    const res = await lighthouse(`http://127.0.0.1:4173${path}`, {
      port: chrome.port, output: "json", logLevel: "error", 
      onlyCategories: ["performance"], preset: "desktop", throttlingMethod: "provided",
    });
    const trace = null;
    out[name+"-provided"] = { tbt: res.lhr.audits["total-blocking-time"].displayValue, lcp: res.lhr.audits["largest-contentful-paint"].displayValue, fcp: res.lhr.audits["first-contentful-paint"].displayValue, perf: res.lhr.categories.performance.score };

  }
} finally {
  await chrome.kill();
}
console.log(JSON.stringify(out));
