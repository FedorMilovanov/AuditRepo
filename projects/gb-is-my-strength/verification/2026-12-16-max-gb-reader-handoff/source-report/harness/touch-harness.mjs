import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://127.0.0.1:8090";
const OUT = "/tmp/touch-evidence";
const UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36";

const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });

const results = {};
function log(name, obj) {
  results[name] = obj;
  console.log("###", name, JSON.stringify(obj).slice(0, 900));
}

async function makeCtx(viewport, touch = true) {
  return browser.newContext({
    viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: 2,
    userAgent: UA, serviceWorkers: "block", reducedMotion: "reduce",
  });
}

// Real CDP touch swipe: touchStart -> moves -> touchEnd
async function cdpSwipe(page, x0, y0, x1, y1, steps = 10, holdBeforeEnd = 0) {
  const client = await page.context().newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y: y0, id: 1 }] });
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, id: 1 }] });
    await page.waitForTimeout(12);
  }
  if (holdBeforeEnd) await page.waitForTimeout(holdBeforeEnd);
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await client.detach().catch(() => {});
}

async function cdpTap(page, x, y) {
  const client = await page.context().newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1 }] });
  await page.waitForTimeout(30);
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await client.detach().catch(() => {});
}

async function openPage(ctx, route) {
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(String(e).slice(0, 200)));
  await page.goto(BASE + route, { waitUntil: "load" });
  await page.waitForTimeout(700);
  return { page, errors };
}

async function scrollTo(page, y) {
  await page.evaluate(y => window.scrollTo(0, y), y);
  await page.waitForTimeout(150);
}

