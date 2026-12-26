import lighthouse from "/tmp/lh/node_modules/lighthouse/core/index.js";
import * as chromeLauncher from "/tmp/lh/node_modules/chrome-launcher/dist/index.js";
import { createRequire } from "node:module";
import fs from "node:fs";

const req = createRequire("/tmp/arena-w12-runtime/node_modules/");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const exe = await C.executablePath();
process.env.LD_LIBRARY_PATH = "/tmp/arena-w12-smoke/browser/chromium-libs/lib:" + (process.env.LD_LIBRARY_PATH || "");
process.env.TMPDIR = "/tmp/arena-w12-smoke/browser/tmp";

const targets = [
  ["baseline", "http://127.0.0.1:4173/poets/alexander-pushkin/"],
  ["control", "http://127.0.0.1:4174/poets/alexander-pushkin/"],
  ["baseline", "http://127.0.0.1:4173/poets/alexander-pushkin/"],
  ["control", "http://127.0.0.1:4174/poets/alexander-pushkin/"],
];
const chrome = await chromeLauncher.launch({
  chromePath: exe,
  chromeFlags: ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
});
const runs = [];
try {
  for (const [label, url] of targets) {
    const res = await lighthouse(url, {
      port: chrome.port, output: "json", logLevel: "error",
      onlyCategories: ["performance"], formFactor: "mobile", throttlingMethod: "devtools",
      throttling: { cpuSlowdownMultiplier: 4, requestLatencyMs: 0, downloadThroughputKbps: 100000, uploadThroughputKbps: 100000, rttMs: 0 },
      screenEmulation: { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false },
    });
    const a = res.lhr.audits;
    runs.push({
      label, url,
      perf: res.lhr.categories.performance.score,
      tbtMs: a["total-blocking-time"].numericValue,
      lcpMs: a["largest-contentful-paint"].numericValue,
      fcpMs: a["first-contentful-paint"].numericValue,
      cpuSlowdown: 4,
    });
    console.log(label, JSON.stringify(runs[runs.length - 1]));
  }
} finally {
  await chrome.kill();
}
fs.writeFileSync("/tmp/lh/exp-mobile-devtools-results.json", JSON.stringify(runs, null, 1));
