#!/usr/bin/env node
/** ce-splitview2.cjs — wave 29: EXACT mirror of their assertSplitLifecycle
 * (genealogy-browser-contract.mjs:516-595) in original order: opener getByTitle,
 * Enter, light-theme check, От Давида/Полностью clicks, mobileSwitch Лука/Матфей/Обе,
 * 6xTab, Escape, focus, dark toggle, Enter reopen (their :589), dark bg check, close. */
'use strict';
const { createRequire } = require('module');
const req = createRequire('/tmp/webkit-install/node/node_modules/');
const http = require('http'), fs = require('fs'), path = require('path');
const DIST = process.env.DIST_DIR;
function serve(root){const map={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};return http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split('?')[0]);let f=path.join(root,p);try{if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){rs.statusCode=404;rs.end('nf');return;}rs.setHeader('content-type',map[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(rs);}catch(e){rs.statusCode=500;rs.end(String(e));}});}
async function run(browser, base, label) {
  const out = { label, steps: [] };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const step = async (name, fn) => { try { const r = await fn(); out.steps.push([name, 'OK', r === undefined ? '' : r]); return true; } catch (e) { out.steps.push([name, 'FAIL', String(e).slice(0, 160)]); return false; } };
  await step('goto', () => page.goto(base + '/rodosloviye/', { waitUntil: 'networkidle', timeout: 60000 }));
  await page.waitForTimeout(1200);
  const opener = page.getByTitle('Сравнить Мф/Лк');
  const dialog = page.getByRole('dialog', { name: 'Две родословные Христа' });
  await step('opener.tap() → dialog visible (their touch path)', async () => {
    await opener.waitFor({ state: 'visible', timeout: 8000 });
    await opener.tap({ timeout: 5000 });
    await dialog.waitFor({ state: 'visible', timeout: 8000 });
    return true;
  });
  await step('light --split-bg', async () => dialog.evaluate(n => getComputedStyle(n).getPropertyValue('--split-bg').trim()));
  await step('От Давида click', () => dialog.getByRole('button', { name: 'От Давида', exact: true }).click({ timeout: 5000 }).then(() => true));
  await step('Полностью click', () => dialog.getByRole('button', { name: 'Полностью', exact: true }).click({ timeout: 5000 }).then(() => true));
  await step('mobileSwitch visible?', async () => { const ms = dialog.getByRole('group', { name: 'Показать родословную' }); const v = await ms.isVisible(); return 'visible=' + v; });
  await step('mobileSwitch Лука→Матфей→Обе', async () => {
    const ms = dialog.getByRole('group', { name: 'Показать родословную' });
    if (!(await ms.isVisible())) return 'skipped';
    await ms.getByRole('button', { name: 'Лука', exact: true }).click({ timeout: 5000 });
    await ms.getByRole('button', { name: 'Матфей', exact: true }).click({ timeout: 5000 });
    await ms.getByRole('button', { name: 'Обе линии', exact: true }).click({ timeout: 5000 });
    return true;
  });
  await step('6xTab inside dialog', async () => { for (let i = 0; i < 6; i++) await page.keyboard.press('Tab'); return true; });
  await step('Escape → detached', async () => { await page.keyboard.press('Escape'); await dialog.waitFor({ state: 'detached', timeout: 6000 }); return true; });
  await step('focus opener', async () => opener.evaluate(n => document.activeElement === n));
  await step('themeToggle → dark', async () => { await page.locator('#themeToggle').evaluate(b => b.click()); await page.waitForFunction(() => document.documentElement.classList.contains('dark'), null, { timeout: 5000 }); return true; });
  await step('reopen Enter [their :589]', async () => {
    await opener.evaluate(n => n.focus({ preventScroll: true }));
    await page.keyboard.press('Enter');
    await dialog.waitFor({ state: 'visible', timeout: 8000 });
    return true;
  });
  await step('dark --split-bg', async () => dialog.evaluate(n => getComputedStyle(n).getPropertyValue('--split-bg').trim()));
  await step('Закрыть сравнение → detached', async () => { await dialog.getByRole('button', { name: 'Закрыть сравнение' }).click({ timeout: 5000 }); await dialog.waitFor({ state: 'detached', timeout: 6000 }); return true; });
  await step('focus opener after close', async () => opener.evaluate(n => document.activeElement === n));
  await ctx.close();
  return out;
}
(async () => {
  const { chromium, webkit } = req('playwright');
  const srv = serve(DIST); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const out = { tool: 'ce-splitview2.cjs', dist: DIST, runs: [] };
  const wk = await webkit.launch({ executablePath: process.env.ARENA_WEBKIT_INSTALL + '/launcher.sh' });
  out.runs.push(await run(wk, base, 'webkit272 390x844 isMobile'));
  await wk.close();
  const cr = await chromium.launch({ executablePath: '/tmp/chromium-install/chromium-launcher.sh', args: ['--no-sandbox'] });
  out.runs.push(await run(cr, base, 'chromium153 390x844 isMobile'));
  await cr.close();
  for (const r of out.runs) { console.log('== ' + r.label + ' =='); for (const s of r.steps) console.log('  ', s[0], '→', s[1], s[2]); }
  fs.writeFileSync('/tmp/ce-probe/ce-splitview2-result.json', JSON.stringify(out, null, 1));
  srv.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
