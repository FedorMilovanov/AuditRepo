// Shared harness for the owner-graftable regression proposals (agent arena-084415e4, wave-28).
// Runs against any origin serving the built Product dist. Chromium always; WebKit when
// WEBKIT_LAUNCHER is set. Exit 0 = all assertions pass (defect absent / fix present),
// exit 1 = at least one assertion fails (defect present), exit 2 = harness error.
// These scripts are NOT Product code; they are the minimal assertions proposed in
// FORENSICS-W27.md §2, packaged so the owning lane can graft them into the named contracts.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
export const BASE = (process.env.BASE || "http://127.0.0.1:8788").replace(/\/$/, "");
export const GILL = "/articles/dzhon-gill-chast-1-chelovek/?reader-pilot=1";
export async function launchBoth() {
  const out = [];
  const { chromium } = require("playwright");
  let exe = process.env.CHROMIUM_BIN;
  if (!exe) { try { const m = await import("@sparticuz/chromium"); exe = await (m.default || m).executablePath(); } catch (_) {} }
  try { out.push(["chromium", await chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"], ...(exe ? { executablePath: exe } : {}) })]); } catch (e) { out.push(["chromium", null, String(e).slice(0, 120)]); }
  if (process.env.WEBKIT_LAUNCHER) {
    const { webkit } = require("playwright");
    try {
      out.push(["webkit", await webkit.launch({ executablePath: process.env.WEBKIT_LAUNCHER, headless: true, env: { ...process.env, NODE_PATH: process.env.WEBKIT_NODE_PATH || "", PLAYWRIGHT_BROWSERS_PATH: process.env.WEBKIT_BROWSERS_PATH || "", ARENA_WEBKIT_LIBS_ROOT: process.env.WEBKIT_LIBS_ROOT || "", ARENA_WEBKIT_BROWSER_DIR: process.env.WEBKIT_BROWSER_DIR || "", ARENA_WEBKIT_STATE_DIR: process.env.WEBKIT_STATE_DIR || "" } })]);
    } catch (e) { out.push(["webkit", null, String(e).slice(0, 120)]); }
  }
  return out;
}
export async function newPage(browser, vp, theme = "light") {
  const ctx = await browser.newContext({ viewport: vp });
  await ctx.addInitScript((t) => { try { localStorage.setItem("gb:reader-preferences:v1", JSON.stringify({ theme: t })); } catch (e) {} }, theme);
  const page = await ctx.newPage();
  await page.addInitScript(() => { try { const st = document.createElement("style"); st.textContent = "*,*::before,*::after{scroll-behavior:auto!important}"; (document.head || document.documentElement).appendChild(st); } catch (e) {} });
  return { ctx, page };
}
export async function gotoSettled(page, url, wait = 1800) {
  await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(wait);
}
export function finish(results) {
  const failed = results.filter((r) => !r.ok);
  console.log(JSON.stringify({ passed: results.length - failed.length, failed: failed.length, results }, null, 1));
  process.exit(failed.length ? 1 : 0);
}
