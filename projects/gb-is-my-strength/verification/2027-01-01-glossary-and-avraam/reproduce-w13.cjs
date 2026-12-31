// Run from a checkout of GB 432063d6 with Playwright available.
// Local behavior probe only. No requests reach the live site.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(process.argv[2] || ".");
const { chromium } = require(require.resolve("playwright", { paths: [root, __dirname] }));
const dir = path.join(root, "public/karty/avraam/atlas-w13");
const source = fs.readFileSync(path.join(root, "src/components/karty/avraam/AvraamMap.astro"), "utf8");
const nav = source.slice(source.indexOf('<section id="recovery"'), source.indexOf("<script is:inline>"));
assert(nav.includes('id="stage"') && nav.includes('id="steps"'));
const route = "route-1d0708dfd4909c48.json";
const engine = "66c6ad36a9d15d33-map-engine.js";
const css = "atlas-fea1400ffb661820.css";
const geo = "base-b072eb98a7106298.svg";
const mime = new Map([[route, "application/json"], [engine, "text/javascript"], [css, "text/css"], [geo, "image/svg+xml"]]);
const base = "http://127.0.0.1/karty/avraam/atlas-w13/";
const html = `<!doctype html><html lang="ru"><meta charset="utf-8"><link rel="stylesheet" href="${css}"><body><main class="map-document">${nav}</main><script src="${engine}"></script></body></html>`;

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on("pageerror", e => errors.push({ message: e.message, frame: e.stack.split("\n")[1]?.trim() }));
    await page.route("**/*", request => {
      const url = request.request().url();
      if (url === base) return request.fulfill({ contentType: "text/html", body: html });
      const name = url.slice(base.length);
      if (url.startsWith(base) && mime.has(name)) {
        return request.fulfill({ contentType: mime.get(name), path: path.join(dir, name) });
      }
      return request.abort();
    });
    async function mount() {
      await page.goto(base, { waitUntil: "domcontentloaded" });
      await page.evaluate(async routeUrl => {
        await window.MapEngine.mountRoute("#stage", { ...window.abrahamAtlasEdition, routeUrl });
      }, route);
    }
    await mount();
    const results = { chromium: browser.version(), startup: errors.splice(0) };
    const state = () => page.evaluate(() => ({
      palette: document.body.dataset.art,
      dialog: document.querySelector("dialog").open,
      panel: !!document.querySelector("#stage .me-panel--open")
    }));
    const probe = async (label, action) => {
      await action();
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      results[label] = { ...await state(), errors: errors.splice(0) };
    };
    await probe("palette", () => page.selectOption("#artwork", {index: 1}));
    for (const event of ["beforeprint", "afterprint"]) {
      await probe(event, () => page.evaluate(e => window.dispatchEvent(new Event(e)), event));
    }
    await mount();
    results.restart = errors.splice(0);
    await page.click("#sequence");
    const place = page.locator("#steps section button:not(.start)").first();
    results.firstPlace = await place.textContent();
    await probe("itineraryPlace", () => place.click());
    await probe("siteSelector", () => page.selectOption("#sites", { label: results.firstPlace }));
    console.log(JSON.stringify(results, null, 2));
    // Reproduce the historical failure and both independent controls.
    // These are baseline assertions, not a post-fix acceptance test.
    for (const phase of ["startup", "restart"]) assert.deepEqual(results[phase], []);
    for (const phase of ["beforeprint", "afterprint", "siteSelector"]) {
      assert.deepEqual(results[phase].errors, []);
    }
    assert.equal(results.palette.palette, "B");
    assert.equal(results.beforeprint.palette, "F");
    assert.equal(results.afterprint.palette, "B");
    assert.deepEqual(results.palette.errors.map(e => e.message), ["map is not defined"]);
    assert.equal(results.firstPlace, "Ур Халдейский");
    assert.equal(results.itineraryPlace.dialog, false);
    assert.equal(results.itineraryPlace.panel, false);
    assert.deepEqual(results.itineraryPlace.errors.map(e => e.message), ["endJourney is not defined"]);
    assert.equal(results.siteSelector.panel, true);
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
