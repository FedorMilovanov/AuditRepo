#!/usr/bin/env node
/** ce-noah-theme-cycle.cjs — wave 30: minimal reproduction of their Deploy Candidate
 * "Initial L0 must show every story anchor / noah missing" failure: /rodosloviye/ at a given
 * viewport, theme round-trip light->dark->light (mirror of their assertGenealogyThemeLifecycle),
 * then measure initial L0 story-anchor visibility + full box/zoom log (what W13 requested). */
'use strict';
const { createRequire } = require('module');
const reqW = createRequire('/tmp/webkit-install/node/node_modules/');
const reqC = createRequire('/tmp/chromium-install/node_modules/');
const http = require('http'), fs = require('fs'), path = require('path');
const DIST = process.env.DIST_DIR;
const VP = process.env.VP || '320x760';
function serve(root){const map={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};return http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split('?')[0]);let f=path.join(root,p);try{if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){rs.statusCode=404;rs.end('nf');return;}rs.setHeader('content-type',map[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(rs);}catch(e){rs.statusCode=500;rs.end(String(e));}});}
async function snap(page, tag) {
  const m = await page.evaluate(() => {
    const canvas = document.querySelector('.react-flow');
    const canvasRect = canvas.getBoundingClientRect();
    const nodes = [...document.querySelectorAll('.react-flow__node')].filter(n => n.querySelector('.genealogy-node'));
    const visibleIds = [];
    const anchors = {};
    for (const node of nodes) {
      const style = getComputedStyle(node);
      const card = node.querySelector('.genealogy-node');
      const cardStyle = card ? getComputedStyle(card) : null;
      const id = node.getAttribute('data-id');
      const rect = node.getBoundingClientRect();
      const left = Math.max(rect.left, canvasRect.left), right = Math.min(rect.right, canvasRect.right);
      const top = Math.max(rect.top, canvasRect.top), bottom = Math.min(rect.bottom, canvasRect.bottom);
      const area = Math.max(0, right - left) * Math.max(0, bottom - top);
      const visible = !(style.display === 'none' || style.visibility === 'hidden' || Number.parseFloat(style.opacity || '1') <= 0 || !cardStyle || cardStyle.display === 'none' || cardStyle.visibility === 'hidden') && area > 4;
      if (visible) visibleIds.push(id);
      if (['adam','noah','abram','david','jesus'].includes(id)) {
        anchors[id] = { inDom: true, visible, x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height), area: Math.round(area) };
      }
    }
    for (const a of ['adam','noah','abram','david','jesus']) if (!anchors[a]) anchors[a] = { inDom: false, visible: false };
    const viewport = document.querySelector('.react-flow__viewport');
    const tf = viewport ? viewport.style.transform : null;
    const scale = tf && /scale\(([\d.]+)\)/.test(tf) ? Number(tf.match(/scale\(([\d.]+)\)/)[1]) : null;
    const app = document.querySelector('[data-genealogy-app]');
    const statusText = document.querySelector('.genealogy-status')?.textContent?.replace(/\s+/g,' ').trim().slice(0,80) || null;
    return {
      level: app?.getAttribute('data-genealogy-level'),
      dark: document.documentElement.classList.contains('dark'),
      scale, totalNodes: nodes.length, visibleCount: visibleIds.length,
      anchorsVisible: ['adam','noah','abram','david','jesus'].filter(a => visibleIds.includes(a)),
      anchorsMissing: ['adam','noah','abram','david','jesus'].filter(a => !visibleIds.includes(a)),
      statusText, anchors, canvasRect: { x: Math.round(canvasRect.x), y: Math.round(canvasRect.y), w: Math.round(canvasRect.width), h: Math.round(canvasRect.height) },
    };
  });
  return { tag, ...m };
}
(async () => {
  const { chromium } = reqC('playwright-core');
  const { webkit } = reqW('playwright');
  const [w, h] = VP.split('x').map(Number);
  const srv = serve(DIST); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const out = { tool: 'ce-noah-theme-cycle.cjs', dist: DIST, vp: VP, steps: {} };
  const engines = [
    ['chromium153', async () => chromium.launch({ executablePath: '/tmp/chromium-install/chromium-launcher.sh', args: ['--no-sandbox'] })],
    ['webkit272', async () => webkit.launch({ executablePath: process.env.ARENA_WEBKIT_INSTALL + '/launcher.sh' })],
  ];
  for (const [eng, launch] of engines) {
    const browser = await launch();
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    const rec = out.steps[eng] = {};
    try {
      await page.goto(base + '/rodosloviye/', { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForTimeout(1200);
      rec.s1_initial = await snap(page, 'initial-load');
      await page.locator('#themeToggle').evaluate(b => b.click());
      await page.waitForFunction(() => document.documentElement.classList.contains('dark'), null, { timeout: 5000 });
      await page.waitForTimeout(600);
      rec.s2_afterDark = await snap(page, 'after-dark');
      await page.locator('#themeToggle').evaluate(b => b.click());
      await page.waitForFunction(() => !document.documentElement.classList.contains('dark'), null, { timeout: 5000 });
      await page.waitForTimeout(600);
      rec.s3_afterRestoreLight = await snap(page, 'after-restore-light');
      // extra settle (their waitForViewportStable waits ~quiet)
      await page.waitForTimeout(1500);
      rec.s4_settled = await snap(page, 'settled');
    } catch (e) { rec.error = String(e).slice(0, 250); }
    for (const k of ['s1_initial','s2_afterDark','s3_afterRestoreLight','s4_settled']) {
      if (rec[k]) console.log('== ' + eng + ' ' + VP + ' ' + rec[k].tag + ' ==', JSON.stringify({ level: rec[k].level, dark: rec[k].dark, scale: rec[k].scale, visible: rec[k].visibleCount, anchorsVisible: rec[k].anchorsVisible, anchorsMissing: rec[k].anchorsMissing, status: rec[k].statusText, noah: rec[k].anchors.noah }));
    }
    if (rec.error) console.log('== ' + eng + ' ERROR ==', rec.error);
    await browser.close();
  }
  fs.writeFileSync(process.env.OUT_FILE || '/tmp/ce-probe/ce-noah-theme-cycle-result.json', JSON.stringify(out, null, 1));
  srv.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
