import lighthouse from "/tmp/lh/node_modules/lighthouse/core/index.js";
import * as chromeLauncher from "/tmp/lh/node_modules/chrome-launcher/dist/index.js";
import { createRequire } from "node:module";
import fs from "node:fs";

const req = createRequire("/tmp/arena-w12-runtime/node_modules/");
const Chromium = req("@sparticuz/chromium");
const C = Chromium.default || Chromium;
const exe = await C.executablePath();
process.env.LD_LIBRARY_PATH = "/tmp/arena-w12-smoke/browser/chromium-libs/lib:" + (process.env.LD_LIBRARY_PATH || "");
process.env.TMPDIR = "/tmp/arena-w12-smoke/browser/tmp";

const BASE = "http://127.0.0.1:4173";
const pages = [
  ["home", "/"],
  ["poet-pushkin", "/poets/alexander-pushkin/"],
  ["ratings", "/ratings/"],
];
const presets = ["mobile", "desktop"];
const outDir = "/tmp/lh/out";
fs.mkdirSync(outDir, { recursive: true });

const chrome = await chromeLauncher.launch({
  chromePath: exe,
  chromeFlags: ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
});
const summary = { lighthouse: "12.8.2", browserVersionExpected: "153.0.8010.0", runs: [] };
try {
  for (const preset of presets) {
    for (const [name, path] of pages) {
      const flags = {
        port: chrome.port,
        output: "json",
        logLevel: "error",
        onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      };
      if (preset === "desktop") flags.preset = "desktop";
      const res = await lighthouse(`${BASE}${path}`, flags);
      const lhr = res.lhr;
      const cats = Object.fromEntries(Object.entries(lhr.categories).map(([k, v]) => [k, Math.round((v.score ?? 0) * 100)]));
      const pick = (id) => {
        const a = lhr.audits[id];
        return a ? { score: a.score, displayValue: a.displayValue ?? null } : null;
      };
      const failing = Object.values(lhr.audits)
        .filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode === "numeric")
        .map((a) => ({ id: a.id, score: a.score, title: a.title }))
        .slice(0, 12);
      summary.runs.push({
        preset,
        page: path,
        finalUrl: lhr.finalDisplayedUrl,
        runtimeError: lhr.runtimeError ? lhr.runtimeError.code : null,
        categories: cats,
        metrics: {
          lcp: pick("largest-contentful-paint"),
          cls: pick("cumulative-layout-shift"),
          tbt: pick("total-blocking-time"),
          fcp: pick("first-contentful-paint"),
          si: pick("speed-index"),
        },
        failingAudits: failing,
      });
      fs.writeFileSync(`${outDir}/${preset}-${name}.json`, JSON.stringify(lhr));
    }
  }
} finally {
  await chrome.kill();
}
fs.writeFileSync("/tmp/lh/summary.json", JSON.stringify(summary, null, 1));
console.log(JSON.stringify(summary.runs.map((r) => ({ preset: r.preset, page: r.page, cats: r.categories, err: r.runtimeError })), null, 0));
