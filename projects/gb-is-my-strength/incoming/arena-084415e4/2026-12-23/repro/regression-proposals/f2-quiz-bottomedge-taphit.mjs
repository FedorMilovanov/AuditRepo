#!/usr/bin/env node
// Proposed regression test for F2 (matrix row GBS-READER-MOBILE-BTOC-COVERS-QUIZ-SUMMARY-AT-BOTTOM-EDGE).
// Graft into: scripts/series-quiz-source-handoff-browser-contract.mjs (or a sibling).
// Assertions (FORENSICS-W27 §2 F2 proposal; wave-28 adds 320x568/360x640 and manual scrolling):
//  B1 at 390x600, 375x667, 320x568: manual scroll (NOT scrollIntoView — html carries
//     scroll-padding-bottom which lifts scrollIntoView above the bar) so the quiz summary's
//     bottom edge sits at the viewport bottom.
//  B2 elementFromPoint at the summary center resolves to the summary (or its descendants),
//     never to .mobile-btoc-section / the fixed bottom bar.
//  B3 a real coordinate tap there opens #gbAnalyticsStudy in place and does not change scrollY.
//  B4 the document's natural end reserves the fixed bar height (flow padding >= bar height).
import { BASE, GILL, launchBoth, newPage, gotoSettled, finish } from "./_harness.mjs";
const results = [];
for (const [name, browser, err] of await launchBoth()) {
  if (!browser) { results.push({ engine: name, ok: true, note: "not run: " + err }); continue; }
  for (const vp of [{ width: 390, height: 600 }, { width: 375, height: 667 }, { width: 320, height: 568 }]) {
    const { ctx, page } = await newPage(browser, vp);
    await gotoSettled(page, BASE + GILL);
    // hardened positioning: the page's own init can reset the first scroll, so loop
    // (scrollIntoView -> manual scrollTo -> scrollingElement) and verify in-view before measuring
    for (let i = 0; i < 5; i++) {
      await page.evaluate(() => {
        const s = document.querySelector("#gbAnalyticsStudy > summary");
        if (!s) return;
        s.scrollIntoView({ block: "center", behavior: "auto" });
        let r = s.getBoundingClientRect();
        if (r.y < 0 || r.bottom > innerHeight) {
          const t0 = window.scrollY + r.y - innerHeight / 2 + r.height / 2;
          window.scrollTo(0, t0);
          if (document.scrollingElement) document.scrollingElement.scrollTop = t0;
          r = s.getBoundingClientRect();
        }
        const target = window.scrollY + r.bottom - window.innerHeight + 2;
        window.scrollTo(0, target);
        if (document.scrollingElement) document.scrollingElement.scrollTop = target;
      });
      await page.waitForTimeout(450);
      const inView = await page.evaluate(() => { const s = document.querySelector("#gbAnalyticsStudy > summary"); if (!s) return false; const r = s.getBoundingClientRect(); return r.y >= 0 && r.bottom <= innerHeight; });
      if (inView) break;
    }
    const g = await page.evaluate(() => {
      const s = document.querySelector("#gbAnalyticsStudy > summary");
      const bar = document.querySelector(".mobile-bottom-bar");
      const btoc = document.querySelector(".mobile-btoc-section");
      if (!s || !bar) return null;
      const r = s.getBoundingClientRect(), br = bar.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      const flowPad = parseFloat(getComputedStyle(document.body).paddingBottom) + parseFloat(getComputedStyle(document.querySelector("main") || document.body).paddingBottom);
      return { inView: r.y >= 0 && r.bottom <= innerHeight, summary: { y: +r.y.toFixed(1), bottom: +r.bottom.toFixed(1) }, barH: +br.height.toFixed(1), flowPad, hitIsSummary: !!(hit && (hit === s || s.contains(hit))), hitIsBtoc: !!(hit && btoc && (hit === btoc || btoc.contains(hit))), hitCls: hit ? String(hit.className || hit.tagName).slice(0, 40) : null };
    });
    if (!g) { results.push({ engine: name, vp, ok: false, why: "quiz summary or bar not found" }); await ctx.close(); continue; }
    let tap = null;
    if (g.inView) {
      const s = g.summary;
      const beforeY = await page.evaluate(() => Math.round(window.scrollY));
      await page.mouse.click(190, (s.y + s.bottom) / 2);
      await page.waitForTimeout(500);
      tap = await page.evaluate((y0) => ({ scrollY: Math.round(window.scrollY), beforeY: y0, quizOpen: Boolean(document.querySelector("#gbAnalyticsStudy[open]")) }), beforeY);
    }
    const ok = g.inView && g.hitIsSummary && !g.hitIsBtoc && tap && tap.quizOpen && Math.abs(tap.scrollY - tap.beforeY) <= 2 && g.flowPad >= g.barH;
    results.push({ engine: name, vp, geometry: g, tap, ok });
    await ctx.close();
  }
  await browser.close();
}
finish(results);
