#!/usr/bin/env node
/** ce-noah-zoom.cjs — wave 29: initial L0 story-anchor visibility + fitView zoom across viewports,
 * Chromium 153 (sparticuz) and WebKit 27.2, dist of PR head ce89328e. */
'use strict';
const { createRequire } = require('module');
const req = createRequire('/tmp/webkit-install/node/node_modules/');
const http = require('http'), fs = require('fs'), path = require('path');
const DIST = process.env.DIST_DIR;
function serve(root){const map={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};return http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split('?')[0]);let f=path.join(root,p);try{if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){rs.statusCode=404;rs.end('nf');return;}rs.setHeader('content-type',map[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(rs);}catch(e){rs.statusCode=500;rs.end(String(e));}});}
(async () => {
  const { chromium, webkit } = req('playwright');
  const srv = serve(DIST); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const out = { tool: 'ce-noah-zoom.cjs', dist: DIST, steps: {} };
  const engines = [
    ['chromium153', async () => chromium.launch({ executablePath: '/tmp/chromium-install/chromium-launcher.sh', args: ['--no-sandbox'] })],
    ['webkit272', async () => webkit.launch({ executablePath: process.env.ARENA_WEBKIT_INSTALL + '/launcher.sh' })],
  ];
  for (const [eng, launch] of engines) {
    const browser = await launch();
    for (const vp of [{width:1920,height:1080},{width:1280,height:800},{width:1440,height:1000},{width:390,height:844}]) {
      const key = eng + ' ' + vp.width + 'x' + vp.height;
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();
      const rec = out.steps[key] = {};
      try {
        await page.goto(base + '/rodosloviye/', { waitUntil: 'networkidle', timeout: 60000 });
        await page.waitForTimeout(1500);
        rec.m = await page.evaluate(() => {
          const canvas = document.querySelector('.react-flow');
          const canvasRect = canvas.getBoundingClientRect();
          const nodes = [...document.querySelectorAll('.react-flow__node')].filter(n => n.querySelector('.genealogy-node'));
          const visibleIds = [];
          for (const node of nodes) {
            const style = getComputedStyle(node);
            if (style.display === 'none' || style.visibility === 'hidden' || Number.parseFloat(style.opacity || '1') <= 0) continue;
            const rect = node.getBoundingClientRect();
            const left = Math.max(rect.left, canvasRect.left), right = Math.min(rect.right, canvasRect.right);
            const top = Math.max(rect.top, canvasRect.top), bottom = Math.min(rect.bottom, canvasRect.bottom);
            if (Math.max(0, right - left) * Math.max(0, bottom - top) > 4) visibleIds.push(node.getAttribute('data-id'));
          }
          const viewport = document.querySelector('.react-flow__viewport');
          const tf = viewport ? viewport.style.transform : null;
          const scale = tf && /scale\(([\d.]+)\)/.test(tf) ? Number(tf.match(/scale\(([\d.]+)\)/)[1]) : null;
          const anchors = ['adam','noah','abram','david','jesus'];
          return { scale, visibleCount: visibleIds.length, anchorsVisible: anchors.filter(a => visibleIds.includes(a)), anchorsMissing: anchors.filter(a => !visibleIds.includes(a)), noahBox: (()=>{const n=document.querySelector('.react-flow__node[data-id="noah"]'); if(!n) return null; const r=n.getBoundingClientRect(); return {w:Math.round(r.width),h:Math.round(r.height)};})() };
        });
      } catch (e) { rec.error = String(e).slice(0, 200); }
      console.log('== ' + key + ' ==', JSON.stringify(rec.m || rec.error));
      await ctx.close();
    }
    await browser.close();
  }
  fs.writeFileSync('/tmp/ce-probe/ce-noah-zoom-result.json', JSON.stringify(out, null, 1));
  srv.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
