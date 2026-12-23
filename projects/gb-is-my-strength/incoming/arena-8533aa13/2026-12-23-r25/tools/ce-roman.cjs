#!/usr/bin/env node
/**
 * ce-roman.cjs — CE-ROMAN: runtime audit of decorative Roman numerals (.gbs2-kinetic)
 * in legacy article headers of gospod-bog.ru, reproduced on a local strangler-style
 * build (legacy root HTML served at repo root: /css + /articles + /images).
 *
 * Usage:
 *   NODE_PATH=/tmp/webkit-install/node/node_modules \
 *   node ce-roman.cjs --root /tmp/gb-main --out /tmp/ce-probe/ce-roman-result.json
 *
 * Per page × viewport measures:
 *   - computed styles of the numeral (font family/size/style/weight, color,
 *     -webkit-text-fill-color, stroke, position, transform, pointer-events)
 *   - geometry: numeral rect, header gutter (padding-right), lead-text line rects
 *     (Range over .article-desc + h1), overlap area numeral∩text
 *   - clipping: numeral rect vs viewport right edge; overflow:hidden ancestors
 *   - hover cycle: mouse to numeral center → 25 samples × 100ms: :hover state
 *     stability (flicker), rect stability; settled hover computed styles + rect;
 *     overlap-during-hover; clipping-during-hover
 *   - screenshots default + hover (unique PNG, no duplicates)
 *   - reducedMotion:'reduce' pass: numeral rect vs default (transform:none bug check)
 */
'use strict';
const { createRequire } = require('module');
const req = createRequire('/tmp/webkit-install/node/node_modules/');
const path = require('path');
const fs = require('fs');
const http = require('http');

