import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const base = "http://127.0.0.1:8090";
const routes = [
  "/articles/dzhon-gill-chast-1-chelovek/",
  "/articles/dzhon-gill-spravochnik/",
  "/baptisty-rossii/noch-na-kure/",
  "/baptisty-rossii/dva-sezda-1884/",
  "/baptisty-rossii/",
  "/nagornaya/chast-2/",
  "/articles/novoe-serdce/",
  "/articles/sovest-vnutrenniy-sud/",
  "/karty/avraam/",
  "/map/",
];
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36" });
  for (const r of routes) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(String(e).slice(0,200)));
    await page.goto(base + r, { waitUntil: "load" });
    await page.waitForTimeout(900);
    const info = await page.evaluate(() => {
      const mq = {
        coarse: matchMedia('(pointer: coarse)').matches,
        fine: matchMedia('(pointer: fine)').matches,
        hoverNone: matchMedia('(hover: none)').matches,
      };
      const q = s => !!document.querySelector(s);
      const vis = el => { if(!el) return false; const r=el.getBoundingClientRect(); const st=getComputedStyle(el); return r.width>0&&r.height>0&&st.visibility!=='hidden'&&st.display!=='none'; };
      const themeCandidates = ['.gb-theme-toggle','[data-fc-action="theme"]','#themeToggle','#hThemeBtn','.gb-fc-theme'].map(s=>{const el=document.querySelector(s); return {s, present:!!el, visible: el?vis(el):false};});
      const cards = [...document.querySelectorAll('.gbs2-next-card[href]')].map(a=>({href:a.getAttribute('href'), text:(a.textContent||'').replace(/\s+/g,' ').trim().slice(0,80)}));
      const rels = [...document.querySelectorAll('a[rel="next"],a[rel="prev"]')].map(a=>({rel:a.getAttribute('rel'),href:a.getAttribute('href')}));
      const swipetip = document.querySelector('.gbs2-swipetip');
      const peek = document.querySelector('.gbs2-peek');
      return {
        mq, bodyClass: document.body.className.slice(0,120),
        ctrl: !!window.GBFloatingCluster || !!document.querySelector('script[src*="floating-cluster-controller.js"]'),
        sitejs: !!document.querySelector('script[src*="js/site.js"]'),
        enh: !!document.querySelector('script[src*="enhancements.js"]'),
        overlayRuntime: !!window.OverlayRuntime,
        themeCandidates,
        cards, rels,
        swipetip: !!swipetip, peek: !!peek,
        partCurrent: [...document.querySelectorAll('.gbs2-parts .gbs2-part')].filter(a=>a.getAttribute('aria-current')==='page').length,
        parts: document.querySelectorAll('.gbs2-parts .gbs2-part').length,
        toc: q('#partTocOverlay'), settings: q('#gillSettingsOverlay'), btoc: q('#btocOverlay'), tocPanel: q('#toc-panel'), tocMobileBtn: q('#mobPartTocBtn'), barSectionBtn: q('#barSectionBtn'),
        gbHlFab: q('#gb-hl-fab'), gbHlPanel: q('#gb-hl-panel'), gbHlHandle: q('#gb-hl-handle'),
        cpBackdrop: q('.cp-backdrop'),
        atlasCanvas: q('#atlasCanvas'), meCanvas: q('.me-canvas'), imgViewer: q('.img-viewer'),
        imgCount: document.querySelectorAll('.article-figure img, .article-img img, .nagornaya-hero-img').length,
        navBottom: q('.mobile-bottom-bar'), navTop: q('.mobile-top-bar'),
      };
    });
    console.log(JSON.stringify({ route: r, errors: errors.slice(0,3), ...info }));
    await page.close();
  }
} finally { await browser.close(); }
