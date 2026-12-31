import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE = "http://localhost:8080";
const ROUTES = ["/svadebnye-torty/", "/"];   // one WITHOUT css/v20-fixes.css, one WITH it
const VH = 844, VW = 390;

const snap = () => ({
  scrollY: Math.round(window.scrollY),
  docElScrollTop: Math.round(document.documentElement.scrollTop),
  bodyScrollTop: Math.round(document.body.scrollTop),
  scrollingElement: document.scrollingElement ? document.scrollingElement.tagName : null,
  seScrollHeight: document.scrollingElement ? document.scrollingElement.scrollHeight : null,
  seClientHeight: document.scrollingElement ? document.scrollingElement.clientHeight : null,
  docHeight: document.documentElement.scrollHeight,
  bodyRectH: Math.round(document.body.getBoundingClientRect().height),
  htmlOvX: getComputedStyle(document.documentElement).overflowX,
  htmlOvY: getComputedStyle(document.documentElement).overflowY,
  bodyOvX: getComputedStyle(document.body).overflowX,
  bodyOvY: getComputedStyle(document.body).overflowY,
  bodyPos: getComputedStyle(document.body).position,
  bodyTop: document.body.style.top || "",
  bodyClass: document.body.className,
  htmlClass: document.documentElement.className,
  lockCount: document.body.dataset.lockCount || null,
  dialogScrollTop: (() => { const d = document.getElementById("mc-consent-dialog"); return d ? Math.round(d.scrollTop) : null; })(),
  dialogScrollable: (() => { const d = document.getElementById("mc-consent-dialog"); return d ? { sh: d.scrollHeight, ch: d.clientHeight, ov: getComputedStyle(d).overflowY } : null; })(),
  overlayOpen: (() => { const o = document.querySelector(".mc-consent-overlay"); return o ? { hidden: o.hidden, isOpen: o.classList.contains("is-open"), pe: getComputedStyle(o).pointerEvents, r: (r => ({x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}))(o.getBoundingClientRect()) } : null; })(),
});

const attribution = () => {
  const hits = [];
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules; } catch (e) { hits.push({ source: sheet.href || "?", error: String(e).slice(0, 60) }); continue; }
    if (!rules) continue;
    const src = sheet.href ? sheet.href.split("/").slice(-2).join("/") : (sheet.ownerNode && sheet.ownerNode.id ? "style#" + sheet.ownerNode.id : "inline<style>");
    const walk = (list, mediaText) => {
      for (const r of list) {
        if (r.cssRules) { walk(r.cssRules, r.media ? r.media.mediaText : mediaText); continue; }
        if (r.selectorText && /mc-consent-open/.test(r.selectorText)) hits.push({ source: src, sel: r.selectorText, css: r.style.cssText, media: mediaText || null });
      }
    };
    walk(rules, null);
  }
  return hits;
};

const out = { anchor: "025b9b2 local _site", question: "CALIPER MC-06: is the consent scroll lock really broken, what mechanism causes it, and does the fix already exist in the codebase?", runs: [] };

