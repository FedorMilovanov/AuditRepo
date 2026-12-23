#!/usr/bin/env node
// Proposed regression test for F1 (matrix row GBS-READER-MOBILE-SPEED-RATE-OPTIONS-INTERCEPTED).
// Graft into: scripts/reader-controls-a11y-browser-contract.mjs (gill-mobile-27/-31 family).
// Assertions (FORENSICS-W27 §2 F2 proposal, sharpened by wave-28 small-screen data):
//  A1 at 375 and 390, after opening the speed rail with a REAL tap, every rate chip's center
//     lies inside the rail's visible clip box — OR (owner's alternative design) the rail exposes
//     a persistent visible scroll affordance at every width where the bar renders (320–849).
//  A2 real-coordinate taps on every VISIBLE chip center must return hitIsSelf:true and must not
//     open the search palette or the settings overlay.
//  A3 at 320 and 360, the number of rates visible without dragging is reported; if < 6 the
//     test requires the affordance of A1 (the owner decides full-visibility vs discoverable clip).
import { BASE, GILL, launchBoth, newPage, gotoSettled, finish } from "./_harness.mjs";
const results = [];
for (const [name, browser, err] of await launchBoth()) {
  if (!browser) { results.push({ engine: name, ok: true, note: "not run: " + err }); continue; }
  for (const width of [320, 375, 390]) {
    const { ctx, page } = await newPage(browser, { width, height: 780 });
    await gotoSettled(page, BASE + GILL);
    const bc = await page.evaluate(() => { const b = document.querySelector(".reader-mobile-speed-badge"); if (!b) return null; const r = b.getBoundingClientRect(); return r.width > 0 ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; });
    if (!bc) { results.push({ engine: name, width, ok: false, why: "speed badge not found" }); await ctx.close(); continue; }
    await page.mouse.click(bc.x, bc.y);
    await page.waitForTimeout(450);
    const geo = await page.evaluate(() => {
      const rail = document.querySelector(".reader-mobile-speedrail");
      const rr = rail.getBoundingClientRect();
      const chips = [...rail.querySelectorAll(".reader-mobile-speed-rate")].map((c) => { const r = c.getBoundingClientRect(); const cx = r.x + r.width / 2, cy = r.y + r.height / 2; const hit = document.elementFromPoint(cx, cy); return { v: c.dataset.speed, visible: cx >= rr.x && cx <= rr.right && cy >= rr.y && cy <= rr.bottom, hitIsSelf: hit === c || (hit && c.contains(hit)), hitOwner: hit ? String(hit.className || hit.tagName).slice(0, 40) : null }; });
      const cs = getComputedStyle(rail);
      return { scrollWidth: rail.scrollWidth, clientWidth: rail.clientWidth, overflowX: cs.overflowX, mask: (cs.maskImage || cs.webkitMaskImage || "none") !== "none", visibleCount: chips.filter((c) => c.visible).length, chips };
    });
    const clipped = geo.scrollWidth > geo.clientWidth + 1;
    // A1/A3: the requirement is all six rates visible WITHOUT scrolling. If the owning
    // lane instead keeps the clipped design, this is the line to amend when grafting —
    // but the current 10px mask fade must NOT satisfy it (wave-27 finding).
    const a1 = geo.visibleCount === 6;
    // A2: real taps on every visible chip
    const badTaps = [];
    for (const c of geo.chips.filter((x) => x.visible)) {
      // the rail auto-closes ~220ms after a selection, so re-open it before every tap
      const open = await page.evaluate(() => Boolean(document.querySelector(".mobile-top-bar.speed-open")));
      if (!open) {
        await page.mouse.click(bc.x, bc.y);
        await page.waitForTimeout(400);
      }
      const pos = await page.evaluate((v) => { const el = document.querySelector(`.reader-mobile-speed-rate[data-speed="${v}"]`); const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, c.v);
      const before = await page.evaluate(() => ({ cp: Boolean(document.querySelector(".cp-backdrop.is-open")), set: Boolean(document.querySelector(".gill-settings-overlay.is-open, .toc-overlay.is-open")) }));
      await page.mouse.click(pos.x, pos.y);
      await page.waitForTimeout(350);
      const after = await page.evaluate(() => ({ cp: Boolean(document.querySelector(".cp-backdrop.is-open")), set: Boolean(document.querySelector(".gill-settings-overlay.is-open, .toc-overlay.is-open")), chip: (document.querySelector(".reader-mobile-speed-chip") || {}).textContent }));
      if (after.cp !== before.cp || after.set !== before.set || !String(after.chip || "").includes(String(c.v))) badTaps.push({ v: c.v, after });
    }
    results.push({ engine: name, width, visibleCount: geo.visibleCount, clipped, mask: geo.mask, badTaps, ok: a1 && badTaps.length === 0 });
    await ctx.close();
  }
  await browser.close();
}
finish(results);
