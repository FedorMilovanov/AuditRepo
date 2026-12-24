#!/usr/bin/env node
/** ce-noah-320.cjs — wave 30: Noah story-anchor visibility at 320x760 (their Deploy Candidate
 * failing viewport) + controls, light AND dark theme, ReactFlow /rodosloviye/ (classic initial L0).
 * Uses their exact measurePersonViewport semantics (rect ∩ canvas, area>4px). */
'use strict';
const { createRequire } = require('module');
const req = createRequire('/tmp/chromium-install/node_modules/');
const http = require('http'), fs = require('fs'), path = require('path');
const DIST = process.env.DIST_DIR;
function serve(root){const map={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};return http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split('?')[0]);let f=path.join(root,p);try{if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){rs.statusCode=404;rs.end('nf');return;}rs.setHeader('content-type',map[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(rs);}catch(e){rs.statusCode=500;rs.end(String(e));}});}
async function measure(page) {
  return page.evaluate(() => {
    const canvas = document.querySelector('.react-flow');
    const canvasRect = canvas.getBoundingClientRect();
    const nodes = [...document.querySelectorAll('.react-flow__node')].filter(n => n.querySelector('.genealogy-node'));
    const visibleIds = [];
    const boxes = {};
    for (const node of nodes) {
      const style = getComputedStyle(node);
      const card = node.querySelector('.genealogy-node');
      const cardStyle = card ? getComputedStyle(card) : null;
      if (style.display === 'none' || style.visibility === 'hidden' || Number.parseFloat(style.opacity || '1') <= 0 || !cardStyle || cardStyle.display === 'none' || cardStyle.visibility === 'hidden') continue;
      const rect = node.getBoundingClientRect();
      const left = Math.max(rect.left, canvasRect.left), right = Math.min(rect.right, canvasRect.right);
      const top = Math.max(rect.top, canvasRect.top), bottom = Math.min(rect.bottom, canvasRect.bottom);
      const area = Math.max(0, right - left) * Math.max(0, bottom - top);
      const id = node.getAttribute('data-id');
      if (area > 4) visibleIds.push(id);
      if (['adam','noah','abram','david','jesus'].includes(id)) boxes[id] = { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height), area: Math.round(area), inDom: true };
    }
    for (const id of ['adam','noah','abram','david','jesus']) if (!boxes[id]) boxes[id] = { inDom: false };
    const viewport = document.querySelector('.react-flow__viewport');
    const tf = viewport ? viewport.style.transform : null;
    const scale = tf && /scale\(([\d.]+)\)/.test(tf) ? Number(tf.match(/scale\(([\d.]+)\)/)[1]) : null;
    const anchors = ['adam','noah','abram','david','jesus'];
    return {
      level: document.querySelector('[data-genealogy-app]')?.getAttribute('data-genealogy-level'),
      dark: document.documentElement.classList.contains('dark'),
      scale, totalNodes: nodes.length, visibleCount: visibleIds.length,
      anchorsVisible: anchors.filter(a => visibleIds.includes(a)),
      anchorsMissing: anchors.filter(a => !visibleIds.includes(a)),
      boxes,
    };
  });
}
(async () => {
  const { createRequire } = require('module');
  const reqW = createRequire('/tmp/webkit-install/node/node_modules/');
  const { chromium } = req('playwright-core');
  const { webkit } = reqW('playwright');
  const engines = [
    ['chromium153', async () => chromium.launch({ executablePath: '/tmp/chromium-install/chromium-launcher.sh', args: ['--no-sandbox'] })],
    ['webkit272', async () => webkit.launch({ executablePath: process.env.ARENA_WEBKIT_INSTALL + '/launcher.sh' })],
  ];
  const srv = serve(DIST); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const out = { tool: 'ce-noah-320.cjs', dist: DIST, steps: {} };
  for (const [eng, launch] of engines) {
  for (const vp of [{width:320,height:760},{width:390,height:844},{width:1440,height:1000}]) {
    for (const theme of ['light','dark']) {
      const key = eng + ' ' + vp.width + 'x' + vp.height + ' ' + theme;
      const browser = await launch();
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();
      const rec = out.steps[key] = {};
      try {
        await page.goto(base + '/rodosloviye/', { waitUntil: 'networkidle', timeout: 60000 });
        await page.waitForTimeout(1500);
        if (theme === 'dark') {
          await page.locator('#themeToggle').evaluate(b => b.click());
          await page.waitForFunction(() => document.documentElement.classList.contains('dark'), null, { timeout: 5000 });
          await page.waitForTimeout(500);
        }
        rec.m = await measure(page);
      } catch (e) { rec.error = String(e).slice(0, 200); }
      console.log('== ' + key + ' ==', JSON.stringify(rec.m ? { level: rec.m.level, dark: rec.m.dark, scale: rec.m.scale, visible: rec.m.visibleCount, anchorsVisible: rec.m.anchorsVisible, anchorsMissing: rec.m.anchorsMissing, noah: rec.m.boxes.noah } : rec.error));
      await browser.close();
    }
  }
  }
  fs.writeFileSync(process.env.OUT_FILE || '/tmp/ce-probe/ce-noah-320-result.json', JSON.stringify(out, null, 1));
  srv.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
