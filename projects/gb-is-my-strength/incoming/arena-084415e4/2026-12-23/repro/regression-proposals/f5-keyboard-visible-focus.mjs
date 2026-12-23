#!/usr/bin/env node
// Proposed regression test for F5 (matrix row GBS-READER-SPEED-KEYBOARD-MOBILE-BROKEN-AND-INVISIBLE-FOCUS).
// Graft into: scripts/reader-controls-a11y-browser-contract.mjs (checks -11/-14/-15 family).
// Assertions (FORENSICS-W27 §2 F5 proposal, corrected by wave-28 §1 self-correction):
//  C1 Enter on the speed badge moves focus INTO the radiogroup (a rate chip), not leaving it on the badge.
//  C2 Arrow/Home/End navigation scrolls the focused chip INTO the rail's visible clip box.
//  C3 keyboard focus on .gterm / .heading-anchor has a VISIBLE indicator — any of: outline >=2px solid,
//     or a box-shadow glow, or a non-transparent background tint (settled 350ms after Tab). NOTE:
//     outline alone must NOT be asserted — both controls use outline:none by design (css/site.css).
import { BASE, GILL, launchBoth, newPage, gotoSettled, finish } from "./_harness.mjs";
const results = [];
for (const [name, browser, err] of await launchBoth()) {
  if (!browser) { results.push({ engine: name, ok: true, note: "not run: " + err }); continue; }
  for (const theme of ["light", "dark"]) {
    const { ctx, page } = await newPage(browser, { width: 390, height: 844 }, theme);
    await gotoSettled(page, BASE + GILL);
    // C1: Enter on badge -> focus into group
    await page.evaluate(() => document.querySelector(".reader-mobile-speed-badge").focus());
    await page.keyboard.press("Enter");
    await page.waitForTimeout(400);
    const c1 = await page.evaluate(() => ({ activeIsChip: !!(document.activeElement.getAttribute && document.activeElement.getAttribute("role") === "radio"), activeCls: String(document.activeElement.className || "").slice(0, 50) }));
    // C2: navigate to the last chip; focused chip must be inside the visible rail box
    await page.keyboard.press("End");
    await page.waitForTimeout(300);
    const c2 = await page.evaluate(() => {
      const a = document.activeElement, r = a.getBoundingClientRect();
      const rail = document.querySelector(".reader-mobile-speedrail").getBoundingClientRect();
      return { activeVal: a.getAttribute("data-speed"), centerInRailBox: (r.x + r.width / 2) >= rail.x && (r.x + r.width / 2) <= rail.right, focusX: +r.x.toFixed(1), railRight: +rail.right.toFixed(1) };
    });
    // C3: visible focus indicator on gterm / heading-anchor (desktop walk, settled)
    await ctx.close();
    const { ctx: ctx2, page: page2 } = await newPage(browser, { width: 1366, height: 900 }, theme);
    await gotoSettled(page2, BASE + GILL, 2500);
    await page2.evaluate(() => { window.scrollTo(0, 0); document.body.focus(); });
    const seen = {};
    for (let i = 0; i < 300 && (seen.anchor === undefined || seen.gterm === undefined); i++) {
      await page2.keyboard.press("Tab");
      await page2.waitForTimeout(350);
      const f = await page2.evaluate(() => {
        const a = document.activeElement;
        const isAnchor = a.matches && a.matches(".heading-anchor");
        const isGterm = a.matches && a.matches("span.gterm");
        if (!isAnchor && !isGterm) return null;
        const cs = getComputedStyle(a);
        const tint = cs.backgroundColor && !/rgba\(0, 0, 0, 0\)/.test(cs.backgroundColor) && cs.backgroundColor !== "transparent";
        const glow = cs.boxShadow && cs.boxShadow !== "none";
        const ring = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2;
        return { which: isAnchor ? "anchor" : "gterm", visibleIndicator: Boolean(ring || glow || tint), opacity: cs.opacity, boxShadow: cs.boxShadow.slice(0, 60), backgroundColor: cs.backgroundColor.slice(0, 60) };
      });
      if (f && seen[f.which] === undefined) seen[f.which] = f;
    }
    const c3 = { anchor: seen.anchor || null, gterm: seen.gterm || null };
    const c3ok = (!c3.anchor || c3.anchor.visibleIndicator) && (!c3.gterm || c3.gterm.visibleIndicator) && (c3.anchor || c3.gterm);
    results.push({ engine: name, theme, c1, c2, c3, ok: c1.activeIsChip && c2.centerInRailBox && c3ok });
    await ctx2.close();
  }
  await browser.close();
}
finish(results);