// ---------- 1. Gill swipe-to-navigate ----------
async function testGillSwipe() {
  const ctx = await makeCtx({ width: 390, height: 844 });
  const out = {};
  try {
    // A: /articles/dzhon-gill-chast-1-chelovek/ - swipe left (next) & right (prev)
    const { page, errors } = await openPage(ctx, "/articles/dzhon-gill-chast-1-chelovek/");
    out.oldKeyBefore = await page.evaluate(() => localStorage.getItem("gb:swipe-nav-tip-seen"));
    await page.evaluate(() => localStorage.removeItem("gb:swipe-nav-tip-seen"));
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(700);
    // find text paragraph point in content
    const pt = await page.evaluate(() => {
      const el = document.querySelector('article p, main p');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: Math.max(120, r.top + 20) };
    });
    out.pt = pt;
    // swipe left = next
    await scrollTo(page, 400);
    const pt2 = await page.evaluate(() => {
      const el = document.querySelector('article p, main p');
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: Math.min(700, Math.max(140, r.top + 30)) };
    });
    // touchstart via CDP and check peek at intermediate move
    const client = await page.context().newCDPSession(page);
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 300, y: pt2.y, id: 1 }] });
    for (let i = 1; i <= 5; i++) {
      await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 300 - i * 30, y: pt2.y + 1, id: 1 }] });
      await page.waitForTimeout(15);
      if (i === 4) {
        out.peekDuring = await page.evaluate(() => {
          const p = document.querySelector(".gbs2-peek");
          return p ? { cls: p.className, on: p.classList.contains("gbs2-on"), text: (p.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80), var: p.style.getPropertyValue("--gbs2-peek") } : null;
        });
      }
    }
    out.navBefore = page.url();
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(900);
    out.navAfterNext = page.url();
    await client.detach().catch(() => {});
    await page.close();

    // B: prev swipe on chast-1 -> istoricheskiy-kontekst
    const r2 = await openPage(ctx, "/articles/dzhon-gill-chast-1-chelovek/");
    await scrollTo(r2.page, 400);
    const p2 = await r2.page.evaluate(() => {
      const el = document.querySelector('article p, main p');
      const r = el.getBoundingClientRect();
      return { y: Math.min(700, Math.max(140, r.top + 30)) };
    });
    await cdpSwipe(r2.page, 90, p2.y, 320, p2.y, 10);
    await r2.page.waitForTimeout(900);
    out.navAfterPrev = r2.page.url();
    await r2.page.close();

    // C: tip creation + TIP_KEY written before display
    const r3 = await openPage(ctx, "/articles/dzhon-gill-chast-1-chelovek/");
    await r3.page.evaluate(() => localStorage.removeItem("gb:swipe-nav-tip-seen"));
    await r3.page.reload({ waitUntil: "load" });
    await r3.page.waitForTimeout(500);
    out.tipKeyAt500 = await r3.page.evaluate(() => localStorage.getItem("gb:swipe-nav-tip-seen"));
    out.tipAt1000 = await r3.page.evaluate(() => !!document.querySelector(".gbs2-swipetip"));
    await r3.page.waitForTimeout(3400);
    out.tipKeyAt4000 = await r3.page.evaluate(() => localStorage.getItem("gb:swipe-nav-tip-seen"));
    out.tipAt4000 = await r3.page.evaluate(() => { const t = document.querySelector(".gbs2-swipetip"); return t ? { on: t.classList.contains("gbs2-on"), text: t.textContent.trim() } : null; });
    await r3.page.screenshot({ path: path.join(OUT, "gill-swipe-tip.png") });
    // check after sheet open before 2400ms whether tip dismissed and key still set
    await r3.page.close();

    // D: tip suppressed by sheet-open at 2400ms but key already set
    const r4 = await openPage(ctx, "/articles/dzhon-gill-chast-1-chelovek/");
    await r4.page.evaluate(() => localStorage.removeItem("gb:swipe-nav-tip-seen"));
    await r4.page.reload({ waitUntil: "load" });
    await r4.page.waitForTimeout(300);
    await r4.page.evaluate(() => { const b = document.getElementById("mobSettingsBtn"); b && b.click(); });
    await r4.page.waitForTimeout(2600);
    out.tipWhileSheetOpen = await r4.page.evaluate(() => !!document.querySelector(".gbs2-swipetip"));
    out.tipKeyAfterSheetOpen = await r4.page.evaluate(() => localStorage.getItem("gb:swipe-nav-tip-seen"));
    await r4.page.close();

    // E: swipe while sheet open must not navigate; swipe inside hmsheet? (Gill: toc-overlay is-open)
    const r5 = await openPage(ctx, "/articles/dzhon-gill-chast-1-chelovek/");
    await scrollTo(r5.page, 400);
    await r5.page.evaluate(() => { const b = document.getElementById("mobPartTocBtn"); b && b.click(); });
    await r5.page.waitForTimeout(500);
    out.tocOpen = await r5.page.evaluate(() => !!document.querySelector(".toc-overlay.is-open"));
    const sy = 400;
    await cdpSwipe(r5.page, 300, sy, 60, sy, 10);
    await r5.page.waitForTimeout(700);
    out.navAfterSwipeWithTocOpen = r5.page.url();
    await r5.page.close();
    out.errors = errors;
  } finally { await ctx.close(); }
  return out;
}

// ---------- 2. Nagornaya swipe-nav dead ----------
async function testNagornayaSwipe() {
  const ctx = await makeCtx({ width: 390, height: 844 });
  const out = {};
  try {
    const { page, errors } = await openPage(ctx, "/nagornaya/chast-2/");
    await scrollTo(page, 500);
    out.url0 = page.url();
    out.rels = await page.evaluate(() => ({
      headNext: !!document.querySelector('link[rel="next"]'), headPrev: !!document.querySelector('link[rel="prev"]'),
      anchorNext: !!document.querySelector('a[rel="next"]'), anchorPrev: !!document.querySelector('a[rel="prev"]'),
      card: !!document.querySelector('.gbs2-next-card[href]'),
      gbsWorld: document.body.classList.contains('gbs-world'),
      enhLoaded: !!Array.from(document.scripts).find(s => /enhancements\.js/.test(s.src)),
    }));
    const y = await page.evaluate(() => { const el = document.querySelector("main p"); const r = el.getBoundingClientRect(); return Math.min(650, Math.max(150, r.top + 30)); });
    // swipe left 300->60
    const client = await page.context().newCDPSession(page);
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 300, y, id: 1 }] });
    for (let i = 1; i <= 6; i++) { await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 300 - i * 40, y, id: 1 }] }); await page.waitForTimeout(12); }
    out.peekMid = await page.evaluate(() => !!document.querySelector(".gbs2-peek, .gbs2-swipetip"));
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(800);
    out.urlAfterLeftSwipe = page.url();
    // swipe right 60->320
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 60, y, id: 1 }] });
    for (let i = 1; i <= 6; i++) { await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 60 + i * 43, y, id: 1 }] }); await page.waitForTimeout(12); }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(800);
    out.urlAfterRightSwipe = page.url();
    await client.detach().catch(() => {});
    out.tip = await page.evaluate(() => !!document.querySelector(".gbs2-swipetip"));
    await page.close();
    out.errors = errors;
  } finally { await ctx.close(); }
  return out;
}

