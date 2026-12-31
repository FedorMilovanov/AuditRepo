#!/usr/bin/env node
/**
 * ce-noah.cjs — wave 29: independent check of the #798 claim
 * "Existing ReactFlow browser contract fails at initial L0 story-anchor assertion:
 * Noah is missing... Adam and Noah share x-center; their layout centers are 122 px
 * apart, while L0 boxes at zoom 0.26 are 169.23 px high. Adam is processed first
 * and boxesOverlap suppresses Noah."
 * Checks L0 person-node presence (Adam/Noah + total) in BOTH renderers
 * (ReactFlow /rodosloviye/ and SVG /rodosloviye/?atlas=svg) in WebKit,
 * plus geometry of Adam/Noah nodes and current zoom.
 * Run: DIST_DIR=<dist> ARENA_WEBKIT_INSTALL=/tmp/webkit-install node ce-noah.cjs
 */
'use strict';
const { createRequire } = require('module');
const req = createRequire('/tmp/webkit-install/node/node_modules/');
const http = require('http'), fs = require('fs'), path = require('path');
const DIST = process.env.DIST_DIR, INSTALL = process.env.ARENA_WEBKIT_INSTALL;
function serve(root){const map={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};return http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split('?')[0]);let f=path.join(root,p);try{if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){rs.statusCode=404;rs.end('nf');return;}rs.setHeader('content-type',map[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(rs);}catch(e){rs.statusCode=500;rs.end(String(e));}});}
(async () => {
  const { webkit } = req('playwright');
  const srv = serve(DIST); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await webkit.launch({ executablePath: INSTALL + '/launcher.sh' });
  const out = { tool: 'ce-noah.cjs', dist: DIST, browserVersion: null, renderers: {} };
  for (const [name, url] of [['reactflow-default', '/rodosloviye/'], ['svg-atlas', '/rodosloviye/?atlas=svg']]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await ctx.newPage();
    await page.goto(base + url, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(1500);
    const info = await page.evaluate(() => {
      const res = { nodes: [], texts: [] };
      // ReactFlow person nodes
      const rf = [...document.querySelectorAll('.react-flow__node')];
      for (const n of rf) {
        const r = n.getBoundingClientRect();
        res.nodes.push({ cls: String(n.className).slice(0, 60), text: n.textContent.trim().slice(0, 40), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vis: !!(r.width && r.height) });
      }
      // SVG spatial persons
      const svgNodes = [...document.querySelectorAll('[data-g09-person], .g09-person, [data-person-id]')];
      for (const n of svgNodes.slice(0, 200)) {
        const r = n.getBoundingClientRect();
        res.nodes.push({ cls: String(n.className && n.className.baseVal !== undefined ? n.className.baseVal : n.className).slice(0, 60), text: (n.textContent || '').trim().slice(0, 40), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vis: !!(r.width && r.height) });
      }
      // any visible text 'Ной'/'Адам' on page
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n; const seen = new Set();
      while ((n = walker.nextNode())) {
        const t = n.textContent.trim();
        if ((t === 'Ной' || t === 'Адам' || /^Ной\b/.test(t) || /^Адам\b/.test(t)) && !seen.has(t + '@' + Math.round(n.parentElement.getBoundingClientRect().y))) {
          const pe = n.parentElement; const r = pe.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) { seen.add(t + '@' + Math.round(r.y)); res.texts.push({ text: t.slice(0, 30), x: Math.round(r.x), y: Math.round(r.y), fs: getComputedStyle(pe).fontSize }); }
        }
      }
      res.totalNodes = res.nodes.length;
      res.transformSample = (document.querySelector('.react-flow__viewport') || {}).style ? document.querySelector('.react-flow__viewport').style.transform.slice(0, 80) : null;
      return res;
    });
    const noah = info.texts.filter(t => /Ной/.test(t.text));
    const adam = info.texts.filter(t => /Адам/.test(t.text));
    out.renderers[name] = { url, totalNodes: info.totalNodes, noahTexts: noah, adamTexts: adam, transformSample: info.transformSample, personNodesSample: info.nodes.filter(x => x.vis).slice(0, 40) };
    console.log('==', name, '== nodes:', info.totalNodes, '| Noah:', JSON.stringify(noah), '| Adam:', JSON.stringify(adam), '| transform:', info.transformSample);
    await ctx.close();
  }
  out.browserVersion = browser.version ? browser.version() : null;
  fs.writeFileSync('/tmp/ce-probe/ce-noah-result.json', JSON.stringify(out, null, 1));
  await browser.close(); srv.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
