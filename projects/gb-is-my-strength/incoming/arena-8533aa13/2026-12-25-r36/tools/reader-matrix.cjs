// Wave 38 — surgical Reader matrix (owner directive items 5-6)
// Same route, same commit f35a3c98 (PR #2583 head), same theme (light),
// Chromium vs WebKit at MATCHING widths (never Chromium 320 vs WebKit 390).
const { chromium, webkit } = require('/tmp/webkit-install/node/node_modules/playwright');
const fs = require('fs');
const OUT = '/tmp/gb-reader-audit/out';
fs.mkdirSync(OUT, { recursive: true });
const URL_ = 'http://127.0.0.1:8123/articles/dzhon-gill-chast-2-uchenyi/';
const mobileW = [320, 360, 375, 390, 414, 430];
const desktopW = [1121, 1199, 1200, 1280, 1359, 1360, 1440, 1600, 1920];
const report = { url: URL_, commit: 'f35a3c98 (PR #2583 head)', date: new Date().toISOString(), mobile: [], desktop: [] };

async function probe(page, width, engine) {
  return await page.evaluate((w) => {
    const vis = (el) => !!(el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none');
    const q = (s) => document.querySelector(s);
    const qa = (s) => Array.from(document.querySelectorAll(s));
    // --- Analytics opener (mobile top bar) ---
    const trig = q('.mobile-top-bar .reader-mobile-menu-trigger');
    const trigSpan = trig && trig.querySelector('span');
    const trigRect = trig ? trig.getBoundingClientRect() : null;
    const analytics = {
      openerVisible: vis(trig),
      labelVisible: vis(trigSpan),
      labelText: trigSpan ? trigSpan.textContent.trim() : null,
      accessibleName: trig ? trig.getAttribute('aria-label') : null,
      hitbox: trigRect ? { w: Math.round(trigRect.width), h: Math.round(trigRect.height), top: Math.round(trigRect.top), left: Math.round(trigRect.left) } : null,
    };
    // --- Series shelf carousel («Серия о Джоне Гилле») ---
    const shelf = q('.gill-series-shelf');
    const shelfControls = q('.shelf-controls');
    const carousel = {
      shelfVisible: vis(shelf),
      shelfText: shelf ? shelf.querySelector('.shelf-heading span')?.textContent.trim() : null,
      controlsVisible: vis(shelfControls),
    };
    // --- Series rail (desktop integrated W57) ---
    const intRail = q('.gbs-rail[data-reader-integrated-rail]');
    const intRailRect = intRail && vis(intRail) ? intRail.getBoundingClientRect() : null;
    const integratedRail = { visible: vis(intRail), width: intRailRect ? Math.round(intRailRect.width) : null, darkBg: intRail ? getComputedStyle(intRail).backgroundImage.includes('gradient') || getComputedStyle(intRail).backgroundColor : null };
    // --- Old universal outline panel ---
    const outline = q('#npUOutline');
    const outlineRect = outline && vis(outline) ? outline.getBoundingClientRect() : null;
    const outlinePanel = { visible: vis(outline), width: outlineRect ? Math.round(outlineRect.width) : null, text: outline ? (outline.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120) : null };
    // --- Mobile bars ---
    const topBar = q('.mobile-top-bar'), bottomBar = q('.mobile-bottom-bar');
    // --- Play ---
    const play = q('.mobile-top-bar .reader-mobile-play, .gbs-rail-ember, .gbs-theme-corner .gb-ember');
    const playRect = play && vis(play) ? play.getBoundingClientRect() : null;
    // --- Speeds (six rates) ---
    const speedChips = qa('.reader-mobile-speed-chip');
    const speeds = { count: speedChips.length, visible: speedChips.filter(vis).length, labels: speedChips.map(c => c.textContent.trim()) };
    // --- Overflow ---
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    // --- Article text centring (desktop) ---
    const main = q('.page-wrap') || q('main');
    const mainRect = main ? main.getBoundingClientRect() : null;
    const center = { mainLeft: mainRect ? Math.round(mainRect.left) : null, mainWidth: mainRect ? Math.round(mainRect.width) : null, viewportCenter: Math.round(window.innerWidth / 2), mainCenter: mainRect ? Math.round(mainRect.left + mainRect.width / 2) : null };
    // --- Any overlay/outline visible text (what the light left panel actually says) ---
    const leftPanels = qa('aside, .np-u-outline, #npUOutline').filter(vis).map(el => ({ id: el.id || null, cls: (el.className || '').toString().slice(0, 60), text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80), left: Math.round(el.getBoundingClientRect().left), w: Math.round(el.getBoundingClientRect().width) }));
    return { analytics, carousel, integratedRail, outlinePanel, topBarVisible: vis(topBar), bottomBarVisible: vis(bottomBar), play: playRect ? { w: Math.round(playRect.width), h: Math.round(playRect.height), top: Math.round(playRect.top), left: Math.round(playRect.left) } : null, speeds, overflow, center, leftPanels, title: document.title };
  }, width);
}

(async () => {
  for (const [name, engine] of [['chromium', chromium], ['webkit', webkit]]) {
    const INSTALL = '/tmp/webkit-install';
    const wenv = { ...process.env, ARENA_WEBKIT_LIBS_ROOT: INSTALL + '/libs', ARENA_WEBKIT_BROWSER_DIR: INSTALL + '/browsers/webkit-2388', ARENA_WEBKIT_STATE_DIR: INSTALL + '/.cache' };
    const browser = name === 'chromium'
      ? await chromium.launch({ executablePath: '/tmp/chromium-install/chromium-launcher.sh', args: ['--no-sandbox'] })
      : await webkit.launch({ executablePath: INSTALL + '/launcher.sh', headless: true, timeout: 180000, env: wenv });
    for (const width of [...mobileW, ...desktopW]) {
      const ctx = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 } });
      const page = await ctx.newPage();
      try {
        await page.goto(URL_, { waitUntil: 'networkidle', timeout: 45000 });
        await page.waitForTimeout(1200);
        const data = await probe(page, width, name);
        const shot = `${OUT}/${name}-${width}.png`;
        await page.screenshot({ path: shot, fullPage: false });
        const row = { engine: name, width, ...data, shot };
        if (width <= 500) report.mobile.push(row); else report.desktop.push(row);
        console.log(`${name} ${width}px | Analytics label=${data.analytics.labelVisible} text="${data.analytics.labelText}" | carousel=${data.carousel.shelfVisible} controls=${data.carousel.controlsVisible} | intRail=${data.integratedRail.visible}(${data.integratedRail.width}) outline=${data.outlinePanel.visible}(${data.outlinePanel.width}) | overflow=${data.overflow}`);
      } catch (e) {
        const row = { engine: name, width, error: String(e).slice(0, 200) };
        if (width <= 500) report.mobile.push(row); else report.desktop.push(row);
        console.log(`${name} ${width}px | ERROR ${String(e).slice(0, 120)}`);
      }
      await ctx.close();
    }
    await browser.close();
  }
  fs.writeFileSync(`${OUT}/matrix.json`, JSON.stringify(report, null, 1));
  console.log('SAVED', `${OUT}/matrix.json`);
})();