for (const route of ROUTES) {
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.removeItem("milovi_analytics_consent_v1"); } catch (e) {} });
  const page = await ctx.newPage();
  const r = { route };
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(2600);

  r.ruleAttribution = await page.evaluate(attribution);
  r.linksV20Fixes = await page.evaluate(() => !!document.querySelector('link[href*="v20-fixes.css"]'));
  r.injectedFallbackStyle = await page.evaluate(() => !!document.getElementById("milovi-consent-fallback"));

  // wheel-event instrumentation
  await page.evaluate(() => {
    window.__w = [];
    const id = el => !el ? "?" : (el.id ? "#" + el.id : el.tagName.toLowerCase() + (typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""));
    window.addEventListener("wheel", e => { window.__w.push({ phase: "capture", target: id(e.target), dy: Math.round(e.deltaY), dp: e.defaultPrevented }); }, true);
    window.addEventListener("wheel", e => { const last = window.__w[window.__w.length - 1]; if (last) { last.dpAfter = e.defaultPrevented; last.passive = !e.cancelable; } }, false);
  });

  r.baseline = await page.evaluate(snap);

  // ---- wheel at three points ----
  const wheel = async (label, x, y, dy) => {
    const before = await page.evaluate(() => Math.round(window.scrollY));
    const dTop = await page.evaluate(() => { const d = document.getElementById("mc-consent-dialog"); return d ? Math.round(d.scrollTop) : null; });
    await page.mouse.move(x, y);
    await page.mouse.wheel(0, dy);
    await page.waitForTimeout(350);
    const after = await page.evaluate(() => Math.round(window.scrollY));
    const dTop2 = await page.evaluate(() => { const d = document.getElementById("mc-consent-dialog"); return d ? Math.round(d.scrollTop) : null; });
    const ev = await page.evaluate(() => { const e = window.__w.splice(0, window.__w.length); return e; });
    return { label, x, y, dy, scrollYBefore: before, scrollYAfter: after, delta: after - before, dialogScrollTopBefore: dTop, dialogScrollTopAfter: dTop2, dialogDelta: (dTop === null || dTop2 === null) ? null : dTop2 - dTop, events: ev.slice(0, 2) };
  };
  const dr = await page.evaluate(() => { const d = document.getElementById("mc-consent-dialog"); if (!d) return null; const r = d.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), cx: Math.round(r.x + r.width / 2), cy: Math.round(r.y + r.height / 2) }; });
  r.dialogRect = dr;
  r.wheel = [];
  if (dr) r.wheel.push(await wheel("inside dialog", dr.cx, Math.min(dr.cy, VH - 8), 500));
  r.wheel.push(await wheel("over overlay, top-left (outside dialog)", 18, 18, 500));
  r.wheel.push(await wheel("over overlay, bottom edge", 18, VH - 12, 500));

  // ---- keyboard ----
  const key = async (label, k, times) => {
    const before = await page.evaluate(() => Math.round(window.scrollY));
    const ae = await page.evaluate(() => document.activeElement ? (document.activeElement.id ? "#" + document.activeElement.id : document.activeElement.tagName.toLowerCase() + (typeof document.activeElement.className === "string" && document.activeElement.className ? "." + document.activeElement.className.trim().split(/\s+/)[0] : "")) : null);
    for (let i = 0; i < times; i++) { await page.keyboard.press(k); await page.waitForTimeout(120); }
    await page.waitForTimeout(250);
    const after = await page.evaluate(() => Math.round(window.scrollY));
    return { label, key: k, times, activeElement: ae, scrollYBefore: before, scrollYAfter: after, delta: after - before };
  };
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  r.keyboard = [];
  r.keyboard.push(await key("PageDown, focus=body", "PageDown", 1));
  r.keyboard.push(await key("ArrowDown x3", "ArrowDown", 3));
  r.keyboard.push(await key("Space", "Space", 1));

  // ---- programmatic scroll ----
  r.programmatic = await page.evaluate(() => {
    const b = Math.round(window.scrollY);
    window.scrollTo(0, 500); void document.documentElement.offsetHeight;
    const a1 = Math.round(window.scrollY);
    window.scrollBy(0, 238); void document.documentElement.offsetHeight;
    const a2 = Math.round(window.scrollY);
    document.documentElement.scrollTop = 900; void document.documentElement.offsetHeight;
    const a3 = Math.round(document.documentElement.scrollTop);
    return { before: b, afterScrollTo500: a1, afterScrollBy238: a2, afterDocElScrollTop900: a3 };
  });

  // ---- counterfactual A: remove the body class (isolate cause) ----
  r.cfA_removeBodyClass = await page.evaluate(async () => {
    const before = { ...window.__snap ? {} : {} };
    document.body.classList.remove("mc-consent-open");
    void document.body.offsetHeight;
    window.scrollTo(0, 0); void document.body.offsetHeight;
    return { bodyOvY: getComputedStyle(document.body).overflowY, scrollY: Math.round(window.scrollY) };
  });
  r.cfA_wheel = await wheel("after removing body.mc-consent-open", 18, VH - 12, 500);
  await page.evaluate(() => document.body.classList.add("mc-consent-open"));
  await page.waitForTimeout(150);

  // ---- counterfactual B: CALIPER fix variant "html overflow hidden" ----
  const yB = await page.evaluate(() => { window.scrollTo(0, 400); return Math.round(window.scrollY); });
  r.cfB_htmlOverflowHidden = await page.evaluate((y0) => {
    const before = Math.round(window.scrollY);
    document.documentElement.style.overflow = "hidden";
    void document.documentElement.offsetHeight;
    const afterSet = Math.round(window.scrollY);
    return { scrollYBefore: before, scrollYImmediatelyAfter: afterSet, collapsed: before !== afterSet, docHeight: document.documentElement.scrollHeight };
  }, yB);
  r.cfB_wheel = await wheel("with html{overflow:hidden} inline", 18, VH - 12, 500);
  await page.evaluate(() => { document.documentElement.style.overflow = ""; });
  await page.waitForTimeout(250);
  r.cfB_afterRestore = await page.evaluate(() => ({ scrollY: Math.round(window.scrollY) }));

  // ---- counterfactual C: the EXISTING primitive window.lockBody()/unlockBody() ----
  r.cfC_lockBodyExists = await page.evaluate(() => typeof window.lockBody === "function" && typeof window.unlockBody === "function");
  if (r.cfC_lockBodyExists) {
    await page.evaluate(() => window.scrollTo(0, 738));
    await page.waitForTimeout(200);
    const pre = await page.evaluate(() => Math.round(window.scrollY));
    r.cfC_afterLock = await page.evaluate(() => { window.lockBody(); void document.body.offsetHeight; return { scrollY: Math.round(window.scrollY), bodyPos: getComputedStyle(document.body).position, bodyTop: document.body.style.top, lockCount: document.body.dataset.lockCount, docHeight: document.documentElement.scrollHeight }; });
    r.cfC_wheel = await wheel("with lockBody() active", 18, VH - 12, 500);
    r.cfC_afterUnlock = await page.evaluate(() => { window.unlockBody(); void document.body.offsetHeight; return { scrollY: Math.round(window.scrollY), bodyPos: getComputedStyle(document.body).position, lockCount: document.body.dataset.lockCount }; });
    r.cfC_positionRestored = (r.cfC_afterUnlock.scrollY === pre);
    r.cfC_preLockScrollY = pre;
  }

  // ---- counterfactual D: CALIPER's html.mc-consent-open class variant ----
  r.cfD_htmlClass = await page.evaluate(() => {
    window.scrollTo(0, 500);
    const st = document.createElement("style"); st.id = "anvil-cf-d";
    st.textContent = "html.mc-consent-open{overflow:hidden}";
    document.head.appendChild(st);
    const before = Math.round(window.scrollY);
    document.documentElement.classList.add("mc-consent-open");
    void document.documentElement.offsetHeight;
    const afterSet = Math.round(window.scrollY);
    return { scrollYBefore: before, scrollYAfter: afterSet, collapsed: before !== afterSet, htmlOvY: getComputedStyle(document.documentElement).overflowY };
  });
  r.cfD_wheel = await wheel("with html.mc-consent-open rule", 18, VH - 12, 500);
  await page.evaluate(() => { document.documentElement.classList.remove("mc-consent-open"); const s = document.getElementById("anvil-cf-d"); if (s) s.remove(); });
  await page.waitForTimeout(200);

  // ---- close (Escape) and check position preservation ----
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(200);
  const yBeforeClose = await page.evaluate(() => Math.round(window.scrollY));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  r.afterEscape = await page.evaluate((y0) => ({ scrollY: Math.round(window.scrollY), yBeforeClose: y0, bodyClass: document.body.className, overlayHidden: (o => o ? o.hidden : null)(document.querySelector(".mc-consent-overlay")) }), yBeforeClose);
  r.afterEscapeWheel = await wheel("after Escape (dialog closed)", 18, VH - 12, 500);

  // ---- coverage / hit-testing ----
  r.coverage = await page.evaluate(() => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const o = document.querySelector(".mc-consent-overlay"), d = document.getElementById("mc-consent-dialog");
    const or = o ? o.getBoundingClientRect() : null, dr = d ? d.getBoundingClientRect() : null;
    const id = el => !el ? "?" : (el.id ? "#" + el.id : el.tagName.toLowerCase() + (typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""));
    const pts = {};
    for (const frac of [0.1, 0.4, 0.9]) pts["y" + Math.round(frac * 100)] = id(document.elementFromPoint(Math.round(vw / 2), Math.round(vh * frac)));
    return { viewport: { w: vw, h: vh }, overlay: or ? { w: Math.round(or.width), h: Math.round(or.height), areaPct: +(or.width * or.height / (vw * vh) * 100).toFixed(1) } : null,
             dialog: dr ? { w: Math.round(dr.width), h: Math.round(dr.height), areaPct: +(dr.width * dr.height / (vw * vh) * 100).toFixed(1), visiblePctOfViewportH: +(dr.height / vh * 100).toFixed(1) } : null,
             elementFromPointCenterColumn: pts,
             ariaModal: d ? d.getAttribute("aria-modal") : null, role: d ? d.getAttribute("role") : null };
  });

  out.runs.push(r);
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