// ---------- 3. baptisty hub edge swipe ----------
async function testHubEdgeSwipe() {
  const ctx = await makeCtx({ width: 390, height: 844 });
  const out = {};
  try {
    const { page, errors } = await openPage(ctx, "/baptisty-rossii/");
    await page.evaluate(() => window.scrollTo(0, 0));
    out.parts = await page.evaluate(() => {
      const parts = [...document.querySelectorAll(".gbs2-parts .gbs2-part")];
      return { count: parts.length, cur: parts.filter(a => a.getAttribute("aria-current") === "page").length, firstHref: parts[0]?.getAttribute("href"), secondHref: parts[1]?.getAttribute("href") };
    });
    // Edge swipe from right edge (x=380) to left 60 -> should go "next" = parts[cur+1] where cur=-1 => parts[0] = noch-na-kure
    const y = 400;
    await cdpSwipe(page, 380, y, 70, y, 10);
    await page.waitForTimeout(900);
    out.urlAfterRightEdgeSwipe = page.url();
    await page.close();
    // Left edge swipe from x=10 to 300 -> prev = parts[cur-1] = parts[-2] undefined -> nothing
    const r2 = await openPage(ctx, "/baptisty-rossii/");
    await cdpSwipe(r2.page, 10, 400, 310, 400, 10);
    await r2.page.waitForTimeout(800);
    out.urlAfterLeftEdgeSwipe = r2.page.url();
    await r2.page.close();
    out.errors = errors;
  } finally { await ctx.close(); }
  return out;
}

// ---------- 4. noch-na-kure fake prev card ----------
async function testNochNaKure() {
  const ctx = await makeCtx({ width: 390, height: 844 });
  const out = {};
  try {
    const { page, errors } = await openPage(ctx, "/baptisty-rossii/noch-na-kure/");
    await scrollTo(page, 500);
    const y = await page.evaluate(() => { const el = document.querySelector("article p, main p"); const r = el.getBoundingClientRect(); return Math.min(650, Math.max(150, r.top + 30)); });
    // Right swipe (prev) -> controller resolveSeriesLink prev uses cards where NOT /дальше/i -> first card "Дальше · 2 из 9" is next; second card "Через две главы" is not /дальше/ so prev = "Через две главы" = 1884 (which is actually the NEXT-after-next / forward!)
    out.cards = await page.evaluate(() => [...document.querySelectorAll(".gbs2-next-card[href]")].map(a => ({ href: a.getAttribute("href"), text: a.textContent.replace(/\s+/g, " ").trim().slice(0, 70) })));
    const client = await page.context().newCDPSession(page);
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 80, y, id: 1 }] });
    for (let i = 1; i <= 7; i++) { await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 80 + i * 40, y, id: 1 }] }); await page.waitForTimeout(12); }
    out.peekDuring = await page.evaluate(() => { const p = document.querySelector(".gbs2-peek"); return p ? (p.textContent || "").replace(/\s+/g, " ").trim().slice(0, 90) : null; });
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(900);
    out.urlAfterPrevSwipe = page.url();
    await client.detach().catch(() => {});
    await page.close();
    // now left swipe next
    const r2 = await openPage(ctx, "/baptisty-rossii/noch-na-kure/");
    await scrollTo(r2.page, 500);
    const y2 = await r2.page.evaluate(() => { const el = document.querySelector("article p, main p"); const r = el.getBoundingClientRect(); return Math.min(650, Math.max(150, r.top + 30)); });
    await cdpSwipe(r2.page, 320, y2, 60, y2, 10);
    await r2.page.waitForTimeout(900);
    out.urlAfterNextSwipe = r2.page.url();
    await r2.page.close();
    out.errors = errors;
  } finally { await ctx.close(); }
  return out;
}

