/* ANVIL wave 24 probe 4 — the consent box is 424, 433, 470 or 508 px tall depending on the route,
   while its content is identical everywhere (7 children, 340 characters of text, measured in probe
   3). Since the box is bottom-anchored (top + height == 844 on all 30 routes), every pixel of that
   spread moves the deny button, which is what decides whether a tap at a fixed y dismisses the wall
   (probe 1: 16/30 at y=700; probe 3: the mechanism holds 30/30). This probe attributes the spread:
   inherited font metrics, the box's own padding, and the height of each child, so the difference can
   be named rather than described. Read-only; no taps.
   Run: TMPDIR=/tmp LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib node wave24-dialogheight.mjs       */
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
import { writeFileSync, readFileSync } from "node:fs";

const OUT = process.env.OUT || "/tmp/arena-browser/out-w24-dialogheight.json";
const BASE = process.env.BASE || "http://localhost:8080";
const VP = { width: 390, height: 844 };
const ROUTES = JSON.parse(readFileSync(new URL("./anvil-w22-scroll.json", import.meta.url))).rows.map((r) => r.path);

const ATTR = `(() => {
  const cs = (e, props) => { const s = getComputedStyle(e), o = {};
    props.forEach((p) => { o[p] = s.getPropertyValue(p); }); return o; };
  const P = ["font-size", "font-family", "line-height", "letter-spacing"];
  const d = document.querySelector(".mc-consent-dialog");
  const kids = [].slice.call(d.children).map((c, i) => {
    const ks = getComputedStyle(c);
    return { i, tag: c.tagName, cls: String(c.className || "").slice(0, 40),
      h: Math.round(c.getBoundingClientRect().height),
      textLen: c.innerText.replace(/\\s+/g, " ").trim().length,
      fontSize: ks.fontSize, lineHeight: ks.lineHeight, fontFamily: ks.fontFamily.slice(0, 30),
      lines: Math.round(c.getBoundingClientRect().height /
        (parseFloat(ks.lineHeight) || parseFloat(ks.fontSize) * 1.2 || 1)) };
  });
  const btn = d.querySelector("button");
  return { html: cs(document.documentElement, P), body: cs(document.body, P),
    dialog: Object.assign(cs(d, P.concat(["padding-top", "padding-bottom", "gap", "width"])),
      { h: Math.round(d.getBoundingClientRect().height), top: Math.round(d.getBoundingClientRect().top) }),
    button: btn ? Object.assign(cs(btn, ["font-size", "line-height", "padding-top", "padding-bottom", "min-height"]),
      { h: Math.round(btn.getBoundingClientRect().height) }) : null,
    kids, zoom: cs(document.documentElement, ["zoom"]).zoom,
    jostLoaded: document.fonts.check("16px Jost"),
    jostStatus: (() => { let out = [];
      document.fonts.forEach((ff) => { if (/Jost/i.test(ff.family)) out.push(ff.family + ":" + ff.status); });
      return out.slice(0, 6); })(),
    fontsCssLinked: !!document.querySelector('link[href*="fonts.css"]'),
    bodyFamily: getComputedStyle(document.body).fontFamily.slice(0, 30) };
})()`;

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(), headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const R = { meta: { probe: "wave24-dialogheight.mjs", base: BASE, viewport: VP,
  generated: new Date().toISOString(), note: "read-only attribution of the box-height spread" }, rows: [] };
for (const route of ROUTES) {
  const ctx = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  try {
    await page.goto(BASE + route, { waitUntil: "load" });
    await page.waitForTimeout(800);
    R.rows.push(Object.assign({ route }, await page.evaluate(ATTR)));
  } catch (e) { R.rows.push({ route, error: String(e).slice(0, 120) }); }
  await ctx.close();
}
await browser.close();
writeFileSync(OUT, JSON.stringify(R, null, 1));
const g = {};
R.rows.forEach((r) => { (g[r.dialog.h] = g[r.dialog.h] || []).push(r.route); });
console.log("wrote", OUT, "| rows:", R.rows.length, "| heights:",
  Object.keys(g).sort((a, b) => a - b).map((h) => h + "px x" + g[h].length).join(", "));
const fams = new Set(R.rows.map((r) => r.dialog["font-family"]));
console.log("distinct dialog font-families:", fams.size, [...fams].map((f) => f.slice(0, 40)));
