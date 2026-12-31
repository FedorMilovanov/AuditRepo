/* ANVIL wave 24 probe 3 — why the dismissal census is 30/30 at y=100 and y=200 but only 16/30 at
   y=700. Probe 1 recorded the dialog box's top edge on every route and found exactly four values
   (336/374/411/420) with y+h == 844 in every case: the box is bottom-anchored and its height is
   content-driven. This probe measures the geometry that decides a tap: the deny and allow button
   rects, what elementFromPoint returns at each of the three census heights, and what fills the box
   (child count, text length) - so "dialog top == 374" can be replaced by the mechanism
   "700 lies inside the deny button's vertical span", which is falsifiable route by route.
   No taps are performed here; the wall is left open by the measurement itself.
   Run: TMPDIR=/tmp LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib node wave24-buttons.mjs            */
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
import { writeFileSync, readFileSync } from "node:fs";

const OUT = process.env.OUT || "/tmp/arena-browser/out-w24-buttons.json";
const BASE = process.env.BASE || "http://localhost:8080";
const VP = { width: 390, height: 844 };
const ROUTES = JSON.parse(readFileSync(new URL("./anvil-w22-scroll.json", import.meta.url))).rows.map((r) => r.path);

const GEO = `(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect();
    return { top: Math.round(b.top), bottom: Math.round(b.bottom), h: Math.round(b.height),
      w: Math.round(b.width), left: Math.round(b.left), cx: Math.round(b.left + b.width / 2) }; };
  const cls = (x, y) => { const e = document.elementFromPoint(x, y);
    return e ? (e.tagName + "#" + (e.id || "-") + "." + String(e.className || "").split(" ")[0]) : null; };
  const d = document.querySelector(".mc-consent-dialog");
  const btns = [].slice.call(document.querySelectorAll(".mc-consent-dialog button"));
  return { consentOpen: document.body.classList.contains("mc-consent-open"),
    dialog: r(d), children: d ? d.children.length : 0,
    textLen: d ? d.innerText.replace(/\\s+/g, " ").trim().length : 0,
    buttons: btns.map((b) => ({ label: b.innerText.replace(/\\s+/g, " ").trim().slice(0, 30),
      cls: String(b.className || "").slice(0, 48), rect: r(b) })),
    deny: r(document.querySelector(".mc-consent-button--deny") || btns[btns.length - 1] || null),
    allow: r(document.querySelector(".mc-consent-button--allow") || btns[0] || null),
    at100: cls(195, 100), at200: cls(195, 200), at700: cls(195, 700),
    overlay: r(document.querySelector(".mc-consent-overlay")),
    /* route-local interference with the wall: any <style> element on this page whose text
       mentions mc-consent, and the computed effect on the wall's own title and trigger */
    localStyleBlocks: [].slice.call(document.querySelectorAll("style"))
      .filter((st) => /mc-consent/.test(st.textContent || ""))
      .map((st) => ({ id: st.id || "(no id)", len: (st.textContent || "").length,
        selectors: (st.textContent.match(/\.mc-consent-[a-z-]+/g) || [])
          .filter((v, i, a) => a.indexOf(v) === i).slice(0, 10) })),
    title: (() => { const t = d.querySelector(".mc-consent-title") || d.querySelector("h2");
      if (!t) return null; const s2 = getComputedStyle(t);
      return { text: t.innerText.replace(/\s+/g, " ").trim().slice(0, 24),
        fontFamily: s2.fontFamily.slice(0, 46), fontSize: s2.fontSize,
        h: Math.round(t.getBoundingClientRect().height) }; })(),
    trigger: (() => { const t = document.querySelector(".mc-consent-trigger");
      if (!t) return null; const s2 = getComputedStyle(t);
      return { text: t.innerText.replace(/\s+/g, " ").trim().slice(0, 28), rect: r(t),
        minHeight: s2.minHeight, fontFamily: s2.fontFamily.slice(0, 30),
        inDialog: !!d.querySelector(".mc-consent-trigger") }; })() };
})()`;

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(), headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const R = { meta: { probe: "wave24-buttons.mjs", base: BASE, viewport: VP,
  generated: new Date().toISOString(),
  note: "geometry only; no taps, consent unset, wall open on every route" }, rows: [] };
for (const route of ROUTES) {
  const ctx = await browser.newContext({ viewport: VP, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  try {
    await page.goto(BASE + route, { waitUntil: "load" });
    await page.waitForTimeout(800);
    R.rows.push(Object.assign({ route }, await page.evaluate(GEO)));
  } catch (e) { R.rows.push({ route, error: String(e).slice(0, 120) }); }
  await ctx.close();
}
await browser.close();
writeFileSync(OUT, JSON.stringify(R, null, 1));
const byH = {};
R.rows.forEach((r) => { if (r.dialog) (byH[r.dialog.h] = byH[r.dialog.h] || []).push(r.route); });
const loc = R.rows.filter((r) => r.localStyleBlocks && r.localStyleBlocks.length);
console.log("routes with a page-local <style> touching mc-consent:", loc.length,
  loc.map((r) => r.route + "[" + r.localStyleBlocks.map((b) => b.selectors.length).join("/") + "]").join(" "));
console.log("title families:", [...new Set(R.rows.map((r) => r.title && r.title.fontFamily))].length,
  "| trigger minHeight values:", [...new Set(R.rows.map((r) => r.trigger && r.trigger.minHeight))].join(","));
console.log("wrote", OUT, "| rows:", R.rows.length, "| dialog heights:",
  Object.keys(byH).sort((a, b) => a - b).map((h) => h + "px x" + byH[h].length).join(", "));