// ---------- 5. sheet swipe-down close: toc, settings, btoc ----------
async function testSheetSwipe() {
  const ctx = await makeCtx({ width: 390, height: 844 });
  const out = {};
  try {
    // Gill part TOC
    const g = await openPage(ctx, "/articles/dzhon-gill-chast-1-chelovek/");
    await g.page.evaluate(() => document.getElementById("mobPartTocBtn").click());
    await g.page.waitForTimeout(500);
    out.gillTocOpenBefore = await g.page.evaluate(() => document.querySelector(".toc-overlay.is-open") ? document.querySelector(".toc-overlay.is-open").id : null);
    const sheetBox = await g.page.evaluate(() => { const s = document.querySelector(".toc-overlay.is-open .toc-sheet"); if (!s) return null; const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 30, h: r.height }; });
    out.gillSheetBox = sheetBox;
    if (sheetBox) {
      await cdpSwipe(g.page, sheetBox.x, sheetBox.y, sheetBox.x, sheetBox.y + 140, 10);
      await g.page.waitForTimeout(500);
    }
    out.gillTocOpenAfter = await g.page.evaluate(() => !!document.querySelector(".toc-overlay.is-open"));
    await g.page.close();

    // Gill settings sheet
    const s = await openPage(ctx, "/articles/dzhon-gill-chast-1-chelovek/");
    await s.page.evaluate(() => document.getElementById("mobSettingsBtn").click());
    await s.page.waitForTimeout(500);
    out.gillSettingsOpenBefore = await s.page.evaluate(() => document.getElementById("gillSettingsOverlay").classList.contains("is-open"));
    const sb = await s.page.evaluate(() => { const sh = document.querySelector(".toc-overlay.is-open .toc-sheet"); if (!sh) return null; const r = sh.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 30 }; });
    out.gillSettingsBox = sb;
    if (sb) { await cdpSwipe(s.page, sb.x, sb.y, sb.x, sb.y + 140, 10); await s.page.waitForTimeout(500); }
    out.gillSettingsOpenAfter = await s.page.evaluate(() => document.getElementById("gillSettingsOverlay").classList.contains("is-open"));
    await s.page.close();

    // Hermenevtika hmsheet
    const h = await openPage(ctx, "/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/");
    await h.page.evaluate(() => document.getElementById("hmSettingsBtn").click());
    await h.page.waitForTimeout(500);
    out.hmOpenBefore = await h.page.evaluate(() => document.getElementById("hmSettings").classList.contains("is-open"));
    const hb = await h.page.evaluate(() => { const sh = document.querySelector(".hmsheet.is-open .hmsheet-panel"); if (!sh) return null; const r = sh.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 30 }; });
    out.hmBox = hb;
    if (hb) { await cdpSwipe(h.page, hb.x, hb.y, hb.x, hb.y + 140, 10); await h.page.waitForTimeout(600); }
    out.hmOpenAfter = await h.page.evaluate(() => document.getElementById("hmSettings").classList.contains("is-open"));
    await h.page.close();

    // Nagornaya btoc
    const n = await openPage(ctx, "/nagornaya/chast-2/");
    await n.page.evaluate(() => document.getElementById("barSectionBtn").click());
    await n.page.waitForTimeout(500);
    out.btocOpenBefore = await n.page.evaluate(() => document.getElementById("btocOverlay").classList.contains("open"));
    const nb = await n.page.evaluate(() => { const sh = document.getElementById("btocPanel"); if (!sh) return null; const r = sh.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 30 }; });
    out.btocBox = nb;
    if (nb) { await cdpSwipe(n.page, nb.x, nb.y, nb.x, nb.y + 140, 10); await n.page.waitForTimeout(600); }
    out.btocOpenAfter = await n.page.evaluate(() => document.getElementById("btocOverlay").classList.contains("open"));
    await n.page.screenshot({ path: path.join(OUT, "nagornaya-btoc-after-swipe.png") });
    await n.page.close();
  } finally { await ctx.close(); }
  return out;
}

