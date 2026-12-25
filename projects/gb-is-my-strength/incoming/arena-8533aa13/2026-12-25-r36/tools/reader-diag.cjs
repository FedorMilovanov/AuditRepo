// Wave 38 — diagnostics: bottom bar label on 320 vs 390 + which CSS rule hides it + WebKit matrix
const { chromium, webkit } = require('/tmp/webkit-install/node/node_modules/playwright');
const fs = require('fs');
const OUT = '/tmp/gb-reader-audit/out';
fs.mkdirSync(OUT, { recursive: true });
const URL_ = 'http://127.0.0.1:8123/articles/dzhon-gill-chast-2-uchenyi/';

(async () => {
  // --- Part 1: where is "Сейчас читаете" hidden on 320? (CSS rules via getMatchedStyle) ---
  const browser = await chromium.launch({ executablePath: '/tmp/chromium-install/chromium-launcher.sh', args: ['--no-sandbox'] });
  for (const width of [320, 390]) {
    const ctx = await browser.newContext({ viewport: { width, height: 700 } });
    const page = await ctx.newPage();
    await page.goto(URL_, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(1000);
    const diag = await page.evaluate(() => {
      const label = document.querySelector('.mobile-btoc-section__label');
      const main = document.querySelector('.mobile-btoc-section__main');
      const cs = label ? getComputedStyle(label) : null;
      // find which stylesheet rule sets display:none on the label
      const rules = [];
      if (label) {
        for (const sheet of document.styleSheets) {
          let r; try { r = sheet.cssRules; } catch { continue; }
          for (const rule of r) {
            if (rule.selectorText && rule.style && rule.style.display === 'none') {
              try { if (label.matches(rule.selectorText)) rules.push({ selector: rule.selectorText, media: rule.parentRule ? rule.parentRule.conditionText : null, href: sheet.href ? sheet.href.split('/').pop() : 'inline' }); } catch {}
            }
            // media queries
            if (rule.cssRules) {
              for (const inner of rule.cssRules) {
                if (inner.selectorText && inner.style && inner.style.display === 'none') {
                  try { if (label.matches(inner.selectorText)) rules.push({ selector: inner.selectorText, media: rule.conditionText, href: sheet.href ? sheet.href.split('/').pop() : 'inline' }); } catch {}
                }
              }
            }
          }
        }
      }
      // body classes
      return {
        bodyClass: document.body.className,
        labelText: label ? label.textContent : null,
        labelDisplay: cs ? cs.display : null,
        labelVisible: label ? !!(label.getClientRects().length) : null,
        mainText: main ? main.textContent : null,
        hidingRules: rules,
        shelfTop: document.querySelector('.gill-series-shelf') ? Math.round(document.querySelector('.gill-series-shelf').getBoundingClientRect().top) : null,
        shelfInViewport: document.querySelector('.gill-series-shelf') ? document.querySelector('.gill-series-shelf').getBoundingClientRect().top < window.innerHeight : null,
        viewportH: window.innerHeight,
        docHeight: document.documentElement.scrollHeight,
      };
    });
    console.log(`DIAG ${width}px×700:`, JSON.stringify(diag, null, 1));
    await page.screenshot({ path: `${OUT}/diag-320x700-${width}.png` });
    await ctx.close();
  }
  await browser.close();

  // --- Part 2: WebKit matrix (matching widths) ---
  const INSTALL = '/tmp/webkit-install';
  const LAUNCHER = INSTALL + '/launcher.sh';
  const env = { ...process.env, ARENA_WEBKIT_LIBS_ROOT: INSTALL + '/libs', ARENA_WEBKIT_BROWSER_DIR: INSTALL + '/browsers/webkit-2388', ARENA_WEBKIT_STATE_DIR: INSTALL + '/.cache' };
  const wb = await webkit.launch({ executablePath: LAUNCHER, headless: true, timeout: 180000, env });
  const mobileW = [320, 360, 375, 390, 414, 430];
  const desktopW = [1121, 1199, 1200, 1280, 1359, 1360, 1440, 1600, 1920];
  const results = [];
  for (const width of [...mobileW, ...desktopW]) {
    const ctx = await wb.newContext({ viewport: { width, height: width < 500 ? 844 : 900 } });
    const page = await ctx.newPage();
    try {
      await page.goto(URL_, { waitUntil: 'networkidle', timeout: 45000 });
      await page.waitForTimeout(1200);
      const d = await page.evaluate(() => {
        const vis = (el) => !!(el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none');
        const q = (s) => document.querySelector(s);
        const trig = q('.mobile-top-bar .reader-mobile-menu-trigger');
        const trigSpan = trig && trig.querySelector('span');
        return {
          analyticsLabelVisible: vis(trigSpan),
          analyticsLabelText: trigSpan ? trigSpan.textContent.trim() : null,
          analyticsAccessibleName: trig ? trig.getAttribute('aria-label') : null,
          carouselVisible: vis(q('.gill-series-shelf')),
          carouselControls: vis(q('.shelf-controls')),
          intRailVisible: vis(q('.gbs-rail[data-reader-integrated-rail]')),
          intRailWidth: q('.gbs-rail[data-reader-integrated-rail]') && vis(q('.gbs-rail[data-reader-integrated-rail]')) ? Math.round(q('.gbs-rail[data-reader-integrated-rail]').getBoundingClientRect().width) : null,
          outlineVisible: vis(q('#npUOutline')),
          outlineWidth: q('#npUOutline') && vis(q('#npUOutline')) ? Math.round(q('#npUOutline').getBoundingClientRect().width) : null,
          btocLabelVisible: vis(q('.mobile-btoc-section__label')),
          btocLabelText: q('.mobile-btoc-section__label') ? q('.mobile-btoc-section__label').textContent.trim() : null,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          bodyClass: document.body.className,
        };
      });
      await page.screenshot({ path: `${OUT}/webkit-${width}.png` });
      results.push({ engine: 'webkit', width, ...d });
      console.log(`webkit ${width}px | Analytics label=${d.analyticsLabelVisible} | carousel=${d.carouselVisible}(ctrl=${d.carouselControls}) | intRail=${d.intRailVisible}(${d.intRailWidth}) outline=${d.outlineVisible}(${d.outlineWidth}) | btocLabel=${d.btocLabelVisible} | overflow=${d.overflow}`);
    } catch (e) { console.log(`webkit ${width}px | ERROR ${String(e).slice(0, 150)}`); results.push({ engine: 'webkit', width, error: String(e).slice(0, 200) }); }
    await ctx.close();
  }
  await wb.close();
  fs.writeFileSync(`${OUT}/webkit-matrix.json`, JSON.stringify(results, null, 1));
  console.log('WEBKIT MATRIX SAVED');
})();
