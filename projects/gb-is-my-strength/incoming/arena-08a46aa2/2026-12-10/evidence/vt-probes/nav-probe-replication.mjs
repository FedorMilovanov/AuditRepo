// H-VT-NAV: does the product's link-click pattern
//   document.startViewTransition(() => location.href = url)
// WITHOUT `@view-transition { navigation: auto }` produce a cross-document
// transition? Control: plain navigation WITH the at-rule.
import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import http from "node:http";
import fs from "node:fs";

const OUT = "/tmp/arena-browser/vt-nav-probe.json";

const A_PRODUCT = `<!doctype html><meta charset="utf-8"><style>
  @supports (view-transition-name:none){
    ::view-transition-new(root),::view-transition-old(root){animation-duration:.2s}
    ::view-transition-old(root){animation-name:vt-fade-out}
    ::view-transition-new(root){animation-name:vt-fade-in}
    @keyframes vt-fade-out{from{opacity:1}to{opacity:0}}
    @keyframes vt-fade-in{from{opacity:0}to{opacity:1}}
  }
  body{font:16px sans-serif;background:#eef}
</style>
<p>Page A (product pattern, no at-rule)</p><a id="lnk" href="/b">go to B</a>
<script>
document.addEventListener("click", e => {
  const t = e.target.closest("a[href]");
  if (!t) return;
  e.preventDefault();
  if (document.startViewTransition) document.startViewTransition(() => { window.location.href = t.href; });
  else location.href = t.href;
});
</script>`;

const A_CONTROL = `<!doctype html><meta charset="utf-8"><style>
  @view-transition { navigation: auto; }
  @keyframes vt-fade-out{from{opacity:1}to{opacity:0}}
  @keyframes vt-fade-in{from{opacity:0}to{opacity:1}}
  ::view-transition-old(root){animation:vt-fade-out .2s both}
  ::view-transition-new(root){animation:vt-fade-in .2s both}
  body{font:16px sans-serif;background:#efe}
</style>
<p>Page A (control: plain nav + at-rule)</p><a id="lnk" href="/b">go to B</a>`;

const B = `<!doctype html><meta charset="utf-8"><script>
window.__vtProbe = [];
const snap = (tag) => {
  let anims = [];
  try { anims = document.getAnimations().map(a => (a.effect && a.effect.pseudoElement) || a.animationName); } catch (e) {}
  let active = false;
  try { active = document.documentElement.matches(":active-view-transition"); } catch (e) {}
  window.__vtProbe.push({ t: tag, active, anims: anims.filter(x => String(x).includes("view-transition") || String(x).includes("vt-fade")) });
};
snap("inline");
document.addEventListener("DOMContentLoaded", () => snap("dom"));
addEventListener("load", () => { snap("load"); setTimeout(() => snap("t100"), 100); setTimeout(() => snap("t300"), 300); });
</script>
<style>body{font:16px sans-serif}</style><p>Page B</p>`;

const server = http.createServer((req, res) => {
  const page = { "/a-product": A_PRODUCT, "/a-control": A_CONTROL, "/b": B }[req.url.split("?")[0]];
  if (!page) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(page);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const results = { engine: "chromium", version: browser.version(), base, cases: {} };

async function runCase(name, startPath) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(base + startPath, { waitUntil: "load" });
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click("#lnk")]);
  // B inline script already recorded; pull snapshots
  await page.waitForTimeout(400);
  const probe = await page.evaluate(() => window.__vtProbe);
  results.cases[name] = { url: page.url(), probe, errors };
  await ctx.close();
}

await runCase("product_pattern_no_atrule", "/a-product");
await runCase("control_plain_nav_with_atrule", "/a-control");

await browser.close();
server.close();
fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