// ---------- 6. library panel drag (#gb-hl-handle) ----------
async function testLibraryDrag() {
  const ctx = await makeCtx({ width: 390, height: 844 });
  const out = {};
  try {
    const { page, errors } = await openPage(ctx, "/articles/dzhon-gill-chast-1-chelovek/");
    const fabSel = await page.evaluate(() => {
      const fab = document.querySelector("#gb-hl-fab");
      if (!fab) return null;
      const r = fab.getBoundingClientRect();
      return { id: fab.id, cls: fab.className, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
    });
    out.fab = fabSel;
    if (fabSel) {
      // tap fab via CDP
      await cdpTap(page, fabSel.x, fabSel.y);
      await page.waitForTimeout(600);
    }
    out.open1 = await page.evaluate(() => !!document.querySelector("#gb-hl-backdrop.is-open"));
    out.panelInfo = await page.evaluate(() => {
      const p = document.querySelector("#gb-hl-panel"); const h = document.querySelector("#gb-hl-handle");
      if (!p) return null;
      const pr = p.getBoundingClientRect(); const hr = h ? h.getBoundingClientRect() : null;
      return { panel: { top: pr.top, h: pr.height }, handle: h ? { exists: true, top: hr.top, x: hr.left + hr.width / 2, y: hr.top + hr.height / 2, w: hr.width, h: hr.height, display: getComputedStyle(h).display } : null };
    });
    if (out.panelInfo && out.panelInfo.handle) {
      const hx = out.panelInfo.handle.x, hy = out.panelInfo.handle.y;
      const beforeTop = out.panelInfo.panel.top;
      // drag handle down 200px
      const client = await page.context().newCDPSession(page);
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: hx, y: hy, id: 1 }] });
      for (let i = 1; i <= 10; i++) { await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: hx, y: hy + i * 20, id: 1 }] }); await page.waitForTimeout(12); }
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(400);
      out.afterDrag = await page.evaluate(() => {
        const p = document.querySelector("#gb-hl-panel"); const b = document.querySelector("#gb-hl-backdrop");
        return { panelTop: p.getBoundingClientRect().top, isOpen: b.classList.contains("is-open"), inlineTransform: p.style.transform, computedTransform: getComputedStyle(p).transform };
      });
      out.beforeTop = beforeTop;
      await client.detach().catch(() => {});
    }
    // also check pointer/touch listeners on handle via getEventListeners? not available; test swipe on panel header area instead
    await page.screenshot({ path: path.join(OUT, "library-panel.png") });
    // close via backdrop click and check Esc
    await page.close();
    out.errors = errors;
  } finally { await ctx.close(); }
  return out;
}

