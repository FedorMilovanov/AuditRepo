#!/usr/bin/env node
/** ce-noah-l2-chromium.cjs — wave 29 cross-engine control: same scenario as ce-noah-l2.cjs but in
 * Chromium (@sparticuz/chromium 153 + playwright 1.65.2). Purpose: their #798 claim says the
 * ReactFlow browser contract fails "Noah is missing" in Chromium; my WebKit run passes.
 * This run decides engine vs SHA attribution. */
'use strict';
const { createRequire } = require('module');
const req = createRequire('/tmp/webkit-install/node/node_modules/');
const reqC = createRequire('/tmp/chromium-install/node_modules/');
const http = require('http'), fs = require('fs'), path = require('path');
const DIST = process.env.DIST_DIR;
function serve(root){const map={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};return http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split('?')[0]);let f=path.join(root,p);try{if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){rs.statusCode=404;rs.end('nf');return;}rs.setHeader('content-type',map[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(rs);}catch(e){rs.statusCode=500;rs.end(String(e));}});}
(async () => {
  const { chromium } = req('playwright');
  const cmod = reqC('@sparticuz/chromium');
  const cpath = '/tmp/chromium-install/chromium-launcher.sh';
  const cargs = (cmod.default ? cmod.default.args : cmod.args) || [];
  const srv = serve(DIST); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch({ executablePath: cpath, args: [...cargs, '--no-sandbox'] });
  const out = { tool: 'ce-noah-l2-chromium.cjs', dist: DIST, engine: 'chromium-153-sparticuz', steps: {} };
  for (const vp of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
    const key = vp.width + 'x' + vp.height;
    const ctx = await browser.newContext({ viewport: vp });
    const page = await ctx.newPage();
    const rec = out.steps[key] = {};
    try {
      await page.goto(base + '/rodosloviye/', { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForTimeout(1500);
      rec.l0 = await page.evaluate(() => {
        const nodes = [...document.querySelectorAll('.react-flow__node')];
        const get = id => { const n = document.querySelector(`.react-flow__node[data-id="${id}"]`); if (!n) return null; const r = n.getBoundingClientRect(); const cs = getComputedStyle(n); return { exists: true, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), cx: Math.round(r.x + r.width / 2), cy: Math.round(r.y + r.height / 2), display: cs.display, visibility: cs.visibility, opacity: cs.opacity }; };
        const viewport = document.querySelector('.react-flow__viewport');
        const tf = viewport ? viewport.style.transform : null;
        const scale = tf && /scale\(([\d.]+)\)/.test(tf) ? Number(tf.match(/scale\(([\d.]+)\)/)[1]) : null;
        return { totalNodes: nodes.length, noah: get('noah'), adam: get('adam'), scale };
      });
      const noahSel = page.locator('.react-flow__node[data-id="noah"]');
      rec.noahSelectorCount = await noahSel.count();
      if (rec.noahSelectorCount > 0) {
        await noahSel.click({ timeout: 5000 });
        await page.waitForFunction(() => document.querySelector('[data-genealogy-app]')?.getAttribute('data-genealogy-level') === '2', null, { timeout: 8000 }).catch(() => { rec.levelTimeout = true; });
        await page.waitForTimeout(1200);
        rec.l2 = await page.evaluate(() => {
          const canvas = document.querySelector('.react-flow');
          const canvasRect = canvas.getBoundingClientRect();
          const nodes = [...document.querySelectorAll('.react-flow__node')].filter(n => n.querySelector('.genealogy-node'));
          const visibleIds = [];
          for (const node of nodes) {
            const style = getComputedStyle(node);
            const card = node.querySelector('.genealogy-node');
            const cardStyle = card ? getComputedStyle(card) : null;
            if (style.display === 'none' || style.visibility === 'hidden' || Number.parseFloat(style.opacity || '1') <= 0 || !cardStyle || cardStyle.display === 'none' || cardStyle.visibility === 'hidden') continue;
            const rect = node.getBoundingClientRect();
            const left = Math.max(rect.left, canvasRect.left), right = Math.min(rect.right, canvasRect.right);
            const top = Math.max(rect.top, canvasRect.top), bottom = Math.min(rect.bottom, canvasRect.bottom);
            if (Math.max(0, right - left) * Math.max(0, bottom - top) > 4) visibleIds.push(node.getAttribute('data-id'));
          }
          const app = document.querySelector('[data-genealogy-app]');
          return { level: app ? app.getAttribute('data-genealogy-level') : null, visibleIds, noahVisible: visibleIds.includes('noah') };
        });
      }
    } catch (e) { rec.error = String(e).slice(0, 250); }
    console.log('== CHROMIUM', key, '==', JSON.stringify({ noahSel: rec.noahSelectorCount, l0noah: rec.l0 && rec.l0.noah, l0adam: rec.l0 && rec.l0.adam, scale: rec.l0 && rec.l0.scale, l2: rec.l2 && { level: rec.l2.level, noahVisible: rec.l2.noahVisible, visibleCount: rec.l2.visibleIds && rec.l2.visibleIds.length }, err: rec.error, levelTimeout: rec.levelTimeout }));
    fs.writeFileSync('/tmp/ce-probe/ce-noah-l2-chromium-result.json', JSON.stringify(out, null, 1));
    await ctx.close();
  }
  fs.writeFileSync('/tmp/ce-probe/ce-noah-l2-chromium-result.json', JSON.stringify(out, null, 1));
  await browser.close(); srv.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