const args = process.argv.slice(2);
function arg(name, dflt) { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; }
const ROOT = arg('--root', '/tmp/gb-main');
const OUT = arg('--out', '/tmp/ce-probe/ce-roman-result.json');
const SHOTS = arg('--shots', '/tmp/ce-probe/shots');
const ONLY = arg('--only', ''); // substring filter on page path
fs.mkdirSync(SHOTS, { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json' };
function serve(rootDir) {
  return new Promise((resolve) => {
    const srv = http.createServer((rq, rs) => {
      let p = decodeURIComponent(rq.url.split('?')[0]);
      let f = path.join(rootDir, p);
      try {
        if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
        if (!fs.existsSync(f)) { rs.statusCode = 404; rs.end('nf'); return; }
        rs.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream');
        fs.createReadStream(f).pipe(rs);
      } catch (e) { rs.statusCode = 500; rs.end(String(e)); }
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

const PAGES = [
  '/articles/dzhon-gill-chast-1-chelovek/',
  '/articles/dzhon-gill-chast-2-uchenyi/',
  '/articles/dzhon-gill-chast-3-nasledie/',
  '/articles/dzhon-gill-chast-4-ekzeget/',
  '/articles/dzhon-gill-istoricheskiy-kontekst/',
  '/articles/krajne-li-isporcheno-serdce/',
  '/articles/rimlyanam-7-veruyushchiy-ili-neveruyushchiy/',
  '/baptisty-rossii/',
];
const VIEWPORTS = [
  { w: 1440, h: 900 },
  { w: 1280, h: 800 },
  { w: 1024, h: 768 },
  { w: 900, h: 700 },
];

function injectMeasure() {
  // runs in page
  window.__ceRoman = {
    lineRects(el) {
      const rects = [];
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n; const range = document.createRange();
      while ((n = walk.nextNode())) {
        if (!n.textContent.trim()) continue;
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) rects.push({ x: r.x, y: r.y, w: r.width, h: r.height });
      }
      return rects;
    },
    overlap(a, rects) {
      let area = 0;
      for (const r of rects) {
        const w = Math.max(0, Math.min(a.x + a.w, r.x + r.w) - Math.max(a.x, r.x));
        const h = Math.max(0, Math.min(a.y + a.h, r.y + r.h) - Math.max(a.y, r.y));
        area += w * h;
      }
      return Math.round(area);
    },
    numInfo() {
      const num = document.querySelector('.gbs2-kinetic');
      if (!num) return null;
      const cs = getComputedStyle(num);
      const r = num.getBoundingClientRect();
      const head = num.closest('.gbs2-head') || num.parentElement;
      const headCs = getComputedStyle(head);
      const desc = document.querySelector('.article-desc');
      const h1 = document.querySelector('.gbs2-head h1');
      const textRects = [];
      if (desc) textRects.push(...this.lineRects(desc));
      if (h1) textRects.push(...this.lineRects(h1));
      // overflow-hidden ancestors
      const clips = [];
      let a = num.parentElement;
      while (a && a !== document.documentElement) {
        const acs = getComputedStyle(a);
        if (acs.overflow !== 'visible' || acs.overflowX !== 'visible' || acs.overflowY !== 'visible') {
          clips.push({ el: a.className && String(a.className).slice(0, 60), overflow: acs.overflow, overflowX: acs.overflowX, overflowY: acs.overflowY });
        }
        a = a.parentElement;
      }
      return {
        text: num.textContent.trim(),
        rect: { x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 },
        style: {
          fontFamily: cs.fontFamily.slice(0, 80), fontSize: cs.fontSize, fontStyle: cs.fontStyle, fontWeight: cs.fontWeight,
          lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing,
          color: cs.color, webkitTextFillColor: cs.webkitTextFillColor, webkitTextStroke: cs.webkitTextStrokeWidth + ' ' + cs.webkitTextStrokeColor,
          position: cs.position, top: cs.top, right: cs.right, transform: cs.transform, transformOrigin: cs.transformOrigin,
          pointerEvents: cs.pointerEvents, opacity: cs.opacity, filter: cs.filter, backgroundImage: cs.backgroundImage.slice(0, 120),
          backgroundClip: cs.webkitBackgroundClip || cs.backgroundClip, cursor: cs.cursor, transition: cs.transition.slice(0, 160), zIndex: cs.zIndex,
        },
        headPaddingRight: headCs.paddingRight,
        overlapWithTextPx2: this.overlap({ x: r.x, y: r.y, w: r.width, h: r.height }, textRects),
        textLineCount: textRects.length,
        viewportRightGap: Math.round((window.innerWidth - r.right) * 10) / 10,
        viewportTop: Math.round(r.y), viewportBottom: Math.round(r.bottom),
        clippedByViewport: r.right > window.innerWidth + 0.5 || r.left < -0.5,
        overflowAncestors: clips,
        scrollY: window.scrollY,
        bodyScrollWidth: document.body.scrollWidth, innerWidth: window.innerWidth,
      };
    },
  };
}

(async () => {
  const { webkit } = req('playwright');
  const srv = await serve(ROOT);
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await webkit.launch({ executablePath: process.env.ARENA_WEBKIT_INSTALL + '/launcher.sh' });
  const result = { meta: { tool: 'ce-roman.cjs', date: new Date().toISOString(), engine: 'webkit', root: ROOT }, pages: [] };

  for (const vp of VIEWPORTS) {
    for (const pg of PAGES) {
      if (ONLY && !pg.includes(ONLY)) continue;
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, reducedMotion: 'no-preference' });
      const page = await ctx.newPage();
      const rec = { page: pg, viewport: vp, errors: [] };
      page.on('pageerror', (e) => rec.errors.push(String(e).slice(0, 200)));
      try {
        await page.goto(base + pg, { waitUntil: 'load', timeout: 45000 });
        await page.waitForTimeout(700); // fonts
        await page.evaluate(injectMeasure);
        rec.idle = await page.evaluate(() => window.__ceRoman.numInfo());
        if (!rec.idle) { rec.note = 'no .gbs2-kinetic on page'; result.pages.push(rec); await ctx.close(); continue; }
        const shotBase = pg.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
        await page.screenshot({ path: path.join(SHOTS, `${shotBase}-${vp.w}-idle.png`), clip: { x: 0, y: 0, width: vp.w, height: Math.min(vp.h, 620) } });

        // HOVER cycle
        const nr = rec.idle.rect;
        const cx = nr.x + nr.w / 2, cy = nr.y + nr.h / 2;
        await page.mouse.move(Math.max(2, Math.min(vp.w - 2, cx)), Math.max(2, Math.min(vp.h - 2, cy)));
        const samples = [];
        for (let i = 0; i < 25; i++) {
          samples.push(await page.evaluate(() => {
            const n = document.querySelector('.gbs2-kinetic');
            const r = n.getBoundingClientRect();
            return { hov: n.matches(':hover'), tf: getComputedStyle(n).transform.slice(0, 90), x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 };
          }));
          await page.waitForTimeout(100);
        }
        rec.hoverSamples = samples;
        const hovStates = samples.map(s => s.hov);
        rec.hoverFlicker = { transitions: hovStates.reduce((a, v, i) => a + (i > 0 && v !== hovStates[i - 1] ? 1 : 0), 0), everHovered: hovStates.some(Boolean), finalHovered: hovStates[hovStates.length - 1] };
        const xs = samples.map(s => s.x), ys = samples.map(s => s.y);
        const mid = samples.slice(12);
        rec.hoverJitter = {
          lateXrange: Math.round((Math.max(...mid.map(s => s.x)) - Math.min(...mid.map(s => s.x))) * 10) / 10,
          lateYrange: Math.round((Math.max(...mid.map(s => s.y)) - Math.min(...mid.map(s => s.y))) * 10) / 10,
          fullXrange: Math.round((Math.max(...xs) - Math.min(...xs)) * 10) / 10,
          fullYrange: Math.round((Math.max(...ys) - Math.min(...ys)) * 10) / 10,
        };
        await page.waitForTimeout(600); // let transition settle
        rec.hovered = await page.evaluate(() => window.__ceRoman.numInfo());
        await page.screenshot({ path: path.join(SHOTS, `${shotBase}-${vp.w}-hover.png`), clip: { x: 0, y: 0, width: vp.w, height: Math.min(vp.h, 620) } });
        // scroll while hovered: parallax --gbs2-kin-y updates → transform changes under cursor
        await page.mouse.wheel(0, 60);
        await page.waitForTimeout(250);
        rec.afterWheelHover = await page.evaluate(() => {
          const n = document.querySelector('.gbs2-kinetic');
          const r = n.getBoundingClientRect();
          return { hov: n.matches(':hover'), y: Math.round(r.y * 10) / 10, transform: getComputedStyle(n).transform.slice(0, 90), kinY: n.style.getPropertyValue('--gbs2-kin-y'), scrollY: window.scrollY };
        });
      } catch (e) { rec.error = String(e).slice(0, 300); }
      await ctx.close();
      result.pages.push(rec);
    }
  }

  // reduced-motion pass (single viewport) — transform:none bug check
  for (const pg of PAGES.slice(0, 4)) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const rec = { page: pg, viewport: { w: 1440, h: 900 }, reducedMotion: 'reduce' };
    try {
      await page.goto(base + pg, { waitUntil: 'load', timeout: 45000 });
      await page.waitForTimeout(500);
      await page.evaluate(injectMeasure);
      rec.idle = await page.evaluate(() => window.__ceRoman.numInfo());
    } catch (e) { rec.error = String(e).slice(0, 200); }
    await ctx.close();
    result.pages.push(rec);
  }

  await browser.close();
  srv.close();
  fs.writeFileSync(OUT, JSON.stringify(result, null, 1));
  console.log('WROTE', OUT, 'records:', result.pages.length);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