// ---------- 7. chrome tap-toggle (Gill) ----------
async function testChromeTapToggle() {
  const ctx = await makeCtx({ width: 390, height: 844 });
  const out = {};
  try {
    const { page, errors } = await openPage(ctx, "/articles/dzhon-gill-chast-1-chelovek/");
    await scrollTo(page, 1200);
    out.barStateAt1200 = await page.evaluate(() => {
      const top = document.querySelector(".mobile-top-bar[data-gill-mobile-bar]");
      const world = document.querySelector(".gbs2-world[data-gill-v16]");
      const world2 = document.querySelector(".gbs2-world");
      const body = document.body;
      return { topHidden: top ? top.classList.contains("gbs2-tbhidden") : null, worldHidden: world ? world.classList.contains("gbs2-tbhidden") : null, bodyHidden: body.classList.contains("gbs2-tbhidden"), topCls: top ? top.className : null };
    });
    // scroll down a bit more to trigger auto-hide
    await page.evaluate(() => window.scrollTo(0, window.scrollY + 400));
    await page.waitForTimeout(400);
    out.barStateAfterScrollDown = await page.evaluate(() => {
      const top = document.querySelector(".mobile-top-bar[data-gill-mobile-bar]");
      const world = document.querySelector(".gbs2-world");
      return { topCls: top ? top.className : null, worldCls: world ? world.className : null };
    });
    // tap on empty article area and see if bar toggles
    const y = await page.evaluate(() => { const el = document.querySelector("article p, main p"); const r = el.getBoundingClientRect(); return Math.min(600, Math.max(150, r.top + 20)); });
    out.tapPoint = y;
    await cdpTap(page, 195, y);
    await page.waitForTimeout(400);
    out.barAfterTap = await page.evaluate(() => {
      const top = document.querySelector(".mobile-top-bar[data-gill-mobile-bar]");
      return { topCls: top ? top.className : null };
    });
    await page.screenshot({ path: path.join(OUT, "gill-chrome-after-tap.png") });
    await page.close();
    out.errors = errors;
  } finally { await ctx.close(); }
  return out;
}

// ---------- 8. image viewer pinch/swipe ----------
async function testImageViewer() {
  const ctx = await makeCtx({ width: 390, height: 844 });
  const out = {};
  try {
    const { page, errors } = await openPage(ctx, "/articles/dzhon-gill-chast-1-chelovek/");
    const img = await page.evaluate(() => {
      const el = document.querySelector(".article-figure img, .article-img img, .nagornaya-hero-img");
      if (!el) return null;
      el.scrollIntoView({ block: "center" });
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, natural: el.naturalWidth };
    });
    out.img = img;
    if (img) {
      await page.waitForTimeout(300);
      await cdpTap(page, img.x, img.y);
      await page.waitForTimeout(500);
      out.viewerOpen = await page.evaluate(() => { const v = document.querySelector(".img-viewer"); return v ? { open: v.classList.contains("is-open"), imgW: v.querySelector("img").getBoundingClientRect().width } : null; });
      // try swipe down to dismiss
      await cdpSwipe(page, 195, 300, 195, 650, 10);
      await page.waitForTimeout(400);
      out.afterSwipeDown = await page.evaluate(() => { const v = document.querySelector(".img-viewer"); return v ? v.classList.contains("is-open") : null; });
      // try pinch (two touch points) via CDP
      const client = await page.context().newCDPSession(page);
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 150, y: 420, id: 1 }, { x: 240, y: 420, id: 2 }] });
      for (let i = 1; i <= 6; i++) { await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 150 - i * 12, y: 420, id: 1 }, { x: 240 + i * 12, y: 420, id: 2 }] }); await page.waitForTimeout(15); }
      out.duringPinch = await page.evaluate(() => { const im = document.querySelector(".img-viewer__image"); return im ? { transform: im.style.transform || getComputedStyle(im).transform, w: im.getBoundingClientRect().width } : null; });
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await client.detach().catch(() => {});
      await page.waitForTimeout(200);
      out.afterPinch = await page.evaluate(() => { const im = document.querySelector(".img-viewer__image"); return im ? { w: im.getBoundingClientRect().width, transform: getComputedStyle(im).transform } : null; });
      await page.screenshot({ path: path.join(OUT, "img-viewer.png") });
    }
    await page.close();
    out.errors = errors;
  } finally { await ctx.close(); }
  return out;
}

