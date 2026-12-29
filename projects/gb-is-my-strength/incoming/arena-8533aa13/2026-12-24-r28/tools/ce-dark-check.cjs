#!/usr/bin/env node
'use strict';
const { createRequire } = require('module');
const req = createRequire('/tmp/chromium-install/node_modules/');
const http = require('http'), fs = require('fs'), path = require('path');
const DIST = process.env.DIST_DIR;
function serve(root){const map={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};return http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split('?')[0]);let f=path.join(root,p);try{if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){rs.statusCode=404;rs.end('nf');return;}rs.setHeader('content-type',map[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(rs);}catch(e){rs.statusCode=500;rs.end(String(e));}});}
(async () => {
  const { chromium } = req('playwright-core');
  const srv = serve(DIST); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch({ executablePath: '/tmp/chromium-install/chromium-launcher.sh', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 320, height: 760 } });
  const page = await ctx.newPage();
  await page.goto(base + '/rodosloviye/', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  console.log('toggle exists:', await page.locator('#themeToggle').count(), 'dark class:', await page.evaluate(() => document.documentElement.classList.contains('dark')));
  console.log('theme buttons:', await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => /тем|theme|dark|свет/i.test(b.textContent + b.getAttribute('aria-label') + b.title)).map(b => ({ id: b.id, text: b.textContent.trim().slice(0,20), aria: b.getAttribute('aria-label'), title: b.title }))));
  const r = await page.evaluate(() => { const b = document.querySelector('#themeToggle'); if (!b) return 'no #themeToggle'; b.click(); return 'clicked'; });
  await page.waitForTimeout(600);
  console.log('after click:', r, 'dark:', await page.evaluate(() => document.documentElement.classList.contains('dark')));
  await browser.close(); srv.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
