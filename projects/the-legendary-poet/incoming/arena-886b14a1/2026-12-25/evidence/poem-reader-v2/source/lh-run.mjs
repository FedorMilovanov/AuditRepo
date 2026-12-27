import lighthouse from "/home/user/tlp-work/lh/node_modules/lighthouse/core/index.js";
import * as chromeLauncher from "/home/user/tlp-work/lh/node_modules/chrome-launcher/dist/index.js";
import { createRequire } from "node:module";
import fs from "node:fs";
const req = createRequire("/home/user/tlp-work/arena-w12-runtime/node_modules/");
const C = (() => { const m = req("@sparticuz/chromium"); return m.default || m; })();
const exe = await C.executablePath();
process.env.LD_LIBRARY_PATH = "/home/user/tlp-work/chromium-libs/lib:" + (process.env.LD_LIBRARY_PATH || "");
process.env.TMPDIR = "/home/user/tlp-work/tmp";
const base = "http://127.0.0.1:4173/poets/alexander-pushkin/";
const runs = [];
const chrome = await chromeLauncher.launch({ chromePath: exe, chromeFlags: ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"] });
const mobile = { formFactor: "mobile", screenEmulation: { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false }, throttlingMethod: "devtools", throttling: { cpuSlowdownMultiplier: 4, requestLatencyMs: 0, downloadThroughputKbps: 100000, uploadThroughputKbps: 100000, rttMs: 0 } };
const desktop = { formFactor: "desktop", screenEmulation: { mobile: false, width: 1440, height: 900, deviceScaleFactor: 1, disabled: false }, throttlingMethod: "devtools", throttling: { cpuSlowdownMultiplier: 1, requestLatencyMs: 0, downloadThroughputKbps: 100000, uploadThroughputKbps: 100000, rttMs: 0 } };
try {
  for (const [label, url] of [["old", base], ["css", base + "?poemReader=css"], ["old", base], ["css", base + "?poemReader=css"]]) {
    for (const [pname, cfg] of [["mobile_cpu4", mobile], ["desktop", desktop]]) {
      const res = await lighthouse(url, { port: chrome.port, output: "json", logLevel: "error", onlyCategories: ["performance"], ...cfg });
      const a = res.lhr.audits;
      const r = { label, profile: pname, perf: res.lhr.categories.performance.score, tbt: Math.round(a["total-blocking-time"].numericValue), lcp: Math.round(a["largest-contentful-paint"].numericValue), fcp: Math.round(a["first-contentful-paint"].numericValue), tti: Math.round(a["interactive"].numericValue) };
      runs.push(r); console.log(JSON.stringify(r));
    }
  }
} finally { await chrome.kill(); }
fs.writeFileSync("/home/user/tlp-work/lh-final.json", JSON.stringify(runs, null, 1));
console.log("done");