// ---------- 9. map + atlas touch ----------
async function testMapAtlas() {
  const ctx = await makeCtx({ width: 390, height: 844 });
  const out = {};
  try {
    // karty avraam map-engine pinch/tap/zoom
    const { page } = await openPage(ctx, "/karty/avraam/");
    await page.waitForTimeout(1200);
    out.map = await page.evaluate(() => {
      const c = document.querySelector(".me-canvas");
      if (!c) return null;
      const cs = getComputedStyle(c);
      return { touchAction: cs.touchAction, w: c.getBoundingClientRect().width, h: c.getBoundingClientRect().height, markers: document.querySelectorAll("[data-place-id]").length };
    });
    // pinch on map canvas via CDP
    if (out.map) {
      const cx = 195, cy = 420;
      const client = await page.context().newCDPSession(page);
      const vb0 = await page.evaluate(() => { const c = document.querySelector(".me-canvas"); const s = document.querySelector(".me-canvas svg"); return { viewBox: s ? s.getAttribute("viewBox") : null }; });
      out.vb0 = vb0;
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: cx - 40, y: cy, id: 1 }, { x: cx + 40, y: cy, id: 2 }] });
      for (let i = 1; i <= 6; i++) { await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: cx - 40 - i * 10, y: cy, id: 1 }, { x: cx + 40 + i * 10, y: cy, id: 2 }] }); await page.waitForTimeout(15); }
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(300);
      out.vbAfterPinch = await page.evaluate(() => { const s = document.querySelector(".me-canvas svg"); return s ? s.getAttribute("viewBox") : null; });
      await client.detach().catch(() => {});
    }
    await page.screenshot({ path: path.join(OUT, "map-avraam.png") });
    await page.close();

    // atlas /map/
    const a = await openPage(ctx, "/map/");
    await a.page.waitForTimeout(1000);
    out.atlas = await a.page.evaluate(() => {
      const s = document.getElementById("atlasCanvas");
      if (!s) return null;
      const cs = getComputedStyle(s);
      return { touchAction: cs.touchAction, viewBox: s.getAttribute("viewBox"), nodes: document.querySelectorAll(".atlas-node").length };
    });
    if (out.atlas) {
      const client = await a.page.context().newCDPSession(a.page);
      const r = await a.page.evaluate(() => { const s = document.getElementById("atlasCanvas"); const b = s.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
      // pinch out
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: r.x - 40, y: r.y, id: 1 }, { x: r.x + 40, y: r.y, id: 2 }] });
      for (let i = 1; i <= 6; i++) { await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: r.x - 40 - i * 12, y: r.y, id: 1 }, { x: r.x + 40 + i * 12, y: r.y, id: 2 }] }); await a.page.waitForTimeout(15); }
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await a.page.waitForTimeout(300);
      out.atlasAfterPinch = await a.page.evaluate(() => { const s = document.getElementById("atlasCanvas"); return s ? s.getAttribute("viewBox") : null; });
      // pan with single touch
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: r.x, y: r.y, id: 3 }] });
      for (let i = 1; i <= 5; i++) { await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: r.x - i * 10, y: r.y, id: 3 }] }); await a.page.waitForTimeout(15); }
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await a.page.waitForTimeout(200);
      out.atlasAfterPan = await a.page.evaluate(() => { const s = document.getElementById("atlasCanvas"); return s ? s.getAttribute("viewBox") : null; });
      await client.detach().catch(() => {});
    }
    await a.page.screenshot({ path: path.join(OUT, "atlas-map.png") });
    await a.page.close();
  } finally { await ctx.close(); }
  return out;
}

// ---------- 10. landscape map panel mode (MAP-P1-19) & hub map ----------
async function testLandscapeMap() {
  const ctx = await makeCtx({ width: 844, height: 390 });
  const out = {};
  try {
    const { page } = await openPage(ctx, "/karty/avraam/");
    await page.waitForTimeout(1200);
    out.landscape = await page.evaluate(() => {
      const panel = document.querySelector(".me-panel");
      if (!panel) return null;
      const r = panel.getBoundingClientRect();
      const cs = getComputedStyle(panel);
      return { top: r.top, h: r.height, w: r.width, left: r.left, right: r.right, cls: panel.className, position: cs.position, transition: cs.transform };
    });
    await page.screenshot({ path: path.join(OUT, "map-landscape-844x390.png") });
    await page.close();
  } finally { await ctx.close(); }
  return out;
}

// ---------- 11. article table horizontal scroll vs swipe-nav ----------
async function testTableSwipe() {
  const ctx = await makeCtx({ width: 390, height: 844 });
  const out = {};
  try {
    const { page } = await openPage(ctx, "/articles/dzhon-gill-istoricheskiy-kontekst/");
    await page.waitForTimeout(500);
    const t = await page.evaluate(() => {
      const el = document.querySelector(".table-scroll, table");
      if (!el) return null;
      el.scrollIntoView({ block: "center" });
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + Math.min(60, r.height / 2), sw: el.scrollWidth, cw: el.clientWidth, scrollable: el.scrollWidth > el.clientWidth };
    });
    out.table = t;
    await page.waitForTimeout(200);
    if (t && t.scrollable) {
      const before = await page.evaluate(() => { const el = document.querySelector(".table-scroll, table"); return el.scrollLeft; });
      await cdpSwipe(page, 300, t.y, 80, t.y, 10);
      await page.waitForTimeout(500);
      out.afterSwipe = await page.evaluate(() => { const el = document.querySelector(".table-scroll, table"); return { scrollLeft: el.scrollLeft, url: location.href }; });
      out.before = before;
    }
    await page.close();
  } finally { await ctx.close(); }
  return out;
}

// ---------- 12. Hermenevtika quiz launch flow (inline) ----------
async function testQuizLaunch() {
  const ctx = await makeCtx({ width: 390, height: 844 });
  const out = {};
  try {
    const { page } = await openPage(ctx, "/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/");
    const q = await page.evaluate(() => {
      const ph = document.getElementById("quizPlaceholder");
      if (!ph) return null;
      ph.scrollIntoView({ block: "center" });
      const btn = ph.querySelector(".quiz-launch, #quizLaunch");
      if (!btn) return { hasPh: true, hasLaunch: false };
      const r = btn.getBoundingClientRect();
      return { hasPh: true, hasLaunch: true, text: btn.textContent.trim(), x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
    });
    out.quiz = q;
    await page.waitForTimeout(200);
    if (q && q.hasLaunch) {
      await cdpTap(page, q.x, q.y);
      await page.waitForTimeout(400);
      out.afterTap = await page.evaluate(() => {
        const ph = document.getElementById("quizPlaceholder");
        return { launchHidden: ph.querySelector(".quiz-launch")?.hidden, question: (ph.querySelector("#quizQuestion")?.textContent || "").slice(0, 60), options: ph.querySelectorAll(".quiz-option").length, panelHidden: ph.querySelector(".quiz-wrapper")?.hidden };
      });
      await page.screenshot({ path: path.join(OUT, "quiz-inline-herm.png") });
    }
    await page.close();
  } finally { await ctx.close(); }
  return out;
}

// run all
const tests = [
  ["gillSwipe", testGillSwipe],
  ["nagornayaSwipe", testNagornayaSwipe],
  ["hubEdgeSwipe", testHubEdgeSwipe],
  ["nochNaKure", testNochNaKure],
  ["sheetSwipe", testSheetSwipe],
  ["libraryDrag", testLibraryDrag],
  ["chromeTapToggle", testChromeTapToggle],
  ["imageViewer", testImageViewer],
  ["mapAtlas", testMapAtlas],
  ["landscapeMap", testLandscapeMap],
  ["tableSwipe", testTableSwipe],
  ["quizLaunch", testQuizLaunch],
];
for (const [name, fn] of tests) {
  try { log(name, await fn()); }
  catch (e) { log(name, { error: String(e).slice(0, 300) }); }
}
fs.writeFileSync(path.join(OUT, "touch-results.json"), JSON.stringify(results, null, 2));
await browser.close();
console.log("DONE");
